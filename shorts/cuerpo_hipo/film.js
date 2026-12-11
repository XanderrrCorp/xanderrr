// Dentro de tu cuerpo · Día 1 · ¿Por qué te despiertas justo antes de la alarma? (Born y otros, Lübeck 1999)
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
const SUBS = ["¿Por qué después de *almorzar…* te da tanto *sueño?*", "Comes, vuelves al trabajo… y a eso de las *2 de la tarde,* se te *cierran los ojos.*", "Casi todo el mundo cree que es por *la comida.*", "Pero los científicos descubrieron *algo raro.*", "Ese bajón aparece… aunque *no hayas almorzado.*", "Si te gustan estos datos, *sígueme.* Ahora viene *lo interesante.*", "Tu cuerpo tiene un *reloj interno.*", "Y ese reloj no te da la *misma energía* todo el día.", "Tiene una *caída grande* de *madrugada…*", "…y otra más pequeña a *primera hora de la tarde.*", "Más o menos entre *la 1 y las 3.*", "Por eso en muchos países existe *la siesta.*", "¿Y la comida? *No lo causa…* pero *lo empeora.*", "Un almuerzo muy pesado, lleno de *harinas,* hace el bajón *más fuerte.*", "Y si *dormiste mal* la noche anterior… *peor todavía.*", "¿Cómo lo combates? *Almuerza más liviano.*", "Sal a la *luz del sol* unos minutos.", "O haz una *siesta corta,* de *20 minutos* como máximo.", "*Día 1* contándote lo que pasa *dentro de tu cuerpo.*", "*Sígueme,* y mándaselo a quien siempre se duerme *después de almorzar.*", "Porque hoy, a eso de las *2 de la tarde…* te vas a *preguntar:*"];
const HABLADO = { '2': 4, '1': 3, '3': 4, '20': 10 };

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
// cama vista desde los pies, la cabeza en la almohada; origen = centro de la cabeza
function cama(x, y, s, { ojos = 'cerrados', boca = 'dormido', manta = C.manta, manta2 = C.manta2, sentado = 0, t = 0, camisa = '#ff8a4a', pelo = C.pelo } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s);
  sh(30, 10); rect(-330, -170, 660, 210, 40); ui.fillStyle = C.madera; ui.fill(); nosh(); rect(-300, -145, 600, 30, 15); ui.fillStyle = C.madera2; ui.fill();
  ui.fillStyle = C.almohada; ui.beginPath(); ui.ellipse(0, 40, 230, 78, 0, 0, 7); ui.fill(); ui.fillStyle = 'rgba(0,0,0,0.06)'; ui.beginPath(); ui.ellipse(0, 70, 200, 40, 0, 0, 7); ui.fill();
  const resp = Math.sin(t * 2.2) * 4 * (1 - sentado), hy = -sentado * 150;
  if (sentado > 0) { rect(-120, hy + 70, 240, 260, 90); ui.fillStyle = camisa; ui.fill(); }
  cabeza(0, hy, 1, { ojos, boca, t, pelo });
  sh(26, -6, 'rgba(0,0,0,0.25)'); rect(-340, 100 + resp + sentado * 120, 680, 680, 50); ui.fillStyle = manta; ui.fill(); nosh();
  rect(-340, 100 + resp + sentado * 120, 680, 70, 34); ui.fillStyle = '#e9ecff'; ui.fill();
  ui.strokeStyle = manta2; ui.lineWidth = 8; ui.lineCap = 'round'; [[-180, 260], [40, 340], [200, 250], [-60, 480]].forEach(([a, b]) => { ui.beginPath(); ui.moveTo(a, b + sentado * 120); ui.quadraticCurveTo(a + 40, b + 40 + sentado * 120, a + 20, b + 120 + sentado * 120); ui.stroke(); });
  ui.restore();
}
// despertador digital
function reloj(x, y, s, txt, { suena = 0, t = 0 } = {}) {
  const sx = suena ? Math.sin(t * 60) * 6 * suena : 0; ui.save(); ui.translate(x + sx, y); ui.rotate(suena ? Math.sin(t * 47) * 0.04 * suena : 0); ui.scale(s, s);
  sh(30, 12); rect(-150, -75, 300, 150, 26); ui.fillStyle = C.reloj; ui.fill(); nosh(); rect(-128, -54, 256, 108, 14); ui.fillStyle = '#0a0a0e'; ui.fill();
  ui.font = '800 92px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = 'rgba(255,59,59,0.12)'; ui.fillText('88:88', 0, 6);
  const on = !suena || Math.sin(t * 18) > -0.3; if (on) { ui.fillStyle = C.rojo; ui.shadowColor = C.rojo; ui.shadowBlur = 26; ui.fillText(txt, 0, 6); }
  ui.restore();
  if (suena) { ui.save(); ui.strokeStyle = AMA; ui.lineWidth = 9; ui.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = ((t * 2.2) + i / 3) % 1; ui.globalAlpha = (1 - u) * suena;
    [-1, 1].forEach(k => { ui.beginPath(); ui.arc(x, y, (170 + u * 120) * s, k > 0 ? -0.5 : PI - 0.5, k > 0 ? 0.5 : PI + 0.5); ui.stroke(); }); } ui.restore(); }
}
function mesita(x, y, s) { ui.save(); ui.translate(x, y); ui.scale(s, s); sh(24, 8); rect(-130, 0, 260, 420, 18); ui.fillStyle = C.madera; ui.fill(); nosh(); rect(-110, 40, 220, 120, 12); ui.fillStyle = C.madera2; ui.fill(); ui.fillStyle = '#e8c070'; ui.beginPath(); ui.arc(0, 100, 10, 0, 7); ui.fill(); ui.restore(); }
// el dormitorio completo (coordenadas de mundo 1080x1920)
function dormitorio(t, o = {}) {
  fondo('#1f2758', '#2c3672'); estrellas(t, 0); ui.fillStyle = '#232c62'; ui.fillRect(-W, 1500, W * 3, H); ventana(150, 330, 330, 380, t);
  ui.fillStyle = '#e8b04a'; ui.globalAlpha = 0.08; ui.beginPath(); ui.arc(900, 1000, 420, 0, 7); ui.fill(); ui.globalAlpha = 1;
  cama(430, 960, 1, { t, ...o }); mesita(900, 1080, 1); reloj(900, 1000, 0.8, o.hora || '06:59', { suena: o.suena || 0, t });
}
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
const P0 = [620, 1000, 1.35];                                   // toma del primer y último cuadro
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
// laboratorio: tres camas en fila, con monitor y bolsa de sangre
const CAMAS = [[200, 980], [540, 980], [880, 980]];
function laboratorio(t, { sangre = 0, ojos = ['cerrados', 'cerrados', 'cerrados'], boca = ['dormido', 'dormido', 'dormido'], s = 0.42 } = {}) {
  fondo('#1a2150', '#26306a', true);
  CAMAS.forEach(([x, y], i) => {
    // monitor
    ui.save(); ui.translate(x, y - 300); sh(16, 6); rect(-90, -60, 180, 120, 14); ui.fillStyle = '#121a3a'; ui.fill(); nosh(); ui.strokeStyle = '#5ce38a'; ui.lineWidth = 5; ui.beginPath();
    for (let k = 0; k <= 140; k += 4) { const u = (k / 140 + t * 0.5 + i * 0.3) % 1, yy = Math.abs(u - 0.5) < 0.04 ? -30 * Math.sin((u - 0.46) / 0.08 * PI) : 0; k ? ui.lineTo(-70 + k, yy) : ui.moveTo(-70, yy); } ui.stroke(); ui.restore();
    ui.strokeStyle = 'rgba(200,210,255,0.5)'; ui.lineWidth = 3; ui.beginPath(); ui.moveTo(x, y - 240); ui.lineTo(x, y - 150); ui.stroke();
    cama(x, y, s, { ojos: ojos[i], boca: boca[i], t: t + i, camisa: '#ff8a4a' });
    if (sangre > 0) { // tubo de sangre de la manta a la bolsa
      const bx = x + 120, by = y + 380; ui.save(); ui.globalAlpha = sangre; rect(bx - 26, by, 52, 80, 12); ui.fillStyle = 'rgba(220,40,60,0.85)'; ui.fill(); ui.strokeStyle = '#ffffff'; ui.lineWidth = 3; ui.stroke();
      ui.strokeStyle = '#d8283c'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(x + 60, y + 150); ui.quadraticCurveTo(x + 140, y + 200, bx, by); ui.stroke();
      for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k / 3 + i * 0.2) % 1); ui.fillStyle = '#ff5a6a'; ui.beginPath(); ui.arc(lerp(x + 60, bx, u), lerp(y + 150, by, u) + Math.sin(u * PI) * 30, 6, 0, 7); ui.fill(); }
      ui.restore(); }
  });
}
// edificio de noche: ventanas con gente durmiendo y despertadores
function edificio(t, despiertos) {
  fondo('#141a40', '#232c62'); estrellas(t, 50, 5); sh(30, 10); rect(120, 260, 840, 1500, 26); ui.fillStyle = '#2f3a78'; ui.fill(); nosh();
  for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) { const i = f * 3 + c, x = 250 + c * 290, y = 430 + f * 330;
    ui.save(); rect(x - 120, y - 120, 240, 250, 14); ui.fillStyle = '#121838'; ui.fill(); ui.clip(); const des = i < despiertos;
    ui.fillStyle = des ? 'rgba(255,214,120,0.25)' : 'rgba(0,0,0,0)'; ui.fillRect(x - 120, y - 120, 240, 250); cama(x - 10, y - 20, 0.28, { ojos: des ? 'sorpresa' : 'cerrados', boca: des ? 'o' : 'dormido', t: t + i });
    reloj(x + 78, y - 70, 0.26, '06:59'); ui.restore(); }
}
// gráfica de la hormona
const GX0 = 150, GX1 = 960, GY0 = 1120, GY1 = 560;
const hx = h => lerp(GX0, GX1, (h - 3) / 3), hy = v => lerp(GY0, GY1, v);
const curvaSabian = h => h < 4.95 ? 0.12 + 0.03 * Math.sin(h * 5) : 0.12 + 0.75 * Math.pow((h - 4.95) / 1.05, 1.6) + 0.03 * Math.sin(h * 5);
const curvaSorpresa = h => 0.1 + 0.03 * Math.sin(h * 4 + 1);
function grafica(t, { dibujo = 1, sorpresa = 0, corchete = 0 } = {}) {
  ui.save(); sh(30, 10); rect(80, 440, 920, 800, 34); ui.fillStyle = 'rgba(14,18,44,0.94)'; ui.fill(); nosh();
  ui.font = '800 32px Poppins'; ui.fillStyle = 'rgba(255,255,255,0.7)'; ui.textAlign = 'left'; ui.letterSpacing = '3px'; ui.fillText('HORMONA EN LA SANGRE', GX0, 510); ui.letterSpacing = '0px';
  ui.strokeStyle = 'rgba(255,255,255,0.35)'; ui.lineWidth = 4; ui.beginPath(); ui.moveTo(GX0, GY1 - 20); ui.lineTo(GX0, GY0); ui.lineTo(GX1, GY0); ui.stroke();
  ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; [3, 4, 5, 6].forEach(h => ui.fillText(h + ':00', hx(h), GY0 + 52));
  const traza = (f, hasta, col, ancho) => { ui.strokeStyle = col; ui.lineWidth = ancho; ui.lineJoin = 'round'; ui.lineCap = 'round'; ui.shadowColor = col; ui.shadowBlur = 16; ui.beginPath(); for (let h = 3; h <= hasta; h += 0.02) { h === 3 ? ui.moveTo(hx(h), hy(f(h))) : ui.lineTo(hx(h), hy(f(h))); } ui.stroke(); ui.shadowBlur = 0; };
  if (sorpresa > 0) { traza(curvaSorpresa, 3 + 3 * sorpresa, '#b8c0e8', 8); if (sorpresa >= 1) { ui.fillStyle = '#b8c0e8'; ui.font = '800 34px Poppins'; ui.textAlign = 'right'; ui.fillText('SORPRESA', GX1, hy(0.1) - 26); } }
  if (dibujo > 0) { const hasta = 3 + 3 * dibujo; traza(curvaSabian, hasta, AMA, 10); ui.fillStyle = AMA; ui.beginPath(); ui.arc(hx(hasta), hy(curvaSabian(hasta)), 14, 0, 7); ui.fill();
    if (dibujo >= 1) { ui.font = '800 36px Poppins'; ui.textAlign = 'right'; ui.fillText('SABÍAN LAS 6', GX1 - 30, hy(0.95) + 10); } }
  if (corchete > 0) { ui.globalAlpha = corchete; ui.strokeStyle = AMA; ui.lineWidth = 6; const y = GY0 + 100; ui.beginPath(); ui.moveTo(hx(5), y - 16); ui.lineTo(hx(5), y); ui.lineTo(hx(6), y); ui.lineTo(hx(6), y - 16); ui.stroke();
    ui.font = '800 38px Poppins'; ui.textAlign = 'center'; ui.fillStyle = AMA; ui.fillText('1 HORA ANTES', hx(5.5), y + 50); ui.setLineDash([10, 12]); ui.lineWidth = 3; ui.beginPath(); ui.moveTo(hx(5), GY1); ui.lineTo(hx(5), GY0); ui.stroke(); ui.setLineDash([]); }
  ui.restore();
}
// cerebro plano con cara
function cerebro(x, y, s, { ojos = 'abiertos', boca = 'feliz', t = 0, brillo = 0 } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s); if (brillo) { ui.shadowColor = AMA; ui.shadowBlur = 60 * brillo; }
  ui.fillStyle = C.rosa; const r = azar(21); ui.beginPath(); ui.ellipse(0, 0, 250, 190, 0, 0, 7); ui.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; ui.beginPath(); ui.arc(Math.cos(a) * 205, Math.sin(a) * 150 - 10, 70 + r() * 20, 0, 7); ui.fill(); } nosh();
  ui.strokeStyle = C.rosa2; ui.lineWidth = 10; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(0, -190); ui.quadraticCurveTo(-30, -60, 0, 40); ui.stroke();
  [[-150, -80, -60, -120], [120, -100, 190, -40], [-180, 40, -100, 90], [150, 60, 80, 120]].forEach(([a, b, c, d]) => { ui.beginPath(); ui.moveTo(a, b); ui.quadraticCurveTo((a + c) / 2 + 30, (b + d) / 2 - 30, c, d); ui.stroke(); });
  ui.translate(0, 40); ui.scale(1.1, 1.1); ui.strokeStyle = '#2a1a14'; ui.lineWidth = 8;
  [-1, 1].forEach(k => { const ex = k * 60; if (ojos === 'cerrados') { ui.beginPath(); ui.arc(ex, 0, 18, 0.15 * PI, 0.85 * PI); ui.stroke(); } else { ui.fillStyle = '#fff'; ui.beginPath(); ui.arc(ex, 0, 24, 0, 7); ui.fill(); ui.fillStyle = '#1d1b24'; ui.beginPath(); ui.arc(ex, 2, 13, 0, 7); ui.fill(); } });
  ui.strokeStyle = '#7a2e2e'; if (boca === 'o') { ui.fillStyle = '#7a2e2e'; ui.beginPath(); ui.ellipse(0, 60, 14, 18, 0, 0, 7); ui.fill(); } else { ui.beginPath(); ui.arc(0, 36, 30, 0.15 * PI, 0.85 * PI); ui.stroke(); }
  ui.restore();
}
function relojA(x, y, r, h, m, a = 1) { ui.save(); ui.globalAlpha = a; ui.translate(x, y); sh(24, 8); ui.fillStyle = '#fff8e8'; ui.beginPath(); ui.arc(0, 0, r, 0, 7); ui.fill(); nosh(); ui.lineWidth = r * 0.08; ui.strokeStyle = AMA; ui.stroke();
  ui.fillStyle = '#2a2438'; for (let i = 0; i < 12; i++) { const an = i / 12 * PI * 2; ui.beginPath(); ui.arc(Math.sin(an) * r * 0.8, -Math.cos(an) * r * 0.8, r * 0.04, 0, 7); ui.fill(); }
  ui.lineCap = 'round'; ui.strokeStyle = '#2a2438'; ui.lineWidth = r * 0.07; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(h) * r * 0.48, -Math.cos(h) * r * 0.48); ui.stroke();
  ui.strokeStyle = ROJO; ui.lineWidth = r * 0.045; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.sin(m) * r * 0.72, -Math.cos(m) * r * 0.72); ui.stroke(); ui.fillStyle = '#2a2438'; ui.beginPath(); ui.arc(0, 0, r * 0.07, 0, 7); ui.fill(); ui.restore(); }
