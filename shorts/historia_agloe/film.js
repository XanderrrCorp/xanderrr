// Historias reales · Día 1 · Agloe, el pueblo falso que se volvió real (trampa de copyright de General Drafting, años treinta)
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
const SUBS = ["En los *años treinta,* dos hombres dibujaron en un mapa un pueblo que *no existía.*", "Lo llamaron *Agloe.*", "Y lo pusieron en un *cruce vacío* de Nueva York.", "Verás… *no fue un error.*", "Era una *trampa.*", "Si alguien *copiaba su mapa…* copiaba *el pueblo falso.*", "*Día 1* contándote historias reales que *parecen inventadas.*", "*Sígueme,* que esto se pone *raro.*", "Años después… *Agloe* apareció en el mapa de *la competencia.*", "*Mismo nombre.* *Mismo cruce.*", "Los acusaron de *copiar.*", "Pero ellos respondieron: *\"Agloe existe.\"*", "Y tenían *razón.*", "Alguien vio el nombre en un mapa… y abrió ahí *una tienda.*", "La llamó *\"Agloe General Store\".*", "El pueblo falso… se volvió *real.*", "*Comenta \"Agloe\"* y *sígueme* para más historias así.", "Y la próxima vez que mires *un mapa,* recuerda que…"];
const HABLADO = { '1': 3 };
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
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 10; rect(-w / 2, -h / 2, w, h, 26); ui.fillStyle = 'rgba(46,30,18,0.92)'; ui.fill(); ui.shadowColor = 'transparent';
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
  ui.shadowColor = 'rgba(30,10,40,0.5)'; ui.shadowBlur = 36; ui.shadowOffsetY = 12; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(46,30,18,0.94)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(val, 0, -22);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.letterSpacing = '0px';
  ui.restore();
}
function lista(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 360 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(46,30,18,0.92)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = VERDE; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.strokeStyle = '#20301a'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 44, 0); ui.lineTo(-w / 2 + 55, 12); ui.lineTo(-w / 2 + 73, -10); ui.stroke();
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}
function confeti(t, t0) {
  if (t < t0) return; const r = azar(13), col = [AMA, VERDE, ROJO, '#59d2ff', '#ff8ad8', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x0 = r() * W, v = 380 + r() * 420, y = -60 + ((t - t0) * v + r() * 300), a = (t - t0) * (3 + r() * 5) + r() * 6; if (y > H + 40) continue;
    ui.save(); ui.translate(x0 + Math.sin(a) * 30, y); ui.rotate(a); ui.scale(1, Math.cos(a * 1.3)); ui.fillStyle = col[i % 6]; ui.fillRect(-11, -6, 22, 12); ui.restore(); }
}
function persona(x, y, s, o = {}) {
  const { camisa = '#7cbf9e', pant = '#2e3350', piel = '#d9a487', pelo = '#2a1e1c', peinado = 'corto', sentado = false, bI = 0.14, bD = 0.14, hombros = 0, alfa = 1, inclina = 0, brilla = 0, hoja = 0, cabezaI = 0, paso = 0 } = o;
  if (alfa <= 0) return;
  ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= alfa;
  if (brilla > 0) { const g = ui.createRadialGradient(0, -200, 40, 0, -200, 420); g.addColorStop(0, `rgba(255,214,140,${0.35 * brilla})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ui.fillStyle = g; ui.fillRect(-450, -650, 900, 950); }
  const zap = '#1b1724';
  ui.fillStyle = pant;
  if (sentado) { rect(-80, -20, 160, 60, 26); ui.fill(); }
  else { [-1, 1].forEach(k => { ui.save(); ui.translate(k * 32, -10); ui.rotate(k * paso); ui.fillStyle = pant; rect(-24, -14, 48, 278, 22); ui.fill(); ui.fillStyle = zap; ui.beginPath(); ui.ellipse(k * 4, 268, 36, 16, 0, 0, 7); ui.fill(); ui.restore(); }); }
  ui.rotate(inclina);
  const hy = hombros;
  // pelo largo por detrás
  if (peinado === 'largo') { ui.fillStyle = pelo; rect(-64, -430 + hy, 128, 170, 56); ui.fill(); }
  // torso
  rect(-78, -292 + hy * 0.5, 156, 312 - hy * 0.5, 58); ui.fillStyle = camisa; ui.fill();
  ui.save(); ui.clip(); ui.fillStyle = 'rgba(0,0,0,0.13)'; ui.fillRect(26, -320, 80, 360); ui.restore();
  // brazos
  [[-1, bI], [1, bD]].forEach(([k, a]) => { ui.save(); ui.translate(k * 64, -258 + hy); ui.rotate(-k * a);
    rect(-23, -6, 46, 222, 23); ui.fillStyle = camisa; ui.fill(); ui.fillStyle = 'rgba(0,0,0,0.08)'; ui.fill();
    ui.fillStyle = piel; ui.beginPath(); ui.arc(0, 222, 23, 0, 7); ui.fill();
    if (hoja && k === 1) { ui.save(); ui.translate(0, 250); ui.rotate(k * a - 0.1); sh(12, 4); ui.fillStyle = '#fbf8f0'; ui.fillRect(-70, -10, 140, 104); nosh();
      ui.strokeStyle = '#e0604a'; ui.lineWidth = 5; ui.beginPath(); ui.moveTo(-40, 50); ui.lineTo(-40, 20); ui.lineTo(-15, 2); ui.lineTo(10, 20); ui.lineTo(10, 50); ui.closePath(); ui.stroke();
      ui.fillStyle = '#f4c84a'; ui.beginPath(); ui.arc(42, 14, 13, 0, 7); ui.fill(); ui.strokeStyle = '#5a8ad8'; [24, 40, 54].forEach(px => { ui.beginPath(); ui.moveTo(px, 82); ui.lineTo(px, 56); ui.stroke(); }); ui.restore(); }
    ui.restore(); });
  // cuello y cabeza (sin cara)
  ui.fillStyle = piel; ui.fillRect(-19, -326 + hy, 38, 44);
  ui.save(); ui.translate(0, -378 + hy); ui.rotate(cabezaI);
  ui.beginPath(); ui.ellipse(0, 0, 54, 64, 0, 0, 7); ui.fill();
  ui.fillStyle = 'rgba(0,0,0,0.07)'; ui.beginPath(); ui.ellipse(16, 4, 38, 58, 0, -PI / 2, PI / 2); ui.fill();
  ui.fillStyle = pelo; ui.beginPath(); ui.ellipse(0, -18, 58, 52, 0, PI * 0.96, PI * 2.04); ui.fill();
  if (peinado === 'largo') { ui.beginPath(); ui.ellipse(-30, -26, 40, 34, -0.4, 0, 7); ui.fill(); }
  ui.restore();
  ui.restore();
}
function globo2D(t, t0, texto, x, y, { hasta = 1e9, tam = 60, color = '#2a2438', abajo = true } = {}) {
  if (t < t0 || t > hasta) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6;
  ui.save(); ui.translate(x, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); sh(24, 8); ui.fillStyle = '#ffffff'; rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill();
  ui.beginPath(); if (abajo) { ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); } ui.fill(); nosh(); ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
function etiqueta(t, t0, txt, x, y, { color = AMA, tam = 46, fondoC = 'rgba(46,30,18,0.92)' } = {}) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.25), e = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(txt).width + 50, h = tam * 1.5;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(16, 6); rect(-w / 2, -h / 2, w, h, 18); ui.fillStyle = fondoC; ui.fill(); nosh(); ui.lineWidth = 4; ui.strokeStyle = color; ui.stroke();
  ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 3); ui.restore();
}
// ---------- paleta: papel de mapa antiguo, tinta azul, rojo para la trampa ----------
const P = { papel: '#efe0bc', papel2: '#e3cd9e', sepia: '#8a6a43', sepia2: '#5e4528', tinta: '#1f4e8c', tinta2: '#2f6fb8', rojo: '#c8322c', pared: '#3b2a1c', pared2: '#22170e', madera: '#7a5232', madera2: '#5a3a22', luz: '#ffd98a', otro: '#f5f1e6', naranja: '#e0862a' };
const ease = k => 1 - Math.pow(1 - k, 3);
const sh = (blur = 24, y = 8, c = 'rgba(0,0,0,0.35)') => { ui.shadowColor = c; ui.shadowBlur = blur; ui.shadowOffsetY = y; };
const nosh = () => { ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0; };
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
const camL = (a, b, k) => camara(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
function fondo(c1, c2) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3); }
function mesa(t) { fondo('#5a3a22', '#3e2716'); ui.strokeStyle = 'rgba(0,0,0,0.12)'; ui.lineWidth = 3; for (let y = -H; y < H * 2; y += 46) { ui.beginPath(); ui.moveTo(-W, y); ui.bezierCurveTo(0, y + 14, W, y - 14, W * 2, y + 6); ui.stroke(); } }

// mapa de papel: espacio local 1000x1000, el pueblo falso en (0,-40)
const AG = [0, -40];
function mapaPapel(t, x, y, w, h, o = {}) {
  const { otro = false, punto = 0, nombre = 0, anillo = 0, rot = 0, revela = 1, pluma = 0, casa = 0, oscuro = 0 } = o;
  ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(w / 1000, h / 1000);
  sh(40, 16, 'rgba(0,0,0,0.45)'); rect(-500, -500, 1000, 1000, 12); ui.fillStyle = otro ? P.otro : P.papel; ui.fill(); nosh();
  ui.save(); rect(-500, -500, 1000, 1000, 12); ui.clip();
  if (revela < 1) { ui.beginPath(); ui.rect(-500, -500, 1000 * revela, 1000); ui.clip(); }
  if (!otro) { const r = azar(31); for (let i = 0; i < 10; i++) { ui.fillStyle = 'rgba(140,100,50,0.08)'; ui.beginPath(); ui.arc(-500 + r() * 1000, -500 + r() * 1000, 60 + r() * 130, 0, 7); ui.fill(); } }
  else { ui.fillStyle = P.naranja; ui.fillRect(-500, -500, 1000, 46); ui.fillStyle = '#2f8a5a'; ui.fillRect(-500, -454, 1000, 12); }
  ui.strokeStyle = otro ? 'rgba(40,120,80,0.14)' : 'rgba(90,60,30,0.15)'; ui.lineWidth = 2;
  for (let k = -400; k < 500; k += 100) { ui.beginPath(); ui.moveTo(k, -500); ui.lineTo(k, 500); ui.moveTo(-500, k); ui.lineTo(500, k); ui.stroke(); }
  ui.strokeStyle = otro ? 'rgba(60,140,90,0.5)' : 'rgba(120,85,45,0.42)'; ui.lineWidth = 3;
  [[-290, -270], [300, -300], [-310, 300], [290, 290]].forEach(([cx, cy], j) => { for (let k = 1; k <= 4; k++) { ui.beginPath(); ui.ellipse(cx, cy, 34 * k + j * 6, 24 * k, j * 0.6, 0, 7); ui.stroke(); } });
  ui.lineCap = 'round'; ui.lineJoin = 'round';
  ui.strokeStyle = otro ? '#4a9ad8' : P.tinta2; ui.lineWidth = 14; ui.beginPath(); ui.moveTo(-520, 150); ui.bezierCurveTo(-300, 60, -200, 280, 0, 220); ui.bezierCurveTo(200, 160, 260, 400, 520, 350); ui.stroke();
  const camino = (pts, col, ancho) => { ui.strokeStyle = col; ui.lineWidth = ancho; ui.beginPath(); pts.forEach(([a, b], i) => i ? ui.lineTo(a, b) : ui.moveTo(a, b)); ui.stroke(); };
  const A = [[-520, -130], [-260, -60], [0, -40], [260, -10], [520, -60]], B = [[-60, -520], [-20, -260], [0, -40], [40, 200], [80, 520]], Cc = [[-520, 380], [-200, 330], [40, 200]], D = [[260, -10], [330, -300], [420, -520]];
  [A, B, Cc, D].forEach((p, i) => { camino(p, otro ? '#b0461e' : P.sepia2, i < 2 ? 18 : 12); camino(p, otro ? '#f2b04a' : '#f6ead0', i < 2 ? 8 : 5); });
  // otros pueblos: punto y garabato (ilegible a propósito)
  [[-260, -60], [260, -10], [-200, 330], [330, -300], [-60, -400]].forEach(([a, b], i) => { ui.fillStyle = otro ? '#2b2b2b' : P.sepia2; ui.beginPath(); ui.arc(a, b, 11, 0, 7); ui.fill();
    ui.strokeStyle = otro ? 'rgba(40,40,40,0.55)' : 'rgba(70,50,30,0.55)'; ui.lineWidth = 5; ui.beginPath(); for (let k = 0; k <= 70 + i * 8; k += 6) { const xx = a + 20 + k, yy = b - 22 + Math.sin(k * 0.5 + i) * 6; k ? ui.lineTo(xx, yy) : ui.moveTo(xx, yy); } ui.stroke(); });
  // cartela
  ui.fillStyle = otro ? 'rgba(255,255,255,0.9)' : 'rgba(250,240,215,0.9)'; rect(-470, 400, 330, 76, 10); ui.fill(); ui.strokeStyle = otro ? '#b0461e' : P.sepia2; ui.lineWidth = 4; ui.stroke();
  ui.font = '800 40px Poppins'; ui.fillStyle = otro ? '#b0461e' : P.sepia2; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('NUEVA YORK', -305, 440);
  // el pueblo falso
  if (punto > 0) { ui.fillStyle = P.rojo; ui.beginPath(); ui.arc(AG[0], AG[1], 18 * rebote(clamp(punto)), 0, 7); ui.fill(); ui.strokeStyle = '#fff4dc'; ui.lineWidth = 5; ui.stroke(); }
  let tipX = AG[0] + 4, tipY = AG[1];
  if (nombre > 0) { ui.font = '800 68px Poppins'; ui.textAlign = 'left'; ui.textBaseline = 'alphabetic'; const wn = ui.measureText('AGLOE').width;
    ui.save(); ui.beginPath(); ui.rect(30, -150, nombre >= 1 ? wn + 80 : wn * nombre + 20, 140); ui.clip(); ui.transform(1, 0, -0.2, 1, 0, 0); ui.fillStyle = P.rojo; ui.fillText('AGLOE', 34 + 12, -62); ui.restore();
    tipX = 34 + wn * nombre; tipY = -78 + Math.sin(t * 30) * 14 * (nombre < 1 ? 1 : 0); }
  if (casa > 0) { const k = rebote(clamp(casa)); ui.save(); ui.translate(AG[0], AG[1] + 18); ui.scale(k, k); sh(10, 4); ui.fillStyle = '#9b6b3f'; ui.fillRect(-34, -48, 68, 48); ui.fillStyle = '#5a3a22'; ui.beginPath(); ui.moveTo(-44, -46); ui.lineTo(0, -84); ui.lineTo(44, -46); ui.closePath(); ui.fill(); nosh(); ui.fillStyle = P.luz; ui.fillRect(-10, -30, 20, 30); ui.restore(); }
  if (anillo > 0) { ui.globalAlpha = clamp(anillo); ui.strokeStyle = P.rojo; ui.lineWidth = 8; for (let i = 0; i < 2; i++) { const u = (t * 1.2 + i / 2) % 1; ui.globalAlpha = clamp(anillo) * (1 - u); ui.beginPath(); ui.arc(AG[0], AG[1], 34 + u * 90, 0, 7); ui.stroke(); } ui.globalAlpha = clamp(anillo); ui.lineWidth = 9; ui.beginPath(); ui.arc(AG[0], AG[1], 44, 0, 7); ui.stroke(); ui.globalAlpha = 1; }
  ui.restore();
  if (oscuro) { ui.fillStyle = `rgba(30,20,10,${oscuro})`; ui.fillRect(-500, -500, 1000, 1000); }
  if (pluma > 0) pluma2(tipX, tipY, 1.2);
  ui.restore();
}
// pluma de tinta con la punta en (x,y), cuerpo hacia arriba a la derecha
function pluma2(x, y, s) { ui.save(); ui.translate(x, y); ui.rotate(0.55); ui.scale(s, s); sh(18, 10, 'rgba(0,0,0,0.35)');
  ui.fillStyle = '#d9b44a'; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(-14, -60); ui.lineTo(14, -60); ui.closePath(); ui.fill();
  ui.fillStyle = '#1f2a44'; rect(-18, -330, 36, 272, 14); ui.fill(); nosh(); ui.fillStyle = '#d9b44a'; ui.fillRect(-18, -250, 36, 10); ui.fillStyle = 'rgba(255,255,255,0.18)'; ui.fillRect(-10, -320, 7, 250); ui.restore(); }

// lámpara colgante con cono de luz
function lampara(t, x, y, f = 0) {
  const dx = Math.sin(t * 1.3 + f) * 6;
  ui.strokeStyle = '#140d08'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(x, -2000); ui.lineTo(x + dx, y - 60); ui.stroke();
  const g = ui.createLinearGradient(0, y, 0, y + 760); g.addColorStop(0, 'rgba(255,217,138,0.33)'); g.addColorStop(1, 'rgba(255,217,138,0)'); ui.fillStyle = g;
  ui.beginPath(); ui.moveTo(x + dx - 80, y); ui.lineTo(x + dx + 80, y); ui.lineTo(x + 320, y + 760); ui.lineTo(x - 320, y + 760); ui.closePath(); ui.fill();
  sh(20, 6); ui.fillStyle = '#2f5a4a'; ui.beginPath(); ui.moveTo(x + dx - 30, y - 64); ui.lineTo(x + dx + 30, y - 64); ui.lineTo(x + dx + 96, y); ui.lineTo(x + dx - 96, y); ui.closePath(); ui.fill(); nosh();
  ui.fillStyle = P.luz; ui.shadowColor = P.luz; ui.shadowBlur = 40; ui.beginPath(); ui.ellipse(x + dx, y, 64, 13, 0, 0, 7); ui.fill(); nosh();
}
function cuadro2(t, x, y, w, h, o = {}) { sh(16, 6); ui.fillStyle = '#4a2e18'; ui.fillRect(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28); nosh(); mapaPapel(t, x, y, w, h, o); }
function pared(t) { fondo(P.pared2, P.pared); ui.fillStyle = 'rgba(255,230,180,0.035)'; for (let x = -W; x < W * 2; x += 96) ui.fillRect(x, -H, 44, H * 3);
  ui.fillStyle = '#24170e'; ui.fillRect(-W, 1420, W * 3, H * 2); ui.fillStyle = 'rgba(255,220,160,0.05)'; for (let x = -W; x < W * 2; x += 150) ui.fillRect(x, 1420, 6, H * 2); ui.fillStyle = '#4a3020'; ui.fillRect(-W, 1405, W * 3, 18); }
// brazo dibujado por delante (mismo cálculo que persona())
function brazoFrente(x, y, s, k, a, camisa, piel = '#d9a487') { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.translate(k * 64, -258); ui.rotate(-k * a); rect(-23, -6, 46, 222, 23); ui.fillStyle = camisa; ui.fill(); ui.fillStyle = piel; ui.beginPath(); ui.arc(0, 222, 23, 0, 7); ui.fill(); ui.restore(); }
const mano = (x, y, s, k, a) => [x + s * (k * 64 + k * Math.sin(a) * 222), y + s * (-258 + Math.cos(a) * 222)];
// oficina de cartógrafos: dos hombres en una mesa de dibujo bajo lámparas
const TAB = { x: 540, y: 1075, w: 470, h: 330 };
const C1 = '#2f5a9a', C2 = '#7a4a2a';
function oficina(t) {
  pared(t);
  cuadro2(t, 860, 560, 190, 150, { otro: false }); cuadro2(t, 200, 520, 150, 200, {});
  // estante con rollos de mapas
  ui.fillStyle = P.madera2; ui.fillRect(60, 760, 300, 14); [[90, '#e9d6a8'], [150, '#d8c08a'], [210, '#efe0bc'], [270, '#cdb27c']].forEach(([x, c]) => { ui.fillStyle = c; rect(x - 22, 650, 44, 112, 20); ui.fill(); ui.fillStyle = 'rgba(0,0,0,0.12)'; ui.beginPath(); ui.ellipse(x, 655, 20, 8, 0, 0, 7); ui.fill(); });
  lampara(t, 360, 790, 0); lampara(t, 720, 790, 2);
  const a1 = 1.2 + Math.sin(t * 9) * 0.03, a2 = 1.05, dibuja = prog(t, 0.6, 1.6);
  persona(175, 1330, 1.0, { camisa: C1, bD: a1, pelo: '#2a1e1c', cabezaI: 0.08 });
  persona(905, 1330, 1.0, { camisa: C2, bI: a2, pelo: '#6a4a2a', peinado: 'corto', cabezaI: -0.06 + Math.sin(t * 1.4) * 0.03, inclina: -0.05 });
  // mesa de dibujo inclinada
  ui.fillStyle = P.madera2; [-1, 1].forEach(k => { ui.save(); ui.translate(TAB.x + k * 170, TAB.y + TAB.h / 2); ui.rotate(k * 0.08); ui.fillRect(-12, 0, 24, 330); ui.restore(); });
  ui.fillRect(TAB.x - 190, TAB.y + TAB.h / 2 + 220, 380, 16);
  sh(30, 12); rect(TAB.x - TAB.w / 2 - 22, TAB.y - TAB.h / 2 - 22, TAB.w + 44, TAB.h + 44, 14); ui.fillStyle = P.madera; ui.fill(); nosh();
  mapaPapel(t, TAB.x, TAB.y, TAB.w, TAB.h, { punto: dibuja });
  // luz de lámpara sobre el papel
  const g = ui.createRadialGradient(TAB.x, TAB.y - 60, 30, TAB.x, TAB.y, 360); g.addColorStop(0, 'rgba(255,225,150,0.22)'); g.addColorStop(1, 'rgba(255,225,150,0)'); ui.fillStyle = g; ui.fillRect(TAB.x - 300, TAB.y - 250, 600, 500);
  brazoFrente(905, 1330, 1.0, -1, a2, C2);
  const [hx, hy] = mano(175, 1330, 1.0, 1, a1), tx = TAB.x + AG[0] * TAB.w / 1000 + Math.cos(t * 9) * 5, ty = TAB.y + AG[1] * TAB.h / 1000 + Math.sin(t * 9) * 3;
  ui.save(); ui.strokeStyle = '#1f2a44'; ui.lineWidth = 12; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(tx, ty); ui.lineTo(hx + (hx - tx) * 0.5, hy + (hy - ty) * 0.5); ui.stroke(); ui.strokeStyle = '#d9b44a'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(tx, ty); ui.lineTo(lerp(tx, hx, 0.25), lerp(ty, hy, 0.25)); ui.stroke(); ui.restore();
  brazoFrente(175, 1330, 1.0, 1, a1, C1);
}
const P0 = [540, 1040, 1.15];

// trampa de cepo: c = 0 abierta, 1 cerrada
function trampa(x, y, s, c, alfa = 1) { if (alfa <= 0) return; ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha = alfa; const off = lerp(150, 10, c);
  ui.strokeStyle = P.rojo; ui.fillStyle = P.rojo; ui.lineWidth = 16; ui.lineCap = 'round'; ui.lineJoin = 'round'; sh(20, 8, 'rgba(0,0,0,0.4)');
  ui.beginPath(); ui.arc(0, -off, 150, PI, 2 * PI); ui.stroke(); ui.beginPath(); ui.arc(0, off, 150, 0, PI); ui.stroke();
  for (let i = 0; i < 7; i++) { const xx = -135 + i * 45; ui.beginPath(); ui.moveTo(xx - 14, -off); ui.lineTo(xx + 8, -off + 40); ui.lineTo(xx + 22, -off); ui.closePath(); ui.fill(); ui.beginPath(); ui.moveTo(xx + 8, off); ui.lineTo(xx + 30, off - 40); ui.lineTo(xx + 44, off); ui.closePath(); ui.fill(); }
  ui.lineWidth = 12; [-1, 1].forEach(k => { ui.beginPath(); ui.moveTo(k * 150, -off); ui.lineTo(k * 175, 0); ui.lineTo(k * 150, off); ui.stroke(); ui.beginPath(); ui.arc(k * 190, 0, 22, 0, 7); ui.stroke(); });
  nosh(); ui.restore(); }
function sello(t, t0, txt, x, y, { rot = -0.16, tam = 120 } = {}) { if (t < t0) return; const k = prog(t, t0, t0 + 0.18), e = lerp(2.2, 1, ease(k)); ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(e, e); ui.globalAlpha = clamp(k * 2) * 0.95;
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(txt).width + 70, h = tam * 1.35; ui.strokeStyle = P.rojo; ui.lineWidth = 12; rect(-w / 2, -h / 2, w, h, 18); ui.stroke(); ui.lineWidth = 4; rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ui.stroke();
  ui.fillStyle = P.rojo; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 6); ui.restore(); }
function lupa(t, x, y, r, dibujo, zoom = 1.9) { ui.save(); ui.beginPath(); ui.arc(x, y, r, 0, 7); ui.clip(); ui.translate(x, y); ui.scale(zoom, zoom); ui.translate(-x, -y); dibujo(); ui.restore();
  ui.save(); ui.strokeStyle = P.madera; ui.lineWidth = 40; ui.lineCap = 'round'; sh(24, 10); ui.beginPath(); ui.moveTo(x + r * 0.78, y + r * 0.78); ui.lineTo(x + r * 1.55, y + r * 1.55); ui.stroke(); nosh();
  ui.strokeStyle = '#2a1c12'; ui.lineWidth = 20; ui.beginPath(); ui.arc(x, y, r, 0, 7); ui.stroke(); ui.strokeStyle = 'rgba(255,255,255,0.35)'; ui.lineWidth = 10; ui.beginPath(); ui.arc(x, y, r - 24, PI * 1.1, PI * 1.45); ui.stroke(); ui.restore(); }
function rosa(t, x, y, r, a = 0.25) { ui.save(); ui.translate(x, y); ui.rotate(t * 0.15); ui.globalAlpha = a; ui.fillStyle = P.sepia2; ui.strokeStyle = P.sepia2; ui.lineWidth = 4;
  ui.beginPath(); ui.arc(0, 0, r, 0, 7); ui.stroke(); ui.beginPath(); ui.arc(0, 0, r * 0.8, 0, 7); ui.stroke();
  for (let i = 0; i < 8; i++) { const l = i % 2 ? r * 0.55 : r * 0.95; ui.save(); ui.rotate(i * PI / 4); ui.beginPath(); ui.moveTo(0, -l); ui.lineTo(r * 0.1, 0); ui.lineTo(-r * 0.1, 0); ui.closePath(); ui.fill(); ui.restore(); } ui.restore(); }
function fondoPapel(t) { fondo('#f1e3c2', '#dcc391'); const r = azar(77); for (let i = 0; i < 14; i++) { ui.fillStyle = 'rgba(140,100,50,0.07)'; ui.beginPath(); ui.arc(r() * W, r() * H, 80 + r() * 160, 0, 7); ui.fill(); } rosa(t, 540, 900, 430, 0.12); }

// el cruce de caminos (Catskills), con o sin tienda
function tiendaD(t, x, y, s, { sube = 1, abierta = 0, letrero = 0 } = {}) {
  if (sube <= 0) return; ui.save(); ui.translate(x, y); ui.scale(s, s);
  ui.save(); ui.scale(1, rebote(clamp(sube)));
  sh(26, 10); ui.fillStyle = '#9b6b3f'; ui.fillRect(-160, -210, 320, 210); nosh();
  ui.strokeStyle = 'rgba(60,35,15,0.3)'; ui.lineWidth = 3; for (let yy = -190; yy < 0; yy += 22) { ui.beginPath(); ui.moveTo(-160, yy); ui.lineTo(160, yy); ui.stroke(); }
  ui.fillStyle = '#5a3a22'; ui.beginPath(); ui.moveTo(-190, -205); ui.lineTo(0, -330); ui.lineTo(190, -205); ui.closePath(); ui.fill();
  ui.fillStyle = abierta ? '#ffd98a' : '#3e2616'; ui.fillRect(-34, -118, 68, 118);
  if (abierta) { ui.fillStyle = '#4a2e1a'; ui.fillRect(-34, -118, 68 * (1 - 0.75 * abierta), 118); }
  [-102, 102].forEach(wx => { ui.fillStyle = abierta ? `rgba(255,227,160,${0.5 + 0.5 * abierta})` : '#3a4a5a'; ui.fillRect(wx - 32, -150, 64, 64); ui.strokeStyle = '#5a3a22'; ui.lineWidth = 6; ui.strokeRect(wx - 32, -150, 64, 64); ui.beginPath(); ui.moveTo(wx, -150); ui.lineTo(wx, -86); ui.moveTo(wx - 32, -118); ui.lineTo(wx + 32, -118); ui.stroke(); });
  ui.fillStyle = '#6a4428'; ui.fillRect(-180, -8, 360, 14); ui.fillStyle = '#4a2e1a'; [-170, 170].forEach(px => ui.fillRect(px - 6, -120, 12, 115)); ui.fillRect(-176, -126, 352, 12);
  ui.restore();
  if (abierta) { const g = ui.createRadialGradient(0, -40, 10, 0, -40, 260); g.addColorStop(0, `rgba(255,214,130,${0.35 * abierta})`); g.addColorStop(1, 'rgba(255,214,130,0)'); ui.fillStyle = g; ui.fillRect(-300, -300, 600, 400); }
  if (letrero > 0 && sube >= 1) { const k = rebote(clamp(letrero)); ui.save(); ui.translate(0, -238 - (1 - clamp(letrero * 1.4)) * 120); ui.scale(k, k);
    sh(14, 6); rect(-170, -46, 340, 92, 10); ui.fillStyle = '#f3e6c4'; ui.fill(); nosh(); ui.strokeStyle = '#3a2614'; ui.lineWidth = 6; ui.stroke();
    ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 40px Poppins'; ui.fillStyle = P.rojo; ui.fillText('AGLOE', 0, -14); ui.font = '800 24px Poppins'; ui.letterSpacing = '3px'; ui.fillStyle = '#3a2614'; ui.fillText('GENERAL STORE', 0, 24); ui.letterSpacing = '0px'; ui.restore(); }
  ui.restore();
}
function arbol(x, y, s, c = '#7b7a44') { ui.fillStyle = '#5a3a22'; ui.fillRect(x - 8 * s, y - 60 * s, 16 * s, 60 * s); ui.fillStyle = c; [[0, -110, 56], [-34, -80, 40], [34, -80, 40]].forEach(([a, b, r]) => { ui.beginPath(); ui.arc(x + a * s, y + b * s, r * s, 0, 7); ui.fill(); }); }
function cruce(t, o = {}) {
  const { tienda = 0, abierta = 0, letrero = 0, tarde = 0 } = o;
  const g = ui.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, tarde ? '#e7a874' : '#f2e2b6'); g.addColorStop(1, tarde ? '#f4d39c' : '#efd8a2'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H + 900);
  ui.fillStyle = tarde ? '#ffe2a8' : '#fff4d0'; ui.shadowColor = ui.fillStyle; ui.shadowBlur = 60; ui.beginPath(); ui.arc(820, tarde ? 640 : 500, 74, 0, 7); ui.fill(); nosh();
  ui.fillStyle = 'rgba(255,250,235,0.75)'; [[180, 420, 1], [640, 330, 1.3], [980, 460, 0.9]].forEach(([x, y, s], i) => { const xx = ((x + t * 14 * (1 + i * 0.3)) % 1500) - 200; [[0, 0, 60], [55, 10, 46], [-55, 12, 44]].forEach(([a, b, r]) => { ui.beginPath(); ui.arc(xx + a * s, y + b * s, r * s, 0, 7); ui.fill(); }); });
  ui.fillStyle = '#b9a06a'; [[60, 910, 420, 190], [560, 920, 460, 150], [1040, 905, 380, 200]].forEach(([x, y, rx, ry]) => { ui.beginPath(); ui.ellipse(x, y, rx, ry, 0, 0, 7); ui.fill(); });
  ui.fillStyle = '#a58c58'; [[-120, 940, 380, 120], [1180, 945, 400, 130]].forEach(([x, y, rx, ry]) => { ui.beginPath(); ui.ellipse(x, y, rx, ry, 0, 0, 7); ui.fill(); });
  ui.fillStyle = '#cbb079'; ui.fillRect(-W, 900, W * 3, H * 2);
  const r = azar(9); for (let i = 0; i < 22; i++) { const x = r() * 1200 - 60; if (Math.abs(x - 545) < 70) continue; arbol(x, 905 + r() * 6, 0.32 + r() * 0.12, i % 2 ? '#7b7a44' : '#8a8650'); }
  // caminos de tierra
  ui.fillStyle = '#a7834e'; ui.beginPath(); ui.moveTo(525, 900); ui.lineTo(565, 900); ui.lineTo(800, 2200); ui.lineTo(290, 2200); ui.closePath(); ui.fill();
  ui.beginPath(); ui.moveTo(-W, 1015); ui.lineTo(W * 2, 990); ui.lineTo(W * 2, 1062); ui.lineTo(-W, 1095); ui.closePath(); ui.fill();
  ui.strokeStyle = 'rgba(90,60,30,0.3)'; ui.lineWidth = 5; [[535, 420], [555, 670]].forEach(([a, b]) => { ui.beginPath(); ui.moveTo(a, 900); ui.lineTo(b, 2200); ui.stroke(); });
  for (let i = 0; i < 40; i++) { const x = r() * 1080, y = 1110 + r() * 800; if (Math.abs(x - lerp(545, 545, 0)) < 200 + (y - 1100) * 0.2) continue; ui.strokeStyle = '#8f8a4e'; ui.lineWidth = 4; ui.beginPath(); ui.moveTo(x - 10, y); ui.lineTo(x - 4, y - 22); ui.moveTo(x, y); ui.lineTo(x, y - 28); ui.moveTo(x + 10, y); ui.lineTo(x + 5, y - 22); ui.stroke(); }
  // poste de señales sin nombre
  ui.fillStyle = '#5a3a22'; ui.fillRect(700, 960, 14, 190); ui.save(); ui.translate(707, 990); ui.rotate(-0.12); ui.fillStyle = '#d9c08c'; ui.fillRect(-10, -18, 120, 34); ui.beginPath(); ui.moveTo(110, -18); ui.lineTo(134, -1); ui.lineTo(110, 16); ui.fill(); ui.restore();
  ui.save(); ui.translate(707, 1040); ui.rotate(0.1); ui.fillStyle = '#cbb27e'; ui.fillRect(-110, -16, 120, 32); ui.beginPath(); ui.moveTo(-110, -16); ui.lineTo(-132, 0); ui.lineTo(-110, 16); ui.fill(); ui.restore();
  tiendaD(t, 290, 1002, 0.9, { sube: tienda, abierta, letrero });
  if (tarde) { ui.fillStyle = 'rgba(120,60,30,0.08)'; ui.fillRect(-W, -H, W * 3, H * 3); }
}
// tarjeta de comentario (para el CTA final)
function comentario(t, t0, x, y, txt) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(26, 10); rect(-300, -80, 600, 160, 34); ui.fillStyle = '#ffffff'; ui.fill(); nosh(); ui.fillStyle = C1; ui.beginPath(); ui.arc(-220, 0, 46, 0, 7); ui.fill(); ui.fillStyle = '#d9a487'; ui.beginPath(); ui.arc(-220, -10, 18, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(-220, 28, 26, 16, 0, PI, 2 * PI); ui.fill();
  ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.font = '700 30px Poppins'; ui.fillStyle = '#7a6a5a'; ui.fillText('Tú', -150, -30); ui.font = '800 56px Poppins'; ui.fillStyle = '#2a1c12'; ui.fillText(txt, -150, 22);
  const late = 1 + 0.15 * Math.max(0, Math.sin(t * 6)); ui.save(); ui.translate(230, 0); ui.scale(late, late); ui.fillStyle = P.rojo; ui.beginPath(); ui.moveTo(0, 22); ui.bezierCurveTo(-40, -6, -24, -36, 0, -18); ui.bezierCurveTo(24, -36, 40, -6, 0, 22); ui.fill(); ui.restore(); ui.restore(); }

// ---------- escenas ----------
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: dos hombres dibujan un pueblo falso', dibuja(t, a) { camL(P0, [520, 1060, 1.5], suave(prog(t, 0, a.fin))); oficina(t); sinCam();
      pildora(t, 1.2, [['UN PUEBLO', BLANCO, 66], ['QUE NO EXISTÍA', AMA, 66]], { cy: 380 }); } },
  { desde: 1, nombre: '2 · Lo llamaron Agloe', dibuja(t, a) { mesa(t); const k = suave(prog(t, a.ini, a.fin)); camL([540, 940, 1.1], [600, 880, 1.55], k);
      mapaPapel(t, 540, 960, 980, 980, { punto: 1, nombre: prog(t, L(1).ini + 0.2, L(1).fin), pluma: 1, rot: -0.03 }); sinCam(); } },
  { desde: 2, nombre: '3 · Cruce de caminos vacío', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); camL([420, 1000, 1.25], [600, 1000, 1.1], k); cruce(t, {}); sinCam();
      pildora(t, L(2).ini + 0.4, [['UN CRUCE', BLANCO, 70], ['VACÍO', AMA, 70]], { cy: 380 }); } },
  { desde: 3, nombre: '4 · No fue un error: era una trampa', dibuja(t, a) { mesa(t); const k = suave(prog(t, a.ini, a.fin)), cierra = prog(t, L(4).ini + 0.1, L(4).ini + 0.28); camL([560, 920, 1.3], [620, 910, 1.6], k);
      mapaPapel(t, 540, 960, 980, 980, { punto: 1, nombre: 1, anillo: fadeIn(t, L(4).ini), rot: 0.02 }); trampa(540, 921, 0.9, cierra, fadeIn(t, L(3).ini + 1.0, 0.3)); sinCam();
      if (cierra > 0.9) { ui.fillStyle = `rgba(200,50,44,${0.35 * (1 - prog(t, L(4).ini + 0.28, L(4).ini + 0.7))})`; ui.fillRect(0, 0, W, H); }
      if (t < L(4).ini) pildora(t, L(3).ini + 0.6, [['NO FUE UN', BLANCO, 70], ['ERROR', AMA, 70]], { cy: 380 }); else pildora(t, L(4).ini + 0.1, [['ERA UNA', BLANCO, 80], ['TRAMPA', P.rojo, 80]], { cy: 380 }); } },
  { desde: 5, nombre: '5 · Si copias el mapa, copias el pueblo falso', dibuja(t, a) { mesa(t); const k = suave(prog(t, a.ini, a.fin)), rv = suave(prog(t, L(5).ini + 0.3, L(5).ini + 2.2)); camL([540, 960, 1.0], [540, 940, 1.08], k);
      mapaPapel(t, 290, 920, 440, 440, { punto: 1, nombre: 1, anillo: fadeIn(t, L(5).ini + 2.3), rot: -0.05 }); mapaPapel(t, 790, 940, 440, 440, { otro: true, revela: rv, punto: rv > 0.52 ? 1 : 0, nombre: rv > 0.55 ? 1 : 0, anillo: fadeIn(t, L(5).ini + 2.3), rot: 0.05 });
      if (rv > 0 && rv < 1) { ui.fillStyle = 'rgba(255,240,200,0.5)'; ui.fillRect(570 + 440 * rv - 6, 700, 12, 470); }
      etiqueta(t, L(5).ini + 0.2, 'ORIGINAL', 290, 1210, { color: P.luz, tam: 40 }); etiqueta(t, L(5).ini + 0.6, 'COPIA', 790, 1230, { color: P.naranja, tam: 40 }); sinCam();
      if (t < L(5).ini + 2.0) pildora(t, L(5).ini + 0.1, [['SI LO', BLANCO, 70], ['COPIABAN…', AMA, 70]], { cy: 380 }); else pildora(t, L(5).ini + 2.0, [['COPIABAN', BLANCO, 60], ['EL PUEBLO FALSO', P.rojo, 60]], { cy: 380 }); } },
  { desde: 6, nombre: '6 · Día 1', dibuja(t, a) { fondoPapel(t); const b = Math.abs(Math.sin(t * 7)) * 26; persona(540, 1330 - b, 1.25, { camisa: C1, bI: 2.6 + Math.sin(t * 9) * 0.15, bD: 2.6 + Math.sin(t * 9 + 1) * 0.15 });
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'HISTORIAS REALES', color: P.rojo, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 7, nombre: '7 · Sígueme', dibuja(t, a) { fondoPapel(t + 3); camL([540, 960, 1.0], [540, 990, 1.08], suave(prog(t, a.ini, a.fin))); persona(540, 1330, 1.25, { camisa: C2, bD: 2.5 + Math.sin(t * 11) * 0.3, pelo: '#6a4a2a' }); sinCam();
      pildora(t, L(7).ini + 0.05, [['SÍGUEME', P.rojo, 110]], { cy: 380 }); pildora(t, L(7).ini + 1.0, [['ESTO SE PONE', BLANCO, 58], ['RARO', AMA, 58]], { cy: 1270 }); } },
  { desde: 8, nombre: '8 · El mapa de la competencia (lupa)', dibuja(t, a) { mesa(t + 5); const k = suave(prog(t, a.ini, a.fin)); camL([540, 960, 1.0], [540, 930, 1.12], k);
      const m = () => mapaPapel(t, 540, 960, 900, 900, { otro: true, punto: 1, nombre: 1, anillo: fadeIn(t, L(8).ini + 2.6) }); m();
      const u = suave(prog(t, L(8).ini + 0.6, L(8).ini + 2.4)), lx = lerp(220, 540, u), ly = lerp(1260, 924, u); lupa(t, lx, ly, 170, m); sinCam();
      pildora(t, L(8).ini + 0.3, [['EL MAPA DE', BLANCO, 60], ['LA COMPETENCIA', P.naranja, 60]], { cy: 380 }); } },
  { desde: 9, nombre: '9 · Mismo nombre, mismo cruce', dibuja(t, a) { mesa(t + 8); camL([540, 960, 1.12], [540, 960, 1.0], suave(prog(t, a.ini, a.fin)));
      mapaPapel(t, 290, 1000, 440, 440, { punto: 1, nombre: 1, anillo: 1, rot: -0.04 }); mapaPapel(t, 790, 1000, 440, 440, { otro: true, punto: 1, nombre: 1, anillo: 1, rot: 0.04 }); sinCam();
      lista(t, [[L(9).ini + 0.1, 'MISMO NOMBRE'], [L(9).ini + 1.1, 'MISMO CRUCE']]); } },
  { desde: 10, nombre: '10 · Los acusaron · "Agloe existe"', dibuja(t, a) { const resp = t >= L(11).ini; camL(resp ? [600, 1020, 1.15] : [430, 1040, 1.2], resp ? [660, 1000, 1.28] : [480, 1030, 1.1], suave(prog(t, resp ? L(11).ini : a.ini, resp ? L(12).ini : L(11).ini)));
      pared(t); cuadro2(t, 860, 600, 200, 160, {}); cuadro2(t, 200, 560, 150, 190, {}); lampara(t, 540, 760, 1);
      persona(290, 1380, 1.15, { camisa: C1, bD: resp ? 0.3 : 1.5, cabezaI: resp ? 0.05 : 0 });
      persona(800, 1380, 1.15, { camisa: '#5d6470', pelo: '#1a1a1a', bI: resp ? 2.4 + Math.sin(t * 8) * 0.12 : 0.15, bD: 0.15 });
      if (!resp) { brazoFrente(290, 1380, 1.15, 1, 1.5, C1); mapaPapel(t, 800 + 80, 1250, 200, 160, { otro: true, punto: 1, rot: 0.15 }); }
      sinCam(); if (!resp) sello(t, L(10).ini + 0.5, '¡COPIA!', 540, 520);
      else { globo2D(t, L(11).ini + 1.0, '¡AGLOE EXISTE!', 720, 640, { tam: 62 }); pildora(t, L(11).ini + 0.1, [['ELLOS', BLANCO, 60], ['RESPONDIERON', AMA, 60]], { cy: 380, hasta: L(11).ini + 1.0 }); } } },
  { desde: 12, nombre: '11 · Y tenían razón: la tienda', dibuja(t, a) { camL([420, 960, 1.05], [330, 930, 1.35], suave(prog(t, a.ini, a.fin))); cruce(t, { tienda: 1, abierta: 1, letrero: 1, tarde: 1 }); sinCam();
      pildora(t, L(12).ini + 0.1, [['TENÍAN', BLANCO, 80], ['RAZÓN', AMA, 80]], { cy: 380 }); } },
  { desde: 13, nombre: '12 · Alguien vio el nombre y abrió una tienda', dibuja(t, a) { const sube = prog(t, L(13).ini + 2.6, L(13).ini + 3.4); camL([620, 1060, 1.25], [460, 1000, 1.08], suave(prog(t, a.ini, a.fin))); cruce(t, { tienda: sube, letrero: 0 });
      persona(790, 1420, 0.95, { camisa: '#a0522d', bI: 0.35, bD: 0.35, cabezaI: 0.1, pelo: '#3a2416' });
      mapaPapel(t, 790, 1180, 230, 170, { punto: 1, nombre: 1, anillo: fadeIn(t, L(13).ini + 0.4), rot: -0.06 }); ui.fillStyle = '#d9a487'; [-1, 1].forEach(k => { ui.beginPath(); ui.arc(790 + k * 112, 1200, 22, 0, 7); ui.fill(); }); sinCam();
      if (t < L(13).ini + 2.4) pildora(t, L(13).ini + 0.3, [['VIO EL NOMBRE', BLANCO, 58], ['EN UN MAPA', AMA, 58]], { cy: 380 }); else pildora(t, L(13).ini + 2.5, [['Y ABRIÓ', BLANCO, 66], ['UNA TIENDA', AMA, 66]], { cy: 380 }); } },
  { desde: 14, nombre: '13 · AGLOE GENERAL STORE', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); camL([310, 870, 2.0], [295, 840, 2.4], k); cruce(t, { tienda: 1, letrero: prog(t, L(14).ini + 0.1, L(14).ini + 0.6), abierta: suave(prog(t, L(14).ini + 0.6, L(14).ini + 1.4)) }); sinCam(); } },
  { desde: 15, nombre: '14 · El pueblo falso se volvió real', dibuja(t, a) { mesa(t + 2); camL([540, 940, 1.2], [540, 920, 1.6], suave(prog(t, a.ini, a.fin)));
      mapaPapel(t, 540, 960, 980, 980, { punto: 1, nombre: 1, casa: prog(t, L(15).ini + 1.2, L(15).ini + 1.7), rot: -0.02 }); sinCam();
      if (t < L(15).ini + 1.2) pildora(t, L(15).ini + 0.1, [['EL PUEBLO', BLANCO, 70], ['FALSO…', P.rojo, 70]], { cy: 380 }); else pildora(t, L(15).ini + 1.2, [['…AHORA ERA', BLANCO, 70], ['REAL', VERDE, 70]], { cy: 380 }); } },
  { desde: 16, nombre: '15 · Comenta "Agloe" y sígueme', dibuja(t, a) { fondoPapel(t + 6); persona(300, 1400, 1.05, { camisa: C1, bD: 2.5 + Math.sin(t * 11) * 0.3 });
      comentario(t, L(16).ini + 0.2, 640, 820, 'Agloe');
      pildora(t, L(16).ini + 0.05, [['COMENTA', BLANCO, 74], ['"AGLOE"', P.rojo, 74]], { cy: 380 }); pildora(t, L(16).ini + 1.4, [['Y SÍGUEME', AMA, 72]], { cy: 1180, cx: 640 }); } },
  { desde: 17, nombre: '16 · …y vuelve al inicio (loop)', dibuja(t, a) { const k = 1 - suave(prog(t, a.ini, DUR - 0.25)), fase = t - DUR; camL(P0, [540, 980, 1.0], k); oficina(fase); sinCam(); } },
];
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));
window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  sinCam(); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); sinCam();
  const v = ui.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,15,5,0.4)'); ui.fillStyle = v; ui.fillRect(0, 0, W, H);
  subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.12); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,245,220,${(1 - f) * 0.3})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
