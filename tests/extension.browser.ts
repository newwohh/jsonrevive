import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';

const sample = JSON.stringify({
  request_id: 'req_7f92c2',
  status: 'fulfilled',
  warehouse: 'Bengaluru',
  order: {
    number: 'ORD-4286',
    total: 129.5,
    currency: 'USD',
    items: [
      { sku: 'KB-62', name: 'Mechanical keyboard', quantity: 1 },
      { sku: 'CB-11', name: 'Braided USB-C cable', quantity: 2 },
    ],
    shipping: { carrier: 'Parcel Post', tracked: true, delivered_at: null },
  },
  tracking_url: 'https://example.com/track/ORD-4286',
  meta: { schema_version: 1, sandbox: true },
}).replace('"req_7f92c2"', '900719925474099312345');
const hostile = JSON.stringify({ markup: '<img src="/canary" onerror="document.title=123">', url: 'javascript:document.title=123', key: 'https://example.com/path' });
const large = JSON.stringify(Array.from({ length: 50_000 }, (_, i) => ({
  id: i, state: 'ready', note: i === 49_999 ? 'needle-final' : 'benchmark fixture payload repeated',
})));
let context: BrowserContext;
let page: Page;
let server: Server;
let directory: string;
let base: string;
let extensionId: string;

test.beforeAll(async () => {
  const requested: Record<string, [string, string]> = {
    '/api/orders/ORD-4286': ['application/json', sample],
    '/vendor': ['application/problem+json', sample],
    '/plain': ['text/plain', sample],
    '/scalar': ['application/json', '900719925474099312345'],
    '/invalid': ['application/json', '{"bad":}'],
    '/html': ['text/html', '<title>Ordinary page</title><h1>Normal site</h1><pre>{"looks":"like JSON"}</pre>'],
    '/plain-text': ['text/plain', 'Ordinary text, with a JSON example {"x":2}'],
    '/unsafe': ['application/json', hostile],
    '/large': ['application/json', large],
  };
  for (const [path, type] of [
    ['offline-json-formatter/index.html', 'text/html'],
    ['site.css', 'text/css'],
    ['tool.js', 'text/javascript'],
  ]) {
    requested[`/site/${path.replace('index.html', '')}`] = [type, readFileSync(`dist/site/${path}`, 'utf8')];
  }
  server = createServer((request, response) => {
    const [mime, body] = requested[request.url ?? ''] ?? ['text/plain', 'missing'];
    response.writeHead(requested[request.url ?? ''] ? 200 : 404, { 'Content-Type': `${mime}; charset=utf-8` });
    response.end(body);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing local test address');
  base = `http://127.0.0.1:${address.port}`;
  directory = await mkdtemp(join(tmpdir(), 'jsonrevive-'));
  const version = JSON.parse(readFileSync('extension/manifest.json', 'utf8')).version;
  const extension = join(directory, 'extension');
  await mkdir(extension);
  execFileSync('unzip', ['-q', resolve(`release/jsonrevive-${version}.zip`), '-d', extension]);
  context = await chromium.launchPersistentContext(join(directory, 'profile'), {
    channel: 'chromium',
    executablePath: process.env.JSONREVIVE_CHROME_PATH,
    viewport: { width: 1280, height: 800 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--enable-unsafe-extension-debugging'],
  });
  page = await context.newPage();
  await page.goto('chrome://extensions/');
  const developerMode = page.locator('#devMode');
  if (await developerMode.getAttribute('aria-checked') === 'false') await developerMode.click();
  await expect(developerMode).toHaveAttribute('aria-checked', 'true');
  const browser = context.browser();
  if (!browser) throw new Error('Missing Chromium browser connection');
  const cdp = await browser.newBrowserCDPSession();
  const { id } = await cdp.send('Extensions.loadUnpacked', { path: extension });
  extensionId = id;
  await cdp.detach();
});

test.afterAll(async () => {
  await context?.close();
  await new Promise<void>((done) => server?.close(() => done()) ?? done());
  if (directory) await rm(directory, { recursive: true, force: true });
});

test('loads unpacked and detects JSON, vendor MIME, plain containers and JSON scalars', async () => {
  for (const path of ['/api/orders/ORD-4286', '/vendor', '/plain', '/scalar']) {
    await page.goto(base + path);
    await expect(page.getByRole('tree')).toBeVisible();
    await expect(page.getByRole('treeitem').filter({ hasText: '900719925474099312345' })).toHaveCount(1);
  }
});

test('leaves HTML, plain prose and invalid JSON untouched', async () => {
  await page.goto(`${base}/html`);
  await expect(page).toHaveTitle('Ordinary page');
  await expect(page.getByRole('heading', { name: 'Normal site' })).toBeVisible();
  await expect(page.locator('pre')).toHaveText('{"looks":"like JSON"}');
  await expect(page.getByRole('tree')).toHaveCount(0);
  await page.goto(`${base}/plain-text`);
  await expect(page.locator('pre')).toContainText('Ordinary text');
  await expect(page.getByRole('tree')).toHaveCount(0);
  await page.goto(`${base}/invalid`);
  await expect(page.locator('pre')).toHaveText('{"bad":}');
  await expect(page.getByRole('tree')).toHaveCount(0);
});

test('searches, folds, navigates, copies exact values, paths, objects and documents', async () => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  await page.goto(`${base}/api/orders/ORD-4286`);
  const tree = page.getByRole('tree');
  const search = page.getByRole('searchbox');
  const clip = () => page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await expect(page.getByRole('treeitem')).toHaveCount(1);
  await tree.press('ArrowRight');
  await expect(page.getByRole('treeitem').filter({ hasText: 'request_id' })).toBeVisible();
  await tree.press('/');
  await expect(search).toBeFocused();
  await search.fill('keyboard');
  await expect(page.locator('.path')).toHaveText('$["order"]["items"][0]["name"]');
  await page.getByRole('button', { name: 'Copy path' }).click();
  expect(await clip()).toBe('$["order"]["items"][0]["name"]');
  await search.fill('request_id');
  await expect(page.locator('.path')).toHaveText('$["request_id"]');
  await page.getByRole('button', { name: 'Copy value' }).click();
  expect(await clip()).toBe('900719925474099312345');
  await page.getByRole('button', { name: 'Expand all' }).click();
  await page.getByRole('treeitem').filter({ has: page.getByText('order', { exact: true }) }).click();
  await page.getByRole('button', { name: 'Copy formatted' }).click();
  expect(await clip()).toContain('\n  "number": "ORD-4286"');
  await page.getByRole('button', { name: 'Copy JSON', exact: true }).click();
  expect(await clip()).toContain('\n  "request_id": 900719925474099312345');
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  await expect(page.locator('.raw-text')).toHaveText(sample);
  await page.getByRole('button', { name: 'Copy raw JSON' }).click();
  expect(await clip()).toBe(sample);
});

test('persists color preference and keeps untrusted values inert without network requests', async () => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(`${base}/unsafe`);
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveValue('dark');
  await expect(page.getByRole('treeitem').filter({ hasText: '<img' })).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  await page.getByRole('treeitem').filter({ hasText: 'javascript:' }).click();
  await expect(page.getByRole('link')).toHaveCount(0);
  await page.getByRole('treeitem').filter({ hasText: 'https://example.com' }).click();
  await expect(page.getByRole('link', { name: 'Open URL in new tab' })).toHaveAttribute('href', 'https://example.com/path');
  await expect(page.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  expect(requests).toEqual([`${base}/unsafe`, `${base}/unsafe`]);
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('system');
});

test('honors file URL access and offers explicit file selection', async () => {
  const filename = join(directory, 'local.json');
  await writeFile(filename, sample);
  const local = pathToFileURL(filename).href;
  await page.goto(local);
  await expect(page.getByRole('tree')).toBeVisible();
  await page.goto(`chrome-extension://${extensionId}/workspace.html`);
  await page.getByRole('textbox', { name: 'JSON input' }).fill('{broken}');
  await page.getByRole('button', { name: 'Inspect JSON' }).click();
  await expect(page.getByRole('alert')).toContainText('line 1, column 2');
  await page.getByLabel('Choose a JSON file').setInputFiles(filename);
  await expect(page.getByRole('tree')).toBeVisible();

  await page.goto('about:blank');

  const settings = await context.newPage();
  await settings.goto(`chrome://extensions/?id=${extensionId}`);
  const allow = settings.locator('#allow-on-file-urls cr-toggle');
  await expect(allow).toHaveAttribute('aria-checked', 'true');
  await allow.click();
  await expect(allow).toHaveAttribute('aria-checked', 'false');
  await page.goto(local);
  await expect(page.locator('pre')).toHaveText(sample);
  await expect(page.getByRole('tree')).toHaveCount(0);
  await settings.close();
  await expect.poll(async () => {
    await page.goto(`${base}/scalar`);
    return page.getByRole('tree').count();
  }).toBe(1);
});

test('keeps a multi-megabyte input searchable with a bounded DOM', async () => {
  const start = performance.now();
  await page.goto(`${base}/large`);
  await page.getByRole('tree').waitFor();
  const displayed = performance.now() - start;
  await page.getByRole('button', { name: 'Expand all' }).click();
  expect(await page.getByRole('treeitem').count()).toBeLessThan(60);
  const search = performance.now();
  await page.getByRole('searchbox').fill('needle-final');
  await expect(page.locator('.path')).toHaveText('$[49999]["note"]');
  const found = performance.now() - search;
  console.log(`Benchmark: ${Buffer.byteLength(large)} bytes, 200001 nodes, ${displayed.toFixed(0)} ms navigation to visible tree, ${found.toFixed(0)} ms input to observed final match, ${await page.getByRole('treeitem').count()} mounted rows`);
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  await expect(page.locator('.raw-panel')).toContainText('Chunk 1 of');
  await page.getByRole('button', { name: 'Next chunk' }).click();
  await expect(page.locator('.raw-panel')).toContainText('Chunk 2 of');
});

test('formats and validates JSON on the website after the network goes offline', async () => {
  await page.goto(`${base}/site/offline-json-formatter/`);
  await context.setOffline(true);
  try {
    const input = page.getByRole('textbox', { name: 'JSON input' });
    await input.fill('{"id":900719925474099312345}');
    await page.getByRole('button', { name: 'Format JSON' }).click();
    await expect(page.getByRole('textbox', { name: 'Formatted JSON' })).toHaveValue('{\n  "id": 900719925474099312345\n}');
    await input.fill('{"id":}');
    await page.getByRole('button', { name: 'Format JSON' }).click();
    await expect(page.getByRole('status')).toContainText('line 1, column 7');
  } finally {
    await context.setOffline(false);
  }
});

test('captures listing screenshots when requested', async () => {
  test.skip(!process.env.JSONREVIVE_CAPTURE, 'Asset capture is opt-in');
  await mkdir('store/assets', { recursive: true });
  await page.goto(`${base}/api/orders/ORD-4286`);
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');
  await page.evaluate(() => {
    const origin = document.querySelector('body > div')?.shadowRoot?.querySelector('.origin');
    if (origin) origin.textContent = 'api.example.com/orders/ORD-4286';
  });
  await page.screenshot({ path: 'store/assets/01-tree.jpg', type: 'jpeg', quality: 96 });
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await page.getByRole('searchbox').fill('keyboard');
  await expect(page.locator('.path')).toHaveText('$["order"]["items"][0]["name"]');
  await page.screenshot({ path: 'store/assets/02-search.jpg', type: 'jpeg', quality: 96 });
  await page.getByRole('button', { name: 'Raw', exact: true }).click();
  await page.screenshot({ path: 'store/assets/03-raw.jpg', type: 'jpeg', quality: 96 });
});
