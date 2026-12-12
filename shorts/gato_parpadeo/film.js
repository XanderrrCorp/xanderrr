// Mascotas pintadas · "Si tu gato te mira y cierra los ojos despacio, no tiene sueño: te está sonriendo."
// Usa el motor de motor.js (window.M). Aquí va lo propio del video: escenarios, escenas y subtítulos.
// window.cuadro(t) es función pura del tiempo. Loop: empieza y termina con el gato sentado junto a la ventana con lluvia.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';
const NAR = M.PELAJES.naranja;
const LEON = { base: '#d49a4c', oscuro: '#a8702e', claro: '#ecc27e', crema: '#f6e2b8', raya: '#8a5a24', borde: '#8a5a24', ojo: ['#f6d77a', '#d79a36', '#8a5a12'], nariz: '#9a5a4a', oreja: '#c8906a', rayas: 'ninguna' };
const SUBS = [
  'Si tu gato te mira y *cierra los ojos* despacio, no tiene sueño: te está *sonriendo.*',
  'Se llama *parpadeo lento,* y lo llaman la *sonrisa* de los gatos.',
  'Es que, entre felinos, una *mirada fija* es un *desafío.*',
  'Y cerrar los ojos frente a otro es *bajar la guardia:* "no te voy a *atacar".*',
  'En *2020,* la Universidad de *Sussex* lo puso a prueba.',
  'Cuando sus dueños les parpadeaban despacio, los gatos les *devolvían* el parpadeo.',
  'Y si un *desconocido* parpadeaba primero, se acercaban más a su *mano.*',
  'Tú también puedes: *entrecierra* los ojos, como en una sonrisa relajada, y ciérralos un par de *segundos.*',
  'Es como decirle *"estoy tranquilo"* en su propio *idioma.*',
  'Así que no es sueño: es *confianza.*',
  '*Sígueme* para entender a tu gato, porque la próxima vez que te mire así…',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };
