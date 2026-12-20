import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createDiner } from './server.js';

async function open(t, filename) {
  const server = createDiner(filename);
  t.after(() => {
    if (server.listening) return close();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  function close() {
    const closed = once(server, 'close');
    server.close();
    return closed;
  }
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (path, method = 'GET') => fetch(base + path, { method });
  async function json(path, method) {
    const response = await request(path, method);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    return response.json();
  }
  return { request, json, close };
}

test('the page, artwork and health check load', async t => {
  const { request, json } = await open(t);
  assert.deepEqual(await json('/healthz'), { ok: true });
  const page = await (await request('/')).text();
  assert.ok(page.includes('<title>Pax’s DinoDiner</title>'));
  assert.match(page, /<h1>.*Pax’s.* DinoDiner<\/h1>/);
  for (const path of ['/app.js', '/style.css', '/icons.svg', '/pax.webp', '/paxysaurus.webp', '/dinosaurs.webp']) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
});

test('serve once per dinosaur and reset the lunch shift', async t => {
  const { json } = await open(t);
  const initial = await json('/api/dinosaurs');
  assert.deepEqual(initial.map(dino => dino.name), ['Pax', 'Kincaid', 'Cole', 'Mars']);
  assert.ok(initial.every(dino => dino.fed === false && dino.food));
  const served = await json('/api/dinosaurs/pax/meal', 'PUT');
  assert.deepEqual(served, [{ ...initial[0], fed: true }, ...initial.slice(1)]);
  assert.deepEqual(await json('/api/dinosaurs/pax/meal', 'PUT'), served);
  await Promise.all(initial.slice(1).map(dino => json('/api/dinosaurs/' + dino.id + '/meal', 'PUT')));
  assert.ok((await json('/api/dinosaurs')).every(dino => dino.fed));
  assert.deepEqual(await json('/api/meals', 'DELETE'), initial);
  assert.deepEqual(await json('/api/dinosaurs'), initial);
});

test('an order survives closing and reopening its database', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'diner-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const filename = join(dir, 'orders.sqlite');
  const diner = await open(t, filename);
  const served = await diner.json('/api/dinosaurs/mars/meal', 'PUT');
  await diner.close();
  const next = await open(t, filename);
  assert.deepEqual(await next.json('/api/dinosaurs'), served);
  await next.close();
});

test('invalid requests do not change orders or expose private files', async t => {
  const { request, json } = await open(t);
  const initial = await json('/api/dinosaurs');
  for (const [path, method, status] of [
    ['/api/dinosaurs/ghost/meal', 'PUT', 404],
    ['/api/dinosaurs/pax/meal', 'GET', 405],
    ['/api/dinosaurs', 'POST', 405],
    ['/api/meals', 'GET', 405],
    ['/api/dinosaurs?unknown=x', 'GET', 400],
    ['/server.js', 'GET', 404],
    ['/diner.sqlite', 'GET', 404],
  ]) {
    const response = await request(path, method);
    assert.equal(response.status, status, path);
    assert.ok((await response.json()).error);
  }
  assert.deepEqual(await json('/api/dinosaurs'), initial);
});
