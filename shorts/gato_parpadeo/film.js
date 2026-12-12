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
const FS = [VENTANA, DORMITORIO, SABANA];
window.cuadro = t => { M.sinCamara(ui); ui.clearRect(0, 0, W, H); const f = FS[Math.floor(t) % 3](); M.pintaFondo(ui, f, { x: 900, y: 1200, z: 1.0 }, 0.7); };
await document.fonts.load('700 62px Poppins'); FS.forEach(f => f()); window.listo = true;