// parpadeo lento: 1 abierto → 0 cerrado (cierra en 'c' s, queda 'q' s, abre en 'a' s)
const lento = (t, t0, c = 0.7, q = 0.7, a = 0.6) => 1 - suave(prog(t, t0, t0 + c)) + suave(prog(t, t0 + c + q, t0 + c + q + a));
const conAp = (e, ap) => ({ ...e, ap: e.ap * ap });
// ───────────── escenarios (se pintan una vez, se desenfocan y se cachean) ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
// Ventana grande con lluvia, asiento con cojines (tarde gris, luz de lámpara cálida)
const VENTANA = () => M.fondo('ventana', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1500, [[0, '#3c4a5c'], [1, '#4a5868']]); c.fillRect(0, 0, 1800, 1500);
  c.strokeStyle = 'rgba(255,255,255,0.05)'; c.lineWidth = 5; for (let x = 0; x < 1800; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1500); c.stroke(); }
  // ventana
  cajaR(c, 260, 160, 1280, 1180, 14, '#e8e2d4');
  c.fillStyle = M.lineal(c, 0, 200, 0, 1300, [[0, '#7d8fa3'], [0.6, '#a6b4c0'], [1, '#c3ccd0']]); c.fillRect(300, 200, 1200, 1100);
  // ciudad gris lejana bajo la lluvia
  c.fillStyle = '#8c9aa8'; for (let x = 300; x < 1500; x += 80) { const h = 200 + R() * 330; c.fillRect(x, 1300 - h, 70, h); }
  c.fillStyle = '#7b8a98'; for (let x = 330; x < 1500; x += 130) { const h = 120 + R() * 200; c.fillRect(x, 1300 - h, 110, h); }
  c.fillStyle = 'rgba(255,230,160,0.55)'; for (let k = 0; k < 60; k++) c.fillRect(310 + R() * 1180, 900 + R() * 380, 10, 14);
  c.fillStyle = '#6f8a6e'; c.beginPath(); c.arc(420, 1240, 150, 0, TAU); c.arc(1380, 1230, 170, 0, TAU); c.fill();
  // gotas y chorreones en el vidrio
  for (let k = 0; k < 420; k++) { const x = 300 + R() * 1200, y = 200 + R() * 1100, r = 2 + R() * 6; c.fillStyle = 'rgba(235,245,255,0.45)'; c.beginPath(); c.ellipse(x, y, r * 0.8, r, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(40,55,70,0.25)'; c.beginPath(); c.arc(x + r * 0.3, y + r * 0.4, r * 0.5, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(230,240,250,0.35)'; c.lineWidth = 3; for (let k = 0; k < 40; k++) { const x = 300 + R() * 1200, y = 200 + R() * 700; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 6, y + 120, x - 6, y + 220, x + 3, y + 300 + R() * 200); c.stroke(); }
  // marcos
  cajaR(c, 890, 200, 22, 1100, 3, '#e8e2d4'); cajaR(c, 300, 740, 1200, 22, 3, '#e8e2d4');
  // cortinas
  for (const [x0, s] of [[120, 1], [1540, -1]]) for (let i = 0; i < 8; i++) cajaR(c, x0 + i * 18 * s - (s < 0 ? 0 : 0), 100, 16, 1500, 7, i % 2 ? '#c9a66b' : '#b58f55');
  // luz cálida de lámpara a la derecha
  c.fillStyle = M.radial(c, 1650, 700, 700, [[0, 'rgba(255,200,120,0.35)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, 1800, 1600);
  // asiento de ventana (banco con colchoneta) y cojines
  c.fillStyle = M.lineal(c, 0, 1330, 0, 2300, [[0, '#6a4a34'], [1, '#4c3322']]); c.fillRect(0, 1500, 1800, 800);
  cajaR(c, 160, 1340, 1480, 200, 30, '#d9cbb2'); cajaR(c, 160, 1500, 1480, 60, 10, '#b9a88c');
  cajaR(c, 200, 1180, 280, 220, 50, '#5f7f9a'); cajaR(c, 1300, 1170, 300, 230, 50, '#c86f4f');
  c.fillStyle = 'rgba(255,255,255,0.25)'; for (let k = 0; k < 6; k++) c.fillRect(1320 + k * 48, 1180, 10, 210);
  // alfombra peluda
  c.fillStyle = '#e8dcc8'; c.beginPath(); c.ellipse(900, 2050, 820, 220, 0, 0, TAU); c.fill();
}, { blur: 6, niebla: 'rgba(200,215,235,0.12)' });

// Dormitorio de noche: luz de luna azul por la ventana y lamparita cálida
const DORMITORIO = () => M.fondo('dormitorio', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1500, [[0, '#1d2340'], [1, '#2b3156']]); c.fillRect(0, 0, 1800, 1500);
  // ventana con luna y estrellas
  cajaR(c, 1150, 200, 480, 620, 12, '#3a4170'); c.fillStyle = M.lineal(c, 0, 230, 0, 790, [[0, '#0e1430'], [1, '#2a3566']]); c.fillRect(1180, 230, 420, 560);
  c.fillStyle = '#fff6d8'; for (let k = 0; k < 40; k++) { c.globalAlpha = 0.4 + R() * 0.6; c.beginPath(); c.arc(1180 + R() * 420, 230 + R() * 560, 1.5 + R() * 2.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = M.radial(c, 1480, 360, 90, [[0, '#fffbe8'], [0.6, '#f3e7b8'], [1, 'rgba(243,231,184,0)']]); c.fillRect(1380, 260, 200, 200);
  cajaR(c, 1385, 230, 14, 560, 2, '#3a4170'); cajaR(c, 1180, 500, 420, 14, 2, '#3a4170');
  c.fillStyle = 'rgba(160,180,255,0.10)'; c.beginPath(); c.moveTo(1180, 230); c.lineTo(1600, 230); c.lineTo(1200, 1900); c.lineTo(400, 1900); c.fill();
  // cuadros
  cajaR(c, 260, 260, 260, 320, 6, '#c9b48a'); c.fillStyle = '#3a4e7a'; c.fillRect(280, 280, 220, 280); c.fillStyle = '#e8c36a'; c.beginPath(); c.arc(390, 380, 50, 0, TAU); c.fill();
  cajaR(c, 580, 340, 200, 200, 6, '#c9b48a'); c.fillStyle = '#7a4e6a'; c.fillRect(596, 356, 168, 168);
  // guirnalda de lucecitas
  c.strokeStyle = 'rgba(30,30,40,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 140); c.quadraticCurveTo(600, 300, 1050, 140); c.stroke();
  for (let k = 0; k <= 14; k++) { const u = k / 14, x = lerp(150, 1050, u), y = 140 + 4 * u * (1 - u) * 160 * 0.95; c.fillStyle = M.radial(c, x, y + 10, 34, [[0, 'rgba(255,215,140,0.95)'], [0.3, 'rgba(255,190,100,0.5)'], [1, 'rgba(255,190,100,0)']]); c.fillRect(x - 34, y - 24, 68, 68); }
  // mesita con lámpara
  cajaR(c, 60, 1100, 300, 420, 12, '#5a3e2e'); cajaR(c, 190, 900, 30, 200, 6, '#2a2020');
  c.fillStyle = '#f6d7a0'; c.beginPath(); c.moveTo(120, 900); c.lineTo(290, 900); c.lineTo(260, 760); c.lineTo(150, 760); c.fill();
  c.fillStyle = M.radial(c, 205, 860, 520, [[0, 'rgba(255,190,110,0.55)'], [1, 'rgba(255,190,110,0)']]); c.fillRect(0, 300, 800, 1200);
  // cabecera y cama
  cajaR(c, 380, 880, 1180, 560, 60, '#4b3a5e'); for (let k = 0; k < 6; k++) cajaR(c, 420 + k * 190, 920, 150, 480, 40, '#56446c');
  c.fillStyle = '#1a1c30'; c.fillRect(0, 1500, 1800, 800);
  cajaR(c, 340, 1300, 1260, 420, 40, '#e6e0f0'); cajaR(c, 420, 1240, 320, 150, 50, '#f4f0fa'); cajaR(c, 1180, 1240, 320, 150, 50, '#f4f0fa');
  cajaR(c, 340, 1440, 1260, 500, 50, '#6c7fb8'); c.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 9; k++) c.fillRect(380 + k * 140, 1440, 40, 500);
  c.fillStyle = M.radial(c, 900, 1500, 900, [[0, 'rgba(255,200,140,0.15)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, 1800, 2300);
}, { blur: 6, niebla: 'rgba(140,150,220,0.10)' });

// Sabana al atardecer
const SABANA = () => M.fondo('sabana', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1300, [[0, '#4a3a6e'], [0.45, '#c8627a'], [0.75, '#f2a35a'], [1, '#f8d27a']]); c.fillRect(0, 0, 1800, 1300);
  c.fillStyle = M.radial(c, 1200, 1150, 320, [[0, 'rgba(255,240,190,1)'], [0.25, 'rgba(255,215,130,0.8)'], [1, 'rgba(255,215,130,0)']]); c.fillRect(800, 750, 800, 800);
  c.fillStyle = '#8a5a6a'; c.beginPath(); c.moveTo(0, 1200); c.lineTo(300, 1060); c.lineTo(560, 1180); c.lineTo(900, 1040); c.lineTo(1250, 1190); c.lineTo(1550, 1080); c.lineTo(1800, 1180); c.lineTo(1800, 1300); c.lineTo(0, 1300); c.fill();
  c.fillStyle = M.lineal(c, 0, 1250, 0, 2300, [[0, '#d9a24e'], [0.4, '#c88a3c'], [1, '#a46c2c']]); c.fillRect(0, 1250, 1800, 1050);
  // acacias
  const acacia = (x, y, s) => { c.fillStyle = '#3e2a30'; c.fillRect(x - 6 * s, y - 160 * s, 12 * s, 160 * s); c.beginPath(); c.moveTo(x, y - 120 * s); c.lineTo(x - 70 * s, y - 190 * s); c.lineTo(x - 60 * s, y - 196 * s); c.lineTo(x, y - 140 * s); c.fill();
    c.beginPath(); c.ellipse(x - 20 * s, y - 210 * s, 190 * s, 40 * s, 0, 0, TAU); c.fill(); };
  acacia(330, 1290, 1.2); acacia(1520, 1270, 0.9); acacia(980, 1250, 0.6);
  c.strokeStyle = 'rgba(120,80,30,0.55)'; c.lineWidth = 4; for (let k = 0; k < 500; k++) { const x = R() * 1800, y = 1270 + R() * 1030, h = 18 + (y - 1270) * 0.05 + R() * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y - h * 0.6, x + (R() - 0.5) * 20, y - h); c.stroke(); }
  c.strokeStyle = 'rgba(255,220,150,0.35)'; c.lineWidth = 3; for (let k = 0; k < 200; k++) { const x = R() * 1800, y = 1300 + R() * 1000; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 10, y - 26 - R() * 20); c.stroke(); }
}, { blur: 4, niebla: 'rgba(255,200,140,0.18)', nieblaY: 0.5 });
// ───────────── ayudas de escena ─────────────
const fondoYCam = (f, cam, par = 0.75) => { M.pintaFondo(ui, f, cam, par); M.camara(ui, cam); };
const AVATAR = M.avatarGato(NAR, 'nar');
const ANA = M.gente({ tipo: 'mujer', piel: 'trigueña', pelo: { tipo: 'largo', color: 'castaño' }, ropa: { tipo: 'sueter', color: '#d9a441' }, pantalon: { tipo: 'largo', color: '#34405e' }, ojos: '#5b3a22' });
const LEO = M.gente({ tipo: 'hombre', piel: 'morena', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'camisa', color: '#4f7fa8' }, pantalon: { tipo: 'largo', color: '#2e2e38' }, barba: true });
const exH = (nombre, ap = 1, extra = {}) => ({ ...M.EXPRH[nombre], ...extra, ap: (M.EXPRH[nombre].ap ?? 1) * ap });
// banco de la ventana nítido (colchoneta) en coordenadas de mundo
const banco = (x0, x1, y) => { M.pega(ui, M.cache('banco' + x0 + '_' + y, [x0 - 20, y - 30, x1 + 20, y + 420], 1.4, c => {
  M.pelaje(c, [[x0, y], [x0 + 30, y - 24], [x1 - 30, y - 24], [x1, y], [x1, y + 150], [x0, y + 150]], { seed: 12, pelo: 0, textura: 2.5, claro: '#fff8e8', oscuro: '#8a7a5a', sombra: 0.25,
    fill: c => M.lineal(c, 0, y - 24, 0, y + 150, [[0, '#efe4cc'], [0.4, '#dccdb0'], [1, '#b8a888']]) });
  c.fillStyle = M.lineal(c, 0, y + 150, 0, y + 420, [[0, '#6a4a34'], [1, '#4a3222']]); c.fillRect(x0, y + 150, x1 - x0, 270);
  c.strokeStyle = 'rgba(30,15,5,0.35)'; c.lineWidth = 5; for (let x = x0 + 160; x < x1; x += 320) { c.strokeRect(x - 120, y + 190, 240, 190); } })); };
