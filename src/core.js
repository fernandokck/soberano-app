const IMG = __IMGS__;
const RATE = 13.4; // taxa fictícia, % ao ano
const LTV = 0.7;   // o cofre libera 70% como limite
const KEY = 'soberano-app-v2';
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brl0 = (c) => brl(c).replace(',00', '');
const parseMoney = (s) => { const d = String(s).replace(/\D/g, ''); return d ? Number(d.slice(-13)) : 0; };
const fmtCents = (c) => (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => new Date();
const iso = (d) => { const z = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); };
const daysAgo = (n, h, m) => { const d = today(); d.setDate(d.getDate() - n); d.setHours(h, m, 0, 0); return iso(d); };
const dayLabel = (s) => { const d = new Date(s), t = today(), y = new Date(t); y.setDate(t.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return 'Hoje'; if (d.toDateString() === y.toDateString()) return 'Ontem';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }); };
const hm = (s) => s.slice(11, 16);
const uid = () => Math.random().toString(36).slice(2, 9);
const dRate = Math.pow(1 + RATE / 100, 1 / 252) - 1;
const pct = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';

const contacts = [
  { u: 'bia.almeida', name: 'Beatriz Almeida', bg: '#F8EED4' },
  { u: 'lucas.prado', name: 'Lucas Prado', bg: '#E5F3EB' },
  { u: 'lia.costa', name: 'Lia Costa', bg: '#EFE6D6' },
  { u: 'caio.mendes', name: 'Caio Mendes', bg: '#E4E8F5' },
  { u: 'rafa.souza', name: 'Rafaela Souza', bg: '#F8EED4' },
  { u: 'joao.pedro', name: 'João Pedro', bg: '#E5F3EB' }
];

function bizDays(n) { const out = []; const d = today(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() - 1);
  while (out.length < n) { if (d.getDay() !== 0 && d.getDay() !== 6) out.push(iso(d)); d.setDate(d.getDate() - 1); } return out.reverse(); }
function seedVault(principal) {
  let amt = principal; const log = [];
  for (const at of bizDays(22)) { const y = Math.round(amt * dRate); amt += y; log.push({ at, amount: y, total: amt }); }
  return { deposited: principal, amount: amt, earned: amt - principal, log, lastYield: log.length ? log[log.length - 1].at.slice(0, 10) : '' };
}
function accrue() { // credita o rendimento do dia útil de hoje, uma vez
  if (!S.vault || !S.vault.log) return; const d = today(); if (d.getDay() === 0 || d.getDay() === 6) return;
  const key = iso(d).slice(0, 10); if (S.vault.lastYield === key) return;
  const y = Math.round(S.vault.amount * dRate); if (!y) return; d.setHours(9, 0, 0, 0);
  S.vault.amount += y; S.vault.earned += y; S.vault.log.push({ at: iso(d), amount: y, total: S.vault.amount }); S.vault.log = S.vault.log.slice(-60); S.vault.lastYield = key; save();
}
const todayYield = () => { const k = iso(today()).slice(0, 10); const e = (S.vault.log || []).filter((x) => x.at.slice(0, 10) === k); return e.length ? e[e.length - 1].amount : Math.round(S.vault.amount * dRate); };
function seed(user) {
  return {
    user, logged: true, kyc: 'approved', hide: false,
    keys: [{ t: 'CPF', v: '•••.482.•••-10' }, { t: 'E-mail', v: user.email }, { t: 'Celular', v: '(11) •••••-2048' }],
    vault: seedVault(400000),
    card: { used: 50000, due: 10, locked: false, show: false, pan: '4984 7390 1846 2048', cvv: '842', exp: '09/30' },
    goals: [
      { id: uid(), name: 'Teto de gastos mensal', kind: 'spend', target: 180000, saved: 129000 },
      { id: uid(), name: 'Reserva de emergência', kind: 'invest', target: 1000000, saved: 400000 }
    ],
    charges: [], boletos: [],
    txs: [
      { id: uid(), dir: 'in', kind: 'pix', label: 'Depósito por PIX', amount: 300000, at: daysAgo(6, 9, 12), cat: 'Entradas' },
      { id: uid(), dir: 'out', kind: 'qr', label: 'Mercado Bom Preço', amount: 18790, at: daysAgo(4, 18, 40), cat: 'Alimentação' },
      { id: uid(), dir: 'out', kind: 'card', label: 'Posto Avenida', amount: 15000, at: daysAgo(3, 8, 5), cat: 'Transporte', viaCredit: true },
      { id: uid(), dir: 'out', kind: 'card', label: 'Livraria Central', amount: 35000, at: daysAgo(2, 15, 30), cat: 'Lazer', viaCredit: true },
      { id: uid(), dir: 'in', kind: 'boleto', label: 'Boleto pago por Studio Arte', amount: 25000, at: daysAgo(1, 16, 22), cat: 'Entradas' },
      { id: uid(), dir: 'out', kind: 'qr', label: 'Padaria do Bairro', amount: 1800, at: daysAgo(1, 7, 50), cat: 'Alimentação' },
      { id: uid(), dir: 'in', kind: 'pix', label: 'PIX de Lucas Prado', amount: 45000, at: daysAgo(0, 14, 2), cat: 'Entradas' },
      { id: uid(), dir: 'out', kind: 'send', label: 'Para @bia.almeida', amount: 3250, at: daysAgo(0, 12, 40), cat: 'Pessoas', note: 'Almoço' }
    ]
  };
}

