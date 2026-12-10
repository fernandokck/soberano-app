// GET /api/config — configuração pública que o app precisa para criar e usar a carteira.
// Nada secreto sai daqui.
import { network, token, testIssuer, depositAssets, quotesBRL, json, CONVERT_MIN_REAIS, CONVERT_MAX_REAIS } from './_config.mjs';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Use GET' });
  const net = network();
  const tk = token(net);
  const issuer = net.name === 'testnet' ? testIssuer() : null;
  const q = await quotesBRL();
  json(res, 200, {
    network: net.name,
    rpcUrl: net.rpcUrl,
    networkPassphrase: net.networkPassphrase,
    accountWasmHash: net.accountWasmHash,
    webauthnVerifierAddress: net.webauthnVerifierAddress,
    explorer: net.explorer,
    token: { code: tk.code, contract: tk.contract, decimals: tk.decimals },
    // Tokens que a carteira reconhece e converte em BRZ, com a cotação em reais
    assets: depositAssets(net).map((a) => ({ code: a.code, contract: a.contract, decimals: a.decimals, brl: q[a.code] })),
    quoteEstimated: !!q.estimated,
    nativeContract: depositAssets(net).find((a) => a.code === 'XLM')?.contract || null,
    // Tesouro que recebe o token e emite BRZ de teste
    treasury: issuer && tk.contract ? issuer.publicKey() : null,
    convertMinCents: Math.round(CONVERT_MIN_REAIS * 100),
    convertMaxCents: Math.round(CONVERT_MAX_REAIS * 100),
    testDeposits: net.name === 'testnet' && !!tk.issuer
  });
}