function chip(t, t0, txt, x, y, col = VERDE) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.font = '800 50px Poppins'; const w = ui.measureText(txt).width + 110;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(20, 6); rect(-w / 2, -45, w, 90, 45); ui.fillStyle = 'rgba(18,18,40,0.92)'; ui.fill(); nosh();
  ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = 20 * (0.6 + 0.4 * Math.sin(t * 6)); ui.beginPath(); ui.arc(-w / 2 + 48, 0, 18, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#fff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 82, 3); ui.restore(); }
function telefono(t, t0, x, y) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.rotate(-0.08); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(30, 12); rect(-150, -280, 300, 560, 44); ui.fillStyle = '#15151c'; ui.fill(); nosh(); rect(-130, -250, 260, 500, 30); ui.fillStyle = '#26306a'; ui.fill();
  ui.font = '800 74px Poppins'; ui.fillStyle = '#fff'; ui.textAlign = 'center'; ui.fillText('07:00', 0, -120); ui.font = '700 30px Poppins'; ui.fillStyle = 'rgba(255,255,255,0.7)'; ui.fillText('ALARMA', 0, -70);
  rect(-100, 120, 200, 70, 35); ui.fillStyle = ROJO; ui.fill(); ui.font = '800 32px Poppins'; ui.fillStyle = '#fff'; ui.fillText('POSPONER', 0, 167); ui.restore(); }

