// Curiosidades de comida · Día 1 · La miel casi nunca se echa a perder (Smithsonian Magazine)
// Animación 2D plana (estilo ilustración), todo dibujado en canvas. Loop: el último cuadro es el primero.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
const W = 1080, H = 1920, AMA = '#FFC83A', VERDE = '#8BE36B', ROJO = '#FF6B5B', BLANCO = '#ffffff';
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
const SUBS = ["La miel que tienes en tu *cocina…* podría durar *más que tú.*", "En *tumbas egipcias* de *miles de años,* encontraron *vasijas con miel.*", "¿Cómo aguanta tanto *sin dañarse?*", "Primero: casi *no tiene agua.*", "Y tiene *muchísima azúcar.*", "Si cae una *bacteria,* la miel le *roba el agua…* y la *seca.*", "Además, la miel es *ácida.*", "Y las abejas le agregan *una enzima…*", "…que produce *agua oxigenada.*", "*Día 1* contándote curiosidades de *lo que comes* todos los días.", "*Sígueme,* que falta *el truco.*", "¿Tu miel se puso *dura* y con *granitos?*", "*No está dañada.* Solo se *cristalizó.*", "Pon el frasco a *baño maría,* en *agua tibia,* y revuelve.", "Su verdadero enemigo es *el agua.*", "Una *cuchara mojada,* o el *frasco abierto…* y ahí sí *se daña.*", "*Comenta* qué comida quieres para *mañana* y *sígueme.*", "Así que *tápala bien,* porque…"];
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

