// Objetos de todos los días · Día 1 · ¿Para qué sirve el bolsillito de los jeans? (Levi Strauss & Co., Smithsonian)
// Animación 2D plana: denim con costuras naranjas, cobre y tonos del oeste. Loop: el último cuadro es el primero.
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
const SUBS = ["Ese bolsillo *diminuto* de tus jeans… *no está ahí para monedas.*", "Verás… viajemos a *1873.*", "A los *mineros* del oeste se les *rompían los bolsillos.*", "Un sastre, *Jacob Davis,* les puso *remaches de cobre.*", "Y con *Levi Strauss,* lo patentó. Así nacieron *los jeans.*", "*Día 1* contándote el origen de cosas que usas *todos los días.* *Sígueme,* que falta *lo mejor.*", "Esos primeros jeans ya traían el *bolsillo pequeñito.*", "¿Para qué? Para el *reloj de bolsillo,* con su *cadena.*", "Luego llegó el *reloj de pulsera…* y el bolsillo se quedó *sin trabajo.*", "Pero Levi's lo dejó, *por tradición.*", "Hoy le dicen bolsillo de *monedas,* de *fósforos…* y hasta de *condones.*", "*Comenta* qué objeto quieres que te explique y *sígueme.*", "Y la próxima vez que metas algo ahí, *recuerda:*"];
const HABLADO = { '1873': 16, '1': 3 };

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
    let acc = 0; ps.forEach((p, j) => { p.i = i; p.t = l.ini + (l.fin - l.ini) * acc / tot; acc += peso[j]; });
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
// ---------- paleta denim / oeste ----------
const D = { denim: '#2f5f96', denim2: '#244b7a', denim3: '#3d72ad', osc: '#183252', cost: '#f39a2e', cobre: '#c8743a', cobre2: '#f3b27a', cobre3: '#8a4a22',
  arena: '#e9c48e', tierra: '#b8703f', tierra2: '#8a4f2c', piel: '#e3ab82', piel2: '#c98d66', papel: '#f3e4c2', oro: '#e7b65a', cuero: '#7a4424' };
const NARANJA = '#ffb347';
function twill(x0, y0, x1, y1, a = 0.07, paso = 18) { ui.save(); ui.beginPath(); ui.rect(x0, y0, x1 - x0, y1 - y0); ui.clip(); ui.strokeStyle = `rgba(255,255,255,${a})`; ui.lineWidth = 3;
  for (let x = x0 - (y1 - y0); x < x1; x += paso) { ui.beginPath(); ui.moveTo(x, y1); ui.lineTo(x + (y1 - y0), y0); ui.stroke(); } ui.restore(); }
function costura(construye, { col = D.cost, ancho = 6, dash = [20, 13] } = {}) { ui.save(); ui.setLineDash(dash); ui.lineCap = 'round'; ui.strokeStyle = col; ui.lineWidth = ancho; ui.beginPath(); construye(); ui.stroke(); ui.restore(); }
function remache(x, y, r = 16, k = 1) { if (k <= 0) return; ui.save(); ui.translate(x, y); ui.scale(k, k); sh(8, 3, 'rgba(0,0,0,0.45)');
  const g = ui.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, D.cobre2); g.addColorStop(0.6, D.cobre); g.addColorStop(1, D.cobre3);
  ui.fillStyle = g; ui.beginPath(); ui.arc(0, 0, r, 0, 7); ui.fill(); nosh(); ui.strokeStyle = 'rgba(90,40,10,0.6)'; ui.lineWidth = 2; ui.beginPath(); ui.arc(0, 0, r * 0.55, 0, 7); ui.stroke(); ui.restore(); }
