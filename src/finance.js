/* ---------- Documentos, PIX, boleto e QR Code reais ---------- */

const onlyDigits = (s) => String(s || '').replace(/\D/g, '');

function cpfValid(v) {
  const d = onlyDigits(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}

function cnpjValid(v) {
  const d = onlyDigits(v);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const dv = (n) => { const w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += Number(d[i]) * w[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === Number(d[12]) && dv(13) === Number(d[13]);
}
const fmtCnpj = (v) => { const d = onlyDigits(v).slice(0, 14); return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2'); };
const fmtCpf = (v) => { const d = onlyDigits(v).slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };

// Texto sem acento, em maiúsculas, só com caracteres aceitos pelo padrão PIX.
const asciiUp = (s, max) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').toUpperCase().trim().slice(0, max);

// Normaliza a chave PIX como o Banco Central espera.
function pixKeyNormalize(k) {
  k = String(k || '').trim();
  if (/^\S+@\S+\.\S+$/.test(k)) return { key: k.toLowerCase(), type: 'E-mail' };
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return { key: k.toLowerCase(), type: 'Chave aleatória' };
  const d = onlyDigits(k);
  if (/^\+/.test(k) || (d.length >= 12 && d.length <= 13 && d.startsWith('55'))) return { key: '+' + d, type: 'Celular' };
  if (d.length === 11 && cpfValid(d)) return { key: d, type: 'CPF' };
  if (d.length === 14 && cnpjValid(d)) return { key: d, type: 'CNPJ' };
  if (d.length === 10 || d.length === 11) return { key: '+55' + d, type: 'Celular' };
  return null;
}

// CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido no fim do BR Code.
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// PIX copia e cola (BR Code estático do Banco Central) com valor e identificador.
function pixBRCode({ key, name, city, amountCents, txid, info }) {
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const gui = f('00', 'br.gov.bcb.pix') + f('01', key) + (info ? f('02', asciiUp(info, 40)) : '');
  const tx = (String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25)) || '***';
  const payload = f('00', '01') + f('26', gui) + f('52', '0000') + f('53', '986') +
    (amountCents ? f('54', (amountCents / 100).toFixed(2)) : '') + f('58', 'BR') +
    f('59', asciiUp(name, 25) || 'SOBERANO') + f('60', asciiUp(city, 15) || 'SAO PAULO') + f('62', f('05', tx)) + '6304';
  return payload + crc16(payload);
}

/* Boleto de cobrança no padrão FEBRABAN (44 dígitos + linha digitável de 47).
   O código segue as regras oficiais (fator de vencimento, valor e dígitos verificadores).
   Para ser pago na rede bancária ele precisa ser REGISTRADO por um banco parceiro:
   troque BOLETO_BANCO e o campo livre pelos dados que o banco devolver no registro. */
const BOLETO_BANCO = '000'; // código do banco emissor parceiro (a definir)

const mod10 = (num) => { let s = 0, w = 2; for (let i = num.length - 1; i >= 0; i--) { let p = Number(num[i]) * w; if (p > 9) p = Math.floor(p / 10) + (p % 10); s += p; w = w === 2 ? 1 : 2; } return (10 - (s % 10)) % 10; };
const mod11Boleto = (num) => { let s = 0, w = 2; for (let i = num.length - 1; i >= 0; i--) { s += Number(num[i]) * w; w = w === 9 ? 2 : w + 1; } const dv = 11 - (s % 11); return dv === 0 || dv === 10 || dv === 11 ? 1 : dv; };

function fatorVencimento(dueIso) {
  const base = Date.UTC(1997, 9, 7);
  const [y, m, d] = dueIso.slice(0, 10).split('-').map(Number);
  const days = Math.round((Date.UTC(y, m - 1, d) - base) / 86400000);
  // Em 22/02/2025 o fator chegou a 10.000 e recomeçou em 1.000.
  return String(days > 9999 ? ((days - 10000) % 9000) + 1000 : days).padStart(4, '0');
}

function boletoCodes({ dueIso, amountCents, ref }) {
  const valor = String(Math.min(amountCents, 9999999999)).padStart(10, '0');
  // Campo livre (25 dígitos): "nosso número" a partir do nº do invoice + dígitos de controle.
  let seed = onlyDigits(ref); let h = 7;
  for (const ch of String(ref)) h = (h * 31 + ch.charCodeAt(0)) % 1000000007;
  const campoLivre = (seed + String(h)).padStart(25, '0').slice(-25);
  const semDv = BOLETO_BANCO + '9' + fatorVencimento(dueIso) + valor + campoLivre;
  const dvGeral = mod11Boleto(semDv);
  const barras = semDv.slice(0, 4) + dvGeral + semDv.slice(4);
  const c1 = BOLETO_BANCO + '9' + campoLivre.slice(0, 5), c2 = campoLivre.slice(5, 15), c3 = campoLivre.slice(15, 25);
  const linha = c1.slice(0, 5) + '.' + c1.slice(5) + mod10(c1) + ' ' +
    c2.slice(0, 5) + '.' + c2.slice(5) + mod10(c2) + ' ' +
    c3.slice(0, 5) + '.' + c3.slice(5) + mod10(c3) + ' ' +
    dvGeral + ' ' + fatorVencimento(dueIso) + valor;
  return { barras, linha };
}

// Código de barras Intercalado 2 de 5 (ITF), o mesmo dos boletos impressos.
function itfSvg(digits, cls) {
  const P = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];
  const N = 1, W = 3; let x = 0, bars = '';
  const bar = (w) => { bars += '<rect x="' + x + '" y="0" width="' + w + '" height="60"/>'; x += w; };
  const gap = (w) => { x += w; };
  bar(N); gap(N); bar(N); gap(N); // início
  for (let i = 0; i < digits.length; i += 2) {
    const b = P[Number(digits[i])], s = P[Number(digits[i + 1])];
    for (let j = 0; j < 5; j++) { bar(b[j] === 'w' ? W : N); gap(s[j] === 'w' ? W : N); }
  }
  bar(W); gap(N); bar(N); // fim
  return '<svg viewBox="0 0 ' + x + ' 60" preserveAspectRatio="none" class="' + (cls || 'w-full h-16') + '" role="img" aria-label="Código de barras do boleto"><g fill="#121733">' + bars + '</g></svg>';
}

// QR Code de verdade (lido por qualquer app de banco).
function qrRealSvg(text, size, color) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
  return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" width="' + size + '" height="' + size + '" role="img" aria-label="QR Code PIX" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path fill="' + (color || '#121733') + '" d="' + d + '"/></svg>';
}

// Reduz uma imagem enviada (logo) para caber no aparelho.
function shrinkImage(file, maxSide) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error('Escolha um arquivo de imagem (PNG, JPG ou SVG).'));
    const r = new FileReader();
    r.onerror = () => no(new Error('Não foi possível ler a imagem.'));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => no(new Error('Imagem inválida.'));
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/png'));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

// Dados da empresa a partir do cadastro (conta PJ).
const companyFrom = (k) => ({ name: k.company, cnpj: k.cnpj, fantasy: k.fantasy || '', payDay: 5 });
const isCompany = () => !!(S && S.company && S.company.cnpj);