const lluvia = t => { M.sinCamara(ui); ui.save(); ui.strokeStyle = 'rgba(220,235,255,0.10)'; ui.lineWidth = 2;
  for (let k = 0; k < 26; k++) { const x = (k * 197) % W, v = 300 + (k * 53) % 200, y = ((t * v + k * 331) % (H + 200)) - 100; ui.beginPath(); ui.moveTo(x, y); ui.lineTo(x - 6, y + 40); ui.stroke(); } ui.restore(); };
// melena de león detrás de la cabeza (centro de la cabeza x,y; escala s)
const MELENA = () => M.cache('melena', [-340, -340, 340, 380], 1.6, c => {
  const pts = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = (i % 2 ? 262 : 300) + Math.sin(i * 2.3) * 16; pts.push([Math.cos(a) * r, Math.sin(a) * r * 1.05 + 30]); }
  M.pelaje(c, pts, { seed: 41, pelo: 12, textura: 10, flujo: 0.8, claro: '#d49a4c', oscuro: '#3a200c', sombra: 0.3,
    fill: c => M.radial(c, 0, 30, 320, [[0, '#6a3c16'], [0.6, '#8e5524'], [1, '#5a3414']]) }); });
const leon = (x, y, s, expr, t, rot = 0) => { ui.save(); ui.translate(x, y - 80 * s); ui.scale(s, s); ui.rotate(rot); M.pega(ui, MELENA()); ui.restore();
  M.gatoFrente(ui, LEON, 'leon', { x, y, s, expr, giro: 0, cabezaRot: rot, cola: 0 }, t); };
