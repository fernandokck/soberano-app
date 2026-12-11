/* ---------- Design system: ícones e classes ---------- */
const I = (n, cls, fill) => '<span class="material-symbols-outlined ' + (cls || 'text-title-lg') + '" aria-hidden="true"' + (fill ? ' style="font-variation-settings:\'FILL\' 1"' : '') + '>' + n + '</span>';
const BTN = 'inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md min-h-[48px] rounded-full font-label text-label-lg active:scale-95 transition-transform duration-tap-feedback ease-tap-feedback disabled:opacity-40 disabled:active:scale-100 disabled:cursor-not-allowed cursor-pointer ';
const B_PRI = BTN + 'bg-light-primary text-light-on-primary hover:bg-light-primary-container shadow-sm';
const B_GOLD = BTN + 'bg-brand-gold text-light-on-background shadow-sm';
const B_TON = BTN + 'bg-light-secondary-container text-light-on-secondary-container';
const B_OUT = BTN + 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low';
const B_NAVY = BTN + 'bg-brand-navy-hover text-light-on-primary';
const ICB = 'inline-flex items-center justify-center w-10 h-10 rounded-full flex-none active:scale-95 transition-transform duration-tap-feedback ease-tap-feedback cursor-pointer ';
const CARD = 'bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm';
const INP = 'w-full min-h-[48px] rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg font-body text-body-lg text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none transition-colors';
const LBL = 'font-label text-label-md text-light-on-surface';
const CHIP = 'inline-flex items-center justify-center gap-gutter-xs px-gutter-lg min-h-[38px] rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface whitespace-nowrap aria-pressed:bg-light-primary aria-pressed:border-light-primary aria-pressed:text-light-on-primary active:scale-95 transition-transform duration-tap-feedback cursor-pointer';
const BADGE_OK = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm bg-light-tertiary-container text-light-on-tertiary-container whitespace-nowrap';
const BADGE_GOLD = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container whitespace-nowrap';
const BADGE_ERR = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm bg-light-error-container text-light-on-error-container whitespace-nowrap';
const ERR = 'font-body text-body-sm text-light-error min-h-[16px]';
const H2 = 'font-headline text-title-lg text-light-on-surface';
const MUT = 'font-body text-body-md text-light-on-surface-variant';
const SMALL = 'font-body text-body-sm text-light-on-surface-variant';
const NUM = 'tabular-nums whitespace-nowrap';
const ICT = 'w-10 h-10 rounded-full flex items-center justify-center flex-none ';

/* ---------- QR e código de barras ilustrativos ---------- */
function qrSvg(seedStr, size) {
  let h = 0; for (const ch of seedStr) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = 25; let cells = ''; const F = [[0, 0], [0, n - 7], [n - 7, 0]];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    let on = null;
    for (const [fr, fc] of F) { const y = r - fr, x = c - fc; if (y >= 0 && y < 7 && x >= 0 && x < 7) on = y === 0 || y === 6 || x === 0 || x === 6 || (y > 1 && y < 5 && x > 1 && x < 5); }
    if (on === null) { h = (h * 1103515245 + 12345) >>> 0; on = (h >>> 16) % 2 === 0; }
    if (on) cells += '<rect x="' + c + '" y="' + r + '" width="1" height="1"/>';
  }
  return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" width="' + size + '" height="' + size + '" role="img" aria-label="QR Code ilustrativo" class="bg-light-surface-container-lowest rounded-md shadow-sm"><g fill="#121733">' + cells + '</g></svg>';
}
function barcode(digits) { let x = 0, bars = '';
  for (const d of digits) { const w = 1 + (Number(d) % 3); bars += '<rect x="' + x + '" y="0" width="' + w + '" height="50"/>'; x += w + 1 + (Number(d) % 2); }
  return '<svg viewBox="0 0 ' + x + ' 50" preserveAspectRatio="none" class="w-full h-14 bg-light-surface-container-lowest" role="img" aria-label="Código de barras ilustrativo"><g fill="#121733">' + bars + '</g></svg>'; }
const pixCode = (amount, id) => '00020126580014BR.GOV.BCB.PIX0136soberano-' + id + '520400005303986540' + (amount / 100).toFixed(2) + '5802BR5908SOBERANO6009SAO PAULO62070503***6304' + id.slice(0, 4).toUpperCase();
const linhaDig = () => { let s = ''; for (let i = 0; i < 47; i++) s += Math.floor(Math.random() * 10); return s.slice(0, 5) + '.' + s.slice(5, 10) + ' ' + s.slice(10, 15) + '.' + s.slice(15, 21) + ' ' + s.slice(21, 26) + '.' + s.slice(26, 32) + ' ' + s[32] + ' ' + s.slice(33, 47); };

/* ---------- Rotas e Navegação ---------- */
const PUBLIC = ['inicio', 'entrar', 'cadastro', 'verificacao'];
const HUBS = ['conta', 'servicos'];
const routes = {};
let FULL = false;

function current() { return location.hash.slice(1) || (S.logged && S.kyc === 'approved' ? 'conta' : 'inicio'); }
function go(r) {
  const cur = current();
  if (cur && cur !== r && (!navStack.length || navStack[navStack.length - 1] !== cur)) {
    navStack.push(cur);
    if (navStack.length > 25) navStack.shift();
  }
  if (location.hash !== '#' + r) {
    navInternal = true;
    location.hash = r;
  }
  render();
}
function goBack() {
  const r = current();
  if (r === 'cadastro' || r === 'verificacao') {
    if ((tmp.k || 0) > 0) { tmp.k -= 1; tmp.approved = false; render(); return; }
    if (S && S.kyc !== 'approved') { S = { logged: false, user: null }; save(); }
    tmp = {}; navStack = []; go('inicio'); return;
  }
  if (r === 'depositar' && tmp.dep) { tmp.dep = null; render(); return; }
  if (r === 'enviar' && tmp.snd) {
    if (tmp.snd.done) { tmp.snd = null; }
    else if (tmp.snd.confirm) { tmp.snd.confirm = false; render(); return; }
    else if (tmp.snd.to) { tmp.snd = null; render(); return; }
  }
  if (r === 'cobrar' && tmp.chg) { tmp.chg = null; render(); return; }
  if (r === 'boleto' && (tmp.bol || tmp.inv)) { tmp.bol = null; tmp.inv = null; render(); return; }
  if (r === 'folha' && tmp.fo && tmp.fo !== 'list') { tmp.fo = 'list'; tmp.emp = null; render(); return; }
  if (r === 'sacar' && tmp.wd) { tmp.wd = null; render(); return; }
  if (r === 'pagar' && tmp.pay) {
    if (!tmp.pay.done) { tmp.pay = null; tmp.cam = false; camStop(); render(); return; }
  }
  camStop();
  tmp = {};
  let prev = null;
  while (navStack.length) {
    const candidate = navStack.pop();
    if (candidate && candidate !== r && !PUBLIC.includes(candidate)) { prev = candidate; break; }
  }
  const target = prev || (S.logged && S.kyc === 'approved' ? 'conta' : 'inicio');
  if (location.hash !== '#' + target) {
    navInternal = true;
    location.hash = target;
  }
  render();
}

function render() {
  let r = current();
  if (r === 'entrar') r = 'inicio';
  if (r === 'verificacao') r = 'cadastro';
  if (r === 'credito' || r === 'rendimento') r = r === 'credito' ? 'cartao' : 'cofre';
  if (!routes[r]) r = S.logged && S.kyc === 'approved' ? 'conta' : 'inicio';
  if ((!S.logged || S.kyc !== 'approved') && !PUBLIC.includes(r)) r = 'inicio';
  if (S.logged && S.kyc === 'approved' && PUBLIC.includes(r)) r = 'conta';
  if (HUBS.includes(r)) hub = r;
  if (S.logged && S.vault) accrue();
  FULL = false;
  const html = routes[r]();
  const inApp = S.logged && S.kyc === 'approved';
  $('#app').innerHTML = inApp
    ? shell(r, html)
    : '<div class="view max-w-md mx-auto min-h-[100dvh] flex flex-col bg-light-surface md:shadow-2xl">' + html + '</div>';
  window.scrollTo(0, 0);
  document.querySelectorAll('[data-scroll]').forEach((x) => { x.scrollTop = 0; });
  const f = document.querySelector('[data-autofocus]'); if (f && window.innerWidth > 700) f.focus();
  if (r === 'pagar' && tmp.cam) camAfter(); else camStop();
  if (r === 'soberano') { const box = $('#chatbox'); if (box) box.scrollTop = box.scrollHeight; }
}