// ---------- piezas nuevas: oficina de día, plato, gráfica de energía 24 h, hamaca, batería ----------
const P1 = [560, 1000, 1.3];
function plato(x, y, s, { tipo = 'pesado', vacio = 0 } = {}) {
  ui.save(); ui.translate(x, y); ui.scale(s, s); sh(18, 8); ui.fillStyle = '#ffffff'; ui.beginPath(); ui.ellipse(0, 0, 170, 70, 0, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#eef0f4'; ui.beginPath(); ui.ellipse(0, 0, 120, 46, 0, 0, 7); ui.fill();
  if (!vacio) {
    if (tipo === 'pesado') { ui.fillStyle = '#fff8e6'; ui.beginPath(); ui.ellipse(-45, -14, 60, 28, 0, 0, 7); ui.fill(); for (let i = 0; i < 18; i++) { ui.fillStyle = '#f3e7c6'; ui.beginPath(); ui.ellipse(-80 + (i % 6) * 14, -26 + Math.floor(i / 6) * 10, 6, 3, 0.4, 0, 7); ui.fill(); }
      ui.fillStyle = '#c98a3a'; ui.beginPath(); ui.ellipse(45, -10, 52, 26, 0.2, 0, 7); ui.fill(); ui.fillStyle = '#e0b060'; [[30, 14], [70, 12]].forEach(([a, b]) => { ui.beginPath(); ui.ellipse(a, b, 34, 14, -0.3, 0, 7); ui.fill(); });
      ui.fillStyle = '#f2d07a'; ui.beginPath(); ui.ellipse(0, -40, 40, 18, 0, 0, 7); ui.fill(); ui.fillStyle = '#9b3d1e'; ui.beginPath(); ui.ellipse(-5, 18, 40, 14, 0, 0, 7); ui.fill(); }
    else { ['#5cb85c', '#7ed07a', '#3f9a46'].forEach((c, i) => { ui.fillStyle = c; for (let j = 0; j < 5; j++) { ui.beginPath(); ui.ellipse(-70 + j * 32, -18 + i * 12, 26, 13, j, 0, 7); ui.fill(); } });
      ui.fillStyle = '#ff6b5b'; [[-30, -10], [40, 5], [10, -26]].forEach(([a, b]) => { ui.beginPath(); ui.arc(a, b, 13, 0, 7); ui.fill(); }); ui.fillStyle = '#f2e6c8'; ui.beginPath(); ui.ellipse(60, -20, 26, 12, 0.3, 0, 7); ui.fill(); }
  } else { ui.strokeStyle = ROJO; ui.lineWidth = 14; ui.lineCap = 'round'; ui.globalAlpha = vacio; ui.beginPath(); ui.moveTo(-70, -40); ui.lineTo(70, 40); ui.moveTo(70, -40); ui.lineTo(-70, 40); ui.stroke(); }
  ui.restore();
}
function oficina(t, { ojos = 'abiertos', boca = 'feliz', cabeceo = 0, hora = 13, comida = 'pesado', platoV = 0, luz = 0, bostezo = 0 } = {}) {
  const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe1b0'); g.addColorStop(1, '#f2b97a'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.fillStyle = '#e8a868'; ui.fillRect(-W, 1300, W * 3, H); ui.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = -W; x < W * 2; x += 120) ui.fillRect(x, 1300, 4, H);
  // ventana con sol
  ui.save(); sh(18, 6); rect(90, 330, 330, 360, 18); ui.fillStyle = '#fff4e2'; ui.fill(); nosh(); rect(110, 350, 290, 320, 10); const cg = ui.createLinearGradient(0, 350, 0, 670); cg.addColorStop(0, '#7cc6ff'); cg.addColorStop(1, '#cfeaff'); ui.fillStyle = cg; ui.fill(); ui.clip();
  ui.fillStyle = '#fff3a0'; ui.shadowColor = '#ffe14a'; ui.shadowBlur = 50 + 40 * luz; ui.beginPath(); ui.arc(300, 440, 46, 0, 7); ui.fill(); nosh(); ui.fillStyle = 'rgba(255,255,255,0.9)'; [[170, 560, 60], [220, 540, 44], [340, 600, 50]].forEach(([a, b, r]) => { ui.beginPath(); ui.arc(a, b, r, 0, 7); ui.fill(); }); ui.restore();
  ui.fillStyle = '#fff4e2'; ui.fillRect(250, 350, 10, 320);
  if (luz) { ui.save(); ui.globalAlpha = 0.35 * luz; ui.fillStyle = '#fff6c0'; ui.beginPath(); ui.moveTo(110, 670); ui.lineTo(400, 670); ui.lineTo(760, 1500); ui.lineTo(260, 1500); ui.closePath(); ui.fill(); ui.restore(); }
  // reloj de pared
  const hh = hora % 12; relojA(820, 430, 110, hh / 12 * PI * 2, (hora % 1) * PI * 2);
  // persona detrás del escritorio
  ui.save(); ui.translate(360, 1120); ui.rotate(cabeceo * 0.35); sh(18, 6); rect(-120, -220, 240, 260, 90); ui.fillStyle = '#4a7bd8'; ui.fill(); nosh(); rect(-26, -220, 52, 90, 10); ui.fillStyle = '#ffffff'; ui.fill();
  ui.translate(0, -320); ui.rotate(cabeceo * 0.25); cabeza(0, 0, 1, { ojos, boca: bostezo > 0.3 ? 'o' : boca, t }); if (bostezo > 0.3) { ui.fillStyle = '#7a2e2e'; ui.beginPath(); ui.ellipse(0, 60, 16 + 10 * bostezo, 22 + 14 * bostezo, 0, 0, 7); ui.fill(); } ui.restore();
  // escritorio, monitor, taza y plato
  sh(24, 10); rect(100, 1120, 880, 56, 16); ui.fillStyle = '#9a6238'; ui.fill(); nosh(); ui.fillStyle = '#7a4a28'; ui.fillRect(150, 1176, 40, 300); ui.fillRect(890, 1176, 40, 300);
  ui.fillStyle = '#2a2a34'; ui.fillRect(735, 1060, 30, 62); rect(640, 1100, 220, 22, 8); ui.fill(); sh(20, 8); rect(600, 800, 300, 270, 18); ui.fillStyle = '#23232c'; ui.fill(); nosh(); rect(618, 818, 264, 234, 10); ui.fillStyle = '#5a8be8'; ui.fill();
  ui.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 5; i++) ui.fillRect(645, 850 + i * 38, 120 + (i * 53) % 90, 14);
  plato(380, 1110, 0.75, { tipo: comida, vacio: platoV });
  rect(930, 1040, 60, 80, 12); ui.fillStyle = '#ffffff'; ui.fill(); ui.strokeStyle = '#ffffff'; ui.lineWidth = 10; ui.beginPath(); ui.arc(995, 1080, 22, -1.2, 1.2); ui.stroke();
}
// gráfica de energía en 24 horas (de 6 am a 6 am)
const EX0 = 140, EX1 = 950, EY0 = 1220, EY1 = 640;
const ex = h => lerp(EX0, EX1, h / 24), ey = v => lerp(EY0, EY1, v);
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const energia = h => { const hr = (h + 6) % 24; return 0.82 - 0.62 * gauss(hr, 3.5, 1.7) - 0.62 * gauss(hr + 24, 3.5, 1.7) - 0.2 * gauss(hr, 14, 1.0) - 0.25 * gauss(hr, 6.5, 1.0); };
function graficaEnergia(t, { dibujo = 1, marca1 = 0, marca2 = 0, banda = 0 } = {}) {
  ui.save(); sh(30, 10); rect(70, 440, 940, 920, 34); ui.fillStyle = 'rgba(32,26,46,0.94)'; ui.fill(); nosh();
  ui.font = '800 34px Poppins'; ui.fillStyle = 'rgba(255,255,255,0.8)'; ui.textAlign = 'left'; ui.fillText('TU ENERGÍA EN UN DÍA', EX0, 520);
  // franjas día / noche
  ui.fillStyle = 'rgba(255,225,74,0.08)'; ui.fillRect(ex(0), EY1 - 30, ex(13) - ex(0), EY0 - EY1 + 30); ui.fillStyle = 'rgba(89,140,255,0.12)'; ui.fillRect(ex(13), EY1 - 30, ex(24) - ex(13), EY0 - EY1 + 30);
  ui.fillStyle = AMA; ui.shadowColor = AMA; ui.shadowBlur = 20; ui.beginPath(); ui.arc(ex(6), 590, 20, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#cfe0ff'; ui.beginPath(); ui.arc(ex(20), 590, 20, 0, 7); ui.fill(); ui.fillStyle = 'rgba(32,26,46,1)'; ui.beginPath(); ui.arc(ex(20) + 9, 584, 17, 0, 7); ui.fill();
  ui.strokeStyle = 'rgba(255,255,255,0.35)'; ui.lineWidth = 4; ui.beginPath(); ui.moveTo(EX0, EY1 - 30); ui.lineTo(EX0, EY0); ui.lineTo(EX1, EY0); ui.stroke();
  ui.font = '700 30px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; [['6 AM', 0], ['12 M', 6], ['6 PM', 12], ['12 AM', 18], ['6 AM', 24]].forEach(([s, h]) => ui.fillText(s, ex(h), EY0 + 48));
  if (banda) { ui.globalAlpha = banda; ui.fillStyle = 'rgba(255,107,91,0.22)'; ui.fillRect(ex(7), EY1 - 30, ex(9) - ex(7), EY0 - EY1 + 30); ui.font = '800 32px Poppins'; ui.fillStyle = ROJO; ui.fillText('1 – 3 PM', ex(8), EY0 + 96); ui.globalAlpha = 1; }
  const hasta = 24 * dibujo; ui.strokeStyle = AMA; ui.lineWidth = 10; ui.lineJoin = 'round'; ui.lineCap = 'round'; ui.shadowColor = AMA; ui.shadowBlur = 16; ui.beginPath();
  for (let h = 0; h <= hasta; h += 0.1) { h ? ui.lineTo(ex(h), ey(energia(h))) : ui.moveTo(ex(h), ey(energia(h))); } ui.stroke(); nosh();
  if (dibujo > 0) { ui.fillStyle = AMA; ui.beginPath(); ui.arc(ex(hasta), ey(energia(hasta)), 14, 0, 7); ui.fill(); }
  const marca = (h, txt, a, col) => { if (!a) return; ui.globalAlpha = a; ui.fillStyle = col; ui.beginPath(); ui.arc(ex(h), ey(energia(h)), 20 + 6 * Math.sin(t * 6), 0, 7); ui.fill(); ui.font = '800 34px Poppins'; ui.textAlign = 'center'; ui.fillText(txt, ex(h), ey(energia(h)) + 70); ui.globalAlpha = 1; };
  marca(21.5, 'GRAN CAÍDA', marca1, '#9fb8ff'); marca(8, 'BAJÓN', marca2, ROJO);
  ui.restore();
}
function hamaca(t, x, y, s) { ui.save(); ui.translate(x, y); ui.scale(s, s);
  ui.fillStyle = '#7a4a28'; ui.fillRect(-420, -300, 40, 560); ui.fillRect(380, -300, 40, 560); ['#3f9a46', '#5cb85c'].forEach((c, i) => { ui.fillStyle = c; for (let j = 0; j < 5; j++) { ui.beginPath(); ui.ellipse((i ? 400 : -400) + Math.cos(j) * 90, -320 + Math.sin(j * 2) * 40, 120, 40, j * 0.7, 0, 7); ui.fill(); } });
  const bal = Math.sin(t * 1.6) * 12; ui.strokeStyle = '#f2e6c8'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(-380, -120); ui.lineTo(-300, 20 + bal); ui.moveTo(380, -120); ui.lineTo(300, 20 + bal); ui.stroke();
  ui.fillStyle = '#ff8a4a'; ui.beginPath(); ui.moveTo(-300, 10 + bal); ui.quadraticCurveTo(0, 230 + bal, 300, 10 + bal); ui.quadraticCurveTo(0, 120 + bal, -300, 10 + bal); ui.fill();
  ui.strokeStyle = '#ffd27a'; ui.lineWidth = 8; for (let i = -2; i <= 2; i++) { ui.beginPath(); ui.moveTo(-260 + 0, 30 + bal); ui.quadraticCurveTo(i * 60, 170 + bal, 260, 30 + bal); ui.globalAlpha = 0.3; ui.stroke(); } ui.globalAlpha = 1;
  cabeza(-170, 60 + bal, 0.6, { ojos: 'cerrados', boca: 'dormido', t }); zzz(t, -150, 0 + bal, 0.8); ui.restore(); }
function bateria(t, t0, x, y, nivel, { col = VERDE } = {}) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.6, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(20, 8); rect(-150, -80, 300, 160, 26); ui.fillStyle = 'rgba(32,26,46,0.94)'; ui.fill(); nosh(); ui.lineWidth = 8; ui.strokeStyle = '#ffffff'; ui.stroke(); rect(150, -30, 26, 60, 8); ui.fillStyle = '#ffffff'; ui.fill();
  const c = nivel > 0.5 ? VERDE : nivel > 0.25 ? AMA : ROJO; rect(-130, -60, Math.max(20, 260 * nivel), 120, 14); ui.fillStyle = c; ui.shadowColor = c; ui.shadowBlur = 20; ui.fill(); nosh();
  ui.font = '800 54px Poppins'; ui.fillStyle = '#ffffff'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(Math.round(nivel * 100) + '%', 0, 4); ui.restore(); }
