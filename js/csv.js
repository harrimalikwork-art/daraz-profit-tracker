/* CSV reading and writing. No DOM code here, so it can be tested with Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Csv = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Column names we accept, compared in lower case without spaces or symbols.
  // To support another export, add its column name here.
  const ALIASES = {
    itemId: ['orderitemid'],
    orderNo: ['orderno', 'ordernumber', 'orderid', 'order'],
    date: ['date', 'orderdate', 'createtime', 'createdat', 'created'],
    product: ['product', 'productname', 'itemname', 'item'],
    sku: ['sku', 'sellersku'],
    qty: ['qty', 'quantity'],
    price: ['price', 'unitprice', 'saleprice', 'sellingprice'],
    discount: ['discount', 'sellerdiscount', 'sellerdiscounttotal'],
    cost: ['cost', 'unitcost', 'productcost', 'costprice'],
    packaging: ['packaging', 'packagingcost'],
    shipping: ['shipping', 'shippingcost', 'sellershipping'],
    other: ['other', 'othercost', 'othercosts'],
    actualFees: ['actualfees', 'feescharged'],
    damaged: ['damaged', 'notresellable'],
    status: ['status', 'orderstatus'],
    notes: ['notes', 'note']
  };
  const EXPORT_COLUMNS = ['itemId', 'orderNo', 'date', 'product', 'sku', 'qty', 'price', 'discount',
    'cost', 'packaging', 'shipping', 'other', 'actualFees', 'damaged', 'status', 'notes'];
  const EXPORT_NAMES = { itemId: 'Order Item ID', orderNo: 'Order Number', date: 'Date', product: 'Product',
    sku: 'SKU', qty: 'Quantity', price: 'Unit Price', discount: 'Discount', cost: 'Unit Cost',
    packaging: 'Packaging', shipping: 'Shipping', other: 'Other Cost', actualFees: 'Actual Fees',
    damaged: 'Damaged', status: 'Status', notes: 'Notes' };

  const norm = (h) => String(h).toLowerCase().replace(/[^a-z0-9]/g, '');

  function parse(text) {
    text = String(text).replace(/^\uFEFF/, '');
    const first = text.split(/\r?\n/, 1)[0];
    const count = (d) => first.split(d).length;
    const delim = [',', ';', '\t'].sort((a, b) => count(b) - count(a))[0];
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"' && cell === '') quoted = true;
      else if (c === delim) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim() !== ''));
  }

  /** "Rs. 1,299.50" -> 1299.5. Returns null when there is no number. */
  function parseMoney(v) {
    const m = String(v == null ? '' : v).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : null;
  }

  /** Accepts 2026-12-24, 24/12/2026 (day first) and "24 Dec 2026 10:15". Returns YYYY-MM-DD or ''. */
  function parseDate(v) {
    const s = String(v == null ? '' : v).trim();
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    let y, m, d, x;
    if ((x = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/))) [y, m, d] = [+x[1], +x[2], +x[3]];
    else if ((x = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/))) [y, m, d] = [+x[3], +x[2], +x[1]];
    else if ((x = s.match(/^(\d{1,2})[ -]([a-z]{3})[a-z]*[ ,-]+(\d{4})/i))) {
      [y, m, d] = [+x[3], months.indexOf(x[2].toLowerCase()) + 1, +x[1]];
    } else return '';
    const t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return '';
    return t.toISOString().slice(0, 10);
  }

  /** Map a marketplace status to one of ours. Returns null if it is not recognised. */
  function parseStatus(v) {
    const s = norm(v || '');
    if (!s) return 'pending';
    if (/return|failed|refund/.test(s)) return 'returned';
    if (/cancel/.test(s)) return 'cancelled';
    if (/ship|transit/.test(s) && !/ready|toship/.test(s)) return 'shipped';
    if (/^(delivered|completed|confirmed)$/.test(s)) return 'delivered';
    if (/pending|unpaid|ready|toship|packed|processing/.test(s)) return 'pending';
    return null;
  }

  /** Turn CSV text into orders. Returns { orders, errors, missing }.
   *  Each error is { key, line, value }, where key names a text in i18n.js. */
  function toOrders(text) {
    const rows = parse(text);
    if (rows.length < 2) return { orders: [], errors: [{ key: 'errEmpty' }], missing: [] };
    const headers = rows[0].map(norm);
    const col = {};
    for (const [field, names] of Object.entries(ALIASES)) {
      for (const n of names) {
        const i = headers.indexOf(n);
        if (i !== -1) { col[field] = i; break; }
      }
    }
    const missing = ['orderNo', 'date', 'product', 'price'].filter((f) => col[f] === undefined);
    if (missing.length) {
      return { orders: [], errors: [{ key: 'errColumns', value: missing.map((f) => EXPORT_NAMES[f]).join(', ') }], missing };
    }
    const orders = [], errors = [];
    rows.slice(1).forEach((r, i) => {
      const get = (f) => {
        const s = col[f] === undefined ? '' : String(r[col[f]] || '').trim();
        return s.replace(/^'(?=[=+\-@])/, ''); // undo the export safety quote
      };
      const line = i + 2;
      const date = parseDate(get('date')), price = parseMoney(get('price')), status = parseStatus(get('status'));
      if (!get('orderNo')) return errors.push({ key: 'errOrderNo', line });
      if (!date) return errors.push({ key: 'errDate', line, value: get('date') });
      if (price === null || price < 0) return errors.push({ key: 'errPrice', line, value: get('price') });
      if (!status) return errors.push({ key: 'errStatus', line, value: get('status') });
      const qty = get('qty') === '' ? 1 : parseMoney(get('qty'));
      if (!Number.isInteger(qty) || qty < 1) return errors.push({ key: 'errQty', line, value: get('qty') });
      orders.push({
        itemId: get('itemId'), orderNo: get('orderNo'), date, product: get('product') || '(no name)', sku: get('sku'),
        qty, price, discount: Math.abs(parseMoney(get('discount')) || 0),
        cost: parseMoney(get('cost')), packaging: parseMoney(get('packaging')),
        shipping: parseMoney(get('shipping')) || 0, other: parseMoney(get('other')) || 0,
        actualFees: parseMoney(get('actualFees')),
        damaged: /^(yes|true|1)$/i.test(get('damaged')), status, notes: get('notes')
      });
    });
    return { orders, errors, missing: [] };
  }

  /**
   * Add imported orders to the saved list. An order already saved only has its
   * status updated, so costs typed by the seller are never overwritten. The
   * same order can hold several identical rows, so matches are used up in turn.
   */
  function merge(existing, incoming, newId) {
    const key = (o) => (o.itemId ? 'i:' + o.itemId : 'o:' + [o.orderNo, o.sku, o.product].join('|'));
    const waiting = new Map();
    const result = existing.map((o) => Object.assign({}, o));
    const lastCost = new Map();
    for (const o of result) {
      if (!waiting.has(key(o))) waiting.set(key(o), []);
      waiting.get(key(o)).push(o);
      if (o.sku && o.cost !== null && o.cost !== undefined && o.cost !== '') lastCost.set(o.sku, o.cost);
    }
    let added = 0, updated = 0, unchanged = 0;
    const seenItems = new Set();
    for (const o of incoming) {
      if (o.itemId && seenItems.has(o.itemId)) { unchanged++; continue; }
      if (o.itemId) seenItems.add(o.itemId);
      const match = (waiting.get(key(o)) || []).shift();
      if (match) {
        if (match.status !== o.status) { match.status = o.status; updated++; } else unchanged++;
        continue;
      }
      const n = Object.assign({}, o, { id: newId() });
      if (n.cost === null && n.sku && lastCost.has(n.sku)) n.cost = lastCost.get(n.sku);
      result.push(n);
      added++;
    }
    return { orders: result, added, updated, unchanged };
  }

  function escapeCell(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number') return String(v);
    let s = typeof v === 'boolean' ? (v ? 'yes' : '') : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheets running it as a formula
    return /[",;\t\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  /** extra: optional [{ name, value(order) }] columns, such as the profit. */
  function fromOrders(orders, extra) {
    extra = extra || [];
    const lines = [EXPORT_COLUMNS.map((c) => EXPORT_NAMES[c]).concat(extra.map((e) => e.name)).join(',')];
    for (const o of orders) {
      lines.push(EXPORT_COLUMNS.map((c) => escapeCell(o[c])).concat(extra.map((e) => escapeCell(e.value(o)))).join(','));
    }
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  return { parse, parseMoney, parseDate, parseStatus, toOrders, merge, fromOrders };
});
