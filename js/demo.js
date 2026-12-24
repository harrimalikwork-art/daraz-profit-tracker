/* Made-up orders for trying the app. The fee rates here are examples, not Daraz's real rates. */
(function (root) {
  'use strict';
  const rows = [
    ['2026-09-04', 'Phone Case Clear', 'CASE-01', 3, 450, 180, 'delivered'],
    ['2026-09-11', 'Desk Lamp LED', 'LAMP-01', 1, 1850, 1100, 'delivered'],
    ['2026-09-19', 'Desk Lamp LED', 'LAMP-01', 1, 1850, 1100, 'returned', true],
    ['2026-09-26', 'USB-C Cable 1m', 'CABLE-01', 2, 650, 290, 'delivered'],
    ['2026-10-02', 'Water Bottle 1L', 'BOTTLE-01', 4, 780, 410, 'delivered'],
    ['2026-10-09', 'Phone Case Clear', 'CASE-01', 2, 450, 180, 'delivered'],
    ['2026-10-17', 'USB-C Cable 1m', 'CABLE-01', 3, 650, 290, 'delivered'],
    ['2026-10-25', 'Desk Lamp LED', 'LAMP-01', 1, 1850, 1100, 'returned', true],
    ['2026-11-03', 'Phone Case Clear', 'CASE-01', 5, 450, 180, 'delivered'],
    ['2026-11-08', 'Water Bottle 1L', 'BOTTLE-01', 6, 780, 410, 'delivered'],
    ['2026-11-15', 'USB-C Cable 1m', 'CABLE-01', 1, 650, 290, 'cancelled'],
    ['2026-11-21', 'Water Bottle 1L', 'BOTTLE-01', 2, 780, 410, 'shipped'],
    ['2026-11-24', 'Phone Case Clear', 'CASE-01', 2, 450, 180, 'pending']
  ];
  root.Demo = {
    settings: { commissionPct: 10, paymentPct: 2, feeTaxPct: 15, withholdingPct: 1, packaging: 25, returnFee: 60 },
    orders: rows.map((r, i) => ({
      id: 'demo-' + i, itemId: '', orderNo: 'DEMO-' + (1001 + i), date: r[0], product: r[1], sku: r[2], qty: r[3],
      price: r[4], cost: r[5], status: r[6], damaged: !!r[7], discount: 0, packaging: null, shipping: 0, other: 0,
      actualFees: null, notes: ''
    }))
  };
})(self);
