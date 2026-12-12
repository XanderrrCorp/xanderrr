// Animales del mar · Día 1 · El pulpo: tres corazones, sangre azul y brazos que "piensan" (Smithsonian, Scientific American)
// Animación 2D plana (estilo ilustración), todo dibujado en canvas. Loop: el último cuadro es el primero.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
const W = 1080, H = 1920, AMA = '#FFE14A', VERDE = '#8BE36B', ROJO = '#FF6B5B', BLANCO = '#ffffff';
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur, PI = Math.PI;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const rebote = k => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function azar(semilla) { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const ui = document.getElementById('ui').getContext('2d'); document.getElementById('gl').style.display = 'none';
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ["El pulpo tiene *3 corazones…* y uno se *apaga* cuando nada.", "Y su sangre no es *roja…* es *azul.*", "*Dos corazones* bombean sangre a las *branquias.*", "El *tercero* la reparte por *todo el cuerpo.*", "¿Por qué azul? Su sangre usa *cobre,* no hierro como la tuya.", "Ahora, lo raro: cuando el pulpo *nada…* ese tercer corazón *se detiene.*", "Por eso casi siempre prefiere *reptar.*", "*Día 1* contándote curiosidades que *no te enseñaron* en el colegio.", "*Sígueme,* que lo de los brazos es *lo más loco.*", "El pulpo tiene unos *500 millones* de *neuronas.*", "Y cerca de *dos tercios…* están en sus *brazos.*", "Un brazo puede *tocar algo* y *reaccionar…* sin esperar al *cerebro.*", "Es como tener *8 mini cerebros.*", "*Comenta* qué animal quieres para mañana… y *sígueme.*", "Y la próxima vez que veas un *pulpo,* acuérdate:"];
const HABLADO = { '3': 4, '1': 3, '500': 10, '8': 4 };

function palabras(marcado) {
  const out = []; let oro = false;
  marcado.split(/(\*)/).forEach(tr => { if (tr === '*') oro = !oro; else tr.split(/\s+/).filter(Boolean).forEach(p => out.push({ txt: p, oro })); });
  for (let i = out.length - 2; i >= 0; i--) if (/^[¿¡…"]+$/.test(out[i].txt)) { out[i + 1].txt = out[i].txt + out[i + 1].txt; out.splice(i, 1); }
  return out;
}
const TROZOS = (() => {
  const out = [];
  T.lineas.forEach((l, i) => {
    const ps = palabras(SUBS[i]), peso = ps.map(p => HABLADO[p.txt.replace(/[^\d.]/g, '').replace(/\.$/, '')] || p.txt.replace(/[^\p{L}\d]/gu, '').length + 2), tot = peso.reduce((a, b) => a + b, 0);
    let acc = 0; ps.forEach((p, j) => { p.t = l.ini + (l.fin - l.ini) * acc / tot; acc += peso[j]; });
    let cur = [];
    ps.forEach((p, j) => { cur.push(p); const sig = ps[j + 1], largo = cur.map(q => q.txt).join(' ').length;
      if (!sig || /[,.:;…?!]["»]?$/.test(p.txt) || cur.length >= 3 || largo + sig.txt.length + 1 > 17) { out.push({ ps: cur, ini: cur[0].t }); cur = []; } });
  });
  out.forEach((c, k) => (c.fin = out[k + 1] ? out[k + 1].ini : T.dur));
  return out;
})();
function subtitulo(t) {
  if (t > T.lineas.at(-1).fin + 0.35) return;                       // el final queda limpio, igual que el primer cuadro (loop)
  const c = TROZOS.find(c => t >= c.ini - 0.03 && t < c.fin - 0.03); if (!c) return;
  const TAM = 84; ui.font = `800 ${TAM}px Poppins`; ui.letterSpacing = '1px';
  const esp = ui.measureText(' ').width, txt = c.ps.map(p => p.txt.toUpperCase()), ws = txt.map(s => ui.measureText(s).width), ancho = ws.reduce((a, b) => a + b, 0) + esp * (txt.length - 1);
  const k = prog(t, c.ini - 0.03, c.ini + 0.12), esc = lerp(0.72, 1, rebote(k)) * Math.min(1, 980 / ancho);
  ui.save(); ui.translate(W / 2, 1440); ui.scale(esc, esc); ui.textBaseline = 'middle'; ui.textAlign = 'left'; ui.lineJoin = 'round';
  let x = -ancho / 2;
  txt.forEach((s, i) => {
    ui.shadowColor = 'rgba(0,0,0,0.55)'; ui.shadowBlur = 18; ui.shadowOffsetY = 6; ui.lineWidth = 17; ui.strokeStyle = '#141018'; ui.strokeText(s, x, 0);
    ui.shadowColor = 'transparent'; ui.fillStyle = c.ps[i].oro ? AMA : BLANCO; ui.fillText(s, x, 0); x += ws[i] + esp;
  });
  ui.restore(); ui.letterSpacing = '0px';
}
// píldora superior (como «no es negocio»): partes = [[texto, color, tamaño], …]
function pildora(t, t0, partes, { cy = 430, hasta = 1e9, cx = W / 2 } = {}) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), esc = lerp(0.55, 1, rebote(k));
  const ws = partes.map(([s, , tam]) => { ui.font = `800 ${tam}px Poppins`; return ui.measureText(s).width; }), sep = 22, w = ws.reduce((a, b) => a + b, 0) + sep * (partes.length - 1) + 80, h = Math.max(...partes.map(p => p[2])) * 1.45;
  ui.save(); ui.translate(cx, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 10; rect(-w / 2, -h / 2, w, h, 26); ui.fillStyle = 'rgba(4,24,56,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  let x = -w / 2 + 40; ui.textBaseline = 'alphabetic'; ui.textAlign = 'left';
  partes.forEach(([s, col, tam], i) => { ui.font = `800 ${tam}px Poppins`; ui.fillStyle = col; ui.fillText(s, x, tam * 0.36); x += ws[i] + sep; });
  ui.restore();
}
// contador (como «200 POLICÍAS»): número grande y etiqueta abajo; puede contar de «de» a «a»
function contador(t, t0, { de, a, etiqueta, color = '#fff4d8', cy = 430, dur = 0.7, hasta = 1e9, sufijo = '', dec = 0 }) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), v = de === undefined ? a : lerp(de, a, suave(prog(t, t0 + 0.15, t0 + 0.15 + dur))), esc = lerp(0.55, 1, rebote(k));
  const val = typeof a === 'string' ? a : (dec ? v.toFixed(dec).replace('.', ',') : miles(v)) + sufijo;
  ui.font = '800 150px Poppins'; const wn = ui.measureText(val).width; ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; const we = ui.measureText(etiqueta).width; ui.letterSpacing = '0px';
  const w = Math.max(wn, we) + 90, h = 250;
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.5)'; ui.shadowBlur = 36; ui.shadowOffsetY = 12; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(4,24,56,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(val, 0, -22);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.letterSpacing = '0px';
  ui.restore();
}
function lista(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 360 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(4,24,56,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = VERDE; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.strokeStyle = '#20301a'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 44, 0); ui.lineTo(-w / 2 + 55, 12); ui.lineTo(-w / 2 + 73, -10); ui.stroke();
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}
function confeti(t, t0) {
  if (t < t0) return; const r = azar(13), col = [AMA, VERDE, ROJO, '#59d2ff', '#ff8ad8', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x0 = r() * W, v = 380 + r() * 420, y = -60 + ((t - t0) * v + r() * 300), a = (t - t0) * (3 + r() * 5) + r() * 6; if (y > H + 40) continue;
    ui.save(); ui.translate(x0 + Math.sin(a) * 30, y); ui.rotate(a); ui.scale(1, Math.cos(a * 1.3)); ui.fillStyle = col[i % 6]; ui.fillRect(-11, -6, 22, 12); ui.restore(); }
}
const ease = k => 1 - Math.pow(1 - k, 3);
const sh = (blur = 24, y = 8, c = 'rgba(0,0,0,0.35)') => { ui.shadowColor = c; ui.shadowBlur = blur; ui.shadowOffsetY = y; };
const nosh = () => { ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0; };
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
function globo2D(t, t0, texto, x, y, { hasta = 1e9, tam = 60, color = '#2a2438', abajo = true } = {}) {
  if (t < t0 || t > hasta) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6;
  ui.save(); ui.translate(x, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); sh(24, 8); ui.fillStyle = '#ffffff'; rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill();
  ui.beginPath(); if (abajo) { ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); } ui.fill(); nosh(); ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
function etiqueta(t, t0, txt, x, y, { color = AMA, tam = 46, fondoC = 'rgba(18,18,40,0.92)' } = {}) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.25), e = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(txt).width + 50, h = tam * 1.5;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(16, 6); rect(-w / 2, -h / 2, w, h, 18); ui.fillStyle = fondoC; ui.fill(); nosh(); ui.lineWidth = 4; ui.strokeStyle = color; ui.stroke();
  ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 3); ui.restore();
}
// ---------- paleta del mar y piezas planas ----------
const M = { az1: '#041634', az2: '#0a3a68', az3: '#137aa3', coral: '#ff7a6b', coral2: '#e0525a', coral3: '#ffc0b0', alga: '#3fbf6f', alga2: '#2a8f52', arena: '#e0c084', arena2: '#c9a364', roca: '#3d5a7c', roca2: '#2d4766', sangre: '#3fb6ff', cian: '#8ef0ff' };
const P0 = [540, 1000, 1.0];                                   // toma del primer y último cuadro
function mar(t, c1 = M.az3, c2 = M.az1) {
  const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.save(); ui.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = 60 + i * 240 + Math.sin(t * 0.5 + i) * 40, a = 0.05 + 0.03 * Math.sin(t * 0.8 + i * 2); ui.fillStyle = `rgba(160,230,255,${a})`; ui.beginPath(); ui.moveTo(x - 40, -300); ui.lineTo(x + 40, -300); ui.lineTo(x + 280, H * 1.2); ui.lineTo(x + 60, H * 1.2); ui.closePath(); ui.fill(); }
  ui.restore();
}
function burbujas(t, n = 18, sem = 7, col = 'rgba(210,245,255,0.55)') { const r = azar(sem); for (let i = 0; i < n; i++) { const x0 = r() * W, v = 60 + r() * 120, s = 6 + r() * 16, off = r() * (H + 300); const y = H + 150 - ((t * v + off) % (H + 300)); const x = x0 + Math.sin(t * 1.5 + i) * 20;
  ui.strokeStyle = col; ui.lineWidth = 3; ui.beginPath(); ui.arc(x, y, s, 0, 7); ui.stroke(); ui.fillStyle = 'rgba(255,255,255,0.5)'; ui.beginPath(); ui.arc(x - s * 0.35, y - s * 0.35, s * 0.25, 0, 7); ui.fill(); } }
