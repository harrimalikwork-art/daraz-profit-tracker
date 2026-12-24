/* All words shown on screen, in English and Urdu. To add a language, copy the
   "en" block, translate it, and add it to LANGUAGES. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.I18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LANGUAGES = {
    en: { name: 'English', dir: 'ltr', dates: 'en-GB' },
    ur: { name: 'اردو', dir: 'rtl', dates: 'ur-PK-u-nu-latn' }
  };

  const TEXT = {
    en: {
      appTitle: 'Daraz Profit Tracker',
      privacy: 'Your orders stay in this browser. Nothing is uploaded.',
      addOrder: 'Add order', editOrder: 'Edit order', importCsv: 'Import CSV', exportCsv: 'Export CSV', settings: 'Fees and settings',
      filters: 'Filters', month: 'Month', allMonths: 'All months', status: 'Status', allStatuses: 'All statuses',
      search: 'Search', searchHint: 'Order number, product or SKU', summary: 'Summary',
      netProfit: 'Net profit', netLoss: 'Net loss', sales: 'Sales', totalCosts: 'Total costs', returnRate: 'Return rate',
      expectedOpen: 'Expected from open orders', noData: 'No data yet',
      profitNote: '{delivered} delivered, {returned} returned', profitNoteMargin: '{delivered} delivered, {returned} returned, {margin} margin',
      profitByMonth: 'Profit by month', moneyWent: 'Where the money went', profitByProduct: 'Profit by product',
      noProfitYet: 'Shows once an order is delivered or returned.', noCosts: 'No costs in this view.',
      bestWorst: 'Best 3 and worst 3 of {n} products.',
      orders: 'Orders', ordersTable: 'Orders table', countOf: '({shown} of {all})',
      date: 'Date', order: 'Order', product: 'Product', qty: 'Qty', sale: 'Sale', costs: 'Costs', profit: 'Profit', actions: 'Actions',
      expected: 'expected', costMissing: 'Product cost missing', edit: 'Edit', del: 'Delete',
      statusOf: 'Status of order {order}', editOf: 'Edit order {order}', deleteOf: 'Delete order {order}',
      pending: 'Pending', shipped: 'Shipped', delivered: 'Delivered', returned: 'Returned', cancelled: 'Cancelled',
      productCost: 'Product cost', fees: 'Daraz fees', withholding: 'Tax withheld', packaging: 'Packaging', shipping: 'Shipping', returnFee: 'Return costs', other: 'Other',
      footer: 'Unofficial tool, not affiliated with Daraz. Figures are estimates based on what you enter. Check them against your Daraz statement.',
      orderNumber: 'Order number', sku: 'SKU', quantity: 'Quantity', priceEach: 'Sale price, each', costEach: 'Your cost, each',
      discount: 'Discount you paid', shippingPaid: 'Shipping you paid', otherCost: 'Other cost', actualFees: 'Actual Daraz fees', estimated: 'Estimated',
      defaultValue: 'Default {value}', damaged: 'Returned item cannot be sold again', notes: 'Notes', cancel: 'Cancel', saveOrder: 'Save order',
      settingsHelp: 'Rates depend on your category and can change. Copy the current ones from your Daraz Seller Center or your account statement.',
      commissionPct: 'Commission %', paymentPct: 'Payment fee %', feeTaxPct: 'Sales tax on fees %', withholdingPct: 'Tax withheld on sales %',
      packagingEach: 'Packaging per order, Rs', returnEach: 'Cost per return, Rs',
      backup: 'Backup', backupHelp: 'Clearing your browser data also deletes your orders. Save a backup often.',
      downloadBackup: 'Download backup', restoreBackup: 'Restore backup', deleteAll: 'Delete all orders', saveSettings: 'Save settings',
      previewProfit: 'Profit: {profit}. Sale {sale}, Daraz fees {fees}, all costs {costs}.',
      previewLoss: 'Loss: {profit}. Sale {sale}, Daraz fees {fees}, all costs {costs}.',
      previewExpectedProfit: 'Expected profit: {profit}. Sale {sale}, Daraz fees {fees}, all costs {costs}.',
      previewExpectedLoss: 'Expected loss: {profit}. Sale {sale}, Daraz fees {fees}, all costs {costs}.',
      demoNotice: 'Demo with made-up orders and example fee rates. Changes are not saved.', startOwn: 'Start with my own orders',
      feesZero: 'Daraz fees are set to 0%, so profit looks higher than it is.', setFees: 'Set fees',
      costMissingOne: '1 order has no product cost, so profit looks higher than it is. Edit it and add the cost.',
      costMissingMany: '{n} orders have no product cost, so profit looks higher than it is. Edit one order and the cost is copied to others with the same SKU.',
      noMatch: 'No orders match these filters.', clearFilters: 'Clear filters',
      noOrders: 'No orders yet. Add one, import a CSV file, or look around with made-up data.', openDemo: 'Open the demo',
      unreadable: 'Saved orders could not be read. Restore a backup from Fees and settings.',
      cannotSave: 'Could not save in this browser. Download a backup now so you do not lose changes.',
      blankFields: 'Order number and product cannot be blank.',
      orderSaved: 'Order saved.', orderSavedCopied: 'Order saved. Cost copied to {n} more with SKU {sku}.',
      confirmDelete: 'Delete order {order} ({product})? This cannot be undone.', settingsSaved: 'Settings saved. All orders were recalculated.',
      nothingImported: 'Nothing was imported.', imported: '{added} added, {updated} status updated, {unchanged} already saved.',
      skippedOne: '1 row was skipped:', skippedMany: '{n} rows were skipped:', nothingToExport: 'There are no orders to export.',
      badBackup: 'This is not a valid backup file. Nothing was changed.', confirmRestore: 'Replace your {old} orders with {next} from this backup?',
      restored: '{n} orders restored.', unreadableFile: 'The file could not be read.',
      confirmClear: 'Delete all {n} orders? This cannot be undone. Download a backup first if you may need them.',
      errEmpty: 'The file has no order rows.', errColumns: 'Missing column: {value}', errOrderNo: 'Row {line}: no order number',
      errDate: 'Row {line}: date "{value}" not understood', errPrice: 'Row {line}: price "{value}" is not valid',
      errStatus: 'Row {line}: status "{value}" not recognised', errQty: 'Row {line}: quantity "{value}" is not valid'
    },
    ur: {
      appTitle: 'دراز پرافٹ ٹریکر',
      privacy: 'آپ کے آرڈرز اسی براؤزر میں رہتے ہیں۔ کچھ بھی اپ لوڈ نہیں ہوتا۔',
      addOrder: 'آرڈر شامل کریں', editOrder: 'آرڈر تبدیل کریں', importCsv: 'CSV امپورٹ کریں', exportCsv: 'CSV ایکسپورٹ کریں', settings: 'فیس اور سیٹنگز',
      filters: 'فلٹرز', month: 'مہینہ', allMonths: 'تمام مہینے', status: 'اسٹیٹس', allStatuses: 'تمام اسٹیٹس',
      search: 'تلاش', searchHint: 'آرڈر نمبر، پروڈکٹ یا SKU', summary: 'خلاصہ',
      netProfit: 'خالص منافع', netLoss: 'خالص نقصان', sales: 'فروخت', totalCosts: 'کل اخراجات', returnRate: 'واپسی کی شرح',
      expectedOpen: 'جاری آرڈرز سے متوقع منافع', noData: 'ابھی ڈیٹا نہیں',
      profitNote: '{delivered} ڈیلیور، {returned} واپس', profitNoteMargin: '{delivered} ڈیلیور، {returned} واپس، منافع کی شرح {margin}',
      profitByMonth: 'ماہانہ منافع', moneyWent: 'پیسہ کہاں گیا', profitByProduct: 'ہر پروڈکٹ کا منافع',
      noProfitYet: 'آرڈر ڈیلیور یا واپس ہونے کے بعد یہاں نظر آئے گا۔', noCosts: 'یہاں کوئی خرچ نہیں۔',
      bestWorst: '{n} پروڈکٹس میں سے 3 بہترین اور 3 کمزور ترین۔',
      orders: 'آرڈرز', ordersTable: 'آرڈرز کی فہرست', countOf: '({all} میں سے {shown})',
      date: 'تاریخ', order: 'آرڈر', product: 'پروڈکٹ', qty: 'تعداد', sale: 'فروخت', costs: 'اخراجات', profit: 'منافع', actions: 'اختیارات',
      expected: 'متوقع', costMissing: 'پروڈکٹ کی لاگت درج نہیں', edit: 'تبدیل کریں', del: 'حذف کریں',
      statusOf: 'آرڈر {order} کا اسٹیٹس', editOf: 'آرڈر {order} تبدیل کریں', deleteOf: 'آرڈر {order} حذف کریں',
      pending: 'زیرِ التوا', shipped: 'روانہ', delivered: 'ڈیلیور', returned: 'واپس', cancelled: 'منسوخ',
      productCost: 'پروڈکٹ کی لاگت', fees: 'دراز فیس', withholding: 'کٹا ہوا ٹیکس', packaging: 'پیکنگ', shipping: 'شپنگ', returnFee: 'واپسی کا خرچ', other: 'دیگر',
      footer: 'یہ غیر سرکاری ٹول ہے اور اس کا دراز سے کوئی تعلق نہیں۔ یہ اعداد آپ کی درج کردہ معلومات پر مبنی اندازے ہیں۔ انہیں اپنی دراز اسٹیٹمنٹ سے ملا لیں۔',
      orderNumber: 'آرڈر نمبر', sku: 'SKU', quantity: 'تعداد', priceEach: 'فی عدد قیمتِ فروخت', costEach: 'فی عدد آپ کی لاگت',
      discount: 'آپ کا دیا ہوا ڈسکاؤنٹ', shippingPaid: 'آپ کی ادا کردہ شپنگ', otherCost: 'دیگر خرچ', actualFees: 'دراز کی اصل فیس', estimated: 'اندازاً',
      defaultValue: 'پہلے سے طے شدہ {value}', damaged: 'واپس آئی چیز دوبارہ فروخت نہیں ہو سکتی', notes: 'نوٹس', cancel: 'رہنے دیں', saveOrder: 'آرڈر محفوظ کریں',
      settingsHelp: 'فیس کی شرح کیٹیگری کے حساب سے مختلف ہوتی ہے اور بدل سکتی ہے۔ موجودہ شرح اپنے دراز سیلر سینٹر یا اکاؤنٹ اسٹیٹمنٹ سے دیکھ کر لکھیں۔',
      commissionPct: 'کمیشن %', paymentPct: 'پیمنٹ فیس %', feeTaxPct: 'فیس پر سیلز ٹیکس %', withholdingPct: 'فروخت پر کٹنے والا ٹیکس %',
      packagingEach: 'فی آرڈر پیکنگ، روپے', returnEach: 'فی واپسی خرچ، روپے',
      backup: 'بیک اپ', backupHelp: 'براؤزر کا ڈیٹا صاف کرنے سے آپ کے آرڈرز بھی حذف ہو جاتے ہیں۔ بیک اپ باقاعدگی سے محفوظ کریں۔',
      downloadBackup: 'بیک اپ ڈاؤن لوڈ کریں', restoreBackup: 'بیک اپ بحال کریں', deleteAll: 'تمام آرڈرز حذف کریں', saveSettings: 'سیٹنگز محفوظ کریں',
      previewProfit: 'منافع: {profit}۔ فروخت {sale}، دراز فیس {fees}، کل اخراجات {costs}۔',
      previewLoss: 'نقصان: {profit}۔ فروخت {sale}، دراز فیس {fees}، کل اخراجات {costs}۔',
      previewExpectedProfit: 'متوقع منافع: {profit}۔ فروخت {sale}، دراز فیس {fees}، کل اخراجات {costs}۔',
      previewExpectedLoss: 'متوقع نقصان: {profit}۔ فروخت {sale}، دراز فیس {fees}، کل اخراجات {costs}۔',
      demoNotice: 'یہ فرضی آرڈرز اور مثالی فیس کے ساتھ ڈیمو ہے۔ تبدیلیاں محفوظ نہیں ہوتیں۔', startOwn: 'اپنے آرڈرز سے شروع کریں',
      feesZero: 'دراز فیس 0% پر ہے، اس لیے منافع اصل سے زیادہ نظر آ رہا ہے۔', setFees: 'فیس درج کریں',
      costMissingOne: '1 آرڈر میں پروڈکٹ کی لاگت درج نہیں، اس لیے منافع اصل سے زیادہ نظر آ رہا ہے۔ آرڈر کھول کر لاگت لکھیں۔',
      costMissingMany: '{n} آرڈرز میں پروڈکٹ کی لاگت درج نہیں، اس لیے منافع اصل سے زیادہ نظر آ رہا ہے۔ ایک آرڈر میں لاگت لکھیں تو اسی SKU کے باقی آرڈرز میں بھی آ جائے گی۔',
      noMatch: 'ان فلٹرز کے مطابق کوئی آرڈر نہیں۔', clearFilters: 'فلٹرز صاف کریں',
      noOrders: 'ابھی کوئی آرڈر نہیں۔ آرڈر شامل کریں، CSV فائل امپورٹ کریں، یا فرضی ڈیٹا کے ساتھ دیکھیں۔', openDemo: 'ڈیمو کھولیں',
      unreadable: 'محفوظ آرڈرز پڑھے نہیں جا سکے۔ فیس اور سیٹنگز سے بیک اپ بحال کریں۔',
      cannotSave: 'اس براؤزر میں محفوظ نہیں ہو سکا۔ ابھی بیک اپ ڈاؤن لوڈ کریں تاکہ تبدیلیاں ضائع نہ ہوں۔',
      blankFields: 'آرڈر نمبر اور پروڈکٹ خالی نہیں چھوڑ سکتے۔',
      orderSaved: 'آرڈر محفوظ ہو گیا۔', orderSavedCopied: 'آرڈر محفوظ ہو گیا۔ SKU {sku} کے مزید {n} آرڈرز میں لاگت لکھ دی گئی۔',
      confirmDelete: 'آرڈر {order} ({product}) حذف کریں؟ یہ واپس نہیں آ سکے گا۔', settingsSaved: 'سیٹنگز محفوظ ہو گئیں۔ تمام آرڈرز کا حساب دوبارہ لگا دیا گیا۔',
      nothingImported: 'کچھ امپورٹ نہیں ہوا۔', imported: '{added} شامل ہوئے، {updated} کا اسٹیٹس بدلا، {unchanged} پہلے سے محفوظ تھے۔',
      skippedOne: '1 قطار چھوڑ دی گئی:', skippedMany: '{n} قطاریں چھوڑ دی گئیں:', nothingToExport: 'ایکسپورٹ کے لیے کوئی آرڈر نہیں۔',
      badBackup: 'یہ درست بیک اپ فائل نہیں۔ کچھ تبدیل نہیں ہوا۔', confirmRestore: 'آپ کے {old} آرڈرز ہٹا کر اس بیک اپ کے {next} آرڈرز رکھ دیں؟',
      restored: '{n} آرڈرز بحال ہو گئے۔', unreadableFile: 'فائل پڑھی نہیں جا سکی۔',
      confirmClear: 'تمام {n} آرڈرز حذف کریں؟ یہ واپس نہیں آ سکیں گے۔ اگر ضرورت پڑ سکتی ہے تو پہلے بیک اپ ڈاؤن لوڈ کریں۔',
      errEmpty: 'فائل میں آرڈر کی کوئی قطار نہیں۔', errColumns: 'یہ کالم موجود نہیں: {value}', errOrderNo: 'قطار {line}: آرڈر نمبر نہیں ہے',
      errDate: 'قطار {line}: تاریخ "{value}" سمجھ نہیں آئی', errPrice: 'قطار {line}: قیمت "{value}" درست نہیں',
      errStatus: 'قطار {line}: اسٹیٹس "{value}" پہچانا نہیں گیا', errQty: 'قطار {line}: تعداد "{value}" درست نہیں'
    }
  };

  /** Text for a key. In right-to-left languages, inserted values are isolated so numbers and names keep their order. */
  function translate(lang, key, values) {
    const rtl = LANGUAGES[lang].dir === 'rtl';
    return TEXT[lang][key].replace(/\{(\w+)\}/g, (_, k) => (rtl ? '\u2068' + values[k] + '\u2069' : String(values[k])));
  }

  return { LANGUAGES, TEXT, translate };
});