// primer plano del frente derecho de unos jeans (mundo ~ -400..1500). dentro(): lo que asoma del bolsillito
function jeansFrente(t, { dentro = null, sepia = 0, telarana = 0, brillo = 0 } = {}) {
  ui.fillStyle = D.denim; ui.fillRect(-1200, -1200, 3600, 4600); twill(-900, -800, 2000, 2800, 0.06);
  ui.fillStyle = 'rgba(255,255,255,0.05)'; ui.beginPath(); ui.ellipse(700, 1300, 520, 900, 0.2, 0, 7); ui.fill();
  // bragueta
  costura(() => { ui.moveTo(170, 440); ui.lineTo(170, 1150); ui.quadraticCurveTo(170, 1300, 60, 1360); }); costura(() => { ui.moveTo(196, 440); ui.lineTo(196, 1160); ui.quadraticCurveTo(196, 1330, 70, 1395); });
  // boca del bolsillo delantero
  ui.fillStyle = D.denim2; ui.beginPath(); ui.moveTo(340, 430); ui.quadraticCurveTo(420, 920, 1200, 1000); ui.lineTo(2000, 1060); ui.lineTo(2000, 430); ui.closePath(); ui.fill(); twill(340, 430, 2000, 1060, 0.05);
  ui.fillStyle = D.denim; ui.beginPath(); ui.moveTo(400, 430); ui.quadraticCurveTo(470, 840, 1200, 930); ui.lineTo(2000, 990); ui.lineTo(2000, 430); ui.closePath(); ui.fill(); twill(400, 430, 2000, 990, 0.06);
  ui.strokeStyle = D.osc; ui.lineWidth = 10; ui.beginPath(); ui.moveTo(340, 430); ui.quadraticCurveTo(420, 920, 1200, 1000); ui.lineTo(2000, 1060); ui.stroke();
  costura(() => { ui.moveTo(362, 440); ui.quadraticCurveTo(440, 900, 1200, 975); ui.lineTo(2000, 1035); }); costura(() => { ui.moveTo(318, 440); ui.quadraticCurveTo(396, 945, 1200, 1028); ui.lineTo(2000, 1088); });
  // pretina y trabillas
  sh(14, 6); ui.fillStyle = D.denim3; ui.fillRect(-1200, 300, 3600, 135); nosh(); twill(-1200, 300, 2400, 435, 0.07);
  costura(() => { ui.moveTo(-1200, 318); ui.lineTo(2400, 318); }); costura(() => { ui.moveTo(-1200, 416); ui.lineTo(2400, 416); });
  [300, 1040].forEach(x => { sh(10, 5); ui.fillStyle = D.denim3; ui.fillRect(x - 32, 270, 64, 215); nosh(); costura(() => { ui.moveTo(x - 20, 280); ui.lineTo(x - 20, 475); ui.moveTo(x + 20, 280); ui.lineTo(x + 20, 475); }, { ancho: 5 }); });
  remache(70, 368, 40); ui.fillStyle = 'rgba(90,40,10,0.5)'; ui.font = '800 26px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  if (dentro) { ui.save(); dentro(); ui.restore(); }
  // bolsillito del reloj
  const g = brillo; sh(14, 6); ui.fillStyle = D.denim3; ui.beginPath(); ui.moveTo(560, 455); ui.lineTo(850, 455); ui.lineTo(838, 745); ui.lineTo(572, 745); ui.closePath(); ui.fill(); nosh(); twill(560, 455, 850, 745, 0.07);
  costura(() => { ui.moveTo(578, 470); ui.lineTo(590, 728); ui.lineTo(820, 728); ui.lineTo(832, 470); }); costura(() => { ui.moveTo(566, 486); ui.lineTo(844, 486); }, { ancho: 5 });
  ui.strokeStyle = 'rgba(10,25,45,0.7)'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(560, 457); ui.lineTo(850, 457); ui.stroke();
  remache(574, 470, 15); remache(836, 470, 15); remache(352, 448, 17);
  if (g > 0) { ui.save(); ui.globalAlpha = g; ui.strokeStyle = AMA; ui.lineWidth = 12; ui.shadowColor = AMA; ui.shadowBlur = 40; rect(530, 425, 350, 350, 40); ui.stroke(); ui.restore(); }
  if (telarana > 0) { ui.save(); ui.globalAlpha = telarana; ui.strokeStyle = 'rgba(255,255,255,0.85)'; ui.lineWidth = 3; const cx = 705, cy = 458;
    for (let i = 0; i <= 8; i++) { const a = PI + i * PI / 8; ui.beginPath(); ui.moveTo(cx, cy); ui.lineTo(cx + Math.cos(a) * 170, cy + Math.sin(a) * 150); ui.stroke(); }
    for (let r = 40; r <= 160; r += 40) { ui.beginPath(); for (let i = 0; i <= 8; i++) { const a = PI + i * PI / 8, rr = r * (i % 2 ? 0.92 : 1); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.88; i ? ui.lineTo(x, y) : ui.moveTo(x, y); } ui.stroke(); } ui.restore(); }
  if (sepia > 0) { ui.fillStyle = `rgba(150,100,50,${0.45 * sepia})`; ui.fillRect(-500, -500, 2200, 2900); }
}
// reloj de bolsillo
function relojBolsillo(x, y, r, t, { vel = 1, rot = 0 } = {}) { ui.save(); ui.translate(x, y); ui.rotate(rot);
  sh(20, 8); ui.fillStyle = D.oro; ui.beginPath(); ui.arc(0, -r - 14, r * 0.16, 0, 7); ui.fill(); ui.fillRect(-r * 0.1, -r - 10, r * 0.2, 16);
  ui.strokeStyle = D.oro; ui.lineWidth = r * 0.06; ui.beginPath(); ui.arc(0, -r - r * 0.32, r * 0.14, 0, 7); ui.stroke();
  const g = ui.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#fde7a6'); g.addColorStop(0.7, D.oro); g.addColorStop(1, '#9a6a24'); ui.fillStyle = g; ui.beginPath(); ui.arc(0, 0, r, 0, 7); ui.fill(); nosh();
  ui.fillStyle = '#fbf4e2'; ui.beginPath(); ui.arc(0, 0, r * 0.82, 0, 7); ui.fill(); ui.strokeStyle = '#3a2a1a';
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; ui.lineWidth = i % 3 ? r * 0.025 : r * 0.05; ui.beginPath(); ui.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); ui.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76); ui.stroke(); }
  ui.lineCap = 'round'; const m = t * vel * 1.2, h = m / 12 + 1.3; ui.lineWidth = r * 0.06; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(h) * r * 0.42, -Math.cos(h) * r * 0.42); ui.stroke();
  ui.lineWidth = r * 0.04; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(m) * r * 0.62, -Math.cos(m) * r * 0.62); ui.stroke();
  ui.strokeStyle = '#c0392b'; ui.lineWidth = r * 0.02; const s = Math.floor(t * vel * 4) / 4 * 1.0; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(s) * r * 0.7, -Math.cos(s) * r * 0.7); ui.stroke();
  ui.fillStyle = '#3a2a1a'; ui.beginPath(); ui.arc(0, 0, r * 0.06, 0, 7); ui.fill();
  ui.fillStyle = 'rgba(255,255,255,0.35)'; ui.beginPath(); ui.ellipse(-r * 0.35, -r * 0.4, r * 0.28, r * 0.12, -0.7, 0, 7); ui.fill(); ui.restore(); }
function cadena(x0, y0, x1, y1, comba = 80, n = 16) { ui.save(); ui.strokeStyle = D.oro; ui.lineWidth = 5; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * PI) * comba;
  ui.beginPath(); ui.ellipse(x, y, 9, 6, Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 0 : 1.2), 0, 7); ui.stroke(); } ui.restore(); }
