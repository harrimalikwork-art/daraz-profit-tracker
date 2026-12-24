const test = require('node:test');
const assert = require('node:assert/strict');
const Calc = require('../js/calc.js');

const settings = { commissionPct: 10, paymentPct: 2, feeTaxPct: 15, withholdingPct: 1, packaging: 30, returnFee: 50 };
const order = (o) => Object.assign({ date: '2026-01-05', product: 'Case', sku: 'C1', qty: 2, price: 1000, cost: 500, status: 'delivered' }, o);

test('delivered order: every cost is taken off the sale', () => {
  const r = Calc.calcOrder(order({ shipping: 20, other: 10 }), settings);
  assert.equal(r.revenue, 2000);
  assert.equal(r.fees, 276);        // 12% of 2000 = 240, plus 15% tax
  assert.equal(r.withholding, 20);
  assert.equal(r.totalCost, 1356);  // 1000 + 276 + 20 + 30 + 20 + 10
  assert.equal(r.profit, 644);
  assert.equal(r.margin, 32.2);
});

test('discount lowers the sale and the fees', () => {
  const r = Calc.calcOrder(order({ discount: 500 }), settings);
  assert.equal(r.revenue, 1500);
  assert.equal(r.fees, 207);
});

test('actual fees replace the estimate, including zero', () => {
  assert.equal(Calc.calcOrder(order({ actualFees: 300 }), settings).fees, 300);
  assert.equal(Calc.calcOrder(order({ actualFees: 0 }), settings).fees, 0);
});

test('packaging of zero on the order beats the default', () => {
  assert.equal(Calc.calcOrder(order({ packaging: 0 }), settings).packaging, 0);
});

test('returned order loses packaging, shipping and return fee', () => {
  const r = Calc.calcOrder(order({ status: 'returned', shipping: 100 }), settings);
  assert.equal(r.revenue, 0);
  assert.equal(r.profit, -180);
  assert.equal(r.margin, null);
});

test('returned and damaged order also loses the product', () => {
  assert.equal(Calc.calcOrder(order({ status: 'returned', damaged: true }), settings).profit, -1080);
});

test('cancelled order costs nothing unless other costs were entered', () => {
  assert.equal(Calc.calcOrder(order({ status: 'cancelled' }), settings).profit, 0);
  assert.equal(Calc.calcOrder(order({ status: 'cancelled', other: 25 }), settings).profit, -25);
});

test('summary keeps open orders out of realised profit', () => {
  const s = Calc.summarise([order({}), order({ status: 'shipped' }), order({ status: 'returned' })], settings);
  assert.equal(s.delivered, 1);
  assert.equal(s.open, 1);
  assert.equal(s.profit, 594);          // 674 - 80
  assert.equal(s.expectedProfit, 674);
  assert.equal(s.returnRate, 50);
});

test('missing product cost is reported', () => {
  assert.equal(Calc.summarise([order({ cost: null }), order({ cost: 0 })], settings).costMissing, 1);
});

test('empty list does not divide by zero', () => {
  const s = Calc.summarise([], settings);
  assert.equal(s.profit, 0);
  assert.equal(s.returnRate, null);
  assert.equal(s.margin, null);
});

test('groups by month and by product', () => {
  const list = [order({}), order({ date: '2025-12-01' }), order({ sku: 'X', product: 'X', price: 100 }), order({ status: 'pending' })];
  assert.deepEqual(Calc.byMonth(list, settings).map((m) => m.month), ['2025-12', '2026-01']);
  const p = Calc.byProduct(list, settings);
  assert.equal(p[0].sku, 'C1');
  assert.equal(p[0].sold, 4);
  assert.ok(p[1].profit < 0);
});
