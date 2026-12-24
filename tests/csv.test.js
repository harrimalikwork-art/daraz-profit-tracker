const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Csv = require('../js/csv.js');

const ids = () => { let n = 0; return () => 'id' + ++n; };

test('parses quotes, commas, line breaks and a BOM', () => {
  assert.deepEqual(Csv.parse('\uFEFFa,b\r\n"x, ""y""","1\n2"\r\n'), [['a', 'b'], ['x, "y"', '1\n2']]);
});

test('detects semicolon files', () => {
  assert.deepEqual(Csv.parse('a;b\n1;2'), [['a', 'b'], ['1', '2']]);
});

test('reads money and dates in common formats', () => {
  assert.equal(Csv.parseMoney('Rs. 1,299.50'), 1299.5);
  assert.equal(Csv.parseMoney(''), null);
  assert.equal(Csv.parseDate('24/12/2026'), '2026-12-24');
  assert.equal(Csv.parseDate('24 Dec 2026 10:15'), '2026-12-24');
  assert.equal(Csv.parseDate('2026-12-24 10:15'), '2026-12-24');
  assert.equal(Csv.parseDate('31/02/2026'), '');
});

test('maps statuses, and does not guess unknown ones', () => {
  assert.equal(Csv.parseStatus('Delivered'), 'delivered');
  assert.equal(Csv.parseStatus('ready_to_ship'), 'pending');
  assert.equal(Csv.parseStatus('Shipped'), 'shipped');
  assert.equal(Csv.parseStatus('Failed Delivery'), 'returned');
  assert.equal(Csv.parseStatus('canceled'), 'cancelled');
  assert.equal(Csv.parseStatus('not delivered yet'), null);
});

test('bad rows are reported and good rows are kept', () => {
  const r = Csv.toOrders('Order Number,Date,Product,Price,Status\n1,2026-01-01,A,100,delivered\n2,soon,B,100,delivered\n3,2026-01-01,C,abc,');
  assert.equal(r.orders.length, 1);
  assert.deepEqual(r.errors.map((e) => [e.key, e.line]), [['errDate', 3], ['errPrice', 4]]);
});

test('missing columns are named', () => {
  assert.deepEqual(Csv.toOrders('Order Number,Date\n1,2026-01-01').errors, [{ key: 'errColumns', value: 'Product, Unit Price' }]);
});

test('importing the same file twice adds nothing and keeps typed costs', () => {
  const text = 'Order Number,Date,Product,SKU,Price,Status\n1,2026-01-01,A,S,100,shipped\n1,2026-01-01,A,S,100,shipped';
  const first = Csv.merge([], Csv.toOrders(text).orders, ids());
  assert.equal(first.added, 2); // two units of one order are two rows
  first.orders[0].cost = 40;
  const again = Csv.merge(first.orders, Csv.toOrders(text.replace(/shipped/g, 'delivered')).orders, ids());
  assert.equal(again.added, 0);
  assert.equal(again.updated, 2);
  assert.equal(again.orders[0].cost, 40);
  assert.equal(again.orders[0].status, 'delivered');
});

test('new orders take the known cost of the same SKU', () => {
  const r = Csv.merge([{ id: 'a', orderNo: '1', sku: 'S', product: 'A', cost: 40 }],
    Csv.toOrders('Order Number,Date,Product,SKU,Price\n2,2026-01-01,A,S,100').orders, ids());
  assert.equal(r.orders[1].cost, 40);
});

test('export can be imported again and blocks formulas', () => {
  const o = Csv.toOrders('Order Number,Date,Product,Price\n1,2026-01-01,"=HYPERLINK(""x"")",100').orders;
  const out = Csv.fromOrders(o);
  assert.ok(out.includes("'=HYPERLINK"));
  assert.deepEqual(Csv.toOrders(out).orders, o);
});

test('the sample file in the repository imports cleanly', () => {
  const r = Csv.toOrders(fs.readFileSync(path.join(__dirname, '..', 'sample-orders.csv'), 'utf8'));
  assert.deepEqual(r.errors, []);
  assert.equal(r.orders.length, 6);
});
