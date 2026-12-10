// Carteira de autocustódia do Soberano: smart account OpenZeppelin na Stellar, assinada por passkey.
// Empacotado pelo build.mjs em dist/wallet.js e exposto como window.SoberanoWallet.
// A chave privada da passkey nunca sai do aparelho; o Soberano só repassa transações já assinadas.
import { SmartAccountKit, IndexedDBStorage } from 'smart-account-kit';
import { rpc, Contract, TransactionBuilder, Account, Address, scValToNative, BASE_FEE } from '@stellar/stellar-sdk';

// Conta "nula" usada só para simular leituras (não precisa existir na rede).
const NULL_ACCOUNT = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

let cfgP = null;
let kit = null;

function config() {
  if (!cfgP) {
    cfgP = fetch('/api/config', { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('Não foi possível carregar a configuração da carteira.'); return r.json(); })
      .catch((e) => { cfgP = null; throw e; });
  }
  return cfgP;
}

async function getKit() {
  if (kit) return kit;
  const c = await config();
  kit = new SmartAccountKit({
    rpcUrl: c.rpcUrl,
    networkPassphrase: c.networkPassphrase,
    accountWasmHash: c.accountWasmHash,
    webauthnVerifierAddress: c.webauthnVerifierAddress,
    relayerUrl: location.origin + '/api/relay',
    storage: new IndexedDBStorage(),
    rpName: 'Soberano'
  });
  return kit;
}

function failMsg(result, fallback) {
  const e = result && result.error;
  return (e && (e.message || e)) || fallback;
}

const supported = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);

// Cria a passkey e faz o deploy da smart account (taxa paga pelo relayer).
async function create(userName) {
  if (!supported()) throw new Error('Este navegador não aceita passkey. Use Safari, Chrome ou Edge atualizados.');
  const k = await getKit();
  const r = await k.createWallet('Soberano', userName, { autoSubmit: true });
  if (r.submitResult && !r.submitResult.success) throw new Error(failMsg(r.submitResult, 'Não foi possível criar a carteira na rede.'));
  return { contractId: r.contractId, credentialId: r.credentialId };
}

// Reconecta: primeiro em silêncio (sessão salva), depois pedindo a passkey se prompt = true.
async function connect(prompt) {
  const k = await getKit();
  if (k.isConnected && k.contractId) return { contractId: k.contractId };
  const r = await k.connectWallet(prompt ? { prompt: true } : undefined);
  return r && r.contractId ? { contractId: r.contractId, credentialId: r.credentialId } : null;
}

// Saldo bruto (BigInt, com as casas decimais do token) de um contrato de token.
async function tokenUnits(c, tokenContract, owner) {
  const server = new rpc.Server(c.rpcUrl);
  const tx = new TransactionBuilder(new Account(NULL_ACCOUNT, '0'), { fee: BASE_FEE, networkPassphrase: c.networkPassphrase })
    .addOperation(new Contract(tokenContract).call('balance', new Address(owner).toScVal()))
    .setTimeout(30).build();
  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    // Token ainda não publicado na rede (ex.: BRZ de teste antes do 1º depósito): saldo zero.
    if (/MissingValue|non-existent|not found|ContractInstance/i.test(sim.error || '')) return 0n;
    throw new Error('Não foi possível ler o saldo.');
  }
  return BigInt(scValToNative(sim.result.retval));
}

// Saldo do token (BRZ) da carteira, em centavos de real.
async function balanceCents(contractId) {
  const c = await config();
  if (!c.token || !c.token.contract) return null;
  const units = await tokenUnits(c, c.token.contract, contractId);
  return Number(units / 10n ** BigInt((c.token.decimals || 7) - 2));
}

// Todos os saldos: BRZ em centavos e cada token aceito (XLM, USDC, EURC) com quantidade e valor em R$.
async function balances(contractId) {
  const c = await config();
  const brz = c.token && c.token.contract ? await balanceCents(contractId) : null;
  const assets = await Promise.all((c.assets || []).map(async (a) => {
    const units = await tokenUnits(c, a.contract, contractId);
    const amount = Number(units) / 10 ** a.decimals;
    return { code: a.code, units: units.toString(), amount, cents: Math.floor(amount * (a.brl || 0) * 100), brl: a.brl, max: maxConvertible(c, a, amount) };
  }));
  return { brz, assets, quoteEstimated: !!c.quoteEstimated, maxCents: c.convertMaxCents || 500000 };
}

// Quanto dá para converter de um token de uma vez, respeitando o limite em reais (com folga de 2%
// para a cotação mexer entre a aprovação e a confirmação).
function maxConvertible(c, a, balance) {
  const maxReais = ((c.convertMaxCents || 500000) / 100) * 0.98;
  const byLimit = a.brl > 0 ? Math.floor((maxReais / a.brl) * 1e7) / 1e7 : balance;
  return Math.min(balance, byLimit);
}