const NAV = [
  ['conta', 'home', 'Início'],
  ['extrato', 'receipt_long', 'Extrato'],
  ['pagar', 'qr_code_scanner', 'Pagar QR'],
  ['cartao', 'credit_card', 'Cartão'],
  ['soberano', 'forum', 'Soberano IA']
];
function shell(r, html) {
  const on = (k) => k === r || (k === 'conta' && ['depositar', 'enviar', 'cobrar', 'boleto', 'sacar', 'cofre', 'servicos', 'metas', 'perfil', 'folha', 'convite'].includes(r) && !['extrato', 'pagar', 'cartao', 'soberano'].includes(r));
  const links = NAV.map(([k, i, l]) => {
    if (k === 'pagar') {
      return '<a href="#pagar" aria-label="Ativar câmera para pagar com QR Code" class="flex flex-col items-center justify-center gap-gutter-xs -mt-4">' +
        '<span class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary text-light-on-primary shadow-md active:scale-95 transition-transform duration-tap-feedback">' + I(i, 'text-headline-md') + '</span>' +
        '<span class="font-label text-label-sm text-light-on-surface">' + l + '</span></a>';
    }
    const active = on(k);
    return '<a href="#' + k + '"' + (active ? ' aria-current="page"' : '') + ' class="flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs ' + (active ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface') + '">' +
      '<span class="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full ' + (active ? 'bg-light-secondary-container text-light-on-secondary-container' : '') + '">' + I(i, 'text-title-md', active ? 1 : 0) + '</span>' +
      '<span class="font-label text-label-sm">' + l + '</span></a>';
  }).join('');
  return '<div class="relative h-[100dvh] max-w-md mx-auto flex flex-col bg-light-surface overflow-hidden md:shadow-2xl">' +
    '<main class="view flex-1 min-h-0 flex flex-col">' + html + '</main>' +
    (FULL ? '' : '<nav aria-label="Navegação principal" class="relative z-20 flex-none grid grid-cols-5 items-end bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-xs pt-gutter-sm pb-[calc(8px+env(safe-area-inset-bottom))]">' + links + '</nav>') + '</div>';
}

const backBtn = (cls) => '<button type="button" data-back="1" aria-label="Voltar" class="' + ICB + (cls || 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low') + '">' + I('arrow_back') + '</button>';
const top = (title, _back, sub, right) => '<header class="flex-none px-page-margin pt-section pb-gutter-md flex items-center justify-between gap-gutter-md">' +
  backBtn() +
  '<div class="flex-1 min-w-0 text-center"><h1 class="font-headline text-title-lg text-light-on-surface truncate">' + esc(title) + '</h1>' + (sub ? '<p class="' + SMALL + ' truncate">' + esc(sub) + '</p>' : '') + '</div>' +
  (right || '<span class="w-10 flex-none"></span>') + '</header>';
const tabTop = (title, sub, right) => '<header class="flex-none px-page-margin pt-section pb-gutter-md flex items-center justify-between gap-gutter-md">' +
  '<div class="flex items-center gap-gutter-md min-w-0">' + backBtn() +
  '<div class="min-w-0"><h1 class="font-headline text-headline-md text-light-on-surface truncate">' + esc(title) + '</h1>' + (sub ? '<p class="' + SMALL + ' truncate">' + esc(sub) + '</p>' : '') + '</div></div>' +
  (right || '') + '</header>';
const body = (html, cls) => '<div data-scroll class="flex-1 min-h-0 overflow-y-auto overscroll-contain px-page-margin pb-section flex flex-col gap-gutter-lg [&>*]:flex-none ' + (cls || '') + '">' + html + '</div>';
const kv = (a, b, cls) => '<div class="flex justify-between items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0"><span class="font-body text-body-md text-light-on-surface-variant">' + a + '</span><span class="font-label text-label-lg text-light-on-surface text-right ' + (cls || '') + '">' + b + '</span></div>';
const field = (id, label, attrs, hint) => '<div class="flex flex-col gap-gutter-xs"><label for="' + id + '" class="' + LBL + '">' + label + '</label><input id="' + id + '" class="' + INP + '" ' + (attrs || '') + '>' + (hint ? '<span class="' + SMALL + '">' + hint + '</span>' : '') + '</div>';
const amountField = (id, label, auto) => '<div class="flex flex-col gap-gutter-xs"><label for="' + id + '" class="' + LBL + '">' + label + '</label><div class="flex items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-lg focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary transition-colors"><span class="font-headline text-title-lg text-light-on-surface-variant">R$</span><input id="' + id + '" class="mny flex-1 min-w-0 border-0 bg-transparent px-0 py-gutter-md font-headline text-headline-lg text-light-on-surface tabular-nums focus:ring-0 placeholder:text-light-outline-variant" inputmode="numeric" autocomplete="off" placeholder="0,00" required' + (auto ? ' data-autofocus' : '') + '></div></div>';
const presets = (id, vals) => '<div class="flex flex-wrap gap-gutter-sm">' + vals.map((v) => '<button type="button" class="' + CHIP + '" data-fill="' + id + '" data-v="' + v + '">' + brl0(v) + '</button>').join('') + '</div>';
const errBox = (id) => '<div class="' + ERR + '" id="' + id + '" role="alert"></div>';
const btnRow = (a, b) => '<div class="grid grid-cols-2 gap-gutter-sm">' + a + b + '</div>';

// Tela azul-marinho com painel claro que sobe de baixo
const navyHead = (title, left, right) => '<header class="flex-none px-page-margin pt-section pb-gutter-md flex items-center justify-between gap-gutter-md">' + (left || '<span class="w-10"></span>') + '<h1 class="font-headline text-title-lg text-light-on-primary truncate">' + title + '</h1>' + (right || '<span class="w-10"></span>') + '</header>';
const navyClose = (act, label) => '<button type="button" ' + act + ' aria-label="' + (label || 'Voltar') + '" class="' + ICB + 'bg-brand-navy-hover text-light-on-primary">' + I('arrow_back') + '</button>';
const sheet = (html, label) => '<section' + (label ? ' aria-label="' + label + '"' : '') + ' class="sheet flex-none bg-light-surface text-light-on-surface rounded-t-xl px-page-margin pt-section pb-[calc(24px+env(safe-area-inset-bottom))] flex flex-col gap-gutter-lg shadow-lg max-h-[82%] overflow-y-auto"><i class="block w-10 h-1 rounded-full bg-light-surface-container-highest mx-auto -mt-gutter-sm" aria-hidden="true"></i>' + html + '</section>';
const navyScreen = (head, mid, sh) => '<div class="flex-1 min-h-0 flex flex-col bg-brand-navy text-light-on-primary overflow-hidden relative"><span class="pointer-events-none absolute -right-28 top-16 w-72 h-72 rounded-full border border-brand-gold-soft/20"></span>' + head + '<div class="flex-1 min-h-0 flex flex-col items-center justify-center gap-gutter-lg px-page-margin py-gutter-xl relative">' + mid + '</div>' + sh + '</div>';
const okRing = '<div class="pop w-16 h-16 mx-auto rounded-full bg-light-secondary-container text-brand-gold flex items-center justify-center">' + I('check_circle', 'text-display-lg', 1) + '</div>';
const success = (title, text, extra) => {
  FULL = true;
  return navyScreen(
    navyHead('Tudo certo', navyClose('data-back="1"', 'Voltar')),
    '<img src="' + IMG.comemorando + '" alt="Soberano comemorando" class="w-auto h-[min(190px,26vh)] drop-shadow-2xl">',
    sheet(okRing + '<div class="text-center flex flex-col gap-gutter-xs"><h2 class="font-headline text-headline-md">' + title + '</h2><p class="' + MUT + '">' + text + '</p></div>' + (extra || '') + '<button class="' + B_PRI + ' w-full" data-go="conta">' + I('check_circle', 'text-title-md') + 'Voltar para o início</button>')
  );
};

/* ---------- Boas-vindas e Login (Stitch: boas_vindas_e_login) ---------- */
routes.inicio = () => {
  const pwVisible = !!tmp.showPw;
  return '<div class="flex-1 flex flex-col justify-between gap-gutter-lg px-page-margin py-section">' +
    '<header class="flex items-center justify-between">' +
      '<div class="flex items-center gap-gutter-sm">' +
        '<span class="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex items-center justify-center overflow-hidden"><img src="' + IMG.logo + '" alt="Logo Soberano" class="w-9 h-9 object-contain"></span>' +
        '<span class="font-headline text-title-lg text-light-on-surface">soberano</span>' +
      '</div>' +
      '<span role="status" class="' + BADGE_OK + '"><span class="w-2 h-2 rounded-full bg-light-tertiary" aria-hidden="true"></span>Conta em reais</span>' +
    '</header>' +
    '<main class="flex flex-col gap-gutter-xl flex-1 justify-center">' +
      '<section class="flex flex-col items-center text-center gap-gutter-md">' +
        '<div class="w-28 h-28 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xs shadow-sm overflow-hidden anim-float flex items-center justify-center">' +
          '<img src="' + IMG.acenando + '" alt="Mascote Soberano acenando boas-vindas" class="w-full h-full object-contain rounded-lg">' +
        '</div>' +
        '<div class="flex flex-col gap-gutter-xs">' +
          '<h1 class="font-headline text-display-lg-mobile text-light-on-surface">Seu dinheiro livre, sem precisar de banco.</h1>' +
          '<p class="font-body text-body-md text-light-on-surface-variant max-w-prose">Pague com QR Code, renda no Cofre todo dia útil e use seu cartão virtual.</p>' +
        '</div>' +
      '</section>' +
      '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-lg">' +
        '<div class="flex items-center justify-between gap-gutter-sm">' +
          '<h2 class="font-headline text-title-lg text-light-on-surface">Entrar na conta</h2>' +
          '<button type="button" data-act="demo" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container active:scale-95 transition-transform duration-tap-feedback cursor-pointer">' +
            I('fingerprint', 'text-body-md') + '<span class="font-label text-label-sm">Biometria</span>' +
          '</button>' +
        '</div>' +
        '<form class="flex flex-col gap-gutter-md" data-form="login" novalidate>' +
          '<label class="w-full flex flex-col gap-gutter-xs">' +
            '<span class="' + LBL + '">E-mail ou @usuário</span>' +
            '<div class="relative flex items-center">' +
              I('alternate_email', 'text-title-lg absolute left-gutter-lg text-light-on-surface-variant pointer-events-none') +
              '<input id="le" type="text" value="' + esc(tmp.le || '') + '" placeholder="voce@email.com ou @usuario" autocomplete="username" class="' + INP + ' pl-11">' +
            '</div>' +
          '</label>' +
          '<div class="w-full flex flex-col gap-gutter-xs">' +
            '<div class="flex items-center justify-between">' +
              '<label for="lp" class="' + LBL + '">Senha</label>' +
              '<button type="button" data-act="forgot" class="font-label text-label-sm text-light-primary hover:underline cursor-pointer">Esqueci a senha</button>' +
            '</div>' +
            '<div class="relative flex items-center">' +
              I('lock', 'text-title-lg absolute left-gutter-lg text-light-on-surface-variant pointer-events-none') +
              '<input id="lp" type="' + (pwVisible ? 'text' : 'password') + '" value="' + esc(tmp.lp || '') + '" autocomplete="current-password" placeholder="Digite sua senha" class="' + INP + ' pl-11 pr-11">' +
              '<button type="button" data-act="pwvis" aria-label="' + (pwVisible ? 'Ocultar senha' : 'Mostrar senha') + '" class="absolute right-gutter-md text-light-on-surface-variant hover:text-light-on-surface p-gutter-xs rounded-full cursor-pointer">' +
                I(pwVisible ? 'visibility_off' : 'visibility', 'text-title-lg') +
              '</button>' +
            '</div>' +
          '</div>' +
          errBox('lerr') +
          '<div class="flex flex-col gap-gutter-sm pt-gutter-xs">' +
            '<button type="submit" class="' + B_PRI + ' w-full">Entrar na conta' + I('arrow_forward', 'text-title-md') + '</button>' +
            '<button type="button" class="' + B_OUT + ' w-full" data-go="cadastro">Abrir minha conta</button>' +
            '<button type="button" class="' + B_TON + ' w-full" data-act="demo">Entrar com conta de demonstração</button>' +
            '<button type="button" class="' + B_OUT + ' w-full" data-act="demopj">' + I('badge', 'text-title-md') + 'Demonstração de conta empresa</button>' +
          '</div>' +
        '</form>' +
      '</section>' +
    '</main>' +
    '<footer class="text-center"><p class="' + SMALL + '">Sem taxa entre contas · Cofre rende ' + pct(RATE) + ' ao ano</p></footer>' +
  '</div>';
};

/* ---------- Criar conta (5 etapas — Stitch: criar_conta) ---------- */
routes.cadastro = () => {
  const st = Math.max(0, Math.min(4, tmp.k || 0));
  const k = (S && S.kycData) || {};
  const u = (S && S.user) || {};
  const docType = k.docType || 'CNH';
  const stepNum = st + 1;

  const head = '<header class="flex-none px-page-margin pt-section pb-gutter-md flex flex-col gap-gutter-md">' +
    '<div class="flex items-center justify-between gap-gutter-sm">' +
      backBtn() +
      '<div class="flex items-center gap-gutter-xs">' +
        '<span class="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center overflow-hidden"><img src="' + IMG.logo + '" alt="Logo Soberano" class="w-6 h-6 object-contain"></span>' +
        '<span class="font-headline text-title-lg text-light-on-surface">Abrir conta</span>' +
      '</div>' +
      '<span class="font-label text-label-md text-light-on-surface-variant ' + NUM + '">' + stepNum + ' de 5</span>' +
    '</div>' +
    '<div class="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="' + stepNum + '">' +
      '<div class="w-full h-full bg-light-primary rounded-full origin-left transition-transform duration-step-slide ease-step-slide" style="transform:scaleX(' + (stepNum / 5).toFixed(2) + ')"></div>' +
    '</div>' +
    (REF_BY ? '<span class="' + BADGE_GOLD + ' self-start">' + I('group_add', 'text-label-lg', 1) + 'Convite de @' + esc(REF_BY) + '</span>' : '') +
  '</header>';

  let b = '';
  if (st === 0) {
    b = '<section class="flex flex-col gap-gutter-lg step-active">' +
      '<div class="flex items-center gap-gutter-md bg-light-surface-container rounded-xl p-gutter-lg border border-light-outline-variant">' +
        '<img src="' + IMG.acenando + '" alt="Mascote Soberano acenando" class="w-20 h-20 rounded-lg object-contain bg-light-surface-container-lowest shrink-0">' +
        '<div class="flex flex-col gap-gutter-xs"><h1 class="font-headline text-headline-md text-light-on-surface">Bem-vindo ao Soberano</h1><p class="' + SMALL + '">Antes de começar, veja como sua conta funciona e confirme para prosseguir.</p></div>' +
      '</div>' +
      '<div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
        '<h2 class="' + H2 + '">Termos de Uso da Conta Digital</h2>' +
        '<div class="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">' +
          '<div class="flex items-start gap-gutter-sm">' + I('check_circle', 'text-light-tertiary text-title-md shrink-0') + '<p><strong class="text-light-on-surface">Tudo em reais:</strong> Seu saldo e movimentações são exibidos em reais, com transparência total e sem letra miúda.</p></div>' +
          '<div class="flex items-start gap-gutter-sm">' + I('check_circle', 'text-light-tertiary text-title-md shrink-0') + '<p><strong class="text-light-on-surface">PIX, QR Code e Boletos:</strong> Envie para @usuário sem taxa, pague com QR Code e receba por boleto.</p></div>' +
          '<div class="flex items-start gap-gutter-sm">' + I('check_circle', 'text-light-tertiary text-title-md shrink-0') + '<p><strong class="text-light-on-surface">Segurança e KYC:</strong> Solicitamos documento e selfie para proteger sua conta contra fraudes.</p></div>' +
        '</div>' +
        '<label class="flex items-start gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant cursor-pointer">' +
          '<input type="checkbox" id="kt" class="mt-0.5 rounded border-light-outline text-light-primary focus:ring-light-primary"' + (k.terms !== false ? ' checked' : '') + '>' +
          '<span class="font-body text-body-sm text-light-on-surface">Li e concordo com os Termos de Uso e Política de Privacidade do Soberano.</span>' +
        '</label>' +
      '</div>' +
      errBox('kerr') +
      '<button type="button" data-act="k0" class="' + B_PRI + ' w-full">Confirmar e prosseguir' + I('arrow_forward', 'text-title-md') + '</button>' +
    '</section>';
  }

  if (st === 1) {
    const isPj = (tmp.ktype || k.type || 'pf') === 'pj';
    b = '<section class="flex flex-col gap-gutter-lg step-active">' +
      '<div class="flex items-center gap-gutter-md bg-light-surface-container rounded-xl p-gutter-lg border border-light-outline-variant">' +
        '<img src="' + IMG.celular + '" alt="Mascote Soberano usando o celular" class="w-20 h-20 rounded-lg object-contain bg-light-surface-container-lowest shrink-0">' +
        '<div class="flex flex-col gap-gutter-xs"><h1 class="font-headline text-headline-md text-light-on-surface">' + (isPj ? 'Dados da empresa' : 'Seus dados pessoais') + '</h1><p class="' + SMALL + '">' + (isPj ? 'Conta empresa libera a folha de pagamento dos funcionários.' : 'Preencha os campos abaixo para criar sua conta Soberano.') + '</p></div>' +
      '</div>' +
      '<form class="flex flex-col gap-gutter-md" data-form="k1">' +
        '<div class="flex flex-col gap-gutter-xs"><span class="' + LBL + '">Tipo de conta</span><div class="grid grid-cols-2 gap-gutter-sm" role="radiogroup" aria-label="Tipo de conta">' +
          '<button type="button" role="radio" aria-checked="' + !isPj + '" aria-pressed="' + !isPj + '" data-act="ktype" data-v="pf" class="' + CHIP + ' !min-h-[48px]">' + I('person', 'text-title-md') + 'Pessoa física</button>' +
          '<button type="button" role="radio" aria-checked="' + isPj + '" aria-pressed="' + isPj + '" data-act="ktype" data-v="pj" class="' + CHIP + ' !min-h-[48px]">' + I('badge', 'text-title-md') + 'Empresa (CNPJ)</button>' +
        '</div></div>' +
        (isPj ? '<div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md"><h2 class="' + H2 + '">Empresa</h2>' +
          field('kr', 'Razão social', 'required placeholder="Ateliê Soberano Ltda" value="' + esc(k.company || '') + '"') +
          field('kj', 'CNPJ', 'required inputmode="numeric" placeholder="00.000.000/0000-00" data-mask="cnpj" value="' + esc(k.cnpj || '') + '"') +
          field('kf', 'Nome fantasia (opcional)', 'placeholder="Ateliê Soberano" value="' + esc(k.fantasy || '') + '"') +
        '</div>' : '') +
        '<div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
          (isPj ? '<h2 class="' + H2 + '">Responsável pela conta</h2>' : '') +
          field('kn', 'Nome completo', 'required autocomplete="name" data-autofocus placeholder="Fernanda Silva Oliveira" value="' + esc(k.name || '') + '"') +
          '<div class="grid grid-cols-2 gap-gutter-md">' +
            field('kc', 'CPF', 'required inputmode="numeric" placeholder="000.000.000-00" data-mask="cpf" value="' + esc(k.cpf || '') + '"') +
            field('kb', 'Nascimento', 'type="date" required value="' + esc(k.birth || '1996-05-14') + '"') +
          '</div>' +
          field('kp', 'Celular com DDD', 'required inputmode="tel" placeholder="(11) 90000-0000" data-mask="tel" value="' + esc(k.phone || '') + '"') +
          field('se', 'E-mail', 'type="email" required autocomplete="email" placeholder="voce@email.com" value="' + esc(u.email || '') + '"') +
          '<div class="flex flex-col gap-gutter-xs"><label for="su" class="' + LBL + '">Seu @usuário</label><div class="flex items-stretch rounded-md border border-light-outline-variant bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary overflow-hidden"><span class="flex items-center px-gutter-md bg-light-surface-container-low text-light-on-surface-variant font-label text-label-lg">@</span><input id="su" required autocomplete="username" placeholder="seunome" value="' + esc(u.handle || '') + '" class="flex-1 min-w-0 border-0 bg-transparent px-gutter-md min-h-[48px] font-body text-body-lg focus:ring-0"></div></div>' +
          field('sp', 'Crie uma senha', 'type="password" required minlength="8" autocomplete="new-password" placeholder="Mínimo 8 caracteres" value="' + esc(tmp.sp || '') + '"') +
        '</div>' +
        errBox('kerr') +
        '<button class="' + B_PRI + ' w-full">Avançar para documento' + I('arrow_forward', 'text-title-md') + '</button>' +
      '</form>' +
    '</section>';
  }

  if (st === 2) {
    const f = k.docName;
    b = '<section class="flex flex-col gap-gutter-lg step-active">' +
      '<div class="flex items-center gap-gutter-md bg-light-surface-container rounded-xl p-gutter-lg border border-light-outline-variant">' +
        '<img src="' + IMG.manto + '" alt="Mascote Soberano verificando documento" class="w-20 h-20 rounded-lg object-contain bg-light-surface-container-lowest shrink-0">' +
        '<div class="flex flex-col gap-gutter-xs"><h1 class="font-headline text-headline-md text-light-on-surface">Foto do documento</h1><p class="' + SMALL + '">Obrigatório para enviar e receber PIX e manter controle anti-fraude.</p></div>' +
      '</div>' +
      '<div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
        '<div class="flex items-center gap-gutter-sm p-gutter-md rounded-lg bg-light-secondary-container text-light-on-secondary-container">' +
          I('verified_user', 'text-title-md shrink-0') +
          '<p class="font-body text-body-sm">Verificação KYC protege sua carteira contra usuários mal-intencionados e libera o PIX imediato.</p>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-gutter-sm">' +
          ['CNH', 'RG'].map((t) => '<button type="button" data-doctype="' + t + '" class="p-gutter-md rounded-lg font-label text-label-md cursor-pointer ' + (docType === t ? 'border-2 border-light-primary bg-light-surface-container-low text-light-on-surface' : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant') + '">' + t + '</button>').join('') +
        '</div>' +
        '<label for="kf" class="border-2 border-dashed border-light-outline rounded-xl p-gutter-xl flex flex-col items-center text-center gap-gutter-sm bg-light-surface-container-low cursor-pointer hover:border-light-primary transition-colors">' +
          I('photo_camera', 'text-headline-lg text-light-primary') +
          '<p class="font-title text-title-md text-light-on-surface">' + (f ? esc(f) : 'Frente e verso do ' + docType) + '</p>' +
          '<p class="' + SMALL + '">' + (f ? 'Toque para trocar a foto' : 'Posicione em local iluminado e sem reflexos') + '</p>' +
        '</label>' +
        '<input id="kf" type="file" accept="image/*" data-kfile="docName" class="sr-only">' +
        (f ? '' : '<button type="button" data-act="kdemofile" data-field="docName" class="' + B_TON + ' w-full">' + I('badge', 'text-title-md') + 'Usar documento de exemplo</button>') +
      '</div>' +
      '<button type="button" data-act="knext" class="' + B_PRI + ' w-full"' + (f ? '' : ' disabled') + '>' + I('photo_camera', 'text-title-md') + 'Continuar para selfie</button>' +
    '</section>';
  }

  if (st === 3) {
    const f = k.selfieName;
    b = '<section class="flex flex-col gap-gutter-lg step-active">' +
      '<div class="flex items-center gap-gutter-md bg-light-surface-container rounded-xl p-gutter-lg border border-light-outline-variant">' +
        '<img src="' + IMG.celular + '" alt="Mascote Soberano tirando selfie" class="w-20 h-20 rounded-lg object-contain bg-light-surface-container-lowest shrink-0">' +
        '<div class="flex flex-col gap-gutter-xs"><h1 class="font-headline text-headline-md text-light-on-surface">Hora da selfie</h1><p class="' + SMALL + '">Centralize seu rosto na moldura para confirmarmos que é você.</p></div>' +
      '</div>' +
      '<div class="' + CARD + ' p-gutter-xl flex flex-col items-center gap-gutter-md">' +
        '<label for="kf" class="w-44 h-52 rounded-full border-4 border-light-primary bg-light-surface-container-low flex flex-col items-center justify-center gap-gutter-sm overflow-hidden cursor-pointer">' +
          '<img src="' + IMG.acenando + '" alt="Guia de selfie" class="w-36 h-36 rounded-full object-contain">' +
        '</label>' +
        '<p class="' + SMALL + ' text-center">' + (f ? 'Selfie anexada: ' + esc(f) : 'Retire óculos escuros ou boné e mantenha o rosto bem iluminado.') + '</p>' +
        '<input id="kf" type="file" accept="image/*" capture="user" data-kfile="selfieName" class="sr-only">' +
        (f ? '' : '<button type="button" data-act="kdemofile" data-field="selfieName" class="' + B_TON + ' w-full">' + I('add_a_photo', 'text-title-md') + 'Simular selfie agora</button>') +
      '</div>' +
      '<button type="button" data-act="knext" class="' + B_PRI + ' w-full"' + (f ? '' : ' disabled') + '>' + I('add_a_photo', 'text-title-md') + 'Enviar selfie e finalizar</button>' +
    '</section>';
  }

  if (st === 4) {
    const firstName = (k.name || u.handle || 'Soberano').split(' ')[0];
    b = tmp.approved
      ? '<section class="flex flex-col gap-gutter-lg step-active">' +
          '<div class="' + CARD + ' p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">' +
            '<div class="w-36 h-36 rounded-xl bg-light-surface-container p-gutter-xs overflow-hidden flex items-center justify-center">' +
              '<img src="' + IMG.comemorando + '" alt="Mascote Soberano comemorando aprovação" class="w-full h-full object-contain rounded-lg">' +
            '</div>' +
            '<div class="w-full flex flex-col gap-gutter-xs">' +
              '<div class="flex items-center justify-between"><span class="font-label text-label-md text-light-tertiary">Análise KYC concluída</span><span class="font-label text-label-md text-light-tertiary ' + NUM + '">100%</span></div>' +
              '<div class="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden"><div class="w-full h-full bg-light-tertiary rounded-full"></div></div>' +
            '</div>' +
            '<div class="flex flex-col gap-gutter-xs">' +
              '<span class="' + BADGE_OK + ' self-center">' + I('verified', 'text-body-md', 1) + 'Conta aprovada!</span>' +
              '<h1 class="font-headline text-headline-lg text-light-on-surface">Tudo certo, ' + esc(firstName) + '!</h1>' +
              '<p class="' + MUT + '">Seu acesso foi aprovado. PIX, Cofre de ' + pct(RATE) + ' a.a. e Cartão virtual já estão liberados.</p>' +
            '</div>' +
          '</div>' +
          '<button type="button" data-act="kdone" class="' + B_PRI + ' w-full">Acessar minha carteira' + I('arrow_forward', 'text-title-md') + '</button>' +
        '</section>'
      : '<section class="flex flex-col gap-gutter-lg step-active">' +
          '<div class="' + CARD + ' p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">' +
            '<img src="' + IMG.cafe + '" alt="Soberano tomando café" class="w-36 h-36 object-contain">' +
            '<h1 class="font-headline text-headline-lg">Analisando seus dados</h1>' +
            '<p class="' + MUT + '">Isso costuma levar poucos segundos.</p>' +
            '<div class="w-full h-2.5 rounded-full bg-light-surface-container-high overflow-hidden"><i class="block h-full w-2/3 bg-brand-gold rounded-full loadbar"></i></div>' +
          '</div>' +
        '</section>';
  }

  const dots = '<div class="flex items-center justify-center gap-gutter-sm pt-gutter-sm">' +
    ['Termos', 'Dados', 'Documento', 'Selfie', 'Aprovada'].map((lbl, idx) =>
      '<span class="h-2 rounded-full transition-all duration-tap-feedback ' + (idx === st ? 'w-7 bg-light-primary' : idx < st ? 'w-2 bg-brand-gold' : 'w-2 bg-light-surface-container-highest') + '" aria-label="Etapa ' + (idx + 1) + ': ' + lbl + '"></span>'
    ).join('') + '</div>';

  return head + body(b + dots, 'pt-gutter-sm justify-between');
};

/* ---------- Início da Carteira (Stitch: in_cio_da_carteira) ---------- */
const TXI = { ref: 'group_add', payroll: 'badge', send: 'alternate_email', qr: 'qr_code_2', boleto: 'barcode', card: 'credit_card', fatura: 'receipt_long', goal: 'flag', charge: 'request_quote', withdraw: 'north_east', vault: 'savings' };
function txRow(t) {
  const icn = t.kind === 'pix' ? (t.dir === 'in' ? 'south_west' : 'north_east') : TXI[t.kind] || 'payments';
  const tone = t.dir === 'in' ? 'bg-light-tertiary-container text-light-on-tertiary-container' : t.viaCredit ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-surface-container text-light-on-surface';
  return '<button type="button" data-tx="' + t.id + '" class="w-full flex items-center justify-between gap-gutter-md py-gutter-md px-gutter-lg border-b border-light-outline-variant last:border-b-0 text-left hover:bg-light-surface-container-low cursor-pointer transition-colors">' +
    '<div class="flex items-center gap-gutter-md min-w-0">' +
      '<span class="' + ICT + tone + '">' + I(icn, 'text-title-md') + '</span>' +
      '<div class="min-w-0"><p class="font-title text-title-md text-light-on-surface truncate">' + esc(t.label) + '</p><p class="' + SMALL + ' truncate">' + dayLabel(t.at) + ' · ' + hm(t.at) + (t.viaCredit ? ' · cartão' : '') + '</p></div>' +
    '</div>' +
    '<span class="font-label text-label-lg ' + NUM + ' shrink-0 ' + (t.dir === 'in' ? 'text-light-tertiary' : 'text-light-on-surface') + '">' + (t.dir === 'in' ? '+ ' : '− ') + brl(t.amount) + '</span></button>';
}
function notifs() { return (S.vault.log || []).slice(-8).reverse().map((x) => ({ at: x.at, title: 'Seu cofre rendeu + ' + brl(x.amount), sub: 'Total no cofre: ' + brl(x.total) })); }
const unread = () => notifs().filter((n) => !S.notifSeen || n.at > S.notifSeen).length;

routes.conta = () => {
  const b = balance(), h = S.hide;
  const recent = S.txs.slice().sort((a, z) => z.at.localeCompare(a.at)).slice(0, 8);
  const fullName = isCompany() ? (S.company.fantasy || S.company.name) : (S.kycData && S.kycData.name) ? S.kycData.name.split(' ')[0] : S.user.handle;
  const u = unread();
  const quick = [
    ['depositar', 'south_west', 'Depositar', 'bg-light-tertiary-container text-light-on-tertiary-container'],
    ['enviar', 'send', 'Enviar', 'bg-light-primary text-light-on-primary'],
    ['servicos', 'apps', 'Serviços', 'bg-light-secondary-container text-light-on-secondary-container'],
    ['cobrar', 'qr_code_2', 'Cobrar', 'bg-brand-gold-soft text-light-on-surface'],
    ['boleto', 'receipt_long', 'Invoice', 'bg-light-surface-container text-light-on-surface']
  ].concat(isCompany() ? [['folha', 'badge', 'Folha', 'bg-brand-navy text-light-on-primary']] : []);

  return '<header class="flex-none px-page-margin pt-section pb-gutter-md flex items-center justify-between gap-gutter-md">' +
    '<button type="button" data-go="perfil" class="flex items-center gap-gutter-md min-w-0 text-left cursor-pointer active:scale-95 transition-transform duration-tap-feedback">' +
      '<span class="w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center overflow-hidden flex-none shadow-sm"><img src="' + IMG.logo + '" alt="Abrir perfil" class="w-9 h-9 object-contain"></span>' +
      '<div class="min-w-0"><p class="font-headline text-title-lg text-light-on-surface truncate">Olá, ' + esc(fullName) + '</p><p class="' + SMALL + ' truncate">@' + esc(S.user.handle) + ' · Ver perfil</p></div>' +
    '</button>' +
    '<div class="flex items-center gap-gutter-sm flex-none">' +
      '<button type="button" data-act="hide" aria-label="' + (h ? 'Mostrar saldos' : 'Ocultar saldos') + '" class="' + ICB + 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low">' + I(h ? 'visibility_off' : 'visibility') + '</button>' +
      '<button type="button" data-act="bell" aria-label="Notificações' + (u ? ': ' + u + ' novas' : '') + '" class="relative ' + ICB + 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low">' + I('notifications') + (u ? '<span class="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-tertiary" aria-hidden="true"></span>' : '') + '</button>' +
    '</div>' +
  '</header>' +
  body(
    '<section class="relative overflow-hidden ' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
      '<div class="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-brand-gold-tint opacity-70" aria-hidden="true"></div>' +
      '<div class="pointer-events-none absolute -bottom-10 -left-10 w-28 h-28 rounded-full bg-brand-green-tint opacity-60" aria-hidden="true"></div>' +
      '<div class="pointer-events-none absolute top-4 right-4 w-20 h-20 rounded-full border border-brand-gold-soft opacity-50" aria-hidden="true"></div>' +
      '<header class="relative z-10 flex items-center justify-between gap-gutter-sm"><span class="' + MUT + '">Saldo disponível</span><span class="font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low px-gutter-md py-gutter-xs rounded-full">100% em reais</span></header>' +
      '<div class="relative z-10 flex flex-col gap-gutter-sm">' +
        '<p class="font-headline text-display-lg-mobile text-light-on-surface ' + NUM + '">' + (h ? 'R$ ••••••' : brl(b)) + '</p>' +
        '<div class="flex items-center justify-between gap-gutter-sm pt-gutter-xs">' +
          '<a href="#cofre" class="' + BADGE_OK + '"><span class="w-2 h-2 rounded-full bg-light-tertiary anim-pulse-dot" aria-hidden="true"></span><span class="' + NUM + '">' + (h ? 'Rendimento oculto' : 'Rendeu + ' + brl(todayYield()) + ' hoje') + '</span></a>' +
          '<span class="font-label text-label-sm text-light-on-surface-variant ' + NUM + '">' + pct(RATE) + ' a.a.</span>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section aria-label="Ações rápidas" class="grid ' + (quick.length > 5 ? 'grid-cols-3' : 'grid-cols-5') + ' gap-gutter-xs">' +
      quick.map(([r, icn, lbl, tone]) =>
        '<a href="#' + r + '" class="' + CARD + ' rounded-lg py-gutter-md px-gutter-xs hover:bg-light-surface-container-low active:scale-95 transition-transform duration-tap-feedback flex flex-col items-center gap-gutter-xs text-center">' +
          '<span class="inline-flex items-center justify-center w-9 h-9 rounded-full ' + tone + '">' + I(icn, 'text-title-md') + '</span>' +
          '<span class="font-label text-label-sm text-light-on-surface">' + lbl + '</span></a>'
      ).join('') +
    '</section>' +

    '<section class="bg-light-surface-container border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-md">' +
      '<header class="flex items-center justify-between gap-gutter-sm">' +
        '<div><h2 class="' + H2 + '">Cofre de rendimentos</h2><p class="' + SMALL + '">Rende todo dia útil · acompanha a Selic</p></div>' +
        '<span class="' + BADGE_GOLD + ' shrink-0">70% crédito</span>' +
      '</header>' +
      '<div class="grid grid-cols-2 gap-gutter-md bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant">' +
        '<div><p class="' + SMALL + '">Guardado no Cofre</p><p class="font-headline text-title-lg text-light-on-surface ' + NUM + '">' + (h ? 'R$ ••••' : brl(S.vault.amount)) + '</p></div>' +
        '<div><p class="' + SMALL + '">Limite disponível</p><p class="font-headline text-title-lg text-light-tertiary ' + NUM + '">' + (h ? 'R$ ••••' : brl(avail())) + '</p></div>' +
      '</div>' +
      '<div class="flex items-center gap-gutter-sm">' +
        '<button type="button" data-act="go-cofre-move" class="' + BTN + ' flex-1 bg-light-primary text-light-on-primary hover:bg-light-primary-container py-gutter-sm min-h-[42px] text-label-md">Guardar no Cofre</button>' +
        '<button type="button" data-act="go-cofre-calc" class="' + BTN + ' bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low py-gutter-sm min-h-[42px] text-label-md">Simular</button>' +
      '</div>' +
    '</section>' +

    '<section class="flex flex-col gap-gutter-md">' +
      '<div class="flex items-center justify-between"><h2 class="' + H2 + '">Últimas movimentações</h2><a href="#extrato" class="font-label text-label-md text-light-primary hover:underline">Ver extrato</a></div>' +
      '<div class="' + CARD + ' overflow-hidden">' + recent.map(txRow).join('') + '</div>' +
    '</section>'
  ) +
  (tmp.bell ? '<div class="absolute inset-0 z-30 bg-brand-navy/40 flex items-end"><div class="notif sheet w-full bg-light-surface rounded-t-xl px-page-margin pt-section pb-section max-h-[75%] overflow-y-auto shadow-lg" role="dialog" aria-label="Notificações"><div class="flex items-center justify-between mb-gutter-sm"><h2 class="' + H2 + '">Notificações</h2><button data-act="bell" class="' + ICB + 'bg-light-surface-container" aria-label="Fechar">' + I('close') + '</button></div>' +
    notifs().map((n) => '<a href="#cofre" class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0"><span class="' + ICT + 'bg-light-tertiary-container text-light-tertiary">' + I('trending_up') + '</span><span class="flex-1 min-w-0"><strong class="block font-label text-label-lg">' + esc(n.title) + '</strong><span class="' + SMALL + '">' + dayLabel(n.at) + ' · ' + esc(n.sub) + '</span></span></a>').join('') + '</div></div>' : '');
};

/* ---------- Extrato (Stitch: extrato_completo + Voltar) ---------- */
routes.extrato = () => {
  const f = tmp.f || 'all', q = (tmp.q || '').toLowerCase();
  const list = S.txs.filter((t) => {
    const matchF = f === 'all' || (f === 'card' ? t.viaCredit : f === 'vault' ? t.kind === 'vault' : t.dir === f && !t.viaCredit);
    return matchF && (!q || t.label.toLowerCase().includes(q));
  }).sort((a, z) => z.at.localeCompare(a.at));
  const acc = S.txs.filter((t) => !t.viaCredit);
  const ins = acc.filter((t) => t.dir === 'in').reduce((a, t) => a + t.amount, 0);
  const outs = acc.filter((t) => t.dir === 'out').reduce((a, t) => a + t.amount, 0);
  const groups = {}; list.forEach((t) => { const k = dayLabel(t.at); (groups[k] = groups[k] || []).push(t); });
  const monthBadge = today().toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '');

  return tabTop('Extrato', 'Todas as movimentações', '<span class="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface capitalize">' + esc(monthBadge) + '</span>') +
    '<div class="flex-1 min-h-0 flex flex-col gap-gutter-md px-page-margin pb-gutter-lg">' +
      '<section class="flex-none grid grid-cols-3 gap-gutter-xs ' + CARD + ' p-gutter-lg">' +
        '<div><p class="' + SMALL + '">Entradas</p><p class="font-headline text-title-md text-light-tertiary ' + NUM + '">+ ' + brl0(ins) + '</p></div>' +
        '<div><p class="' + SMALL + '">Saídas</p><p class="font-headline text-title-md text-light-on-surface ' + NUM + '">− ' + brl0(outs) + '</p></div>' +
        '<div><p class="' + SMALL + '">Cofre</p><p class="font-headline text-title-md text-light-tertiary ' + NUM + '">+ ' + brl0(S.vault.earned) + '</p></div>' +
      '</section>' +
      '<div class="flex-none relative">' + I('search', 'text-title-lg text-light-outline absolute left-gutter-md top-1/2 -translate-y-1/2') + '<input id="xq" type="search" placeholder="Buscar movimentação" aria-label="Buscar movimentação" value="' + esc(tmp.q || '') + '" class="' + INP + ' pl-11 rounded-full"></div>' +
      '<div class="flex-none flex gap-gutter-xs overflow-x-auto pb-gutter-xs">' + [['all', 'Tudo'], ['in', 'Entradas'], ['out', 'Saídas'], ['vault', 'Cofre'], ['card', 'Cartão']].map(([k, l]) => '<button class="' + CHIP + '" data-f="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>' +
      '<div data-scroll class="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col gap-gutter-md pb-gutter-md">' +
        (list.length ? Object.keys(groups).map((g) => '<section class="flex flex-col gap-gutter-xs"><h2 class="font-label text-label-md text-light-on-surface-variant">' + g + '</h2><div class="' + CARD + ' overflow-hidden">' + groups[g].map(txRow).join('') + '</div></section>').join('') : '<div class="' + CARD + ' p-section text-center"><p class="' + MUT + '">Nada encontrado.</p></div>') +
      '</div>' +
    '</div>';
};

/* ---------- Serviços e Metas (Stitch: servi_os_e_metas + Voltar) ---------- */
routes.servicos = () => {
  const tiles = [
    ['depositar', 'south_west', 'Depositar PIX', 'bg-light-tertiary-container text-light-on-tertiary-container'],
    ['enviar', 'alternate_email', 'PIX e @usuário', 'bg-light-primary text-light-on-primary'],
    ['pagar', 'qr_code_scanner', 'Pagar com QR', 'bg-brand-navy text-light-on-primary'],
    ['cobrar', 'request_quote', 'Cobrar por QR', 'bg-brand-gold-soft text-light-on-surface'],
    ['boleto', 'barcode', 'Boleto e Invoice', 'bg-light-surface-container text-light-on-surface'],
    ['sacar', 'north_east', 'Sacar por PIX', 'bg-light-surface-container text-light-on-surface'],
    ['cofre', 'savings', 'Cofre ' + pct(RATE), 'bg-light-tertiary-container text-light-on-tertiary-container'],
    ['cartao', 'credit_card', 'Cartão Virtual', 'bg-light-secondary-container text-light-on-secondary-container'],
    ['soberano', 'forum', 'Soberano IA', 'bg-light-surface-container text-light-on-surface']
  ].concat(isCompany() ? [['folha', 'badge', 'Folha de pagamento', 'bg-brand-navy text-light-on-primary']] : []);

  const goalsHtml = S.goals.map((g) => {
    const p = Math.min(100, Math.round((g.saved / g.target) * 100));
    const isSpend = g.kind === 'spend';
    return '<article class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-sm">' +
      '<div class="flex items-center justify-between gap-gutter-sm">' +
        '<div class="flex items-center gap-gutter-sm min-w-0">' +
          '<span class="' + ICT + (isSpend ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-tertiary-container text-light-on-tertiary-container') + '">' + I(isSpend ? 'schedule' : 'trending_up', 'text-title-md') + '</span>' +
          '<div class="min-w-0"><h3 class="font-title text-title-md text-light-on-surface truncate">' + esc(g.name) + '</h3><p class="' + SMALL + '">' + (isSpend ? 'Meta de controle de gastos' : 'Investimento no Cofre (' + pct(RATE) + ' a.a.)') + '</p></div>' +
        '</div>' +
        '<span class="' + (isSpend ? BADGE_GOLD : BADGE_OK) + ' ' + NUM + '">' + p + (isSpend ? '% usado' : '%') + '</span>' +
      '</div>' +
      '<div class="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"><div class="h-full rounded-full ' + (isSpend ? 'bg-brand-gold' : 'bg-light-tertiary') + '" style="width:' + p + '%"></div></div>' +
      '<p class="' + SMALL + ' ' + NUM + '">' + brl(g.saved) + (isSpend ? ' gastos de ' : ' guardados de ') + brl(g.target) + '</p>' +
      (isSpend ? '' : '<div class="flex gap-gutter-sm pt-gutter-xs"><button type="button" class="' + CHIP + '" data-gadd="' + g.id + '">' + I('add', 'text-title-md') + 'Guardar R$ 100</button><button type="button" class="' + CHIP + '" data-gout="' + g.id + '">Resgatar</button></div>') +
    '</article>';
  }).join('');

  return tabTop('Serviços e Metas', 'Tudo do Soberano em um só lugar', '<button type="button" data-go="perfil" aria-label="Meu Perfil" class="' + ICB + 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">' + I('person') + '</button>') +
    body(
      '<section class="flex flex-col gap-gutter-md">' +
        '<h2 class="' + H2 + '">Serviços da carteira</h2>' +
        '<div class="grid grid-cols-3 gap-gutter-sm">' +
          tiles.map(([r, icn, lbl, tone]) =>
            '<a href="#' + r + '" class="' + CARD + ' p-gutter-lg flex flex-col items-center gap-gutter-sm text-center active:scale-95 transition-transform duration-tap-feedback">' +
              '<span class="' + ICT + tone + '">' + I(icn, 'text-title-md') + '</span>' +
              '<span class="font-label text-label-sm text-light-on-surface">' + lbl + '</span></a>'
          ).join('') +
        '</div>' +
      '</section>' +
      '<section class="flex flex-col gap-gutter-md">' +
        '<div class="flex items-center justify-between gap-gutter-sm">' +
          '<h2 class="' + H2 + '">Metas de gastos e investimentos</h2>' +
          '<button type="button" data-act="togglegoal" class="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm active:scale-95 transition-transform duration-tap-feedback cursor-pointer">' + (tmp.gopen ? 'Fechar' : '+ Nova meta') + '</button>' +
        '</div>' +
        (tmp.gopen ? '<form data-form="goal" class="' + CARD + ' p-gutter-lg flex flex-col gap-gutter-md"><h3 class="font-headline text-title-md">Nova meta</h3>' + field('gn', 'Nome', 'required maxlength="30" placeholder="Ex: Viagem 2027" data-autofocus') + amountField('gt', 'Quanto quer juntar?') + errBox('gerr') + '<button class="' + B_PRI + ' w-full">' + I('add_circle', 'text-title-md') + 'Salvar meta</button></form>' : '') +
        '<div class="flex flex-col gap-gutter-md">' + goalsHtml + '</div>' +
      '</section>'
    );
};

/* ---------- Depositar ---------- */
routes.depositar = () => {
  if (tmp.dep && tmp.dep.done) return success('Depósito recebido', brl(tmp.dep.amount) + ' já estão no seu saldo.');
  if (tmp.dep) {
    const code = pixCode(tmp.dep.amount, tmp.dep.id);
    return top('Depositar', null, 'Pague no app do seu banco') + body(
      '<div class="' + CARD + ' p-gutter-xl flex flex-col items-center gap-gutter-md text-center"><span class="' + BADGE_GOLD + '">' + I('schedule', 'text-label-lg') + 'Aguardando pagamento</span><strong class="font-headline text-headline-lg ' + NUM + '">' + brl(tmp.dep.amount) + '</strong>' + qrSvg(code, 210) +
      '<p class="font-mono text-mono-sm text-light-on-surface-variant break-all text-left bg-light-surface-container-low rounded-sm p-gutter-md w-full">' + esc(code) + '</p></div>' +
      '<button class="' + B_TON + ' w-full" data-copy="' + esc(code) + '">' + I('content_copy', 'text-title-md') + 'Copiar código PIX</button><button class="' + B_PRI + ' w-full" data-act="depok">' + I('check_circle', 'text-title-md') + 'Simular pagamento recebido</button><p class="' + SMALL + ' text-center">QR Code ilustrativo.</p>'
    );
  }
  return top('Depositar', null, 'Por PIX, de qualquer banco') + body('<form class="flex flex-col gap-gutter-lg" data-form="dep">' + amountField('da', 'Quanto você quer depositar?', 1) + presets('da', [5000, 10000, 50000, 100000]) + errBox('derr') + '<button class="' + B_PRI + ' w-full">' + I('qr_code_2', 'text-title-md') + 'Gerar QR Code PIX</button></form>');
};

/* ---------- Enviar para @usuário (Stitch: enviar_pagamento + Voltar) ---------- */
routes.enviar = () => {
  const st = tmp.snd || {};
  if (st.done) return success('Enviado', brl(st.amount) + ' para @' + esc(st.to) + '. Sem taxa entre contas Soberano.');
  const c = st.to ? contacts.find((x) => x.u === st.to) : null;
  const header = top('Enviar para @usuário', null, st.confirm ? 'Passo 3 de 3' : c ? 'Passo 2 de 3' : 'Sem taxa entre contas', '<span class="' + BADGE_OK + '">Sem taxa</span>');

  if (c && st.confirm) {
    return header + body(
      '<div class="' + CARD + ' flex items-center gap-gutter-md p-gutter-lg"><span class="w-12 h-12 rounded-full flex items-center justify-center font-headline text-title-lg text-light-primary" style="background:' + c.bg + '">' + c.name[0] + '</span><div class="min-w-0"><strong class="block font-label text-title-md">' + esc(c.name) + '</strong><span class="' + SMALL + '">@' + c.u + ' · conta Soberano</span></div></div>' +
      '<div class="' + CARD + ' px-gutter-lg">' + kv('Valor', '<span class="font-headline text-headline-md ' + NUM + '">' + brl(st.amount) + '</span>') + kv('Origem', st.source === 'cofre' ? 'Cofre de rendimentos' : 'Conta principal') + kv('Taxa', 'R$ 0,00', 'text-light-tertiary') + (st.note ? kv('Descrição', esc(st.note)) : '') + '</div>' +
      '<button class="' + B_PRI + ' w-full" data-act="sndok">' + I('send', 'text-title-md') + 'Confirmar envio sem taxa · ' + brl(st.amount) + '</button><button class="' + B_OUT + ' w-full" data-act="sndedit">Alterar valor</button>'
    );
  }
  if (c) {
    const src = st.source || 'conta';
    return header + body(
      '<form class="flex flex-col gap-gutter-lg ' + CARD + ' p-gutter-xl" data-form="snd">' +
        '<div class="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md">' +
          '<div><p class="' + SMALL + '">Enviando para</p><p class="font-headline text-title-lg text-light-on-surface">' + esc(c.name) + '</p><p class="font-body text-body-sm text-light-tertiary">@' + c.u + '</p></div>' +
          '<button type="button" data-back="1" class="font-label text-label-sm text-light-primary underline cursor-pointer">Trocar</button>' +
        '</div>' +
        amountField('sa', 'Valor do envio', 1) +
        presets('sa', [2000, 5000, 10000]) +
        '<div class="flex flex-col gap-gutter-sm"><span class="' + LBL + '">De onde deseja tirar o valor?</span>' +
          '<label class="flex items-center justify-between p-gutter-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest has-[:checked]:border-2 has-[:checked]:border-light-primary has-[:checked]:bg-light-surface-container-low cursor-pointer">' +
            '<div class="flex items-center gap-gutter-md"><input type="radio" name="send-src" value="conta" data-sendsrc="conta"' + (src === 'conta' ? ' checked' : '') + ' class="text-light-primary focus:ring-light-primary"><div><p class="font-title text-title-md text-light-on-surface">Conta principal</p><p class="' + SMALL + ' ' + NUM + '">Disponível: ' + brl(balance()) + '</p></div></div>' +
            I('payments', 'text-light-primary') +
          '</label>' +
          '<label class="flex items-center justify-between p-gutter-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest has-[:checked]:border-2 has-[:checked]:border-light-primary has-[:checked]:bg-light-surface-container-low cursor-pointer">' +
            '<div class="flex items-center gap-gutter-md"><input type="radio" name="send-src" value="cofre" data-sendsrc="cofre"' + (src === 'cofre' ? ' checked' : '') + ' class="text-light-primary focus:ring-light-primary"><div><p class="font-title text-title-md text-light-on-surface">Cofre de rendimentos</p><p class="' + SMALL + ' ' + NUM + '">Livre para envio: ' + brl(vaultFree()) + '</p></div></div>' +
            I('savings', 'text-light-tertiary') +
          '</label>' +
        '</div>' +
        field('sn', 'Descrição (opcional)', 'maxlength="60" placeholder="Ex.: almoço" value="' + esc(st.note || '') + '"') +
        errBox('serr2') +
        '<button class="' + B_PRI + ' w-full">' + I('send', 'text-title-md') + 'Continuar</button>' +
      '</form>'
    );
  }

  const q = (tmp.sq || '').toLowerCase().replace('@', '');
  const list = contacts.filter((x) => !q || x.u.includes(q) || x.name.toLowerCase().includes(q));
  return header + '<div class="flex-1 min-h-0 flex flex-col gap-gutter-md px-page-margin pb-gutter-lg">' +
    '<div class="flex-none flex items-center gap-gutter-md bg-light-surface-container rounded-xl p-gutter-lg border border-light-outline-variant">' +
      '<img src="' + IMG.celular + '" alt="Mascote Soberano enviando pagamento" class="w-16 h-16 rounded-lg object-contain bg-light-surface-container-lowest shrink-0">' +
      '<div><h2 class="font-headline text-title-lg text-light-on-surface">Para quem você quer enviar?</h2><p class="' + SMALL + '">Envios entre contas Soberano caem na hora e sem custo.</p></div>' +
    '</div>' +
    '<div class="flex-none relative">' + I('search', 'text-title-lg text-light-outline absolute left-gutter-md top-1/2 -translate-y-1/2') + '<input id="sq" placeholder="Buscar por @usuário ou nome" aria-label="Buscar por @usuário ou nome" value="' + esc(tmp.sq || '') + '" autocomplete="off" class="' + INP + ' pl-11 rounded-full"></div>' +
    '<div class="flex-1 min-h-0 ' + CARD + ' overflow-hidden flex flex-col"><div data-scroll class="flex-1 overflow-y-auto divide-y divide-light-outline-variant">' +
      (list.length ? list.map((x, idx) => '<button type="button" data-to="' + x.u + '" class="w-full flex items-center justify-between gap-gutter-md p-gutter-lg text-left hover:bg-light-surface-container-low cursor-pointer"><div class="flex items-center gap-gutter-md min-w-0"><span class="w-11 h-11 rounded-full flex items-center justify-center font-headline text-title-md text-light-primary flex-none" style="background:' + x.bg + '">' + x.name.split(' ').map((w) => w[0]).join('').slice(0, 2) + '</span><div class="min-w-0"><p class="font-title text-title-md text-light-on-surface truncate">' + esc(x.name) + '</p><p class="' + SMALL + ' truncate">@' + x.u + (idx === 0 ? ' · Frequente' : '') + '</p></div></div>' + I('chevron_right', 'text-title-lg text-light-outline') + '</button>').join('') : '<p class="' + MUT + ' py-section text-center">Nenhum @usuário encontrado.</p>') +
    '</div></div></div>';
};

/* ---------- Pagar com QR Code (Stitch: c_mera_qr_code + Voltar) ---------- */
routes.pagar = () => {
  FULL = true;
  const p = tmp.pay;
  const back = navyClose('data-back="1"', 'Voltar');
  const vf = (dim) => '<div class="flex flex-col items-center gap-gutter-lg' + (dim ? ' opacity-50' : '') + '"><div class="relative w-56 h-56 rounded-xl ' + (tmp.flash ? 'bg-[#33458F] shadow-[0_0_60px_rgba(243,220,154,.35)]' : 'bg-brand-navy-hover') + ' border border-brand-gold-soft flex items-center justify-center overflow-hidden transition-all duration-surface-enter">' +
    (tmp.cam ? '<video id="qrv" playsinline muted autoplay class="absolute inset-0 w-full h-full object-cover"></video>' : I('qr_code_2', 'text-[64px] leading-none text-light-on-primary-container opacity-80')) +
    '<span class="absolute top-3 left-3 w-6 h-6 border-t-4 border-l-4 border-brand-gold rounded-tl-sm" aria-hidden="true"></span><span class="absolute top-3 right-3 w-6 h-6 border-t-4 border-r-4 border-brand-gold rounded-tr-sm" aria-hidden="true"></span><span class="absolute bottom-3 left-3 w-6 h-6 border-b-4 border-l-4 border-brand-gold rounded-bl-sm" aria-hidden="true"></span><span class="absolute bottom-3 right-3 w-6 h-6 border-b-4 border-r-4 border-brand-gold rounded-br-sm" aria-hidden="true"></span>' +
    (dim ? '' : '<div class="absolute left-4 right-4 h-0.5 bg-brand-gold-soft scan-beam" aria-hidden="true"></div>') + '</div>' +
    (dim ? '' : '<p class="font-body text-body-md text-light-on-primary-container text-center max-w-[300px]">' + (tmp.cam ? 'Centralize o QR Code PIX dentro da moldura.' : 'Aponte para o QR Code PIX para conferir o valor antes de pagar.') + '</p>') + '</div>';

  if (p && p.done) {
    const when = new Date(p.at); const dt = when.toLocaleDateString('pt-BR') + ' às ' + when.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return navyScreen(navyHead('Comprovante', back), '<img src="' + IMG.comemorando + '" alt="Soberano comemorando" class="h-[min(150px,20vh)] w-auto drop-shadow-2xl">',
      sheet(okRing + '<div class="text-center"><h2 class="font-headline text-headline-md">Pagamento confirmado</h2><p class="font-headline text-headline-lg ' + NUM + ' mt-gutter-xs">' + brl(p.amount) + '</p></div>' +
      '<div class="' + CARD + ' px-gutter-lg shadow-none">' + kv('Para', esc(p.to)) + kv('Chave PIX', esc(p.key)) + kv('Pago com', p.credit ? 'Cartão virtual' : 'Saldo em conta') + kv('Data', dt, NUM) + kv('ID', p.id, 'font-mono text-mono-sm') + '</div>' +
      btnRow('<button class="' + B_OUT + '" data-act="payshare">' + I('ios_share', 'text-title-md') + 'Compartilhar</button>', '<button class="' + B_PRI + '" data-go="conta">Concluir</button>')));
  }
  if (p && p.read) {
    const v = p.amount;
    const meth = (val2, label, amt, on) => '<label class="flex items-center gap-gutter-sm p-gutter-md rounded-lg cursor-pointer border border-light-outline-variant bg-light-surface-container-lowest has-[:checked]:border-2 has-[:checked]:border-light-primary has-[:checked]:bg-light-surface-container-low transition-colors"><input type="radio" name="qr-method" value="' + val2 + '" data-src="' + val2 + '"' + (on ? ' checked' : '') + ' class="text-light-primary focus:ring-light-primary"><div><p class="font-label text-label-md text-light-on-surface">' + label + '</p><p class="font-body text-body-sm text-light-on-surface-variant ' + NUM + '">' + amt + '</p></div></label>';
    return navyScreen(navyHead('Pagar com QR Code', back), vf(1),
      sheet('<div class="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md"><div class="min-w-0"><span class="' + BADGE_OK + '">QR Code identificado</span><h2 class="font-headline text-title-lg text-light-on-surface mt-1 truncate">' + esc(p.to) + '</h2><p class="font-body text-body-sm text-light-on-surface-variant">PIX · ' + esc(p.key) + '</p></div>' + (v ? '<p class="font-headline text-headline-lg text-light-on-surface ' + NUM + '">' + brl(v) + '</p>' : '') + '</div>' +
      (v ? '' : amountField('qa', 'Este QR Code não traz valor. Quanto você vai pagar?', 1)) +
      '<div class="grid grid-cols-2 gap-gutter-sm">' + meth('saldo', 'Saldo', brl(balance()), !p.credit) + meth('credito', 'Cartão', brl(avail()), p.credit) + '</div>' + errBox('perr') +
      '<button type="button" data-act="payok" class="' + B_PRI + ' w-full">' + I('check_circle', 'text-title-md') + 'Confirmar pagamento' + (v ? ' · ' + brl(v) : '') + '</button><button type="button" data-act="payreset" class="' + B_OUT + ' w-full">Ler outro QR Code</button>', 'Pagamento identificado'));
  }
  return navyScreen(
    navyHead('Pagar com QR Code', back, '<button type="button" data-act="flash" aria-label="Alternar lanterna" aria-pressed="' + !!tmp.flash + '" class="' + ICB + (tmp.flash ? 'bg-brand-gold text-light-on-background' : 'bg-brand-navy-hover text-brand-gold-soft') + '">' + I(tmp.flash ? 'flash_on' : 'flash_off') + '</button>'),
    vf(0),
    '<div class="flex-none flex flex-col gap-gutter-sm px-page-margin pt-gutter-sm pb-[calc(24px+env(safe-area-inset-bottom))]">' + (tmp.cam ? '' : '<button type="button" class="' + B_GOLD + ' w-full" data-act="camon">' + I('photo_camera', 'text-title-md') + 'Abrir câmera</button>') +
    btnRow('<label for="pf" class="' + B_NAVY + '">' + I('image', 'text-title-md') + 'Enviar foto</label>', '<button type="button" class="' + B_NAVY + '" data-act="payread">' + I('qr_code_2', 'text-title-md') + 'Exemplo</button>') + '<input id="pf" type="file" accept="image/*" data-pay="1" class="sr-only"></div>'
  );
};

let camStream = null, camLoop = 0;
function camStop() { if (camLoop) { cancelAnimationFrame(camLoop); camLoop = 0; } if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; } }
function emv(str) { const o = {}; let i = 0; while (i + 4 <= str.length) { const id = str.substr(i, 2), n = parseInt(str.substr(i + 2, 2), 10); if (isNaN(n)) break; o[id] = str.substr(i + 4, n); i += 4 + n; } return o; }
function pixRead(raw) {
  const t = emv(raw || ''); const ma = t['26'] ? emv(t['26']) : {};
  const amount = t['54'] ? Math.round(parseFloat(t['54']) * 100) : 0;
  return { read: true, to: t['59'] ? t['59'].trim() : 'Recebedor PIX', key: ma['01'] ? 'Chave ' + ma['01'] : 'Chave CNPJ 12.345.678/0001-90', amount, credit: false, raw };
}
async function camAfter() {
  const v = document.getElementById('qrv'); if (!v) { camStop(); return; }
  try {
    if (!camStream) camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    v.srcObject = camStream; await v.play().catch(() => {});
    const tr = camStream.getVideoTracks()[0]; if (tr && tr.getCapabilities && tr.getCapabilities().torch) tr.applyConstraints({ advanced: [{ torch: !!tmp.flash }] }).catch(() => {});
    if (!('BarcodeDetector' in window)) { toast('Seu navegador não lê QR Code pela câmera. Envie uma foto.'); return; }
    const bd = new BarcodeDetector({ formats: ['qr_code'] });
    const tick = async () => { if (!document.getElementById('qrv')) return; try { const c = await bd.detect(v); if (c.length) { tmp.pay = pixRead(c[0].rawValue); tmp.cam = false; camStop(); render(); return; } } catch (e) {} camLoop = requestAnimationFrame(tick); };
    tick();
  } catch (e) { tmp.cam = false; camStop(); toast('Não deu para abrir a câmera aqui. Envie uma foto ou use o exemplo.'); render(); }
}

/* ---------- Cobrar ---------- */
routes.cobrar = () => {
  const c = tmp.chg;
  const list = S.charges.slice().reverse().map((x) => '<div class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0"><span class="' + ICT + 'bg-light-secondary-container text-light-secondary">' + I('request_quote') + '</span><span class="flex-1 min-w-0"><strong class="block font-label text-label-lg truncate">' + esc(x.desc || 'Cobrança') + '</strong><span class="' + (x.paid ? BADGE_OK : BADGE_GOLD) + ' mt-gutter-xs">' + (x.paid ? 'Recebida' : 'Aguardando') + '</span></span><div class="text-right"><strong class="block font-headline text-title-md ' + NUM + '">' + brl(x.amount) + '</strong>' + (x.paid ? '' : '<button class="font-label text-label-md text-light-tertiary py-gutter-xs cursor-pointer" data-chgpay="' + x.id + '">Simular pagamento</button>') + '</div></div>').join('');
  if (c) {
    const code = pixCode(c.amount, c.id);
    return top('Cobrar com QR Code', null, 'Mostre ao seu cliente') + body('<div class="' + CARD + ' p-gutter-xl flex flex-col items-center gap-gutter-md text-center"><strong class="font-headline text-headline-lg ' + NUM + '">' + brl(c.amount) + '</strong>' + (c.desc ? '<span class="' + MUT + '">' + esc(c.desc) + '</span>' : '') + qrSvg(code, 210) + '</div><button class="' + B_TON + ' w-full" data-copy="' + esc(code) + '">' + I('content_copy', 'text-title-md') + 'Copiar código PIX</button><button class="' + B_OUT + ' w-full" data-back="1">Ver minhas cobranças</button>');
  }
  return top('Cobrar com QR Code', null, 'Receba de clientes na hora') + body('<form class="flex flex-col gap-gutter-lg" data-form="chg">' + amountField('ca', 'Valor da cobrança', 1) + field('cd', 'Descrição (opcional)', 'maxlength="50" placeholder="Ex.: corte de cabelo"') + errBox('cerr') + '<button class="' + B_PRI + ' w-full">' + I('qr_code_2', 'text-title-md') + 'Gerar QR Code</button></form>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><h2 class="' + H2 + '">Suas cobranças</h2>' + (list || '<p class="' + MUT + ' py-gutter-lg">Nenhuma cobrança ainda.</p>') + '</section>');
};

/* ---------- Folha de pagamento (só conta empresa) ---------- */
const amountFieldVal = (id, label, cents) => amountField(id, label).replace('placeholder="0,00"', 'placeholder="0,00"' + (cents ? ' value="' + fmtCents(cents) + '"' : ''));
const initials = (n) => String(n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
routes.folha = () => {
  if (!isCompany()) return top('Folha de pagamento') + body('<div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md text-center items-center"><img src="' + IMG.cafe + '" alt="Mascote Soberano" class="w-24 h-24 object-contain"><h1 class="' + H2 + '">Disponível para contas empresa</h1><p class="' + MUT + '">A folha de pagamento é liberada quando a conta é aberta como empresa, com CNPJ.</p></div>');
  const co = S.company;
  const emps = S.employees || (S.employees = []);
  const act = emps.filter((x) => x.active);
  const total = act.reduce((a, x) => a + x.salary, 0);
  const mode = tmp.fo || 'list';

  if (mode === 'edit') {
    const e = emps.find((x) => x.id === tmp.emp) || {};
    return top(e.id ? 'Editar funcionário' : 'Novo funcionário', null, esc(co.fantasy || co.name)) + body(
      '<form class="flex flex-col gap-gutter-lg" data-form="emp"><div class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
        field('en', 'Nome completo', 'required data-autofocus placeholder="Nome do funcionário" value="' + esc(e.name || '') + '"') +
        '<div class="grid grid-cols-2 gap-gutter-md">' + field('ec', 'CPF', 'required inputmode="numeric" data-mask="cpf" placeholder="000.000.000-00" value="' + esc(e.cpf || '') + '"') + field('er', 'Cargo', 'placeholder="Ex.: Vendedor" value="' + esc(e.role || '') + '"') + '</div>' +
        field('ep', 'Chave PIX para receber o salário', 'required autocomplete="off" placeholder="E-mail, celular, CPF ou chave aleatória" value="' + esc(e.pix || '') + '"') +
        amountFieldVal('es', 'Salário', e.salary) +
      '</div>' + errBox('eerr') +
      '<button class="' + B_PRI + ' w-full">' + I('check_circle', 'text-title-md') + (e.id ? 'Salvar alterações' : 'Adicionar funcionário') + '</button>' +
      (e.id ? '<button type="button" data-act="fdel" class="' + B_OUT + ' w-full text-light-error">' + I('close', 'text-title-md') + 'Remover da folha</button>' : '') +
      '</form>');
  }

  if (mode === 'confirm') {
    const bal = balance(), short = total > bal;
    return top('Confirmar pagamento', null, act.length + ' funcionário' + (act.length === 1 ? '' : 's')) + body(
      '<div class="' + CARD + ' px-gutter-xl py-gutter-md">' +
        act.map((x) => '<div class="flex items-center justify-between gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0"><div class="min-w-0"><strong class="block font-label text-label-lg truncate">' + esc(x.name) + '</strong><span class="' + SMALL + ' truncate block">PIX ' + esc(x.pix) + '</span></div><strong class="font-headline text-title-md ' + NUM + '">' + brl(x.salary) + '</strong></div>').join('') +
      '</div>' +
      '<div class="' + CARD + ' px-gutter-xl py-gutter-sm">' + kv('Total da folha', brl(total), NUM + ' font-headline text-title-lg') + kv('Saldo atual', brl(bal), NUM) + kv('Saldo depois', brl(bal - total), NUM + (short ? ' text-light-error' : '')) + kv('Tarifa', 'Grátis') + '</div>' +
      (short ? '<p class="' + ERR + '" role="alert">Saldo insuficiente para pagar a folha. Faltam ' + brl(total - bal) + '. Deposite ou tire alguém desta folha.</p>' : '') +
      btnRow('<button type="button" data-act="fcancel" class="' + B_OUT + '">Cancelar</button>', '<button type="button" data-act="fpay2" class="' + B_PRI + '"' + (short ? ' disabled' : '') + '>' + I('payments', 'text-title-md') + 'Pagar ' + brl0(total) + '</button>'));
  }

  if (mode === 'done' && tmp.fdone) {
    const p = tmp.fdone;
    return top('Folha paga') + body(
      '<div class="' + CARD + ' p-gutter-xl flex flex-col items-center gap-gutter-md text-center"><img src="' + IMG.comemorando + '" alt="Mascote Soberano comemorando" class="w-24 h-24 object-contain pop"><span class="' + BADGE_OK + '">' + I('check_circle', 'text-label-lg') + 'Pagamento enviado</span><strong class="font-headline text-headline-lg ' + NUM + '">' + brl(p.total) + '</strong><p class="' + MUT + '">' + p.items.length + ' salário' + (p.items.length === 1 ? '' : 's') + ' enviado' + (p.items.length === 1 ? '' : 's') + ' por PIX em ' + new Date(p.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '</p></div>' +
      '<div class="' + CARD + ' px-gutter-xl py-gutter-md">' + p.items.map((x) => kv(esc(x.name), brl(x.amount), NUM)).join('') + '</div>' +
      '<button type="button" data-act="fcancel" class="' + B_PRI + ' w-full">Voltar para a folha</button>');
  }

  const days = Array.from({ length: 28 }, (_, i) => i + 1).map((d) => '<option value="' + d + '"' + (d === (co.payDay || 5) ? ' selected' : '') + '>Todo dia ' + d + '</option>').join('');
  const rows = emps.map((x) => '<div class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0">' +
      '<button type="button" data-empedit="' + x.id + '" class="flex flex-1 min-w-0 items-center gap-gutter-md text-left cursor-pointer" aria-label="Editar ' + esc(x.name) + '">' +
        '<span class="' + ICT + 'bg-brand-gold-tint text-light-on-surface font-label text-label-md">' + esc(initials(x.name)) + '</span>' +
        '<span class="min-w-0 flex-1"><strong class="block font-label text-label-lg truncate' + (x.active ? '' : ' text-light-on-surface-variant') + '">' + esc(x.name) + '</strong><span class="' + SMALL + ' block truncate">' + esc(x.role || 'Funcionário') + ' · ' + brl(x.salary) + '</span></span>' +
      '</button>' +
      '<label class="flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant cursor-pointer"><input type="checkbox" data-empinc="' + x.id + '" class="rounded border-light-outline text-light-primary focus:ring-light-primary"' + (x.active ? ' checked' : '') + '>Pagar</label>' +
    '</div>').join('');
  const hist = (S.payrolls || []).slice().reverse().slice(0, 6).map((p) => kv(new Date(p.at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + p.items.length + ' pessoas', brl(p.total), NUM)).join('');

  return top('Folha de pagamento', null, esc(co.fantasy || co.name)) + body(
    '<section class="relative overflow-hidden rounded-xl vcard text-light-on-primary px-gutter-xl py-gutter-xl flex flex-col gap-gutter-md">' +
      '<span class="pointer-events-none absolute -right-14 -top-14 w-40 h-40 rounded-full border border-brand-gold-soft/30"></span>' +
      '<span class="pointer-events-none absolute right-10 -bottom-10 w-24 h-24 rounded-full bg-brand-gold/15"></span>' +
      '<span class="font-label text-label-md text-light-on-primary-container/80">Total da folha deste mês</span>' +
      '<strong class="font-headline text-display-lg-mobile ' + NUM + '">' + brl(total) + '</strong>' +
      '<span class="font-body text-body-sm text-light-on-primary-container/80">' + act.length + ' de ' + emps.length + ' funcionário' + (emps.length === 1 ? '' : 's') + ' na folha · pagamento todo dia ' + (co.payDay || 5) + '</span>' +
      '<button type="button" data-act="fpay1" class="' + B_GOLD + ' w-full"' + (act.length ? '' : ' disabled') + '>' + I('payments', 'text-title-md') + 'Pagar folha agora</button>' +
    '</section>' +
    '<section class="' + CARD + ' px-gutter-xl pt-gutter-lg pb-gutter-sm"><div class="flex items-center justify-between gap-gutter-sm"><h2 class="' + H2 + '">Funcionários</h2><button type="button" data-act="fnew" class="' + CHIP + '">' + I('person_add', 'text-title-md') + 'Adicionar</button></div>' +
      (rows || '<p class="' + MUT + ' py-gutter-lg">Nenhum funcionário ainda. Adicione a equipe e o salário de cada um.</p>') + '</section>' +
    '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-sm"><label for="fday" class="' + H2 + '">Dia do pagamento</label><select id="fday" class="' + INP + '">' + days + '</select><p class="' + SMALL + '">Lembraremos você nesse dia. O pagamento só sai quando você confirmar.</p></section>' +
    '<section class="' + CARD + ' px-gutter-xl pt-gutter-lg pb-gutter-sm"><h2 class="' + H2 + '">Folhas pagas</h2>' + (hist || '<p class="' + MUT + ' py-gutter-lg">Nenhuma folha paga ainda.</p>') + '</section>'
  );
};

/* ---------- Boleto ---------- */
/* Boleto no formato invoice: dados do serviço + boleto (linha digitável e código de barras) + PIX com QR Code. */
const dBR = (iso) => iso ? new Date(iso.slice(0, 10) + 'T12:00').toLocaleDateString('pt-BR') : '—';
const issuerOf = () => isCompany()
  ? { name: S.company.fantasy || S.company.name, legal: S.company.name, doc: 'CNPJ ' + S.company.cnpj }
  : { name: (S.kycData && S.kycData.name) || '@' + S.user.handle, legal: '', doc: S.kycData && S.kycData.cpf ? 'CPF ' + S.kycData.cpf : '' };

function invoiceDoc(v) {
  const logo = v.logo || (S.brand && S.brand.logo) || '';
  const iss = v.issuer || issuerOf();
  const shapes = '<span class="pointer-events-none absolute -right-10 -top-12 w-40 h-40 rounded-full border-2 border-brand-gold-soft/40"></span>' +
    '<span class="pointer-events-none absolute right-28 -bottom-8 w-20 h-20 rounded-full bg-brand-gold/20"></span>' +
    '<span class="pointer-events-none absolute -left-8 -bottom-10 w-28 h-28 rounded-full border border-brand-gold-soft/30"></span>' +
    '<span class="pointer-events-none absolute left-0 bottom-0 h-1.5 w-full bg-gradient-to-r from-brand-gold via-brand-gold-soft to-brand-gold"></span>';
  const row = (a, b) => '<div class="flex justify-between gap-gutter-md py-gutter-sm border-b border-dashed border-light-outline-variant last:border-b-0"><span class="text-light-on-surface-variant">' + a + '</span><span class="font-label text-label-lg text-right">' + b + '</span></div>';
  return '<article id="invdoc" class="bg-light-surface-container-lowest rounded-xl overflow-hidden border border-light-outline-variant shadow-sm font-body text-body-sm text-light-on-surface">' +
    '<header class="relative overflow-hidden vcard text-light-on-primary px-gutter-xl pt-gutter-xl pb-gutter-xl">' + shapes +
      '<div class="relative flex items-start justify-between gap-gutter-md">' +
        '<span class="w-16 h-16 rounded-lg bg-light-surface-container-lowest flex items-center justify-center overflow-hidden shadow-sm flex-none"><img src="' + (logo || IMG.logo) + '" alt="Logo" class="max-w-[56px] max-h-[56px] object-contain"></span>' +
        '<div class="text-right"><p class="font-label text-label-sm tracking-[0.25em] text-brand-gold-soft">INVOICE · FATURA</p><p class="font-headline text-title-lg">' + esc(v.number || '—') + '</p><p class="text-light-on-primary-container/80">Emitido em ' + dBR(v.createdAt) + '</p></div>' +
      '</div>' +
      '<div class="relative mt-gutter-lg"><p class="font-headline text-headline-md">' + esc(iss.name) + '</p><p class="text-light-on-primary-container/80">' + esc([iss.legal && iss.legal !== iss.name ? iss.legal : '', iss.doc].filter(Boolean).join(' · ')) + '</p></div>' +
    '</header>' +
    '<div class="px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">' +
      '<div class="grid grid-cols-2 gap-gutter-md">' +
        '<div><p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Cliente</p><p class="font-label text-label-lg">' + esc(v.client || v.payer || '—') + '</p>' + (v.clientDoc || v.doc ? '<p class="text-light-on-surface-variant">' + esc(v.clientDoc || v.doc) + '</p>' : '') + '</div>' +
        '<div class="text-right"><p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Vencimento</p><p class="font-label text-label-lg">' + dBR(v.due) + '</p></div>' +
      '</div>' +
      '<div class="rounded-lg bg-light-surface-container-low px-gutter-lg py-gutter-sm">' +
        row('Serviço', esc(v.serviceType || 'Serviço')) +
        (v.start ? row('Período', dBR(v.start) + ' a ' + dBR(v.end)) : '') +
        row('Valor do serviço', '<span class="' + NUM + '">' + brl(v.amount) + '</span>') +
      '</div>' +
      (v.desc ? '<div><p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Descrição</p><p class="whitespace-pre-line">' + esc(v.desc) + '</p></div>' : '') +
      '<div class="relative overflow-hidden rounded-lg bg-brand-gold-tint px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"><span class="pointer-events-none absolute -right-6 -top-6 w-20 h-20 rounded-full bg-brand-gold/20"></span><span class="relative font-label text-label-lg">Total a pagar</span><strong class="relative font-headline text-headline-md ' + NUM + '">' + brl(v.amount) + '</strong></div>' +
      (v.pix ? '<div class="flex items-center gap-gutter-lg rounded-lg border border-light-outline-variant p-gutter-md">' +
        '<div class="flex-none rounded-md overflow-hidden border border-light-outline-variant">' + qrRealSvg(v.pix, 132, '#17224F') + '</div>' +
        '<div class="min-w-0 flex flex-col gap-gutter-xs"><p class="font-headline text-title-md">Pague com PIX</p><p class="text-light-on-surface-variant">Abra o app do seu banco, escolha PIX e leia o QR Code. O valor de ' + brl(v.amount) + ' já vem preenchido.</p><p class="text-light-on-surface-variant">Chave: ' + esc(v.pixKey || '') + '</p></div>' +
      '</div>' : '') +
      (v.line ? '<div class="flex flex-col gap-gutter-xs"><p class="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Boleto · linha digitável</p><p class="font-mono text-mono-sm break-all">' + esc(v.line) + '</p>' + (v.barras ? itfSvg(v.barras, 'w-full h-14') : barcode(v.line.replace(/\D/g, ''))) + '</div>' : '') +
    '</div>' +
    '<footer class="relative overflow-hidden bg-brand-navy text-light-on-primary px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md"><span class="pointer-events-none absolute -right-6 -bottom-8 w-20 h-20 rounded-full border border-brand-gold-soft/40"></span>' +
      '<span class="relative flex items-center gap-gutter-sm"><img src="' + IMG.logo + '" alt="" class="w-7 h-7 rounded-full bg-light-surface-container-lowest object-contain"><span class="font-label text-label-md">Emitido com Soberano</span></span>' +
      '<span class="relative text-light-on-primary-container/80 ' + NUM + '">' + esc(v.number || '') + '</span>' +
    '</footer>' +
  '</article>';
}

routes.boleto = () => {
  const v = tmp.inv || tmp.bol;
  const list = S.boletos.slice().reverse().map((x) => '<button type="button" data-invopen="' + x.id + '" class="w-full text-left flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0 cursor-pointer"><span class="' + ICT + 'bg-light-tertiary-container text-light-tertiary">' + I(x.number ? 'receipt_long' : 'barcode') + '</span><span class="flex-1 min-w-0"><strong class="block font-label text-label-lg truncate">' + esc(x.client || x.payer) + '</strong><span class="' + SMALL + '">' + (x.number ? esc(x.number) + ' · ' : '') + 'Vence ' + dBR(x.due) + ' · ' + (x.paid ? 'Pago' : 'Em aberto') + '</span></span><strong class="font-headline text-title-md ' + NUM + '">' + brl(x.amount) + '</strong></button>').join('');
  if (v) {
    return top(v.number ? 'Invoice ' + esc(v.number) : 'Boleto gerado', null, v.paid ? 'Pago' : 'Em aberto') + body(
      invoiceDoc(v) +
      '<div class="grid grid-cols-2 gap-gutter-sm">' +
        '<button type="button" data-act="iprint" class="' + B_PRI + '">' + I('ios_share', 'text-title-md') + 'Baixar PDF</button>' +
        '<button type="button" data-act="ishare" class="' + B_TON + '">' + I('send', 'text-title-md') + 'Compartilhar</button>' +
        (v.pix ? '<button type="button" class="' + B_OUT + '" data-copy="' + esc(v.pix) + '">' + I('qr_code_2', 'text-title-md') + 'Copiar PIX</button>' : '') +
        '<button type="button" class="' + B_OUT + '" data-copy="' + esc(v.line) + '">' + I('barcode', 'text-title-md') + 'Copiar boleto</button>' +
      '</div>' +
      (v.paid ? '' : '<button type="button" class="' + B_OUT + ' w-full" data-bolpay="' + v.id + '">Simular pagamento recebido</button>') +
      '<p class="' + SMALL + '">O QR Code PIX funciona em qualquer banco e cai na chave informada. A linha digitável segue o padrão FEBRABAN, mas o boleto só é aceito pelos bancos depois de registrado por um banco parceiro.</p>');
  }
  const d0 = new Date(); const z = (n) => String(n).padStart(2, '0'); const ymd = (d) => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  const due = new Date(); due.setDate(due.getDate() + 7);
  const first = new Date(d0.getFullYear(), d0.getMonth(), 1);
  const f = tmp.invd || {};
  const nextNum = 'INV-' + d0.getFullYear() + '-' + String(S.boletos.filter((x) => x.number).length + 1).padStart(4, '0');
  const logo = S.brand && S.brand.logo;
  return top('Boleto e invoice', null, 'Cobre seus clientes com PIX e boleto') + body(
    '<form class="flex flex-col gap-gutter-lg" data-form="inv">' +
      '<section class="' + CARD + ' p-gutter-xl flex items-center gap-gutter-md">' +
        '<span class="w-16 h-16 rounded-lg border border-dashed border-light-outline flex items-center justify-center overflow-hidden flex-none bg-light-surface-container-low">' + (logo ? '<img src="' + logo + '" alt="Sua logo" class="max-w-[56px] max-h-[56px] object-contain">' : I('add_a_photo', 'text-headline-md text-light-on-surface-variant')) + '</span>' +
        '<div class="flex-1 min-w-0"><p class="font-label text-label-lg">Logo no topo do invoice</p><p class="' + SMALL + '">PNG ou JPG. Fica salva para os próximos.</p></div>' +
        '<label class="' + CHIP + '">' + (logo ? 'Trocar' : 'Enviar') + '<input id="ilogo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" class="sr-only"></label>' +
        (logo ? '<button type="button" data-act="ilogodel" class="' + ICB + 'text-light-on-surface-variant" aria-label="Remover logo">' + I('close', 'text-title-md') + '</button>' : '') +
      '</section>' +
      '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md"><h2 class="' + H2 + '">Cliente</h2>' +
        field('iname', 'Nome do cliente', 'required data-autofocus placeholder="Nome ou empresa" value="' + esc(f.iname || '') + '"') +
        field('idoc', 'CPF ou CNPJ do cliente (opcional)', 'inputmode="numeric" placeholder="Só números" value="' + esc(f.idoc || '') + '"') +
      '</section>' +
      '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md"><h2 class="' + H2 + '">Serviço</h2>' +
        field('inum', 'Número do invoice', 'required value="' + esc(f.inum || nextNum) + '"') +
        '<div class="grid grid-cols-2 gap-gutter-md">' + field('istart', 'Início do serviço', 'type="date" required value="' + esc(f.istart || ymd(first)) + '"') + field('iend', 'Fim do serviço', 'type="date" required value="' + esc(f.iend || ymd(d0)) + '"') + '</div>' +
        field('itype', 'Tipo de serviço', 'required maxlength="60" autocomplete="off" placeholder="Ex.: Consultoria, Design, Desenvolvimento" value="' + esc(f.itype || '') + '"') +
        '<div class="flex flex-col gap-gutter-xs"><label for="idesc" class="' + LBL + '">Descrição do serviço</label><textarea id="idesc" rows="3" maxlength="400" class="' + INP + ' py-gutter-md" placeholder="O que foi entregue neste período">' + esc(f.idesc || '') + '</textarea></div>' +
        amountFieldVal('iamt', 'Valor do serviço', f.iamt) +
      '</section>' +
      '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md"><h2 class="' + H2 + '">Recebimento</h2>' +
        field('idue', 'Vencimento', 'type="date" required value="' + esc(f.idue || ymd(due)) + '"') +
        field('ikey', 'Sua chave PIX para receber', 'required autocomplete="off" value="' + esc(f.ikey || (S.brand && S.brand.pixKey) || S.user.email || '') + '"', 'O QR Code do invoice manda o pagamento para esta chave.') +
      '</section>' +
      errBox('ierr') +
      '<button class="' + B_PRI + ' w-full">' + I('receipt_long', 'text-title-md') + 'Gerar invoice com boleto e QR Code</button>' +
    '</form>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><h2 class="' + H2 + '">Invoices e boletos emitidos</h2>' + (list || '<p class="' + MUT + ' py-gutter-lg">Nenhum ainda.</p>') + '</section>');
};

/* ---------- Sacar ---------- */
routes.sacar = () => {
  const w = tmp.wd;
  if (w && w.done) return success('Saque enviado', brl(w.net) + ' a caminho da sua chave ' + esc(w.key) + '.');
  if (w && w.quote) {
    const left = Math.max(0, Math.ceil((w.until - Date.now()) / 1000));
    return top('Confirmar saque') + body('<div class="' + CARD + ' px-gutter-lg">' + kv('Você saca', brl(w.amount), NUM) + kv('Tarifa', brl(w.amount - w.net), NUM) + kv('<strong class="text-light-on-surface font-label text-label-lg">Chega na sua chave</strong>', '<span class="font-headline text-headline-md text-light-tertiary">' + brl(w.net) + '</span>', NUM) + '<p class="' + SMALL + ' pb-gutter-md">Para ' + esc(w.key) + '</p></div>' +
    '<div class="flex items-center gap-gutter-md rounded-md bg-light-secondary-container px-gutter-lg py-gutter-md">' + I('timer', 'text-headline-md text-light-secondary') + '<strong id="wcd" class="font-headline text-headline-md ' + NUM + ' text-light-on-secondary-container">' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + '</strong><span class="font-body text-body-sm text-light-on-secondary-container">Cotação travada. Depois desse tempo, calculamos de novo.</span></div>' +
    (left ? '<button class="' + B_PRI + ' w-full" data-act="wdok">' + I('check_circle', 'text-title-md') + 'Confirmar saque</button>' : '<button class="' + B_PRI + ' w-full" data-act="wdre">' + I('refresh', 'text-title-md') + 'Atualizar cotação</button>'));
  }
  return top('Sacar', null, 'Para uma chave PIX sua') + body('<form class="flex flex-col gap-gutter-lg" data-form="wd"><div class="flex justify-between items-center rounded-md bg-light-surface-container-low px-gutter-lg py-gutter-md"><span class="' + MUT + '">Disponível</span><strong class="font-headline text-title-lg ' + NUM + '">' + brl(balance()) + '</strong></div>' + amountField('wa', 'Quanto quer sacar?', 1) +
    '<fieldset class="flex flex-col gap-gutter-sm"><legend class="' + LBL + ' mb-gutter-xs">Para qual chave PIX?</legend>' + S.keys.map((k, i) => '<label class="flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-lg cursor-pointer border border-light-outline-variant bg-light-surface-container-lowest has-[:checked]:border-2 has-[:checked]:border-light-primary has-[:checked]:bg-light-surface-container-low"><input type="radio" name="wk" value="' + i + '"' + (i === 0 ? ' checked' : '') + ' class="text-light-primary focus:ring-light-primary"><span class="flex-1 font-label text-label-lg">' + k.t + '</span><span class="' + SMALL + '">' + esc(k.v) + '</span></label>').join('') + '</fieldset>' + errBox('werr') + '<button class="' + B_PRI + ' w-full">Ver quanto chega' + I('arrow_forward', 'text-title-md') + '</button></form>');
};

/* ---------- Cofre Soberano (Stitch: cofre_de_rendimentos + Voltar) ---------- */
const tabs = (attr, items, cur) => '<div role="tablist" class="flex-none grid gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container" style="grid-template-columns:repeat(' + items.length + ',minmax(0,1fr))">' + items.map(([q, l]) => '<button role="tab" ' + attr + '="' + q + '" aria-selected="' + (cur === q) + '" class="min-h-[40px] rounded-full font-label text-label-md text-light-on-surface-variant aria-selected:bg-light-surface-container-lowest aria-selected:text-light-primary aria-selected:shadow-sm transition-colors cursor-pointer">' + l + '</button>').join('') + '</div>';
const calcRes = (v) => [['Rendimento em 12 meses', v * RATE / 100, 'bg-light-tertiary-container text-light-tertiary'], ['+ Limite no cartão (70%)', v * LTV, 'bg-light-surface-container-low text-light-on-surface'], ['Por dia útil', v * dRate, 'bg-light-secondary-container text-light-on-secondary-container'], ['Em 1 mês', v * (Math.pow(1 + dRate, 21) - 1), 'bg-brand-beige text-light-on-surface']].map(([l, x, bg]) => '<div class="rounded-lg px-gutter-md py-gutter-md ' + bg + '"><span class="block ' + SMALL + '">' + l + '</span><strong class="block font-headline text-title-lg ' + NUM + '">+ ' + brl(Math.round(x)) + '</strong></div>').join('');

routes.cofre = () => {
  const V = S.vault, lim = limit(), free = vaultFree();
  const calc = tmp.calc != null ? tmp.calc : 100000, mode = tmp.vm || 'in', tab = tmp.ct || 'move';
  const m0 = iso(new Date(today().getFullYear(), today().getMonth(), 1));
  const month = V.log.filter((x) => x.at >= m0).reduce((a, x) => a + x.amount, 0);

  let panel = '';
  if (tab === 'move') {
    const valCents = tmp.vaCents != null ? tmp.vaCents : 100000;
    panel = '<form class="flex flex-col gap-gutter-lg py-gutter-lg" data-form="vault">' +
      tabs('data-vm', [['in', 'Depositar no Cofre'], ['out', 'Resgatar']], mode) +
      '<div class="flex items-center justify-between"><h2 class="' + H2 + '">' + (mode === 'in' ? 'Quanto você quer guardar?' : 'Quanto você quer resgatar?') + '</h2><span class="' + SMALL + ' ' + NUM + '">' + (mode === 'in' ? 'Saldo: ' + brl(balance()) : 'Livre: ' + brl(free)) + '</span></div>' +
      amountField('va', 'Valor', 0) +
      '<div class="grid grid-cols-4 gap-gutter-xs">' + [20000, 50000, 100000, 250000].map((v) => '<button type="button" class="' + CHIP + ' px-gutter-xs" data-fill="va" data-v="' + v + '">+ ' + brl0(v) + '</button>').join('') + '</div>' +
      (mode === 'in' ? '<div id="vsim" class="grid grid-cols-2 gap-gutter-sm bg-light-surface-container-low rounded-lg p-gutter-lg border border-light-outline-variant"><div><p class="' + SMALL + '">Rendimento em 12 meses</p><p class="font-headline text-title-lg text-light-tertiary ' + NUM + '">+ ' + brl(Math.round(valCents * RATE / 100)) + '</p></div><div><p class="' + SMALL + '">+ Limite no cartão (70%)</p><p class="font-headline text-title-lg text-light-on-surface ' + NUM + '">+ ' + brl(Math.round(valCents * LTV)) + '</p></div></div>' : '') +
      errBox('verr') +
      '<button class="' + B_PRI + ' w-full">' + I(mode === 'in' ? 'savings' : 'north_east', 'text-title-md') + (mode === 'in' ? 'Depositar no Cofre agora' : 'Resgatar para o saldo') + '</button>' +
    '</form>';
  }
  if (tab === 'calc') {
    panel = '<div class="flex flex-col gap-gutter-lg py-gutter-lg"><div class="flex flex-col gap-gutter-xs"><label for="rc" class="' + LBL + '">Se eu guardar</label><div class="flex items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-lg focus-within:border-light-primary"><span class="font-headline text-title-lg text-light-on-surface-variant">R$</span><input id="rc" class="mny flex-1 min-w-0 border-0 bg-transparent px-0 py-gutter-md font-headline text-headline-lg ' + NUM + ' focus:ring-0" inputmode="numeric" autocomplete="off" value="' + fmtCents(calc) + '"></div></div>' +
      '<div class="flex flex-wrap gap-gutter-sm">' + [100000, 500000, 1000000, 5000000].map((x) => '<button type="button" class="' + CHIP + '" data-calc="' + x + '" aria-pressed="' + (x === calc) + '">' + brl0(x) + '</button>').join('') + '</div>' +
      '<div class="grid grid-cols-2 gap-gutter-sm" id="rres">' + calcRes(calc) + '</div><p class="' + SMALL + '">Simulação com taxa fictícia de ' + pct(RATE) + ' ao ano, antes de impostos. Não é promessa de rendimento.</p></div>';
  }
  if (tab === 'log') {
    panel = V.log.slice().reverse().map((x) => '<div class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0"><span class="' + ICT + 'bg-light-tertiary-container text-light-tertiary">' + I('trending_up') + '</span><span class="flex-1 min-w-0"><strong class="block font-label text-label-lg">Rendimento diário</strong><span class="' + SMALL + '">' + dayLabel(x.at) + ' · total ' + brl(x.total) + '</span></span><strong class="font-headline text-title-md text-light-tertiary ' + NUM + '">+ ' + brl(x.amount) + '</strong></div>').join('');
  }

  return tabTop('Cofre Soberano', pct(RATE) + ' ao ano · rende todo dia útil', '<span class="' + BADGE_OK + '">Selic ativa</span>') + body(
    '<section class="relative overflow-hidden bg-light-surface-container border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-md">' +
      '<div class="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-brand-gold-tint opacity-70" aria-hidden="true"></div>' +
      '<div class="relative z-10 flex items-center justify-between gap-gutter-md">' +
        '<div class="flex flex-col gap-gutter-xs"><span class="' + MUT + '">Total guardado</span><p class="font-headline text-display-lg-mobile text-light-on-surface ' + NUM + '">' + brl(V.amount) + '</p><span class="' + BADGE_OK + ' self-start ' + NUM + '">+ ' + brl(todayYield()) + ' hoje · + ' + brl(month) + '/mês</span></div>' +
        '<img src="' + IMG.cafe + '" alt="Mascote Soberano tomando café" class="w-20 h-20 rounded-xl object-contain border border-light-outline-variant bg-light-surface-container-lowest shrink-0">' +
      '</div>' +
      '<p class="relative z-10 ' + SMALL + '">Seu dinheiro rende enquanto você toma um café e libera 70% como limite no Cartão Virtual.</p>' +
    '</section>' +
    '<a href="#cartao" class="' + CARD + ' block px-gutter-lg py-gutter-md"><div class="flex justify-between items-center"><strong class="font-label text-label-lg">Crédito liberado (70%)</strong><strong class="font-headline text-title-md ' + NUM + '">' + brl(lim) + '</strong></div><div class="h-2 rounded-full bg-light-surface-container-high overflow-hidden my-gutter-sm"><i class="block h-full rounded-full bg-brand-gold" style="width:' + (lim ? Math.min(100, S.card.used / lim * 100) : 0) + '%"></i></div><div class="flex justify-between ' + SMALL + '"><span>Usado ' + brl(S.card.used) + '</span><span>Disponível ' + brl(avail()) + '</span></div></a>' +
    tabs('data-ct', [['move', 'Movimentar'], ['calc', 'Simular'], ['log', 'Rendimentos']], tab) +
    '<div class="' + CARD + ' px-gutter-lg">' + panel + '</div>'
  );
};

/* ---------- Cartão virtual (Stitch: cart_o_virtual + Voltar) ---------- */
routes.cartao = () => {
  const c = S.card, lim = limit(), name = (S.kycData && S.kycData.name ? S.kycData.name : S.user.handle).toUpperCase();
  const hist = S.txs.filter((t) => t.viaCredit).sort((a, z) => z.at.localeCompare(a.at));
  const pan = c.show ? c.pan : '••••  ••••  ••••  ' + c.pan.slice(-4);
  const lockPill = '<button type="button" data-act="clock" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface active:scale-95 transition-transform duration-tap-feedback cursor-pointer">' + I(c.locked ? 'lock' : 'lock_open', 'text-body-md') + '<span>' + (c.locked ? 'Bloqueado' : 'Ativo') + '</span></button>';

  return tabTop('Cartão virtual', 'Limite liberado: 70% do seu Cofre', lockPill) + body(
    '<div class="vcard relative w-full aspect-[1.586] rounded-xl p-gutter-xl text-light-on-primary overflow-hidden flex flex-col justify-between shadow-md' + (c.locked ? ' grayscale brightness-75' : '') + '">' +
      '<div class="flex items-center justify-between relative"><span class="flex items-center gap-gutter-sm"><span class="w-8 h-8 rounded-full bg-light-surface-container-lowest flex items-center justify-center overflow-hidden"><img src="' + IMG.logo + '" alt="" class="w-7 h-7 object-contain"></span><span class="font-headline text-title-md">soberano</span></span><span class="px-gutter-md py-gutter-xs rounded-full bg-brand-gold-soft text-light-on-surface font-label text-label-sm">' + (c.locked ? 'Bloqueado' : 'Crédito virtual') + '</span></div>' +
      '<div class="w-11 h-8 rounded-sm bg-gradient-to-br from-brand-gold-soft to-brand-gold relative" aria-hidden="true"></div>' +
      '<div class="font-mono text-title-lg tracking-[.12em] text-brand-gold-soft relative ' + NUM + '">' + pan + '</div>' +
      '<div class="flex justify-between font-label text-label-md text-light-on-primary-container/90 relative"><span class="truncate">' + esc(name.slice(0, 24)) + '</span><span class="font-mono text-mono-sm flex gap-gutter-md"><span>VAL ' + (c.show ? c.exp : '••/••') + '</span><span>CVV ' + (c.show ? c.cvv : '•••') + '</span></span></div>' +
    '</div>' +
    '<div class="grid grid-cols-3 gap-gutter-sm">' + [['cshow', c.show ? 'visibility_off' : 'visibility', c.show ? 'Ocultar' : 'Ver dados', ''], ['ccopy', 'content_copy', 'Copiar', c.show ? '' : ' disabled'], ['clock', c.locked ? 'lock_open' : 'lock', c.locked ? 'Desbloquear' : 'Bloquear', '']].map(([a, i, l, dis]) => '<button class="flex flex-col items-center gap-gutter-xs py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md active:scale-95 transition-transform duration-tap-feedback disabled:opacity-40 cursor-pointer" data-act="' + a + '"' + dis + '>' + I(i, 'text-title-lg text-light-primary') + l + '</button>').join('') + '</div>' +
    '<section class="' + CARD + ' p-gutter-xl flex flex-col gap-gutter-md">' +
      '<div class="flex items-center justify-between"><div><p class="' + SMALL + '">Fatura atual (vence dia ' + c.due + ')</p><p class="font-headline text-headline-lg text-light-on-surface ' + NUM + '">' + brl(c.used) + '</p></div><a href="#cofre" class="px-gutter-lg py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">+ Limite</a></div>' +
      '<div class="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"><div class="h-full bg-brand-gold rounded-full" style="width:' + (lim ? Math.min(100, c.used / lim * 100) : 0) + '%"></div></div>' +
      '<div class="grid grid-cols-3 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant"><div><p class="' + SMALL + '">No Cofre</p><p class="font-title text-title-md ' + NUM + '">' + brl0(S.vault.amount) + '</p></div><div><p class="' + SMALL + '">Limite (70%)</p><p class="font-title text-title-md ' + NUM + '">' + brl0(lim) + '</p></div><div><p class="' + SMALL + '">Disponível</p><p class="font-title text-title-md text-light-tertiary ' + NUM + '">' + brl0(avail()) + '</p></div></div>' +
    '</section>' +
    '<form class="' + CARD + ' p-gutter-lg flex flex-col gap-gutter-md" data-form="cpay">' + amountField('cp', 'Pagar fatura com saldo') + presets('cp', [c.used].filter(Boolean)) + errBox('cperr') + '<button class="' + B_PRI + ' w-full"' + (c.used ? '' : ' disabled') + '>Pagar fatura</button></form>' +
    '<section class="flex flex-col gap-gutter-sm"><h2 class="' + H2 + '">Gastos na fatura atual</h2><div class="' + CARD + ' overflow-hidden">' + (hist.length ? hist.map(txRow).join('') : '<p class="' + MUT + ' p-gutter-lg text-center">Nenhuma compra ainda.</p>') + '</div></section>'
  );
};

/* ---------- Soberano IA (Stitch: soberano_ia + Voltar) ---------- */
function botAnswer(text) {
  const t = text.toLowerCase(), b = balance(), v = S.vault.amount;
  const m0 = new Date(today().getFullYear(), today().getMonth(), 1);
  const monthOut = S.txs.filter((x) => x.dir === 'out' && new Date(x.at) >= m0 && !['goal', 'vault', 'fatura', 'withdraw'].includes(x.kind));
  const cats = {}; monthOut.forEach((x) => { cats[x.cat || 'Outros'] = (cats[x.cat || 'Outros'] || 0) + x.amount; });
  const total = monthOut.reduce((a, x) => a + x.amount, 0);
  if (/saldo|quanto tenho/.test(t)) return { text: 'Seu saldo disponível é ' + brl(b) + '.', rows: [['No cofre', brl(v)], ['Crédito livre no cartão', brl(avail())]] };
  if (/gast|despesa|categoria/.test(t)) return { text: total ? 'Este mês você gastou ' + brl(total) + ', somando conta e cartão:' : 'Você ainda não gastou nada este mês.', rows: Object.entries(cats).sort((a, z) => z[1] - a[1]).map(([k, x]) => [k, brl(x), Math.round(x / total * 100)]) };
  if (/meta|objetivo/.test(t)) return { text: S.goals.length ? 'Suas metas:' : 'Você ainda não tem metas.', rows: S.goals.map((g) => [g.name, brl(g.saved) + ' de ' + brl(g.target), Math.min(100, Math.round(g.saved / g.target * 100))]) };
  if (/extrato|movimenta|últim|ultim|hoje/.test(t)) return { text: 'Suas últimas movimentações:', rows: S.txs.slice().sort((a, z) => z.at.localeCompare(a.at)).slice(0, 5).map((x) => [x.label + ' · ' + dayLabel(x.at).toLowerCase(), (x.dir === 'in' ? '+ ' : '− ') + brl(x.amount)]) };
  if (/rend|cdi|selic|cofre|juros/.test(t)) return { text: 'Seu cofre rende ' + pct(RATE) + ' ao ano, todo dia útil.', rows: [['Total depositado', brl(S.vault.deposited)], ['Rendimentos acumulados', '+ ' + brl(S.vault.earned)], ['Hoje', '+ ' + brl(todayYield())], ['Total no cofre', brl(v)]] };
  if (/invest|carteira|patrim/.test(t)) { const g = S.goals.reduce((a, x) => a + x.saved, 0); return { text: 'Seu patrimônio no Soberano:', rows: [['Saldo em conta', brl(b)], ['Cofre', brl(v)], ['Metas', brl(g)], ['Total', brl(b + v + g)]] }; }
  if (/crédito|credito|limite|fatura|cart/.test(t)) return { text: 'Seu cartão de crédito virtual:', rows: [['Limite (70% do cofre)', brl(limit())], ['Fatura atual', brl(S.card.used)], ['Disponível', brl(avail()), limit() ? Math.round(avail() / limit() * 100) : 0]] };
  return { text: 'Posso te mostrar seu saldo, extrato, gastos do mês, metas, cofre, investimentos ou cartão de crédito. O que você quer ver?' };
}

routes.soberano = () => {
  const firstName = (S.kycData && S.kycData.name) ? S.kycData.name.split(' ')[0] : S.user.handle;
  S.chat = S.chat || [{ from: 'bot', text: 'Oi ' + firstName + '! Sou o Soberano. Posso te mostrar seu extrato, gráfico de gastos, metas ou rendimento do Cofre. O que você quer ver?' }];
  const msgs = S.chat.map((m) => m.from === 'me'
    ? '<div class="self-end max-w-[82%] bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md rounded-xl rounded-tr-sm font-body text-body-md shadow-sm">' + esc(m.text) + '</div>'
    : '<div class="self-start max-w-[90%] ' + (m.rows && m.rows.length ? 'w-[90%] ' : '') + 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md rounded-xl rounded-tl-sm font-body text-body-md shadow-sm">' + esc(m.text) +
      (m.rows && m.rows.length ? '<div class="flex flex-col gap-gutter-sm mt-gutter-md bg-light-surface-container-low rounded-lg border border-light-outline-variant p-gutter-md">' + m.rows.map((r) => '<div><div class="flex justify-between gap-gutter-md font-body text-body-sm"><span>' + esc(r[0]) + '</span><strong class="font-label text-label-sm ' + NUM + '">' + esc(r[1]) + '</strong></div>' + (r[2] != null ? '<div class="h-2 rounded-full bg-light-surface-container-high mt-gutter-xs overflow-hidden"><i class="block h-full rounded-full bg-brand-gold" style="width:' + r[2] + '%"></i></div>' : '') + '</div>').join('') + '</div>' : '') + '</div>'
  ).join('') + (tmp.typing ? '<div class="self-start bg-light-surface-container-lowest border border-light-outline-variant px-gutter-lg py-gutter-md rounded-xl rounded-tl-sm shadow-sm font-label text-label-lg tracking-widest text-light-on-surface-variant" aria-label="Soberano digitando">•••</div>' : '');

  return '<header class="flex-none bg-brand-navy text-light-on-primary px-page-margin py-gutter-lg flex items-center justify-between gap-gutter-md">' +
    '<div class="flex items-center gap-gutter-md min-w-0">' +
      backBtn('bg-brand-navy-hover text-light-on-primary') +
      '<span class="w-10 h-10 rounded-full bg-light-surface-container-lowest flex items-center justify-center overflow-hidden flex-none"><img src="' + IMG.logo + '" alt="Soberano IA" class="w-9 h-9 object-contain"></span>' +
      '<div class="min-w-0"><h1 class="font-headline text-title-lg text-light-on-primary truncate">Soberano IA</h1><p class="font-body text-body-sm text-brand-gold-soft flex items-center gap-gutter-xs"><span class="w-2 h-2 rounded-full bg-brand-green-tint inline-block" aria-hidden="true"></span>' + (tmp.typing ? 'digitando…' : 'online · assistente financeiro') + '</p></div>' +
    '</div>' +
    '<span class="px-gutter-md py-gutter-xs rounded-full bg-brand-navy-hover font-label text-label-sm text-brand-gold-soft shrink-0">WhatsApp</span>' +
  '</header>' +
  '<div id="chatbox" class="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col gap-gutter-md px-page-margin py-gutter-lg bg-light-surface-container-low">' + msgs + '</div>' +
  '<div class="flex-none px-page-margin py-gutter-md bg-light-surface border-t border-light-outline-variant flex flex-col gap-gutter-sm">' +
    '<div class="flex gap-gutter-xs overflow-x-auto pb-gutter-xs">' + ['Quanto meu Cofre rendeu?', 'Ver limite do cartão', 'Extrato de hoje', 'Gastos do mês', 'Metas'].map((q) => '<button class="' + CHIP + '" data-ask="' + q + '">' + q + '</button>').join('') + '</div>' +
    '<form class="flex items-center gap-gutter-sm" data-form="ask"><input id="aq" placeholder="Pergunte ao Soberano..." aria-label="Mensagem para o Soberano" autocomplete="off" class="' + INP + ' rounded-full"><button aria-label="Enviar mensagem" class="' + ICB + 'bg-light-primary text-light-on-primary">' + I('send', 'text-title-md', 1) + '</button></form>' +
  '</div>';
};

function ask(text) {
  S.chat.push({ from: 'me', text }); tmp.typing = true; save(); render();
  setTimeout(() => { tmp.typing = false; const a = botAnswer(text); S.chat.push({ from: 'bot', text: a.text, rows: a.rows }); S.chat = S.chat.slice(-30); save(); if (current() === 'soberano') render(); }, 600);
}

/* ---------- Metas (rota direta + Voltar) ---------- */
routes.metas = () => tabTop('Metas', 'Separe dinheiro para seus objetivos') + body(
  S.goals.map((g) => {
    const p = Math.min(100, Math.round(g.saved / g.target * 100));
    return '<div class="' + CARD + ' p-gutter-lg flex flex-col gap-gutter-md"><div class="flex items-center justify-between gap-gutter-md"><div class="flex items-center gap-gutter-md min-w-0"><span class="' + ICT + 'bg-light-tertiary-container text-light-tertiary">' + I('flag') + '</span><strong class="font-label text-title-md truncate">' + esc(g.name) + '</strong></div><span class="' + BADGE_OK + '">' + p + '%</span></div><div class="h-2 rounded-full bg-light-surface-container-high overflow-hidden"><i class="block h-full rounded-full bg-brand-green" style="width:' + p + '%"></i></div><p class="' + SMALL + ' ' + NUM + '">' + brl(g.saved) + ' de ' + brl(g.target) + '</p><div class="flex gap-gutter-sm"><button class="' + CHIP + '" data-gadd="' + g.id + '">' + I('add', 'text-title-md') + 'Guardar R$ 100</button><button class="' + CHIP + '" data-gout="' + g.id + '">Resgatar</button></div></div>';
  }).join('') +
  '<form class="' + CARD + ' p-gutter-lg flex flex-col gap-gutter-lg" data-form="goal"><h2 class="' + H2 + '">Nova meta</h2>' + field('gn', 'Nome', 'required maxlength="30" placeholder="Ex.: notebook novo"') + amountField('gt', 'Quanto quer juntar?') + errBox('gerr') + '<button class="' + B_PRI + ' w-full">' + I('add_circle', 'text-title-md') + 'Criar meta</button></form>'
);

/* ---------- Perfil (com Voltar) ---------- */
routes.perfil = () => {
  const k = S.kycData || {};
  const row = (i, a, b) => '<div class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0">' + I(i, 'text-title-lg text-light-on-surface-variant') + '<span class="flex-1 font-body text-body-md">' + a + '</span>' + b + '</div>';
  return tabTop('Perfil', '@' + esc(S.user.handle)) + body(
    '<div class="relative overflow-hidden rounded-xl bg-brand-navy text-light-on-primary px-gutter-xl py-gutter-xl flex items-center gap-gutter-lg"><span class="pointer-events-none absolute -right-16 -top-16 w-44 h-44 rounded-full border border-brand-gold-soft/25"></span><span class="w-16 h-16 rounded-full bg-light-surface-container-lowest flex items-center justify-center overflow-hidden flex-none"><img src="' + IMG.logo + '" alt="" class="w-14 h-14 object-contain"></span><div class="min-w-0"><strong class="block font-headline text-headline-md truncate">' + esc(k.name || S.user.handle) + '</strong><span class="font-body text-body-md text-light-on-primary-container/80">@' + esc(S.user.handle) + '</span><span class="' + BADGE_OK + ' ml-gutter-sm">' + I('verified', 'text-label-lg', 1) + 'Verificada</span></div></div>' +
    '<button type="button" data-go="convite" class="w-full text-left rounded-xl bg-brand-gold-tint border border-brand-gold/30 px-gutter-lg py-gutter-lg flex items-center gap-gutter-md active:scale-[.98] transition-transform duration-tap-feedback cursor-pointer"><span class="' + ICT + 'w-12 h-12 bg-brand-gold text-light-on-background">' + I('group_add', 'text-title-lg', 1) + '</span><span class="flex-1 min-w-0"><strong class="block font-headline text-title-md text-light-on-surface">Convide um amigo</strong><span class="block ' + SMALL + '">Ganhe 0,40% de cada transação de quem você indicar</span></span><span class="' + BADGE_GOLD + ' bg-brand-navy text-brand-gold-soft">Novo</span>' + I('chevron_right', 'text-title-lg text-light-on-surface-variant') + '</button>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><h2 class="' + H2 + '">Seus dados</h2>' + row('mail', 'E-mail', '<span class="' + SMALL + ' truncate max-w-[55%]">' + esc(S.user.email) + '</span>') + row('badge', 'CPF', '<span class="' + SMALL + '">' + esc(k.cpf || '—') + '</span>') + row('mobile', 'Celular', '<span class="' + SMALL + '">' + esc(k.phone || '—') + '</span>') + '</section>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><h2 class="' + H2 + '">Chaves PIX para saque</h2>' + S.keys.map((x) => row('key', x.t, '<span class="' + SMALL + '">' + esc(x.v) + '</span>')).join('') + '</section>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><h2 class="' + H2 + '">Segurança</h2>' + row('fingerprint', 'Login por biometria (passkey)', '<span class="' + BADGE_GOLD + '">Em breve</span>') + row('chat', 'Soberano no WhatsApp', '<span class="' + BADGE_GOLD + '">Em breve</span>') + row('credit_card', 'Cartão virtual', '<span class="' + (S.card.locked ? BADGE_ERR : BADGE_OK) + '">' + (S.card.locked ? 'Bloqueado' : 'Ativo') + '</span>') + '</section>' +
    btnRow('<button class="' + B_TON + '" data-act="reset">' + I('restart_alt', 'text-title-md') + 'Restaurar</button>', '<button class="' + B_OUT + '" data-act="logout">' + I('logout', 'text-title-md') + 'Sair</button>') +
    '<p class="' + SMALL + ' text-center">Ambiente de demonstração. Nenhum dinheiro real é movimentado.</p>'
  );
};


/* ---------- Convide um amigo (programa de indicação) ---------- */
const REF_PCT = 0.004; // 0,40% de cada transação do indicado
const REF_POOL = [['Marina Lopes', 'marina.lopes'], ['Thiago Ramos', 'thiago.ramos'], ['Ana Clara Dias', 'anaclara.dias'], ['Gustavo Nery', 'gustavo.nery'], ['Paula Rezende', 'paula.rezende'], ['Diego Martins', 'diego.martins']];
function refState() {
  if (!S.refs) {
    S.refs = { paid: 0, list: [
      { id: uid(), name: 'Lucas Prado', u: 'lucas.prado', st: 'active', at: daysAgo(19, 10, 12), vol: 1284000, via: 'WhatsApp' },
      { id: uid(), name: 'Beatriz Almeida', u: 'bia.almeida', st: 'active', at: daysAgo(12, 18, 3), vol: 642500, via: 'Instagram' },
      { id: uid(), name: 'Caio Mendes', u: 'caio.mendes', st: 'active', at: daysAgo(6, 9, 41), vol: 218000, via: 'Link copiado' },
      { id: uid(), name: 'Rafaela Souza', u: 'rafa.souza', st: 'review', at: daysAgo(2, 20, 15), vol: 0, via: 'WhatsApp' },
      { id: uid(), name: '', u: '', st: 'sent', at: daysAgo(1, 11, 30), vol: 0, via: 'Telegram' }
    ] };
    save();
  }
  return S.refs;
}
const refEarned = (R) => R.list.reduce((a, x) => a + Math.round(x.vol * REF_PCT), 0);
const refAvail = (R) => Math.max(0, refEarned(R) - (R.paid || 0));
const refLink = () => (/^https?:/.test(location.protocol) ? location.origin : 'https://soberano-app-five.vercel.app') + '/?ref=' + encodeURIComponent(S.user.handle);
const refText = () => 'Abri minha conta no Soberano: PIX, cofre que rende todo dia útil e cartão virtual, sem precisar de um banco. Crie a sua pelo meu link:';
const refMsg = () => refText() + ' ' + refLink();
function refShareUrl(k) {
  const L = encodeURIComponent(refLink()), M = encodeURIComponent(refMsg()), T = encodeURIComponent(refText());
  return {
    wa: 'https://wa.me/?text=' + M,
    tg: 'https://t.me/share/url?url=' + L + '&text=' + T,
    x: 'https://twitter.com/intent/tweet?text=' + M,
    fb: 'https://www.facebook.com/sharer/sharer.php?u=' + L,
    li: 'https://www.linkedin.com/sharing/share-offsite/?url=' + L,
    mail: 'mailto:?subject=' + encodeURIComponent('Convite para o Soberano') + '&body=' + M
  }[k] || '';
}
const REF_CH = [
  ['wa', 'WhatsApp', I('chat', 'text-title-lg', 1), 'background:#25D366;color:#fff'],
  ['ig', 'Instagram', I('photo_camera', 'text-title-lg', 1), 'background:linear-gradient(45deg,#F58529,#DD2A7B 55%,#8134AF);color:#fff'],
  ['x', 'X', '<span class="font-headline text-title-lg leading-none">𝕏</span>', 'background:#111;color:#fff'],
  ['fb', 'Facebook', '<span class="font-headline text-headline-md leading-none">f</span>', 'background:#1877F2;color:#fff'],
  ['tg', 'Telegram', I('send', 'text-title-lg', 1), 'background:#229ED9;color:#fff'],
  ['li', 'LinkedIn', '<span class="font-headline text-title-lg leading-none">in</span>', 'background:#0A66C2;color:#fff'],
  ['mail', 'E-mail', I('mail', 'text-title-lg', 1), 'background:#17224F;color:#fff'],
  ['more', 'Mais', I('ios_share', 'text-title-lg'), 'background:#EFE6D6;color:#17224F']
];
const REF_ST = { active: ['Conta ativa', BADGE_OK], review: ['Em análise', BADGE_GOLD], sent: ['Convite enviado', 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-sm bg-light-surface-container text-light-on-surface-variant whitespace-nowrap'] };
routes.convite = () => {
  const R = refState(), earned = refEarned(R), av = refAvail(R);
  const active = R.list.filter((x) => x.st === 'active');
  const vol = active.reduce((a, x) => a + x.vol, 0);
  const f = tmp.rf || 'all';
  const items = R.list.slice().sort((a, z) => z.at.localeCompare(a.at)).filter((x) => f === 'all' || x.st === f);
  const when = (s) => dayLabel(s) + ' · ' + hm(s);
  const hist = items.map((x) => {
    const st = REF_ST[x.st];
    const av0 = x.st === 'sent'
      ? '<span class="' + ICT + 'bg-light-surface-container text-light-on-surface-variant">' + I('outgoing_mail') + '</span>'
      : '<span class="' + ICT + 'bg-brand-gold-tint text-light-on-surface font-label text-label-md">' + esc(initials(x.name)) + '</span>';
    const title = x.st === 'sent' ? 'Convite pelo ' + esc(x.via) : esc(x.name);
    const sub = (x.st === 'sent' ? '' : '@' + esc(x.u) + ' · ') + when(x.at) + (x.st === 'sent' ? '' : ' · via ' + esc(x.via));
    const right = x.st === 'active'
      ? '<strong class="block font-headline text-title-md text-light-tertiary ' + NUM + '">+ ' + brl(Math.round(x.vol * REF_PCT)) + '</strong><span class="' + SMALL + ' ' + NUM + '">de ' + brl(x.vol) + '</span>'
      : '<span class="' + SMALL + '">' + (x.st === 'review' ? 'Aguardando verificação' : 'Aguardando cadastro') + '</span>';
    return '<div class="flex items-center gap-gutter-md py-gutter-md border-b border-light-outline-variant last:border-b-0">' + av0 +
      '<span class="flex-1 min-w-0"><strong class="block font-label text-label-lg truncate">' + title + '</strong><span class="block ' + SMALL + ' truncate">' + sub + '</span><span class="' + st[1] + ' mt-gutter-xs">' + st[0] + '</span></span>' +
      '<span class="text-right flex-none">' + right + '</span></div>';
  }).join('');
  const stat = (l, v, cls) => '<div class="rounded-lg bg-light-surface-container-low px-gutter-md py-gutter-md"><span class="block ' + SMALL + '">' + l + '</span><strong class="block font-headline text-title-lg ' + NUM + ' ' + (cls || '') + '">' + v + '</strong></div>';
  const shareBtns = REF_CH.map(([k, l, ic, st]) => {
    const href = refShareUrl(k);
    const inner = '<span class="w-12 h-12 rounded-full flex items-center justify-center shadow-sm" style="' + st + '">' + ic + '</span><span class="font-label text-label-sm text-light-on-surface">' + l + '</span>';
    const cls = 'flex flex-col items-center gap-gutter-xs py-gutter-xs active:scale-95 transition-transform duration-tap-feedback cursor-pointer';
    return href
      ? '<a href="' + href + '" target="_blank" rel="noopener" data-refshare="' + k + '" class="' + cls + '" aria-label="Compartilhar no ' + l + '">' + inner + '</a>'
      : '<button type="button" data-refshare="' + k + '" class="' + cls + '" aria-label="' + (k === 'ig' ? 'Copiar convite para o Instagram' : 'Mais opções de compartilhamento') + '">' + inner + '</button>';
  }).join('');
  return top('Convide um amigo', null, 'Programa de indicação Soberano') + body(
    '<section class="relative overflow-hidden rounded-xl bg-brand-navy text-light-on-primary px-gutter-xl pt-gutter-xl pb-gutter-xl">' +
      '<span class="pointer-events-none absolute -right-20 -top-20 w-56 h-56 rounded-full border border-brand-gold-soft/25"></span><span class="pointer-events-none absolute -right-8 -top-8 w-32 h-32 rounded-full border border-brand-gold-soft/20"></span>' +
      '<img src="' + IMG.acenando + '" alt="" class="absolute right-1 bottom-0 h-[150px] w-auto drop-shadow-2xl anim-float">' +
      '<div class="relative pr-[38%]"><span class="font-label text-label-sm uppercase tracking-[0.18em] text-brand-gold-soft">Indique e ganhe</span>' +
      '<h2 class="font-headline text-headline-md mt-gutter-sm leading-tight">Ganhe <span class="text-brand-gold-soft">0,40%</span> de toda transação dos seus amigos</h2>' +
      '<p class="font-body text-body-md text-light-on-primary/80 mt-gutter-sm">Cada pessoa que abrir a conta pelo seu link gera para você 0,40% do valor de cada transação que ela fizer no Soberano.</p></div></section>' +
    '<section class="' + CARD + ' p-gutter-lg flex flex-col gap-gutter-md" aria-label="Seu link de convite"><div><h2 class="' + H2 + '">Seu link de convite</h2><p class="' + SMALL + '">Compartilhe com amigos, clientes e nas suas redes.</p></div>' +
      '<div class="flex items-center gap-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-low pl-gutter-lg pr-gutter-xs py-gutter-xs"><span class="text-light-on-surface-variant">' + I('link', 'text-title-md') + '</span>' +
      '<input id="reflink" readonly value="' + esc(refLink()) + '" aria-label="Seu link de convite" class="flex-1 min-w-0 border-0 bg-transparent px-0 py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:ring-0 truncate" onclick="this.select()">' +
      '<button type="button" data-act="refcopy" class="' + BTN + 'bg-light-primary text-light-on-primary !min-h-[40px] !px-gutter-lg">' + I('content_copy', 'text-title-md') + 'Copiar</button></div>' +
      '<div class="flex items-center justify-between gap-gutter-sm"><span class="' + SMALL + '">Seu código: <strong class="font-mono text-mono-sm text-light-on-surface">' + esc(S.user.handle.toUpperCase()) + '</strong></span><button type="button" class="font-label text-label-md text-light-primary py-gutter-xs cursor-pointer" data-copy="' + esc(refMsg()) + '">Copiar mensagem</button></div>' +
      '<div><p class="' + LBL + ' mb-gutter-sm">Compartilhar nas redes</p><div class="grid grid-cols-4 gap-y-gutter-md">' + shareBtns + '</div></div></section>' +
    '<section class="grid grid-cols-3 gap-gutter-sm" aria-label="Resumo das indicações">' + stat('Convites', R.list.length) + stat('Contas ativas', active.length) + stat('Você ganhou', brl(earned), 'text-light-tertiary') + '</section>' +
    '<section class="' + CARD + ' p-gutter-lg flex items-center gap-gutter-md"><span class="' + ICT + 'bg-light-tertiary-container text-light-on-tertiary-container">' + I('savings', 'text-title-lg', 1) + '</span><span class="flex-1 min-w-0"><span class="block ' + SMALL + '">Disponível para resgatar</span><strong class="block font-headline text-title-lg ' + NUM + '">' + brl(av) + '</strong><span class="block ' + SMALL + '">Seus indicados já movimentaram ' + brl(vol) + '</span></span><button type="button" data-act="refpay" class="' + B_PRI + ' !px-gutter-lg"' + (av ? '' : ' disabled') + '>Resgatar</button></section>' +
    '<section class="' + CARD + ' p-gutter-lg"><h2 class="' + H2 + ' mb-gutter-sm">Como funciona</h2>' +
      [['share', 'Compartilhe seu link', 'Envie pelo WhatsApp, Instagram ou qualquer rede.'], ['person_add', 'Seu amigo abre a conta', 'O cadastro é feito pelo seu link e passa pela verificação.'], ['payments', 'Você ganha 0,40%', 'De cada transação que ele fizer: PIX, QR Code, cartão, boletos e invoices.']].map(([ic, a, b], i) =>
        '<div class="flex items-start gap-gutter-md py-gutter-sm"><span class="' + ICT + 'bg-brand-gold-tint text-light-on-surface relative">' + I(ic, 'text-title-md') + '<span class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-navy text-light-on-primary font-label text-[11px] flex items-center justify-center">' + (i + 1) + '</span></span><span><strong class="block font-label text-label-lg">' + a + '</strong><span class="' + SMALL + '">' + b + '</span></span></div>').join('') + '</section>' +
    '<section class="' + CARD + ' px-gutter-lg pt-gutter-lg"><div class="flex items-center justify-between gap-gutter-sm mb-gutter-md"><h2 class="' + H2 + '">Histórico de convites</h2><button type="button" data-act="refsim" class="font-label text-label-md text-light-primary py-gutter-xs cursor-pointer">Simular indicação</button></div>' +
      '<div class="flex gap-gutter-xs overflow-x-auto pb-gutter-xs -mx-gutter-xs px-gutter-xs">' + [['all', 'Todos'], ['active', 'Ativos'], ['review', 'Em análise'], ['sent', 'Enviados']].map(([k, l]) => '<button type="button" class="' + CHIP + '" data-rf="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>' +
      (hist || '<p class="' + MUT + ' py-gutter-lg">Nada por aqui ainda.</p>') + '</section>' +
    '<p class="' + SMALL + ' text-center">O ganho de 0,40% é calculado sobre o valor de cada transação feita pelas contas indicadas por você. Ambiente de demonstração: nenhum dinheiro real é movimentado.</p>'
  );
};

/* ---------- Comprovante ---------- */
function openTx(id) {
  const t = S.txs.find((x) => x.id === id); if (!t) return;
  const bg = document.createElement('div'); bg.className = 'modal-bg fixed inset-0 z-40 bg-brand-navy/50 flex items-end justify-center';
  bg.innerHTML = '<div class="modal sheet w-full max-w-md bg-light-surface text-light-on-surface rounded-t-xl px-page-margin pt-section pb-[calc(24px+env(safe-area-inset-bottom))] flex flex-col gap-gutter-lg shadow-lg max-h-[88vh] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Comprovante"><div class="flex items-center justify-between"><h2 class="font-headline text-headline-md">Comprovante</h2><button data-close aria-label="Fechar" class="' + ICB + 'bg-light-surface-container">' + I('close') + '</button></div>' +
    '<div class="text-center"><span class="' + BADGE_OK + '">' + I('check_circle', 'text-label-lg', 1) + 'Concluído</span><p class="font-headline text-headline-lg mt-gutter-sm ' + NUM + (t.dir === 'in' ? ' text-light-tertiary' : '') + '">' + (t.dir === 'in' ? '+ ' : '− ') + brl(t.amount) + '</p></div><div class="' + CARD + ' px-gutter-lg shadow-none">' +
    [['Descrição', esc(t.label)], ['Data', new Date(t.at).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })], ['Categoria', esc(t.cat || '—')], ['Forma', { ref: 'Programa de indicação', payroll: 'Folha de pagamento (PIX)', pix: 'PIX', send: '@usuário', qr: 'QR Code', boleto: 'Boleto', card: 'Cartão de crédito virtual', fatura: 'Pagamento de fatura', goal: 'Meta', charge: 'Cobrança QR', withdraw: 'Saque PIX', vault: 'Cofre' }[t.kind] || '—'], ['Mensagem', esc(t.note || '—')], ['Código', '<span class="font-mono text-mono-sm">' + t.id.toUpperCase() + '</span>']].map(([a, b]) => kv(a, b)).join('') +
    '</div><button class="' + B_TON + ' w-full" data-copy="Comprovante Soberano ' + t.id.toUpperCase() + ' · ' + esc(t.label) + ' · ' + brl(t.amount) + '">' + I('content_copy', 'text-title-md') + 'Copiar comprovante</button></div>';
  document.body.appendChild(bg); bg.querySelector('[data-close]').focus();
  const close = () => { bg.remove(); document.removeEventListener('keydown', esck); };
  const esck = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esck);
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); else if (e.target.closest('[data-copy]')) copy(e.target.closest('[data-copy]').dataset.copy); });
}
