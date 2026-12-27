'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createApp } = require('../src/app');
const examples = require('./examples.json');

const ROUTES = ['/v1/operators', '/v1/operators/paytm-payments-services-limited', '/v1/applications', '/v1/types', '/v1/meta'];

async function withServer(options, run) {
  const { app } = createApp({ quiet: true, rateLimit: false, today: () => '2026-12-27', ...options });
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p) => {
    const res = await fetch(base + p, { headers: { Accept: 'application/json' } });
    return { status: res.status, headers: res.headers, body: await res.json() };
  };
  try {
    await run(get);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

test('root and health answer 200, keyless, CORS open, never cached', () =>
  withServer({}, async (get) => {
    for (const p of ['/', '/health']) {
      const r = await get(p);
      assert.equal(r.status, 200);
      assert.equal(r.body.data.status, 'operational');
      assert.equal(r.headers.get('access-control-allow-origin'), '*');
      assert.equal(r.headers.get('cache-control'), 'no-store');
      assert.ok(r.body.meta.attribution);
    }
  }));

test('the documented example answers are exact', () =>
  withServer({}, async (get) => {
    assert.equal(Object.keys(examples).length, 4);
    for (const [url, expected] of Object.entries(examples)) {
      const r = await get(url);
      assert.equal(r.status, 200, url);
      assert.deepEqual(r.body, expected, url);
    }
  }));

test('known authorisation dates', () =>
  withServer({}, async (get) => {
    const known = [
      ['clearing corporation', 'Securities segment covering Govt Securities', '11.02.2009'],
      ['national payments corporation', 'Unified Payments Interface', '24.08.2016'],
      ['razorpay technologies', 'Prepaid Payment Instruments', '25.10.2021'],
      ['razorpay payments', 'PA-O- ‘Razorpay’', '19.12.2023'],
      ['paytm payments services', 'PA-O', '26.11.2025'],
    ];
    for (const [q, system, date] of known) {
      const r = await get(`/v1/operators?q=${encodeURIComponent(q)}`);
      const systems = r.body.data.flatMap((o) => o.systems);
      assert.equal(systems.find((s) => s.system === system)?.authorisationDate, date, q);
    }
  }));

test('successful /v1 answers are cached for a day, errors are not', () =>
  withServer({}, async (get) => {
    for (const p of ROUTES) assert.match((await get(p)).headers.get('cache-control'), /s-maxage=86400/, p);
    for (const p of ['/v1/operators/nobody', '/v1/operators?q=a', '/v1/nothing', '/nothing']) {
      assert.equal((await get(p)).headers.get('cache-control'), 'no-store', p);
    }
    const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'vercel.json'), 'utf8'));
    assert.ok(!vercel.headers.some((h) => h.source.startsWith('/v1')), 'vercel.json must not override the app cache headers');
  }));

test('an unknown parameter is refused on every route', () =>
  withServer({}, async (get) => {
    const valid = {
      '/v1/operators': ['q', 'type', 'status', 'limit', 'offset'],
      '/v1/applications': ['q', 'status', 'limit', 'offset'],
    };
    for (const p of ROUTES) {
      const r = await get(`${p}?foo=1`);
      assert.equal(r.status, 400, p);
      assert.deepEqual(r.body, {
        success: false,
        error: { code: 'INVALID_PARAM', message: 'Unknown parameter "foo".', valid_parameters: valid[p] ?? [] },
      }, p);
    }
    assert.equal((await get('/v1/applications?type=pa')).status, 400);
  }));

test('no /v1 answer carries a link', () =>
  withServer({}, async (get) => {
    for (const p of [...ROUTES, '/v1/operators?limit=300', '/v1/applications?limit=300']) {
      assert.doesNotMatch(JSON.stringify((await get(p)).body), /https?:|rbi\.org/, p);
    }
  }));

test('filters and paging', () =>
  withServer({}, async (get) => {
    const all = (await get('/v1/operators')).body;
    assert.equal(all.meta.total, 224);
    assert.equal(all.data.length, 50);
    assert.equal(all.meta.left_out, undefined);
    assert.equal((await get('/v1/operators?limit=300')).body.data.length, 224);
    assert.deepEqual((await get('/v1/operators?limit=1&offset=1')).body.data, [all.data[1]]);
    assert.equal((await get('/v1/operators?offset=1000')).body.data.length, 0);
    assert.equal((await get('/v1/operators?type=pa')).body.meta.total, 72);
    assert.equal((await get('/v1/operators?status=%20Revoked%20')).body.meta.total, 6);
    assert.equal((await get('/v1/applications')).body.meta.total, 154);
    assert.equal((await get('/v1/applications?status=in_principle')).body.meta.total, 18);
    const typed = (await get('/v1/operators?q=tata&type=ppi')).body;
    assert.equal(typed.meta.total, 0);
    assert.equal(typed.meta.left_out, 3);
    assert.match(typed.meta.left_out_reason, /not authorised/);
    assert.equal((await get('/v1/operators?type=pa&status=authorised')).body.meta.left_out, 0);
  }));