const ojoGato = (x, y, s, lado) => [x + lado * 52 * s, y - 88 * s];   // centro de cada ojo de gatoFrente (sin giro)
const corazones = (t, t0, x, y, n = 6, ancho = 300) => { for (let i = 0; i < n; i++) { const s = prog(t, t0 + i * 0.25, t0 + 1.5 + i * 0.25); if (s > 0 && s < 1) M.corazon(ui, x + Math.sin(i * 2.1) * ancho, y - s * 460, 1.6, M.alfa('#ff6f8f', Math.sin(PI * s))); } };
const texto = (txt, x, y, tam, k, col = '#ffffff') => { if (k <= 0) return; ui.save(); ui.globalAlpha = clamp(k); ui.font = `800 ${tam}px Poppins`; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  ui.lineWidth = tam * 0.16; ui.strokeStyle = 'rgba(20,20,30,0.7)'; ui.strokeText(txt, x, y); ui.fillStyle = col; ui.fillText(txt, x, y); ui.restore(); };
// tarjeta del estudio (pantalla)
const tarjetaEstudio = (k, t) => { if (k <= 0) return; const e = rebote(clamp(k)); ui.save(); ui.translate(540, 560); ui.scale(e, e); ui.globalAlpha = clamp(k * 2);
  ui.beginPath(); ui.roundRect(-330, -95, 660, 190, 36); ui.fillStyle = 'rgba(255,255,255,0.94)'; ui.shadowColor = 'rgba(0,0,0,0.3)'; ui.shadowBlur = 24; ui.fill(); ui.shadowBlur = 0;
  // lupa
  ui.strokeStyle = '#2f5a86'; ui.lineWidth = 12; ui.beginPath(); ui.arc(-235, -12, 42, 0, TAU); ui.stroke(); ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-205, 18); ui.lineTo(-170, 56); ui.stroke();
  ui.fillStyle = '#1e2a3a'; ui.font = '800 52px Poppins'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText('U. de Sussex', -150, -26);
  ui.fillStyle = '#c0564a'; ui.font = '800 46px Poppins'; ui.fillText('2020 · estudio', -150, 36); ui.restore(); };
