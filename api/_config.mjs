// Configuração da rede Stellar usada pelas rotas /api.
// Tudo pode ser trocado por variáveis de ambiente na Vercel; os padrões apontam para a TESTNET.
import { Asset, Keypair, Networks } from '@stellar/stellar-sdk';

const TESTNET = {
  rpcUrl: 'https://soroban-testnet.stellar.org',
  networkPassphrase: Networks.TESTNET,
  // OpenZeppelin smart account (stellar-accounts v0.8.0) e verificador WebAuthn (passkey)
  accountWasmHash: 'c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1',
  webauthnVerifierAddress: 'CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F',
  // Proxy de relayer público da Stellar para testnet (paga as taxas)
  relayerUpstream: 'https://smart-account-relayer-proxy.sdf-ecosystem.workers.dev',
  explorer: 'https://stellar.expert/explorer/testnet',
  horizonUrl: 'https://horizon-testnet.stellar.org'
};

const env = (k) => (process.env[k] || '').trim();

export function network() {
  const isMain = env('STELLAR_NETWORK') === 'mainnet';
  if (isMain) {
    // Em mainnet nada tem valor padrão: tudo precisa vir das variáveis de ambiente.
    return {
      name: 'mainnet',
      rpcUrl: env('STELLAR_RPC_URL'),
      networkPassphrase: Networks.PUBLIC,
      accountWasmHash: env('ACCOUNT_WASM_HASH'),
      webauthnVerifierAddress: env('WEBAUTHN_VERIFIER_ADDRESS'),
      relayerUpstream: env('RELAYER_UPSTREAM_URL'),
      explorer: 'https://stellar.expert/explorer/public'
    };
  }
  return {
    name: 'testnet',
    rpcUrl: env('STELLAR_RPC_URL') || TESTNET.rpcUrl,
    networkPassphrase: TESTNET.networkPassphrase,
    accountWasmHash: env('ACCOUNT_WASM_HASH') || TESTNET.accountWasmHash,
    webauthnVerifierAddress: env('WEBAUTHN_VERIFIER_ADDRESS') || TESTNET.webauthnVerifierAddress,
    relayerUpstream: env('RELAYER_UPSTREAM_URL') || TESTNET.relayerUpstream,
    explorer: TESTNET.explorer,
    horizonUrl: env('HORIZON_URL') || TESTNET.horizonUrl
  };
}

// Emissor do "BRZ de teste" (só testnet). Em mainnet use TOKEN_CONTRACT com o contrato do BRZ real.
export function testIssuer() {
  const s = env('TESTNET_ISSUER_SECRET');
  if (!s) return null;
  try { return Keypair.fromSecret(s); } catch (e) { return null; }
}

export function token(net = network()) {
  const code = env('TOKEN_CODE') || 'BRZ';
  if (env('TOKEN_CONTRACT')) return { code, contract: env('TOKEN_CONTRACT'), decimals: 7 };
  const issuer = net.name === 'testnet' ? testIssuer() : null;
  if (!issuer) return { code, contract: null, decimals: 7 };
  return { code, contract: new Asset(code, issuer.publicKey()).contractId(net.networkPassphrase), decimals: 7, issuer: issuer.publicKey() };
}

// Limites de cada conversão, em reais.
export const CONVERT_MIN_REAIS = 0.01;
export const CONVERT_MAX_REAIS = 5000;

// Tokens que a carteira reconhece e converte em BRZ.
// Testnet: emissores de teste da Circle (USDC/EURC) e o XLM nativo.
const TESTNET_ISSUERS = {
  USDC: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5',
  EURC: 'GB3Q6QDZYTHWT7E5PVS3W7FUT5GVAFC5KSZFFLPU25GO7VTC3NM2ZTVO'
};
export function depositAssets(net = network()) {
  if (net.name !== 'testnet') return [];
  return [
    { code: 'XLM', asset: Asset.native() },
    { code: 'USDC', asset: new Asset('USDC', TESTNET_ISSUERS.USDC) },
    { code: 'EURC', asset: new Asset('EURC', TESTNET_ISSUERS.EURC) }
  ].map((a) => ({ code: a.code, asset: a.asset, contract: a.asset.contractId(net.networkPassphrase), decimals: 7 }));
}

// Cotação em reais (CoinGecko), guardada por 60 s. Se a API falhar, usa um valor de referência e avisa.
const FALLBACK_BRL = { XLM: 0.7, USDC: 5.8, EURC: 6.2 };
let quoteCache = null;
export async function quotesBRL() {
  if (quoteCache && Date.now() - quoteCache.at < 60000) return quoteCache.data;
  try {
    const r = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=stellar,usd-coin,euro-coin&vs_currencies=brl', { signal: AbortSignal.timeout(6000) });
    const j = await r.json();
    const data = { XLM: j.stellar.brl, USDC: j['usd-coin'].brl, EURC: j['euro-coin'].brl, estimated: false };
    if (!(data.XLM > 0 && data.USDC > 0 && data.EURC > 0)) throw new Error('cotação incompleta');
    quoteCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    return Object.assign({ estimated: true }, FALLBACK_BRL);
  }
}

export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
