const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I18n = require('../js/i18n.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const slots = (s) => (s.match(/\{\w+\}/g) || []).sort();

test('every language has the same keys and the same {values}', () => {
  for (const lang of Object.keys(I18n.LANGUAGES)) {
    assert.deepEqual(Object.keys(I18n.TEXT[lang]).sort(), Object.keys(I18n.TEXT.en).sort(), lang);
    for (const [k, v] of Object.entries(I18n.TEXT[lang])) {
      assert.ok(v.trim(), `${lang}.${k} is empty`);
      assert.deepEqual(slots(v), slots(I18n.TEXT.en[k]), `${lang}.${k}`);
    }
  }
});

test('every key used by the page exists', () => {
  const html = [...read('index.html').matchAll(/data-i18n(?:-\w+)?="(\w+)"/g)].map((m) => m[1]);
  const app = [...read('js/app.js').matchAll(/\bt\('(\w+)'/g)].map((m) => m[1]);
  const csv = [...read('js/csv.js').matchAll(/key: '(\w+)'/g)].map((m) => m[1]);
  assert.ok(html.length > 40 && app.length > 30 && csv.length > 5);
  for (const k of [...html, ...app, ...csv]) assert.ok(I18n.TEXT.en[k], 'missing text: ' + k);
});

test('the English in index.html matches the English text', () => {
  for (const [, key, text] of read('index.html').matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g)) {
    assert.equal(text.trim(), I18n.TEXT.en[key]);
  }
});

test('values are filled in, and isolated in Urdu', () => {
  assert.equal(I18n.translate('en', 'restored', { n: 5 }), '5 orders restored.');
  assert.ok(I18n.translate('ur', 'restored', { n: 5 }).includes('\u20685\u2069'));
});