let S = null;
try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
if (!S || (S.vault && !S.vault.log)) S = { logged: false, user: null };
let tmp = {};
let hub = 'conta';
let navStack = [];
let navInternal = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const balance = () => (S.txs || []).filter((t) => !t.viaCredit).reduce((a, t) => a + (t.dir === 'in' ? t.amount : -t.amount), 0);
const limit = () => Math.round((S.vault ? S.vault.amount : 0) * LTV);
const avail = () => Math.max(0, limit() - S.card.used);
const vaultFree = () => Math.max(0, (S.vault ? S.vault.amount : 0) - Math.min(S.vault ? S.vault.amount : 0, Math.ceil((S.card ? S.card.used : 0) / LTV)));
const addTx = (t) => { S.txs.push(Object.assign({ id: uid(), at: iso(today()) }, t)); save(); };
let toastT;
function toast(msg) {
  let el = $('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast fixed left-1/2 -translate-x-1/2 bottom-24 z-50 max-w-[90vw] px-gutter-lg py-gutter-md rounded-md bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-lg shadow-lg';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  clearTimeout(toastT);
  toastT = setTimeout(() => el.remove(), 2600);
}
// Carteira de autocustódia: dist/wallet.js só é baixado quando a tela da carteira abre.
let walletP = null;
function loadWallet() {
  if (window.SoberanoWallet) return Promise.resolve(window.SoberanoWallet);
  if (!walletP) {
    walletP = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = '/wallet.js';
      s.onload = () => (window.SoberanoWallet ? ok(window.SoberanoWallet) : no(new Error('A carteira não carregou.')));
      s.onerror = () => { walletP = null; s.remove(); no(new Error('Não foi possível carregar a carteira. Confira sua conexão.')); };
      document.head.appendChild(s);
    });
  }
  return walletP;
}
const wErr = (e) => {
  const n = e && e.name, m = (e && e.message) || String(e || '');
  if (n === 'NotAllowedError' || /not allowed|cancel|abort/i.test(m)) return 'A passkey foi cancelada. Tente de novo quando quiser.';
  return m || 'Algo deu errado. Tente de novo.';
};
const shortAddr = (a) => (a ? a.slice(0, 6) + '…' + a.slice(-6) : '');
const copy = (txt) => { try { navigator.clipboard.writeText(txt).then(() => toast('Copiado!'), () => toast('Selecione o texto para copiar')); } catch (e) { toast('Selecione o texto para copiar'); } };
