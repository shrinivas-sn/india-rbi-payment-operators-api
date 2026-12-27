'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const operators = read('operators.json');
const applications = read('applications.json');
const meta = read('meta.json');
const count = (rows, key) => rows.reduce((acc, r) => ({ ...acc, [r[key]]: (acc[r[key]] ?? 0) + 1 }), {});
const operator = (slug, category) => operators.find((o) => o.slug === slug && (!category || o.type === category));

test('row counts match the two RBI pages', () => {
  assert.equal(operators.length, 224);
  assert.equal(applications.length, 154);
  assert.deepEqual(count(operators, 'status'), {
    authorised: 165, revoked: 6, ceased: 11, surrendered: 31, cancelled: 7, cancellation_in_process: 4,
  });
  assert.deepEqual(count(applications, 'status'), { in_principle: 18, under_process: 11, returned: 117, refused: 8 });
  assert.deepEqual(count(applications, 'table'), { A: 3, B: 13, C: 102, D: 2, E: 2, F: 17, G: 9, I: 6 });
  assert.deepEqual(count(operators.filter((o) => o.type), 'type'), {
    fmi: 1, ccp: 1, retail: 1, 'mobile-net-banking': 1, bbpcu: 1, bbpou: 10, cards: 5, 'cross-border': 6, atm: 5,
    ppi: 52, pa: 72, 'white-label-atm': 5, imt: 1, treds: 4,
  });
  assert.equal(meta.counts.operators, 224);
  assert.equal(meta.counts.applications, 154);
});

test('known authorisation dates', () => {
  const date = (slug, type, system) => operator(slug, type).systems.find((s) => s.system === system).authorisationDate;
  assert.equal(date('the-clearing-corporation-of-india-ltd', 'fmi', 'Securities segment covering Govt Securities'), '11.02.2009');
  assert.equal(date('national-payments-corporation-of-india-npci', 'retail', 'Unified Payments Interface'), '24.08.2016');
  assert.equal(date('razorpay-technologies-private-limited', 'ppi', 'Prepaid Payment Instruments'), '25.10.2021');
  assert.equal(date('razorpay-payments-private-limited-formerly-razorpay-software-private-limited', 'pa', 'PA-O- ‘Razorpay’'), '19.12.2023');
  assert.equal(date('paytm-payments-services-limited', 'pa', 'PA-O'), '26.11.2025');
});

test('no duplicate rows, no empty required field, and only authorised rows have a type', () => {
  const unique = (keys) => assert.equal(new Set(keys).size, keys.length);
  unique(operators.map((o) => `${o.category}|${o.number}`));
  unique(applications.map((a) => `${a.table}|${a.number}`));
  for (const o of operators) {
    assert.match(o.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(o.name && o.category && o.systems.length && o.systems.every((s) => s.system), o.slug);
    assert.equal(o.type !== null, o.status === 'authorised', o.slug);
    assert.equal(o.status_text !== null, o.status !== 'authorised', o.slug);
    for (const s of o.systems) {
      if (o.status === 'authorised') assert.match(s.authorisationDate, /^\d\d\.\d\d\.\d{4}$/, o.slug);
      if (s.validity) assert.match(s.validity, /^Valid up ?to \d\d\.\d\d\.\d{4}$/, o.slug);
    }
  }
  for (const a of applications) {
    assert.match(a.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(a.name && a.remarks, a.slug);
    assert.ok(meta.application_tables[a.table], a.table);
  }
});

test('every mark beside a name is explained', () => {
  const marks = new Set([...operators, ...applications].flatMap((r) => r.name.normalize('NFC').match(/[^\p{ASCII}–]|[*#]/gu) ?? []));
  assert.deepEqual([...marks].sort(), Object.keys(meta.name_marks).sort());
});

test('the saved RBI files are the ones recorded in meta.json', { skip: !fs.existsSync(path.join(root, 'ingest', 'source')) }, () => {
  for (const s of meta.sources) {
    const bytes = fs.readFileSync(path.join(root, 'ingest', 'source', s.file));
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), s.sha256, s.file);
  }
});