test('search finds spaced, joined, abbreviated and upper-case names', () =>
  withServer({}, async (get) => {
    const names = async (q) => (await get(`/v1/operators?q=${encodeURIComponent(q)}`)).body.data.map((o) => o.name);
    assert.ok((await names('Pay tm')).includes('Paytm Payments Services Limited'));
    assert.equal((await names('Razor pay')).length, 2);
    assert.equal((await names('  RAZORPAY  ')).length, 2);
    assert.equal((await names('india ideas')).length, 2);
    assert.deepEqual(await names('hitachi pvt ltd'), ['Hitachi Payment Services Pvt. Ltd.', 'Hitachi Payment Services Private Limited']);
    assert.deepEqual(await names('hitachi private limited'), await names('hitachi pvt ltd'));
  }));

test('an empty result says it is not proof, and counts the other list', () =>
  withServer({}, async (get) => {
    for (const q of ['zzzz', 'पेटीएम', '(.*', '..', '%']) {
      const r = await get(`/v1/operators?q=${encodeURIComponent(q)}`.replace('q=%25', 'q=%25%25'));
      assert.equal(r.status, 200, q);
      assert.deepEqual(r.body.data, [], q);
      assert.match(r.body.meta.note, /does not prove a company is unauthorised/);
    }
    const instamojo = (await get('/v1/operators?q=instamojo')).body;
    assert.equal(instamojo.meta.total, 0);
    assert.equal(instamojo.meta.also_in_other_list, 1);
  }));

test('marks and passed validity dates are explained only where they apply', () =>
  withServer({}, async (get) => {
    const ezetap = (await get('/v1/applications?q=ezetap')).body;
    assert.equal(ezetap.data[0].status, 'returned');
    assert.deepEqual(ezetap.meta.name_marks, { Ω: 'Application was withdrawn by this entity.' });
    assert.ok((await get('/v1/operators?q=npci')).body.meta.name_marks['*']);
    assert.equal((await get('/v1/operators?q=razorpay')).body.meta.name_marks, undefined);
    assert.match((await get('/v1/operators?q=ola%20financial')).body.meta.validity_note, /Ola Financial Services Pvt\. Ltd\./);
    assert.equal((await get('/v1/operators?q=mobikwik')).body.meta.validity_note, undefined);
  }));

test('a slug returns every row with it; an unknown one is a 404 with the note', () =>
  withServer({}, async (get) => {
    const payu = (await get('/v1/operators/payu-payments-private-limited')).body;
    assert.deepEqual(payu.data.map((o) => o.type), ['bbpou', 'ppi', 'pa']);
    assert.equal((await get('/v1/operators/%20PayU-Payments-Private-Limited%20')).body.data.length, 3);
    const near = await get('/v1/operators/razorpay');
    assert.equal(near.status, 404);
    assert.equal(near.body.error.code, 'NOT_FOUND');
    assert.match(near.body.error.note, /does not prove a company is unauthorised/);
    assert.equal(near.body.error.closest_values.length, 2);
    for (const slug of ['0', '-1', 'x'.repeat(500), encodeURIComponent('पेटीएम'), '%20']) {
      assert.equal((await get(`/v1/operators/${slug}`)).status, 404, slug);
    }
    assert.equal((await get('/v1/operators/%E0%A4')).status, 400);
  }));

test('bad input', () =>
  withServer({}, async (get) => {
    for (const route of ['/v1/operators', '/v1/applications']) {
      for (const q of [
        'q=', 'q=a', 'q=%20%20', `q=${'x'.repeat(101)}`, 'q=pay&q=tm', 'q[a]=pay', 'limit=0', 'limit=301', 'limit=-1', 'limit=abc', 'limit=1.5',
        'limit=', 'limit=1&limit=2', 'offset=-1', 'offset=1001', 'offset=x', 'status=', 'status=returned&status=refused',
      ]) {
        const r = await get(`${route}?${q}`);
        assert.equal(r.status, 400, `${route}?${q}`);
        assert.equal(r.body.error.code, 'INVALID_PARAM');
      }
      const unknown = await get(`${route}?status=${encodeURIComponent('रद्द')}`);
      assert.equal(unknown.status, 404);
      assert.equal(unknown.body.error.code, 'NOT_FOUND');
      assert.ok(unknown.body.error.valid_values.length >= 4);
    }
    const type = await get('/v1/operators?type=wallet');
    assert.equal(type.status, 404);
    assert.equal(type.body.error.valid_values.length, 14);
    assert.match((await get('/v1/applications?status=withdrawn')).body.error.note, /Ω/);
  }));

test('the 101st request in 15 minutes is refused', () =>
  withServer({ rateLimit: true }, async (get) => {
    for (let i = 0; i < 100; i += 1) await get('/v1/meta');
    const r = await get('/v1/meta');
    assert.equal(r.status, 429);
    assert.equal(r.headers.get('cache-control'), 'no-store');
  }));
