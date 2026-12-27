import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');

test('SSR renders key routes with real content and compact footer', async () => {
  const { render } = await import(pathToFileURL(join(FRONTEND, 'dist-ssr', 'entry-server.js')).href);
  const home = render('/', 'https://india-rbi-payment-operators-api.vercel.app');
  assert.ok(home.includes('Look up a company'));
  assert.ok(home.includes('Prepaid Payment Instruments') && home.includes('white-label-atm'));
  assert.ok(!home.includes('/openapi.json'));
  assert.ok(!home.includes('/llms.txt'));
  for (const route of ['/', '/docs', '/guides', '/status', '/about']) {
    assert.ok(!render(route, 'https://india-rbi-payment-operators-api.vercel.app').includes('href="https://www.rbi'), `${route} must not link to RBI`);
  }

  const about = render('/about', 'https://india-rbi-payment-operators-api.vercel.app');
  assert.ok(about.includes('Shrinivas Nemagoudar'));
  assert.ok(about.includes('contact@shrinivasn.com'));

  const status = render('/status', 'https://india-rbi-payment-operators-api.vercel.app');
  assert.ok(status.includes('Existing PAs-O which can operate'));
  assert.ok(status.includes('cancellation in process'));
});

test('about.json summary obeys length rules', () => {
  const about = JSON.parse(readFileSync(join(FRONTEND, 'src', 'content', 'about.json'), 'utf8'));
  assert.ok(about.summary.length >= 50 && about.summary.length <= 160);
});