function tarjetaIcono(t, t0, x, y, txt, icono) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.6, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(26, 10); rect(-450, -110, 900, 220, 36); ui.fillStyle = 'rgba(32,26,46,0.93)'; ui.fill(); nosh(); ui.save(); ui.translate(-310, 0); icono(); ui.restore();
  ui.font = '800 54px Poppins'; ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -170, 4); ui.restore(); }

// ---------- escenas ----------
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: a las 2, se cierran los ojos', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)); camara(lerp(P1[0], 420, k), lerp(P1[1], 900, k), lerp(P1[2], 1.6, k));
      oficina(t, { ojos: 'cerrados', boca: 'dormido', cabeceo: 0.5 + 0.5 * Math.sin(t * 2.4), hora: 14, platoV: 0 }); zzz(t, 420, 700, 0.9); sinCam();
      pildora(t, 0.3, [['¿SUEÑO', BLANCO, 70], ['DESPUÉS DE COMER?', AMA, 56]], { cy: 380 }); } },
  { desde: 1, nombre: '2 · Comes, vuelves, 2 pm', dibuja(t, a) { const u = prog(t, L(1).ini, L(1).fin), hora = lerp(12.6, 14, u), cierra = u > 0.6; camara(lerp(540, 470, suave(u)), lerp(1000, 940, suave(u)), lerp(1.0, 1.35, suave(u)));
      oficina(t, { ojos: cierra ? 'cerrados' : 'abiertos', boca: cierra ? 'dormido' : 'feliz', cabeceo: cierra ? 0.6 + 0.4 * Math.sin(t * 2.4) : 0, hora, platoV: 0, bostezo: u > 0.35 && u < 0.6 ? Math.sin((u - 0.35) / 0.25 * PI) : 0 }); if (cierra) zzz(t, 430, 720, 0.9); sinCam();
      contador(t, L(1).ini + 2.2, { a: '2:00 PM', etiqueta: 'SE CIERRAN LOS OJOS', color: AMA, cy: 400 }); } },
  { desde: 2, nombre: '3 · ¿Es la comida?', dibuja(t, a) { fondo('#ffe1b0', '#f2b97a'); const k = rebote(prog(t, a.ini, a.ini + 0.5)); plato(540, 1000, 2.6 * k, { tipo: 'pesado' });
      interrogantes2(t, a.ini); pildora(t, L(2).ini + 0.2, [['¿ES', BLANCO, 80], ['LA COMIDA?', AMA, 80]], { cy: 420 }); } },
  { desde: 3, nombre: '4 · Algo raro: aparece sin almorzar', dibuja(t, a) { const sin = t > L(4).ini + 0.3; camara(540, 980, 1.05); oficina(t, { ojos: sin && t > L(4).ini + 1.6 ? 'cerrados' : 'abiertos', boca: sin ? 'o' : 'feliz', cabeceo: t > L(4).ini + 1.6 ? 0.5 + 0.5 * Math.sin(t * 2.4) : 0, hora: 14, platoV: sin ? 1 : 0 }); sinCam();
      if (!sin) pildora(t, L(3).ini + 0.2, [['ALGO', BLANCO, 76], ['RARO', ROJO, 76]], { cy: 400 }); else pildora(t, L(4).ini + 0.4, [['SIN ALMORZAR…', BLANCO, 60], ['IGUAL', ROJO, 60]], { cy: 400 }); } },
  { desde: 5, nombre: '5 · CTA sígueme', dibuja(t, a) { fondo('#ffd59a', '#f2a86a'); deP(540, 980, 1.25, t, { saluda: 1, camisa: '#4a7bd8', boca: t < L(5).fin - 0.2 && Math.sin(t * 15) > 0 ? 'o' : 'feliz' });
      pildora(t, L(5).ini + 0.05, [['SÍGUEME', ROJO, 110]], { cy: 380 }); pildora(t, L(5).ini + 1.9, [['AHORA VIENE', BLANCO, 60], ['LO BUENO', AMA, 60]], { cy: 1290 }); } },
  { desde: 6, nombre: '6 · Reloj interno', dibuja(t, a) { fondo('#2a1240', '#5a2a6a'); estrellas(t, 30, 11); const gira = (t - a.ini) * 2.2; cerebro(540, 880, 1.1, { t, brillo: 0.5 + 0.3 * Math.sin(t * 5) });
      ui.save(); ui.translate(820, 1220); const r = rebote(prog(t, a.ini + 0.4, a.ini + 0.8)); ui.scale(r, r); relojA(0, 0, 130, PI + gira / 12, gira); ui.restore();
      pildora(t, L(6).ini + 0.2, [['RELOJ', BLANCO, 76], ['INTERNO', AMA, 76]], { cy: 380 }); } },
  { desde: 7, nombre: '7 · Gráfica: energía en el día', dibuja(t, a) { fondo('#1c1838', '#3a2a5a'); estrellas(t, 30, 4);
      graficaEnergia(t, { dibujo: suave(prog(t, L(7).ini + 0.3, L(9).ini + 0.8)), marca1: fadeIn(t, L(8).ini + 0.3), marca2: fadeIn(t, L(9).ini + 0.8), banda: fadeIn(t, L(10).ini + 0.1) });
      if (t < L(8).ini) pildora(t, L(7).ini + 0.2, [['NO ES', BLANCO, 66], ['PAREJA', AMA, 66]], { cy: 330 });
      else if (t < L(9).ini) pildora(t, L(8).ini + 0.1, [['DE', BLANCO, 66], ['MADRUGADA', '#9fb8ff', 66]], { cy: 330 });
      else pildora(t, L(9).ini + 0.3, [['Y EN LA', BLANCO, 66], ['TARDE', ROJO, 66]], { cy: 330 }); } },
  { desde: 11, nombre: '8 · Siesta', dibuja(t, a) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7cc6ff'); g.addColorStop(0.62, '#ffe1b0'); g.addColorStop(0.63, '#f2d08a'); g.addColorStop(1, '#e8b468'); ui.fillStyle = g; ui.fillRect(0, 0, W, H);
      ui.fillStyle = '#fff3a0'; ui.shadowColor = '#ffe14a'; ui.shadowBlur = 80; ui.beginPath(); ui.arc(830, 560, 80, 0, 7); ui.fill(); nosh(); hamaca(t, 540, 1040, 1.05);
      pildora(t, L(11).ini + 0.2, [['LA', BLANCO, 90], ['SIESTA', AMA, 90]], { cy: 380 }); } },
  { desde: 12, nombre: '9 · La comida lo empeora · mal sueño', dibuja(t, a) { fondo('#ffe1b0', '#f2b97a'); const malDormir = t > L(14).ini;
      if (!malDormir) { plato(540, 1000, 2.2 * rebote(prog(t, a.ini, a.ini + 0.4)), { tipo: 'pesado' }); if (t > L(13).ini) ['PAN', 'ARROZ', 'PASTA'].forEach((s, i) => etiqueta(t, L(13).ini + 0.4 + i * 0.35, s, 260 + i * 280, 1300, { tam: 50, color: AMA })); }
      else { cama(540, 980, 0.9, { ojos: 'abiertos', boca: 'recta', t }); ui.fillStyle = 'rgba(80,60,120,0.35)'; [-1, 1].forEach(k => { ui.beginPath(); ui.ellipse(540 + k * 32, 1006, 18, 9, 0, 0, 7); ui.fill(); }); reloj(860, 700, 0.6, '03:00'); }
      bateria(t, L(12).ini + 1.4, 540, 1580, malDormir ? lerp(0.45, 0.12, suave(prog(t, L(14).ini + 0.6, L(14).ini + 1.8))) : lerp(0.8, 0.45, suave(prog(t, L(13).ini + 0.8, L(13).ini + 2.2))));
      if (t < L(13).ini) pildora(t, L(12).ini + 0.2, [['NO LO CAUSA…', BLANCO, 58], ['LO EMPEORA', ROJO, 58]], { cy: 380 });
      else if (!malDormir) pildora(t, L(13).ini + 0.1, [['MUCHAS', BLANCO, 70], ['HARINAS', AMA, 70]], { cy: 380 });
      else pildora(t, L(14).ini + 0.1, [['DORMISTE', BLANCO, 70], ['MAL', ROJO, 70]], { cy: 380 }); } },
  { desde: 15, nombre: '10 · Cómo combatirlo', dibuja(t, a) { fondo('#fff0cc', '#ffd08a'); pildora(t, L(15).ini + 0.05, [['CÓMO', BLANCO, 76], ['COMBATIRLO', VERDE, 76]], { cy: 360 });
      tarjetaIcono(t, L(15).ini + 1.2, W / 2, 720, 'Almuerzo liviano', () => plato(0, 0, 0.62, { tipo: 'liviano' }));
      tarjetaIcono(t, L(16).ini + 0.2, W / 2, 990, 'Luz del sol', () => { ui.fillStyle = AMA; ui.shadowColor = AMA; ui.shadowBlur = 30; ui.beginPath(); ui.arc(0, 0, 50, 0, 7); ui.fill(); nosh(); ui.strokeStyle = AMA; ui.lineWidth = 8; ui.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i / 8 * PI * 2 + t; ui.beginPath(); ui.moveTo(Math.cos(an) * 66, Math.sin(an) * 66); ui.lineTo(Math.cos(an) * 86, Math.sin(an) * 86); ui.stroke(); } });
      tarjetaIcono(t, L(17).ini + 0.2, W / 2, 1260, 'Siesta de 20 min', () => { relojA(0, 0, 70, 0, (t * 2) % (PI * 2)); ui.font = '800 34px Poppins'; ui.fillStyle = ROJO; ui.textAlign = 'center'; ui.fillText('20', 0, 120 - 120); }); } },
  { desde: 18, nombre: '11 · Día 1', dibuja(t, a) { fondo('#ffd59a', '#f2a86a'); deP(540, 1020, 1.2, t, { celebra: 1, boca: 'o', camisa: '#4a7bd8' }); contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DENTRO DE TU CUERPO', color: ROJO, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 19, nombre: '12 · Sígueme y mándaselo', dibuja(t, a) { fondo('#ffd59a', '#f2a86a'); deP(330, 1060, 1.0, t, { saluda: 1, camisa: '#4a7bd8' }); globo2D(t, L(19).ini + 1.3, '¡Mira esto! 😴', 760, 860, { tam: 54 }); plato(760, 1150, 0.9, { tipo: 'pesado' });
      pildora(t, L(19).ini + 0.05, [['SÍGUEME', ROJO, 110]], { cy: 370 }); pildora(t, L(19).ini + 1.0, [['MÁNDASELO A QUIEN', BLANCO, 46], ['SE DUERME AL ALMORZAR', AMA, 46]], { cy: 1240 }); } },
  { desde: 20, nombre: '13 · …y vuelve al inicio (loop)', dibuja(t, a) { const k = 1 - suave(prog(t, a.ini, DUR - 0.25)), fase = t - DUR; camara(lerp(P1[0], 540, k), lerp(P1[1], 1000, k), lerp(P1[2], 1.0, k));
      oficina(fase, { ojos: 'cerrados', boca: 'dormido', cabeceo: 0.5 + 0.5 * Math.sin(fase * 2.4), hora: lerp(14, 13.6, k), platoV: 0 }); zzz(fase, 420, 700, 0.9); sinCam(); } },
];
function interrogantes2(t, t0) { [[220, 760, 1], [860, 700, 1.2], [300, 1350, 0.9], [800, 1380, 1]].forEach(([x, y, s], i) => { const k = prog(t, t0 + 0.3 + i * 0.25, t0 + 0.6 + i * 0.25); if (!k) return; ui.save(); ui.translate(x, y + Math.sin(t * 2 + i) * 14); ui.scale(s * rebote(k), s * rebote(k)); ui.font = '800 120px Poppins'; ui.fillStyle = AMA; ui.textAlign = 'center'; ui.shadowColor = 'rgba(0,0,0,0.3)'; ui.shadowBlur = 20; ui.fillText('?', 0, 0); ui.restore(); }); }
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
