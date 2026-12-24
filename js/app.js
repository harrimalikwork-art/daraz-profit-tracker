/* Screen code: reads and saves orders, draws the page, handles the forms. */
(function () {
  'use strict';

  const KEY = 'daraz-profit-tracker:v1';
  const LANG_KEY = 'daraz-profit-tracker:lang';
  const $ = (id) => document.getElementById(id);
  const demo = new URLSearchParams(location.search).has('demo');
  const NUMBERS = ['price', 'cost', 'discount', 'shipping', 'packaging', 'other', 'actualFees'];
  const MAY_BE_BLANK = ['cost', 'packaging', 'actualFees'];

  let lang = loadLanguage();
  let state = load();
  let editingId = null;
  let toastTimer;

  // ---------- language ----------
  function loadLanguage() {
    const asked = new URLSearchParams(location.search).get('lang');
    let saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* storage is blocked */ }
    const known = (l) => Object.prototype.hasOwnProperty.call(I18n.LANGUAGES, l);
    return [asked, saved, navigator.language.slice(0, 2)].find((l) => l && known(l)) || 'en';
  }

  const t = (key, values) => I18n.translate(lang, key, values);
  const isRtl = () => I18n.LANGUAGES[lang].dir === 'rtl';

  /** Put the current language on all fixed text. Orders are drawn by render(). */
  function applyLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = I18n.LANGUAGES[lang].dir;
    document.title = t('appTitle');
    document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
    document.querySelectorAll('[data-i18n-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((e) => { e.placeholder = t(e.dataset.i18nPlaceholder); });
    const next = lang === 'en' ? 'ur' : 'en';
    Object.assign($('btnLang'), { textContent: I18n.LANGUAGES[next].name, lang: next });
    const keep = $('fStatus').value;
    $('fStatus').replaceChildren(el('option', { value: '' }, t('allStatuses')), ...Calc.STATUSES.map((s) => el('option', { value: s }, t(s))));
    $('fStatus').value = keep;
    $('formOrder').elements.status.replaceChildren(...Calc.STATUSES.map((s) => el('option', { value: s }, t(s))));
  }

  function switchLanguage() {
    lang = lang === 'en' ? 'ur' : 'en';
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* works until the page is closed */ }
    $('toast').textContent = '';
    applyLanguage();
    render();
  }

  // ---------- storage ----------
  function emptyState() {
    return { version: 1, settings: Object.assign({}, Calc.DEFAULT_SETTINGS), settingsSaved: false, orders: [] };
  }

  function load() {
    if (demo) {
      return { version: 1, settings: Object.assign({}, Demo.settings), settingsSaved: true, orders: Demo.orders.map((o) => Object.assign({}, o)) };
    }
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      return raw ? clean(JSON.parse(raw)) : emptyState();
    } catch (e) {
      // Keep unreadable data under another key instead of overwriting it.
      try { if (raw) localStorage.setItem(KEY + ':unreadable', raw); } catch (_) { /* storage is blocked */ }
      setTimeout(() => toast(t('unreadable')), 0);
      return emptyState();
    }
  }

  /** Check data from storage or a backup file, so bad values cannot break the page. */
  function clean(data) {
    if (!data || !Array.isArray(data.orders)) throw new Error('Not a backup file');
    const s = emptyState();
    for (const k of Object.keys(s.settings)) {
      const v = Number(data.settings && data.settings[k]);
      if (Number.isFinite(v) && v >= 0) s.settings[k] = v;
    }
    s.settingsSaved = !!data.settingsSaved;
    const ids = new Set();
    s.orders = data.orders.map((o) => {
      const date = Csv.parseDate(o && o.date);
      if (!date) throw new Error('An order has no valid date');
      const n = {
        id: typeof o.id === 'string' && o.id && !ids.has(o.id) ? o.id : newId(),
        itemId: String(o.itemId || ''), orderNo: String(o.orderNo || ''), date,
        product: String(o.product || ''), sku: String(o.sku || ''), notes: String(o.notes || ''),
        qty: Math.max(1, Math.round(Number(o.qty)) || 1),
        status: Calc.STATUSES.includes(o.status) ? o.status : 'pending', damaged: !!o.damaged
      };
      for (const k of NUMBERS) {
        const v = Number(o[k]);
        n[k] = Calc.isBlank(o[k]) || !Number.isFinite(v) ? (MAY_BE_BLANK.includes(k) ? null : 0) : Math.max(0, v);
      }
      ids.add(n.id);
      return n;
    });
    return s;
  }

  function save() {
    if (demo) return true;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      toast(t('cannotSave'));
      return false;
    }
  }

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

  // ---------- helpers ----------
  function money(n) {
    const s = (n < 0 ? '-' : '') + 'Rs ' + Math.abs(n).toLocaleString('en-PK', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
    return isRtl() ? '\u2066' + s + '\u2069' : s; // keep the minus sign and Rs on the left
  }
  const tone = (n) => (n < 0 ? 'bad' : n > 0 ? 'good' : '');
  const monthName = (m) => new Date(m + '-01T00:00:00Z').toLocaleDateString(I18n.LANGUAGES[lang].dates, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  /** Build an element. Text always goes in as text, never as HTML. */
  function el(tag, props, ...children) {
    const e = Object.assign(document.createElement(tag), props || {});
    e.append(...children.filter((c) => c !== null && c !== undefined));
    return e;
  }

  function toast(text) {
    clearTimeout(toastTimer);
    $('toast').textContent = text;
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 6000);
  }

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = el('a', { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- drawing ----------
  function visibleOrders() {
    const month = $('fMonth').value, status = $('fStatus').value, q = $('fSearch').value.trim().toLowerCase();
    return state.orders
      .filter((o) => (!month || o.date.startsWith(month)) && (!status || o.status === status) &&
        (!q || [o.orderNo, o.product, o.sku].some((v) => v.toLowerCase().includes(q))))
      .sort((a, b) => b.date.localeCompare(a.date) || b.orderNo.localeCompare(a.orderNo));
  }

  function render() {
    const keep = $('fMonth').value;
    const months = [...new Set(state.orders.map((o) => o.date.slice(0, 7)))].sort().reverse();
    $('fMonth').replaceChildren(el('option', { value: '' }, t('allMonths')), ...months.map((m) => el('option', { value: m }, monthName(m))));
    $('fMonth').value = months.includes(keep) ? keep : '';

    const list = visibleOrders();
    const sum = Calc.summarise(list, state.settings);
    $('profitLabel').textContent = t(sum.profit < 0 ? 'netLoss' : 'netProfit');
    $('kProfit').textContent = money(sum.profit);
    $('kProfit').className = tone(sum.profit);
    $('kProfitNote').textContent = t(sum.margin === null ? 'profitNote' : 'profitNoteMargin', { delivered: sum.delivered, returned: sum.returned, margin: sum.margin + '%' });
    $('kRevenue').textContent = money(sum.revenue);
    $('kCost').textContent = money(sum.totalCost);
    $('kReturn').textContent = sum.returnRate === null ? t('noData') : sum.returnRate + '%';
    $('kExpected').textContent = `${money(sum.expectedProfit)} (${sum.open})`;

    renderNotices(sum);
    renderPanels(list, sum);
    renderTable(list);
  }

  function renderNotices(sum) {
    const out = [];
    const add = (text, label, action) => out.push(el('div', { className: 'notice' }, el('span', {}, text),
      label ? el('button', { type: 'button', onclick: action }, label) : null));
    if (demo) add(t('demoNotice'), t('startOwn'), () => { location.search = ''; });
    if (!state.settingsSaved && state.orders.length) add(t('feesZero'), t('setFees'), openSettings);
    if (sum.costMissing) add(t(sum.costMissing === 1 ? 'costMissingOne' : 'costMissingMany', { n: sum.costMissing }));
    $('notices').replaceChildren(...out);
  }

  function bar(name, value, max, className) {
    return el('div', { className: 'bar' }, el('span', { title: name }, name), el('span', { className: className || '' }, money(value)),
      Object.assign(el('progress', { className: value < 0 ? 'loss' : '', max: max || 1, value: Math.abs(value) }), { ariaLabel: name }));
  }

  function renderPanels(list, sum) {
    const none = (text) => el('p', { className: 'muted' }, text);
    const largest = (items) => Math.max(...items.map((x) => Math.abs(x.profit)), 0);

    const months = Calc.byMonth(list, state.settings).slice(-6);
    $('chart').replaceChildren(...(months.length ? months.map((m) => bar(monthName(m.month), m.profit, largest(months), tone(m.profit)))
      : [none(t('noProfitYet'))]));

    const costs = Object.entries(sum.breakdown).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    $('breakdown').replaceChildren(...(costs.length ? costs.map(([k, v]) => bar(t(k), v, sum.totalCost)) : [none(t('noCosts'))]));

    const products = Calc.byProduct(list, state.settings);
    // Show the best and the worst, because losing products matter most.
    const shown = products.length > 6 ? products.slice(0, 3).concat(products.slice(-3)) : products;
    $('products').replaceChildren(...(shown.length ? shown.map((p) => bar(p.product, p.profit, largest(shown), tone(p.profit)))
      : [none(t('noProfitYet'))]));
    if (products.length > 6) $('products').append(none(t('bestWorst', { n: products.length })));
  }

  function renderTable(list) {
    $('orderCount').textContent = list.length === state.orders.length ? `(${list.length})` : t('countOf', { shown: list.length, all: state.orders.length });
    $('rows').replaceChildren(...list.map((o) => {
      const r = Calc.calcOrder(o, state.settings);
      const status = el('select', { ariaLabel: t('statusOf', { order: o.orderNo }), onchange: (e) => { o.status = e.target.value; save(); render(); } },
        ...Calc.STATUSES.map((s) => el('option', { value: s, selected: s === o.status }, t(s))));
      return el('tr', {},
        el('td', { className: 'nowrap' }, o.date), el('td', {}, o.orderNo),
        el('td', {}, o.product, o.sku ? el('small', {}, o.sku) : null, r.costMissing ? el('small', { className: 'warn' }, t('costMissing')) : null),
        el('td', { className: 'n' }, String(o.qty)), el('td', { className: 'n' }, money(r.revenue)), el('td', { className: 'n' }, money(r.totalCost)),
        el('td', { className: 'n ' + (r.realised ? tone(r.profit) : 'expected') }, money(r.profit), r.realised ? null : el('small', {}, t('expected'))),
        el('td', {}, status),
        el('td', { className: 'nowrap' },
          el('button', { type: 'button', className: 'link', ariaLabel: t('editOf', { order: o.orderNo }), onclick: () => openOrder(o) }, t('edit')),
          el('button', { type: 'button', className: 'link danger', ariaLabel: t('deleteOf', { order: o.orderNo }), onclick: () => removeOrder(o) }, t('del'))));
    }));
    document.querySelector('.tablewrap').hidden = !list.length;
    $('empty').hidden = !!list.length;
    if (!list.length) {
      $('empty').replaceChildren(...(state.orders.length
        ? [el('p', {}, t('noMatch')), el('button', { type: 'button', onclick: clearFilters }, t('clearFilters'))]
        : [el('p', {}, t('noOrders')),
          el('button', { type: 'button', onclick: () => { location.search = '?demo'; } }, t('openDemo'))]));
    }
  }

  function clearFilters() {
    $('fMonth').value = ''; $('fStatus').value = ''; $('fSearch').value = '';
    render();
  }

  // ---------- order form ----------
  function readOrder() {
    const f = $('formOrder').elements;
    const o = {
      orderNo: f.orderNo.value.trim(), date: f.date.value, product: f.product.value.trim(), sku: f.sku.value.trim(),
      status: f.status.value, qty: Number(f.qty.value), damaged: f.damaged.checked, notes: f.notes.value.trim()
    };
    for (const k of NUMBERS) o[k] = f[k].value === '' ? (MAY_BE_BLANK.includes(k) ? null : 0) : Number(f[k].value);
    return o;
  }

  function showPreview() {
    const r = Calc.calcOrder(readOrder(), state.settings);
    const loss = r.profit < 0;
    const key = r.realised ? (loss ? 'previewLoss' : 'previewProfit') : (loss ? 'previewExpectedLoss' : 'previewExpectedProfit');
    $('preview').textContent = t(key, { profit: money(r.profit), sale: money(r.revenue), fees: money(r.fees), costs: money(r.totalCost) });
  }

  function openOrder(o) {
    editingId = o ? o.id : null;
    const f = $('formOrder').elements;
    $('formOrder').reset();
    $('orderTitle').textContent = t(o ? 'editOrder' : 'addOrder');
    f.packaging.placeholder = t('defaultValue', { value: state.settings.packaging });
    const v = o || { date: today(), qty: 1, status: 'pending' };
    for (const k of ['orderNo', 'date', 'product', 'sku', 'status', 'qty', 'notes', ...NUMBERS]) f[k].value = Calc.isBlank(v[k]) ? '' : v[k];
    f.damaged.checked = !!v.damaged;
    showPreview();
    $('dlgOrder').showModal();
  }

  function submitOrder(e) {
    e.preventDefault();
    const o = readOrder();
    if (!o.orderNo || !o.product) return toast(t('blankFields'));
    const old = state.orders.find((x) => x.id === editingId);
    if (old) Object.assign(old, o);
    else state.orders.push(Object.assign({ id: newId(), itemId: '' }, o));
    let copied = 0;
    if (o.sku && o.cost !== null) {
      for (const x of state.orders) if (x.sku === o.sku && x.cost === null) { x.cost = o.cost; copied++; }
    }
    $('dlgOrder').close();
    if (save()) toast(copied ? t('orderSavedCopied', { n: copied, sku: o.sku }) : t('orderSaved'));
    render();
  }

  function removeOrder(o) {
    if (!confirm(t('confirmDelete', { order: o.orderNo, product: o.product }))) return;
    state.orders = state.orders.filter((x) => x !== o);
    save();
    render();
  }

  // ---------- settings, import, export ----------
  function openSettings() {
    const f = $('formSettings').elements;
    for (const k of Object.keys(Calc.DEFAULT_SETTINGS)) f[k].value = state.settings[k];
    $('dlgSettings').showModal();
  }

  function submitSettings(e) {
    e.preventDefault();
    const f = $('formSettings').elements;
    for (const k of Object.keys(Calc.DEFAULT_SETTINGS)) state.settings[k] = Number(f[k].value);
    state.settingsSaved = true;
    $('dlgSettings').close();
    if (save()) toast(t('settingsSaved'));
    render();
  }

  async function importCsv(file) {
    const { orders, errors } = Csv.toOrders(await file.text());
    const reasons = errors.slice(0, 10).map((e) => t(e.key, e)).join('\n') + (errors.length > 10 ? '\n...' : '');
    if (!orders.length) return alert(t('nothingImported') + '\n\n' + reasons);
    const m = Csv.merge(state.orders, orders, newId);
    state.orders = m.orders;
    const saved = save();
    render();
    if (saved) toast(t('imported', m));
    if (errors.length) alert(t(errors.length === 1 ? 'skippedOne' : 'skippedMany', { n: errors.length }) + '\n\n' + reasons);
  }

  function exportCsv() {
    const list = visibleOrders();
    if (!list.length) return toast(t('nothingToExport'));
    download(`daraz-orders-${today()}.csv`, Csv.fromOrders(list, [
      { name: 'Total Costs', value: (o) => Calc.calcOrder(o, state.settings).totalCost },
      { name: 'Profit', value: (o) => Calc.calcOrder(o, state.settings).profit }
    ]), 'text/csv;charset=utf-8');
  }

  async function restore(file) {
    let next;
    try { next = clean(JSON.parse(await file.text())); } catch (e) { return alert(t('badBackup')); }
    if (state.orders.length && !confirm(t('confirmRestore', { old: state.orders.length, next: next.orders.length }))) return;
    state = next;
    $('dlgSettings').close();
    if (save()) toast(t('restored', { n: state.orders.length }));
    render();
  }

  // ---------- events ----------
  function pick(inputId, handler) {
    $(inputId).addEventListener('change', async (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try { await handler(file); } catch (err) { alert(t('unreadableFile')); }
    });
  }

  $('btnLang').addEventListener('click', switchLanguage);
  $('fMonth').addEventListener('change', render);
  $('fStatus').addEventListener('change', render);
  $('fSearch').addEventListener('input', render);
  $('btnAdd').addEventListener('click', () => openOrder(null));
  $('btnSettings').addEventListener('click', openSettings);
  $('btnImport').addEventListener('click', () => $('fileCsv').click());
  $('btnExport').addEventListener('click', exportCsv);
  $('btnBackup').addEventListener('click', () => download(`daraz-profit-backup-${today()}.json`, JSON.stringify(state, null, 2), 'application/json'));
  $('btnRestore').addEventListener('click', () => $('fileBackup').click());
  $('btnClear').addEventListener('click', () => {
    if (!confirm(t('confirmClear', { n: state.orders.length }))) return;
    state.orders = [];
    $('dlgSettings').close();
    save();
    render();
  });
  $('formOrder').addEventListener('submit', submitOrder);
  $('formOrder').addEventListener('input', showPreview);
  $('formSettings').addEventListener('submit', submitSettings);
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  pick('fileCsv', importCsv);
  pick('fileBackup', restore);
  // Another tab saved changes: show them here, so this tab does not overwrite them.
  window.addEventListener('storage', (e) => { if (e.key === KEY && !demo) { state = load(); render(); } });

  applyLanguage();
  render();
})();