// persona plana SIN cara. origen = cadera. o.brazos: [hombro, codo] en radianes para izq y der (0 = colgando)
function persona(x, y, s, t, o = {}) {
  const { sombrero = null, camisa = '#d9853b', chaleco = null, pantalon = D.denim, bI = [0.12, 0], bD = [-0.12, 0], paso = null, pelo = '#3a2416', manoD = null, manoI = null, roto = 0, reloj = 0, monta = false, delantal = null, cinta = false } = o;
  ui.save(); ui.translate(x, y); ui.scale(s, s); ui.lineCap = 'round';
  const pierna = (k, a) => { ui.save(); ui.translate(k * 36, 20); ui.rotate(a); ui.strokeStyle = pantalon; ui.lineWidth = 66; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 360); ui.stroke();
    ui.strokeStyle = D.cost; ui.lineWidth = 3; ui.setLineDash([12, 9]); ui.beginPath(); ui.moveTo(k * 22, 20); ui.lineTo(k * 22, 360); ui.stroke(); ui.setLineDash([]);
    ui.fillStyle = D.cuero; ui.beginPath(); ui.roundRect(-36, 360, 84, 56, 18); ui.fill(); ui.restore(); };
  if (monta) { ui.save(); ui.translate(20, 20); ui.strokeStyle = pantalon; ui.lineWidth = 66; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(120, 70); ui.lineTo(110, 300); ui.stroke(); ui.fillStyle = D.cuero; ui.beginPath(); ui.roundRect(80, 290, 90, 56, 18); ui.fill(); ui.restore(); }
  else { const a = paso === null ? 0 : Math.sin(paso) * 0.38; pierna(-1, a); pierna(1, -a); }
  sh(14, 6); ui.fillStyle = pantalon; ui.beginPath(); ui.roundRect(-82, -40, 164, 110, 30); ui.fill(); nosh(); ui.fillStyle = D.cuero; ui.fillRect(-84, -44, 168, 20); ui.fillStyle = D.oro; ui.fillRect(-14, -46, 28, 24);
  // bolsillito y desgarro
  ui.fillStyle = D.denim3; ui.fillRect(26, -20, 34, 32); costura(() => { ui.moveTo(28, -6); ui.lineTo(58, -6); }, { ancho: 3, dash: [6, 5] });
  if (reloj) cadena(43, -12, -40, -30, 26 * reloj, 8);
  if (roto > 0) { ui.save(); ui.translate(-48, 10); ui.rotate(-0.3 + Math.sin(t * 9) * 0.15 * roto); ui.fillStyle = '#6f9bd0'; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(46 * roto, 8); ui.lineTo(14, 50 * roto); ui.closePath(); ui.fill();
    ui.strokeStyle = '#f4f1ea'; ui.lineWidth = 3; for (let i = 0; i < 5; i++) { ui.beginPath(); ui.moveTo(4 + i * 8, 4 + i * 2); ui.lineTo(4 + i * 8 + 6, -10 - (i % 2) * 6); ui.stroke(); } ui.restore();
    ui.fillStyle = '#0e1e33'; ui.beginPath(); ui.ellipse(-36, 18, 26 * roto, 12 * roto, -0.4, 0, 7); ui.fill(); }
  const brazo = (k, [a, b], mano) => { ui.save(); ui.translate(k * 82, -235); ui.rotate(k * -a); ui.strokeStyle = camisa; ui.lineWidth = 40; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 125); ui.stroke();
    ui.translate(0, 125); ui.rotate(k * -b); ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 112); ui.stroke(); ui.fillStyle = D.piel; ui.beginPath(); ui.arc(0, 124, 23, 0, 7); ui.fill(); if (mano) { ui.translate(0, 124); mano(); } ui.restore(); };
  brazo(-1, bI, manoI);
  sh(20, 6); ui.fillStyle = camisa; ui.beginPath(); ui.roundRect(-92, -275, 184, 260, 56); ui.fill(); nosh();
  if (chaleco) { ui.fillStyle = chaleco; ui.beginPath(); ui.roundRect(-92, -255, 70, 230, [40, 10, 10, 30]); ui.fill(); ui.beginPath(); ui.roundRect(22, -255, 70, 230, [10, 40, 30, 10]); ui.fill(); }
  if (delantal) { ui.fillStyle = delantal; ui.beginPath(); ui.roundRect(-70, -180, 140, 260, 20); ui.fill(); }
  if (cinta) { ui.strokeStyle = AMA; ui.lineWidth = 12; ui.beginPath(); ui.moveTo(-40, -270); ui.lineTo(-46, -120); ui.moveTo(40, -270); ui.lineTo(46, -100); ui.stroke(); }
  ui.fillStyle = '#e8d4b8'; ui.beginPath(); ui.moveTo(-34, -272); ui.lineTo(0, -228); ui.lineTo(34, -272); ui.fill();
  ui.fillStyle = D.piel2; ui.fillRect(-22, -300, 44, 34); ui.fillStyle = D.piel; ui.beginPath(); ui.arc(0, -350, 66, 0, 7); ui.fill();
  ui.fillStyle = D.piel2; [-1, 1].forEach(k => { ui.beginPath(); ui.arc(k * 64, -345, 13, 0, 7); ui.fill(); });
  if (!sombrero) { ui.fillStyle = pelo; ui.beginPath(); ui.arc(0, -360, 68, PI * 1.02, PI * 1.98); ui.quadraticCurveTo(30, -400, -20, -392); ui.fill(); }
  if (sombrero === 'vaquero') { ui.fillStyle = '#6b3d1e'; ui.beginPath(); ui.roundRect(-58, -470, 116, 85, [34, 34, 6, 6]); ui.fill(); ui.fillStyle = '#3b2010'; ui.fillRect(-58, -405, 116, 16);
    ui.fillStyle = '#7a4624'; ui.beginPath(); ui.moveTo(-135, -392); ui.quadraticCurveTo(0, -365, 135, -392); ui.quadraticCurveTo(150, -410, 125, -404); ui.quadraticCurveTo(0, -385, -125, -404); ui.quadraticCurveTo(-150, -410, -135, -392); ui.fill(); }
  if (sombrero === 'minero') { ui.fillStyle = '#4b3a2a'; ui.beginPath(); ui.arc(0, -385, 66, PI, 0); ui.fill(); ui.fillRect(-100, -392, 200, 18); ui.fillStyle = '#fff2b0'; ui.shadowColor = '#ffd060'; ui.shadowBlur = 40; ui.beginPath(); ui.roundRect(-10, -455, 20, 34, 4); ui.fill();
    ui.fillStyle = '#ffb030'; ui.beginPath(); ui.ellipse(0, -468 + Math.sin(t * 13) * 2, 8, 14, 0, 0, 7); ui.fill(); nosh(); }
  brazo(1, bD, manoD);
  ui.restore();
}
function pico() { ui.rotate(PI / 2); ui.fillStyle = '#7a5030'; ui.fillRect(-8, -6, 210, 14); ui.fillStyle = '#9aa0a8'; ui.beginPath(); ui.moveTo(190, 0); ui.quadraticCurveTo(220, -80, 150, -130); ui.quadraticCurveTo(210, -60, 200, 0); ui.quadraticCurveTo(220, 70, 160, 120); ui.quadraticCurveTo(212, 60, 190, 0); ui.fill(); }
function martillo() { ui.rotate(PI / 2); ui.fillStyle = '#8a5a34'; ui.fillRect(-6, -6, 120, 12); ui.fillStyle = '#5a5f66'; ui.fillRect(100, -34, 34, 68); }
// mina de oro con vigas en perspectiva
function mina(t) {
  const g = ui.createLinearGradient(0, -400, 0, 2300); g.addColorStop(0, '#1c120c'); g.addColorStop(0.5, '#3e2818'); g.addColorStop(1, '#22160e'); ui.fillStyle = g; ui.fillRect(-600, -600, 2400, 3200);
  const r = azar(21); for (let i = 0; i < 90; i++) { ui.fillStyle = r() < 0.08 ? 'rgba(255,205,90,0.8)' : 'rgba(0,0,0,0.25)'; ui.beginPath(); ui.ellipse(-300 + r() * 1700, -300 + r() * 2400, 10 + r() * 50, 8 + r() * 30, r() * 3, 0, 7); ui.fill(); }
  ui.fillStyle = '#5a3c26'; ui.beginPath(); ui.moveTo(-600, 1500); ui.lineTo(440, 980); ui.lineTo(640, 980); ui.lineTo(1700, 1500); ui.lineTo(1700, 2600); ui.lineTo(-600, 2600); ui.fill();
  ui.strokeStyle = '#8a8f96'; ui.lineWidth = 10; [[-120, 470], [1200, 610]].forEach(([a, b]) => { ui.beginPath(); ui.moveTo(a, 2300); ui.lineTo(b, 980); ui.stroke(); });
  ui.strokeStyle = '#6b4a2c'; ui.lineWidth = 14; for (let i = 0; i < 9; i++) { const u = Math.pow(i / 9, 1.8), yy = lerp(2300, 990, u), x0 = lerp(-160, 460, u), x1 = lerp(1240, 620, u); ui.beginPath(); ui.moveTo(x0, yy); ui.lineTo(x1, yy); ui.stroke(); }
  [1, 0.62, 0.38, 0.24].forEach((s, i) => { const cx = 540, top = lerp(150, 980, 1 - s) - 200 * s, bot = lerp(1500, 980, 1 - s) + 300 * s, hw = 560 * s; ui.fillStyle = i ? D.madera2 : D.madera;
    ui.fillStyle = ['#8a5a34', '#74492a', '#5e3a20', '#4a2d18'][i]; ui.fillRect(cx - hw - 40 * s, top, 70 * s, bot - top); ui.fillRect(cx + hw - 30 * s, top, 70 * s, bot - top); ui.fillRect(cx - hw - 60 * s, top - 30 * s, hw * 2 + 120 * s, 80 * s); });
  const lx = 330, ly = 470; ui.strokeStyle = '#2a1a10'; ui.lineWidth = 4; ui.beginPath(); ui.moveTo(lx, 300); ui.lineTo(lx, ly - 40); ui.stroke();
  const gl = ui.createRadialGradient(lx, ly, 10, lx, ly, 520); gl.addColorStop(0, 'rgba(255,190,90,0.55)'); gl.addColorStop(1, 'rgba(255,190,90,0)'); ui.fillStyle = gl; ui.fillRect(lx - 560, ly - 560, 1120, 1120);
  ui.fillStyle = '#3a2a1a'; ui.fillRect(lx - 26, ly - 40, 52, 12); ui.fillStyle = '#ffe090'; ui.shadowColor = '#ffb040'; ui.shadowBlur = 40; ui.beginPath(); ui.roundRect(lx - 22, ly - 28, 44, 56, 10); ui.fill(); nosh();
}
function desierto(t, avance = 0) {
  const g = ui.createLinearGradient(0, -400, 0, 1300); g.addColorStop(0, '#f6a35c'); g.addColorStop(0.55, '#f7c97e'); g.addColorStop(1, '#fbe3a8'); ui.fillStyle = g; ui.fillRect(-800, -800, 2800, 2200);
  ui.fillStyle = '#fff1c0'; ui.shadowColor = '#ffe08a'; ui.shadowBlur = 90; ui.beginPath(); ui.arc(760, 560, 120, 0, 7); ui.fill(); nosh();
  const capa = (col, base, alt, vel, sem) => { ui.fillStyle = col; const r = azar(sem), off = (avance * vel) % 900; ui.beginPath(); ui.moveTo(-800, 1400);
    for (let k = -2; k < 5; k++) { const x = k * 900 - off, h = alt * (0.6 + r() * 0.5); ui.lineTo(x + 120, base); ui.lineTo(x + 220, base - h); ui.lineTo(x + 560, base - h); ui.lineTo(x + 660, base); } ui.lineTo(2400, 1400); ui.closePath(); ui.fill(); };
  capa('#e3925a', 980, 260, 0.15, 3); capa('#c46a3c', 1060, 180, 0.35, 7);
  ui.fillStyle = D.arena; ui.fillRect(-800, 1060, 2800, 1400); ui.fillStyle = '#dcae74'; const off = (avance * 1.0) % 260; for (let x = -800 - off; x < 2000; x += 260) { ui.beginPath(); ui.ellipse(x, 1200, 70, 10, 0, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(x + 130, 1420, 90, 12, 0, 0, 7); ui.fill(); }
  const cac = (x, y, s) => { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.strokeStyle = '#4f8a3c'; ui.lineCap = 'round'; ui.lineWidth = 46; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, -260); ui.moveTo(0, -120); ui.lineTo(-70, -120); ui.lineTo(-70, -200); ui.moveTo(0, -160); ui.lineTo(60, -160); ui.lineTo(60, -230); ui.stroke(); ui.restore(); };
  const co = (avance * 0.8) % 1400; cac(1200 - co, 1120, 0.8); cac(2600 - co, 1140, 1);
}
function caballo(x, y, s, t, { galope = 1 } = {}) { ui.save(); ui.translate(x, y + Math.abs(Math.sin(t * 7)) * -16 * galope); ui.scale(s, s); ui.lineCap = 'round';
  const pata = (px, py, f, col) => { const a = Math.sin(t * 7 + f) * 0.6 * galope; ui.save(); ui.translate(px, py); ui.rotate(a); ui.strokeStyle = col; ui.lineWidth = 34; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 120); ui.rotate(Math.max(0, -a) * 1.2); ui.lineTo(Math.sin(-a) * 10, 230); ui.stroke(); ui.fillStyle = '#2a1a10'; ui.fillRect(-18, 222, 36, 22); ui.restore(); };
  pata(-150, 40, 1.2, '#6e3a1e'); pata(140, 40, 3.6, '#6e3a1e');
  ui.strokeStyle = '#4a2a14'; ui.lineWidth = 26; ui.beginPath(); ui.moveTo(-230, -20); ui.quadraticCurveTo(-330, 40 + Math.sin(t * 7) * 30, -300, 170); ui.stroke();
  sh(20, 8); ui.fillStyle = '#8a4b2a'; ui.beginPath(); ui.ellipse(0, 0, 250, 100, 0, 0, 7); ui.fill(); nosh();
  ui.beginPath(); ui.moveTo(150, -60); ui.quadraticCurveTo(230, -160, 260, -260); ui.lineTo(330, -230); ui.quadraticCurveTo(300, -100, 230, 20); ui.fill();
  ui.beginPath(); ui.ellipse(330, -250, 95, 46, 0.5, 0, 7); ui.fill(); ui.fillStyle = '#6e3a1e'; ui.beginPath(); ui.moveTo(262, -300); ui.lineTo(280, -340); ui.lineTo(296, -296); ui.fill();
  ui.fillStyle = '#3a2010'; ui.beginPath(); ui.moveTo(150, -80); ui.quadraticCurveTo(220, -200, 268, -300); ui.lineTo(240, -290); ui.quadraticCurveTo(180, -170, 120, -70); ui.fill();
  ui.fillStyle = '#5a2c14'; ui.beginPath(); ui.roundRect(-90, -110, 170, 70, 20); ui.fill(); ui.fillStyle = '#c0392b'; ui.fillRect(-80, -50, 150, 60);
  pata(-110, 50, 0, '#8a4b2a'); pata(180, 50, 2.6, '#8a4b2a'); ui.restore(); }
