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

// Saldo do token (BRZ) da carteira, em centavos de real.
async function balanceCents(contractId) {
  const c = await config();
  if (!c.token || !c.token.contract) return null;
  const server = new rpc.Server(c.rpcUrl);
  const tx = new TransactionBuilder(new Account(NULL_ACCOUNT, '0'), { fee: BASE_FEE, networkPassphrase: c.networkPassphrase })
    .addOperation(new Contract(c.token.contract).call('balance', new Address(contractId).toScVal()))
    .setTimeout(30).build();
  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    // Token ainda não existe na rede (nenhum depósito de teste feito): saldo zero.
    if (/MissingValue|non-existent|not found/i.test(sim.error || '')) return 0;
    throw new Error('Não foi possível ler o saldo.');
  }
  const units = BigInt(scValToNative(sim.result.retval));
  const scale = 10n ** BigInt((c.token.decimals || 7) - 2);
  return Number(units / scale);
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

window.SoberanoWallet = { supported, config, create, connect, balanceCents, transfer, testDeposit, disconnect };
window.dispatchEvent(new Event('soberano-wallet-ready'));
