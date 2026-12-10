// POST /api/convert — SÓ TESTNET. Converte em BRZ os tokens (XLM, USDC, EURC) que a carteira
// enviou para o tesouro do Soberano. REGRA: o tesouro nunca fica com o dinheiro do usuário.
// Todo envio verificado termina convertido em BRZ OU devolvido à carteira.
//
// Corpos aceitos:
//   { hash, wallet }  — processa um envio específico (logo depois de assinar)
//   { wallet }        — procura no histórico do tesouro envios desta carteira ainda não
//                       processados (ex.: a conexão caiu) e resolve cada um.
// Em produção isso vira uma troca real (DEX/parceiro), não emissão de BRZ.
import { rpc, Address, StrKey, TransactionBuilder, FeeBumpTransaction, scValToNative } from '@stellar/stellar-sdk';
import { network, testIssuer, token, depositAssets, quotesBRL, json, CONVERT_MIN_REAIS, CONVERT_MAX_REAIS } from './_config.mjs';
import { ensureIssuer, ensureTokenContract, mint, refund, claimOnce, unclaim, isClaimed } from './_stellar.mjs';

const fmt = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Lê e valida a transação. Devolve { asset, units } se for token.transfer(carteira -> tesouro).
async function readTransfer(server, net, issuer, hash, wallet) {
  const t = await server.pollTransaction(hash, { attempts: 10 });
  if (t.status !== 'SUCCESS') return { error: 'O envio ainda não foi confirmado na rede.', status: 400 };
  const parsed = TransactionBuilder.fromXDR(t.envelopeXdr, net.networkPassphrase);
  const inner = parsed instanceof FeeBumpTransaction ? parsed.innerTransaction : parsed;
  const op = inner.operations.length === 1 ? inner.operations[0] : null;
  const ic = op && op.type === 'invokeHostFunction' && op.func ? op.func.invokeContract : null;
  if (!ic || String(ic.functionName) !== 'transfer' || ic.args.length !== 3) return { error: 'Transação não é uma transferência de token.', status: 400 };
  const asset = depositAssets(net).find((a) => a.contract === Address.fromScAddress(ic.contractAddress).toString());
  const [from, to, amount] = ic.args.map(scValToNative);
  if (!asset || from !== wallet || to !== issuer.publicKey()) return { error: 'Esse envio não é desta carteira para o tesouro.', status: 400 };
  const units = BigInt(amount);
  if (units <= 0n) return { error: 'Valor inválido.', status: 400 };
  return { asset, units };
}

// Converte ou devolve um envio já validado. Marca o hash antes, para nunca processar duas vezes.
async function settle(server, net, issuer, tk, hash, wallet, asset, units) {
  if (!(await claimOnce(server, net, issuer, hash))) return { status: 409, body: { success: false, error: 'Esse envio já foi processado.' } };
  const q = await quotesBRL();
  const price = q[asset.code];
  const amount = Number(units) / 1e7;
  const reais = amount * price;
  try {
    if (reais < CONVERT_MIN_REAIS || reais > CONVERT_MAX_REAIS) {
      const refundHash = await refund(server, net, issuer, asset.contract, wallet, units);
      const why = reais > CONVERT_MAX_REAIS
        ? 'O valor (' + fmt(reais) + ') passa do limite de ' + fmt(CONVERT_MAX_REAIS) + ' por conversão.'
        : 'O valor é pequeno demais para converter.';
      return { status: 200, body: { success: false, refunded: true, hash: refundHash, from: asset.code, amount, error: why + ' Os ' + asset.code + ' voltaram para a sua carteira. Converta um valor menor.' } };
    }
    const cents = Math.floor(reais * 100);
    const mintHash = await mint(server, net, issuer, tk, wallet, BigInt(cents) * 100000n);
    return { status: 200, body: { success: true, hash: mintHash, from: asset.code, amount, price, cents, estimated: !!q.estimated } };
  } catch (e) {
    // Nada foi concluído: libera o hash para a próxima tentativa (a carteira tenta de novo sozinha).
    await unclaim(server, net, issuer, hash);
    throw e;
  }
}

// Envios desta carteira para o tesouro, pelo histórico público (Horizon), dos últimos 7 dias.
async function findTransfers(net, issuer, wallet) {
  const url = net.horizonUrl + '/accounts/' + issuer.publicKey() + '/operations?order=desc&limit=100';
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return [];
  const j = await r.json();
  const since = Date.now() - 7 * 24 * 3600 * 1000;
  const hashes = new Set();
  for (const op of (j._embedded && j._embedded.records) || []) {
    if (op.type !== 'invoke_host_function' || Date.parse(op.created_at) < since) continue;
    const ch = op.asset_balance_changes || [];
    if (ch.some((c) => c.type === 'transfer' && c.from === wallet && c.to === issuer.publicKey())) hashes.add(op.transaction_hash);
  }
  return [...hashes];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { success: false, error: 'Use POST' });
  const net = network();
  if (net.name !== 'testnet') return json(res, 403, { success: false, error: 'Conversão de teste só existe na testnet.' });
  const issuer = testIssuer();
  const tk = token(net);
  if (!issuer || !tk.contract) return json(res, 501, { success: false, error: 'Configure TESTNET_ISSUER_SECRET na Vercel para liberar a conversão.' });

  const body = (req.body && typeof req.body === 'object') ? req.body : {};
  const wallet = String(body.wallet || '');
  const hash = body.hash ? String(body.hash).toLowerCase() : '';
  if (!StrKey.isValidContract(wallet)) return json(res, 400, { success: false, error: 'Carteira inválida.' });
  if (hash && !/^[0-9a-f]{64}$/.test(hash)) return json(res, 400, { success: false, error: 'Hash de transação inválido.' });

  const server = new rpc.Server(net.rpcUrl);
  try {
    await ensureIssuer(server, net, issuer);
    await ensureTokenContract(server, net, issuer, tk);

    if (hash) {
      const tr = await readTransfer(server, net, issuer, hash, wallet);
      if (tr.error) return json(res, tr.status, { success: false, error: tr.error });
      const out = await settle(server, net, issuer, tk, hash, wallet, tr.asset, tr.units);
      return json(res, out.status, out.body);
    }

    // Modo recuperação: resolve todos os envios pendentes desta carteira.
    const results = [];
    for (const h of await findTransfers(net, issuer, wallet)) {
      if (await isClaimed(server, issuer, h)) continue;
      const tr = await readTransfer(server, net, issuer, h, wallet);
      if (tr.error) continue;
      try { results.push(Object.assign({ tx: h }, (await settle(server, net, issuer, tk, h, wallet, tr.asset, tr.units)).body)); }
      catch (e) { results.push({ tx: h, success: false, error: e.message }); }
    }
    json(res, 200, { success: true, results });
  } catch (e) {
    json(res, 502, { success: false, error: e && e.message ? e.message : 'Falha na conversão' });
  }
}
