// Dentro de tu cuerpo · animación 2D plana. Todo es función pura de t; window.cuadro(t) dibuja ese instante. Loop: el último cuadro es el primero.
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
//@SUBS@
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
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 10; rect(-w / 2, -h / 2, w, h, 26); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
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
  ui.shadowColor = 'rgba(30,10,40,0.5)'; ui.shadowBlur = 36; ui.shadowOffsetY = 12; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(32,26,46,0.92)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(val, 0, -22);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.letterSpacing = '0px';
  ui.restore();
}
function lista(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 360 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = VERDE; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.strokeStyle = '#20301a'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 44, 0); ui.lineTo(-w / 2 + 55, 12); ui.lineTo(-w / 2 + 73, -10); ui.stroke();
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}
function confeti(t, t0) {
  if (t < t0) return; const r = azar(13), col = [AMA, VERDE, ROJO, '#59d2ff', '#ff8ad8', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x0 = r() * W, v = 380 + r() * 420, y = -60 + ((t - t0) * v + r() * 300), a = (t - t0) * (3 + r() * 5) + r() * 6; if (y > H + 40) continue;
    ui.save(); ui.translate(x0 + Math.sin(a) * 30, y); ui.rotate(a); ui.scale(1, Math.cos(a * 1.3)); ui.fillStyle = col[i % 6]; ui.fillRect(-11, -6, 22, 12); ui.restore(); }
}
// ---------- paleta y piezas planas ----------
const C = { fondo: '#1c2350', fondo2: '#2a3470', pared: '#26306a', piel: '#f2c29b', piel2: '#e2a87f', pelo: '#3a2416', manta: '#5470d8', manta2: '#3f58b8', almohada: '#f4f1ea', madera: '#8a5a3a', madera2: '#6b4229', reloj: '#16161c', rojo: '#ff3b3b', rosa: '#f5a3bf', rosa2: '#e27fa0' };
const ease = k => 1 - Math.pow(1 - k, 3);
const sh = (blur = 24, y = 8, c = 'rgba(0,0,0,0.35)') => { ui.shadowColor = c; ui.shadowBlur = blur; ui.shadowOffsetY = y; };
const nosh = () => { ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0; };
function fondo(c1 = C.fondo, c2 = C.fondo2, rejilla = false) {
  const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  if (rejilla) { ui.strokeStyle = 'rgba(255,255,255,0.05)'; ui.lineWidth = 2; for (let x = -W; x < W * 2; x += 72) { ui.beginPath(); ui.moveTo(x, -H); ui.lineTo(x, H * 2); ui.stroke(); } for (let y = -H; y < H * 2; y += 72) { ui.beginPath(); ui.moveTo(-W, y); ui.lineTo(W * 2, y); ui.stroke(); } }
}
function estrellas(t, n = 40, sem = 3) { const r = azar(sem); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H * 0.6, s = 1.5 + r() * 2.5; ui.fillStyle = `rgba(255,255,255,${0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i))})`; ui.beginPath(); ui.arc(x, y, s, 0, 7); ui.fill(); } }
function ventana(x, y, w, h, t) {
  ui.save(); sh(20, 6); rect(x - 14, y - 14, w + 28, h + 28, 16); ui.fillStyle = '#4a5596'; ui.fill(); nosh();
  rect(x, y, w, h, 8); ui.fillStyle = '#121838'; ui.fill(); ui.clip(); const r = azar(8); for (let i = 0; i < 14; i++) { ui.fillStyle = 'rgba(255,255,255,0.6)'; ui.beginPath(); ui.arc(x + r() * w, y + r() * h, 2 + r() * 2, 0, 7); ui.fill(); }
  ui.fillStyle = '#fff6d6'; ui.shadowColor = '#fff6d6'; ui.shadowBlur = 40; ui.beginPath(); ui.arc(x + w * 0.7, y + h * 0.32, Math.min(w, h) * 0.16, 0, 7); ui.fill(); ui.restore();
  ui.fillStyle = '#4a5596'; ui.fillRect(x + w / 2 - 6, y, 12, h); ui.fillRect(x, y + h / 2 - 6, w, 12);
}
function zzz(t, x, y, s = 1) { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI); ui.font = `800 ${(40 + u * 34) * s}px Poppins`; ui.fillStyle = '#e9f3ff'; ui.textAlign = 'center'; ui.fillText('Z', x + (20 + u * 70) * s, y - u * 170 * s); ui.restore(); } }
// cabeza de frente: ojos 'cerrados' | 'abiertos' | 'sorpresa' ; boca 'feliz' | 'o' | 'recta' | 'dormido'
function cabeza(x, y, s, { ojos = 'cerrados', boca = 'dormido', pelo = C.pelo, piel = C.piel, t = 0 } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s);
  ui.fillStyle = piel; [-1, 1].forEach(k => { ui.beginPath(); ui.arc(k * 92, 8, 22, 0, 7); ui.fill(); });
  ui.beginPath(); ui.arc(0, 0, 95, 0, 7); ui.fill();
  ui.fillStyle = pelo; ui.beginPath(); ui.arc(0, -8, 98, PI * 1.05, PI * 1.95); ui.quadraticCurveTo(40, -70, -10, -62); ui.quadraticCurveTo(-60, -58, -94, -26); ui.fill();
  ui.fillStyle = 'rgba(255,120,120,0.35)'; [-1, 1].forEach(k => { ui.beginPath(); ui.ellipse(k * 52, 34, 18, 11, 0, 0, 7); ui.fill(); });
  ui.strokeStyle = '#2a1a14'; ui.lineWidth = 7; ui.lineCap = 'round';
  [-1, 1].forEach(k => { const ex = k * 36, ey = 6;
    if (ojos === 'cerrados') { ui.beginPath(); ui.arc(ex, ey - 4, 15, 0.15 * PI, 0.85 * PI); ui.stroke(); }
    else { const r = ojos === 'sorpresa' ? 22 : 17; ui.fillStyle = '#ffffff'; ui.beginPath(); ui.arc(ex, ey, r, 0, 7); ui.fill(); ui.fillStyle = '#1d1b24'; ui.beginPath(); ui.arc(ex, ey + 1, r * 0.55, 0, 7); ui.fill(); ui.fillStyle = '#fff'; ui.beginPath(); ui.arc(ex + 4, ey - 4, 3.5, 0, 7); ui.fill();
      if (ojos === 'sorpresa') { ui.beginPath(); ui.moveTo(ex - 16, ey - 34); ui.lineTo(ex + 14, ey - 38); ui.stroke(); } } });
  ui.fillStyle = C.piel2; ui.beginPath(); ui.ellipse(0, 26, 10, 8, 0, 0, 7); ui.fill();
  ui.strokeStyle = '#7a2e2e'; ui.fillStyle = '#7a2e2e';
  if (boca === 'o') { ui.beginPath(); ui.ellipse(0, 58, 12, 16, 0, 0, 7); ui.fill(); }
  else if (boca === 'feliz') { ui.beginPath(); ui.arc(0, 44, 22, 0.15 * PI, 0.85 * PI); ui.stroke(); }
  else if (boca === 'recta') { ui.beginPath(); ui.moveTo(-16, 58); ui.lineTo(16, 58); ui.stroke(); }
  else { ui.beginPath(); ui.ellipse(0, 56, 7, 5 + 2 * Math.sin(t * 2.2), 0, 0, 7); ui.fill(); }
  ui.restore();
}
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
// persona de pie (para los CTA)
function deP(x, y, s, t, { saluda = 0, celebra = 0, boca = 'feliz', camisa = '#ff8a4a' } = {}) {
  ui.save(); ui.translate(x, y + (celebra ? -Math.abs(Math.sin(t * 7)) * 30 : 0)); ui.scale(s, s); ui.lineCap = 'round';
  ui.strokeStyle = '#2c3654'; ui.lineWidth = 46; [-1, 1].forEach(k => { ui.beginPath(); ui.moveTo(k * 40, 180); ui.lineTo(k * 46, 400); ui.stroke(); });
  ui.fillStyle = '#2a2220'; [-1, 1].forEach(k => { ui.beginPath(); ui.ellipse(k * 52, 410, 40, 20, 0, 0, 7); ui.fill(); });
  ui.strokeStyle = camisa; ui.lineWidth = 40;
  const brazo = (k, ang) => { ui.save(); ui.translate(k * 92, -20); ui.rotate(ang); ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 190); ui.stroke(); ui.fillStyle = C.piel; ui.beginPath(); ui.arc(0, 205, 24, 0, 7); ui.fill(); ui.restore(); };
  const a1 = celebra ? 2.7 + Math.sin(t * 9) * 0.15 : 0.15, a2 = celebra ? -2.7 - Math.sin(t * 9 + 1) * 0.15 : saluda ? -2.5 - Math.sin(t * 11) * 0.3 : -0.15;
  brazo(-1, a1); brazo(1, a2); sh(20, 6); rect(-105, -60, 210, 260, 90); ui.fillStyle = camisa; ui.fill(); nosh();
  cabeza(0, -150, 1, { ojos: 'abiertos', boca, t }); ui.restore();
}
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
function relojA(x, y, r, h, m, a = 1) { ui.save(); ui.globalAlpha = a; ui.translate(x, y); sh(24, 8); ui.fillStyle = '#fff8e8'; ui.beginPath(); ui.arc(0, 0, r, 0, 7); ui.fill(); nosh(); ui.lineWidth = r * 0.08; ui.strokeStyle = AMA; ui.stroke();
  ui.fillStyle = '#2a2438'; for (let i = 0; i < 12; i++) { const an = i / 12 * PI * 2; ui.beginPath(); ui.arc(Math.sin(an) * r * 0.8, -Math.cos(an) * r * 0.8, r * 0.04, 0, 7); ui.fill(); }
  ui.lineCap = 'round'; ui.strokeStyle = '#2a2438'; ui.lineWidth = r * 0.07; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(h) * r * 0.48, -Math.cos(h) * r * 0.48); ui.stroke();
  ui.strokeStyle = ROJO; ui.lineWidth = r * 0.045; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(m) * r * 0.72, -Math.cos(m) * r * 0.72); ui.stroke(); ui.fillStyle = '#2a2438'; ui.beginPath(); ui.arc(0, 0, r * 0.07, 0, 7); ui.fill(); ui.restore(); }
function chip(t, t0, txt, x, y, col = VERDE) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.font = '800 50px Poppins'; const w = ui.measureText(txt).width + 110;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(20, 6); rect(-w / 2, -45, w, 90, 45); ui.fillStyle = 'rgba(18,18,40,0.92)'; ui.fill(); nosh();
  ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = 20 * (0.6 + 0.4 * Math.sin(t * 6)); ui.beginPath(); ui.arc(-w / 2 + 48, 0, 18, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#fff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 82, 3); ui.restore(); }
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
//@ESCENAS@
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
