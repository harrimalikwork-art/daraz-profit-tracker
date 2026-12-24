/* Profit and loss rules. No DOM code here, so it can be tested with Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Calc = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const STATUSES = ['pending', 'shipped', 'delivered', 'returned', 'cancelled'];

  // Fee rates start at 0 on purpose: they differ by category and change over
  // time, so each seller enters the rates shown in their own Seller Center.
  const DEFAULT_SETTINGS = {
    commissionPct: 0,
    paymentPct: 0,
    feeTaxPct: 0,
    withholdingPct: 0,
    packaging: 0,
    returnFee: 0
  };

  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const isBlank = (v) => v === null || v === undefined || v === '';
  const round2 = (n) => {
    const r = Math.round((Math.abs(n) + Number.EPSILON) * 100) / 100;
    return n < 0 && r !== 0 ? -r : r;
  };

  /**
   * Work out the result of one order.
   *  - delivered: sale, minus product cost, fees, tax and other costs
   *  - pending / shipped: same sum, but marked as expected, not realised
   *  - returned: no sale; packaging, shipping, return fee and other costs are
   *    lost, plus the product cost if the item cannot be sold again
   *  - cancelled: only "other" costs count
   */
  function calcOrder(order, settings) {
    const s = Object.assign({}, DEFAULT_SETTINGS, settings);
    const qty = Math.max(0, num(order.qty));
    const productCost = num(order.cost) * qty;
    const packaging = isBlank(order.packaging) ? num(s.packaging) : num(order.packaging);
    const shipping = num(order.shipping);
    const other = num(order.other);
    const status = STATUSES.includes(order.status) ? order.status : 'pending';
    const r = {
      status, revenue: 0, productCost: 0, fees: 0, withholding: 0,
      packaging: 0, shipping: 0, returnFee: 0, other,
      realised: ['delivered', 'returned', 'cancelled'].includes(status),
      costMissing: isBlank(order.cost) &&
        (status !== 'cancelled') && (status !== 'returned' || !!order.damaged)
    };

    if (status === 'returned') {
      r.packaging = packaging;
      r.shipping = shipping;
      r.returnFee = num(s.returnFee);
      r.fees = isBlank(order.actualFees) ? 0 : num(order.actualFees);
      if (order.damaged) r.productCost = productCost;
    } else if (status !== 'cancelled') {
      r.revenue = Math.max(0, num(order.price) * qty - num(order.discount));
      r.productCost = productCost;
      r.packaging = packaging;
      r.shipping = shipping;
      if (isBlank(order.actualFees)) {
        const base = r.revenue * (num(s.commissionPct) + num(s.paymentPct)) / 100;
        r.fees = base * (1 + num(s.feeTaxPct) / 100);
      } else {
        r.fees = num(order.actualFees);
      }
      r.withholding = r.revenue * num(s.withholdingPct) / 100;
    }

    for (const k of ['revenue', 'productCost', 'fees', 'withholding', 'packaging', 'shipping', 'returnFee', 'other']) {
      r[k] = round2(r[k]);
    }
    r.totalCost = round2(r.productCost + r.fees + r.withholding + r.packaging + r.shipping + r.returnFee + r.other);
    r.profit = round2(r.revenue - r.totalCost);
    r.margin = r.revenue > 0 ? round2((r.profit / r.revenue) * 100) : null;
    return r;
  }

  function summarise(orders, settings) {
    const t = {
      orders: orders.length, revenue: 0, totalCost: 0, profit: 0, expectedProfit: 0,
      open: 0, delivered: 0, returned: 0, cancelled: 0, costMissing: 0,
      breakdown: { productCost: 0, fees: 0, withholding: 0, packaging: 0, shipping: 0, returnFee: 0, other: 0 }
    };
    for (const o of orders) {
      const r = calcOrder(o, settings);
      if (r.costMissing) t.costMissing++;
      if (r.realised) {
        t[r.status]++;
        t.revenue += r.revenue;
        t.totalCost += r.totalCost;
        t.profit += r.profit;
        for (const k of Object.keys(t.breakdown)) t.breakdown[k] += r[k];
      } else {
        t.open++;
        t.expectedProfit += r.profit;
      }
    }
    for (const k of ['revenue', 'totalCost', 'profit', 'expectedProfit']) t[k] = round2(t[k]);
    for (const k of Object.keys(t.breakdown)) t.breakdown[k] = round2(t.breakdown[k]);
    const finished = t.delivered + t.returned;
    t.returnRate = finished ? round2((t.returned / finished) * 100) : null;
    t.margin = t.revenue > 0 ? round2((t.profit / t.revenue) * 100) : null;
    return t;
  }

  /** Realised profit per month, oldest first: [{ month: '2026-01', profit, revenue }] */
  function byMonth(orders, settings) {
    const m = new Map();
    for (const o of orders) {
      const r = calcOrder(o, settings);
      if (!r.realised || !o.date) continue;
      const key = o.date.slice(0, 7);
      const e = m.get(key) || { month: key, profit: 0, revenue: 0 };
      e.profit = round2(e.profit + r.profit);
      e.revenue = round2(e.revenue + r.revenue);
      m.set(key, e);
    }
    return [...m.values()].sort((a, b) => a.month.localeCompare(b.month));
  }

  /** Realised profit per product, best first. Grouped by SKU, or by name if there is no SKU. */
  function byProduct(orders, settings) {
    const m = new Map();
    for (const o of orders) {
      const r = calcOrder(o, settings);
      if (!r.realised) continue;
      const key = o.sku ? 'sku:' + o.sku : 'name:' + o.product;
      const e = m.get(key) || { product: o.product, sku: o.sku || '', sold: 0, returned: 0, profit: 0 };
      if (r.status === 'delivered') e.sold += num(o.qty);
      if (r.status === 'returned') e.returned += num(o.qty);
      e.profit = round2(e.profit + r.profit);
      m.set(key, e);
    }
    return [...m.values()].sort((a, b) => b.profit - a.profit);
  }

  return { STATUSES, DEFAULT_SETTINGS, calcOrder, summarise, byMonth, byProduct, round2, isBlank };
});