function alga(x, y, h, t, col = M.alga, fase = 0) { ui.save(); ui.strokeStyle = col; ui.lineCap = 'round'; ui.lineWidth = 22; ui.beginPath(); ui.moveTo(x, y); const pts = [];
  for (let j = 1; j <= 12; j++) { const u = j / 12, xx = x + Math.sin(t * 1.3 + fase + u * 3) * 34 * u, yy = y - h * u; pts.push([xx, yy, u]); ui.lineTo(xx, yy); } ui.stroke();
  ui.fillStyle = col; pts.forEach(([xx, yy, u], j) => { if (j % 2) return; const k = j % 4 ? 1 : -1; ui.beginPath(); ui.ellipse(xx + k * 28, yy, 36 * (1 - u * 0.5), 13, k * 0.6, 0, 7); ui.fill(); }); ui.restore(); }
function roca(x, y, s) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(30, 12, 'rgba(0,0,0,0.35)'); ui.fillStyle = M.roca; ui.beginPath(); ui.moveTo(-340, 80); ui.quadraticCurveTo(-350, -80, -220, -130); ui.quadraticCurveTo(-120, -200, 0, -170); ui.quadraticCurveTo(150, -210, 250, -120); ui.quadraticCurveTo(360, -60, 340, 80); ui.closePath(); ui.fill(); nosh();
  ui.fillStyle = M.roca2; ui.beginPath(); ui.ellipse(130, -10, 120, 50, 0.2, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(-170, 20, 80, 35, -0.2, 0, 7); ui.fill(); ui.fillStyle = 'rgba(255,255,255,0.08)'; ui.beginPath(); ui.ellipse(-60, -140, 140, 25, 0, 0, 7); ui.fill(); ui.restore(); }
