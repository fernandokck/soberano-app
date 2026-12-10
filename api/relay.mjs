// POST /api/relay — repassa transações assinadas pela passkey para o relayer,
// que monta o envelope e paga as taxas da rede. A URL e a chave do relayer ficam só no servidor.
import { network, json } from './_config.mjs';

const MAX_BODY = 64 * 1024;

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { success: false, error: 'Use POST' });
  const net = network();
  if (!net.relayerUpstream) return json(res, 503, { success: false, error: 'Relayer não configurado (RELAYER_UPSTREAM_URL).' });

  let body;
  try { body = await readBody(req); } catch (e) { return json(res, 400, { success: false, error: 'Corpo inválido' }); }

  // Só aceitamos os dois formatos do smart-account-kit: { func, auth } ou { xdr }.
  const out = {};
  if (typeof body.xdr === 'string') out.xdr = body.xdr;
  else if (typeof body.func === 'string' && Array.isArray(body.auth) && body.auth.every((a) => typeof a === 'string')) { out.func = body.func; out.auth = body.auth; }
  else return json(res, 400, { success: false, error: 'Esperado { func, auth } ou { xdr }' });
  if (JSON.stringify(out).length > MAX_BODY) return json(res, 413, { success: false, error: 'Transação grande demais' });

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.RELAYER_API_KEY) headers.Authorization = 'Bearer ' + process.env.RELAYER_API_KEY;

  try {
    const r = await fetch(net.relayerUpstream, { method: 'POST', headers, body: JSON.stringify(out), signal: AbortSignal.timeout(55000) });
    const text = await r.text();
    res.statusCode = r.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(text || '{}');
  } catch (e) {
    json(res, 502, { success: false, error: 'Relayer indisponível: ' + (e && e.message ? e.message : 'erro') });
  }
}
