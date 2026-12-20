import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';

const dinosaurs = [
  { id: 'pax', name: 'Pax', species: 'Paxysaurus Rex', food: 'steak' },
  { id: 'kincaid', name: 'Kincaid', species: 'Triceratops', food: 'corn' },
  { id: 'cole', name: 'Cole', species: 'Brontosaurus', food: 'leaves' },
  { id: 'mars', name: 'Mars', species: 'Stegosaurus', food: 'berries' },
];

// The API and the page share one origin. Only these files are public.
const assets = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['style.css', 'text/css; charset=utf-8'],
  ['app.js', 'text/javascript; charset=utf-8'],
  ['dinosaurs.webp', 'image/webp'],
  ['paxysaurus.webp', 'image/webp'],
  ['pax.webp', 'image/webp'],
  ['icons.svg', 'image/svg+xml'],
].map(([file, type]) => [
  file === 'index.html' ? '/' : '/' + file,
  { type, body: readFileSync(new URL('./public/' + file, import.meta.url)) },
]));

export function createDiner(filename = ':memory:') {
  const db = new DatabaseSync(filename);
  db.exec('CREATE TABLE IF NOT EXISTS meals (dinosaur TEXT PRIMARY KEY)');
  const serve = db.prepare('INSERT OR IGNORE INTO meals VALUES (?)');
  const orders = db.prepare('SELECT dinosaur FROM meals');

  function tables() {
    const fed = new Set(orders.all().map(row => row.dinosaur));
    return dinosaurs.map(dino => ({ ...dino, fed: fed.has(dino.id) }));
  }

  const server = createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
    res.setHeader('Cache-Control', 'no-store');

    function json(status, data) {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(data));
    }

    function wrongMethod(allow) {
      res.setHeader('Allow', allow);
      json(405, { error: 'Method not allowed' });
    }

    try {
      const url = URL.parse(req.url, 'http://localhost');
      if (!url) return json(400, { error: 'Invalid URL' });
      const { pathname, search } = url;
      const read = req.method === 'GET' || req.method === 'HEAD';
      const asset = assets.get(pathname);
      if (asset) {
        if (!read) return wrongMethod('GET, HEAD');
        res.writeHead(200, { 'Content-Type': asset.type });
        return res.end(asset.body);
      }

      if (search) return json(400, { error: 'Unexpected query parameter' });
      if (pathname === '/healthz') {
        if (!read) return wrongMethod('GET, HEAD');
        orders.get();
        return json(200, { ok: true });
      }
      if (pathname === '/api/dinosaurs') {
        if (!read) return wrongMethod('GET, HEAD');
        return json(200, tables());
      }
      const meal = pathname.match(/^\/api\/dinosaurs\/([a-z]+)\/meal$/);
      if (meal && dinosaurs.some(dino => dino.id === meal[1])) {
        if (req.method !== 'PUT') return wrongMethod('PUT');
        serve.run(meal[1]);
        return json(200, tables());
      }
      if (pathname === '/api/meals') {
        if (req.method !== 'DELETE') return wrongMethod('DELETE');
        db.exec('DELETE FROM meals');
        return json(200, tables());
      }
      return json(404, { error: 'Not found' });
    } catch (error) {
      console.error(error);
      json(500, { error: 'Could not load the tables' });
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createDiner(process.env.DINER_DB || 'diner.sqlite');
  server.listen(3000, '0.0.0.0', () => console.log('Dino Diner listening on port 3000'));
  process.once('SIGTERM', () => server.close());
  process.once('SIGINT', () => server.close());
}