function piso(t, y0 = 1400) { ui.fillStyle = M.arena2; ui.beginPath(); ui.moveTo(-W, y0 + 20); for (let x = -W; x <= 2 * W; x += 60) ui.lineTo(x, y0 + Math.sin(x * 0.01) * 18); ui.lineTo(2 * W, H * 2); ui.lineTo(-W, H * 2); ui.fill();
  ui.fillStyle = M.arena; ui.beginPath(); ui.moveTo(-W, y0 + 50); for (let x = -W; x <= 2 * W; x += 60) ui.lineTo(x, y0 + 46 + Math.sin(x * 0.013 + 1) * 14); ui.lineTo(2 * W, H * 2); ui.lineTo(-W, H * 2); ui.fill();
  ui.fillStyle = 'rgba(255,255,255,0.18)'; const r = azar(31); for (let i = 0; i < 30; i++) { ui.beginPath(); ui.arc(-200 + r() * (W + 400), y0 + 90 + r() * 500, 3 + r() * 4, 0, 7); ui.fill(); } }
function arrecife(t) { mar(t); alga(120, 1450, 520, t, M.alga2, 0); alga(950, 1450, 600, t, M.alga, 1.5); alga(1010, 1460, 380, t, M.alga2, 3); alga(60, 1470, 330, t, M.alga, 2.2); piso(t, 1400); roca(560, 1380, 1.05); concha(830, 1500, 0.45, 0.2, '#ffd2e0'); burbujas(t, 16, 7); }
function concha(x, y, s, rot = 0, col = '#ffd9b8') { ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(s, s); sh(18, 8); ui.fillStyle = col; ui.beginPath(); ui.moveTo(0, 50); ui.arc(0, 50, 130, PI * 1.05, PI * 1.95); ui.closePath(); ui.fill();
  for (let i = 0; i < 7; i++) { const a = PI * 1.05 + (i + 0.5) / 7 * PI * 0.9; ui.beginPath(); ui.arc(Math.cos(a) * 125, 50 + Math.sin(a) * 125, 19, 0, 7); ui.fill(); } nosh(); rect(-30, 40, 60, 30, 8); ui.fill();
  ui.strokeStyle = 'rgba(200,110,90,0.45)'; ui.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = PI * 1.05 + (i + 0.5) / 7 * PI * 0.9; ui.beginPath(); ui.moveTo(0, 50); ui.lineTo(Math.cos(a) * 115, 50 + Math.sin(a) * 115); ui.stroke(); } ui.restore(); }