function taller(t) {
  const g = ui.createLinearGradient(0, -300, 0, 1100); g.addColorStop(0, '#d9a066'); g.addColorStop(1, '#b97c48'); ui.fillStyle = g; ui.fillRect(-600, -600, 2400, 1700);
  ui.strokeStyle = 'rgba(80,40,20,0.25)'; ui.lineWidth = 6; for (let x = -600; x < 1800; x += 120) { ui.beginPath(); ui.moveTo(x, -600); ui.lineTo(x, 1100); ui.stroke(); }
  ui.fillStyle = '#7a4a2a'; ui.fillRect(-600, 1100, 2400, 1500); ui.strokeStyle = 'rgba(0,0,0,0.2)'; for (let y = 1150; y < 2500; y += 90) { ui.beginPath(); ui.moveTo(-600, y); ui.lineTo(1800, y); ui.stroke(); }
  // ventana con el oeste
  ui.save(); sh(18, 6); ui.fillStyle = '#5a3418'; ui.fillRect(600, 260, 360, 420); nosh(); ui.beginPath(); ui.rect(625, 285, 310, 370); ui.clip(); const gg = ui.createLinearGradient(0, 285, 0, 655); gg.addColorStop(0, '#f6a35c'); gg.addColorStop(1, '#fbe3a8'); ui.fillStyle = gg; ui.fillRect(625, 285, 310, 370);
  ui.fillStyle = '#c46a3c'; ui.beginPath(); ui.moveTo(625, 600); ui.lineTo(700, 520); ui.lineTo(820, 520); ui.lineTo(870, 580); ui.lineTo(935, 560); ui.lineTo(935, 655); ui.lineTo(625, 655); ui.fill(); ui.restore(); ui.fillStyle = '#5a3418'; ui.fillRect(772, 285, 16, 370); ui.fillRect(625, 462, 310, 16);
  // estante con rollos de tela
  ui.fillStyle = '#5a3418'; ui.fillRect(-40, 520, 480, 22); ui.fillRect(-40, 300, 480, 22); [[30, 470, D.denim], [130, 470, D.denim2], [230, 470, '#8a6a3a'], [330, 470, D.denim3], [60, 250, '#8a6a3a'], [170, 250, D.denim], [280, 250, D.denim2]].forEach(([x, y, c]) => { ui.fillStyle = c; ui.beginPath(); ui.arc(x, y, 48, 0, 7); ui.fill(); ui.strokeStyle = 'rgba(255,255,255,0.25)'; ui.lineWidth = 4; ui.beginPath(); ui.arc(x, y, 28, 0, 7); ui.stroke(); });
  // calendario
  ui.save(); ui.translate(470, 700); ui.rotate(0.04); sh(12, 5); ui.fillStyle = D.papel; ui.fillRect(-80, -70, 160, 140); nosh(); ui.fillStyle = '#c0392b'; ui.fillRect(-80, -70, 160, 36); ui.fillStyle = '#3a2a1a'; ui.font = '800 46px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('1873', 0, 22); ui.restore();
}
function mesa(x, y, w) { sh(20, 8); ui.fillStyle = '#8a5a34'; ui.fillRect(x - w / 2, y, w, 44); nosh(); ui.fillStyle = '#6b4229'; ui.fillRect(x - w / 2 + 30, y + 44, 40, 420); ui.fillRect(x + w / 2 - 70, y + 44, 40, 420); }
// pedazo de jeans sobre la mesa con el bolsillo y remaches que aparecen
function piezaBolsillo(x, y, s, t, ks) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(16, 6); ui.fillStyle = D.denim; ui.beginPath(); ui.roundRect(-230, -150, 460, 300, 20); ui.fill(); nosh(); twill(-230, -150, 230, 150, 0.07, 14);
  ui.fillStyle = D.denim2; ui.beginPath(); ui.moveTo(-170, -150); ui.quadraticCurveTo(-140, 60, 230, 90); ui.lineTo(230, -150); ui.fill(); ui.strokeStyle = D.osc; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(-170, -150); ui.quadraticCurveTo(-140, 60, 230, 90); ui.stroke();
  costura(() => { ui.moveTo(-182, -150); ui.quadraticCurveTo(-152, 74, 230, 104); }, { ancho: 4, dash: [12, 8] });
  remache(-170, -130, 18, rebote(ks[0])); remache(212, 92, 18, rebote(ks[1])); remache(40, -110, 15, rebote(ks[2])); ui.restore(); }
