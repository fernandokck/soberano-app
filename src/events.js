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
  const bpay = e.target.closest('[data-bolpay]'); if (bpay) { const c = S.boletos.find((x) => x.id === bpay.dataset.bolpay); c.paid = true; addTx({ dir: 'in', kind: 'boleto', label: 'Boleto pago por ' + c.payer, amount: c.amount, cat: 'Entradas' }); toast('Boleto compensado'); render(); return; }
  const ak = e.target.closest('[data-ask]'); if (ak) { ask(ak.dataset.ask); return; }
  const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act;

  if (act === 'pwvis') { tmp.le = val('le'); tmp.lp = $('#lp') ? $('#lp').value : ''; tmp.showPw = !tmp.showPw; render(); return; }
  if (act === 'forgot') { toast('No protótipo, use qualquer senha com 6+ caracteres ou entre pela conta demo.'); return; }
  if (act === 'demo') { S = seed({ email: 'fernanda@email.com', handle: 'fernanda.silva' }); S.kycData = { name: 'Fernanda Silva Oliveira', cpf: '412.890.318-04', phone: '(11) 98432-1904', birth: '1996-05-14' }; save(); navStack = []; tmp = {}; go('conta'); return; }
  if (act === 'go-cofre-move') { tmp = { ct: 'move', vm: 'in' }; go('cofre'); return; }
  if (act === 'go-cofre-calc') { tmp = { ct: 'calc' }; go('cofre'); return; }
  if (act === 'togglegoal') { tmp.gopen = !tmp.gopen; render(); return; }
  if (act === 'hide') { S.hide = !S.hide; save(); render(); return; }
  if (act === 'bell') { tmp.bell = !tmp.bell; if (tmp.bell) { const n = notifs(); if (n.length) S.notifSeen = n[0].at; save(); } render(); return; }
  if (act === 'k0') { if (!$('#kt').checked) { err('kerr', 'Você precisa aceitar os termos para continuar.'); return; } S.kycData = Object.assign(S.kycData || {}, { terms: true }); save(); tmp.k = 1; render(); return; }
  if (act === 'kdemofile') { const fld = a.dataset.field; S.kycData = Object.assign(S.kycData || {}, { [fld]: fld === 'docName' ? 'documento-frente-verso.jpg' : 'selfie-verificacao.jpg' }); save(); render(); return; }
  if (act === 'knext') { tmp.k = (tmp.k || 0) + 1; render(); if (tmp.k === 4) setTimeout(() => { tmp.approved = true; if (current() === 'cadastro' || current() === 'verificacao') render(); }, 1800); return; }
  if (act === 'kdone') { const kd = S.kycData, wl = S.wallet; S = seed(S.user || { email: 'voce@email.com', handle: 'voce' }); S.kycData = kd; if (wl) S.wallet = wl; save(); navStack = []; tmp = wl ? {} : { w: { first: true } }; go(wl ? 'conta' : 'carteira'); return; }
  if (act === 'wcreate') {
    const st = tmp.w || (tmp.w = {});
    st.busy = 'create'; st.err = ''; st.msg = ''; render();
    loadWallet().then((W) => W.create('@' + ((S.user && S.user.handle) || 'soberano'))).then((r) => {
      S.wallet = { contractId: r.contractId, credentialId: r.credentialId, at: iso(today()) }; save();
      st.busy = null; st.first = false; st.msg = 'Carteira criada! Só você controla esse dinheiro.'; st.bal = 0;
      render(); walletBalance();
    }).catch((e2) => { st.busy = null; st.err = wErr(e2); render(); });
    return;
  }
  if (act === 'wconvask') { const st = tmp.w || (tmp.w = {}); if (st.busy) return; st.confirm = a.dataset.code; st.camt = null; st.err = ''; st.msg = ''; render(); const i = $('#wca'); if (i) i.focus(); return; }
  if (act === 'wconvno') { const st = tmp.w || (tmp.w = {}); st.confirm = null; st.camt = null; st.err = ''; render(); return; }
  if (act === 'wcamax') { const st = tmp.w || (tmp.w = {}); const as = (st.assets || []).find((x) => x.code === a.dataset.code); if (as) { st.camt = String(as.max).replace('.', ','); st.err = ''; render(); } return; }
  if (act === 'wconv' || act === 'wxlm') {
    const st = tmp.w || (tmp.w = {});
    if (!S.wallet || st.busy) return;
    const code = a.dataset.code;
    let amt = 0;
    if (act === 'wconv') {
      // Confere tudo ANTES de pedir a passkey: nada sai da carteira se o valor não puder ser convertido.
      st.camt = val('wca');
      amt = parseAmt(st.camt);
      const as = (st.assets || []).find((x) => x.code === code) || { amount: 0, max: 0, brl: 0 };
      const q = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 7 });
      st.err = !amt ? 'Digite quanto ' + code + ' você quer converter.'
        : amt > as.amount ? 'Você tem ' + q(as.amount) + ' ' + code + '. Reduza o valor.'
        : amt > as.max ? 'Passa do limite de ' + brl(st.maxCents || 500000) + ' por conversão. Reduza para até ' + q(as.max) + ' ' + code + '.'
        : amt * as.brl < 0.01 ? 'Valor pequeno demais para converter.' : '';
      if (st.err) { render(); return; }
    }
    st.busy = act === 'wconv' ? 'conv-' + code : 'xlm'; st.err = ''; st.msg = ''; render();
    loadWallet().then((W) => (act === 'wconv' ? W.convert(S.wallet.contractId, code, amt) : W.fundTestXlm())).then((r) => {
      st.busy = null; st.confirm = null; st.camt = null; st.last = r.hash;
      st.msg = act === 'wconv'
        ? r.amount.toLocaleString('pt-BR', { maximumFractionDigits: 7 }) + ' ' + r.from + ' viraram ' + brl(r.cents) + ' em BRZ.'
        : 'XLM de teste recebido. Agora é só converter.';
      render(); walletBalance();
    }).catch((e2) => { st.busy = null; st.confirm = null; st.err = wErr(e2); render(); walletBalance(true); });
    return;
  }
  if (act === 'wrefresh') { const st = tmp.w || (tmp.w = {}); st.err = ''; st.msg = ''; render(); walletBalance(); return; }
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
  if (act === 'reset') { const u = S.user, k = S.kycData, wl = S.wallet; S = seed(u); S.kycData = k; if (wl) S.wallet = wl; save(); toast('Dados de exemplo restaurados'); render(); return; }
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
    S = Object.assign(S || {}, { logged: true, kyc: 'pending', user: { email: em, handle: u } });
    S.kycData = Object.assign(S.kycData || {}, { name: val('kn'), cpf: val('kc'), birth: val('kb'), phone: val('kp') });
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
  if (k === 'wdep' || k === 'wsend') {
    const st = tmp.w || (tmp.w = {});
    if (!S.wallet || st.busy) return;
    const send = k === 'wsend';
    const v = parseMoney(val(send ? 'wsa' : 'wda'));
    const to = send ? val('wto').toUpperCase() : '';
    st.err = ''; st.msg = '';
    if (v < 1) { st.err = 'Digite o valor.'; render(); return; }
    if (send && !/^[GC][A-Z2-7]{55}$/.test(to)) { st.err = 'Confira o endereço: ele começa com G ou C e tem 56 caracteres.'; render(); return; }
    if (send && to === S.wallet.contractId) { st.err = 'Esse é o endereço da sua própria carteira.'; render(); return; }
    if (send && st.bal != null && v > st.bal) { st.err = 'Saldo insuficiente: ' + brl(st.bal) + ' na carteira.'; render(); return; }
    st.busy = send ? 'send' : 'dep'; render();
    loadWallet().then((W) => (send ? W.transfer(to, v) : W.testDeposit(S.wallet.contractId, v))).then((r) => {
      st.busy = null; st.last = r.hash;
      st.msg = send ? brl(v) + ' enviados e confirmados na rede.' : brl(v) + ' chegaram na sua carteira.';
      render(); walletBalance();
    }).catch((e2) => { st.busy = null; st.err = wErr(e2); render(); });
  }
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
  if (t.id === 'wca' && tmp.w) {
    const as = (tmp.w.assets || []).find((x) => x.code === t.dataset.code);
    const out = $('#wcrecv'); tmp.w.camt = t.value;
    if (as && out) out.textContent = '≈ ' + brl(Math.floor(parseAmt(t.value) * (as.brl || 0) * 100));
  }
  if (t.id === 'xq') { tmp.q = t.value; const pos = t.selectionStart; render(); const n = $('#xq'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'sq') { tmp.sq = t.value; const pos = t.selectionStart; render(); const n = $('#sq'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'rc') { const v = parseMoney(t.value); tmp.calc = v; $('#rres').innerHTML = calcRes(v); document.querySelectorAll('[data-calc]').forEach((c) => c.setAttribute('aria-pressed', Number(c.dataset.calc) === v)); }
  if (t.dataset.mask === 'cpf') { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); }
  if (t.dataset.mask === 'tel') { const d = t.value.replace(/\D/g, '').slice(0, 11); t.value = d.length > 2 ? '(' + d.slice(0, 2) + ') ' + (d.length > 7 ? d.slice(2, d.length - 4) + '-' + d.slice(-4) : d.slice(2)) : d; }
});

document.addEventListener('change', (e) => {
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

// Reconhece depósitos sozinho: com a tela da carteira aberta, confere os saldos a cada 15 s.
let wTick = 0;
setInterval(() => {
  if (current() !== 'carteira' || !S.wallet || !tmp.w || tmp.w.busy || document.hidden) { wTick = 0; return; }
  if (++wTick >= 15) { wTick = 0; walletBalance(true); }
}, 1000);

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