// ---------- el pulpo ----------
function brazoPts(bx, by, a0, len, t, fase, curl, ola, n = 18) {
  const pts = [[bx, by]]; let x = bx, y = by;
  for (let j = 1; j <= n; j++) { const u = j / n, a = a0 + curl * u * u + ola * Math.sin(t * 2.4 + fase - u * 4) * u; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; pts.push([x, y]); }
  return pts;
}
function dibujaBrazo(pts, w0, col, ventosas) {
  const n = pts.length - 1, izq = [], der = [];
  pts.forEach((p, j) => { const q = pts[Math.min(n, j + 1)], o = pts[Math.max(0, j - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = w0 * (1 - 0.85 * j / n) / 2; izq.push([p[0] - dy / d * w, p[1] + dx / d * w]); der.push([p[0] + dy / d * w, p[1] - dx / d * w]); });
  ui.fillStyle = col; ui.beginPath(); izq.forEach((p, j) => j ? ui.lineTo(p[0], p[1]) : ui.moveTo(p[0], p[1])); [...der].reverse().forEach(p => ui.lineTo(p[0], p[1])); ui.closePath(); ui.fill();
  ui.beginPath(); ui.arc(pts[n][0], pts[n][1], w0 * 0.075, 0, 7); ui.fill();
  if (ventosas) { ui.fillStyle = ventosas; for (let j = 2; j < n - 1; j += 2) { const p = izq[j], c = pts[j]; ui.beginPath(); ui.arc(lerp(c[0], p[0], 0.55), lerp(c[1], p[1], 0.55), w0 * (1 - 0.85 * j / n) * 0.17, 0, 7); ui.fill(); } }
}
const latido = (t, f = 1.3, fase = 0) => Math.pow(Math.max(0, Math.sin((t * f + fase) * PI * 2)), 6);
function corazon(x, y, r, col, lat = 0, glow = 0) { const e = (1 + 0.22 * lat) * r / 50; ui.save(); ui.translate(x, y); ui.scale(e, e); if (glow) { ui.shadowColor = col; ui.shadowBlur = 40 * glow; } ui.fillStyle = col;
  ui.beginPath(); ui.moveTo(0, 38); ui.bezierCurveTo(-62, -5, -46, -58, 0, -26); ui.bezierCurveTo(46, -58, 62, -5, 0, 38); ui.fill(); nosh(); ui.fillStyle = 'rgba(255,255,255,0.35)'; ui.beginPath(); ui.ellipse(-22, -22, 9, 13, -0.5, 0, 7); ui.fill(); ui.restore(); }
function miniCerebro(x, y, r, glow = 0) { ui.save(); ui.translate(x, y); if (glow) { ui.shadowColor = AMA; ui.shadowBlur = 30 * glow; } ui.fillStyle = '#ffc2d6'; ui.beginPath(); ui.ellipse(0, 0, r, r * 0.78, 0, 0, 7); ui.fill();
  [[-0.55, -0.35], [0.5, -0.4], [-0.6, 0.3], [0.55, 0.3], [0, -0.6]].forEach(([a, b]) => { ui.beginPath(); ui.arc(a * r, b * r, r * 0.5, 0, 7); ui.fill(); }); nosh();
  ui.strokeStyle = '#e07fa2'; ui.lineWidth = Math.max(2, r * 0.12); ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(0, -r * 0.85); ui.quadraticCurveTo(-r * 0.2, 0, 0, r * 0.6); ui.stroke();
  ui.beginPath(); ui.moveTo(-r * 0.75, -r * 0.1); ui.quadraticCurveTo(-r * 0.35, r * 0.1, -r * 0.45, r * 0.45); ui.moveTo(r * 0.75, -r * 0.1); ui.quadraticCurveTo(r * 0.35, r * 0.1, r * 0.45, r * 0.45); ui.stroke(); ui.restore(); }
// origen = centro de la cabeza (los ojos); el manto queda arriba y los 8 brazos abajo
function pulpo(x, y, s, o = {}) {
  const { t = 0, abre = 1, nado = 0, ola = 0.35, rayos = 0, sis = 1, foco = '', ojos = 'abiertos', saluda = 0, neuronas = 0, brazosN = 0, minis = 0, rot = 0, flujo = 0 } = o;
  ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(s, s);
  const brazos = [];
  for (let i = 0; i < 8; i++) {
    const k = (i - 3.5) / 3.5, sg = i < 4 ? 1 : -1;
    let a0 = PI / 2 - k * 1.25 * abre, curl = sg * 1.5, ol = ola, len = 300;
    a0 = lerp(a0, PI / 2 - k * 0.16, nado); curl = lerp(curl, sg * 0.12, nado); ol = lerp(ol, 0.12, nado); len = lerp(len, 380, nado);
    if (saluda && i === 7) { a0 = lerp(a0, -0.35, saluda); curl = lerp(curl, -1.3, saluda); ol = lerp(ol, 0.8, saluda); }
    brazos.push({ i, pts: brazoPts(k * 95, 40, a0, len, t, i * 0.9, curl, ol), atras: i % 2 === 1 });
  }
  const cuerpo = (c1, c2, vent) => {
    brazos.filter(b => b.atras).forEach(b => dibujaBrazo(b.pts, 64, c2, null));
    ui.fillStyle = c1; ui.beginPath(); ui.ellipse(0, -150, 140, 175, 0, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(0, 0, 125, 100, 0, 0, 7); ui.fill();
    brazos.filter(b => !b.atras).forEach(b => dibujaBrazo(b.pts, 72, c1, vent));
  };
  cuerpo(M.coral, M.coral2, M.coral3);
  ui.fillStyle = 'rgba(255,205,195,0.5)'; [[-60, -220, 22], [40, -265, 16], [72, -165, 26], [-30, -125, 14], [-92, -150, 12], [20, -200, 10]].forEach(([a, b, r]) => { ui.beginPath(); ui.ellipse(a, b, r, r * 0.8, 0, 0, 7); ui.fill(); });
  ui.fillStyle = 'rgba(255,255,255,0.2)'; ui.beginPath(); ui.ellipse(-58, -235, 38, 70, -0.4, 0, 7); ui.fill();
  if (rayos > 0) {
    ui.save(); ui.globalAlpha = rayos; cuerpo('rgba(14,52,92,0.97)', 'rgba(10,38,72,0.97)', null);
    ui.strokeStyle = 'rgba(142,240,255,0.5)'; ui.lineWidth = 5; ui.beginPath(); ui.ellipse(0, -150, 140, 175, 0, 0, 7); ui.stroke();
    // branquias
    [-1, 1].forEach(k => { ui.fillStyle = foco === 'branq' ? 'rgba(160,235,255,0.85)' : 'rgba(140,220,255,0.45)'; for (let j = 0; j < 6; j++) { ui.beginPath(); ui.ellipse(k * 82, -215 + j * 17, 34 - j * 3, 8, k * 0.35, 0, 7); ui.fill(); } });
    // vasos y sangre azul
    const vasos = [[[-80, -85], [-82, -150], [-82, -215]], [[80, -85], [82, -150], [82, -215]], [[0, -160], [0, -60], [0, 30]], [[0, 30], [-95, 60], [-150, 160]], [[0, 30], [95, 60], [150, 160]], [[0, 30], [-30, 90], [-40, 190]], [[0, 30], [30, 90], [40, 190]]];
    vasos.forEach((v, n) => { const on = n < 2 || sis; ui.strokeStyle = on ? 'rgba(63,182,255,0.75)' : 'rgba(120,140,170,0.5)'; ui.lineWidth = 9; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(...v[0]); ui.quadraticCurveTo(...v[1], ...v[2]); ui.stroke();
      if (on && flujo) for (let m = 0; m < 3; m++) { const u = (t * 0.9 + m / 3 + n * 0.17) % 1, a = v[0], b = v[1], c = v[2], px = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], py = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]; ui.fillStyle = M.cian; ui.shadowColor = M.sangre; ui.shadowBlur = 14; ui.beginPath(); ui.arc(px, py, 9, 0, 7); ui.fill(); nosh(); } });
    const lb = latido(t, 1.3), ls = sis ? latido(t, 1.3, 0.3) : 0;
    corazon(-80, -80, foco === 'branq' ? 38 : 30, '#ff6f8a', lb, foco === 'branq' ? 1 : 0.4); corazon(80, -80, foco === 'branq' ? 38 : 30, '#ff6f8a', lb, foco === 'branq' ? 1 : 0.4);
    corazon(0, -165, foco === 'sis' ? 58 : 46, sis ? '#ff3f62' : '#7d8aa0', ls, sis ? (foco === 'sis' ? 1.2 : 0.5) : 0);
    ui.restore();
  }
  // ojos
  [-1, 1].forEach(k => { const ex = k * 58, ey = -12;
    if (ojos === 'feliz') { ui.strokeStyle = '#3a1418'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.arc(ex, ey + 10, 18, 1.15 * PI, 1.85 * PI); ui.stroke(); }
    else { ui.fillStyle = '#fffaf0'; ui.beginPath(); ui.arc(ex, ey, 28, 0, 7); ui.fill(); ui.fillStyle = '#1d1420'; rect(ex - 15, ey - 6, 30, 13, 6); ui.fill(); ui.fillStyle = '#fff'; ui.beginPath(); ui.arc(ex + 9, ey - 11, 5, 0, 7); ui.fill(); } });
  if (neuronas > 0 || brazosN > 0) { const r = azar(17);
    ui.save(); ui.globalAlpha = clamp(neuronas); for (let i = 0; i < 26; i++) { const a = r() * 7, d = Math.sqrt(r()), px = Math.cos(a) * 110 * d, py = -150 + Math.sin(a) * 150 * d; ui.fillStyle = AMA; ui.shadowColor = AMA; ui.shadowBlur = 14; ui.beginPath(); ui.arc(px, py, 6 + 2 * Math.sin(t * 6 + i), 0, 7); ui.fill(); } ui.restore();
    ui.save(); ui.globalAlpha = clamp(Math.max(neuronas, brazosN)); brazos.forEach(b => { for (let j = 2; j < b.pts.length - 1; j += 2) { const p = b.pts[j]; ui.fillStyle = AMA; ui.shadowColor = AMA; ui.shadowBlur = 14 + 20 * brazosN; ui.beginPath(); ui.arc(p[0], p[1], (6 + 4 * brazosN) * (1 - j / 26) + 2 * Math.sin(t * 7 + j + b.i), 0, 7); ui.fill(); } }); ui.restore(); nosh(); }
  if (minis > 0) brazos.forEach(b => { const p = b.pts[8], e = rebote(clamp(minis * 1.4 - b.i * 0.05)); if (e > 0) miniCerebro(p[0], p[1], 30 * e, 0.6 + 0.4 * Math.sin(t * 5 + b.i)); });
  ui.restore();
}
function gota(x, y, s, col, { brillo = 0, alfa = 1 } = {}) { ui.save(); ui.globalAlpha = alfa; ui.translate(x, y); ui.scale(s, s); if (brillo) { ui.shadowColor = col; ui.shadowBlur = 60 * brillo; } ui.fillStyle = col; ui.beginPath(); ui.moveTo(0, -200); ui.bezierCurveTo(40, -120, 140, -20, 140, 60); ui.arc(0, 60, 140, 0, PI); ui.bezierCurveTo(-140, -20, -40, -120, 0, -200); ui.fill(); nosh();
  ui.fillStyle = 'rgba(255,255,255,0.35)'; ui.beginPath(); ui.ellipse(-60, 20, 24, 48, 0.4, 0, 7); ui.fill(); ui.restore(); }
function elemento(x, y, s, sim, num, nom, col, { tachado = 0, check = 0 } = {}) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(26, 10); rect(-130, -150, 260, 300, 30); ui.fillStyle = 'rgba(4,22,52,0.94)'; ui.fill(); nosh(); ui.lineWidth = 8; ui.strokeStyle = col; ui.stroke();
  ui.fillStyle = col; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 130px Poppins'; ui.fillText(sim, 0, -5); ui.font = '700 38px Poppins'; ui.textAlign = 'left'; ui.fillText(num, -105, -112); ui.textAlign = 'center'; ui.font = '800 38px Poppins'; ui.fillText(nom, 0, 108);
  if (tachado) { ui.strokeStyle = ROJO; ui.lineWidth = 18; ui.lineCap = 'round'; ui.globalAlpha = tachado; ui.beginPath(); ui.moveTo(-110, -130); ui.lineTo(110, 130); ui.moveTo(110, -130); ui.lineTo(-110, 130); ui.stroke(); }
  if (check) { const e = rebote(clamp(check)); ui.save(); ui.translate(105, -125); ui.scale(e, e); ui.fillStyle = VERDE; ui.beginPath(); ui.arc(0, 0, 44, 0, 7); ui.fill(); ui.strokeStyle = '#173a10'; ui.lineWidth = 11; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-20, 0); ui.lineTo(-5, 16); ui.lineTo(22, -14); ui.stroke(); ui.restore(); }
  ui.restore(); }
