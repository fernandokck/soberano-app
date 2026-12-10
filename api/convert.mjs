// POST /api/convert — SÓ TESTNET. O usuário já enviou (assinando com a passkey) XLM, USDC ou EURC
// da carteira dele para o tesouro do Soberano. Aqui conferimos essa transação na rede e
// creditamos o valor equivalente em BRZ de teste na mesma carteira.
// Em produção isso vira uma troca real (DEX/parceiro), não emissão de BRZ.
import { rpc, Address, StrKey, TransactionBuilder, FeeBumpTransaction, scValToNative } from '@stellar/stellar-sdk';
import { network, testIssuer, token, depositAssets, quotesBRL, json } from './_config.mjs';
import { ensureIssuer, ensureTokenContract, mint, claimOnce } from './_stellar.mjs';

const MAX_AGE_S = 2 * 60 * 60; // só aceita envios das últimas 2 horas
const MAX_REAIS = 5000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { success: false, error: 'Use POST' });
  const net = network();
  if (net.name !== 'testnet') return json(res, 403, { success: false, error: 'Conversão de teste só existe na testnet.' });
  const issuer = testIssuer();
  const tk = token(net);
  if (!issuer || !tk.contract) return json(res, 501, { success: false, error: 'Configure TESTNET_ISSUER_SECRET na Vercel para liberar a conversão.' });

  const body = (req.body && typeof req.body === 'object') ? req.body : {};
  const hash = String(body.hash || '').toLowerCase();
  const wallet = String(body.wallet || '');
  if (!/^[0-9a-f]{64}$/.test(hash)) return json(res, 400, { success: false, error: 'Hash de transação inválido.' });
  if (!StrKey.isValidContract(wallet)) return json(res, 400, { success: false, error: 'Carteira inválida.' });

  const server = new rpc.Server(net.rpcUrl);
  try {
    // 1. A transação existe, deu certo e é recente?
    const t = await server.pollTransaction(hash, { attempts: 10 });
    if (t.status !== 'SUCCESS') return json(res, 400, { success: false, error: 'O envio ainda não foi confirmado na rede.' });
    if (t.createdAt && Date.now() / 1000 - Number(t.createdAt) > MAX_AGE_S) return json(res, 400, { success: false, error: 'Esse envio é antigo demais para converter.' });

    // 2. É exatamente token.transfer(carteira -> tesouro, valor) de um token aceito?
    const parsed = TransactionBuilder.fromXDR(t.envelopeXdr, net.networkPassphrase);
    const inner = parsed instanceof FeeBumpTransaction ? parsed.innerTransaction : parsed;
    if (inner.operations.length !== 1 || inner.operations[0].type !== 'invokeHostFunction') return json(res, 400, { success: false, error: 'Transação não é uma transferência de token.' });
    const fn = inner.operations[0].func;
    const ic = fn && fn.invokeContract;
    if (!ic || String(ic.functionName) !== 'transfer' || ic.args.length !== 3) return json(res, 400, { success: false, error: 'Transação não é uma transferência de token.' });
    const contract = Address.fromScAddress(ic.contractAddress).toString();
    const asset = depositAssets(net).find((a) => a.contract === contract);
    if (!asset) return json(res, 400, { success: false, error: 'Token não aceito para conversão.' });
    const [from, to, amount] = ic.args.map(scValToNative);
    if (from !== wallet) return json(res, 400, { success: false, error: 'O envio não saiu desta carteira.' });
    if (to !== issuer.publicKey()) return json(res, 400, { success: false, error: 'O envio não foi para o tesouro do Soberano.' });
    const units = BigInt(amount);
    if (units <= 0n) return json(res, 400, { success: false, error: 'Valor inválido.' });

    // 3. Cotação e valor em BRZ (7 casas decimais)
    const q = await quotesBRL();
    const price = q[asset.code];
    const reais = (Number(units) / 1e7) * price;
    if (!(reais >= 0.01)) return json(res, 400, { success: false, error: 'Valor pequeno demais para converter.' });
    if (reais > MAX_REAIS) return json(res, 400, { success: false, error: 'No teste, convertemos até R$ ' + MAX_REAIS + ' por vez.' });
    const cents = Math.floor(reais * 100);
    const brzUnits = BigInt(cents) * 100000n;

    // 4. Garante que esse envio só seja convertido uma vez, depois emite o BRZ.
    await ensureIssuer(server, net, issuer);
    await ensureTokenContract(server, net, issuer, tk);
    if (!(await claimOnce(server, net, issuer, hash))) return json(res, 409, { success: false, error: 'Esse envio já foi convertido.' });
    const mintHash = await mint(server, net, issuer, tk, wallet, brzUnits);

    json(res, 200, { success: true, hash: mintHash, from: asset.code, amount: Number(units) / 1e7, price, cents, estimated: !!q.estimated });
  } catch (e) {
    json(res, 502, { success: false, error: e && e.message ? e.message : 'Falha na conversão' });
  }
}
