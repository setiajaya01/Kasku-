/* =========================================================
   KASKU — Aplikasi pencatatan keuangan toko (PWA)
   Tidak perlu diubah. Pengaturan ada di config.js
   ========================================================= */
(() => {
  'use strict';

  const VERSION = '1.0.0';
  const CONF = window.KASKU_CONFIG || {};
  const API = String(CONF.API_URL || '').trim();
  const DEMO = !API || API.toUpperCase() === 'DEMO';
  const NAMA_USAHA = CONF.NAMA_USAHA || 'Kasku';
  const NS = 'kasku.' + (DEMO ? 'demo' : hashStr(API)) + '.';
  const LS = { session: NS + 'session', data: NS + 'data', queue: NS + 'queue', prefs: NS + 'prefs' };

  /* ---------------- Ikon ---------------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    trendUp: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    trendDown: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 21v-5h-5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.3"/>',
    cloudOff: '<path d="M3 3l18 18"/><path d="M8 8a5 5 0 0 0-1 9.9h10.5M20.7 16A4 4 0 0 0 17 10h-.3a6 6 0 0 0-5.5-4.9"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 9v12"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l5-5-5-5M15 12H3"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    backspace: '<path d="M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12 9 6 6M18 9l-6 6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    trash2: '<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  const icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';

  /* ---------------- Utilitas ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const nf = new Intl.NumberFormat('id-ID');
  const rp = (n) => (n < 0 ? '−' : '') + 'Rp' + nf.format(Math.abs(Math.round(n || 0)));
  const rpSigned = (n, j) => (j === 'in' ? '+' : '−') + 'Rp' + nf.format(Math.abs(Math.round(n || 0)));
  const rpShort = (n) => {
    const a = Math.abs(n), s = n < 0 ? '−' : '';
    const f = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
    if (a >= 1e9) return s + f(a / 1e9) + ' M';
    if (a >= 1e6) return s + f(a / 1e6) + ' jt';
    if (a >= 1e3) return s + Math.round(a / 1e3) + ' rb';
    return s + Math.round(a);
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
  const todayStr = () => ymd(new Date());
  const nowStr = () => { const d = new Date(); return ymd(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const HARI_P = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const fmtTgl = (s) => { if (!s) return 'Tanpa tanggal'; const d = parseYmd(s); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); };
  const fmtTglPanjang = (s) => { const d = parseYmd(s); return HARI_P[d.getDay()] + ', ' + d.getDate() + ' ' + BLN_P[d.getMonth()] + ' ' + d.getFullYear(); };
  const fmtShort = (s) => { const d = parseYmd(s); return d.getDate() + ' ' + BLN[d.getMonth()]; };
  const newId = () => 'T' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 7).toUpperCase();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* penyimpanan penuh */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------------- State ---------------- */
  const S = {
    session: store.get(LS.session, null),
    user: null, settings: null, tx: [], sheetUrl: '', lastSync: 0,
    queue: store.get(LS.queue, []),
    prefs: Object.assign({ lastJ: 'in', lastK: {}, lastM: 'Tunai' }, store.get(LS.prefs, {})),
    view: 'home',
    period: { key: 'month', from: '', to: '' },
    hist: { q: '', j: 'all', k: '', from: '', to: '', del: false, limit: 80 },
    loading: false
  };
  const isOwner = () => S.user && S.user.peran === 'pemilik';
  const saveData = () => store.set(LS.data, { user: S.user, settings: S.settings, tx: S.tx, sheetUrl: S.sheetUrl, lastSync: S.lastSync });
  const saveQueue = () => store.set(LS.queue, S.queue);
  const savePrefs = () => store.set(LS.prefs, S.prefs);

  /* ---------------- API ---------------- */
  class ApiError extends Error {}
  async function api(action, payload = {}) {
    const body = Object.assign({ action: action, token: S.session && S.session.token }, payload);
    let data;
    if (DEMO) {
      data = await Demo.handle(body);
    } else {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30000);
      let res;
      try {
        res = await fetch(API, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ctrl.signal });
      } catch (e) {
        const err = new ApiError(navigator.onLine ? 'Tidak bisa terhubung ke server. Coba lagi sebentar.' : 'Tidak ada koneksi internet.');
        err.net = true; throw err;
      } finally { clearTimeout(timer); }
      try { data = await res.json(); } catch (e) { throw new ApiError('Server membalas tidak sesuai. Cek API_URL dan pengaturan deploy (akses: Anyone).'); }
    }
    if (!data.ok) {
      const err = new ApiError(data.error || 'Terjadi kesalahan.');
      err.code = data.code;
      if (data.code === 'AUTH' && action !== 'login') authLost(err.message);
      throw err;
    }
    return data;
  }

  /* ---------------- Sinkronisasi ---------------- */
  let flushPromise = null;
  function flushQueue() {
    if (flushPromise) return flushPromise;
    if (!S.queue.length || !S.session) return Promise.resolve();
    flushPromise = (async () => {
      updateQueuePill();
      while (S.queue.length) {
        const item = S.queue[0];
        try {
          const r = await api('add', { tx: item });
          replaceTx(item.id, r.tx);
          S.queue.shift(); saveQueue();
        } catch (e) {
          if (e.net || e.code === 'AUTH') break;
          S.queue.shift(); saveQueue();
          removeTx(item.id);
          toast('Transaksi ' + rp(item.n) + ' ditolak: ' + e.message, 'error', { duration: 6000 });
        }
      }
      saveData(); renderAll(); updateQueuePill();
    })().finally(() => { flushPromise = null; });
    return flushPromise;
  }

  async function refresh(opts = {}) {
    if (S.loading || !S.session) return;
    S.loading = true; setRefreshing(true);
    try {
      await flushQueue();
      const d = await api('bootstrap');
      S.user = d.user; S.settings = d.settings; S.sheetUrl = d.sheetUrl || '';
      const pendingIds = new Set(S.queue.map((q) => q.id));
      const pending = S.tx.filter((t) => pendingIds.has(t.id));
      S.tx = d.tx.concat(pending.filter((p) => !d.tx.some((t) => t.id === p.id)));
      S.lastSync = Date.now();
      saveData(); applyRole(); renderAll();
      if (opts.toast) toast('Data terbaru sudah dimuat', 'success');
    } catch (e) {
      if (!(opts.silent && e.net) && e.code !== 'AUTH') toast(e.message, e.net ? 'warn' : 'error');
    } finally {
      S.loading = false; setRefreshing(false); renderAll();
    }
  }

  function replaceTx(id, tx) { const i = S.tx.findIndex((t) => t.id === id); if (i > -1) S.tx[i] = tx; else S.tx.push(tx); }
  function removeTx(id) { S.tx = S.tx.filter((t) => t.id !== id); }

  /* ---------------- Login ---------------- */
  let pin = '';
  function showLogin(msg) {
    $('#splash').classList.add('hidden');
    $('#app').classList.add('hidden');
    $('#login').classList.remove('hidden');
    $('#login-title').textContent = NAMA_USAHA;
    $('#demo-hint').classList.toggle('hidden', !DEMO);
    pin = ''; renderPin();
    $('#pin-error').textContent = msg || '';
  }
  function renderPin() {
    const n = Math.max(6, pin.length);
    $('#pin-dots').innerHTML = Array.from({ length: n }, (_, i) => '<i class="' + (i < pin.length ? 'on' : '') + '"></i>').join('');
  }
  async function submitPin() {
    if (pin.length < 4) { $('#pin-error').textContent = 'PIN minimal 4 digit'; shakePin(); return; }
    $('#pin-error').textContent = '';
    const ok = $('[data-k="ok"]'); ok.innerHTML = '<div class="spinner" style="border-color:rgba(255,255,255,.35);border-top-color:#fff"></div>';
    try {
      const r = await api('login', { pin: pin });
      S.session = { token: r.token }; S.user = r.user;
      store.set(LS.session, S.session);
      const cached = store.get(LS.data, null);
      if (cached && cached.user && cached.user.nama !== r.user.nama) { S.tx = []; store.del(LS.data); }
      enterApp();
      refresh();
    } catch (e) {
      $('#pin-error').textContent = e.message; shakePin(); pin = ''; renderPin();
    } finally { ok.innerHTML = icon('arrowRight'); }
  }
  function shakePin() { const d = $('#pin-dots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); if (navigator.vibrate) navigator.vibrate(80); }
  function authLost(msg) {
    S.session = null; store.del(LS.session);
    closeSheets();
    showLogin(msg || 'Silakan masuk lagi.');
  }
  async function logout() {
    const ok = await confirmDialog('Keluar dari aplikasi?', S.queue.length ? 'Masih ada ' + S.queue.length + ' transaksi yang belum terkirim. Transaksi itu akan tetap tersimpan di HP ini dan terkirim setelah kamu masuk lagi.' : 'Kamu perlu memasukkan PIN lagi untuk masuk.', 'Keluar');
    if (!ok) return;
    try { await api('logout'); } catch (e) {}
    S.session = null; S.user = null; S.tx = [];
    store.del(LS.session); store.del(LS.data);
    showLogin();
  }

  /* ---------------- Masuk aplikasi ---------------- */
  function enterApp() {
    $('#splash').classList.add('hidden');
    $('#login').classList.add('hidden');
    $('#app').classList.remove('hidden');
    $('#banner-demo').classList.toggle('hidden', !DEMO);
    applyRole();
    go(S.view || 'home', true);
  }
  function applyRole() {
    document.body.classList.toggle('role-karyawan', !isOwner());
    if (!isOwner() && (S.view === 'history' || S.view === 'charts')) go('home', true);
  }

  /* ---------------- Navigasi ---------------- */
  function go(view, silent) {
    S.view = view;
    $$('.view').forEach((v) => v.classList.toggle('hidden', v.id !== 'view-' + view));
    $$('.bottomnav [data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    $('#tb-title').textContent = $('#view-' + view).dataset.title;
    renderView(view);
    if (!silent) window.scrollTo({ top: 0 });
    const v = $('#view-' + view); v.style.animation = 'none'; void v.offsetWidth; v.style.animation = '';
  }
  function renderAll() { if (!$('#app').classList.contains('hidden')) { renderView(S.view); updateTopbar(); updateQueuePill(); } }
  function renderView(v) {
    updateTopbar();
    if (v === 'home') (isOwner() ? renderHome : renderHomeKaryawan)();
    else if (v === 'history') renderHistory();
    else if (v === 'charts') renderCharts();
    else if (v === 'account') renderAccount();
  }
  function updateTopbar() {
    const sub = S.view === 'home' ? (S.user ? 'Halo, ' + S.user.nama.split(' ')[0] + ' · ' : '') + fmtTglPanjang(todayStr()) : NAMA_USAHA;
    $('#tb-sub').textContent = sub;
  }
  function setRefreshing(on) { $('#btn-refresh').classList.toggle('spinning', on); }
  function updateQueuePill() {
    const p = $('#pill-queue');
    const n = S.queue.length;
    p.classList.toggle('hidden', !n);
    p.innerHTML = icon('cloudOff') + n + ' belum terkirim';
  }

  /* ---------------- Periode ---------------- */
  function periodRange(p) {
    const t = todayStr(); const d = parseYmd(t);
    let from = t, to = t, pf, pt, label, prevLabel;
    if (p.key === 'today') { pf = pt = addDays(t, -1); label = 'Hari ini'; prevLabel = 'kemarin'; }
    else if (p.key === 'week') { const dow = (d.getDay() + 6) % 7; from = addDays(t, -dow); pf = addDays(from, -7); pt = addDays(t, -7); label = 'Minggu ini'; prevLabel = 'minggu lalu'; }
    else if (p.key === 'month') {
      from = t.slice(0, 8) + '01';
      const pm = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      const lastPm = new Date(d.getFullYear(), d.getMonth(), 0).getDate();
      pf = ymd(pm); pt = ymd(new Date(pm.getFullYear(), pm.getMonth(), Math.min(d.getDate(), lastPm)));
      label = BLN_P[d.getMonth()] + ' ' + d.getFullYear(); prevLabel = 'bulan lalu';
    } else if (p.key === 'year') {
      from = d.getFullYear() + '-01-01'; pf = (d.getFullYear() - 1) + '-01-01'; pt = (d.getFullYear() - 1) + t.slice(4);
      label = 'Tahun ' + d.getFullYear(); prevLabel = 'tahun lalu';
    } else {
      from = p.from || t; to = p.to || t; if (from > to) [from, to] = [to, from];
      const n = diffDays(from, to) + 1; pt = addDays(from, -1); pf = addDays(from, -n);
      label = fmtShort(from) + ' – ' + fmtShort(to) + ' ' + parseYmd(to).getFullYear(); prevLabel = n + ' hari sebelumnya';
    }
    const end = to < t ? to : t;
    return { key: p.key, from, to, pf, pt, label, prevLabel, days: Math.max(1, diffDays(from, end) + 1) };
  }
  const active = () => S.tx.filter((t) => !t.d);
  const inRange = (list, a, b) => list.filter((t) => t.t && t.t >= a && t.t <= b);
  const sum = (list, j) => list.reduce((s, t) => s + (t.j === j ? t.n : 0), 0);
  function pctChange(cur, prev) { if (!prev) return cur ? null : 0; return (cur - prev) / Math.abs(prev) * 100; }
  function deltaHtml(cur, prev, goodWhenUp, prevLabel) {
    const p = pctChange(cur, prev);
    if (p === null) return '<span>baru vs ' + prevLabel + '</span>';
    if (Math.abs(p) < 0.5) return '<span>sama dengan ' + prevLabel + '</span>';
    const up = p > 0; const good = up === goodWhenUp;
    return '<span class="' + (up ? 'up' : 'down') + '-' + (good ? 'good' : 'bad') + '">' + (up ? '▲ ' : '▼ ') + Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0).replace('.', ',') + '%</span> vs ' + prevLabel;
  }
  function periodBar() {
    const p = S.period;
    const opts = [['today', 'Hari ini'], ['week', 'Minggu ini'], ['month', 'Bulan ini'], ['year', 'Tahun ini'], ['custom', 'Pilih tanggal']];
    let h = '<div class="period" role="tablist">' + opts.map(([k, l]) => '<button class="chip ' + (p.key === k ? 'active' : '') + '" data-period="' + k + '">' + (k === 'custom' ? icon('calendar').replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-3px;margin-right:4px"') : '') + l + '</button>').join('') + '</div>';
    if (p.key === 'custom') {
      const r = periodRange(p);
      h += '<div class="custom-range"><input type="date" data-range="from" value="' + r.from + '" aria-label="Dari tanggal"><span class="muted">–</span><input type="date" data-range="to" value="' + r.to + '" aria-label="Sampai tanggal"></div>';
    }
    return h;
  }
  function bindPeriod(root, rerender) {
    $$('[data-period]', root).forEach((b) => b.addEventListener('click', () => {
      S.period.key = b.dataset.period;
      if (b.dataset.period === 'custom' && !S.period.from) { S.period.to = todayStr(); S.period.from = addDays(todayStr(), -29); }
      rerender();
    }));
    $$('[data-range]', root).forEach((i) => i.addEventListener('change', () => { if (i.value) { S.period[i.dataset.range] = i.value; rerender(); } }));
  }

  /* ---------------- Beranda (pemilik) ---------------- */
  function renderHome() {
    const el = $('#view-home');
    if (!S.settings) { el.innerHTML = skeleton(); return; }
    const r = periodRange(S.period);
    const all = active();
    const cur = inRange(all, r.from, r.to), prev = inRange(all, r.pf, r.pt);
    const ci = sum(cur, 'in'), co = sum(cur, 'out'), pi = sum(prev, 'in'), po = sum(prev, 'out');
    const net = ci - co, pnet = pi - po;
    const tot = ci + co;
    const inPct = tot ? Math.round(ci / tot * 100) : 50;
    const dNet = net - pnet;
    const netDelta = Math.abs(dNet) < 1 ? 'Sama dengan ' + r.prevLabel : rp(Math.abs(dNet)) + (dNet > 0 ? ' lebih baik' : ' lebih rendah') + ' vs ' + r.prevLabel;

    let h = periodBar();
    h += '<div class="hero">' +
      '<p class="hero-label">Saldo bersih · ' + esc(r.label) + '</p>' +
      '<div class="hero-amount tnum" data-count="' + net + '">' + rp(net) + '</div>' +
      '<span class="hero-delta">' + icon(dNet >= 0 ? 'trendUp' : 'trendDown') + esc(netDelta) + '</span>' +
      '<div class="hero-split">' +
      '<div class="hero-tile"><p><span class="ic in">' + icon('down') + '</span>Pemasukan</p><b class="tnum">' + rp(ci) + '</b><small>' + plainDelta(ci, pi, r.prevLabel) + '</small></div>' +
      '<div class="hero-tile"><p><span class="ic out">' + icon('up') + '</span>Pengeluaran</p><b class="tnum">' + rp(co) + '</b><small>' + plainDelta(co, po, r.prevLabel) + '</small></div>' +
      '</div>' +
      (tot ? '<div class="ratio" role="img" aria-label="Perbandingan pemasukan ' + inPct + '% dan pengeluaran ' + (100 - inPct) + '%"><span class="r-in" style="width:' + inPct + '%"></span><span class="r-out" style="width:' + (100 - inPct) + '%"></span></div>' +
        '<div class="ratio-legend"><span>Masuk ' + inPct + '%</span><span>Keluar ' + (100 - inPct) + '%</span></div>' : '') +
      '</div>';

    // Kas tunai di laci
    const tunai = S.settings.metode[0] || 'Tunai';
    const ti = cur.filter((t) => t.j === 'in' && t.m === tunai).reduce((s, t) => s + t.n, 0);
    const to = cur.filter((t) => t.j === 'out' && t.m === tunai).reduce((s, t) => s + t.n, 0);
    h += '<div class="card cash"><div class="ic-wrap">' + icon('wallet') + '</div><div style="flex:1;min-width:0">' +
      '<p>Selisih uang ' + esc(tunai.toLowerCase()) + ' (kas laci) · ' + esc(r.key === 'today' ? 'hari ini' : r.label) + '</p>' +
      '<b class="tnum">' + rp(ti - to) + '</b><div class="detail">Masuk ' + rp(ti) + ' · Keluar ' + rp(to) + '</div></div></div>';

    // Insight
    h += '<div class="section-title"><h2>Insight</h2></div>' + insightsHtml(cur, prev, r);

    // Terbaru
    const recent = sortTx(all).slice(0, 5);
    h += '<div class="section-title"><h2>Transaksi terbaru</h2>' + (recent.length ? '<button class="link" data-go="history">Lihat semua</button>' : '') + '</div>';
    h += recent.length ? '<div class="tx-list">' + recent.map(txItem).join('') + '</div>' : emptyState();
    el.innerHTML = h;
    bindPeriod(el, renderHome);
    bindCommon(el);
    countUp($('[data-count]', el));
  }
  function plainDelta(cur, prev, label) {
    const p = pctChange(cur, prev);
    if (p === null) return 'baru vs ' + label;
    if (Math.abs(p) < 0.5) return 'sama dg ' + label;
    return (p > 0 ? '▲ ' : '▼ ') + Math.abs(p).toFixed(0) + '% vs ' + label;
  }

  function insightsHtml(cur, prev, r) {
    const outs = cur.filter((t) => t.j === 'out');
    const ins = cur.filter((t) => t.j === 'in');
    const items = [];
    const card = (k, ic, v, d, wide) => '<div class="insight' + (wide ? ' wide' : '') + '"><div class="k">' + icon(ic) + k + '</div><div class="v tnum">' + v + '</div><div class="d">' + d + '</div></div>';

    if (outs.length) {
      const byK = groupSum(outs, 'k'); const top = byK[0];
      const totalOut = sum(outs, 'out');
      const prevTop = prev.filter((t) => t.j === 'out' && t.k === top.key).reduce((s, t) => s + t.n, 0);
      items.push(card('Pengeluaran terbesar', 'tag', esc(top.key), rp(top.val) + ' · ' + Math.round(top.val / totalOut * 100) + '% dari total<br>' + deltaHtml(top.val, prevTop, false, r.prevLabel), true));
    }
    const prevDays = Math.max(1, diffDays(r.pf, r.pt) + 1);
    const avgOut = sum(cur, 'out') / r.days, prevAvgOut = sum(prev, 'out') / prevDays;
    items.push(card('Rata-rata pengeluaran / hari', 'receipt', rp(avgOut), deltaHtml(avgOut, prevAvgOut, false, r.prevLabel)));
    const avgIn = sum(cur, 'in') / r.days, prevAvgIn = sum(prev, 'in') / prevDays;
    items.push(card('Rata-rata pemasukan / hari', 'trendUp', rp(avgIn), deltaHtml(avgIn, prevAvgIn, true, r.prevLabel)));

    const sales = ins.filter((t) => t.k === (S.settings.kategori.in[0] || 'Penjualan'));
    if (sales.length) {
      const avgTicket = sum(sales, 'in') / sales.length;
      items.push(card('Rata-rata per transaksi ' + esc((S.settings.kategori.in[0] || 'penjualan').toLowerCase()), 'receipt', rp(avgTicket), sales.length + ' transaksi tercatat'));
    }
    if (r.days > 1 && ins.length) {
      const byDay = groupSum(ins, 't')[0];
      items.push(card('Hari pemasukan tertinggi', 'calendar', rp(byDay.val), fmtTgl(byDay.key)));
    }
    if (ins.length) {
      const tunai = S.settings.metode[0] || 'Tunai';
      const non = ins.filter((t) => t.m && t.m !== tunai).reduce((s, t) => s + t.n, 0);
      const pct = Math.round(non / sum(ins, 'in') * 100);
      items.push(card('Pemasukan non-tunai', 'card', pct + '%', 'QRIS, transfer, kartu dari total pemasukan'));
    }
    if (items.length % 2 === 0) items[items.length - 1] = items[items.length - 1].replace('class="insight"', 'class="insight wide"');
    if (!cur.length) return '<div class="card"><div class="empty" style="padding:14px 6px"><h3>Belum ada transaksi di periode ini</h3><p style="margin:0">Insight akan muncul setelah ada catatan.</p></div></div>';
    return '<div class="insights">' + items.join('') + '</div>';
  }
  function groupSum(list, key) {
    const m = new Map();
    list.forEach((t) => m.set(t[key] || '(kosong)', (m.get(t[key] || '(kosong)') || 0) + t.n));
    return Array.from(m, ([k, v]) => ({ key: k, val: v })).sort((a, b) => b.val - a.val);
  }

  /* ---------------- Beranda (karyawan) ---------------- */
  function renderHomeKaryawan() {
    const el = $('#view-home');
    if (!S.settings) { el.innerHTML = skeleton(); return; }
    const t = todayStr();
    const mine = sortTx(S.tx.filter((x) => !x.d && (x.w || '').slice(0, 10) === t && x.o === S.user.nama));
    const ci = sum(mine, 'in'), co = sum(mine, 'out');
    let h = '<div class="hero"><p class="hero-label">Catatan saya hari ini</p><div class="hero-amount tnum">' + mine.length + ' transaksi</div>' +
      '<div class="hero-split"><div class="hero-tile"><p><span class="ic in">' + icon('down') + '</span>Pemasukan</p><b class="tnum">' + rp(ci) + '</b></div>' +
      '<div class="hero-tile"><p><span class="ic out">' + icon('up') + '</span>Pengeluaran</p><b class="tnum">' + rp(co) + '</b></div></div></div>';
    h += '<div class="section-title"><h2>Yang sudah dicatat</h2></div>';
    h += mine.length ? '<div class="tx-list">' + mine.map(txItem).join('') + '</div><p class="detail-note">Salah catat? Beri tahu pemilik untuk dikoreksi.</p>' : emptyState();
    el.innerHTML = h;
    bindCommon(el);
  }

  /* ---------------- Riwayat ---------------- */
  function renderHistory() {
    const el = $('#view-history');
    if (!S.settings) { el.innerHTML = skeleton(); return; }
    if (!el.dataset.ready) {
      el.innerHTML =
        '<div class="search">' + icon('search') + '<input type="search" id="h-q" placeholder="Cari catatan, kategori, nominal…" enterkeyhint="search"></div>' +
        '<div class="period" id="h-jenis"></div>' +
        '<div class="filters">' +
        '<label class="full">Kategori<select id="h-k"></select></label>' +
        '<label>Dari<input type="date" id="h-from"></label><label>Sampai<input type="date" id="h-to"></label>' +
        '</div>' +
        '<div class="toggle-row"><span>Tampilkan yang dihapus</span><button class="switch" id="h-del" role="switch" aria-label="Tampilkan yang dihapus"></button></div>' +
        '<div id="h-list"></div>';
      el.dataset.ready = '1';
      $('#h-q').addEventListener('input', debounce((e) => { S.hist.q = e.target.value; S.hist.limit = 80; renderHistList(); }, 150));
      $('#h-k').addEventListener('change', (e) => { S.hist.k = e.target.value; S.hist.limit = 80; renderHistList(); });
      $('#h-from').addEventListener('change', (e) => { S.hist.from = e.target.value; renderHistList(); });
      $('#h-to').addEventListener('change', (e) => { S.hist.to = e.target.value; renderHistList(); });
      $('#h-del').addEventListener('click', () => { S.hist.del = !S.hist.del; renderHistControls(); renderHistList(); });
    }
    renderHistControls();
    renderHistList();
  }
  function renderHistControls() {
    const h = S.hist;
    $('#h-jenis').innerHTML = [['all', 'Semua'], ['in', 'Pemasukan'], ['out', 'Pengeluaran']]
      .map(([k, l]) => '<button class="chip ' + (h.j === k ? 'active' : '') + '" data-hj="' + k + '">' + l + '</button>').join('') +
      (h.q || h.k || h.from || h.to || h.j !== 'all' ? '<button class="chip" data-hreset>Reset filter</button>' : '');
    $$('[data-hj]').forEach((b) => b.addEventListener('click', () => {
      h.j = b.dataset.hj;
      if (h.k && !katList(h.j).includes(h.k)) h.k = '';
      h.limit = 80; renderHistControls(); renderHistList();
    }));
    const rb = $('[data-hreset]'); if (rb) rb.addEventListener('click', () => { Object.assign(h, { q: '', j: 'all', k: '', from: '', to: '', limit: 80 }); $('#h-q').value = ''; renderHistControls(); renderHistList(); });
    $('#h-k').innerHTML = '<option value="">Semua kategori</option>' + katList(h.j).map((k) => '<option ' + (h.k === k ? 'selected' : '') + '>' + esc(k) + '</option>').join('');
    $('#h-from').value = h.from; $('#h-to').value = h.to;
    $('#h-del').classList.toggle('on', h.del); $('#h-del').setAttribute('aria-checked', String(h.del));
    if ($('#h-q').value !== h.q) $('#h-q').value = h.q;
  }
  function katList(j) { const k = S.settings.kategori; return j === 'in' ? k.in : j === 'out' ? k.out : k.in.concat(k.out); }
  function filteredHist() {
    const h = S.hist;
    const q = h.q.trim().toLowerCase(); const qd = q.replace(/[^\d]/g, '');
    return sortTx(S.tx.filter((t) => {
      if (h.del ? !t.d : t.d) return false;
      if (h.j !== 'all' && t.j !== h.j) return false;
      if (h.k && t.k !== h.k) return false;
      if (h.from && (!t.t || t.t < h.from)) return false;
      if (h.to && (!t.t || t.t > h.to)) return false;
      if (q) {
        const hay = (t.k + ' ' + t.c + ' ' + t.m + ' ' + t.o).toLowerCase();
        if (!hay.includes(q) && !(qd && qd.length >= 3 && String(Math.round(t.n)).includes(qd))) return false;
      }
      return true;
    }));
  }
  function renderHistList() {
    const box = $('#h-list'); if (!box) return;
    const list = filteredHist();
    if (!list.length) {
      box.innerHTML = S.tx.length ? '<div class="empty"><div class="art">' + icon('search') + '</div><h3>' + (S.hist.del ? 'Tidak ada transaksi yang dihapus' : 'Tidak ditemukan') + '</h3><p>' + (S.hist.del ? 'Transaksi yang kamu hapus akan muncul di sini dan bisa dipulihkan.' : 'Coba kata kunci atau filter lain.') + '</p></div>' : emptyState();
      bindCommon(box); return;
    }
    const ti = sum(list.filter((t) => !t.d), 'in'), to = sum(list.filter((t) => !t.d), 'out');
    let h = '<p class="hist-summary">' + nf.format(list.length) + ' transaksi' + (S.hist.del ? ' dihapus' : ' · Masuk <b class="tnum">' + rp(ti) + '</b> · Keluar <b class="tnum">' + rp(to) + '</b>') + '</p>';
    const shown = list.slice(0, S.hist.limit);
    let day = null, buf = [];
    const dayTotals = new Map();
    list.forEach((t) => { const k = t.t || ''; const v = dayTotals.get(k) || 0; dayTotals.set(k, v + (t.d ? 0 : t.j === 'in' ? t.n : -t.n)); });
    const flush = () => { if (buf.length) { const tot = dayTotals.get(day) || 0; h += '<div class="day-head"><span>' + fmtTgl(day) + '</span><span class="tnum">' + (S.hist.del ? '' : (tot >= 0 ? '+' : '') + rp(tot)) + '</span></div><div class="tx-list">' + buf.join('') + '</div>'; buf = []; } };
    shown.forEach((t) => { if ((t.t || '') !== day) { flush(); day = t.t || ''; } buf.push(txItem(t)); });
    flush();
    if (list.length > shown.length) h += '<button class="btn-more" id="h-more">Tampilkan lebih banyak (' + nf.format(list.length - shown.length) + ' lagi)</button>';
    box.innerHTML = h;
    bindCommon(box);
    const more = $('#h-more'); if (more) more.addEventListener('click', () => { S.hist.limit += 120; renderHistList(); });
  }

  /* ---------------- Grafik ---------------- */
  function renderCharts() {
    const el = $('#view-charts');
    if (!S.settings) { el.innerHTML = skeleton(); return; }
    const r = periodRange(S.period);
    const all = active();
    const cur = inRange(all, r.from, r.to);
    const ci = sum(cur, 'in'), co = sum(cur, 'out');
    const max = Math.max(ci, co, 1);
    let h = periodBar();

    h += '<div class="card"><h3>Pemasukan vs pengeluaran</h3><p class="sub">' + esc(r.label) + '</p><div class="vs">' +
      '<div class="vs-row"><span>Pemasukan</span><div><div class="vs-bar" data-w="' + (ci / max * 100) + '" style="background:var(--in)">' + rp(ci) + '</div></div></div>' +
      '<div class="vs-row"><span>Pengeluaran</span><div><div class="vs-bar" data-w="' + (co / max * 100) + '" style="background:var(--out)">' + rp(co) + '</div></div></div>' +
      '<div class="vs-net"><span>Selisih (laba bersih)</span><span class="tnum ' + (ci - co >= 0 ? 'up-good' : 'up-bad') + '">' + rp(ci - co) + '</span></div></div></div>';

    // Tren
    let tf = r.from, tt = r.to > todayStr() ? todayStr() : r.to, trendNote = '';
    if (diffDays(tf, tt) < 6) { tf = addDays(tt, -6); trendNote = ' · 7 hari terakhir'; }
    const monthly = diffDays(tf, tt) > 62;
    h += '<div class="card"><h3>Tren ' + (monthly ? 'bulanan' : 'harian') + '</h3><p class="sub">' + (monthly ? 'Total per bulan' : 'Total per hari') + trendNote + ' · ketuk batang untuk detail</p>' +
      '<div class="legend"><span><i style="background:var(--in)"></i>Pemasukan</span><span><i style="background:var(--out)"></i>Pengeluaran</span></div>' +
      '<div id="trend"></div></div>';

    // Per kategori
    const outs = groupSum(cur.filter((t) => t.j === 'out'), 'k');
    h += '<div class="card"><h3>Pengeluaran per kategori</h3><p class="sub">' + esc(r.label) + '</p>' + hbars(outs, 'var(--out)', co) + '</div>';
    const insK = groupSum(cur.filter((t) => t.j === 'in'), 'k');
    h += '<div class="card"><h3>Pemasukan per kategori</h3><p class="sub">' + esc(r.label) + '</p>' + hbars(insK, 'var(--in)', ci) + '</div>';
    const insM = groupSum(cur.filter((t) => t.j === 'in'), 'm');
    h += '<div class="card"><h3>Pemasukan per metode bayar</h3><p class="sub">Berguna untuk mencocokkan uang laci, QRIS & rekening</p>' + hbars(insM, 'var(--a1)', ci) + '</div>';

    el.innerHTML = h;
    bindPeriod(el, renderCharts);
    requestAnimationFrame(() => {
      $$('[data-w]', el).forEach((b) => { b.style.width = Math.max(+b.dataset.w, 2) + '%'; });
      drawTrend($('#trend'), all, tf, tt, monthly);
    });
  }
  function hbars(rows, color, total) {
    if (!rows.length) return '<p class="muted" style="margin:0;font-size:13.5px">Belum ada data di periode ini.</p>';
    const max = rows[0].val || 1;
    const out = '<div class="hbars">' + rows.map((x) => '<div><div class="hbar-top"><span>' + esc(x.key) + '</span><span class="tnum">' + rp(x.val) + '<em>' + (total ? Math.round(x.val / total * 100) : 0) + '%</em></span></div>' +
      '<div class="hbar-track"><div class="hbar-fill" style="background:' + color + '" data-hw="' + (x.val / max * 100) + '"></div></div></div>').join('') + '</div>';
    requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-hw]').forEach((b) => { b.style.width = Math.max(+b.dataset.hw, 1.5) + '%'; })));
    return out;
  }
  function drawTrend(box, all, from, to, monthly) {
    if (!box) return;
    const buckets = [];
    if (monthly) {
      let d = parseYmd(from); d = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = parseYmd(to);
      while (d <= end) {
        const a = ymd(d); const nx = new Date(d.getFullYear(), d.getMonth() + 1, 1); const b = addDays(ymd(nx), -1);
        buckets.push({ a: a < from ? from : a, b: b > to ? to : b, label: BLN[d.getMonth()], full: BLN_P[d.getMonth()] + ' ' + d.getFullYear() });
        d = nx;
      }
    } else {
      for (let s = from; s <= to; s = addDays(s, 1)) buckets.push({ a: s, b: s, label: String(parseYmd(s).getDate()), full: fmtTgl(s) });
    }
    const list = inRange(all, from, to);
    buckets.forEach((k) => { const l = inRange(list, k.a, k.b); k.i = sum(l, 'in'); k.o = sum(l, 'out'); });
    const W = box.clientWidth || 320, H = 200, L = 44, R = 4, T = 8, B = 24;
    const pw = W - L - R, ph = H - T - B;
    const maxV = niceMax(Math.max(1, ...buckets.map((k) => Math.max(k.i, k.o))));
    const gw = pw / buckets.length;
    const bw = Math.max(2, Math.min(16, (gw - 6) / 2));
    const y = (v) => T + ph - (v / maxV) * ph;
    let s = '<svg class="chart-svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik tren pemasukan dan pengeluaran">';
    for (let g = 0; g <= 3; g++) {
      const v = maxV * g / 3, yy = y(v);
      s += '<line class="' + (g === 0 ? 'base' : 'grid') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/>';
      s += '<text x="' + (L - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + (g === 0 ? '0' : rpShort(v)) + '</text>';
    }
    const every = Math.ceil(buckets.length / 7);
    buckets.forEach((k, i) => {
      const gx = L + i * gw, cx = gx + gw / 2;
      s += '<rect class="hit" data-i="' + i + '" x="' + gx + '" y="' + T + '" width="' + gw + '" height="' + ph + '" fill="transparent"/>';
      s += '<rect class="hover-bg" data-bg="' + i + '" x="' + (gx + 1) + '" y="' + T + '" width="' + Math.max(gw - 2, 1) + '" height="' + ph + '" rx="6" pointer-events="none"/>';
      if (k.i) s += '<path d="' + barPath(cx - bw - 1, y(k.i), bw, T + ph - y(k.i)) + '" fill="#0D9488" pointer-events="none"/>';
      if (k.o) s += '<path d="' + barPath(cx + 1, y(k.o), bw, T + ph - y(k.o)) + '" fill="#E11D48" pointer-events="none"/>';
      if (i % every === 0 || i === buckets.length - 1 && buckets.length <= 8) s += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle">' + k.label + '</text>';
    });
    s += '</svg>';
    box.innerHTML = s;
    const tip = $('#chart-tip');
    const show = (i, ev) => {
      const k = buckets[i];
      $$('.hover-bg', box).forEach((b) => b.classList.toggle('on', +b.dataset.bg === i));
      tip.innerHTML = '<b>' + k.full + '</b><div class="row"><span><i style="background:#0D9488"></i>Masuk</span><span class="tnum">' + rp(k.i) + '</span></div>' +
        '<div class="row"><span><i style="background:#E11D48"></i>Keluar</span><span class="tnum">' + rp(k.o) + '</span></div>' +
        '<div class="row" style="border-top:1px solid rgba(255,255,255,.15);margin-top:3px;padding-top:3px"><span>Selisih</span><span class="tnum">' + rp(k.i - k.o) + '</span></div>';
      tip.classList.remove('hidden');
      const rect = box.getBoundingClientRect();
      const x = rect.left + L + i * gw + gw / 2;
      const tw = tip.offsetWidth;
      tip.style.left = Math.min(window.innerWidth - tw - 8, Math.max(8, x - tw / 2)) + 'px';
      tip.style.top = Math.max(8, rect.top - tip.offsetHeight - 6) + 'px';
    };
    $$('.hit', box).forEach((h) => {
      h.addEventListener('pointerenter', (e) => show(+h.dataset.i, e));
      h.addEventListener('click', (e) => { e.stopPropagation(); show(+h.dataset.i, e); });
    });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hideTip(); });
  }
  function hideTip() { $('#chart-tip').classList.add('hidden'); $$('.hover-bg.on').forEach((b) => b.classList.remove('on')); }
  function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; const m = n <= 1 ? 1 : n <= 1.5 ? 1.5 : n <= 2 ? 2 : n <= 3 ? 3 : n <= 5 ? 5 : n <= 7.5 ? 7.5 : 10; return m * p; }
  function barPath(x, y, w, h) {
    if (h <= 0) return '';
    const r = Math.min(4, w / 2, h);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';
  }

  /* ---------------- Akun ---------------- */
  function renderAccount() {
    const el = $('#view-account');
    if (!S.user) { el.innerHTML = skeleton(); return; }
    const standalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    const deleted = S.tx.filter((t) => t.d).length;
    const last = S.lastSync ? new Date(S.lastSync) : null;
    let h = '<div class="card profile"><div class="avatar">' + esc(S.user.nama.charAt(0).toUpperCase()) + '</div><div><h3>' + esc(S.user.nama) + '</h3><p>' + (isOwner() ? 'Pemilik · akses penuh' : 'Karyawan · bisa mencatat transaksi') + '</p></div></div>';
    h += '<div class="card menu" style="padding:0">' +
      '<button class="menu-item" id="a-sync">' + icon('refresh') + '<span>Sinkronkan sekarang</span><small>' + (last ? 'terakhir ' + pad(last.getHours()) + ':' + pad(last.getMinutes()) : '—') + '</small></button>' +
      (S.queue.length ? '<div class="menu-item">' + icon('cloudOff') + '<span>' + S.queue.length + ' transaksi menunggu sinyal</span><small>terkirim otomatis</small></div>' : '') +
      (isOwner() && S.sheetUrl ? '<a class="menu-item" href="' + esc(S.sheetUrl) + '" target="_blank" rel="noopener">' + icon('sheet') + '<span>Buka Google Sheets</span><small>↗</small></a>' : '') +
      (isOwner() ? '<button class="menu-item" id="a-trash">' + icon('trash2') + '<span>Transaksi dihapus</span><small>' + deleted + '</small></button>' : '') +
      '</div>';
    if (!standalone) {
      h += '<div class="card install-tip"><h3>' + icon('phone').replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px;margin-right:6px;color:var(--a1)"') + 'Pasang di layar utama</h3>' +
        '<ol><li>Buka halaman ini di <b>Safari</b>.</li><li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li><li>Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</li></ol></div>';
    }
    h += '<div class="card menu" style="padding:0"><button class="menu-item danger" id="a-logout">' + icon('logout') + '<span>Keluar</span></button></div>';
    h += '<p class="foot">Kasku v' + VERSION + (DEMO ? ' · mode demo' : '') + '<br>Data tersimpan di Google Sheets milikmu</p>';
    el.innerHTML = h;
    $('#a-sync').addEventListener('click', () => refresh({ toast: true }));
    $('#a-logout').addEventListener('click', logout);
    const tr = $('#a-trash'); if (tr) tr.addEventListener('click', () => { S.hist = Object.assign(S.hist, { del: true, q: '', j: 'all', k: '', from: '', to: '' }); go('history'); });
  }

  /* ---------------- Komponen umum ---------------- */
  function sortTx(list) {
    return list.slice().sort((a, b) => (b.t || '').localeCompare(a.t || '') || (b.w || '').localeCompare(a.w || '') || (Number(b.no) || 0) - (Number(a.no) || 0));
  }
  function txItem(t) {
    const sub = [t.c, t.m, isOwner() && t.o ? t.o : ''].filter(Boolean).join(' · ') || fmtTgl(t.t);
    return '<button class="tx' + (t.d ? ' deleted' : '') + '" data-tx="' + esc(t.id) + '">' +
      '<span class="tx-ic ' + t.j + '">' + icon(t.j === 'in' ? 'down' : 'up') + '</span>' +
      '<span class="tx-main"><b>' + esc(t.k || '(tanpa kategori)') + '</b><small>' + esc(sub) + '</small>' +
      (t.pending ? '<span class="badge pending">Menunggu sinyal</span>' : '') + (t.d ? '<span class="badge del">Dihapus</span>' : '') + '</span>' +
      '<span class="tx-amt tnum ' + t.j + '">' + rpSigned(t.n, t.j) + '</span></button>';
  }
  function emptyState() {
    return '<div class="empty"><div class="art">' + icon('receipt') + '</div><h3>Belum ada transaksi</h3><p>Tekan tombol + di bawah untuk mencatat transaksi pertama.</p>' +
      '<button class="btn primary" data-add>' + icon('plus') + 'Tambah Transaksi</button></div>';
  }
  function skeleton() {
    return '<div class="skel" style="height:40px;width:70%;border-radius:99px"></div><div class="skel" style="height:210px"></div><div class="skel" style="height:80px"></div><div class="skel" style="height:240px"></div>';
  }
  function bindCommon(root) {
    $$('[data-tx]', root).forEach((b) => b.addEventListener('click', () => openDetail(b.dataset.tx)));
    $$('[data-go]', root).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    $$('[data-add]', root).forEach((b) => b.addEventListener('click', () => openForm()));
  }
  function countUp(el) {
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = +el.dataset.count; if (!target) return;
    const t0 = performance.now(), dur = 550;
    const step = (now) => { const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3); el.textContent = rp(target * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------------- Toast & dialog ---------------- */
  let toastTimer;
  function toast(msg, type = 'info', opts = {}) {
    const el = $('#toast');
    const ic = type === 'success' ? icon('check') : type === 'error' ? icon('alert') : type === 'warn' ? icon('cloudOff') : type === 'loading' ? '<div class="spinner"></div>' : icon('info');
    el.className = 'toast ' + type;
    el.innerHTML = ic + '<span>' + esc(msg) + '</span>' + (opts.action ? '<button>' + esc(opts.action.label) + '</button>' : '');
    if (opts.action) $('button', el).addEventListener('click', () => { hideToast(); opts.action.fn(); });
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(toastTimer);
    if (type !== 'loading') toastTimer = setTimeout(hideToast, opts.duration || 3200);
  }
  function hideToast() { $('#toast').classList.remove('show'); }
  function confirmDialog(title, text, okLabel, danger = true) {
    return new Promise((resolve) => {
      const d = $('#dialog');
      $('#dialog-title').textContent = title; $('#dialog-text').textContent = text;
      const ok = $('#dialog-ok'); ok.textContent = okLabel || 'Ya'; ok.className = 'btn ' + (danger ? 'danger' : 'primary');
      d.hidden = false;
      const done = (v) => { d.hidden = true; ok.onclick = null; $('#dialog-cancel').onclick = null; resolve(v); };
      ok.onclick = () => done(true);
      $('#dialog-cancel').onclick = () => done(false);
      $('.dialog-backdrop', d).onclick = () => done(false);
    });
  }

  /* ---------------- Bottom sheet ---------------- */
  function openSheet(el) { el.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('open'))); document.body.style.overflow = 'hidden'; }
  function closeSheet(el) {
    if (!el || el.hidden) return;
    el.classList.remove('open'); document.body.style.overflow = '';
    setTimeout(() => { if (!el.classList.contains('open')) el.hidden = true; }, 320);
    if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
  }
  function closeSheets() { $$('.sheet').forEach(closeSheet); }

  /* ---------------- Form transaksi ---------------- */
  const F = { mode: 'add', id: null, j: 'in', k: '', m: '', busy: false };
  function openForm(tx) {
    if (!S.settings) { toast('Data belum dimuat. Coba sebentar lagi.', 'warn'); return; }
    const sheet = $('#sheet-form');
    F.mode = tx ? 'edit' : 'add';
    F.id = tx ? tx.id : null;
    F.j = tx ? tx.j : S.prefs.lastJ || 'in';
    F.k = tx ? tx.k : (S.prefs.lastK[F.j] && katList(F.j).includes(S.prefs.lastK[F.j]) ? S.prefs.lastK[F.j] : katList(F.j)[0]);
    F.m = tx ? tx.m : (S.settings.metode.includes(S.prefs.lastM) ? S.prefs.lastM : S.settings.metode[0]);
    $('#form-title').textContent = tx ? 'Ubah Transaksi' : 'Tambah Transaksi';
    $('#f-nominal').value = tx ? nf.format(tx.n) : '';
    $('#f-tanggal').value = tx ? (tx.t || todayStr()) : todayStr();
    $('#f-tanggal').max = todayStr();
    $('#f-tanggal').min = isOwner() ? '' : addDays(todayStr(), -3);
    $('#f-catatan').value = tx ? tx.c : '';
    $('#f-again').classList.toggle('hidden', !!tx);
    $('#f-save').textContent = tx ? 'Simpan Perubahan' : 'Simpan';
    $('#f-jenis').setAttribute('aria-disabled', tx ? 'true' : 'false');
    $('.form-actions').style.gridTemplateColumns = tx ? '1fr' : '';
    clearErrors();
    renderFormChips();
    openSheet(sheet);
    if (!tx) $('#f-nominal').focus(); // keyboard angka langsung muncul
  }
  function renderFormChips() {
    const seg = $('#f-jenis');
    seg.classList.toggle('out', F.j === 'out');
    $$('button', seg).forEach((b) => b.classList.toggle('active', b.dataset.j === F.j));
    $('#f-kategori').innerHTML = katList(F.j).map((k) => '<button type="button" class="' + (k === F.k ? 'active' : '') + '" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('');
    $('#f-metode').innerHTML = S.settings.metode.map((m) => '<button type="button" class="' + (m === F.m ? 'active' : '') + '" data-m="' + esc(m) + '">' + esc(m) + '</button>').join('');
    const t = $('#f-tanggal').value;
    $$('.date-quick button').forEach((b) => b.classList.toggle('active', t === addDays(todayStr(), +b.dataset.day)));
  }
  function nominalValue() { return Number(String($('#f-nominal').value).replace(/\D/g, '')) || 0; }
  function setNominal(n) { $('#f-nominal').value = n ? nf.format(n) : ''; }
  function clearErrors() { $('#err-nominal').textContent = ''; $('#err-kategori').textContent = ''; }
  function readForm() {
    clearErrors();
    const n = nominalValue();
    let ok = true;
    if (!n || n <= 0) { $('#err-nominal').textContent = 'Nominal wajib diisi dan harus lebih dari 0'; ok = false; }
    if (!F.k) { $('#err-kategori').textContent = 'Pilih kategori'; ok = false; }
    const t = $('#f-tanggal').value || todayStr();
    if (t > todayStr()) { $('#err-nominal').textContent = 'Tanggal tidak boleh di masa depan'; ok = false; }
    if (!ok) { if (navigator.vibrate) navigator.vibrate(60); return null; }
    return { j: F.j, n: n, k: F.k, m: F.m || '', t: t, c: $('#f-catatan').value.trim() };
  }
  async function submitForm(again) {
    if (F.busy) return;
    const d = readForm(); if (!d) return;
    if (F.mode === 'edit') return submitEdit(d);
    const tx = Object.assign({ id: newId(), o: S.user.nama, w: nowStr(), d: 0, no: '' }, d);
    S.tx.push(Object.assign({ pending: 1 }, tx));
    S.queue.push(tx); saveQueue(); saveData();
    S.prefs.lastJ = d.j; S.prefs.lastK[d.j] = d.k; S.prefs.lastM = d.m; savePrefs();
    if (again) { setNominal(0); $('#f-catatan').value = ''; $('#f-nominal').focus(); }
    else closeSheet($('#sheet-form'));
    renderAll();
    toast('Menyimpan ' + rp(d.n) + '…', 'loading');
    await flushQueue();
    if (S.queue.some((q) => q.id === tx.id)) toast('Disimpan di HP. Akan terkirim otomatis saat ada sinyal.', 'warn', { duration: 4500 });
    else if (S.tx.some((t) => t.id === tx.id && !t.pending)) toast((d.j === 'in' ? 'Pemasukan ' : 'Pengeluaran ') + rp(d.n) + ' tersimpan', 'success');
  }
  async function submitEdit(d) {
    const btn = $('#f-save'); F.busy = true; btn.disabled = true; btn.innerHTML = '<div class="spinner"></div>Menyimpan…';
    try {
      const r = await api('update', { id: F.id, j: F.j, tx: d });
      replaceTx(F.id, r.tx); saveData();
      closeSheet($('#sheet-form')); closeSheet($('#sheet-detail'));
      renderAll(); toast('Perubahan tersimpan', 'success');
    } catch (e) {
      toast(e.net ? 'Perlu koneksi internet untuk mengubah transaksi.' : e.message, 'error');
    } finally { F.busy = false; btn.disabled = false; btn.textContent = 'Simpan Perubahan'; }
  }

  /* ---------------- Detail, hapus, pulihkan ---------------- */
  function openDetail(id) {
    const t = S.tx.find((x) => x.id === id); if (!t) return;
    const rows = [['Jenis', t.j === 'in' ? 'Pemasukan' : 'Pengeluaran'], ['Tanggal', t.t ? fmtTglPanjang(t.t) : '—'], ['Metode bayar', t.m || '—'],
      ['Catatan', t.c || '—'], ['Dicatat oleh', t.o || '—'], ['Waktu input', t.w ? fmtTgl(t.w.slice(0, 10)) + ' ' + t.w.slice(11) : '—']];
    if (t.no !== '' && t.no != null) rows.push(['No (di sheet)', t.no]);
    let actions = '';
    if (t.pending) actions = '<p class="detail-note">' + icon('cloudOff').replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-3px"') + ' Belum terkirim ke spreadsheet. Akan dikirim otomatis saat ada sinyal.</p>';
    else if (isOwner()) {
      actions = t.d
        ? '<div class="detail-actions" style="grid-template-columns:1fr"><button class="btn primary" id="d-restore">' + icon('restore') + 'Pulihkan</button></div>'
        : '<div class="detail-actions"><button class="btn outline" id="d-del" style="color:var(--out-ink)">' + icon('trash') + 'Hapus</button><button class="btn primary" id="d-edit">' + icon('edit') + 'Ubah</button></div>';
    } else actions = '<p class="detail-note">Hubungi pemilik untuk mengoreksi transaksi.</p>';
    $('#detail-panel').innerHTML = '<div class="sheet-handle"></div><div class="sheet-head"><h2>Detail</h2><button class="icon-btn" data-close aria-label="Tutup">' + icon('x') + '</button></div>' +
      '<div class="detail-top"><div class="tx-ic ' + t.j + '">' + icon(t.j === 'in' ? 'down' : 'up') + '</div><div class="muted" style="font-weight:600">' + esc(t.k) + (t.d ? ' · <span class="badge del">Dihapus</span>' : '') + '</div>' +
      '<div class="detail-amt tnum ' + t.j + '">' + rpSigned(t.n, t.j) + '</div></div>' +
      '<dl class="detail-rows" style="margin:0">' + rows.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + esc(b) + '</dd></div>').join('') + '</dl>' + actions;
    const sh = $('#sheet-detail');
    $$('[data-close]', sh).forEach((b) => (b.onclick = () => closeSheet(sh)));
    const e = $('#d-edit'); if (e) e.onclick = () => { closeSheet(sh); setTimeout(() => openForm(t), 150); };
    const dl = $('#d-del'); if (dl) dl.onclick = () => deleteTx(t);
    const rs = $('#d-restore'); if (rs) rs.onclick = () => restoreTx(t);
    openSheet(sh);
  }
  async function deleteTx(t) {
    const ok = await confirmDialog('Hapus transaksi ini?', (t.j === 'in' ? 'Pemasukan ' : 'Pengeluaran ') + rp(t.n) + ' · ' + t.k + '. Baris di spreadsheet ditandai "Dihapus" dan masih bisa dipulihkan.', 'Hapus');
    if (!ok) return;
    toast('Menghapus…', 'loading');
    try {
      const r = await api('delete', { id: t.id, j: t.j });
      replaceTx(t.id, r.tx); saveData(); closeSheet($('#sheet-detail')); renderAll();
      toast('Transaksi dihapus', 'success', { action: { label: 'Batalkan', fn: () => restoreTx(r.tx) }, duration: 5000 });
    } catch (e) { toast(e.net ? 'Perlu koneksi internet untuk menghapus.' : e.message, 'error'); }
  }
  async function restoreTx(t) {
    toast('Memulihkan…', 'loading');
    try {
      const r = await api('restore', { id: t.id, j: t.j });
      replaceTx(t.id, r.tx); saveData(); closeSheet($('#sheet-detail')); renderAll();
      toast('Transaksi dipulihkan', 'success');
    } catch (e) { toast(e.net ? 'Perlu koneksi internet.' : e.message, 'error'); }
  }

  /* ---------------- Event global ---------------- */
  function bindGlobal() {
    $$('[data-icon]').forEach((i) => { i.outerHTML = icon(i.dataset.icon); });
    $('[data-k="del"]').innerHTML = icon('backspace');
    $('[data-k="ok"]').innerHTML = icon('arrowRight');
    $('#btn-refresh').innerHTML = icon('refresh');

    $('#keypad').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const k = b.dataset.k;
      if (k === 'del') pin = pin.slice(0, -1);
      else if (k === 'ok') return submitPin();
      else if (pin.length < 8) pin += k;
      $('#pin-error').textContent = '';
      renderPin();
      if (pin.length === 6 && k !== 'del') setTimeout(() => { if (pin.length === 6) submitPin(); }, 120);
    });
    document.addEventListener('keydown', (e) => {
      if ($('#login').classList.contains('hidden')) {
        if (e.key === 'Escape') { closeSheets(); hideTip(); }
        return;
      }
      if (/^\d$/.test(e.key) && pin.length < 8) { pin += e.key; renderPin(); if (pin.length === 6) setTimeout(submitPin, 120); }
      else if (e.key === 'Backspace') { pin = pin.slice(0, -1); renderPin(); }
      else if (e.key === 'Enter') submitPin();
    });

    $('#bottomnav').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'fab') return openForm();
      if (b.dataset.view) go(b.dataset.view);
    });
    $('#btn-refresh').addEventListener('click', () => refresh({ toast: true }));
    $('#pill-queue').addEventListener('click', () => { toast('Mencoba mengirim…', 'loading'); flushQueue().then(() => toast(S.queue.length ? 'Masih belum ada sinyal. Dicoba lagi otomatis.' : 'Semua transaksi terkirim', S.queue.length ? 'warn' : 'success')); });

    // Form
    const form = $('#sheet-form');
    $$('[data-close]', form).forEach((b) => b.addEventListener('click', () => closeSheet(form)));
    $('#f-jenis').addEventListener('click', (e) => {
      const b = e.target.closest('[data-j]'); if (!b || F.mode === 'edit') return;
      F.j = b.dataset.j;
      const last = S.prefs.lastK[F.j];
      F.k = last && katList(F.j).includes(last) ? last : katList(F.j)[0];
      renderFormChips();
    });
    $('#f-kategori').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; F.k = b.dataset.k; $('#err-kategori').textContent = ''; renderFormChips(); });
    $('#f-metode').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; F.m = F.m === b.dataset.m ? '' : b.dataset.m; renderFormChips(); });
    $('#f-nominal').addEventListener('input', (e) => {
      const digits = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 13);
      e.target.value = digits ? nf.format(Number(digits)) : '';
      if (digits) $('#err-nominal').textContent = '';
    });
    $('#f-quick').addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]'); if (!b) return;
      const add = +b.dataset.add; setNominal(add ? nominalValue() + add : 0); $('#err-nominal').textContent = '';
    });
    $$('.date-quick button').forEach((b) => b.addEventListener('click', () => { $('#f-tanggal').value = addDays(todayStr(), +b.dataset.day); renderFormChips(); }));
    $('#f-tanggal').addEventListener('change', renderFormChips);
    $('#f-save').addEventListener('click', () => submitForm(false));
    $('#f-again').addEventListener('click', () => submitForm(true));
    $('#f-catatan').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitForm(false); } });

    // Sheet & tooltip
    document.addEventListener('click', (e) => { if (!e.target.closest('#trend')) hideTip(); });
    window.addEventListener('scroll', () => { $('.topbar').classList.toggle('scrolled', window.scrollY > 4); hideTip(); }, { passive: true });
    window.addEventListener('resize', debounce(() => { if (S.view === 'charts') renderCharts(); }, 250));

    // Sinkron otomatis
    window.addEventListener('online', () => { flushQueue(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && S.session) {
        if (Date.now() - S.lastSync > 60000) refresh({ silent: true }); else flushQueue();
        renderAll(); // tanggal "hari ini" ikut berganti
      }
    });
    setInterval(() => { if (S.queue.length && navigator.onLine) flushQueue(); }, 30000);
  }

  /* ---------------- Mulai ---------------- */
  function start() {
    bindGlobal();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    if (S.session) {
      const cached = store.get(LS.data, null);
      if (cached) Object.assign(S, { user: cached.user, settings: cached.settings, tx: cached.tx || [], sheetUrl: cached.sheetUrl || '', lastSync: cached.lastSync || 0 });
      // transaksi yang belum terkirim tetap tampil
      S.queue.forEach((q) => { if (!S.tx.some((t) => t.id === q.id)) S.tx.push(Object.assign({ pending: 1 }, q)); else S.tx.forEach((t) => { if (t.id === q.id) t.pending = 1; }); });
      if (!S.user) S.user = { nama: '', peran: 'pemilik' };
      enterApp();
      refresh({ silent: true });
    } else {
      setTimeout(() => showLogin(), DEMO ? 300 : 150);
    }
  }

  /* =========================================================
     MODE DEMO — server tiruan dengan data contoh toko retail
     ========================================================= */
  const Demo = (() => {
    const settings = {
      kategori: { in: ['Penjualan', 'Piutang'], out: ['Biaya Operasional', 'Gaji', 'Sewa', 'Transportasi', 'Listrik', 'Internet', 'Beban Utang', 'Order Barang', 'Pengeluaran Tak Terduga'] },
      metode: ['Tunai', 'QRIS', 'Transfer', 'Debit/Kartu']
    };
    const users = [{ nama: 'Pemilik Demo', pin: '123456', peran: 'pemilik' }, { nama: 'Kasir Demo', pin: '111111', peran: 'karyawan' }];
    const KEY = 'kasku.demo.db';
    let db = null;
    function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function seed() {
      const r = rng(47); const rows = []; let no = { in: 0, out: 0 };
      const pick = (arr) => arr[Math.floor(r() * arr.length)];
      const round = (n, s) => Math.round(n / s) * s;
      const add = (j, t, n, k, m, c, o) => { no[j]++; rows.push({ id: 'D' + rows.length.toString(36).toUpperCase() + j, j, t, n, k, m, c, o: o || 'Pemilik Demo', w: t + ' ' + pad(9 + Math.floor(r() * 11)) + ':' + pad(Math.floor(r() * 60)), d: 0, no: no[j] }); };
      const today = todayStr();
      const items = ['Kaos polos', 'Kemeja', 'Celana jeans', 'Hijab', 'Kaos kaki', 'Jaket', 'Sandal', 'Tas', 'Topi', ''];
      for (let i = 120; i >= 0; i--) {
        const t = addDays(today, -i); const d = parseYmd(t); const wknd = d.getDay() === 0 || d.getDay() === 6;
        const nSales = (wknd ? 14 : 9) + Math.floor(r() * 7) - (i === 0 ? 3 : 0);
        for (let s = 0; s < nSales; s++) {
          const x = r(); const m = x < .52 ? 'Tunai' : x < .84 ? 'QRIS' : x < .95 ? 'Transfer' : 'Debit/Kartu';
          add('in', t, round(45000 + r() * r() * 560000, 1000), 'Penjualan', m, pick(items), r() < .3 ? 'Kasir Demo' : '');
        }
        if (r() < .12) add('in', t, round(250000 + r() * 1200000, 50000), 'Piutang', 'Transfer', 'Pelunasan a.n. ' + pick(['Bu Rina', 'Pak Dedi', 'Toko Makmur']));
        if (i % 4 === 1) add('out', t, round(900000 + r() * 2600000, 50000), 'Order Barang', 'Transfer', 'Restok ' + pick(['kaos', 'celana', 'aksesoris', 'hijab']));
        if (d.getDate() === 1) { add('out', t, 2600000, 'Gaji', 'Transfer', 'Gaji Kasir'); add('out', t, 2400000, 'Gaji', 'Transfer', 'Gaji Pramuniaga'); }
        if (d.getDate() === 5) add('out', t, 3500000, 'Sewa', 'Transfer', 'Sewa kios');
        if (d.getDate() === 20) add('out', t, round(420000 + r() * 260000, 1000), 'Listrik', 'Transfer', 'Token/tagihan PLN');
        if (d.getDate() === 10) add('out', t, 385000, 'Internet', 'Transfer', 'Wifi toko');
        if (d.getDate() === 25) add('out', t, 1250000, 'Beban Utang', 'Transfer', 'Cicilan KUR');
        if (r() < .35) add('out', t, round(15000 + r() * 70000, 1000), 'Transportasi', 'Tunai', pick(['Ojek kirim barang', 'Bensin', 'Parkir']));
        if (r() < .4) add('out', t, round(10000 + r() * 140000, 1000), 'Biaya Operasional', 'Tunai', pick(['Plastik kemasan', 'Galon', 'Kebersihan', 'ATK', 'Hanger']));
        if (r() < .04) add('out', t, round(100000 + r() * 450000, 5000), 'Pengeluaran Tak Terduga', 'Tunai', pick(['Servis kipas', 'Ganti lampu', 'Iuran keamanan']));
      }
      return { tx: rows };
    }
    function load() { if (!db) { db = store.get(KEY, null); if (!db || !db.tx || db.seededFor !== todayStr()) { db = seed(); db.seededFor = todayStr(); } } return db; }
    const persist = () => store.set(KEY, db);
    const err = (m, code) => ({ ok: false, error: m, code: code });
    function who(token) { return users.find((u) => 'demo-' + u.pin === token); }
    async function handle(b) {
      await sleep(250 + Math.random() * 350);
      load();
      if (b.action === 'login') {
        const u = users.find((x) => x.pin === String(b.pin));
        return u ? { ok: true, token: 'demo-' + u.pin, user: { nama: u.nama, peran: u.peran } } : err('PIN salah.');
      }
      const u = who(b.token); if (!u) return err('Sesi berakhir. Silakan masuk lagi.', 'AUTH');
      const owner = u.peran === 'pemilik';
      const find = (id) => db.tx.find((t) => t.id === id);
      switch (b.action) {
        case 'bootstrap': {
          let tx = db.tx;
          if (!owner) tx = tx.filter((t) => t.o === u.nama && !t.d && t.w.slice(0, 10) === todayStr());
          return { ok: true, user: { nama: u.nama, peran: u.peran }, settings: settings, tx: JSON.parse(JSON.stringify(tx)), today: todayStr(), sheetUrl: '' };
        }
        case 'add': {
          const t = b.tx;
          if (!(t.n > 0)) return err('Nominal harus lebih dari 0.');
          if (!settings.kategori[t.j] || !settings.kategori[t.j].includes(t.k)) return err('Kategori tidak valid.');
          const ex = find(t.id); if (ex) return { ok: true, tx: ex, duplikat: true };
          const no = db.tx.filter((x) => x.j === t.j).reduce((m, x) => Math.max(m, x.no || 0), 0) + 1;
          const row = { id: t.id, j: t.j, t: t.t, n: t.n, k: t.k, m: t.m, c: t.c, o: u.nama, w: nowStr(), d: 0, no: no };
          db.tx.push(row); persist(); return { ok: true, tx: row };
        }
        case 'update': {
          if (!owner) return err('Hanya pemilik yang bisa mengubah transaksi.');
          const t = find(b.id); if (!t) return err('Transaksi tidak ditemukan.');
          if (!(b.tx.n > 0)) return err('Nominal harus lebih dari 0.');
          Object.assign(t, { t: b.tx.t, n: b.tx.n, k: b.tx.k, m: b.tx.m, c: b.tx.c }); persist(); return { ok: true, tx: t };
        }
        case 'delete': case 'restore': {
          if (!owner) return err('Hanya pemilik yang bisa menghapus.');
          const t = find(b.id); if (!t) return err('Transaksi tidak ditemukan.');
          t.d = b.action === 'delete' ? 1 : 0; persist(); return { ok: true, tx: t };
        }
        case 'logout': return { ok: true };
        default: return err('Aksi tidak dikenal.');
      }
    }
    return { handle };
  })();

  start();
})();