function chispa(x, y, k) { if (k <= 0 || k >= 1) return; ui.save(); ui.translate(x, y); ui.strokeStyle = AMA; ui.lineWidth = 7; ui.lineCap = 'round'; ui.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i * PI / 4; ui.beginPath(); ui.moveTo(Math.cos(a) * (20 + 50 * k), Math.sin(a) * (20 + 50 * k)); ui.lineTo(Math.cos(a) * (40 + 80 * k), Math.sin(a) * (40 + 80 * k)); ui.stroke(); } ui.restore(); }
function pantalonEntero(x, y, s, { col = D.denim, sepia = 0, brillo = 0 } = {}) { ui.save(); ui.translate(x, y); ui.scale(s, s);
  sh(24, 10); ui.fillStyle = col; ui.beginPath(); ui.moveTo(-190, 0); ui.lineTo(190, 0); ui.lineTo(215, 880); ui.lineTo(30, 880); ui.lineTo(0, 260); ui.lineTo(-30, 880); ui.lineTo(-215, 880); ui.closePath(); ui.fill(); nosh(); twill(-220, 0, 220, 880, 0.06, 16);
  ui.fillStyle = 'rgba(255,255,255,0.12)'; ui.fillRect(-195, 0, 390, 54); costura(() => { ui.moveTo(-190, 10); ui.lineTo(190, 10); ui.moveTo(-190, 46); ui.lineTo(190, 46); }, { ancho: 4, dash: [12, 8] });
  costura(() => { ui.moveTo(10, 54); ui.lineTo(10, 200); ui.quadraticCurveTo(10, 250, -30, 260); }, { ancho: 4, dash: [12, 8] });
  costura(() => { ui.moveTo(-150, 54); ui.quadraticCurveTo(-140, 160, -40, 175); ui.moveTo(150, 54); ui.quadraticCurveTo(140, 160, 60, 175); }, { ancho: 4, dash: [12, 8] });
  costura(() => { ui.moveTo(-125, 820); ui.lineTo(-30, 830); ui.moveTo(125, 820); ui.lineTo(30, 830); }, { ancho: 4, dash: [12, 8] });
  ui.fillStyle = 'rgba(255,255,255,0.14)'; ui.fillRect(-140, 62, 56, 54); costura(() => { ui.rect(-136, 66, 48, 46); }, { ancho: 3, dash: [8, 6] });
  remache(0, 28, 14); remache(-150, 58, 9); remache(150, 58, 9); remache(-138, 66, 7); remache(-86, 66, 7);
  if (brillo > 0) { ui.save(); ui.globalAlpha = brillo; ui.strokeStyle = AMA; ui.lineWidth = 9; ui.shadowColor = AMA; ui.shadowBlur = 30; ui.beginPath(); ui.arc(-112, 90, 62, 0, 7); ui.stroke(); ui.restore(); }
  if (sepia) { ui.globalCompositeOperation = 'source-atop'; } ui.restore(); }
