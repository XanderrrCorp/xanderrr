// Espacio · Día 1 · En Venus un día dura más que un año (datos NASA)
// Animación 2D plana, todo dibujado en canvas. Loop: el último cuadro es el primero.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
const W = 1080, H = 1920, AMA = '#FFD23F', VERDE = '#8BE36B', ROJO = '#FF6B5B', BLANCO = '#ffffff';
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
const SUBS = ["En *Venus,* un día dura *más que un año.*", "Venus tarda unos *243 días* en girar sobre *sí misma.*", "Pero solo *225* en darle la vuelta *al Sol.*", "O sea: el año *se acaba…* y Venus todavía no completa *ni un giro.*", "Y hay algo más raro: *gira al revés.*", "Allá, el Sol sale *por el oeste.*", "*Día 1* contándote curiosidades que *no te enseñaron* en el colegio.", "*Sígueme,* que falta *lo más loco.*", "Venus es el planeta *más caliente* del sistema solar.", "Unos *464 grados* en la superficie.", "Más que *Mercurio…* aunque Mercurio está *más cerca del Sol.*", "¿Por qué? Por sus *nubes.*", "Su atmósfera espesa de *dióxido de carbono* atrapa *el calor.*", "Y allá abajo, la presión es unas *90 veces* la de la Tierra.", "*Comenta* qué planeta quieres para mañana y *sígueme.*", "Y si te preguntan cuál es el planeta *más raro,* dile:"];
const HABLADO = { '243': 22, '225': 18, '464': 26, '90': 6, '1': 3 };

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
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 10; rect(-w / 2, -h / 2, w, h, 26); ui.fillStyle = 'rgba(14,16,36,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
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
  ui.shadowColor = 'rgba(30,10,40,0.5)'; ui.shadowBlur = 36; ui.shadowOffsetY = 12; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(14,16,36,0.92)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(val, 0, -22);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.letterSpacing = '0px';
  ui.restore();
}
function lista(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 360 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(14,16,36,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = VERDE; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.strokeStyle = '#20301a'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 44, 0); ui.lineTo(-w / 2 + 55, 12); ui.lineTo(-w / 2 + 73, -10); ui.stroke();
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}
function confeti(t, t0) {
  if (t < t0) return; const r = azar(13), col = [AMA, VERDE, ROJO, '#59d2ff', '#ff8ad8', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x0 = r() * W, v = 380 + r() * 420, y = -60 + ((t - t0) * v + r() * 300), a = (t - t0) * (3 + r() * 5) + r() * 6; if (y > H + 40) continue;
    ui.save(); ui.translate(x0 + Math.sin(a) * 30, y); ui.rotate(a); ui.scale(1, Math.cos(a * 1.3)); ui.fillStyle = col[i % 6]; ui.fillRect(-11, -6, 22, 12); ui.restore(); }
}
// ---------- paleta espacial y piezas planas ----------
const NAR = '#FF8A1F', AZU = AMA, CIAN = '#3FE0FF', GRIS = '#cfd6e6';
const ease = k => 1 - Math.pow(1 - k, 3);
const sh = (blur = 24, y = 8, c = 'rgba(0,0,0,0.35)') => { ui.shadowColor = c; ui.shadowBlur = blur; ui.shadowOffsetY = y; };
const nosh = () => { ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0; };
function fondo(c1, c2) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3); }
// cielo negro con estrellas (en coordenadas de mundo, más grande que la pantalla para que la cámara pueda moverse)
function espacio(t, sem = 3, n = 150) {
  fondo('#03040b', '#0b0e22'); const r = azar(sem);
  for (let i = 0; i < n; i++) { const x = r() * W * 1.8 - W * 0.4, y = r() * H * 1.6 - H * 0.3, s = 1 + r() * 2.8, f = r() * 6;
    ui.fillStyle = `rgba(255,255,255,${0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.7 + f))})`; ui.beginPath(); ui.arc(x, y, s, 0, 7); ui.fill(); }
  const g = ui.createRadialGradient(260, 420, 0, 260, 420, 700); g.addColorStop(0, 'rgba(255,140,40,0.07)'); g.addColorStop(1, 'rgba(255,140,40,0)'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
}
// planeta plano con bandas; giro (0..1 por vuelta) hace correr las manchas: + hacia la derecha, − hacia la izquierda
function planeta(x, y, R, giro, { cols, mancha = 'rgba(255,255,255,0.18)', glow = null, sombra = 0.55, crater = false, anillo = false } = {}) {
  ui.save(); ui.translate(x, y);
  if (anillo) { ui.strokeStyle = '#e8d6a8'; ui.lineWidth = R * 0.16; ui.beginPath(); ui.ellipse(0, 0, R * 1.75, R * 0.45, -0.25, PI, 2 * PI); ui.stroke(); }
  if (glow) { ui.shadowColor = glow; ui.shadowBlur = R * 0.45; }
  ui.fillStyle = cols[0]; ui.beginPath(); ui.arc(0, 0, R, 0, 7); ui.fill(); nosh();
  ui.save(); ui.beginPath(); ui.arc(0, 0, R, 0, 7); ui.clip();
  const nb = 8; for (let i = 0; i < nb; i++) { const yb = -R + i * 2 * R / nb; ui.fillStyle = cols[i % cols.length]; ui.beginPath(); ui.moveTo(-R * 1.2, yb);
    for (let xx = -R * 1.2; xx <= R * 1.2 + 1; xx += R * 0.08) ui.lineTo(xx, yb + Math.sin(xx / R * 3 + giro * 2 * PI * 2 + i * 1.7) * R * 0.05);
    ui.lineTo(R * 1.2, yb + R * 0.4); ui.lineTo(-R * 1.2, yb + R * 0.4); ui.closePath(); ui.fill(); }
  const r = azar(31); for (let j = 0; j < 7; j++) { const fx = ((j / 7 + giro + r() * 0.1) % 1 + 1) % 1, px = -R * 1.3 + fx * R * 2.6, py = (r() - 0.5) * R * 1.5;
    ui.fillStyle = crater ? 'rgba(80,80,90,0.35)' : mancha; ui.beginPath(); ui.ellipse(px, py, R * (crater ? 0.12 : 0.26), R * (crater ? 0.1 : 0.08), 0, 0, 7); ui.fill(); }
  const g = ui.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.15, -R * 0.1, -R * 0.1, R * 1.3); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${sombra})`);
  ui.fillStyle = g; ui.fillRect(-R, -R, 2 * R, 2 * R); ui.restore();
  if (anillo) { ui.strokeStyle = '#e8d6a8'; ui.lineWidth = R * 0.16; ui.beginPath(); ui.ellipse(0, 0, R * 1.75, R * 0.45, -0.25, 0, PI); ui.stroke(); }
  ui.restore();
}
const VENUS = ['#f2a23a', '#ffd36b', '#e8862a', '#f7c24a', '#d9731f', '#ffcf5a'];
const venus = (x, y, R, giro, o = {}) => planeta(x, y, R, giro, { cols: VENUS, glow: 'rgba(255,150,40,0.7)', ...o });
const tierra = (x, y, R, giro) => planeta(x, y, R, giro, { cols: ['#2fb8e8', CIAN, '#28a9d8', '#5fe8ff'], mancha: 'rgba(40,200,140,0.75)', glow: 'rgba(63,224,255,0.6)' });
const mercurio = (x, y, R, giro) => planeta(x, y, R, giro, { cols: ['#9a9aa4', '#b4b4bc', '#8a8a94'], crater: true, glow: 'rgba(200,200,220,0.3)' });
const marte = (x, y, R, giro) => planeta(x, y, R, giro, { cols: ['#d8582e', '#e86a3a', '#c24a26'], mancha: 'rgba(90,30,20,0.35)', glow: 'rgba(230,90,50,0.4)' });
const jupiter = (x, y, R, giro) => planeta(x, y, R, giro, { cols: ['#e8cfa8', '#c89a6a', '#f2e0c2', '#b8805a'], mancha: 'rgba(200,90,60,0.5)' });
const saturno = (x, y, R, giro) => planeta(x, y, R, giro, { cols: ['#f0dca8', '#e0c48a', '#f6e8c0'], anillo: true });
function sol(x, y, R, t, { brillo = 1 } = {}) {
  ui.save(); ui.translate(x, y); const g = ui.createRadialGradient(0, 0, R * 0.6, 0, 0, R * 2.6); g.addColorStop(0, `rgba(255,220,90,${0.55 * brillo})`); g.addColorStop(1, 'rgba(255,160,40,0)'); ui.fillStyle = g; ui.beginPath(); ui.arc(0, 0, R * 2.6, 0, 7); ui.fill();
  ui.fillStyle = '#fff3b0'; ui.shadowColor = '#ffd23f'; ui.shadowBlur = R * 0.6; ui.beginPath(); ui.arc(0, 0, R, 0, 7); ui.fill(); nosh();
  ui.strokeStyle = 'rgba(255,214,90,0.8)'; ui.lineWidth = R * 0.08; ui.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + t * 0.3, l = R * (1.25 + 0.1 * Math.sin(t * 4 + i)); ui.beginPath(); ui.moveTo(Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12); ui.lineTo(Math.cos(a) * l * 1.15, Math.sin(a) * l * 1.15); ui.stroke(); }
  ui.restore();
}
// astronauta sin cara (visor oscuro); origen = centro del cuerpo
function astronauta(x, y, s, t, { saluda = 0, celebra = 0, senala = 0, flota = 0, aplasta = 0 } = {}) {
  const by = flota ? Math.sin(t * 1.4) * 18 : celebra ? -Math.abs(Math.sin(t * 7)) * 30 : 0, rot = flota ? Math.sin(t * 0.9) * 0.12 : 0;
  ui.save(); ui.translate(x, y + by); ui.rotate(rot); ui.scale(s * (1 + aplasta * 0.18), s * (1 - aplasta * 0.22)); ui.lineCap = 'round';
  sh(20, 6); rect(-125, -80, 250, 250, 40); ui.fillStyle = '#b9c2d2'; ui.fill(); nosh();                 // mochila
  ui.strokeStyle = '#e9edf4'; ui.lineWidth = 62; const pierna = flota ? 0.25 : 0; [-1, 1].forEach(k => { ui.beginPath(); ui.moveTo(k * 42, 170); ui.lineTo(k * (50 + pierna * 60), 390 - pierna * 40); ui.stroke(); });
  ui.fillStyle = '#7a8296'; [-1, 1].forEach(k => { ui.beginPath(); ui.ellipse(k * (56 + pierna * 60), 412 - pierna * 40, 46, 24, 0, 0, 7); ui.fill(); });
  ui.strokeStyle = '#e9edf4'; ui.lineWidth = 52;
  const brazo = (k, ang) => { ui.save(); ui.translate(k * 100, -20); ui.rotate(ang); ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(0, 180); ui.stroke(); ui.fillStyle = '#7a8296'; ui.beginPath(); ui.arc(0, 200, 30, 0, 7); ui.fill(); ui.restore(); };
  const a1 = celebra ? 2.7 + Math.sin(t * 9) * 0.15 : senala ? 1.75 : flota ? 0.6 + Math.sin(t * 1.3) * 0.1 : aplasta ? 0.9 : 0.15;
  const a2 = celebra ? -2.7 - Math.sin(t * 9 + 1) * 0.15 : saluda ? -2.5 - Math.sin(t * 11) * 0.3 : flota ? -0.6 - Math.sin(t * 1.5) * 0.1 : aplasta ? -0.9 : -0.15;
  brazo(-1, a1); brazo(1, a2);
  sh(22, 8); rect(-112, -70, 224, 270, 80); ui.fillStyle = '#f4f6fa'; ui.fill(); nosh();
  rect(-60, -10, 120, 80, 14); ui.fillStyle = '#cfd6e2'; ui.fill(); ui.fillStyle = NAR; ui.fillRect(-44, 8, 30, 14); ui.fillStyle = CIAN; ui.fillRect(4, 8, 40, 14); ui.fillStyle = ROJO; ui.beginPath(); ui.arc(-28, 50, 9, 0, 7); ui.fill();
  ui.fillStyle = '#f4f6fa'; sh(18, 6); ui.beginPath(); ui.arc(0, -165, 112, 0, 7); ui.fill(); nosh();                    // casco
  ui.fillStyle = '#121a36'; ui.beginPath(); ui.ellipse(0, -160, 84, 66, 0, 0, 7); ui.fill();                         // visor
  ui.strokeStyle = 'rgba(255,170,60,0.75)'; ui.lineWidth = 10; ui.beginPath(); ui.ellipse(0, -160, 60, 44, 0, PI * 1.15, PI * 1.55); ui.stroke();
  ui.fillStyle = 'rgba(255,255,255,0.7)'; ui.beginPath(); ui.ellipse(38, -186, 12, 8, -0.5, 0, 7); ui.fill();
  ui.restore();
}
function flecha(x0, y0, x1, y1, col, ancho = 12) { const a = Math.atan2(y1 - y0, x1 - x0); ui.strokeStyle = col; ui.fillStyle = col; ui.lineWidth = ancho; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(x0, y0); ui.lineTo(x1 - Math.cos(a) * ancho * 1.5, y1 - Math.sin(a) * ancho * 1.5); ui.stroke();
  ui.beginPath(); ui.moveTo(x1, y1); ui.lineTo(x1 - Math.cos(a - 0.5) * ancho * 3.4, y1 - Math.sin(a - 0.5) * ancho * 3.4); ui.lineTo(x1 - Math.cos(a + 0.5) * ancho * 3.4, y1 - Math.sin(a + 0.5) * ancho * 3.4); ui.closePath(); ui.fill(); }
// flecha curva de giro alrededor de (x, y): dir +1 = horario, −1 = antihorario
function giroFlecha(x, y, R, dir, col, t) { const a0 = PI * 0.25, a1 = PI * 0.75, desp = ((t * 0.8) % 1) * 0.15 * dir; ui.save(); ui.translate(x, y); ui.strokeStyle = col; ui.fillStyle = col; ui.lineWidth = 14; ui.lineCap = 'round';
  const ini = dir > 0 ? a0 : a1, fin = dir > 0 ? a1 : a0; ui.beginPath(); ui.arc(0, 0, R, Math.min(ini, fin) + desp, Math.max(ini, fin) + desp); ui.stroke();
  const af = fin + desp, px = Math.cos(af) * R, py = Math.sin(af) * R, tg = af + dir * PI / 2; ui.beginPath(); ui.moveTo(px + Math.cos(tg) * 36, py + Math.sin(tg) * 36); ui.lineTo(px + Math.cos(tg + 2.4) * 30, py + Math.sin(tg + 2.4) * 30); ui.lineTo(px + Math.cos(tg - 2.4) * 30, py + Math.sin(tg - 2.4) * 30); ui.closePath(); ui.fill(); ui.restore(); }
// suelo de Venus con cielo naranja brumoso
function superficie(t, { hor = 1150, calor = 0 } = {}) {
  const g = ui.createLinearGradient(0, -200, 0, hor); g.addColorStop(0, '#2a1206'); g.addColorStop(0.55, '#8a3f12'); g.addColorStop(1, '#e8963a'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, hor + H);
  ui.fillStyle = 'rgba(255,200,110,0.12)'; for (let i = 0; i < 5; i++) { ui.beginPath(); ui.ellipse(((i * 300 + t * 20) % 1600) - 260, 300 + i * 150, 420, 50, 0, 0, 7); ui.fill(); }
  ui.fillStyle = '#7a3a16'; ui.beginPath(); ui.moveTo(-W, hor); [[-100, hor - 70], [160, hor - 20], [380, hor - 110], [600, hor - 30], [820, hor - 90], [1100, hor - 10], [1400, hor - 60]].forEach(([a, b]) => ui.lineTo(a, b)); ui.lineTo(W * 2, hor); ui.lineTo(W * 2, H * 2); ui.lineTo(-W, H * 2); ui.fill();
  const g2 = ui.createLinearGradient(0, hor, 0, H); g2.addColorStop(0, '#5a2a10'); g2.addColorStop(1, '#2a1408'); ui.fillStyle = g2; ui.fillRect(-W, hor, W * 3, H * 2);
  ui.strokeStyle = 'rgba(255,150,60,0.18)'; ui.lineWidth = 6; const r = azar(17); for (let i = 0; i < 14; i++) { const x = r() * W * 1.4 - 150, y = hor + 60 + r() * 700; ui.beginPath(); ui.moveTo(x, y); ui.lineTo(x + 60 + r() * 90, y + 10); ui.stroke(); }
  if (calor) { ui.save(); ui.globalAlpha = calor; ui.strokeStyle = 'rgba(255,120,40,0.55)'; ui.lineWidth = 7; for (let i = 0; i < 8; i++) { const x = 80 + i * 130, u = (t * 0.7 + i * 0.13) % 1; ui.beginPath(); for (let k = 0; k <= 10; k++) { const yy = hor - u * 500 - k * 26; ui.lineTo(x + Math.sin(k * 0.9 + t * 5) * 14, yy); } ui.stroke(); } ui.restore(); }
}
function termometro(x, y, s, v) { ui.save(); ui.translate(x, y); ui.scale(s, s); const alto = 820;
  sh(30, 10); rect(-70, -alto, 140, alto + 40, 70); ui.fillStyle = '#f4f6fa'; ui.fill(); ui.beginPath(); ui.arc(0, 90, 120, 0, 7); ui.fill(); nosh();
  rect(-40, -alto + 30, 80, alto, 40); ui.fillStyle = '#20243a'; ui.fill(); ui.beginPath(); ui.arc(0, 90, 92, 0, 7); ui.fill();
  const c = v > 0.7 ? ROJO : v > 0.35 ? NAR : AZU, hv = (alto - 70) * v; ui.fillStyle = c; ui.shadowColor = c; ui.shadowBlur = 30; rect(-26, 40 - hv, 52, hv + 30, 26); ui.fill(); ui.beginPath(); ui.arc(0, 90, 76, 0, 7); ui.fill(); nosh();
  ui.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i <= 10; i++) ui.fillRect(46, 40 - (alto - 70) * i / 10 - 3, i % 5 ? 22 : 38, 6);
  ui.restore(); }
function calendario(t, x, y, s, titulo, col, numero, { check = 0, barra = -1 } = {}) { ui.save(); ui.translate(x, y); ui.scale(s, s);
  sh(30, 12); rect(-200, -230, 400, 460, 34); ui.fillStyle = '#f4f6fa'; ui.fill(); nosh(); ui.save(); rect(-200, -230, 400, 130, 34); ui.clip(); ui.fillStyle = col; ui.fillRect(-200, -230, 400, 130); ui.restore();
  ui.fillStyle = '#20243a'; [-110, 110].forEach(k => { rect(k - 14, -262, 28, 70, 14); ui.fill(); });
  ui.font = '800 58px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = '#141428'; ui.fillText(titulo, 0, -162);
  ui.font = '800 170px Poppins'; ui.fillStyle = '#20243a'; ui.fillText(numero, 0, 30);
  if (barra >= 0) { rect(-150, 150, 300, 38, 19); ui.fillStyle = '#dde2ec'; ui.fill(); rect(-150, 150, Math.max(38, 300 * barra), 38, 19); ui.fillStyle = col; ui.fill(); }
  if (check) { ui.globalAlpha = check; ui.fillStyle = VERDE; ui.beginPath(); ui.arc(150, -200, 62 * rebote(check), 0, 7); ui.fill(); ui.strokeStyle = '#1e3a14'; ui.lineWidth = 14; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(122, -200); ui.lineTo(143, -178); ui.lineTo(180, -222); ui.stroke(); }
  ui.restore(); }
function nubes(t, y0, alto, { a = 1 } = {}) { ui.save(); ui.globalAlpha = a; const r = azar(44); const cols = ['#e8b860', '#f2cc78', '#d89a48', '#f7d98a'];
  for (let i = 0; i < 46; i++) { const x = ((r() * 1600 + t * (12 + r() * 20)) % 1600) - 260, y = y0 + r() * alto, rx = 120 + r() * 140; ui.fillStyle = cols[i % 4]; ui.beginPath(); ui.ellipse(x, y, rx, rx * 0.45, 0, 0, 7); ui.fill(); } ui.restore(); }
function manometro(x, y, R, v, t) { ui.save(); ui.translate(x, y); sh(30, 10); ui.fillStyle = '#f4f6fa'; ui.beginPath(); ui.arc(0, 0, R, 0, 7); ui.fill(); nosh(); ui.fillStyle = '#141428'; ui.beginPath(); ui.arc(0, 0, R * 0.88, 0, 7); ui.fill();
  const a0 = PI * 0.75, a1 = PI * 2.25; ui.lineWidth = R * 0.1; ui.strokeStyle = 'rgba(255,255,255,0.15)'; ui.beginPath(); ui.arc(0, 0, R * 0.72, a0, a1); ui.stroke(); ui.strokeStyle = ROJO; ui.beginPath(); ui.arc(0, 0, R * 0.72, a0 + (a1 - a0) * 0.8, a1); ui.stroke();
  ui.font = `800 ${R * 0.16}px Poppins`; ui.fillStyle = 'rgba(255,255,255,0.8)'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; [0, 25, 50, 75, 100].forEach(n => { const a = a0 + (a1 - a0) * n / 100; ui.fillText(n, Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5); });
  const a = a0 + (a1 - a0) * v / 100 + Math.sin(t * 25) * 0.015 * (v > 1); ui.strokeStyle = AZU; ui.lineWidth = R * 0.06; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(0, 0); ui.lineTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78); ui.stroke(); ui.fillStyle = AZU; ui.beginPath(); ui.arc(0, 0, R * 0.09, 0, 7); ui.fill();
  ui.font = `800 ${R * 0.13}px Poppins`; ui.fillStyle = CIAN; ui.fillText('× TIERRA', 0, R * 0.55); ui.restore(); }
function etiqueta(t, t0, txt, x, y, { color = AMA, tam = 46, fondoC = 'rgba(14,16,36,0.92)' } = {}) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.25), e = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(txt).width + 50, h = tam * 1.5;
  ui.save(); ui.translate(x, y); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); sh(16, 6); rect(-w / 2, -h / 2, w, h, 18); ui.fillStyle = fondoC; ui.fill(); nosh(); ui.lineWidth = 4; ui.strokeStyle = color; ui.stroke();
  ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 3); ui.restore();
}
function globo2D(t, t0, texto, x, y, { tam = 54, color = '#141428' } = {}) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k)); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6;
  ui.save(); ui.translate(x, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); sh(24, 8); ui.fillStyle = '#ffffff'; rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill();
  ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill(); nosh(); ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
const P0 = [540, 960, 1.0], P1 = [560, 900, 1.14];          // toma del primer y último cuadro
// escena del gancho (se repite al final para el loop): Venus enorme, astronauta flotando
function gancho(t) { espacio(t, 3); venus(520, 850, 300, t * 0.004); astronauta(850, 1050, 0.4, t, { flota: 1 }); }

// ---------- escenas ----------
const fadeIn = (t, t0, d = 0.35) => clamp((t - t0) / d);
const ESCENAS = [
  { desde: 0, nombre: '1 · Hook: un día dura más que un año', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)); camara(lerp(P0[0], P1[0], k), lerp(P0[1], P1[1], k), lerp(P0[2], P1[2], k)); gancho(t); sinCam();
      pildora(t, 0.35, [['1 DÍA', AZU, 92], ['>', BLANCO, 92], ['1 AÑO', CIAN, 92]], { cy: 380 }); } },
  { desde: 1, nombre: '2 · Giro lentísimo: 243 días', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(540, 520, u), lerp(1000, 960, u), lerp(0.95, 1.05, u)); espacio(t, 7);
      const g = lerp(0, 0.06, u); venus(540, 980, 330, g);
      ui.strokeStyle = 'rgba(255,255,255,0.15)'; ui.lineWidth = 18; ui.beginPath(); ui.arc(540, 980, 400, 0, 7); ui.stroke();
      const f = suave(prog(t, L(1).ini + 0.8, L(1).fin)); ui.strokeStyle = AZU; ui.shadowColor = AZU; ui.shadowBlur = 20; ui.lineCap = 'round'; ui.beginPath(); ui.arc(540, 980, 400, -PI / 2, -PI / 2 + 2 * PI * 0.999 * f); ui.stroke(); nosh();
      ui.fillStyle = AZU; ui.beginPath(); ui.arc(540 + Math.cos(-PI / 2 + 2 * PI * f) * 400, 980 + Math.sin(-PI / 2 + 2 * PI * f) * 400, 22, 0, 7); ui.fill(); sinCam();
      contador(t, L(1).ini + 0.6, { de: 0, a: 243, dur: L(1).fin - L(1).ini - 0.9, etiqueta: 'DÍAS PARA 1 GIRO', color: AZU, cy: 360 }); } },
  { desde: 2, nombre: '3 · Órbita completa: 225 días', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, lerp(980, 940, u), lerp(1.08, 0.98, u)); espacio(t, 9);
      const f = suave(prog(t, L(2).ini + 0.3, L(2).fin)), cx = 540, cy = 960, R = 370; ui.setLineDash([16, 18]); ui.strokeStyle = 'rgba(255,255,255,0.3)'; ui.lineWidth = 5; ui.beginPath(); ui.arc(cx, cy, R, 0, 7); ui.stroke(); ui.setLineDash([]);
      ui.strokeStyle = NAR; ui.lineWidth = 12; ui.shadowColor = NAR; ui.shadowBlur = 18; ui.lineCap = 'round'; ui.beginPath(); ui.arc(cx, cy, R, PI / 2, PI / 2 - 2 * PI * 0.999 * f, true); ui.stroke(); nosh();
      sol(cx, cy, 100, t); const an = PI / 2 - 2 * PI * f; venus(cx + Math.cos(an) * R, cy + Math.sin(an) * R, 70, f * 0.05); sinCam();
      contador(t, L(2).ini + 0.3, { de: 0, a: 225, dur: L(2).fin - L(2).ini - 0.4, etiqueta: 'DÍAS PARA 1 VUELTA AL SOL', color: NAR, cy: 360 }); } },
  { desde: 3, nombre: '4 · El calendario: el año acaba, el giro no', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(540, 560, u), lerp(980, 960, u), lerp(1.0, 1.06, u)); espacio(t, 12, 90);
      const f = suave(prog(t, L(3).ini + 0.2, L(3).ini + 2.0)), dia = Math.round(lerp(1, 225, f));
      calendario(t, 290, 860, 1.05, 'AÑO', NAR, dia, { check: prog(t, L(3).ini + 2.0, L(3).ini + 2.4) });
      calendario(t, 790, 860, 1.05, 'DÍA', AZU, '1', { barra: lerp(0, 0.93, f) });
      if (t > L(3).ini + 2.6) etiqueta(t, L(3).ini + 2.6, 'SIN TERMINAR', 790, 1150, { color: AZU, tam: 44 });
      astronauta(540, 1250, 0.34, t, { senala: 1 }); sinCam();
      pildora(t, L(3).ini + 0.1, [['EL DÍA', AZU, 74], ['NO AVANZA', BLANCO, 74]], { cy: 380 }); } },
  { desde: 4, nombre: '5 · Gira al revés (Tierra vs Venus)', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, 980, lerp(0.96, 1.06, u)); espacio(t, 15);
      tierra(290, 940, 190, t * 0.25); venus(790, 940, 190, -t * 0.25);
      giroFlecha(290, 940, 250, -1, CIAN, t); giroFlecha(790, 940, 250, 1, AZU, t);
      etiqueta(t, a.ini + 0.2, 'TIERRA', 290, 650, { color: CIAN, tam: 48 }); etiqueta(t, a.ini + 0.4, 'VENUS', 790, 650, { color: AZU, tam: 48 }); sinCam();
      pildora(t, L(4).ini + 0.6, [['GIRA', BLANCO, 84], ['AL REVÉS', ROJO, 84]], { cy: 380 }); } },
  { desde: 5, nombre: '6 · Amanecer al revés: el Sol sale por el oeste', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(560, 500, u), 960, 1.02); superficie(t);
      const sy = lerp(1180, 900, suave(prog(t, a.ini, a.fin))); ui.save(); ui.beginPath(); ui.rect(-W, -H, W * 3, 1150 + H - 60); ui.clip(); sol(190, sy, 95, t, { brillo: 0.8 }); ui.restore();
      astronauta(760, 945, 0.5, t, { senala: 1 });
      if (t > a.ini + 0.5) { flecha(520, 720, 300, 820, AZU, 14); etiqueta(t, a.ini + 0.5, '← OESTE', 220, 640, { color: AZU, tam: 54 }); etiqueta(t, a.ini + 0.8, 'ESTE →', 900, 640, { color: 'rgba(255,255,255,0.6)', tam: 40 }); } sinCam();
      pildora(t, L(5).ini + 0.1, [['EL SOL SALE', BLANCO, 62], ['POR EL OESTE', AZU, 62]], { cy: 380 }); } },
  { desde: 6, nombre: '7 · Día 1', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, lerp(1000, 980, u), lerp(1.0, 1.06, u)); espacio(t, 21); marte(170, 1250, 70, t * 0.1); saturno(900, 760, 80, t * 0.05); tierra(180, 700, 60, t * 0.2);
      astronauta(540, 1010, 0.72, t, { celebra: 1 }); sinCam();
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'CURIOSIDADES DEL ESPACIO', color: AZU, cy: 400 }); confeti(t, a.ini + 0.15); } },
  { desde: 7, nombre: '8 · CTA sígueme', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(520, 560, u), 980, 1.04); espacio(t, 25); venus(800, 1000, 190, t * 0.01);
      astronauta(330, 1020, 0.66, t, { saluda: 1 }); sinCam();
      pildora(t, L(7).ini + 0.05, [['SÍGUEME', ROJO, 110]], { cy: 380 }); pildora(t, L(7).ini + 0.9, [['FALTA', BLANCO, 58], ['LO MÁS LOCO', AZU, 58]], { cy: 560 }); } },
  { desde: 8, nombre: '9 · Termómetro hasta 464 °C', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(520, 560, u), lerp(1000, 940, u), lerp(1.0, 1.1, u)); superficie(t, { hor: 1250, calor: 1 });
      const v = suave(prog(t, L(9).ini, L(9).ini + 2.4)) * (464 / 500); termometro(540, 1180, 0.9, Math.max(0.06, v) + Math.sin(t * 9) * 0.004 * (v > 0.9)); sinCam();
      if (t < L(9).ini) pildora(t, L(8).ini + 0.3, [['EL MÁS', BLANCO, 76], ['CALIENTE', ROJO, 76]], { cy: 380 });
      else contador(t, L(9).ini, { de: 0, a: 464, dur: 2.3, sufijo: ' °C', etiqueta: 'EN LA SUPERFICIE', color: ROJO, cy: 370 }); } },
  { desde: 10, nombre: '10 · Mercurio más cerca, pero más frío', dibuja(t, a) { const u = suave(prog(t, a.ini, a.fin)); camara(lerp(420, 600, u), 960, lerp(1.05, 0.98, u)); espacio(t, 28);
      sol(-60, 960, 260, t); ui.setLineDash([12, 16]); ui.strokeStyle = 'rgba(255,255,255,0.25)'; ui.lineWidth = 4; [380, 780].forEach(r => { ui.beginPath(); ui.arc(-60, 960, r + 60, -0.6, 0.6); ui.stroke(); }); ui.setLineDash([]);
      mercurio(380, 960, 50, t * 0.05); venus(780, 960, 95, t * 0.01);
      etiqueta(t, a.ini + 0.3, 'MERCURIO', 380, 830, { color: GRIS, tam: 40 }); etiqueta(t, a.ini + 0.3, 'VENUS', 780, 790, { color: AZU, tam: 40 });
      etiqueta(t, L(10).ini + 0.8, 'MÁX. 430 °C', 380, 1090, { color: GRIS, tam: 44 }); etiqueta(t, L(10).ini + 1.3, '464 °C', 780, 1130, { color: ROJO, tam: 54 });
      if (t > L(10).ini + 1.8) { flecha(600, 1230, 300, 1230, CIAN, 10); etiqueta(t, L(10).ini + 1.8, 'MÁS CERCA DEL SOL', 450, 1300, { color: CIAN, tam: 38 }); } sinCam();
      pildora(t, L(10).ini + 0.1, [['MÁS QUE', BLANCO, 70], ['MERCURIO', GRIS, 70]], { cy: 380 }); } },
  { desde: 11, nombre: '11 · Nubes espesas que atrapan el calor', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(540, lerp(1000, 960, u), lerp(1.06, 0.98, u)); superficie(t, { hor: 1250 });
      nubes(t, 560, 280, { a: suave(prog(t, a.ini, a.ini + 0.8)) });
      // rayos del Sol entran, el calor rebota entre el suelo y las nubes
      for (let i = 0; i < 4; i++) { const x = 170 + i * 250, ph = ((t - a.ini) * 0.55 + i * 0.27) % 1;
        if (t > L(11).ini + 0.6) { ui.save(); ui.globalAlpha = 0.9; flecha(x, 420, x + 40, 420 + ph * 300 + 40, AZU, 10); ui.restore(); }
        if (t > L(12).ini) { const ph2 = ((t - L(12).ini) * 0.7 + i * 0.3) % 1, yA = 1220, yB = 880, y = ph2 < 0.5 ? lerp(yA, yB, ph2 * 2) : lerp(yB, yA, (ph2 - 0.5) * 2), x2 = x + 60 + ph2 * 60;
          ui.fillStyle = ROJO; ui.shadowColor = ROJO; ui.shadowBlur = 24; ui.beginPath(); ui.arc(x2, y, 24, 0, 7); ui.fill(); nosh(); } }
      if (t > L(12).ini + 0.4) ['CO2', 'CO2', 'CO2'].forEach((s, i) => etiqueta(t, L(12).ini + 0.4 + i * 0.3, s, 240 + i * 300, 700 + (i % 2) * 60, { color: '#141428', tam: 44, fondoC: 'rgba(255,240,200,0.95)' }));
      sinCam();
      if (t < L(12).ini) pildora(t, L(11).ini + 0.05, [['¿POR QUÉ?', BLANCO, 76], ['NUBES', AZU, 76]], { cy: 380 });
      else pildora(t, L(12).ini + 0.1, [['ATRAPAN', BLANCO, 70], ['EL CALOR', ROJO, 70]], { cy: 380 }); } },
  { desde: 13, nombre: '12 · Presión 90 veces la de la Tierra', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(560, 520, u), 980, lerp(1.0, 1.08, u)); superficie(t, { hor: 1250 });
      const v = suave(prog(t, L(13).ini + 0.6, L(13).ini + 2.6)) * 90; manometro(540, 760, 230, v, t);
      for (let i = 0; i < 5; i++) { const x = 220 + i * 160, ph = ((t - a.ini) * 1.2 + i * 0.2) % 1; ui.save(); ui.globalAlpha = 0.85; flecha(x, 1010 + ph * 40, x, 1070 + ph * 40, 'rgba(255,220,160,0.9)', 10); ui.restore(); }
      astronauta(540, 1145, 0.38, t, { aplasta: clamp(v / 90) }); sinCam();
      pildora(t, L(13).ini + 0.2, [['PRESIÓN', BLANCO, 70], ['90 VECES', AZU, 70]], { cy: 380 }); } },
  { desde: 14, nombre: '13 · CTA comenta y sígueme', dibuja(t, a) { const u = prog(t, a.ini, a.fin); camara(lerp(520, 560, u), 960, lerp(1.0, 1.05, u)); espacio(t, 33);
      const fil = [[mercurio, 130, 34], [venus, 290, 52], [tierra, 450, 54], [marte, 610, 44], [jupiter, 790, 86], [saturno, 960, 62]];
      fil.forEach(([f, x, R], i) => { const k = rebote(prog(t, a.ini + 0.1 + i * 0.12, a.ini + 0.4 + i * 0.12)); if (k > 0) f(x, 900 + Math.sin(t * 2 + i) * 10, R * k, t * 0.1); });
      globo2D(t, L(14).ini + 0.6, '¿MARTE? ¿JÚPITER?', 540, 700, { tam: 50 });
      astronauta(540, 1150, 0.4, t, { saluda: 1 }); sinCam();
      pildora(t, L(14).ini + 0.05, [['COMENTA', AZU, 96]], { cy: 380, hasta: L(14).ini + 1.5 }); pildora(t, L(14).ini + 1.5, [['SÍGUEME', ROJO, 110]], { cy: 380 }); } },
  { desde: 15, nombre: '14 · …y vuelve al inicio (loop)', dibuja(t, a) { const k = 1 - suave(prog(t, a.ini, DUR - 0.25)), fase = t - DUR; camara(lerp(P0[0], 540, k), lerp(P0[1], 960, k), lerp(P0[2], 0.82, k)); gancho(fase); sinCam(); } },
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