function monitorCorazon(t, x, y, on, s = 1) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(26, 10); rect(-250, -150, 500, 300, 34); ui.fillStyle = 'rgba(4,22,52,0.94)'; ui.fill(); nosh();
  ui.font = '800 30px Poppins'; ui.letterSpacing = '3px'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.fillText('CORAZÓN DEL CUERPO', 0, -102); ui.letterSpacing = '0px';
  corazon(-150, 10, 62, on ? '#ff3f62' : '#6d7890', on ? latido(t, 1.3) : 0, on ? 0.8 : 0);
  ui.strokeStyle = on ? '#5ce38a' : '#6d7890'; ui.lineWidth = 7; ui.lineJoin = 'round'; ui.lineCap = 'round'; ui.beginPath();
  for (let k = 0; k <= 240; k += 4) { const u = (k / 240 + t * 0.6) % 1, yy = on && Math.abs(u - 0.5) < 0.06 ? -55 * Math.sin((u - 0.44) / 0.12 * PI * 2) : 0; k ? ui.lineTo(-60 + k, yy) : ui.moveTo(-60, yy); } ui.stroke();
  ui.font = '800 44px Poppins'; ui.fillStyle = on ? '#5ce38a' : ROJO; ui.fillText(on ? 'LATE' : 'APAGADO', 60, 105); ui.restore(); }
