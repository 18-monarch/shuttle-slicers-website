import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] || 'dist');
const port = Number(process.env.PORT || 4321);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.includes('..')) throw new Error('Invalid path');
    let target = path.join(root, pathname);
    if (pathname.endsWith('/')) target = path.join(target, 'index.html');
    else {
      try { if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html'); } catch {}
    }
    let body;
    try { body = await readFile(target); }
    catch { target = path.join(root, '404.html'); body = await readFile(target); res.statusCode = 404; }
    res.setHeader('Content-Type', mime[path.extname(target)] || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(body);
  } catch {
    res.statusCode = 400; res.end('Bad request');
  }
});
server.listen(port, () => console.log(`Shuttle Slicers preview: http://localhost:${port}`));