// escudo de neón que baja (la guardia)
const escudo = (x, y, s, k, col = '#ff6a5a') => { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha = clamp(k);
  M.neon(ui, [[0, -90], [70, -60], [64, 20], [0, 90], [-64, 20], [-70, -60]], col, 7, true); ui.restore(); };

// gato en el banco de la ventana: toma del loop (tp = t al inicio, t − DUR al final)
function ventanaGato(t, tp) {
  const f = VENTANA(), cam = { x: 900 + tp * 8, y: 1150, z: 1.6 + tp * 0.012 }; fondoYCam(f, cam, 0.7);
  banco(300, 1500, 1420);
  const tc = tPal(0, 'cierra'), ap = tp >= 0 ? lento(t, tc - 0.05, 0.6, 0.5, 0.5) : 1;
  M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1060, s: 0.9, expr: conAp(M.EXPR.normal, ap), giro: 0.1, cabezaRot: Math.sin(tp * 1.1) * 0.03, cola: 0 }, tp + 100);
  lluvia(t);
}

// ───────────── escenas ─────────────
const ESCENAS = [
  { a: 0, nombre: '0 · Ventana con lluvia: el gato te mira (loop)', dibuja: (t, e) => ventanaGato(t, t) },
  { a: () => tPal(0, 'sueño') - 0.35, nombre: '1 · No tiene sueño', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 820 + k * 15, y: 1080, z: 1.15 + k * 0.03 }; fondoYCam(f, cam, 0.7);
      const pose = { x: 560, y: 1880, s: 0.95, vista: '34', expr: 'sonrisa', mira: [0.6, 0.1], brazos: 'reposo' };
      M.humano(ui, ANA, pose, t);
      banco(780, 1500, 1420);
      M.gatoFrente(ui, NAR, 'nar', { x: 1090, y: 1060, s: 0.85, expr: conAp(M.EXPR.normal, 0), giro: -0.3, cabezaRot: -0.05, cola: 0 }, t);
      M.sinCamara(ui); const kz = prog(k, 0.1, 0.4), kx = prog(t, tPal(0, 'sueño') + 0.1, tPal(0, 'sueño') + 0.4);
      texto('Zzz', 860, 640, 90, kz * (1 - 0.3 * kx), '#cfe0ff');
      if (kx > 0) { ui.save(); ui.strokeStyle = '#ff4a4a'; ui.lineWidth = 16; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(770, 580); ui.lineTo(lerp(770, 950, kx), lerp(580, 700, kx)); ui.stroke();
        if (kx > 0.5) { const k2 = (kx - 0.5) * 2; ui.beginPath(); ui.moveTo(950, 580); ui.lineTo(lerp(950, 770, k2), lerp(580, 700, k2)); ui.stroke(); } ui.restore(); }
      lluvia(t);
    } },
  { a: () => tPal(0, 'sonriendo') - 0.4, nombre: '2 · Te está sonriendo', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 900, y: 980 - k * 10, z: 2.3 + k * 0.08 }; fondoYCam(f, cam, 0.7); banco(300, 1500, 1420);
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1060, s: 0.9, expr: M.mezclaExpr(M.EXPR.normal, M.EXPR.feliz, suave(prog(k, 0.1, 0.4))), giro: 0.05, cabezaRot: Math.sin(t * 1.3) * 0.04, cola: 0 }, t);
      M.sinCamara(ui); corazones(t, e.ini + 0.3, 540, 1250, 6, 320); lluvia(t);
    } },
  { a: 1, nombre: '3 · Se llama parpadeo lento (ojos)', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 900, y: 975, z: 3.4 + k * 0.05 }; fondoYCam(f, cam, 0.6); banco(300, 1500, 1420);
      const tl = tPal(1, 'parpadeo'), ap = lento(t, tl - 0.1, 0.7, 0.5, 0.6);
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1060, s: 0.9, expr: conAp(M.EXPR.normal, ap), giro: 0, cabezaRot: 0, cola: 0 }, t + 0.5);
      const kr = prog(t, e.ini + 0.15, e.ini + 0.6);
      for (const l of [-1, 1]) { const [ox, oy] = ojoGato(900, 1060, 0.9, l);
        M.resaltar(ui, [[ox - 48, oy], [ox - 30, oy - 38], [ox + 30, oy - 38], [ox + 48, oy], [ox + 30, oy + 36], [ox - 30, oy + 36]], kr, t); }
    } },
  { a: () => tPal(1, 'llaman') - 0.15, nombre: '4 · La sonrisa de los gatos (ella y él)', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 860 + k * 12, y: 960, z: 1.55 + k * 0.03 }; fondoYCam(f, cam, 0.7);
      M.humano(ui, ANA, { x: 640, y: 1880, s: 0.95, vista: '34', expr: 'feliz', mira: [0.6, 0.1] }, t);
      banco(780, 1500, 1420);
      const ts = tPal(1, 'sonrisa');
      M.gatoFrente(ui, NAR, 'nar', { x: 1060, y: 1060, s: 0.85, expr: t > ts - 0.2 ? M.EXPR.feliz : conAp(M.EXPR.normal, 0.5), giro: -0.4, cabezaRot: -0.06, cola: 0 }, t);
      M.sinCamara(ui); corazones(t, ts, 760, 1000, 5, 220); lluvia(t);
    } },
  { a: 2, nombre: '5 · Sabana: mirada fija = desafío', dibuja(t, e) {
      const f = SABANA(), k = t - e.ini, cam = { x: 900, y: 1350, z: 1.5 + k * 0.08 }; fondoYCam(f, cam, 0.6);
      const ex = { ...M.EXPR.normal, pup: 0.15, ap: 1.05, sonr: -0.2 };
      leon(900, 1500, 1.15, ex, t);
      const td = tPal(2, 'desafío'), kf = prog(t, tPal(2, 'fija') - 0.1, tPal(2, 'fija') + 0.3);
      for (const l of [-1, 1]) { const [ox, oy] = ojoGato(900, 1500, 1.15, l); ui.save(); ui.globalAlpha = kf * (0.7 + 0.3 * Math.sin(t * 18)); M.neon(ui, [[ox, oy], [ox + l * 60, oy + 200], [ox + l * 160, oy + 520]], '#ff4a4a', 8 + 6 * prog(t, td, td + 0.2)); ui.restore(); }
      if (t > td) { M.sinCamara(ui); texto('!', 540, 600, 200 * rebote(prog(t, td, td + 0.35)), 1, '#ff5a4a'); }
    } },
  { a: 3, nombre: '6 · El león baja la guardia', dibuja(t, e) {
      const f = SABANA(), k = t - e.ini, cam = { x: 900, y: 1330, z: 1.9 + k * 0.05 }; fondoYCam(f, cam, 0.6);
      const tg = tPal(3, 'guardia'), ap = 1 - 0.9 * suave(prog(t, tPal(3, 'cerrar') - 0.1, tPal(3, 'cerrar') + 0.8));
      leon(900, 1500, 1.15, { ...M.EXPR.normal, ap, sonr: 0.4 }, t, Math.sin(t) * 0.02);
      M.sinCamara(ui); const kb = prog(t, tg - 0.3, tg + 0.6);
      escudo(540, lerp(560, 760, suave(kb)), 1.3, lerp(1, 0, kb) * prog(k, 0, 0.3), '#ff6a5a');
      const ta = tPal(3, 'atacar'); if (t > ta - 0.4) M.ondas(ui, 540, 840, -PI / 2, t, prog(t, ta - 0.4, ta), '#9fe0b0');
    } },
  { a: 4, nombre: '7 · Universidad de Sussex 2020 (dormitorio)', dibuja(t, e) {
      const f = DORMITORIO(), k = t - e.ini, cam = { x: 900 - k * 15, y: 1150, z: 1.2 + k * 0.03 }; fondoYCam(f, cam, 0.75);
      M.humano(ui, ANA, { x: 1150, y: 1960, s: 0.95, vista: '34', dir: -1, expr: 'sonrisa', mira: [-0.6, 0.2] }, t);
      M.gatoFrente(ui, NAR, 'nar', { x: 760, y: 1360, s: 0.8, expr: M.EXPR.curioso, giro: 0.35, cabezaRot: 0.05, cola: 0.4 }, t);
      M.sinCamara(ui); tarjetaEstudio(prog(t, tPal(4, 'universidad') - 0.2, tPal(4, 'universidad') + 0.3), t);
    } },
  { a: 5, nombre: '8 · Primer plano: ella parpadea despacio', dibuja(t, e) {
      const f = DORMITORIO(), k = t - e.ini, pose = { x: 900, y: 2000, s: 1, vista: 'frente', expr: exH('sonrisa', lento(t, tPal(5, 'parpadeaban') - 0.1, 0.6, 0.5, 0.5)), mira: [0, 0.1] };
      const cam = M.encuadre(ANA, pose, 'cara'); cam.z *= 1 + k * 0.03; fondoYCam(f, cam, 0.5);
      M.humano(ui, ANA, pose, t + 0.7);
    } },
  { a: () => tPal(5, 'gatos') - 0.25, nombre: '9 · Primer plano: el gato le devuelve el parpadeo', dibuja(t, e) {
      const f = DORMITORIO(), k = t - e.ini, cam = { x: 900, y: 1000, z: 2.9 + k * 0.05 }; fondoYCam(f, cam, 0.5);
      const td = tPal(5, 'devolvían'), ap = lento(t, td - 0.15, 0.6, 0.5, 0.6);
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1080, s: 0.9, expr: conAp(M.EXPR.normal, ap), giro: 0, cabezaRot: Math.sin(t * 1.2) * 0.03, cola: 0 }, t + 0.9);
      M.sinCamara(ui); M.ondas(ui, 540, 640, -PI / 2, t, prog(t, td + 0.4, td + 0.8), '#ffd27a');
    } },
  { a: 6, nombre: '10 · Un desconocido parpadea y el gato se acerca a su mano', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 700 + k * 20, y: 1380, z: 1.15 + k * 0.03 }; fondoYCam(f, cam, 0.7);
      const tp = tPal(6, 'parpadeaba'), ta = tPal(6, 'acercaban');
      const p = M.humano(ui, LEO, { x: 380, y: 1900, s: 0.95, vista: '34', expr: exH('sonrisa', lento(t, tp - 0.1, 0.5, 0.4, 0.5)), mira: [0.7, 0.4], brazos: { der: { mano: [230, 330], codo: [40, 60], tipo: 'abierta' } } }, t);
      const llega = suave(prog(t, ta - 0.6, ta + 1.0)), x = lerp(1380, (p.manoDer?.[0] ?? 700) + 215, llega);
      M.gato(ui, NAR, 'nar', { x, y: 1880, s: 0.95, dir: -1, fase: t * 5, paso: 1 - prog(t, ta + 0.8, ta + 1.1), cola: { ang: -1.8, curl: 0.8, sway: Math.sin(t * 2) * 0.1 }, expr: M.EXPR.feliz }, t);
      if (p.manoDer) M.resaltar(ui, [[p.manoDer[0] - 70, p.manoDer[1] - 60], [p.manoDer[0] + 70, p.manoDer[1] - 60], [p.manoDer[0] + 80, p.manoDer[1] + 50], [p.manoDer[0] - 70, p.manoDer[1] + 60]], prog(t, tPal(6, 'mano') - 0.2, tPal(6, 'mano') + 0.2), t);
      lluvia(t);
    } },
  { a: 7, nombre: '11 · Tú también puedes: entrecierra los ojos', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, te = tPal(7, 'entrecierra'), tc = tPal(7, 'ciérralos'), tsg = tPal(7, 'segundos');
      const ap = 1 - 0.55 * suave(prog(t, te - 0.1, te + 0.4)) - 0.45 * suave(prog(t, tc - 0.1, tc + 0.3)) + 1.0 * suave(prog(t, tsg + 0.9, tsg + 1.3));
      const pose = { x: 900, y: 2000, s: 1, vista: 'frente', expr: exH('sonrisa', clamp(ap)), mira: [0, 0] };
      const cam = M.encuadre(ANA, pose, 'cara'); cam.z *= 1.05 + k * 0.015; fondoYCam(f, cam, 0.5);
      const pp = M.humano(ui, ANA, pose, t + 1.4);
      M.sinCamara(ui);
      const kr = prog(t, te - 0.3, te + 0.1) * (1 - prog(t, tc + 0.2, tc + 0.5));
      if (kr > 0) { M.resaltar(ui, [[300, 900], [420, 840], [660, 840], [780, 900], [660, 960], [420, 960]], kr, t); M.flecha(ui, 540, 780, PI / 2, kr, t, 60); }
      const k1 = prog(t, tc + 0.2, tc + 0.4), k2 = prog(t, tc + 1.0, tc + 1.2), kf = 1 - prog(t, tsg + 1.0, tsg + 1.3);
      texto('1', 400, 1450, 150 * rebote(k1), k1 * kf, '#ffd84a'); texto('2', 680, 1450, 150 * rebote(k2), k2 * kf, '#ffd84a');
    } },
  { a: 8, nombre: '12 · En su propio idioma (los dos con los ojos cerrados)', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 840 - k * 10, y: 1000, z: 1.35 + k * 0.03 }; fondoYCam(f, cam, 0.7);
      const ka = lento(t, e.ini + 0.2, 0.6, 1.4, 0.6);
      M.humano(ui, ANA, { x: 600, y: 1880, s: 0.95, vista: '34', expr: exH('sonrisa', ka), mira: [0.6, 0.1] }, t + 2);
      banco(780, 1500, 1420);
      M.gatoFrente(ui, NAR, 'nar', { x: 1060, y: 1060, s: 0.85, expr: conAp(M.EXPR.normal, lento(t, e.ini + 0.5, 0.6, 1.2, 0.6)), giro: -0.4, cabezaRot: -0.06, cola: 0 }, t + 2);
      M.sinCamara(ui); corazones(t, e.ini + 1.2, 540, 900, 4, 200); lluvia(t);
    } },
  { a: 9, nombre: '13 · No es sueño: es confianza (cama de noche)', dibuja(t, e) {
      const f = DORMITORIO(), k = t - e.ini, cam = { x: 610 + k * 10, y: 1560, z: 1.4 + k * 0.04 }; fondoYCam(f, cam, 0.75);
      M.cama(ui, 780, 1700, { ancho: 1000, manta: '#6c7fb8' }, () => M.humano(ui, ANA, { x: 840, y: 1660, s: 0.8, acostado: true, expr: 'sonrisa', mira: [0.6, -0.2] }, t));
      M.gato(ui, NAR, 'nar', { x: 880, y: 1530, s: 0.62, dir: -1, fase: 0, paso: 0, echado: 1, cola: { ang: -0.2, curl: -0.5, sway: 0.2 }, cabeza: 'frente', giro: 0.3, expr: M.EXPR.feliz }, t);
      M.sinCamara(ui); corazones(t, tPal(9, 'confianza') - 0.2, 540, 1150, 6, 260);
    } },
  { a: 10, nombre: '14 · Sígueme', dibuja(t, e) {
      const f = VENTANA(), k = t - e.ini, cam = { x: 900, y: 1080, z: 1.9 + k * 0.03 }; fondoYCam(f, cam, 0.7); banco(300, 1500, 1420);
      const ts = tPal(10, 'sígueme');
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1060, s: 0.9, expr: t > ts + 0.8 ? M.EXPR.feliz : M.EXPR.curioso, giro: Math.sin(t * 1.2) * 0.15, cabezaRot: Math.sin(t * 1.4) * 0.04, cola: 0 }, t);
      lluvia(t);
    } },
  { a: () => DUR - 2.4, nombre: '15 · Vuelve a la ventana (loop)', dibuja: (t, e) => ventanaGato(t, t - DUR) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : Number.isInteger(e.a) ? L(e.a).ini - 0.12 : e.a; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.22);
  if (t < L(10).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.shadowColor = 'rgba(0,0,0,0.35)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · LO QUE TU GATO TE DICE', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(10, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 3.0, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
[VENTANA, DORMITORIO, SABANA].forEach(f => f());
window.listo = true;
