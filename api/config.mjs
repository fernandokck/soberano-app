// GET /api/config — configuração pública que o app precisa para criar e usar a carteira.
// Nada secreto sai daqui.
import { network, token, json } from './_config.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Use GET' });
  const net = network();
  const tk = token(net);
  json(res, 200, {
    network: net.name,
    rpcUrl: net.rpcUrl,
    networkPassphrase: net.networkPassphrase,
    accountWasmHash: net.accountWasmHash,
    webauthnVerifierAddress: net.webauthnVerifierAddress,
    explorer: net.explorer,
    token: { code: tk.code, contract: tk.contract, decimals: tk.decimals },
    testDeposits: net.name === 'testnet' && !!tk.issuer
  });
}
