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
    return { code: a.code, units: units.toString(), amount, cents: Math.floor(amount * (a.brl || 0) * 100) };
  }));
  return { brz, assets, quoteEstimated: !!c.quoteEstimated };
}

// Converte todo o saldo de um token (XLM, USDC ou EURC) em BRZ:
// 1) o usuário assina com a passkey o envio do token para o tesouro;
// 2) o servidor confere na rede e credita o BRZ equivalente.
async function convert(contractId, code) {
  const c = await config();
  const a = (c.assets || []).find((x) => x.code === code);
  if (!a || !c.treasury) throw new Error('Conversão indisponível no momento.');
  const units = await tokenUnits(c, a.contract, contractId);
  if (units <= 0n) throw new Error('Não há ' + code + ' para converter.');
  const k = await getKit();
  if (!k.isConnected) await k.connectWallet({ prompt: true });
  const sent = await k.transfer(a.contract, c.treasury, Number(units) / 10 ** a.decimals);
  if (!sent.success) throw new Error(failMsg(sent, 'O envio para conversão falhou.'));
  pending(contractId, sent.hash, true);
  const j = await claimConversion(contractId, sent.hash);
  if (!j.success) throw new Error((j.error || 'A conversão falhou.') + ' Vamos tentar de novo na próxima vez que você abrir a carteira.');
  return { hash: j.hash, cents: j.cents, from: j.from, amount: j.amount };
}

// Envios para conversão que ainda não viraram BRZ (ex.: a internet caiu no meio). Ficam no aparelho.
const PKEY = 'soberano-conv-pending';
function pending(wallet, hash, add) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(PKEY) || '[]'); } catch (e) { list = []; }
  list = list.filter((x) => x.hash !== hash);
  if (add) list.push({ wallet, hash, at: Date.now() });
  try { localStorage.setItem(PKEY, JSON.stringify(list.slice(-20))); } catch (e) {}
  return list;
}
async function claimConversion(wallet, hash) {
  const r = await fetch('/api/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hash, wallet })
  });
  const j = await r.json().catch(() => ({}));
  // Sucesso, já convertido ou envio inválido: não adianta tentar de novo.
  if (r.ok || r.status === 409 || r.status === 400) pending(wallet, hash, false);
  return Object.assign({ success: r.ok && j.success }, j);
}
// Tenta de novo as conversões pendentes desta carteira. Devolve quantas deram certo.
async function retryPending(wallet) {
  const list = pending(wallet, '', false).filter((x) => x.wallet === wallet);
  let ok = 0;
  for (const p of list) { try { if ((await claimConversion(wallet, p.hash)).success) ok++; } catch (e) {} }
  return ok;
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

async function disconnect() { if (kit) await kit.disconnect(); }

window.SoberanoWallet = { supported, config, create, connect, balanceCents, balances, convert, retryPending, fundTestXlm, transfer, testDeposit, disconnect };
window.dispatchEvent(new Event('soberano-wallet-ready'));