function chispa(t, x, y, a = 1) { ui.save(); ui.globalAlpha = a; ui.strokeStyle = AMA; ui.lineWidth = 9; ui.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i / 8 * PI * 2 + 0.3, r0 = 50 + 12 * Math.sin(t * 10 + i), r1 = r0 + 40; ui.beginPath(); ui.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ui.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ui.stroke(); } ui.restore(); }

// ---------- escenas ----------
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: el pulpo entra a la roca', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)); camara(lerp(P0[0], 540, k), lerp(P0[1], 1040, k), lerp(P0[2], 1.15, k));
      arrecife(t); const e = ease(prog(t, 0, 1.1)); pulpo(lerp(-460, 540, e), lerp(1080, 1010, e), 0.85, { t, abre: 1.15, ola: e < 1 ? 0.6 : 0.35 }); sinCam();
      if (t < L(0).ini + 2.0) pildora(t, 0.3, [['3', M.coral, 96], ['CORAZONES', BLANCO, 80]], { cy: 380 }); else pildora(t, L(0).ini + 2.0, [['1', ROJO, 90], ['SE APAGA', BLANCO, 80]], { cy: 380 }); } },
  { desde: 1, nombre: '2 · Sangre: no roja, azul', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, lerp(960, 1000, u), lerp(1.08, 1.0, u)); mar(t, M.az2, M.az1); burbujas(t, 22, 9);
      const az = suave(prog(t, L(1).ini + 1.25, L(1).ini + 1.7)), e = rebote(prog(t, a.ini, a.ini + 0.45));
      gota(540, 900, 1.6 * e * (1 - 0.15 * az), '#e8384f', { alfa: 1 - az, brillo: 0.3 }); if (az < 1 && t > L(1).ini + 0.7) { ui.save(); ui.globalAlpha = (1 - az) * fadeIn(t, L(1).ini + 0.7); ui.strokeStyle = BLANCO; ui.lineWidth = 22; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(380, 700); ui.lineTo(700, 1120); ui.moveTo(700, 700); ui.lineTo(380, 1120); ui.stroke(); ui.restore(); }
      if (az > 0) gota(540, 900, 1.6 * rebote(az), M.sangre, { brillo: 0.8 + 0.2 * Math.sin(t * 5) }); sinCam();
      if (az < 0.5) pildora(t, L(1).ini + 0.2, [['NO ES', BLANCO, 76], ['ROJA', '#ff5a6e', 76]], { cy: 360 }); else pildora(t, L(1).ini + 1.3, [['ES', BLANCO, 90], ['AZUL', M.sangre, 90]], { cy: 360 }); } },
  { desde: 2, nombre: '3 · Rayos X: 2 corazones a las branquias', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(900, 860, u), lerp(1.25, 1.4, u)); mar(t, '#0b2f55', '#020c22'); burbujas(t, 10, 4, 'rgba(142,240,255,0.25)');
      pulpo(540, 1050, 1.15, { t, rayos: fadeIn(t, a.ini, 0.4), foco: 'branq', flujo: 1 }); etiqueta(t, L(2).ini + 1.4, 'BRANQUIAS', 540, 690, { color: M.cian, tam: 40 }); sinCam();
      pildora(t, L(2).ini + 0.2, [['2', M.coral, 90], ['A LAS BRANQUIAS', BLANCO, 64]], { cy: 360 }); } },
  { desde: 3, nombre: '4 · El tercero: a todo el cuerpo', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(lerp(560, 520, u), lerp(980, 1040, u), lerp(1.05, 0.95, u)); mar(t, '#0b2f55', '#020c22'); burbujas(t, 10, 4, 'rgba(142,240,255,0.25)');
      pulpo(540, 1000, 1.0, { t, rayos: 1, foco: 'sis', flujo: 1, ola: 0.45 }); sinCam();
      pildora(t, L(3).ini + 0.1, [['1', M.coral, 90], ['A TODO EL CUERPO', BLANCO, 64]], { cy: 360 }); } },
  { desde: 4, nombre: '5 · Gota azul con Cu', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(520, 560, u), 1000, lerp(1.0, 1.06, u)); mar(t, '#0e5a86', M.az1); burbujas(t, 18, 12);
      const e = rebote(prog(t, a.ini, a.ini + 0.45)); gota(540, 780, 1.35 * e, M.sangre, { brillo: 0.8 }); if (e > 0.5) { ui.font = '800 150px Poppins'; ui.fillStyle = BLANCO; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('Cu', 540, 840); }
      const k1 = prog(t, L(4).ini + 1.5, L(4).ini + 1.9), k2 = prog(t, L(4).ini + 2.2, L(4).ini + 2.6);
      if (k1 > 0) elemento(300, 1180, 0.85 * rebote(k1), 'Cu', '29', 'COBRE', M.cian, { check: prog(t, L(4).ini + 1.9, L(4).ini + 2.2) });
      if (k2 > 0) elemento(780, 1180, 0.85 * rebote(k2), 'Fe', '26', 'HIERRO', '#c8ccd8', { tachado: prog(t, L(4).ini + 2.6, L(4).ini + 2.9) }); sinCam();
      pildora(t, L(4).ini + 0.2, [['¿POR QUÉ', BLANCO, 70], ['AZUL?', M.sangre, 70]], { cy: 330 }); } },
  { desde: 5, nombre: '6 · Nada: el corazón se apaga', dibuja(t, a) { const u = prog(t, a.ini, a.fin), on = t < L(5).fin - 1.1; camara(lerp(560, 500, u), 1000, 1.0); mar(t, '#1488b0', '#062a55');
      const r = azar(3); for (let i = 0; i < 16; i++) { const v = (t * 0.7 + r()) % 1, bx = lerp(820, 340, u) + 80 + r() * 60 + v * 200, by = lerp(1400, 1000, u) + 200 + v * 300; ui.strokeStyle = `rgba(220,248,255,${0.7 * (1 - v)})`; ui.lineWidth = 3; ui.beginPath(); ui.arc(bx, by, 6 + r() * 12, 0, 7); ui.stroke(); }
      pulpo(lerp(820, 340, u), lerp(1400, 1000, u), 0.8, { t, nado: 0.82 + 0.18 * Math.sin(t * 5), rot: -0.6 }); burbujas(t, 10, 21);
      monitorCorazon(t, 540, 650, on, 0.95); if (!on) chispa(t, 540, 650, 0); sinCam();
      pildora(t, L(5).ini + 0.15, [['CUANDO', BLANCO, 70], ['NADA…', AMA, 70]], { cy: 330 }); } },
  { desde: 6, nombre: '7 · Prefiere reptar', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(480, 600, u), 1050, 1.05); mar(t, M.az3, M.az2); alga(80, 1360, 420, t, M.alga, 0.4); alga(1000, 1360, 500, t, M.alga2, 2); piso(t, 1300); concha(250, 1420, 0.4, -0.3, '#ffd9b8');
      pulpo(lerp(320, 780, u), 1060 + Math.abs(Math.sin(t * 4)) * -12, 0.78, { t: t * 1.6, abre: 1.35, ola: 0.55 }); burbujas(t, 12, 5);
      monitorCorazon(t, 540, 690, true, 0.85); sinCam();
      pildora(t, L(6).ini + 0.1, [['PREFIERE', BLANCO, 70], ['REPTAR', VERDE, 70]], { cy: 330 }); } },
  { desde: 7, nombre: '8 · Día 1', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, lerp(1020, 980, u), lerp(1.0, 1.08, u)); mar(t, '#24b0c8', '#0b4d7a'); burbujas(t, 30, 15); piso(t, 1480);
      pulpo(540, 1080, 0.85, { t, ojos: 'feliz', saluda: 1, ola: 0.5 }); sinCam();
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'CURIOSIDADES', color: M.coral, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 8, nombre: '9 · Sígueme: lo de los brazos', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(520, 560, u), 1000, 1.02); mar(t, '#1a9cc0', '#073566'); burbujas(t, 20, 18); alga(940, 1500, 560, t, M.alga, 1); piso(t, 1480);
      pulpo(480, 1050, 0.85, { t, saluda: 1, ola: 0.6, ojos: Math.sin(t * 3) > 0.92 ? 'feliz' : 'abiertos' }); sinCam();
      pildora(t, L(8).ini + 0.05, [['SÍGUEME', ROJO, 110]], { cy: 370 }); pildora(t, L(8).ini + 1.3, [['LO MÁS', BLANCO, 60], ['LOCO', AMA, 60]], { cy: 1290 }); } },
  { desde: 9, nombre: '10 · 500 millones de neuronas', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(1060, 1000, u), lerp(1.12, 1.0, u)); mar(t, '#14305e', '#040d26'); burbujas(t, 10, 8, 'rgba(255,225,74,0.25)');
      pulpo(540, 1080, 0.85, { t, neuronas: fadeIn(t, L(9).ini + 0.4, 1.2) }); sinCam();
      contador(t, L(9).ini + 0.1, { de: 0, a: 500, dur: 1.3, etiqueta: 'MILLONES DE NEURONAS', color: AMA, cy: 430 }); } },
  { desde: 10, nombre: '11 · Dos tercios en los brazos', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(1060, 1100, u), lerp(1.0, 1.06, u)); mar(t, '#14305e', '#040d26');
      const b = fadeIn(t, L(10).ini + 1.4, 0.6); pulpo(540, 1110, 0.85, { t, neuronas: 1 - 0.75 * b, brazosN: b, ola: 0.4 + 0.3 * b }); sinCam();
      contador(t, L(10).ini + 0.1, { a: '2/3', etiqueta: 'EN LOS BRAZOS', color: AMA, cy: 430 }); } },
  { desde: 11, nombre: '12 · Un brazo toca la concha y reacciona solo', dibuja(t, a) { const u = prog(t, a.ini, a.fin), toca = prog(t, L(11).ini + 1.3, L(11).ini + 2.2); camara(lerp(520, 560, u), 1000, lerp(1.0, 1.08, u)); mar(t, M.az3, M.az2); piso(t, 1380); alga(1020, 1400, 380, t, M.alga2, 0.7);
      concha(720, 1340, 0.7, 0.1, '#ffe2b0');
      const alc = suave(prog(t, a.ini, L(11).ini + 1.3)), curl = toca > 0 ? lerp(1.6, 0.75, ease(toca)) + 0.18 * Math.sin(t * 16) * (1 - toca) : lerp(0.9, 1.6, alc);
      const pts = brazoPts(-140, 1080, -0.25 + 0.06 * Math.sin(t * 1.5), 900, t, 0, curl, toca > 0 ? 0.08 : 0.2, 22); dibujaBrazo(pts, 150, M.coral, M.coral3);
      const p = pts[9]; miniCerebro(p[0], p[1] - 10, 42, toca > 0 ? 1 : 0.3); if (toca > 0 && toca < 1) chispa(t, 720, 1320, 1 - toca); if (toca >= 1) chispa(t, p[0], p[1] - 10, 0.5 + 0.5 * Math.sin(t * 8));
      cerebro2(t, 230, 640, 0.9, fadeIn(t, L(11).ini + 2.3)); sinCam();
      if (t < L(11).ini + 2.4) pildora(t, L(11).ini + 0.1, [['TOCA', BLANCO, 70], ['Y REACCIONA', AMA, 70]], { cy: 360 }); else pildora(t, L(11).ini + 2.4, [['SIN', BLANCO, 62], ['ESPERAR AL CEREBRO', AMA, 54]], { cy: 360 }); } },
  { desde: 12, nombre: '13 · Ocho mini cerebros', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(1040, 1000, u), lerp(1.05, 0.98, u)); mar(t, '#2a2f7a', '#0a1240'); burbujas(t, 16, 27, 'rgba(255,194,214,0.4)');
      pulpo(540, 1000, 0.85, { t: t * 1.3, minis: prog(t, a.ini + 0.2, a.ini + 1.2), ola: 0.7, ojos: 'feliz' }); sinCam();
      pildora(t, L(12).ini + 0.1, [['8', AMA, 96], ['MINI CEREBROS', '#ffc2d6', 72]], { cy: 360 }); } },
  { desde: 13, nombre: '14 · CTA: comenta qué animal + sígueme', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, 1000, lerp(1.0, 1.04, u)); mar(t, '#1a9cc0', '#073566'); burbujas(t, 16, 33); piso(t, 1430); alga(70, 1450, 460, t, M.alga, 0.2);
      pulpo(300, 1150, 0.62, { t, saluda: 1, ola: 0.55 });
      globo2D(t, L(13).ini + 0.6, '¿Tiburón?', 760, 700, { tam: 58 }); globo2D(t, L(13).ini + 0.95, '¿Medusa?', 690, 890, { tam: 58 }); globo2D(t, L(13).ini + 1.3, '¿Delfín?', 790, 1080, { tam: 58 }); sinCam();
      if (t < L(13).ini + 1.9) pildora(t, L(13).ini + 0.05, [['COMENTA', AMA, 84], ['QUÉ ANIMAL', BLANCO, 64]], { cy: 370 }); else pildora(t, L(13).ini + 1.9, [['SÍGUEME', ROJO, 110]], { cy: 370 }); } },
  { desde: 14, nombre: '15 · Roca final y vuelta al inicio (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.25)); camara(lerp(P0[0], 540, k), lerp(P0[1], 1040, k), lerp(P0[2], 1.15, k));
      arrecife(fase); const s = ease(prog(t, DUR - 1.6, DUR - 0.25)); pulpo(lerp(540, 1520, s), lerp(1010, 1060, s), 0.85, { t: fase, abre: 1.15, ola: s > 0 ? 0.6 : 0.35, saluda: 1 - prog(t, DUR - 2.0, DUR - 1.6) }); sinCam(); } },
];
// cerebro grande "esperando" (arriba a la izquierda): con puntos suspensivos y tachado cuando el brazo ya reaccionó
function cerebro2(t, x, y, s, tach) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(20, 8); rect(-150, -120, 300, 240, 34); ui.fillStyle = 'rgba(4,22,52,0.9)'; ui.fill(); nosh(); miniCerebro(0, -10, 80, 0);
  ui.font = '800 60px Poppins'; ui.fillStyle = BLANCO; ui.textAlign = 'center'; ui.fillText('…', 0, 95 - 10 * Math.abs(Math.sin(t * 3)));
  if (tach) { ui.globalAlpha = tach; ui.strokeStyle = ROJO; ui.lineWidth = 16; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-120, -95); ui.lineTo(120, 95); ui.stroke(); } ui.restore(); }
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));
window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  sinCam(); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); sinCam();
  const v = ui.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)'); ui.fillStyle = v; ui.fillRect(0, 0, W, H);
  subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.12); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,255,255,${(1 - f) * 0.3})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