// Converte uma quantidade de um token (XLM, USDC ou EURC) em BRZ:
// 1) confere o limite ANTES de mover qualquer coisa;
// 2) o usuário assina com a passkey o envio para o tesouro;
// 3) o servidor confere na rede e credita o BRZ — ou devolve o token se algo não bater.
async function convert(contractId, code, amount) {
  const c = await config();
  const a = (c.assets || []).find((x) => x.code === code);
  if (!a || !c.treasury) throw new Error('Conversão indisponível no momento.');
  const balance = Number(await tokenUnits(c, a.contract, contractId)) / 10 ** a.decimals;
  amount = Math.floor(Number(amount) * 1e7) / 1e7;
  if (!(amount > 0)) throw new Error('Digite quanto ' + code + ' você quer converter.');
  if (amount > balance) throw new Error('Você tem ' + balance.toLocaleString('pt-BR', { maximumFractionDigits: 7 }) + ' ' + code + '. Reduza o valor.');
  const reais = amount * a.brl;
  if (reais * 100 < (c.convertMinCents || 1)) throw new Error('Valor pequeno demais para converter.');
  const max = maxConvertible(c, a, balance);
  if (amount > max) {
    const lim = ((c.convertMaxCents || 500000) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    throw new Error('Limite de ' + lim + ' por conversão. Reduza para até ' + max.toLocaleString('pt-BR', { maximumFractionDigits: 7 }) + ' ' + code + '. Nada saiu da sua carteira.');
  }
  const k = await getKit();
  if (!k.isConnected) await k.connectWallet({ prompt: true });
  const sent = await k.transfer(a.contract, c.treasury, amount);
  if (!sent.success) throw new Error(failMsg(sent, 'O envio para conversão falhou. Nada saiu da sua carteira.'));
  const j = await postConvert({ hash: sent.hash, wallet: contractId });
  if (j.refunded) throw new Error(j.error);
  if (!j.success) throw new Error((j.error || 'A conversão não terminou.') + ' Seu ' + code + ' está seguro: ao abrir a carteira de novo, convertemos ou devolvemos automaticamente.');
  return { hash: j.hash, cents: j.cents, from: j.from, amount: j.amount };
}

async function postConvert(body) {
  const r = await fetch('/api/convert', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return Object.assign({}, j, { success: r.ok && !!j.success });
}

// Resolve envios que ficaram no meio do caminho (convertidos ou devolvidos pelo servidor).
async function retryPending(wallet) {
  const j = await postConvert({ wallet });
  const list = j.results || [];
  return { converted: list.filter((x) => x.success).length, refunded: list.filter((x) => x.refunded).length };
}

// Só testnet: pede XLM de teste ao Friendbot e manda para a carteira.
async function fundTestXlm() {
  const c = await config();
  if (c.network !== 'testnet' || !c.nativeContract) throw new Error('Só disponível na testnet.');
  const k = await getKit();
  if (!k.isConnected) await k.connectWallet({ prompt: true });
  const r = await k.fundWallet(c.nativeContract);
  if (!r.success) throw new Error(failMsg(r, 'O Friendbot não respondeu. Tente de novo.'));
  return { hash: r.hash, amount: r.amount };
}

// Envia BRZ assinando com a passkey. amountCents em centavos de real.
async function transfer(to, amountCents) {
  const c = await config();
  if (!c.token || !c.token.contract) throw new Error('Token não configurado.');
  const k = await getKit();
  if (!k.isConnected) await k.connectWallet({ prompt: true });
  const r = await k.transfer(c.token.contract, to, amountCents / 100);
  if (!r.success) throw new Error(failMsg(r, 'A transferência falhou.'));
  return { hash: r.hash };
}

// Só testnet: simula um PIX recebido.
async function testDeposit(contractId, amountCents) {
  const r = await fetch('/api/faucet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to: contractId, amount: amountCents / 100 })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error(j.error || 'Depósito de teste falhou.');
  return { hash: j.hash };
}

async function maxConvertibleFor(code, balance) { const c = await config(); const a = (c.assets || []).find((x) => x.code === code); return a ? maxConvertible(c, a, balance) : 0; }

async function disconnect() { if (kit) await kit.disconnect(); }

window.SoberanoWallet = { supported, config, create, connect, balanceCents, balances, convert, retryPending, maxConvertibleFor, fundTestXlm, transfer, testDeposit, disconnect };
window.dispatchEvent(new Event('soberano-wallet-ready'));