function marco() { costura(() => { ui.roundRect(46, 46, W - 92, H - 92, 50); }, { ancho: 8, dash: [30, 18] }); }
function fondoDenim(c1 = D.denim, c2 = D.osc) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3); twill(-W, -H, W * 2, H * 2, 0.05); }
function moneda(x, y, r) { sh(10, 4); const g = ui.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, '#f6f2e4'); g.addColorStop(1, '#9aa0a8'); ui.fillStyle = g; ui.beginPath(); ui.arc(x, y, r, 0, 7); ui.fill(); nosh(); ui.strokeStyle = '#7a8088'; ui.lineWidth = 4; ui.beginPath(); ui.arc(x, y, r * 0.75, 0, 7); ui.stroke(); ui.fillStyle = '#7a8088'; ui.font = `800 ${r}px Poppins`; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('$', x, y + 3); }
function fosforos(x, y) { ui.save(); ui.translate(x, y); ui.rotate(-0.12); for (let i = 0; i < 3; i++) { ui.fillStyle = '#f3d9a4'; ui.fillRect(-60 + i * 30, -140, 12, 150); ui.fillStyle = '#d23a2a'; ui.beginPath(); ui.ellipse(-54 + i * 30, -146, 10, 15, 0, 0, 7); ui.fill(); }
  sh(10, 4); ui.fillStyle = '#c0392b'; ui.fillRect(-90, -20, 180, 110); nosh(); ui.fillStyle = '#fff1c0'; ui.fillRect(-70, 0, 140, 70); ui.fillStyle = '#c0392b'; ui.font = '800 30px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('FÓSFOROS', 0, 37); ui.restore(); }
function condon(x, y) { ui.save(); ui.translate(x, y); ui.rotate(0.12); sh(10, 4); ui.fillStyle = '#8e5bd8'; ui.beginPath(); ui.roundRect(-85, -85, 170, 170, 14); ui.fill(); nosh(); ui.strokeStyle = 'rgba(255,255,255,0.5)'; ui.lineWidth = 4; ui.setLineDash([6, 6]); ui.strokeRect(-74, -74, 148, 148); ui.setLineDash([]);
  ui.strokeStyle = 'rgba(255,255,255,0.8)'; ui.lineWidth = 8; ui.beginPath(); ui.arc(0, 0, 44, 0, 7); ui.stroke(); ui.restore(); }
function brazoReloj(t, x, y, s) { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.lineCap = 'round';
  ui.strokeStyle = '#4a7bd8'; ui.lineWidth = 150; ui.beginPath(); ui.moveTo(-900, 40); ui.lineTo(-330, 20); ui.stroke(); ui.fillStyle = '#3a68c0'; ui.beginPath(); ui.roundRect(-360, -60, 50, 160, 20); ui.fill();
  ui.strokeStyle = D.piel; ui.lineWidth = 120; ui.beginPath(); ui.moveTo(-320, 20); ui.lineTo(240, 0); ui.stroke(); ui.fillStyle = D.piel; ui.beginPath(); ui.roundRect(220, -80, 170, 150, 60); ui.fill(); ui.fillStyle = D.piel2; for (let i = 0; i < 4; i++) { ui.beginPath(); ui.roundRect(330, -74 + i * 36, 70, 30, 14); ui.fill(); }
  ui.fillStyle = D.cuero; ui.fillRect(-20, -66, 110, 132); sh(16, 6); ui.fillStyle = '#d8dde4'; ui.beginPath(); ui.arc(35, 0, 92, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#fbf4e2'; ui.beginPath(); ui.arc(35, 0, 76, 0, 7); ui.fill();
  ui.strokeStyle = '#2a2a2a'; ui.lineWidth = 7; const m = t * 1.4; ui.beginPath(); ui.moveTo(35, 0); ui.lineTo(35 + Math.sin(m) * 58, -Math.cos(m) * 58); ui.stroke(); ui.lineWidth = 9; ui.beginPath(); ui.moveTo(35, 0); ui.lineTo(35 + Math.sin(m / 12 + 2) * 36, -Math.cos(m / 12 + 2) * 36); ui.stroke();
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; ui.fillStyle = '#2a2a2a'; ui.beginPath(); ui.arc(35 + Math.cos(a) * 64, Math.sin(a) * 64, 4, 0, 7); ui.fill(); } ui.restore(); }
function zetas(t, x, y, s = 1) { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI); ui.font = `800 ${(40 + u * 34) * s}px Poppins`; ui.fillStyle = '#e9f3ff'; ui.textAlign = 'center'; ui.fillText('Z', x + (20 + u * 70) * s, y - u * 170 * s); ui.restore(); } }
function documento(t, t0, x, y) { if (t < t0) return; const k = prog(t, t0, t0 + 0.45), e = lerp(0.4, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.rotate(lerp(-0.4, -0.05, ease(k)) + Math.sin(t * 1.3) * 0.015); ui.scale(e, e);
  sh(30, 12); ui.fillStyle = D.papel; ui.beginPath(); ui.roundRect(-330, -420, 660, 840, 14); ui.fill(); nosh(); ui.strokeStyle = '#b08a5a'; ui.lineWidth = 6; ui.strokeRect(-300, -390, 600, 780);
  ui.fillStyle = '#4a3420'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 64px Poppins'; ui.fillText('PATENTE', 0, -300); ui.font = '700 40px Poppins'; ui.fillText('Nº 139.121', 0, -225);
  ui.fillStyle = 'rgba(74,52,32,0.35)'; for (let i = 0; i < 7; i++) ui.fillRect(-240, -150 + i * 52, i === 6 ? 300 : 480, 14);
  pantalonEntero(-150, 200, 0.2, { col: '#6b5a48' }); ui.fillStyle = '#4a3420'; ui.font = '700 36px Poppins'; ui.fillText('20 DE MAYO DE 1873', 60, 300); ui.restore(); }
function sello(t, t0, x, y) { if (t < t0) return; const k = prog(t, t0, t0 + 0.2), e = lerp(2.2, 1, ease(k)); ui.save(); ui.translate(x, y); ui.rotate(-0.25); ui.scale(e, e); ui.globalAlpha = clamp(k * 2);
  sh(14, 5); ui.fillStyle = '#b8322a'; ui.beginPath(); for (let i = 0; i < 24; i++) { const a = i * PI / 12, r = i % 2 ? 98 : 110; ui.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ui.fill(); nosh();
  ui.strokeStyle = 'rgba(255,220,200,0.7)'; ui.lineWidth = 5; ui.beginPath(); ui.arc(0, 0, 72, 0, 7); ui.stroke(); ui.fillStyle = '#ffe9dc'; ui.font = '800 40px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('1873', 0, 3); ui.restore(); }
function comentarioCaja(t, t0, x, y) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(26, 10); ui.fillStyle = '#ffffff'; ui.beginPath(); ui.roundRect(-400, -95, 800, 190, 40); ui.fill(); nosh(); ui.fillStyle = D.cost; ui.beginPath(); ui.arc(-310, 0, 52, 0, 7); ui.fill();
  ui.fillStyle = '#ffffff'; ui.beginPath(); ui.arc(-310, -14, 18, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(-310, 26, 30, 18, 0, PI, 0); ui.fill();
  ui.fillStyle = '#2a2438'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.font = '800 50px Poppins'; ui.fillText('¿Y el siguiente', -230, -26); ui.fillText('objeto…?', -230, 34);
  const c = Math.floor((t - t0) * 2) % 2; ui.fillStyle = c ? '#2a2438' : 'transparent'; ui.fillRect(28, 12, 6, 46); ui.restore(); }
// ---------- escenas ----------
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
const PALS = TROZOS.flatMap(c => c.ps);
const tPal = (i, re) => (PALS.find(p => p.i === i && re.test(p.txt)) || { t: L(i).ini }).t;
const P0 = [705, 640, 1.3];
const aPant = ([cx, cy, z], wx, wy) => [W / 2 + (wx - cx) * z, H / 2 + (wy - cy) * z];
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: el bolsillito no es para monedas', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)); camara(lerp(P0[0], 705, k), lerp(P0[1], 610, k), lerp(P0[2], 1.75, k));
      const tm = tPal(0, /monedas/i) - 0.5, km = prog(t, tm, tm + 0.6);
      jeansFrente(t, { brillo: fadeIn(t, 0.9, 0.5) * (0.6 + 0.4 * Math.sin(t * 6)), dentro: km > 0 ? () => moneda(705, lerp(640, 380, ease(km)), 62) : null });
      if (t > tm + 0.7) { const kx = rebote(prog(t, tm + 0.7, tm + 0.95)); ui.save(); ui.translate(705, 380); ui.scale(kx, kx); ui.strokeStyle = ROJO; ui.lineWidth = 22; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-70, -70); ui.lineTo(70, 70); ui.moveTo(70, -70); ui.lineTo(-70, 70); ui.stroke(); ui.restore(); }
      sinCam(); pildora(t, 0.45, [['EL BOLSILLITO', BLANCO, 64], ['SECRETO', NARANJA, 64]], { cy: 360 }); } },
  { desde: 1, nombre: '2 · Viaje a 1873', dibuja(t, a) { const u = prog(t, a.ini, a.fin), z = lerp(1.0, 1.12, suave(u)); camara(540, 960, z);
      const g = ui.createRadialGradient(540, 960, 50, 540, 960, 1300); g.addColorStop(0, '#f6d7a0'); g.addColorStop(1, '#a8673a'); ui.fillStyle = g; ui.fillRect(-200, -200, 1500, 2400);
      ui.save(); ui.translate(540, 960); ui.rotate(-(t - a.ini) * 0.8); ui.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 16; i++) { ui.rotate(PI / 8); ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(-70, -1600); ui.lineTo(70, -1600); ui.fill(); } ui.restore();
      const kr = rebote(prog(t, a.ini, a.ini + 0.5)); relojBolsillo(540, 960, 250 * kr, -(t - a.ini) * 25, { rot: Math.sin(t * 3) * 0.08 });
      sinCam(); const y = Math.round(lerp(2026, 1873, suave(prog(t, L(1).ini + 0.6, L(1).ini + 2.4))));
      contador(t, a.ini + 0.1, { a: String(y), etiqueta: 'VIAJE AL PASADO', color: '#7a3a12', cy: 400 }); } },
  { desde: 2, nombre: '3 · Mina: se rompían los bolsillos', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(lerp(540, 520, u), lerp(950, 1040, u), lerp(0.95, 1.45, u)); mina(t);
      const tr = tPal(2, /rompían/) - 0.1, roto = suave(prog(t, tr, tr + 0.5)), sw = Math.sin((t - a.ini) * 4.2);
      persona(540, 1120, 1.2, t, { sombrero: 'minero', camisa: '#a2552e', bD: [1.6 + 1.1 * sw, 0.2], bI: [0.9 + 0.5 * sw, 0.6], manoD: pico, roto: roto * 1.4 });
      sinCam(); if (t < tr) pildora(t, a.ini + 0.15, [['MINEROS', NARANJA, 70], ['DEL OESTE', BLANCO, 70]], { cy: 360 }); else pildora(t, tr + 0.1, [['¡SE ROMPÍAN!', ROJO, 84]], { cy: 360 }); } },
  { desde: 3, nombre: '4 · Taller 1873: remaches de cobre', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(lerp(540, 600, u), lerp(930, 990, u), lerp(0.95, 1.35, u)); taller(t); mesa(640, 1100, 760);
      const t0 = L(3).ini, per = 0.7, ks = [3, 4, 5].map(n => prog(t, t0 + n * per, t0 + n * per + 0.22));
      persona(240, 1040, 1.0, t, { camisa: '#f1e6d0', chaleco: '#5a3418', cinta: true, bD: [1.3 + 0.55 * Math.abs(Math.sin((t - t0) * PI / per)), 0.25], bI: [0.5, 0.9], manoD: martillo });
      piezaBolsillo(680, 920, 1.0, t, ks); [[-170, -130], [212, 92], [40, -110]].forEach(([x, y], i) => chispa(680 + x, 920 + y, prog(t, t0 + (3 + i) * per, t0 + (3 + i) * per + 0.35)));
      sinCam(); pildora(t, a.ini + 0.15, [['JACOB DAVIS,', BLANCO, 62], ['SASTRE', NARANJA, 62]], { cy: 360 });
      if (ks[0] > 0) etiqueta(t, t0 + 3 * per, 'REMACHES DE COBRE', 540, 1250, { color: D.cobre2, tam: 54 }); } },
  { desde: 4, nombre: '5 · Patente con Levi Strauss', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(960, 930, u), lerp(1.0, 1.06, u));
      const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#efc98e'); g.addColorStop(1, '#c4824a'); ui.fillStyle = g; ui.fillRect(-300, -300, 1700, 2500);
      const tj = tPal(4, /Así/) - 0.1, kj = suave(prog(t, tj, tj + 0.5));
      ui.save(); ui.translate(lerp(540, 300, kj), lerp(930, 900, kj)); ui.scale(lerp(1, 0.62, kj), lerp(1, 0.62, kj)); documento(t, a.ini, 0, 0); sello(t, L(4).ini + 1.2, 200, 300); ui.restore();
      if (kj > 0) pantalonEntero(780, lerp(1400, 560, rebote(kj)), 0.78, { brillo: 0 });
      sinCam(); if (t < tj) { pildora(t, a.ini + 0.1, [['LEVI STRAUSS', NARANJA, 64], ['+', BLANCO, 64], ['DAVIS', NARANJA, 64]], { cy: 360 }); }
      else pildora(t, tj + 0.05, [['ASÍ NACIERON', BLANCO, 64], ['LOS JEANS', NARANJA, 64]], { cy: 360 }); } },
  { desde: 5, nombre: '6 · Día 1 + sígueme', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, 960, lerp(1.0, 1.05, u)); fondoDenim(); marco();
      persona(540, 1090, 1.0, t, { camisa: '#e9875a', bD: [2.6 + Math.sin(t * 10) * 0.25, 0.3], bI: [0.2, 0] }); sinCam();
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'EL ORIGEN DE LAS COSAS', color: NARANJA, cy: 410 }); confeti(t, a.ini + 0.15);
      pildora(t, tPal(5, /Sígueme/) - 0.05, [['SÍGUEME', ROJO, 110]], { cy: 1240 }); } },
  { desde: 6, nombre: '7 · Vaquero a caballo: el bolsillito', dibuja(t, a) { const tz = tPal(6, /bolsillo/) - 0.3, kz = suave(prog(t, tz, tz + 0.9)), bote = -Math.abs(Math.sin(t * 7)) * 16;
      const px = 470 + 43 * 0.8, py = 960 - 4 * 0.8 + bote; camara(lerp(540, px, kz), lerp(940, py, kz), lerp(0.95, 2.3, kz)); desierto(t, (t - a.ini) * 320);
      caballo(480, 1090, 0.95, t); persona(470, 960 + bote, 0.8, t, { sombrero: 'vaquero', camisa: '#c0392b', chaleco: '#6b3d1e', monta: true, reloj: 1, bD: [0.7, -1.1], bI: [0.4, -0.9] });
      if (kz > 0.5) { ui.save(); ui.globalAlpha = (kz - 0.5) * 2 * (0.6 + 0.4 * Math.sin(t * 7)); ui.strokeStyle = AMA; ui.lineWidth = 6; ui.shadowColor = AMA; ui.shadowBlur = 20; ui.beginPath(); ui.arc(px, py - 4, 34, 0, 7); ui.stroke(); ui.restore(); }
      sinCam(); if (t < tz) pildora(t, a.ini + 0.1, [['LOS', BLANCO, 64], ['PRIMEROS', NARANJA, 64], ['JEANS', BLANCO, 64]], { cy: 360 }); else pildora(t, tz + 0.2, [['YA TENÍAN', BLANCO, 64], ['ESTE BOLSILLO', NARANJA, 64]], { cy: 360 }); } },
  { desde: 7, nombre: '8 · Minero saca su reloj de cadena', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)), cam = [lerp(540, 610, u), lerp(1000, 930, u), lerp(1.05, 1.4, u)]; camara(...cam); mina(t + 3);
      const kb = suave(prog(t, a.ini + 0.2, a.ini + 1.3)); let mano = null;
      persona(540, 1180, 1.5, t, { sombrero: 'minero', camisa: '#6f7d52', bI: [0.15, 0], bD: [lerp(0.15, 0.35, kb), lerp(0, 2.0, kb)], manoD: () => { const m = ui.getTransform(); mano = [m.e, m.f]; } });
      sinCam(); const bol = aPant(cam, 540 + 43 * 1.5, 1180 - 4 * 1.5), z = cam[2];
      if (mano) { const r = 70 * z, rx = mano[0], ry = mano[1] + 30 * z, sw = Math.sin(t * 3.2) * 0.25; cadena(bol[0], bol[1], rx, ry, 40 * z, 14); relojBolsillo(rx + Math.sin(sw) * r * 1.3, ry + r * 1.25, r * lerp(0.6, 1, kb), t, { rot: -sw }); }
      pildora(t, a.ini + 0.15, [['RELOJ DE', BLANCO, 72], ['BOLSILLO', NARANJA, 72]], { cy: 360 }); } },
  { desde: 8, nombre: '9 · Reloj de pulsera · bolsillo sin trabajo', dibuja(t, a) { const ts = tPal(8, /sin/) - 0.15;
      if (t < ts) { const u = suave(prog(t, a.ini, ts)); camara(540, 960, lerp(1.0, 1.12, u)); const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fde9c8'); g.addColorStop(1, '#f3b46a'); ui.fillStyle = g; ui.fillRect(-300, -300, 1700, 2500);
        const kv = prog(t, a.ini + 0.3, a.ini + 1.4); relojBolsillo(lerp(540, 1250, ease(kv)), lerp(620, 300, ease(kv)), 120, t, { rot: kv * 4 });
        brazoReloj(t, lerp(-300, 560, ease(prog(t, a.ini, a.ini + 0.6))), 930, 1.0); sinCam(); pildora(t, a.ini + 0.15, [['RELOJ DE', BLANCO, 72], ['PULSERA', NARANJA, 72]], { cy: 360 }); }
      else { const u = suave(prog(t, ts, a.fin)); camara(lerp(705, 700, u), lerp(560, 600, u), lerp(1.9, 1.6, u)); jeansFrente(t, { telarana: fadeIn(t, ts + 0.2, 0.6) }); zetas(t, 760, 560, 1.2); sinCam();
        pildora(t, ts + 0.05, [['SIN', BLANCO, 84], ['TRABAJO', ROJO, 84]], { cy: 360 }); } } },
  { desde: 9, nombre: '10 · Se quedó por tradición', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, lerp(980, 940, u), lerp(1.05, 1.12, u));
      const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e6a868'); g.addColorStop(1, '#9a5a32'); ui.fillStyle = g; ui.fillRect(-300, -300, 1700, 2500);
      const b = 0.6 + 0.4 * Math.sin(t * 6); pantalonEntero(290, 560, 0.66, { col: '#284a78', brillo: b * fadeIn(t, a.ini + 0.5) }); pantalonEntero(790, 560, 0.66, { col: D.denim3, brillo: b * fadeIn(t, a.ini + 0.5) });
      ui.fillStyle = 'rgba(150,100,50,0.35)'; ui.beginPath(); ui.rect(140, 550, 300, 600); ui.fill();
      etiqueta(t, a.ini + 0.1, '1873', 290, 1240, { color: D.papel, tam: 56 }); etiqueta(t, a.ini + 0.35, 'HOY', 790, 1240, { color: NARANJA, tam: 56 });
      ui.strokeStyle = BLANCO; ui.lineWidth = 12; ui.lineCap = 'round'; const ka = fadeIn(t, a.ini + 0.4, 0.4); if (ka) { ui.globalAlpha = ka; ui.beginPath(); ui.moveTo(470, 820); ui.lineTo(610, 820); ui.moveTo(575, 785); ui.lineTo(612, 820); ui.lineTo(575, 855); ui.stroke(); ui.globalAlpha = 1; }
      sinCam(); pildora(t, a.ini + 0.1, [['POR', BLANCO, 80], ['TRADICIÓN', NARANJA, 80]], { cy: 360 }); } },
  { desde: 10, nombre: '11 · Monedas, fósforos, condones', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(lerp(690, 720, u), lerp(470, 500, u), lerp(1.35, 1.45, u));
      const ts = [tPal(10, /monedas/), tPal(10, /fósforos/), tPal(10, /condones/)].map(x => x - 0.3), dest = [[455, 215], [705, 175], [950, 215]];
      const pos = i => { const k1 = prog(t, ts[i], ts[i] + 0.4), k2 = prog(t, ts[i] + 0.45, ts[i] + 0.8); return [lerp(705, dest[i][0], ease(k2)), lerp(lerp(700, 330, ease(k1)), dest[i][1], ease(k2)), k1]; };
      jeansFrente(t, { dentro: () => { [0, 1, 2].forEach(i => { const [x, y, k] = pos(i); if (k <= 0) return; ui.save(); ui.translate(x, y); ui.scale(0.85, 0.85); [() => moneda(0, 0, 62), () => fosforos(0, 40), () => condon(0, 0)][i](); ui.restore(); }); } });
      ['MONEDAS', 'FÓSFOROS', 'CONDONES'].forEach((s, i) => { if (t > ts[i] + 0.55) etiqueta(t, ts[i] + 0.55, s, dest[i][0], dest[i][1] + 118, { color: NARANJA, tam: 34 }); });
      sinCam(); pildora(t, a.ini + 0.1, [['¿HOY?', BLANCO, 70], ['DE TODO', NARANJA, 70]], { cy: 300 }); } },
  { desde: 11, nombre: '12 · CTA: comenta y sígueme', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(540, 960, lerp(1.0, 1.06, u)); fondoDenim(D.denim3, D.denim2); marco();
      persona(300, 1090, 0.95, t, { camisa: '#e9875a', bD: [2.5 + Math.sin(t * 10) * 0.25, 0.3], bI: [0.2, 0] }); sinCam();
      pildora(t, a.ini + 0.05, [['COMENTA', NARANJA, 90]], { cy: 300 }); comentarioCaja(t, a.ini + 0.4, 560, 520);
      pildora(t, tPal(11, /sígueme/i) - 0.05, [['SÍGUEME', ROJO, 110]], { cy: 1240, cx: 640 }); } },
  { desde: 12, nombre: '13 · …y vuelve al inicio (loop)', dibuja(t, a) { const k = suave(prog(t, a.ini, DUR - 0.2)); camara(lerp(560, P0[0], k), lerp(980, P0[1], k), lerp(0.62, P0[2], k));
      jeansFrente(t, { brillo: (1 - k) * (0.6 + 0.4 * Math.sin(t * 6)) }); sinCam(); pildora(t, a.ini + 0.2, [['RECUERDA…', NARANJA, 80]], { cy: 360, hasta: DUR - 1.1 }); } },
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
