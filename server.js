// Mokoko: serves the game and passes messages between players in the same game. Nothing is stored; games live in the players' own devices.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { WebSocketServer } from 'ws';
const ROOT = path.resolve(import.meta.dirname, 'public'), PORT = process.env.PORT || 3000, MIME = { html: 'text/html; charset=utf-8', json: 'application/json', js: 'text/javascript; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', txt: 'text/plain; charset=utf-8', webmanifest: 'application/manifest+json' };
const files = new Map(); (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { const b = fs.readFileSync(p), e = f.name.split('.').pop(), zip = /^(html|js|json|txt|webmanifest)$/.test(e); files.set('/' + path.relative(ROOT, p).split(path.sep).join('/'), { b, gz: zip ? zlib.gzipSync(b, { level: 9 }) : null, e, tag: '"' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 16) + '"' }); } } })(ROOT);
const page = files.get('/index.html');
const server = http.createServer((q, r) => {
  if (q.method != 'GET' && q.method != 'HEAD') { r.writeHead(405).end(); return; } let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { r.writeHead(400).end(); return; }
  if (u == '/health') { r.end('ok'); return; } if (u == '/') u = '/index.html'; const f = files.get(u); if (!f) { r.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return; }
  let b = f.b, gz = f.gz, tag = f.tag; if (f == page) { const h = String(q.headers['x-forwarded-host'] || q.headers.host || '').replace(/[^\w.:-]/g, ''); b = Buffer.from(f.b.toString().replaceAll('%ORIGIN%', 'https://' + h)); gz = zlib.gzipSync(b); }
  const H = { 'content-type': MIME[f.e] || 'application/octet-stream', etag: tag, 'cache-control': f.e == 'html' ? 'no-cache' : 'public, max-age=604800', 'x-content-type-options': 'nosniff', 'permissions-policy': 'microphone=(self)' }; if (q.headers['if-none-match'] == tag) { r.writeHead(304, H).end(); return; }
  if (gz && /gzip/.test(q.headers['accept-encoding'] || '')) { b = gz; H['content-encoding'] = 'gzip'; H.vary = 'accept-encoding'; } H['content-length'] = b.length; r.writeHead(200, H); r.end(q.method == 'HEAD' ? undefined : b);
});
const rooms = new Map(), wss = new WebSocketServer({ noServer: true, maxPayload: 8192, perMessageDeflate: false });
server.on('upgrade', (q, s, head) => { const o = q.headers.origin; let same = !o; try { same ||= new URL(o).host == (q.headers['x-forwarded-host'] || q.headers.host); } catch { } if (!q.url.startsWith('/ws') || !same || wss.clients.size > 400) { s.destroy(); return; } s.setNoDelay(true); wss.handleUpgrade(q, s, head, w => wss.emit('connection', w)); });
wss.on('connection', w => {
  let room = null, me = null, budget = 90, t = Date.now(); w.alive = true; w.on('pong', () => { w.alive = true; }); w.on('error', () => { });
  const all = (m, but) => { const s = JSON.stringify(m); for (const p of room.peers.values()) if (p != but && p.w?.readyState == 1 && p.w.bufferedAmount < 65536) p.w.send(s); };
  w.on('message', (d, bin) => {
    const n = Date.now(); budget = Math.min(90, budget + (n - t) * .06); t = n; if (bin || --budget < 0) return; let m; try { m = JSON.parse(d); } catch { return; }
    if (m.join && !me) { const c = String(m.join), key = String(m.key || ''); if (!/^mk-[a-z0-9]{5}$/.test(c) || key.length < 16 || key.length > 64) { w.close(); return; } const id = crypto.createHash('sha256').update(key).digest('hex').slice(0, 12); room = rooms.get(c); if (!room) rooms.set(c, room = { c, peers: new Map() }); const old = room.peers.get(id);
      if (!old && room.peers.size >= 8) { w.send('{"full":1}'); w.close(); return; } if (old) { clearTimeout(old.bye); if (old.w != w) { const x = old.w; old.w = null; x?.close(); } me = old; } else { me = { id, pr: '{}' }; room.peers.set(id, me); } me.w = w; w.send(JSON.stringify({ you: id, here: [...room.peers.values()].filter(p => p != me).map(p => [p.id, JSON.parse(p.pr)]) })); all({ u: id, p: JSON.parse(me.pr) }, me); return; }
    if (!me || me.w != w) return; if (m.p && typeof m.p == 'object') { me.pr = JSON.stringify(m.p); all({ u: me.id, p: m.p }, me); } else if (m.bye) gone(me, room);
  });
  const gone = (p, r) => { clearTimeout(p.bye); if (r.peers.get(p.id) != p) return; r.peers.delete(p.id); for (const q of r.peers.values()) if (q.w?.readyState == 1) q.w.send(JSON.stringify({ l: p.id })); if (!r.peers.size) rooms.delete(r.c); };
  w.on('close', () => { if (me && me.w == w) { me.w = null; const p = me, r = room; p.bye = setTimeout(() => gone(p, r), 6000); } });
});
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 20000);
server.listen(PORT, () => console.log('Mokoko on ' + PORT));