function chip(t, t0, txt, x, y, col = VERDE) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.font = '800 50px Poppins'; const w = ui.measureText(txt).width + 110;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(20, 6); rect(-w / 2, -45, w, 90, 45); ui.fillStyle = 'rgba(18,18,40,0.92)'; ui.fill(); nosh();
  ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = 20 * (0.6 + 0.4 * Math.sin(t * 6)); ui.beginPath(); ui.arc(-w / 2 + 48, 0, 18, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#fff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 82, 3); ui.restore(); }
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
// ---------- paleta miel / Egipto ----------
const M = { miel: '#F2A516', miel2: '#FFCC4D', ambar: '#C8670E', ambar2: '#7E3C0A', arena: '#EBCB8E', arena2: '#D2AA66', negro: '#16120C', lapis: '#1F3F8F', lapis2: '#2E5BC0', lapis3: '#14285C', madera: '#9A6234', madera2: '#6E421F', crema: '#FFF4DC' };
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mezclaC = (a, b, k) => { const x = hexRgb(a), y = hexRgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',')})`; };
function deriva(t, a, x0, y0, z0, x1, y1, z1) { const k = suave(prog(t, a.ini, a.fin)); camara(lerp(x0, x1, k), lerp(y0, y1, k), lerp(z0, z1, k)); }

// frasco de miel; origen = centro de la base. tapa 0 cerrada · 1 abierta
function frasco(x, y, s, { tapa = 0, nivel = 0.82, cristal = 0, t = 0, etiqueta = true, sinTapa = false } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s);
  ui.fillStyle = 'rgba(60,30,0,0.22)'; ui.beginPath(); ui.ellipse(0, 6, 200, 28, 0, 0, 7); ui.fill();
  sh(30, 10, 'rgba(80,40,0,0.3)'); rect(-170, -400, 340, 400, 60); ui.fillStyle = 'rgba(255,250,235,0.4)'; ui.fill(); nosh();
  ui.save(); rect(-158, -388, 316, 376, 50); ui.clip();
  const top = -12 - 370 * nivel, g = ui.createLinearGradient(0, top, 0, 0); g.addColorStop(0, M.miel2); g.addColorStop(1, M.ambar); ui.fillStyle = g;
  ui.beginPath(); ui.moveTo(-170, top); for (let i = 0; i <= 10; i++) ui.lineTo(-170 + i * 34, top + Math.sin(t * 2 + i * 0.8) * 4); ui.lineTo(170, 10); ui.lineTo(-170, 10); ui.fill();
  if (cristal > 0) { const r = azar(21); ui.globalAlpha = cristal; ui.fillStyle = 'rgba(255,236,190,0.55)'; ui.fillRect(-170, top, 340, 420); ui.fillStyle = '#FFF6DA';
    for (let i = 0; i < 320; i++) { const px = -160 + r() * 320, py = top + 6 + r() * (-top), q = 5 + r() * 8; ui.fillRect(px, py, q, q); } ui.globalAlpha = 1; }
  ui.restore();
  ui.fillStyle = 'rgba(255,255,255,0.5)'; rect(-138, -350, 32, 250, 16); ui.fill(); ui.fillStyle = 'rgba(255,255,255,0.3)'; rect(-94, -350, 14, 110, 7); ui.fill();
  if (etiqueta) { rect(-118, -255, 236, 118, 20); ui.fillStyle = M.crema; ui.fill(); ui.strokeStyle = M.ambar2; ui.lineWidth = 6; ui.stroke(); ui.font = '800 62px Poppins'; ui.fillStyle = M.ambar2; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('MIEL', 0, -192); }
  rect(-132, -440, 264, 50, 16); ui.fillStyle = 'rgba(255,250,235,0.55)'; ui.fill();
  if (sinTapa) { ui.restore(); return; }
  ui.save(); ui.translate(340 * tapa, lerp(-446, -12, tapa) - Math.sin(tapa * PI) * 220); ui.rotate(Math.sin(tapa * PI) * 0.5);
  sh(14, 6); rect(-150, -60, 300, 72, 18); ui.fillStyle = M.ambar2; ui.fill(); nosh(); rect(-150, -60, 300, 24, 12); ui.fillStyle = '#A9561A'; ui.fill();
  ui.restore(); ui.restore();
}
function cocina(t, { tapa = 0, cristal = 0 } = {}) {
  ui.fillStyle = M.arena; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.fillStyle = '#F3DDAE'; ui.fillRect(-W, 640, W * 3, 420); ui.strokeStyle = 'rgba(160,110,40,0.22)'; ui.lineWidth = 4;
  for (let x = -W; x < W * 2; x += 90) { ui.beginPath(); ui.moveTo(x, 640); ui.lineTo(x, 1060); ui.stroke(); } for (let y = 640; y <= 1060; y += 90) { ui.beginPath(); ui.moveTo(-W, y); ui.lineTo(W * 2, y); ui.stroke(); }
  sh(20, 6); rect(110, 160, 400, 420, 22); ui.fillStyle = '#FFFFFF'; ui.fill(); nosh();
  const g = ui.createLinearGradient(0, 180, 0, 560); g.addColorStop(0, '#6FB8EC'); g.addColorStop(1, '#CDEBFF'); rect(130, 180, 360, 380, 12); ui.fillStyle = g; ui.fill();
  ui.fillStyle = '#FFE07A'; ui.beginPath(); ui.arc(400, 270, 46, 0, 7); ui.fill();
  ui.fillStyle = 'rgba(255,255,255,0.92)'; const nx = 250 + 30 * Math.sin(t * 0.5); [[0, 0, 40], [42, -16, 48], [88, 0, 38]].forEach(([dx, dy, r]) => { ui.beginPath(); ui.arc(nx + dx, 430 + dy, r, 0, 7); ui.fill(); });
  ui.fillStyle = '#FFFFFF'; ui.fillRect(305, 180, 10, 380); ui.fillRect(130, 365, 360, 10);
  ui.fillStyle = M.madera2; ui.fillRect(610, 480, 400, 22);
  [[690, '#E0704A', 120], [800, '#5AA06A', 90], [910, M.lapis2, 140]].forEach(([x, c, h]) => { sh(10, 4); rect(x - 42, 480 - h, 84, h, 16); ui.fillStyle = c; ui.fill(); nosh(); rect(x - 46, 480 - h - 14, 92, 22, 8); ui.fillStyle = M.madera2; ui.fill(); });
  ui.fillStyle = '#4E8F4A'; for (let i = 0; i < 5; i++) { ui.save(); ui.translate(140 + 0, 640); ui.rotate(-1.2 + i * 0.6 + Math.sin(t * 1.2 + i) * 0.04); ui.beginPath(); ui.ellipse(0, -60, 22, 60, 0, 0, 7); ui.fill(); ui.restore(); }
  rect(100, 630, 80, 70, 12); ui.fillStyle = '#E0704A'; ui.fill();
  sh(30, -6, 'rgba(0,0,0,0.2)'); ui.fillStyle = M.madera; ui.fillRect(-W, 1060, W * 3, 60); nosh(); ui.fillStyle = M.madera2; ui.fillRect(-W, 1120, W * 3, H * 2);
  ui.strokeStyle = 'rgba(0,0,0,0.25)'; ui.lineWidth = 6; for (let x = -540; x < W * 2; x += 360) { rect(x + 20, 1160, 320, 700, 20); ui.stroke(); ui.fillStyle = '#E8C070'; ui.beginPath(); ui.arc(x + 300, 1260, 12, 0, 7); ui.fill(); }
  rect(740, 1000, 260, 60, 14); ui.fillStyle = '#C98A4E'; ui.fill();
  frasco(500, 1072, 0.95, { tapa, cristal, t });
}
// arqueólogo sin cara; ang = ángulo del brazo con la linterna (radianes)
function arqueologo(x, y, s, t, ang) {
  ui.save(); ui.translate(x, y); ui.scale(s, s);
  const p = Math.sin(t * 3) * 5; ui.strokeStyle = '#5B4A33'; ui.lineWidth = 36; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-28, -170); ui.lineTo(-36 + p, -10); ui.moveTo(28, -170); ui.lineTo(36 - p, -10); ui.stroke();
  ui.fillStyle = '#2A1F14'; rect(-72 + p, -24, 64, 30, 12); ui.fill(); rect(10 - p, -24, 64, 30, 12); ui.fill();
  ui.strokeStyle = '#B8965A'; ui.lineWidth = 36; ui.beginPath(); ui.moveTo(-58, -380); ui.lineTo(-96, -250); ui.stroke();
  rect(-82, -430, 164, 290, 62); ui.fillStyle = '#C9A86A'; ui.fill(); ui.fillStyle = '#8E6E3A'; ui.fillRect(-82, -210, 164, 24); ui.fillStyle = '#B8965A'; rect(-50, -380, 40, 50, 8); ui.fill(); rect(10, -380, 40, 50, 8); ui.fill();
  ui.fillStyle = '#E0B48A'; ui.beginPath(); ui.arc(0, -512, 74, 0, 7); ui.fill();
  ui.fillStyle = '#E8D6A8'; ui.beginPath(); ui.ellipse(0, -556, 132, 26, 0, 0, 7); ui.fill(); ui.beginPath(); ui.arc(0, -562, 72, PI, 0); ui.fill(); ui.fillStyle = '#8E6E3A'; ui.fillRect(-72, -578, 144, 16);
  ui.save(); ui.translate(58, -385); ui.rotate(ang); ui.strokeStyle = '#C9A86A'; ui.lineWidth = 36; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(150, 0); ui.stroke();
  ui.fillStyle = '#E0B48A'; ui.beginPath(); ui.arc(160, 0, 22, 0, 7); ui.fill(); rect(160, -18, 70, 36, 8); ui.fillStyle = '#333'; ui.fill(); ui.fillStyle = '#FFF3B0'; ui.fillRect(224, -21, 12, 42); ui.restore();
  ui.restore();
}
function vasija(x, y, s, { brillo = 0, t = 0 } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s);
  if (brillo) { const g = ui.createRadialGradient(0, -170, 20, 0, -170, 330); g.addColorStop(0, `rgba(255,204,77,${0.55 * brillo})`); g.addColorStop(1, 'rgba(255,204,77,0)'); ui.fillStyle = g; ui.fillRect(-340, -500, 680, 680); }
  ui.fillStyle = 'rgba(0,0,0,0.35)'; ui.beginPath(); ui.ellipse(0, 0, 130, 20, 0, 0, 7); ui.fill();
  ui.beginPath(); ui.moveTo(-60, 0); ui.quadraticCurveTo(-180, -150, -92, -290); ui.lineTo(-62, -330); ui.lineTo(62, -330); ui.lineTo(92, -290); ui.quadraticCurveTo(180, -150, 60, 0); ui.closePath();
  ui.fillStyle = '#B5652E'; ui.fill(); ui.save(); ui.clip(); ui.fillStyle = M.lapis2; ui.fillRect(-160, -220, 320, 40); ui.fillStyle = M.miel; ui.fillRect(-160, -170, 320, 12); ui.fillStyle = 'rgba(255,255,255,0.14)'; ui.fillRect(-80, -320, 30, 320); ui.restore();
  rect(-84, -352, 168, 32, 10); ui.fillStyle = '#8F4A1C'; ui.fill();
  ui.fillStyle = M.miel; ui.beginPath(); ui.moveTo(-50, -322); ui.lineTo(-10, -322); ui.lineTo(-18, -300); ui.quadraticCurveTo(-26, -250 - Math.sin(t * 2) * 6, -32, -248); ui.quadraticCurveTo(-44, -250, -40, -300); ui.closePath(); ui.fill();
  ui.restore();
}
function jeroglificos(y) { ui.fillStyle = M.lapis; ui.fillRect(-W, y, W * 3, 160); ui.fillStyle = M.miel; ui.fillRect(-W, y, W * 3, 12); ui.fillRect(-W, y + 148, W * 3, 12);
  ui.fillStyle = M.arena; ui.strokeStyle = M.arena; ui.lineWidth = 8; ui.lineCap = 'round';
  for (let i = -3; i < 12; i++) { const x = i * 130 + 60, f = ((i % 4) + 4) % 4, cy = y + 80; ui.beginPath();
    if (f === 0) { ui.moveTo(x - 30, cy + 30); ui.lineTo(x, cy - 34); ui.lineTo(x + 30, cy + 30); ui.closePath(); ui.fill(); }
    else if (f === 1) { ui.arc(x, cy - 10, 22, 0, 7); ui.moveTo(x, cy + 12); ui.lineTo(x, cy + 40); ui.moveTo(x - 18, cy + 24); ui.lineTo(x + 18, cy + 24); ui.stroke(); }
    else if (f === 2) { ui.moveTo(x - 34, cy); for (let j = 0; j < 4; j++) ui.quadraticCurveTo(x - 25 + j * 17, cy + (j % 2 ? 18 : -18), x - 17 + j * 17, cy); ui.stroke(); ui.beginPath(); ui.moveTo(x - 34, cy + 24); ui.lineTo(x + 34, cy + 24); ui.stroke(); }
    else { ui.ellipse(x, cy, 30, 16, 0, 0, 7); ui.stroke(); ui.beginPath(); ui.arc(x, cy, 8, 0, 7); ui.fill(); } } }
function tumba(t, a) {
  const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120E09'); g.addColorStop(1, '#2E2317'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.strokeStyle = 'rgba(232,201,138,0.13)'; ui.lineWidth = 4; for (let r = 0; r < 12; r++) { const y = 180 + r * 90; ui.beginPath(); ui.moveTo(-W, y); ui.lineTo(W * 2, y); ui.stroke(); for (let c = -4; c < 10; c++) { const x = c * 180 + (r % 2) * 90; ui.beginPath(); ui.moveTo(x, y); ui.lineTo(x, y + 90); ui.stroke(); } }
  jeroglificos(360);
  ui.fillStyle = '#3A2C1C'; ui.fillRect(-W, 1250, W * 3, H * 2); ui.fillStyle = 'rgba(235,203,142,0.08)'; for (let i = 0; i < 30; i++) { const r = azar(40 * 131 + i * 7919); ui.beginPath(); ui.ellipse(r() * W, 1270 + r() * 300, 30 + r() * 40, 8, 0, 0, 7); ui.fill(); }
  const u = suave(prog(t, a.ini + 0.2, a.ini + 2.6)), tx = lerp(560, 790, u), ty = lerp(640, 1100, u), sx = 300 + 58 * 1, sy = 1260 - 385, ang = Math.atan2(ty - sy, tx - sx);
  arqueologo(300, 1260, 1, t, ang);
  ui.fillStyle = 'rgba(0,0,0,0.42)'; ui.fillRect(-W, -H, W * 3, H * 3);
  const px = sx + Math.cos(ang) * 236, py = sy + Math.sin(ang) * 236, d = Math.hypot(tx - px, ty - py), nx = -(ty - py) / d, ny = (tx - px) / d, ab = 170;
  ui.save(); ui.globalCompositeOperation = 'lighter'; const lg = ui.createLinearGradient(px, py, tx, ty); lg.addColorStop(0, 'rgba(255,236,160,0.55)'); lg.addColorStop(1, 'rgba(255,220,120,0.18)');
  ui.fillStyle = lg; ui.beginPath(); ui.moveTo(px + nx * 14, py + ny * 14); ui.lineTo(tx + nx * ab, ty + ny * ab); ui.lineTo(tx - nx * ab, ty - ny * ab); ui.lineTo(px - nx * 14, py - ny * 14); ui.fill();
  const rg = ui.createRadialGradient(tx, ty, 10, tx, ty, ab * 1.3); rg.addColorStop(0, 'rgba(255,230,150,0.45)'); rg.addColorStop(1, 'rgba(255,230,150,0)'); ui.fillStyle = rg; ui.beginPath(); ui.arc(tx, ty, ab * 1.3, 0, 7); ui.fill(); ui.restore();
  const hallada = prog(t, a.ini + 2.4, a.ini + 3.0); vasija(800, 1250, 1, { brillo: hallada, t });
  if (hallada > 0) { const r = azar(9); for (let i = 0; i < 10; i++) { const an = r() * 7, rr = 150 + r() * 120 + 30 * Math.sin(t * 3 + i); ui.globalAlpha = hallada * (0.5 + 0.5 * Math.sin(t * 5 + i)); ui.fillStyle = M.miel2; ui.beginPath(); ui.arc(800 + Math.cos(an) * rr, 1080 + Math.sin(an) * rr * 0.8, 6 + r() * 6, 0, 7); ui.fill(); } ui.globalAlpha = 1; }
}
function interrogantes(t, t0) { [[220, 760, 1], [860, 700, 1.2], [230, 1180, 0.9], [850, 1200, 1]].forEach(([x, y, s], i) => { const k = prog(t, t0 + 0.2 + i * 0.2, t0 + 0.5 + i * 0.2); if (!k) return; ui.save(); ui.translate(x, y + Math.sin(t * 2 + i) * 14); ui.scale(s * rebote(k), s * rebote(k)); ui.font = '800 130px Poppins'; ui.fillStyle = M.miel2; ui.textAlign = 'center'; sh(20, 6, 'rgba(0,0,0,0.35)'); ui.fillText('?', 0, 0); nosh(); ui.restore(); }); }
function rayos(t, cx, cy, col, n = 16) { ui.save(); ui.translate(cx, cy); ui.rotate(t * 0.15); ui.fillStyle = col; for (let i = 0; i < n; i++) { ui.rotate(PI * 2 / n); ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(1600, -120); ui.lineTo(1600, 120); ui.fill(); } ui.restore(); }
// tubo de laboratorio con nivel
function tubo(t, x, y, nivel, col, txt) { ui.save(); ui.translate(x, y); sh(24, 8); rect(-90, -560, 180, 560, 90); ui.fillStyle = 'rgba(255,255,255,0.16)'; ui.fill(); nosh(); ui.lineWidth = 8; ui.strokeStyle = 'rgba(255,255,255,0.7)'; ui.stroke();
  ui.save(); rect(-78, -548, 156, 536, 78); ui.clip(); const h = 536 * nivel; ui.fillStyle = col; ui.fillRect(-90, -12 - h + Math.sin(t * 3) * 4, 180, h + 20); ui.fillStyle = 'rgba(255,255,255,0.25)'; ui.fillRect(-60, -548, 22, 536); ui.restore();
  ui.font = '800 52px Poppins'; ui.fillStyle = '#FFFFFF'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 60); ui.restore(); }
function gota(x, y, s, col = '#7FD0FF') { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.fillStyle = col; ui.beginPath(); ui.moveTo(0, -40); ui.quadraticCurveTo(28, -6, 26, 12); ui.arc(0, 12, 26, 0, PI); ui.quadraticCurveTo(-28, -6, 0, -40); ui.fill(); ui.fillStyle = 'rgba(255,255,255,0.6)'; ui.beginPath(); ui.ellipse(-9, 10, 6, 10, 0.3, 0, 7); ui.fill(); ui.restore(); }
function cubo(x, y, s, r) { ui.save(); ui.translate(x, y); ui.rotate(r); ui.scale(s, s); sh(10, 4); rect(-40, -40, 80, 80, 12); ui.fillStyle = '#FFFFFF'; ui.fill(); nosh(); ui.fillStyle = 'rgba(200,190,170,0.5)'; for (let i = 0; i < 6; i++) { ui.fillRect(-28 + (i % 3) * 22, -24 + Math.floor(i / 3) * 26, 8, 8); } ui.restore(); }
function bacteria(x, y, ang, sk, t, i) {
  ui.save(); ui.translate(x + Math.sin(t * 2 + i) * 8 * (1 - sk), y + Math.cos(t * 1.7 + i) * 8 * (1 - sk)); ui.rotate(ang + Math.sin(t + i) * 0.1 * (1 - sk));
  const w = 150 * lerp(1, 0.6, sk), h = 66 * lerp(1, 0.45, sk), col = mezclaC('#6CCB55', '#8B7448', sk);
  ui.strokeStyle = col; ui.lineWidth = 5; ui.lineCap = 'round'; for (const k of [-1, 0, 1]) { ui.beginPath(); ui.moveTo(-w / 2, k * h * 0.25); for (let j = 1; j <= 6; j++) ui.lineTo(-w / 2 - j * 14, k * h * 0.25 + Math.sin(t * 8 * (1 - sk) + j + i + k) * 9 * (1 - sk * 0.7)); ui.stroke(); }
  rect(-w / 2, -h / 2, w, h, h / 2); ui.fillStyle = col; ui.fill(); ui.lineWidth = 6; ui.strokeStyle = mezclaC('#3E8A33', '#5E4A28', sk); ui.stroke();
  ui.fillStyle = 'rgba(255,255,255,0.3)'; ui.beginPath(); ui.ellipse(-w * 0.1, -h * 0.18, w * 0.25, h * 0.12, 0, 0, 7); ui.fill();
  if (sk > 0.25) { ui.strokeStyle = 'rgba(60,40,20,0.6)'; ui.lineWidth = 4; for (let j = -2; j <= 2; j++) { ui.beginPath(); ui.moveTo(j * w * 0.15, -h * 0.35); ui.lineTo(j * w * 0.15 + 8, 0); ui.lineTo(j * w * 0.15 - 4, h * 0.35); ui.stroke(); } }
  ui.restore();
}
function microscopio(t, a) {
  const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, M.ambar); g.addColorStop(1, M.ambar2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  const cx = 540, cy = 900, R = 390; ui.save(); ui.beginPath(); ui.arc(cx, cy, R, 0, 7); ui.clip();
  const lg = ui.createRadialGradient(cx, cy - 80, 40, cx, cy, R); lg.addColorStop(0, '#FFE69A'); lg.addColorStop(1, M.miel); ui.fillStyle = lg; ui.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ui.strokeStyle = 'rgba(126,60,10,0.15)'; ui.lineWidth = 3; for (let k = -R; k <= R; k += 60) { ui.beginPath(); ui.moveTo(cx + k, cy - R); ui.lineTo(cx + k, cy + R); ui.moveTo(cx - R, cy + k); ui.lineTo(cx + R, cy + k); ui.stroke(); }
  const sk = suave(prog(t, L(5).ini + 1.6, L(5).fin + 0.2)), B = [[420, 760, 0.4], [660, 780, -0.6], [520, 960, 0.1], [380, 1060, -0.3], [700, 1040, 0.8]];
  B.forEach(([x, y, an], i) => { bacteria(x, y, an, sk, t, i);
    for (let j = 0; j < 3; j++) { const u = prog(t, L(5).ini + 1.4 + j * 0.35 + i * 0.12, L(5).ini + 2.6 + j * 0.35 + i * 0.12); if (u <= 0 || u >= 1) continue; const d = Math.atan2(y - cy, x - cx) + (j - 1) * 0.5; ui.globalAlpha = 1 - u; gota(x + Math.cos(d) * u * 230, y + Math.sin(d) * u * 230, 0.6); ui.globalAlpha = 1; } });
  ui.restore();
  ui.lineWidth = 46; ui.strokeStyle = '#1E1E26'; ui.beginPath(); ui.arc(cx, cy, R + 20, 0, 7); ui.stroke(); ui.lineWidth = 10; ui.strokeStyle = '#6A6A7A'; ui.beginPath(); ui.arc(cx, cy, R + 40, 0, 7); ui.stroke();
  ui.strokeStyle = 'rgba(255,255,255,0.35)'; ui.lineWidth = 12; ui.beginPath(); ui.arc(cx, cy, R + 18, PI * 1.1, PI * 1.4); ui.stroke();
}
function medidor(t, a) {
  fondo(M.arena, M.arena2); rayos(t, 540, 1000, 'rgba(255,255,255,0.12)', 14);
  const cx = 540, cy = 1080, R = 360; ui.save(); sh(30, 10); ui.fillStyle = 'rgba(32,26,46,0.94)'; ui.beginPath(); ui.arc(cx, cy, R + 50, PI, 0); ui.lineTo(cx + R + 50, cy + 60); ui.lineTo(cx - R - 50, cy + 60); ui.fill(); nosh();
  const cols = ['#FF5A4A', '#FF8E3A', '#FFC83A', '#C9E24A', '#6CCB55', '#3FB8A0']; cols.forEach((c, i) => { ui.strokeStyle = c; ui.lineWidth = 70; ui.beginPath(); ui.arc(cx, cy, R - 30, PI + i * PI / 6, PI + (i + 1) * PI / 6); ui.stroke(); });
  ui.font = '800 42px Poppins'; ui.textAlign = 'center'; ui.fillStyle = '#FF7A6A'; ui.fillText('ÁCIDO', cx - R + 70, cy + 40); ui.fillStyle = '#6CCB55'; ui.fillText('NEUTRO', cx + R - 70, cy + 40);
  const an = PI + lerp(PI * 0.5, PI * 0.2, rebote(prog(t, a.ini + 0.4, a.ini + 1.2))) + Math.sin(t * 9) * 0.02;
  ui.strokeStyle = '#FFFFFF'; ui.lineWidth = 16; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(cx, cy); ui.lineTo(cx + Math.cos(an) * (R - 70), cy + Math.sin(an) * (R - 70)); ui.stroke(); ui.fillStyle = '#FFFFFF'; ui.beginPath(); ui.arc(cx, cy, 30, 0, 7); ui.fill(); ui.restore();
  gota(cx, cy - 150, 2.2 + 0.08 * Math.sin(t * 3), M.miel);
}
function abeja(x, y, s, t, dir = 1) {
  ui.save(); ui.translate(x, y); ui.scale(s * dir, s);
  const al = Math.sin(t * 40) * 0.5; ui.fillStyle = 'rgba(230,245,255,0.75)'; [[-20, -0.5], [20, -0.2]].forEach(([dx, r0]) => { ui.save(); ui.translate(dx, -40); ui.rotate(r0 + al); ui.beginPath(); ui.ellipse(0, -55, 34, 62, 0, 0, 7); ui.fill(); ui.restore(); });
  ui.save(); ui.beginPath(); ui.ellipse(0, 0, 100, 66, 0, 0, 7); ui.clip(); ui.fillStyle = '#FFC83A'; ui.fillRect(-110, -70, 220, 140); ui.fillStyle = M.negro; [-50, 0, 50].forEach(x0 => ui.fillRect(x0 - 14, -70, 28, 140)); ui.restore();
  ui.fillStyle = M.negro; ui.beginPath(); ui.moveTo(-96, -10); ui.lineTo(-140, 0); ui.lineTo(-96, 12); ui.fill();
  ui.beginPath(); ui.arc(108, -6, 44, 0, 7); ui.fill(); ui.fillStyle = '#FFFFFF'; ui.beginPath(); ui.arc(122, -16, 10, 0, 7); ui.fill();
  ui.strokeStyle = M.negro; ui.lineWidth = 6; ui.lineCap = 'round'; [-1, 1].forEach(k => { ui.beginPath(); ui.moveTo(110, -44); ui.quadraticCurveTo(120 + k * 20, -90, 140 + k * 22, -96); ui.stroke(); });
  ui.restore();
}
function panal(t, x0, y0, r) { const hx = r * Math.sqrt(3); for (let row = -2; row < 22; row++) for (let c = -2; c < 9; c++) { const x = x0 + c * hx + (row % 2) * hx / 2, y = y0 + row * r * 1.5;
  ui.beginPath(); for (let k = 0; k < 6; k++) { const an = PI / 6 + k * PI / 3; ui.lineTo(x + Math.cos(an) * (r - 6), y + Math.sin(an) * (r - 6)); } ui.closePath(); ui.fillStyle = (row * 7 + c * 3) % 5 === 0 ? M.miel2 : M.miel; ui.fill(); ui.lineWidth = 8; ui.strokeStyle = M.ambar; ui.stroke(); } }
function botella(t, t0, x, y) { if (t < t0) return; const k = rebote(prog(t, t0, t0 + 0.4)); ui.save(); ui.translate(x, y); ui.scale(k, k); ui.rotate(Math.sin(t * 2) * 0.05);
  sh(24, 10); rect(-110, -300, 220, 300, 40); ui.fillStyle = '#6A3B1E'; ui.fill(); nosh(); rect(-50, -370, 100, 80, 14); ui.fillStyle = '#6A3B1E'; ui.fill(); rect(-60, -410, 120, 50, 14); ui.fillStyle = '#FFFFFF'; ui.fill();
  rect(-92, -230, 184, 140, 16); ui.fillStyle = '#FFFFFF'; ui.fill(); ui.font = '800 54px Poppins'; ui.fillStyle = M.lapis; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('H2O2', 0, -160);
  ui.fillStyle = 'rgba(255,255,255,0.2)'; rect(-90, -280, 24, 250, 12); ui.fill(); ui.restore(); }
function boton(t, t0, x, y) { if (t < t0) return; const k = rebote(prog(t, t0, t0 + 0.35)), tap = prog(t, t0 + 0.9, t0 + 1.1) - prog(t, t0 + 1.1, t0 + 1.3), hecho = t > t0 + 1.1;
  ui.save(); ui.translate(x, y); ui.scale(k * (1 - 0.08 * tap), k * (1 - 0.08 * tap)); sh(30, 12); rect(-300, -90, 600, 180, 90); ui.fillStyle = hecho ? '#FFFFFF' : M.lapis2; ui.fill(); nosh();
  ui.font = '800 76px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = hecho ? M.lapis2 : '#FFFFFF'; ui.fillText(hecho ? '✓ SIGUIENDO' : '+ SEGUIR', 0, 6); ui.restore();
  const hy = lerp(260, 40, suave(prog(t, t0 + 0.3, t0 + 0.9))) + 20 * tap; ui.save(); ui.translate(x + 160, y + hy); ui.rotate(-0.4); sh(16, 6); ui.fillStyle = '#F2C29B'; rect(-30, -10, 60, 150, 30); ui.fill(); rect(-56, 70, 112, 130, 40); ui.fill(); nosh(); ui.restore(); }
function olla(t, a) {
  fondo(M.lapis3, M.lapis); ui.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x < W; x += 120) for (let y = 0; y < 1100; y += 120) { rect(x + 8, y + 8, 104, 104, 10); ui.fill(); }
  ui.fillStyle = '#2A2A33'; ui.fillRect(-W, 1180, W * 3, H * 2); ui.fillStyle = '#3A3A46'; ui.fillRect(-W, 1180, W * 3, 30);
  for (let i = 0; i < 9; i++) { const x = 380 + i * 40, h = 40 + 14 * Math.sin(t * 12 + i * 1.7); ui.fillStyle = 'rgba(80,150,255,0.9)'; ui.beginPath(); ui.moveTo(x - 16, 1180); ui.quadraticCurveTo(x, 1180 - h * 1.6, x + 16, 1180); ui.fill(); }
  const cx = 540, top = 760, bot = 1150, ww = 380; ui.save(); sh(30, 10); rect(cx - ww, top, ww * 2, bot - top, 40); ui.fillStyle = '#B8BCC8'; ui.fill(); nosh();
  ui.fillStyle = '#8E93A2'; rect(cx - ww - 70, top + 40, 80, 40, 18); ui.fill(); rect(cx + ww - 10, top + 40, 80, 40, 18); ui.fill();
  ui.restore();
  const cr = 1 - suave(prog(t, a.ini + 0.6, a.fin - 0.3)); frasco(cx, 1100, 0.85, { sinTapa: true, cristal: cr, t });
  ui.save(); ui.translate(cx, 1100); ui.scale(0.85, 0.85); const an = t * 5; ui.translate(Math.cos(an) * 60, -300); ui.rotate(0.25 + Math.sin(an) * 0.1); rect(-14, -360, 28, 380, 14); ui.fillStyle = '#C8C8D2'; ui.fill(); ui.restore();
  ui.save(); ui.beginPath(); ui.rect(cx - ww + 20, top + 90, ww * 2 - 40, bot - top - 110); ui.clip(); ui.fillStyle = 'rgba(120,190,255,0.55)'; ui.fillRect(cx - ww, top + 90 + Math.sin(t * 3) * 5, ww * 2, 400);
  for (let i = 0; i < 12; i++) { const r = azar(60 * 131 + i * 7919), u = (t * 0.5 + r()) % 1; ui.fillStyle = 'rgba(255,255,255,0.7)'; ui.beginPath(); ui.arc(cx - ww + 40 + r() * (ww * 2 - 80), lerp(bot - 30, top + 100, u), 6 + r() * 8, 0, 7); ui.fill(); } ui.restore();
  rect(cx - ww, top, ww * 2, 90, 30); ui.fillStyle = 'rgba(214,218,228,0.35)'; ui.fill();
  ui.strokeStyle = 'rgba(255,255,255,0.45)'; ui.lineWidth = 12; ui.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i / 4) % 1, x = 300 + i * 160; ui.globalAlpha = Math.sin(u * PI); ui.beginPath(); ui.moveTo(x, 700 - u * 260); ui.bezierCurveTo(x + 40, 650 - u * 260, x - 40, 600 - u * 260, x, 550 - u * 260); ui.stroke(); } ui.globalAlpha = 1;
}
function cuchara(x, y, s, t, { malo = 1, ang = -0.5 } = {}) {
  ui.save(); ui.translate(x, y); ui.rotate(ang); ui.scale(s, s);
  sh(30, 12); const g = ui.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, '#9EA4B4'); g.addColorStop(0.5, '#E6E9F0'); g.addColorStop(1, '#9EA4B4'); ui.fillStyle = g;
  rect(-34, 0, 68, 560, 34); ui.fill(); ui.beginPath(); ui.ellipse(0, -110, 130, 170, 0, 0, 7); ui.fill(); nosh();
  ui.fillStyle = 'rgba(127,208,255,0.55)'; ui.beginPath(); ui.ellipse(0, -90, 100, 130, 0, 0, 7); ui.fill(); ui.fillStyle = 'rgba(255,255,255,0.6)'; ui.beginPath(); ui.ellipse(-40, -150, 18, 40, 0.3, 0, 7); ui.fill();
  if (malo) { ui.globalAlpha = malo; ui.fillStyle = '#FFFFFF'; [-1, 1].forEach(k => { ui.beginPath(); ui.arc(k * 44, -110, 26, 0, 7); ui.fill(); }); ui.fillStyle = M.negro; [-1, 1].forEach(k => { ui.beginPath(); ui.arc(k * 44 + 4, -104, 13, 0, 7); ui.fill(); });
    ui.strokeStyle = M.negro; ui.lineWidth = 12; ui.lineCap = 'round'; [-1, 1].forEach(k => { ui.beginPath(); ui.moveTo(k * 78, -160); ui.lineTo(k * 18, -138); ui.stroke(); }); ui.beginPath(); ui.arc(0, -20, 34, PI * 1.15, PI * 1.85); ui.stroke(); ui.globalAlpha = 1; }
  ui.restore();
}
function lluvia(t, x, y, n = 6, alto = 380, sem = 5) { const r = azar(sem); for (let i = 0; i < n; i++) { const off = r(), dx = (r() - 0.5) * 120, u = (t * 0.9 + off) % 1; ui.globalAlpha = Math.sin(u * PI); gota(x + dx, y + u * alto, 0.8 + r() * 0.4); } ui.globalAlpha = 1; }
function tache(t, t0, x, y) { if (t < t0) return; const k = rebote(prog(t, t0, t0 + 0.35)); ui.save(); ui.translate(x, y); ui.scale(k, k); sh(20, 8); ui.fillStyle = ROJO; ui.beginPath(); ui.arc(0, 0, 90, 0, 7); ui.fill(); nosh(); ui.strokeStyle = '#FFFFFF'; ui.lineWidth = 22; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-36, -36); ui.lineTo(36, 36); ui.moveTo(36, -36); ui.lineTo(-36, 36); ui.stroke(); ui.restore(); }
function visto(t, t0, x, y) { if (t < t0) return; const k = rebote(prog(t, t0, t0 + 0.35)); ui.save(); ui.translate(x, y); ui.scale(k, k); sh(20, 8); ui.fillStyle = VERDE; ui.beginPath(); ui.arc(0, 0, 90, 0, 7); ui.fill(); nosh(); ui.strokeStyle = '#1E3A16'; ui.lineWidth = 22; ui.lineCap = 'round'; ui.lineJoin = 'round'; ui.beginPath(); ui.moveTo(-40, 2); ui.lineTo(-10, 34); ui.lineTo(44, -30); ui.stroke(); ui.restore(); }
function comentario(t, t0, x, y) { if (t < t0) return; const k = rebote(prog(t, t0, t0 + 0.35)); ui.save(); ui.translate(x, y); ui.scale(k, k);
  sh(30, 12); rect(-440, -130, 880, 260, 40); ui.fillStyle = '#FFFFFF'; ui.fill(); nosh(); ui.fillStyle = M.miel; ui.beginPath(); ui.arc(-340, 0, 64, 0, 7); ui.fill(); gota(-340, 4, 1.1, M.ambar2);
  ui.fillStyle = '#E9ECF2'; rect(-250, -80, 640, 160, 40); ui.fill(); ui.font = '800 46px Poppins'; ui.fillStyle = '#1C1C28'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText('Mañana quiero…', -215, -20);
  [0, 1, 2].forEach(i => { ui.fillStyle = `rgba(60,60,80,${0.35 + 0.5 * Math.max(0, Math.sin(t * 6 - i))})`; ui.beginPath(); ui.arc(-195 + i * 40, 40, 11, 0, 7); ui.fill(); }); ui.restore(); }

// ---------- escenas ----------
const P0 = [540, 900, 1.0];
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: la miel en tu cocina', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)); camara(lerp(P0[0], 520, k), lerp(P0[1], 860, k), lerp(P0[2], 1.3, k)); cocina(t); sinCam();
      pildora(t, 0.3, [['¿DURA', BLANCO, 74], ['MÁS QUE TÚ?', AMA, 74]], { cy: 330 }); } },
  { desde: 1, nombre: '2 · Tumba egipcia: arqueólogo encuentra la vasija', dibuja(t, a) { deriva(t, a, 500, 960, 1.0, 600, 1000, 1.12); tumba(t, a); sinCam();
      pildora(t, a.ini + 2.5, [['MILES', AMA, 80], ['DE AÑOS', BLANCO, 80]], { cy: 300 }); } },
  { desde: 2, nombre: '3 · ¿Cómo aguanta?', dibuja(t, a) { fondo(M.lapis, M.lapis3); rayos(t, 540, 1000, 'rgba(255,204,77,0.08)'); const k = rebote(prog(t, a.ini, a.ini + 0.5));
      deriva(t, a, 540, 900, 1.0, 540, 880, 1.08); frasco(540, 1200, 1.2 * k, { t }); interrogantes(t, a.ini); sinCam();
      pildora(t, L(2).ini + 0.15, [['¿CÓMO', BLANCO, 80], ['AGUANTA?', AMA, 80]], { cy: 330 }); } },
  { desde: 3, nombre: '4 · Casi sin agua, mucha azúcar', dibuja(t, a) { fondo('#2A1F14', M.negro); deriva(t, a, 540, 960, 1.04, 540, 940, 1.0);
      const ag = lerp(0, 0.16, suave(prog(t, L(3).ini + 0.5, L(3).ini + 1.4))), az = lerp(0, 0.86, suave(prog(t, L(4).ini, L(4).ini + 1.1)));
      tubo(t, 320, 1200, ag, '#7FD0FF', 'AGUA'); tubo(t, 760, 1200, az, M.miel, 'AZÚCAR'); gota(320, 520, 1.6 + 0.05 * Math.sin(t * 4));
      if (t > L(4).ini) for (let i = 0; i < 6; i++) { const u = prog(t, L(4).ini + i * 0.18, L(4).ini + 0.7 + i * 0.18); if (u > 0 && u < 1) cubo(700 + (i % 3) * 60, lerp(420, 700, u), 0.8, u * 3 + i); }
      sinCam(); if (t < L(4).ini) pildora(t, L(3).ini + 0.2, [['CASI', BLANCO, 76], ['SIN AGUA', '#7FD0FF', 76]], { cy: 330 }); else pildora(t, L(4).ini + 0.05, [['MUCHÍSIMA', BLANCO, 70], ['AZÚCAR', AMA, 70]], { cy: 330 }); } },
  { desde: 5, nombre: '5 · Microscopio: la bacteria se seca', dibuja(t, a) { deriva(t, a, 540, 900, 1.0, 540, 900, 1.12); microscopio(t, a); sinCam();
      if (t < L(5).ini + 1.6) pildora(t, L(5).ini + 0.2, [['UNA', BLANCO, 76], ['BACTERIA', VERDE, 76]], { cy: 300 }); else pildora(t, L(5).ini + 1.6, [['LE ROBA', BLANCO, 70], ['EL AGUA', '#7FD0FF', 70]], { cy: 300 }); } },
  { desde: 6, nombre: '6 · Es ácida (medidor)', dibuja(t, a) { deriva(t, a, 540, 960, 1.06, 540, 990, 1.0); medidor(t, a); sinCam();
      pildora(t, L(6).ini + 0.3, [['ES', BLANCO, 84], ['ÁCIDA', '#FF7A6A', 84]], { cy: 330 }); } },
  { desde: 7, nombre: '7 · La abeja y la enzima → agua oxigenada', dibuja(t, a) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, M.ambar); g.addColorStop(1, M.ambar2); ui.fillStyle = g; ui.fillRect(0, 0, W, H);
      deriva(t, a, 540, 960, 1.0, 560, 940, 1.1); panal(t, 0, 0, 90); ui.fillStyle = 'rgba(30,15,0,0.35)'; ui.fillRect(-W, -H, W * 3, H * 3);
      const u = t - a.ini, bx = 540 + Math.sin(u * 1.3) * 260, by = 820 + Math.sin(u * 2.6) * 120; abeja(bx, by, 1.15, t, Math.cos(u * 1.3) >= 0 ? 1 : -1);
      for (let i = 0; i < 16; i++) { const v = ((u * 0.8 + i / 16) % 1), x0 = 540 + Math.sin((u - v * 1.2) * 1.3) * 260, y0 = 820 + Math.sin((u - v * 1.2) * 2.6) * 120 + 40 + v * 260; ui.globalAlpha = (1 - v) * clamp(u - 0.3); ui.fillStyle = '#B9F3FF'; ui.shadowColor = '#7FE0FF'; ui.shadowBlur = 20; ui.beginPath(); ui.arc(x0, y0, 10 + 6 * (1 - v), 0, 7); ui.fill(); } ui.globalAlpha = 1; nosh();
      if (t > L(8).ini) for (let i = 0; i < 10; i++) { const r = azar(70 * 131 + i * 7919), v = (t * 0.6 + r()) % 1; ui.globalAlpha = Math.sin(v * PI) * clamp((t - L(8).ini) * 3); ui.strokeStyle = '#FFFFFF'; ui.lineWidth = 5; ui.beginPath(); ui.arc(220 + r() * 300, lerp(1300, 700, v), 12 + r() * 16, 0, 7); ui.stroke(); } ui.globalAlpha = 1;
      sinCam(); botella(t, L(8).ini + 0.2, 800, 1250);
      if (t < L(8).ini) pildora(t, L(7).ini + 0.4, [['+ UNA', BLANCO, 80], ['ENZIMA', '#B9F3FF', 80]], { cy: 330 }); else pildora(t, L(8).ini + 0.1, [['AGUA', BLANCO, 76], ['OXIGENADA', '#B9F3FF', 76]], { cy: 330 }); } },
  { desde: 9, nombre: '8 · Día 1', dibuja(t, a) { fondo(M.lapis, M.lapis3); rayos(t, 540, 1000, 'rgba(255,204,77,0.12)'); deriva(t, a, 540, 960, 1.0, 540, 980, 1.06);
      const b = Math.abs(Math.sin(t * 4)) * 40; frasco(540, 1240 - b, 0.9, { t }); sinCam();
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'CURIOSIDADES DE COMIDA', color: AMA, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 10, nombre: '9 · Sígueme, falta el truco', dibuja(t, a) { fondo(M.miel, M.ambar); rayos(t, 540, 900, 'rgba(255,255,255,0.1)'); deriva(t, a, 540, 960, 1.0, 540, 940, 1.05);
      boton(t, L(10).ini + 0.1, 540, 860); sinCam(); pildora(t, L(10).ini + 0.05, [['SÍGUEME', ROJO, 110]], { cy: 360 }); pildora(t, L(10).ini + 0.8, [['FALTA', BLANCO, 64], ['EL TRUCO', AMA, 64]], { cy: 1220 }); } },
  { desde: 11, nombre: '10 · Miel cristalizada: no está dañada', dibuja(t, a) { fondo(M.arena, M.arena2); deriva(t, a, 540, 960, 1.12, 540, 930, 1.0);
      ui.fillStyle = M.madera; ui.fillRect(-W, 1240, W * 3, 40); ui.fillStyle = M.madera2; ui.fillRect(-W, 1280, W * 3, H); frasco(540, 1250, 1.25, { cristal: 1, t, nivel: 0.8 });
      ui.save(); const lx = 700 + Math.sin(t * 1.5) * 40, ly = 880 + Math.cos(t * 1.2) * 30; ui.lineWidth = 26; ui.strokeStyle = M.negro; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(lx + 100, ly + 100); ui.lineTo(lx + 200, ly + 200); ui.stroke(); ui.lineWidth = 16; ui.strokeStyle = '#FFFFFF'; ui.beginPath(); ui.arc(lx, ly, 130, 0, 7); ui.stroke(); ui.fillStyle = 'rgba(255,255,255,0.15)'; ui.fill(); ui.restore();
      sinCam(); if (t < L(12).ini) pildora(t, L(11).ini + 0.2, [['¿CON', BLANCO, 76], ['GRANITOS?', AMA, 76]], { cy: 330 });
      else { pildora(t, L(12).ini + 0.05, [['NO ESTÁ', BLANCO, 70], ['DAÑADA', VERDE, 70]], { cy: 330 }); visto(t, L(12).ini + 0.2, 860, 600); chip(t, L(12).ini + 1.2, 'Solo se cristalizó', 540, 1230, AMA); } } },
  { desde: 13, nombre: '11 · Baño maría', dibuja(t, a) { deriva(t, a, 540, 960, 1.0, 540, 900, 1.12); olla(t, a); sinCam();
      pildora(t, L(13).ini + 0.2, [['BAÑO', BLANCO, 80], ['MARÍA', AMA, 80]], { cy: 330 }); chip(t, L(13).ini + 1.4, 'Agua tibia y revuelve', 540, 470, '#7FD0FF'); } },
  { desde: 14, nombre: '12 · El enemigo: la cuchara mojada', dibuja(t, a) { fondo('#3A0F14', M.negro); rayos(t, 540, 900, 'rgba(255,90,74,0.07)'); deriva(t, a, 540, 960, 1.12, 540, 960, 1.0);
      const k = rebote(prog(t, a.ini, a.ini + 0.5)); cuchara(540, 860 + Math.sin(t * 2) * 12, 1.3 * k, t, { malo: 1, ang: -0.35 }); lluvia(t, 600, 980, 6, 300, 8); sinCam();
      pildora(t, L(14).ini + 0.1, [['SU ENEMIGO:', BLANCO, 66], ['EL AGUA', '#7FD0FF', 66]], { cy: 330 }); } },
  { desde: 15, nombre: '13 · Cuchara mojada y frasco abierto → se daña', dibuja(t, a) { fondo(M.arena, M.arena2); deriva(t, a, 540, 960, 1.0, 560, 920, 1.12);
      ui.fillStyle = M.madera; ui.fillRect(-W, 1240, W * 3, 40); ui.fillStyle = M.madera2; ui.fillRect(-W, 1280, W * 3, H); frasco(500, 1250, 1.05, { tapa: 1, t });
      const ent = prog(t, a.ini + 0.1, a.ini + 0.8); cuchara(lerp(900, 600, suave(ent)), lerp(300, 560, suave(ent)), 0.55, t, { malo: 1, ang: 0.6 }); lluvia(t, 470, 640, 4, 200, 3);
      if (t > L(15).ini + 1.8) for (let i = 0; i < 4; i++) { const r = azar(90 * 131 + i * 7919), v = (t * 0.7 + r()) % 1; ui.fillStyle = `rgba(110,140,60,${0.6 * Math.sin(v * PI)})`; ui.beginPath(); ui.arc(400 + r() * 200, lerp(1000, 700, v), 16 + r() * 14, 0, 7); ui.fill(); }
      sinCam(); chip(t, L(15).ini + 0.2, 'Cuchara mojada', 290, 560, '#7FD0FF'); chip(t, L(15).ini + 1.3, 'Frasco abierto', 290, 680, '#7FD0FF');
      tache(t, L(15).ini + 2.2, 860, 1000); pildora(t, L(15).ini + 2.2, [['AHÍ SÍ', BLANCO, 74], ['SE DAÑA', ROJO, 74]], { cy: 300 }); } },
  { desde: 16, nombre: '14 · CTA comenta y sígueme', dibuja(t, a) { fondo(M.lapis, M.lapis3); rayos(t, 540, 1000, 'rgba(255,204,77,0.1)'); deriva(t, a, 540, 960, 1.04, 540, 960, 1.0);
      for (let i = 0; i < 6; i++) { const r = azar(30 * 131 + i * 7919); gota(120 + r() * 840, 650 + Math.sin(t * 1.5 + i) * 30 + r() * 120 + (i % 2) * 500, 0.8 + r() * 0.6, i % 2 ? M.miel : M.miel2); }
      comentario(t, L(16).ini + 0.1, 540, 960); sinCam(); pildora(t, L(16).ini + 0.05, [['COMENTA', AMA, 90]], { cy: 330 }); pildora(t, L(16).ini + 1.8, [['Y', BLANCO, 90], ['SÍGUEME', ROJO, 90]], { cy: 1220 }); } },
  { desde: 17, nombre: '15 · Tápala bien… y vuelve al inicio (loop)', dibuja(t, a) { const k = suave(prog(t, a.ini, DUR - 0.25)), fase = t - DUR; camara(lerp(520, P0[0], k), lerp(860, P0[1], k), lerp(1.3, P0[2], k));
      cocina(fase, { tapa: 1 - suave(prog(t, a.ini + 0.2, a.ini + 1.2)) }); sinCam(); } },
];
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
