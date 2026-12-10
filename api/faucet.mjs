// POST /api/faucet — SÓ TESTNET. Simula a chegada de um PIX: o emissor de teste
// cria "BRZ de teste" e envia para a carteira do usuário. Em produção, quem faz isso
// é o parceiro de PIX (Transfero/Avenia), nunca o Soberano.
import { rpc, StrKey } from '@stellar/stellar-sdk';
import { network, testIssuer, token, json } from './_config.mjs';
import { ensureIssuer, ensureTokenContract, mint } from './_stellar.mjs';

const MAX_REAIS = 1000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { success: false, error: 'Use POST' });
  const net = network();
  if (net.name !== 'testnet') return json(res, 403, { success: false, error: 'Depósito de teste só existe na testnet.' });
  const issuer = testIssuer();
  const tk = token(net);
  if (!issuer || !tk.contract) return json(res, 501, { success: false, error: 'Configure TESTNET_ISSUER_SECRET na Vercel para liberar depósitos de teste.' });

  const body = (req.body && typeof req.body === 'object') ? req.body : {};
  const to = String(body.to || '');
  const reais = Number(body.amount);
  if (!StrKey.isValidContract(to)) return json(res, 400, { success: false, error: 'Endereço de carteira inválido.' });
  if (!(reais > 0) || reais > MAX_REAIS) return json(res, 400, { success: false, error: 'Valor entre R$ 0,01 e R$ ' + MAX_REAIS + '.' });

  const units = BigInt(Math.round(reais * 100)) * 100000n; // 7 casas decimais
  const server = new rpc.Server(net.rpcUrl);
  try {
    await ensureIssuer(server, net, issuer);
    await ensureTokenContract(server, net, issuer, tk);
    const hash = await mint(server, net, issuer, tk, to, units);
    json(res, 200, { success: true, hash });
  } catch (e) {
    json(res, 502, { success: false, error: e && e.message ? e.message : 'Falha no depósito de teste' });
  }
}
