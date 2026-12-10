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
  explorer: 'https://stellar.expert/explorer/testnet'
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
    explorer: TESTNET.explorer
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

export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
