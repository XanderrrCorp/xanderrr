// node render.mjs <t_ini> <t_fin> <salida.mp4>   |   node render.mjs foto <t> <salida.png>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), FPS = 30;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(DIR, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }), r.end(d)));
}).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
p.on('console', m => console.log('[pág]', m.text())); p.on('pageerror', e => { console.log('[error]', e.message); process.exit(1); });
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await p.waitForFunction('window.listo === true', null, { timeout: 120000 });
const a = process.argv.slice(2);
if (a[0] === 'foto') {
  for (let i = 1; i + 1 < a.length; i += 2) { await p.evaluate(t => window.cuadro(t), +a[i]); await p.screenshot({ path: a[i + 1] }); }
} else {
  const [t0, t1, out] = [+a[0], +a[1], a[2]];
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'medium',
    '-crf', '15', '-pix_fmt', 'yuv420p', '-r', FPS, out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(t0 * FPS), n1 = Math.round(t1 * FPS), ini = Date.now();
  await p.evaluate(t => window.cuadro(t), t0); await p.screenshot({ type: 'jpeg' });   // calentamiento: el primer cuadro de la página sale distinto
  for (let n = n0; n < n1; n++) {
    await p.evaluate(t => window.cuadro(t), n / FPS);
    const img = await p.screenshot({ type: 'jpeg', quality: 96 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    if ((n - n0) % 60 === 0) console.log(`${out}: ${n - n0}/${n1 - n0}  ${((Date.now() - ini) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await b.close(); srv.close();
