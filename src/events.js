/* ---------- Eventos ---------- */
const val = (id) => ($('#' + id) ? $('#' + id).value.trim() : '');
const err = (id, m) => { const e = $('#' + id); if (e) e.textContent = m; };
function login(email, handle, name) {
  const k = (S && S.kycData) || {};
  S = seed({ email, handle });
  S.kycData = Object.assign({ name: name || handle, cpf: '412.890.318-04', phone: '(11) 98432-1904', birth: '1996-05-14' }, k);
  save();
}

document.addEventListener('click', (e) => {
  const bk = e.target.closest('[data-back]'); if (bk) { e.preventDefault(); goBack(); return; }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); tmp = {}; go(g.dataset.go); return; }
  const navLink = e.target.closest('a[href^="#"]');
  if (navLink) {
    e.preventDefault();
    const target = navLink.getAttribute('href').slice(1);
    tmp = {};
    go(target);
    return;
  }
  const cp = e.target.closest('[data-copy]'); if (cp && !cp.closest('.modal')) { copy(cp.dataset.copy); return; }
  const tx = e.target.closest('[data-tx]'); if (tx) { openTx(tx.dataset.tx); return; }
  const f = e.target.closest('[data-f]'); if (f) { tmp.f = f.dataset.f; render(); return; }
  const ct = e.target.closest('[data-ct]'); if (ct) { tmp.ct = ct.dataset.ct; render(); return; }
  if (tmp.bell && !e.target.closest('.notif') && !e.target.closest('[data-act=bell]')) { tmp.bell = false; render(); }
  const vm = e.target.closest('[data-vm]'); if (vm) { tmp.vm = vm.dataset.vm; render(); return; }
  const dt = e.target.closest('[data-doctype]'); if (dt) { S.kycData = Object.assign(S.kycData || {}, { docType: dt.dataset.doctype }); save(); render(); return; }
  const fill = e.target.closest('[data-fill]');
  if (fill) {
    const inp = $('#' + fill.dataset.fill);
    if (inp) {
      inp.value = fmtCents(Number(fill.dataset.v));
      if (fill.dataset.fill === 'va') {
        tmp.vaCents = Number(fill.dataset.v);
        const sim = $('#vsim');
        if (sim) sim.innerHTML = '<div><p class="' + SMALL + '">Rendimento em 12 meses</p><p class="font-headline text-title-lg text-light-tertiary ' + NUM + '">+ ' + brl(Math.round(tmp.vaCents * RATE / 100)) + '</p></div><div><p class="' + SMALL + '">+ Limite no cartão (70%)</p><p class="font-headline text-title-lg text-light-on-surface ' + NUM + '">+ ' + brl(Math.round(tmp.vaCents * LTV)) + '</p></div>';
      }
    }
    return;
  }
  const to = e.target.closest('[data-to]'); if (to) { tmp.snd = { to: to.dataset.to, source: 'conta' }; render(); const fEl = $('#sa'); if (fEl) fEl.focus(); return; }
  const ssrc = e.target.closest('[data-sendsrc]'); if (ssrc) { if (tmp.snd) tmp.snd.source = ssrc.dataset.sendsrc; err('serr2', ''); return; }
  const src = e.target.closest('[data-src]'); if (src) { tmp.pay.credit = src.dataset.src === 'credito'; err('perr', ''); return; }
  const cl = e.target.closest('[data-calc]'); if (cl) { tmp.calc = Number(cl.dataset.calc); render(); return; }
  const ga = e.target.closest('[data-gadd]'); if (ga) { const gl = S.goals.find((x) => x.id === ga.dataset.gadd); if (balance() < 10000) { toast('Saldo insuficiente'); return; } gl.saved += 10000; addTx({ dir: 'out', kind: 'goal', label: 'Guardado em ' + gl.name, amount: 10000, cat: 'Metas' }); toast('R$ 100 guardados em ' + gl.name); render(); return; }
  const go2 = e.target.closest('[data-gout]'); if (go2) { const gl = S.goals.find((x) => x.id === go2.dataset.gout); if (!gl.saved) { toast('Essa meta está vazia'); return; } addTx({ dir: 'in', kind: 'goal', label: 'Resgate de ' + gl.name, amount: gl.saved, cat: 'Metas' }); gl.saved = 0; save(); toast('Valor resgatado para o saldo'); render(); return; }
  const cpay = e.target.closest('[data-chgpay]'); if (cpay) { const c = S.charges.find((x) => x.id === cpay.dataset.chgpay); c.paid = true; addTx({ dir: 'in', kind: 'charge', label: 'Cobrança recebida' + (c.desc ? ' · ' + c.desc : ''), amount: c.amount, cat: 'Entradas' }); toast('Pagamento recebido'); render(); return; }
  const bpay = e.target.closest('[data-bolpay]'); if (bpay) { const c = S.boletos.find((x) => x.id === bpay.dataset.bolpay); if (!c || c.paid) return; c.paid = true; addTx({ dir: 'in', kind: 'boleto', label: (c.number ? 'Invoice ' + c.number + ' pago por ' : 'Boleto pago por ') + (c.client || c.payer), amount: c.amount, cat: 'Entradas' }); toast('Pagamento recebido'); render(); return; }
  const iop = e.target.closest('[data-invopen]'); if (iop) { tmp.inv = S.boletos.find((x) => x.id === iop.dataset.invopen) || null; render(); return; }
  const ei = e.target.closest('[data-empinc]'); if (ei) { const em = (S.employees || []).find((x) => x.id === ei.dataset.empinc); if (em) { em.active = ei.checked; save(); render(); } return; }
  const ee = e.target.closest('[data-empedit]'); if (ee) { tmp.fo = 'edit'; tmp.emp = ee.dataset.empedit; render(); return; }
  const rfb = e.target.closest('[data-rf]'); if (rfb) { tmp.rf = rfb.dataset.rf; render(); return; }
  const rsh = e.target.closest('[data-refshare]');
  if (rsh) {
    const k = rsh.dataset.refshare, names = { wa: 'WhatsApp', ig: 'Instagram', x: 'X', fb: 'Facebook', tg: 'Telegram', li: 'LinkedIn', mail: 'E-mail', more: 'compartilhamento' };
    const log = () => { const R = refState(); R.list.push({ id: uid(), name: '', u: '', st: 'sent', at: iso(today()), vol: 0, via: names[k] }); save(); };
    if (k === 'ig') { e.preventDefault(); copy(refMsg()); log(); toast('Convite copiado. Cole nos stories, no direct ou na bio do Instagram.'); setTimeout(render, 1200); return; }
    if (k === 'more') {
      e.preventDefault();
      if (navigator.share) navigator.share({ title: 'Convite Soberano', text: refText(), url: refLink() }).then(() => { log(); render(); }).catch(() => {});
      else { copy(refMsg()); log(); setTimeout(render, 1200); }
      return;
    }
    log(); setTimeout(render, 400); return; // o link abre a rede social em outra aba
  }
  const ak = e.target.closest('[data-ask]'); if (ak) { ask(ak.dataset.ask); return; }
  const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act;

  if (act === 'refcopy') { copy(refLink()); return; }
  if (act === 'refpay') { const R = refState(), v = refAvail(R); if (!v) return; R.paid = (R.paid || 0) + v; addTx({ dir: 'in', kind: 'ref', label: 'Ganhos de indicação (0,40%)', amount: v, cat: 'Entradas' }); toast(brl(v) + ' resgatados para o seu saldo'); render(); return; }
  if (act === 'refsim') {
    const R = refState(); const used = new Set(R.list.map((x) => x.u));
    const nx = REF_POOL.find(([, u]) => !used.has(u)) || REF_POOL[Math.floor(Math.random() * REF_POOL.length)];
    const vol = (8 + Math.floor(Math.random() * 40)) * 10000 + Math.floor(Math.random() * 100) * 50;
    R.list.push({ id: uid(), name: nx[0], u: nx[1] + (used.has(nx[1]) ? Math.floor(Math.random() * 90 + 10) : ''), st: 'active', at: iso(today()), vol, via: 'Link copiado' }); save();
    tmp.rf = 'all'; toast(nx[0].split(' ')[0] + ' abriu a conta pelo seu link · + ' + brl(Math.round(vol * REF_PCT))); render(); return;
  }
  if (act === 'pwvis') { tmp.le = val('le'); tmp.lp = $('#lp') ? $('#lp').value : ''; tmp.showPw = !tmp.showPw; render(); return; }
  if (act === 'forgot') { toast('No protótipo, use qualquer senha com 6+ caracteres ou entre pela conta demo.'); return; }
  if (act === 'iprint') { printInvoice(); return; }
  if (act === 'ishare') {
    const v = tmp.inv; if (!v) return;
    const txt = 'Invoice ' + (v.number || '') + ' · ' + brl(v.amount) + ' · vence ' + dBR(v.due) + (v.pix ? '\n\nPIX copia e cola:\n' + v.pix : '') + (v.line ? '\n\nBoleto:\n' + v.line : '');
    if (navigator.share) navigator.share({ title: 'Invoice ' + (v.number || ''), text: txt }).catch(() => {}); else { copy(txt); }
    return;
  }
  if (act === 'ilogodel') { saveInvDraft(); if (S.brand) S.brand.logo = ''; save(); render(); return; }
  if (act === 'fnew') { tmp.fo = 'edit'; tmp.emp = null; render(); return; }
  if (act === 'fcancel') { tmp.fo = 'list'; tmp.emp = null; tmp.fdone = null; render(); return; }
  if (act === 'fpay1') { if ((S.employees || []).some((x) => x.active)) { tmp.fo = 'confirm'; render(); } return; }
  if (act === 'fdel') { const i = (S.employees || []).findIndex((x) => x.id === tmp.emp); if (i >= 0) { const n = S.employees[i].name; S.employees.splice(i, 1); save(); toast(n + ' saiu da folha'); } tmp.fo = 'list'; tmp.emp = null; render(); return; }
  if (act === 'fpay2') {
    const list = (S.employees || []).filter((x) => x.active);
    const total = list.reduce((sum, x) => sum + x.salary, 0);
    if (!list.length || total > balance()) { render(); return; }
    const at = iso(today());
    const p = { id: uid(), at, total, items: list.map((x) => ({ name: x.name, pix: x.pix, amount: x.salary })) };
    for (const x of list) addTx({ dir: 'out', kind: 'payroll', label: 'Salário · ' + x.name, amount: x.salary, cat: 'Folha de pagamento', note: 'PIX ' + x.pix, at });
    S.payrolls = (S.payrolls || []).concat(p).slice(-24); save();
    tmp.fo = 'done'; tmp.fdone = p; render(); return;
  }
  if (act === 'demopj') {
    S = seed({ email: 'financeiro@ateliesoberano.com.br', handle: 'atelie.soberano' });
    S.kycData = { type: 'pj', name: 'Fernanda Silva Oliveira', cpf: '412.890.318-04', phone: '(11) 98432-1904', birth: '1996-05-14', company: 'Ateliê Soberano Comércio Ltda', cnpj: '11.222.333/0001-81', fantasy: 'Ateliê Soberano' };
    S.company = companyFrom(S.kycData);
    S.employees = [
      { id: uid(), name: 'Marcos Vinícius Rocha', cpf: '529.982.247-25', role: 'Vendedor', pix: 'marcos.rocha@email.com', salary: 280000, active: true },
      { id: uid(), name: 'Juliana Freitas', cpf: '153.509.460-56', role: 'Designer', pix: '(11) 97765-4321', salary: 420000, active: true },
      { id: uid(), name: 'Pedro Henrique Lima', cpf: '071.416.380-31', role: 'Auxiliar administrativo', pix: 'pedro.lima@email.com', salary: 210000, active: true }
    ];
    S.txs.push({ id: uid(), dir: 'in', kind: 'pix', label: 'Recebimento de clientes', amount: 1500000, at: daysAgo(2, 10, 5), cat: 'Entradas' });
    save(); navStack = []; tmp = {}; go('conta'); return;
  }
  if (act === 'demo') { S = seed({ email: 'fernanda@email.com', handle: 'fernanda.silva' }); S.kycData = { name: 'Fernanda Silva Oliveira', cpf: '412.890.318-04', phone: '(11) 98432-1904', birth: '1996-05-14' }; save(); navStack = []; tmp = {}; go('conta'); return; }
  if (act === 'go-cofre-move') { tmp = { ct: 'move', vm: 'in' }; go('cofre'); return; }
  if (act === 'go-cofre-calc') { tmp = { ct: 'calc' }; go('cofre'); return; }
  if (act === 'togglegoal') { tmp.gopen = !tmp.gopen; render(); return; }
  if (act === 'hide') { S.hide = !S.hide; save(); render(); return; }
  if (act === 'bell') { tmp.bell = !tmp.bell; if (tmp.bell) { const n = notifs(); if (n.length) S.notifSeen = n[0].at; save(); } render(); return; }
  if (act === 'k0') { if (!$('#kt').checked) { err('kerr', 'Você precisa aceitar os termos para continuar.'); return; } S.kycData = Object.assign(S.kycData || {}, { terms: true }); save(); tmp.k = 1; render(); return; }
  if (act === 'kdemofile') { const fld = a.dataset.field; S.kycData = Object.assign(S.kycData || {}, { [fld]: fld === 'docName' ? 'documento-frente-verso.jpg' : 'selfie-verificacao.jpg' }); save(); render(); return; }
  if (act === 'knext') { tmp.k = (tmp.k || 0) + 1; render(); if (tmp.k === 4) setTimeout(() => { tmp.approved = true; if (current() === 'cadastro' || current() === 'verificacao') render(); }, 1800); return; }
  if (act === 'ktype') {
    // guarda o que já foi digitado antes de redesenhar
    S = S || { logged: false, user: null };
    S.kycData = Object.assign(S.kycData || {}, { name: val('kn'), cpf: val('kc'), birth: val('kb') || (S.kycData || {}).birth, phone: val('kp'), company: val('kr'), cnpj: val('kj'), fantasy: val('kf') });
    S.user = Object.assign(S.user || {}, { email: val('se'), handle: val('su') });
    tmp.sp = $('#sp') ? $('#sp').value : tmp.sp; tmp.ktype = a.dataset.v; render(); return;
  }
  if (act === 'kdone') { const kd = S.kycData; S = seed(S.user || { email: 'voce@email.com', handle: 'voce' }); S.kycData = kd; if (kd && kd.type === 'pj') S.company = companyFrom(kd); save(); navStack = []; tmp = {}; go('conta'); return; }
  if (act === 'depok') { addTx({ dir: 'in', kind: 'pix', label: 'Depósito por PIX', amount: tmp.dep.amount, cat: 'Entradas' }); tmp.dep.done = true; render(); return; }
  if (act === 'sndedit') { tmp.snd.confirm = false; render(); const fEl = $('#sa'); if (fEl) fEl.value = fmtCents(tmp.snd.amount); return; }
  if (act === 'sndok') {
    const st = tmp.snd;
    if (st.source === 'cofre') {
      if (st.amount > vaultFree()) { toast('Saldo livre no cofre insuficiente'); return; }
      S.vault.amount -= st.amount;
      S.vault.deposited = Math.max(0, S.vault.deposited - st.amount);
      addTx({ dir: 'out', kind: 'send', label: 'Para @' + st.to + ' (Cofre)', amount: st.amount, cat: 'Pessoas', note: st.note });
    } else {
      if (st.amount > balance()) { toast('Saldo insuficiente'); return; }
      addTx({ dir: 'out', kind: 'send', label: 'Para @' + st.to, amount: st.amount, cat: 'Pessoas', note: st.note });
    }
    st.done = true; render(); return;
  }
  if (act === 'payread') { tmp.cam = false; tmp.pay = { read: true, to: 'Padaria do Bairro', key: 'Chave CNPJ 12.345.678/0001-90', amount: 1800, credit: false }; render(); return; }
  if (act === 'camon') { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Câmera indisponível neste navegador. Envie uma foto.'); return; } tmp.cam = true; render(); return; }
  if (act === 'flash') { tmp.flash = !tmp.flash; render(); return; }
  if (act === 'payreset') { tmp.pay = null; render(); return; }
  if (act === 'payshare') { const p = tmp.pay; copy('Comprovante Soberano\n' + brl(p.amount) + ' para ' + p.to + '\n' + (p.credit ? 'Cartão virtual' : 'Saldo em conta') + '\nID ' + p.id); return; }
  if (act === 'payok') {
    const p = tmp.pay;
    if (!p.amount) { const v = parseMoney(val('qa')); if (v < 1) { err('perr', 'Digite o valor do pagamento.'); return; } p.amount = v; }
    if (p.credit) {
      if (S.card.locked) { err('perr', 'Seu cartão está bloqueado. Desbloqueie na tela do cartão.'); return; }
      if (p.amount > avail()) { err('perr', 'Limite insuficiente. Guarde mais no cofre para aumentar o limite.'); return; }
      S.card.used += p.amount; addTx({ dir: 'out', kind: 'card', label: p.to, amount: p.amount, cat: 'Alimentação', viaCredit: true });
    } else {
      if (p.amount > balance()) { err('perr', 'Saldo insuficiente. Que tal usar o cartão de crédito?'); return; }
      addTx({ dir: 'out', kind: 'qr', label: p.to, amount: p.amount, cat: 'Alimentação' });
    }
    p.done = true; p.at = new Date().toISOString(); p.id = 'E' + Date.now().toString(36).toUpperCase() + uid().slice(0, 6).toUpperCase(); render(); return;
  }
  if (act === 'wdok') { addTx({ dir: 'out', kind: 'withdraw', label: 'Saque para ' + tmp.wd.key, amount: tmp.wd.amount, cat: 'Saques' }); tmp.wd.done = true; render(); return; }
  if (act === 'wdre') { tmp.wd.until = Date.now() + 300000; render(); return; }
  if (act === 'cshow') { S.card.show = !S.card.show; save(); render(); return; }
  if (act === 'ccopy') { copy(S.card.pan.replace(/ /g, '')); return; }
  if (act === 'clock') { S.card.locked = !S.card.locked; save(); toast(S.card.locked ? 'Cartão bloqueado' : 'Cartão desbloqueado'); render(); return; }
  if (act === 'logout') { S.logged = false; save(); navStack = []; tmp = {}; go('inicio'); return; }
  if (act === 'reset') { const u = S.user, k = S.kycData; S = seed(u); S.kycData = k; save(); toast('Dados de exemplo restaurados'); render(); return; }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const k = f.dataset.form;
  if (k === 'login') {
    const id = val('le'), pw = $('#lp') ? $('#lp').value : '';
    if (!id || pw.length < 6) { err('lerr', 'Confira o e-mail/@usuário e a senha (mínimo 6 caracteres).'); return; }
    const isMail = id.includes('@') && id.includes('.') && !id.startsWith('@');
    const handle = id.replace(/^@/, '').split('@')[0].replace(/[^a-z0-9_.]/gi, '').toLowerCase() || 'fernanda.silva';
    const email = isMail ? id : handle + '@soberano.app';
    const niceName = handle.split(/[._]/).map((w) => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ');
    login(email, handle, niceName); navStack = []; tmp = {}; go('conta');
  }
  if (k === 'k1') {
    const em = val('se'), pw = $('#sp') ? $('#sp').value : '', u = val('su').toLowerCase().replace(/^@/, '');
    const cpf = val('kc').replace(/\D/g, ''), ph = val('kp').replace(/\D/g, '');
    if (val('kn').split(/\s+/).length < 2) return err('kerr', 'Digite seu nome completo.');
    if (cpf.length !== 11) return err('kerr', 'O CPF precisa ter 11 números.');
    if (!val('kb')) return err('kerr', 'Informe a data de nascimento.');
    if (ph.length < 10) return err('kerr', 'Confira o número de celular.');
    if (!/^\S+@\S+\.\S+$/.test(em)) return err('kerr', 'Digite um e-mail válido.');
    if (!/^[a-z0-9_.]{3,20}$/.test(u)) return err('kerr', 'O @usuário precisa ter de 3 a 20 caracteres: letras minúsculas, números, ponto ou _.');
    if (contacts.some((c) => c.u === u)) return err('kerr', '@' + u + ' já está em uso. Tente outro.');
    if (pw.length < 8) return err('kerr', 'A senha precisa de pelo menos 8 caracteres.');
    const pj = (tmp.ktype || (S && S.kycData && S.kycData.type) || 'pf') === 'pj';
    if (pj && val('kr').length < 3) return err('kerr', 'Informe a razão social da empresa.');
    if (pj && !cnpjValid(val('kj'))) return err('kerr', 'CNPJ inválido. Confira os 14 números.');
    S = Object.assign(S || {}, { logged: true, kyc: 'pending', user: { email: em, handle: u } });
    S.kycData = Object.assign(S.kycData || {}, { name: val('kn'), cpf: val('kc'), birth: val('kb'), phone: val('kp'), type: pj ? 'pj' : 'pf' },
      pj ? { company: val('kr'), cnpj: fmtCnpj(val('kj')), fantasy: val('kf') } : { company: '', cnpj: '', fantasy: '' });
    save(); tmp.sp = pw; tmp.k = 2; render();
  }
  if (k === 'dep') { const v = parseMoney(val('da')); if (v < 100) return err('derr', 'O depósito mínimo é R$ 1,00.'); tmp.dep = { amount: v, id: uid() }; render(); }
  if (k === 'snd') {
    const v = parseMoney(val('sa'));
    const src = (f.querySelector('[name=send-src]:checked') || {}).value || (tmp.snd && tmp.snd.source) || 'conta';
    if (v < 1) return err('serr2', 'Digite o valor.');
    if (src === 'cofre' && v > vaultFree()) return err('serr2', 'Saldo livre no cofre insuficiente: ' + brl(vaultFree()) + ' disponível.');
    if (src === 'conta' && v > balance()) return err('serr2', 'Saldo insuficiente: ' + brl(balance()) + ' disponível.');
    Object.assign(tmp.snd, { amount: v, source: src, note: val('sn'), confirm: true }); render();
  }
  if (k === 'chg') { const v = parseMoney(val('ca')); if (v < 100) return err('cerr', 'O valor mínimo é R$ 1,00.'); const c = { id: uid(), amount: v, desc: val('cd'), paid: false }; S.charges.push(c); save(); tmp.chg = c; render(); }
  if (k === 'inv') {
    const amt = parseMoney(val('iamt')), st0 = val('istart'), en = val('iend'), due = val('idue'), num = val('inum');
    const key = pixKeyNormalize(val('ikey'));
    const todayIso = iso(today()).slice(0, 10);
    if (val('iname').length < 2) return err('ierr', 'Informe o nome do cliente.');
    if (!/[A-Za-z0-9]/.test(num)) return err('ierr', 'Informe o número do invoice.');
    if (S.boletos.some((x) => x.number && x.number.toLowerCase() === num.toLowerCase())) return err('ierr', 'Já existe um invoice com esse número.');
    if (val('itype').length < 2) return err('ierr', 'Digite o tipo de serviço.');
    if (!st0 || !en) return err('ierr', 'Informe o início e o fim do serviço.');
    if (en < st0) return err('ierr', 'A data final do serviço é antes da data de início.');
    if (amt < 500) return err('ierr', 'O valor mínimo é R$ 5,00.');
    if (amt > 9999999999) return err('ierr', 'Valor acima do máximo de um boleto.');
    if (!due || due < todayIso) return err('ierr', 'O vencimento precisa ser hoje ou depois.');
    if (!key) return err('ierr', 'Chave PIX inválida. Use e-mail, celular com DDD, CPF, CNPJ ou chave aleatória.');
    const iss = issuerOf();
    const codes = boletoCodes({ dueIso: due, amountCents: amt, ref: num });
    const v = {
      id: uid(), number: num, client: val('iname'), clientDoc: val('idoc'), start: st0, end: en, serviceType: val('itype'), desc: val('idesc'),
      amount: amt, due, createdAt: todayIso, issuer: iss, pixKey: key.key, line: codes.linha, barras: codes.barras, paid: false,
      pix: pixBRCode({ key: key.key, name: iss.name, city: (S.company && S.company.city) || 'SAO PAULO', amountCents: amt, txid: num })
    };
    S.brand = Object.assign(S.brand || {}, { pixKey: val('ikey') });
    S.boletos.push(v); save(); tmp.invd = null; tmp.inv = v; render();
  }
  if (k === 'emp') {
    const name = val('en'), cpf = val('ec'), pixRaw = val('ep'), sal = parseMoney(val('es'));
    if (name.split(/\s+/).length < 2) return err('eerr', 'Digite o nome completo do funcionário.');
    if (!cpfValid(cpf)) return err('eerr', 'CPF inválido. Confira os 11 números.');
    if (!pixKeyNormalize(pixRaw)) return err('eerr', 'Chave PIX inválida. Use e-mail, celular com DDD, CPF, CNPJ ou chave aleatória.');
    if (sal < 100) return err('eerr', 'Informe o salário.');
    S.employees = S.employees || [];
    const cur = S.employees.find((x) => x.id === tmp.emp);
    const data = { name, cpf: fmtCpf(cpf), role: val('er'), pix: pixRaw, salary: sal };
    if (cur) Object.assign(cur, data); else S.employees.push(Object.assign({ id: uid(), active: true }, data));
    save(); toast(cur ? 'Dados atualizados' : name.split(' ')[0] + ' entrou na folha'); tmp.fo = 'list'; tmp.emp = null; render();
  }
  if (k === 'bol') {
    const v = parseMoney(val('ba'));
    if (!val('bp')) return err('berr', 'Informe o nome de quem vai pagar.');
    if (val('bd').replace(/\D/g, '').length < 11) return err('berr', 'CPF ou CNPJ incompleto.');
    if (v < 500) return err('berr', 'O valor mínimo do boleto é R$ 5,00.');
    if (!val('bv')) return err('berr', 'Escolha o vencimento.');
    const b = { id: uid(), payer: val('bp'), doc: val('bd'), amount: v, due: val('bv'), desc: val('bx'), line: linhaDig(), paid: false };
    S.boletos.push(b); save(); tmp.bol = b; render();
  }
  if (k === 'wd') {
    const v = parseMoney(val('wa'));
    if (v < 1000) return err('werr', 'O saque mínimo é R$ 10,00.');
    if (v > balance()) return err('werr', 'Saldo insuficiente.');
    const ki = Number((f.querySelector('[name=wk]:checked') || {}).value || 0);
    tmp.wd = { amount: v, net: v - Math.round(v * 0.0134), key: S.keys[ki].t + ' ' + S.keys[ki].v, quote: true, until: Date.now() + 300000 }; render();
  }
  if (k === 'vault') {
    const v = parseMoney(val('va')); if (v < 100) return err('verr', 'Digite um valor.');
    if ((tmp.vm || 'in') === 'in') {
      if (v > balance()) return err('verr', 'Saldo insuficiente.');
      S.vault.amount += v; S.vault.deposited += v;
      addTx({ dir: 'out', kind: 'vault', label: 'Guardado no cofre', amount: v, cat: 'Cofre' });
      toast('Guardado. Seu limite subiu ' + brl(Math.round(v * LTV)));
    } else {
      const free = vaultFree();
      if (v > free) return err('verr', 'Você pode resgatar até ' + brl(free) + '. O resto garante a fatura do cartão.');
      S.vault.amount -= v; S.vault.deposited = Math.max(0, S.vault.deposited - v);
      addTx({ dir: 'in', kind: 'vault', label: 'Resgate do cofre', amount: v, cat: 'Cofre' });
      toast('Resgatado para o saldo');
    }
    render();
  }
  if (k === 'cpay') {
    const v = parseMoney(val('cp'));
    if (v < 1) return err('cperr', 'Digite um valor.');
    if (v > S.card.used) return err('cperr', 'O valor passa da fatura (' + brl(S.card.used) + ').');
    if (v > balance()) return err('cperr', 'Saldo insuficiente.');
    S.card.used -= v; addTx({ dir: 'out', kind: 'fatura', label: 'Pagamento da fatura', amount: v, cat: 'Cartão' }); toast('Fatura paga'); render();
  }
  if (k === 'goal') {
    const v = parseMoney(val('gt'));
    if (!val('gn')) return err('gerr', 'Dê um nome à meta.');
    if (v < 100) return err('gerr', 'Digite quanto quer juntar.');
    S.goals.push({ id: uid(), name: val('gn'), kind: 'invest', target: v, saved: 0 });
    tmp.gopen = false; save(); toast('Meta criada'); render();
  }
  if (k === 'ask') { const q = val('aq'); if (q) ask(q); }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.classList && t.classList.contains('mny')) {
    const c = parseMoney(t.value);
    t.value = c ? fmtCents(c) : '';
    const L = t.value.length; try { t.setSelectionRange(L, L); } catch (x) {}
    if (t.id === 'va') {
      tmp.vaCents = c;
      const sim = $('#vsim');
      if (sim) sim.innerHTML = '<div><p class="' + SMALL + '">Rendimento em 12 meses</p><p class="font-headline text-title-lg text-light-tertiary ' + NUM + '">+ ' + brl(Math.round(c * RATE / 100)) + '</p></div><div><p class="' + SMALL + '">+ Limite no cartão (70%)</p><p class="font-headline text-title-lg text-light-on-surface ' + NUM + '">+ ' + brl(Math.round(c * LTV)) + '</p></div>';
    }
  }
  if (t.id === 'xq') { tmp.q = t.value; const pos = t.selectionStart; render(); const n = $('#xq'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'sq') { tmp.sq = t.value; const pos = t.selectionStart; render(); const n = $('#sq'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'rc') { const v = parseMoney(t.value); tmp.calc = v; $('#rres').innerHTML = calcRes(v); document.querySelectorAll('[data-calc]').forEach((c) => c.setAttribute('aria-pressed', Number(c.dataset.calc) === v)); }
  if (t.dataset.mask === 'cpf') { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
  if (t.dataset.mask === 'cnpj') t.value = fmtCnpj(t.value);
  if (t.dataset.mask === 'tel') { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.length > 2 ? '(' + d.slice(0, 2) + ') ' + (d.length > 7 ? d.slice(2, d.length - 4) + '-' + d.slice(-4) : d.slice(2)) : d; }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'ilogo') {
    const file = e.target.files && e.target.files[0];
    saveInvDraft();
    shrinkImage(file, 320).then((url) => { S.brand = Object.assign(S.brand || {}, { logo: url }); save(); render(); toast('Logo salva'); })
      .catch((er) => { toast(er.message); });
    return;
  }
  if (e.target.id === 'fday' && S.company) { S.company.payDay = Number(e.target.value); save(); toast('Pagamento todo dia ' + S.company.payDay); return; }
  const t = e.target;
  if (t.dataset.kfile && t.files[0]) { S.kycData = Object.assign(S.kycData || {}, { [t.dataset.kfile]: t.files[0].name }); save(); render(); }
  if (t.dataset.pay && t.files[0]) {
    const f = t.files[0], fallback = () => { tmp.pay = { read: true, to: 'Mercado Central', key: 'Chave CNPJ 98.765.432/0001-10', amount: 4590, credit: false }; render(); };
    if (!('BarcodeDetector' in window) || !window.createImageBitmap) { fallback(); return; }
    createImageBitmap(f).then((bm) => new BarcodeDetector({ formats: ['qr_code'] }).detect(bm)).then((c) => {
      if (c.length) { tmp.cam = false; tmp.pay = pixRead(c[0].rawValue); render(); }
      else { toast('Não achamos um QR Code nessa foto. Usamos um exemplo.'); fallback(); }
    }).catch(fallback);
  }
});

setInterval(() => {
  if (current() === 'sacar' && tmp.wd && tmp.wd.quote && !tmp.wd.done) {
    const el = $('#wcd'), left = Math.max(0, Math.ceil((tmp.wd.until - Date.now()) / 1000));
    if (el) el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    if (!left && $('[data-act=wdok]')) render();
  }
}, 1000);

window.addEventListener('hashchange', () => {
  if (navInternal) { navInternal = false; return; }
  tmp = { calc: tmp.calc };
  render();
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tmp.bell) { tmp.bell = false; render(); } });
render();

// Guarda o que já foi digitado no invoice antes de redesenhar a tela.
function saveInvDraft() {
  const ids = ['iname', 'idoc', 'inum', 'istart', 'iend', 'itype', 'idesc', 'idue', 'ikey'];
  const d = {}; for (const id of ids) d[id] = val(id);
  d.iamt = parseMoney(val('iamt'));
  tmp.invd = d;
}

// Baixar PDF: imprime só o invoice (no celular, "Salvar como PDF").
function printInvoice() {
  const doc = $('#invdoc'); if (!doc) return;
  let root = $('#print-root');
  if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
  root.innerHTML = doc.outerHTML.replace('id="invdoc"', 'id="invdoc-print"');
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}
