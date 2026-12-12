// Mascotas pintadas · "Si tu gato te pone la cola en la cara, no es una grosería: te está saludando."
// Usa el motor de motor.js (window.M). Aquí solo va lo propio del video: escenarios, guion de escenas y subtítulos.
// window.cuadro(t) es función pura del tiempo. Loop: empieza y termina con el gato caminando en la sala en la misma posición.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';
const NAR = M.PELAJES.naranja, GRIS = M.PELAJES.gris, MAMA = M.PELAJES.mama, PIEL = M.PIELES.canela;
const gatito = { ...M.PELAJES.naranja, base: '#f29a48', claro: '#fbc07c' };

// ───────────── subtítulos (una cadena por línea; *clave* = recuadro amarillo) ─────────────
const SUBS = [
  'Si tu gato te pone la *cola* en la cara, no es una grosería: te está *saludando.*',
  'Fíjate: llega con la cola *bien arriba* y te da la espalda.',
  'Es que así se *saludan* los gatos.',
  'Primero se huelen la *cara,* y después, la zona de la *cola.*',
  'Ahí tienen dos *glándulas* con un olor único, como una *huella digital.*',
  'Así saben *quién es quién.*',
  'Cuando te muestra la cola, te trata como a *otro gato:* te invita a conocer su *olor.*',
  'Y enseñarte esa parte tan delicada es pura *confianza.*',
  'Al parecer viene de cuando era *gatito:* levantaba la cola para que *mamá* lo limpiara.',
  'Así que no es una falta de respeto: es un *hola.*',
  '*Comenta* si el tuyo lo hace y *sígueme* para saberlo todo de tus mascotas, que tu gato ya lo sabe todo de ti.',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };

// ───────────── escenarios (se pintan una vez, se desenfocan y se cachean) ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const SALA = () => M.fondo('sala', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1350, [[0, '#244c4d'], [1, '#2d5c5a']]); c.fillRect(0, 0, 1800, 1350);
  c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 6; for (let x = 120; x < 1800; x += 330) { c.strokeRect(x, 830, 270, 430); c.strokeRect(x, 120, 270, 600); }
  cajaR(c, 0, 760, 1800, 22, 4, '#d8d3c1');
  // luz cálida en la pared
  c.fillStyle = M.radial(c, 1000, 520, 700, [[0, 'rgba(255,220,160,0.20)'], [1, 'rgba(255,220,160,0)']]); c.fillRect(0, 0, 1800, 1350);
  // ventana con ciudad
  cajaR(c, 60, 180, 470, 960, 10, '#e9e4d6'); c.fillStyle = M.lineal(c, 0, 210, 0, 1110, [[0, '#cfe0e6'], [1, '#eef1ea']]); c.fillRect(90, 210, 410, 900);
  c.fillStyle = '#b9c9cc'; [[100, 600, 90, 510], [200, 520, 110, 590], [320, 640, 80, 470], [410, 560, 90, 550]].forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
  c.fillStyle = '#a3b6ba'; for (let x = 110; x < 500; x += 34) for (let y = 560; y < 1100; y += 46) if (R() > 0.35) c.fillRect(x, y, 14, 20);
  c.fillStyle = '#7fa28a'; c.beginPath(); c.arc(140, 860, 120, 0, TAU); c.arc(260, 900, 110, 0, TAU); c.fill();
  cajaR(c, 285, 210, 14, 900, 2, '#e9e4d6'); cajaR(c, 90, 650, 410, 14, 2, '#e9e4d6');
  // columna/cortina
  for (let i = 0; i < 7; i++) cajaR(c, 540 + i * 16, 140, 14, 1210, 6, i % 2 ? '#e6e2d8' : '#d3cfc4');
  // cuadro
  cajaR(c, 860, 110, 300, 230, 6, '#2a2620'); c.fillStyle = M.lineal(c, 0, 130, 0, 320, [[0, '#4d4a7a'], [1, '#d9a27a']]); c.fillRect(880, 130, 260, 190);
  c.fillStyle = '#2f3a5a'; c.beginPath(); c.moveTo(880, 320); c.lineTo(980, 210); c.lineTo(1060, 290); c.lineTo(1100, 250); c.lineTo(1140, 320); c.fill();
  // librero
  cajaR(c, 1440, 120, 340, 1250, 8, '#3b2a20');
  for (let k = 0; k < 6; k++) { const y = 160 + k * 200; cajaR(c, 1460, y + 170, 300, 16, 2, '#5a4030'); let x = 1468;
    while (x < 1740) { const w = 18 + R() * 22, h = 110 + R() * 55; if (R() < 0.12) { x += 20; continue; } cajaR(c, x, y + 170 - h, w, h, 3, ['#7b3a3a', '#3b5a7a', '#c9a45a', '#4f6e4a', '#8a6a9a', '#d8d0c0', '#2f4a5a'][Math.floor(R() * 7)]); x += w + 3; } }
  // lámpara de pie
  cajaR(c, 1330, 300, 10, 1000, 4, '#1f2a2a'); c.fillStyle = '#efe4c8'; c.beginPath(); c.moveTo(1270, 300); c.lineTo(1400, 300); c.lineTo(1370, 210); c.lineTo(1300, 210); c.fill();
  // piso de madera
  c.fillStyle = M.lineal(c, 0, 1350, 0, 2300, [[0, '#7c5236'], [0.4, '#9c6c46'], [1, '#86593a']]); c.fillRect(0, 1350, 1800, 950);
  for (let y = 1350, h = 34; y < 2300; y += h, h *= 1.16) { c.fillStyle = 'rgba(60,35,20,0.35)'; c.fillRect(0, y, 1800, 3); for (let x = (y * 7) % 400 - 400; x < 1800; x += 420 + (y % 90)) c.fillRect(x, y, 3, h); }
  c.fillStyle = M.lineal(c, 0, 1350, 0, 1500, [[0, 'rgba(30,15,5,0.45)'], [1, 'rgba(30,15,5,0)']]); c.fillRect(0, 1350, 1800, 150);
  // sofá terracota
  const sofa = (x, y) => { cajaR(c, x, y, 860, 330, 60, '#b8633e'); cajaR(c, x + 30, y + 40, 800, 240, 40, '#c97850');
    cajaR(c, x - 40, y + 140, 160, 330, 60, '#c06a44'); cajaR(c, x + 740, y + 140, 160, 330, 60, '#c06a44');
    cajaR(c, x + 60, y + 250, 740, 170, 30, '#d58a5e'); cajaR(c, x + 60, y + 390, 740, 80, 20, '#ad5a37');
    cajaR(c, x + 110, y + 120, 190, 160, 34, '#dcd3a8'); cajaR(c, x + 560, y + 110, 190, 170, 34, '#3e5f86');
    // manta a cuadros
    c.save(); c.beginPath(); c.roundRect(x + 520, y + 200, 250, 320, 16); c.clip(); c.fillStyle = '#f1e8dc'; c.fillRect(x + 500, y + 180, 300, 360);
    c.fillStyle = 'rgba(176,60,60,0.55)'; for (let k = 0; k < 12; k++) { c.fillRect(x + 520 + k * 26, y + 200, 6, 320); c.fillRect(x + 520, y + 200 + k * 28, 250, 6); } c.restore(); };
  sofa(640, 960);
  // alfombra con rombos
  const ay = 2250; cajaR(c, 120, ay, 1560, 520, 10, '#e6dcc6'); c.strokeStyle = '#b5473a'; c.lineWidth = 14; c.strokeRect(150, ay + 30, 1500, 460);
  for (let k = 0; k < 11; k++) { const x = 200 + k * 140; c.fillStyle = k % 2 ? '#b5473a' : '#2f5a86'; c.beginPath(); c.moveTo(x, ay + 60); c.lineTo(x + 60, ay + 250); c.lineTo(x, ay + 440); c.lineTo(x - 60, ay + 250); c.fill(); }
}, { blur: 5, niebla: 'rgba(255,236,210,0.10)' });

const COCINA = () => M.fondo('cocina', 1600, 2300, (c, R) => {
  c.fillStyle = '#cfe2d6'; c.fillRect(0, 0, 1600, 1250);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; for (let y = 300; y < 1150; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); for (let x = ((y / 60) % 2) * 60; x < 1600; x += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke(); } }
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 1600, 300); cajaR(c, 0, 280, 1600, 24, 0, '#e3ddd0');
  cajaR(c, 200, 560, 520, 18, 2, '#8b5a3c'); [[240, 470, '#d9a05a'], [320, 450, '#c45a4a'], [400, 480, '#e8e0c8'], [480, 440, '#6a8a5a'], [580, 470, '#d9a05a']].forEach(([x, y, col]) => { cajaR(c, x, y, 56, 560 - y, 10, col); cajaR(c, x + 6, y - 14, 44, 18, 4, '#7a5a3a'); });
  cajaR(c, 1050, 520, 260, 340, 20, '#f6f3ec'); c.fillStyle = '#9dc4d4'; c.fillRect(1075, 545, 210, 290); // ventanita
  // mueble bajo
  c.fillStyle = '#8b5a3c'; c.fillRect(0, 1150, 1600, 50); c.fillStyle = '#f7f5f0'; c.fillRect(0, 1200, 1600, 400);
  for (let x = 0; x < 1600; x += 320) { c.strokeStyle = '#d8d2c6'; c.lineWidth = 6; c.strokeRect(x + 12, 1214, 296, 370); cajaR(c, x + 120, 1240, 80, 12, 6, '#c9a05a'); }
  cajaR(c, 640, 1210, 320, 380, 10, '#2c2c30'); cajaR(c, 670, 1300, 260, 200, 10, '#4a4a52'); for (let k = 0; k < 4; k++) { c.fillStyle = '#9a9aa2'; c.beginPath(); c.arc(700 + k * 66, 1250, 12, 0, TAU); c.fill(); }
  cajaR(c, 1300, 1040, 120, 110, 30, '#c9ccd2'); cajaR(c, 1340, 1010, 40, 40, 8, '#2c2c30'); cajaR(c, 300, 1060, 160, 90, 20, '#e8c27a');
  // piso de baldosas con rombos
  c.fillStyle = '#efe9dc'; c.fillRect(0, 1600, 1600, 700);
  for (let y = 1600, h = 60, r = 0; y < 2300; y += h, h *= 1.25, r++) { c.fillStyle = 'rgba(150,140,120,0.35)'; c.fillRect(0, y, 1600, 3);
    for (let x = (r % 2) * 100; x < 1700; x += 200) { c.fillStyle = (r + x / 200) % 2 < 1 ? 'rgba(90,140,150,0.55)' : 'rgba(110,150,110,0.5)'; c.beginPath(); c.moveTo(x, y + h * 0.15); c.lineTo(x + h * 0.6, y + h * 0.5); c.lineTo(x, y + h * 0.85); c.lineTo(x - h * 0.6, y + h * 0.5); c.fill(); } }
  c.fillStyle = M.lineal(c, 0, 1600, 0, 1700, [[0, 'rgba(40,30,20,0.35)'], [1, 'rgba(40,30,20,0)']]); c.fillRect(0, 1600, 1600, 100);
  c.fillStyle = M.radial(c, 800, 700, 900, [[0, 'rgba(255,250,235,0.25)'], [1, 'rgba(255,250,235,0)']]); c.fillRect(0, 0, 1600, 2300);
}, { blur: 4, niebla: 'rgba(255,255,250,0.12)' });

const PARQUE = () => M.fondo('parque', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1200, [[0, '#7fa6c4'], [0.7, '#c9dbe0'], [1, '#e6ecdf']]); c.fillRect(0, 0, 1800, 1200);
  c.fillStyle = '#b8c8cc'; for (let x = 0; x < 1800; x += 120) { const h = 120 + R() * 180; c.fillRect(x, 1000 - h, 100, h + 100); }
  const arbol = (x, y, r, col) => { c.fillStyle = col; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (R() - 0.5) * r, y + (R() - 0.5) * r * 0.6, r * (0.5 + R() * 0.4), 0, TAU); c.fill(); } };
  for (let x = -50; x < 1900; x += 150) arbol(x, 950 + R() * 40, 160, ['#4f7d45', '#5a8a4c', '#466f3e'][Math.floor(R() * 3)]);
  for (let x = 0; x < 1800; x += 260) arbol(x + 80, 1020, 120, '#3f6a38');
  c.fillStyle = M.lineal(c, 0, 1100, 0, 2300, [[0, '#7cb45a'], [0.5, '#5f9a44'], [1, '#4f8638']]); c.fillRect(0, 1100, 1800, 1200);
  c.strokeStyle = '#2f3a32'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 1130); c.lineTo(1800, 1130); c.stroke(); for (let x = 0; x < 1800; x += 60) { c.beginPath(); c.moveTo(x, 1060); c.lineTo(x, 1180); c.stroke(); }
  // camino
  c.fillStyle = '#d9c49c'; c.beginPath(); c.moveTo(0, 1580); c.lineTo(1800, 1560); c.lineTo(1800, 1960); c.lineTo(0, 1990); c.fill();
  c.fillStyle = 'rgba(140,110,70,0.25)'; for (let k = 0; k < 140; k++) { c.beginPath(); c.arc(R() * 1800, 1580 + R() * 400, 3 + R() * 6, 0, TAU); c.fill(); }
  // banca y farol
  cajaR(c, 200, 1300, 380, 30, 6, '#7a4a2c'); cajaR(c, 200, 1240, 380, 26, 6, '#8a5a34'); cajaR(c, 220, 1330, 18, 110, 4, '#2f2f2f'); cajaR(c, 540, 1330, 18, 110, 4, '#2f2f2f');
  cajaR(c, 1380, 620, 36, 900, 10, '#2f4a3a'); cajaR(c, 1350, 590, 96, 60, 14, '#2f4a3a'); c.fillStyle = M.radial(c, 1398, 640, 120, [[0, 'rgba(255,240,200,0.6)'], [1, 'rgba(255,240,200,0)']]); c.fillRect(1270, 520, 260, 260);
  c.strokeStyle = 'rgba(40,90,30,0.6)'; c.lineWidth = 4; for (let k = 0; k < 260; k++) { const x = R() * 1800, y = 1200 + R() * 1100; if (y > 1560 && y < 1990) continue; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 16, y - 20 - R() * 20); c.stroke(); }
}, { blur: 4, niebla: 'rgba(235,245,240,0.22)', nieblaY: 0.45 });

const NIDO = () => M.fondo('nido', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1400, [[0, '#5a3524'], [1, '#8a5534']]); c.fillRect(0, 0, 1600, 1400);
  c.fillStyle = M.radial(c, 1150, 500, 700, [[0, 'rgba(255,200,120,0.55)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, 1600, 1400);
  cajaR(c, 1000, 250, 340, 460, 12, '#f2c88a'); c.fillStyle = '#ffe2b0'; c.fillRect(1030, 280, 280, 400); cajaR(c, 1160, 280, 14, 400, 2, '#c99a62'); cajaR(c, 1030, 470, 280, 14, 2, '#c99a62');
  c.fillStyle = 'rgba(255,220,150,0.12)'; c.beginPath(); c.moveTo(1030, 280); c.lineTo(1310, 280); c.lineTo(900, 1800); c.lineTo(200, 1800); c.fill();
  c.fillStyle = M.lineal(c, 0, 1400, 0, 2300, [[0, '#6a4028'], [1, '#4a2c1c']]); c.fillRect(0, 1400, 1600, 900);
  // canasta de mimbre con manta
  c.fillStyle = '#a8743e'; c.beginPath(); c.ellipse(760, 1780, 640, 230, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(80,45,20,0.5)'; c.lineWidth = 6; for (let k = -12; k < 13; k++) { c.beginPath(); c.moveTo(760 + k * 50, 1560); c.lineTo(760 + k * 54, 2000); c.stroke(); }
  c.fillStyle = '#e9d6c0'; c.beginPath(); c.ellipse(760, 1720, 560, 150, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,120,120,0.35)'; for (let k = 0; k < 9; k++) c.fillRect(260 + k * 120, 1590, 24, 260);
}, { blur: 6, niebla: 'rgba(255,210,160,0.15)' });

// ───────────── ayudas de escena ─────────────
// cojín del sofá en primer plano (para que el gato camine sobre algo delante de la persona)
const cojinDelante = (y = 1420) => M.pega(ui, M.cache('cojin', [500, y - 40, 1700, y + 420], 1.5, c => {
  M.pelaje(c, [[520, y - 10], [560, y - 34], [1640, y - 34], [1680, y - 10], [1680, y + 400], [520, y + 400]], { seed: 9, pelo: 0, textura: 2.5, claro: '#f2b48c', oscuro: '#7a3a20', sombra: 0.3,
    fill: c => M.lineal(c, 0, y - 34, 0, y + 400, [[0, '#e0946a'], [0.25, '#c97850'], [1, '#9a4d2e']]) });
  c.strokeStyle = 'rgba(90,40,20,0.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(1100, y - 30); c.lineTo(1100, y + 400); c.stroke(); }));
const fondoYCam = (f, cam, par = 0.75) => { M.pintaFondo(ui, f, cam, par); M.camara(ui, cam); };
const AVATAR = M.avatarGato(NAR, 'nar');
const paso = (t, vel = 5.6) => t * vel;              // fase del ciclo de pasos
const VEL = 268;                                        // px de mundo por segundo a escala 1.55
// Paseo por la sala: es la toma del loop (tp = t al inicio, tp = t − DUR al final)
function paseoSala(tp) {
  // en el empalme del loop (tp≈0) el gato frena casi hasta parar y sigue: así el último cuadro ≈ el primero
  const erf = z => { const s = Math.sign(z), x1 = Math.abs(z), k = 1 / (1 + 0.3275911 * x1); return s * (1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-x1 * x1)); };
  const recorrido = tp - 0.9 * 0.6 * Math.sqrt(PI) / 2 * erf(tp / 0.6), lento = 1 - 0.9 * Math.exp(-((tp / 0.6) ** 2));
  const f = SALA(), x = 840 + VEL * recorrido, cam = { x: 900, y: 1330, z: 1.0 };
  fondoYCam(f, cam);
  M.gato(ui, NAR, 'nar', { x, y: 1740, s: 1.75, dir: 1, fase: paso(recorrido), paso: lerp(0.35, 1, lento), cola: { ang: -1.95, curl: 0.7, sway: 0.1 }, expr: M.EXPR.normal }, tp + 100);
}

// ───────────── escenas ─────────────
// Cada escena: {desde: [línea, desfase], dibuja(t, e)} ; e.ini/e.fin se calculan.
const ESCENAS = [
  { a: 0, nombre: '0 · Paseo en la sala (loop)', dibuja: t => paseoSala(t) },
  { a: 2.3, nombre: '1 · La cola en la cara de la persona', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 1040 + k * 20, y: 1000, z: 1.45 + k * 0.05 }; fondoYCam(f, cam, 0.8);
      const tg = tPal(0, 'grosería'); M.persona(ui, PIEL, 'p', { x: 1110, y: 1060, s: 0.8, ojos: t > tg - 0.2 ? 0.0 : 1, mueca: t > tg - 0.2 ? 1 : 0, sonrisa: 0.4, mira: -0.6, cabezaRot: t > tg - 0.2 ? 0.06 : 0 }, t);
      cojinDelante();
      // el gato pasa por delante (de derecha a izquierda) y la cola le barre la cara
      const x = 1100 - 190 * k; M.gato(ui, NAR, 'nar', { x, y: 1420, s: 1.0, dir: -1, fase: paso(k, 5), paso: 0.8, cola: { ang: -1.85 + Math.sin(k * 3) * 0.1, curl: 0.9, sway: -0.3 + Math.sin(k * 2.6) * 0.25, largo: 300 } }, t);
    } },
  { a: () => tPal(0, 'saludando') - 0.55, nombre: '2 · Primer plano: te está saludando', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 980, y: 1180 - k * 10, z: 2.1 + k * 0.06 }; fondoYCam(f, cam, 0.7);
      const kf = suave(prog(t, tPal(0, 'saludando') - 0.1, tPal(0, 'saludando') + 0.3));
      M.gatoFrente(ui, NAR, 'nar', { x: 980, y: 1300, s: 0.95, expr: M.mezclaExpr(M.EXPR.curioso, M.EXPR.maullido, kf), giro: lerp(0.5, 0, kf), cabezaRot: Math.sin(k * 2) * 0.04 + 0.08 * kf, cola: 1 }, t);
      M.sinCamara(ui); M.ondas(ui, 760, 560, -2.3, t, kf);
    } },
  { a: 1, nombre: '3 · Cocina: cola bien arriba', dibuja(t, e) {
      const f = COCINA(), k = t - e.ini, x = 380 + VEL * 0.9 * k, cam = { x: 700 + 0.7 * (x - 380), y: 1350, z: 1.05 }; fondoYCam(f, cam);
      const pose = { x, y: 1760, s: 1.5, dir: 1, fase: paso(k), paso: 1, cola: { ang: -1.62, curl: 0.95, sway: -0.15 } };
      M.gato(ui, NAR, 'nar', pose, t);
      const ta = tPal(1, 'arriba'), base = M.gatoPunto(pose, -176, -258), punta = M.gatoPunto(pose, -150, -620);
      M.resaltar(ui, [[base[0] - 60, base[1] + 20], [base[0] - 70, punta[1] + 150], [punta[0] - 20, punta[1] - 40], [punta[0] + 100, punta[1] + 30], [base[0] + 50, base[1] - 120], [base[0] + 40, base[1] + 20]], prog(t, ta - 0.3, ta + 0.4), t);
      M.flecha(ui, punta[0] - 70, punta[1] + 60, 0.2, prog(t, ta, ta + 0.3), t);
    } },
  { a: () => tPal(1, 'espalda') - 0.6, nombre: '4 · Cocina: te da la espalda', dibuja(t, e) {
      const f = COCINA(), k = t - e.ini, cam = { x: 760 + k * 15, y: 1330, z: 1.3 + k * 0.04 }; fondoYCam(f, cam);
      M.gato(ui, NAR, 'nar', { x: 820, y: 1760, s: 1.5, dir: 1, fase: 0, paso: 0, cola: { ang: -1.6 + Math.sin(t * 2.5) * 0.05, curl: 1.0, sway: Math.sin(t * 1.7) * 0.15 },
        cabeza: 'frente', giro: -0.6, expr: M.EXPR.feliz, cabezaRot: -0.1, cabezaX: -10 }, t);
    } },
  { a: 2, nombre: '5 · Parque: dos gatos se acercan', dibuja(t, e) {
      const f = PARQUE(), k = t - e.ini, cam = { x: 900, y: 1380, z: 1.0 + k * 0.05 }; fondoYCam(f, cam);
      const d = lerp(520, 330, suave(prog(k, 0, 1.9)));
      M.gato(ui, GRIS, 'gris', { x: 900 - d, y: 1780, s: 1.05, dir: 1, fase: paso(k), paso: 1 - prog(k, 1.6, 2), cola: { ang: -1.8, curl: 0.7 } }, t);
      M.gato(ui, NAR, 'nar', { x: 900 + d, y: 1800, s: 1.1, dir: -1, fase: paso(k) + 1, paso: 1 - prog(k, 1.6, 2), cola: { ang: -1.8, curl: 0.7 } }, t);
    } },
  { a: 3, nombre: '6 · Se huelen la cara', dibuja(t, e) {
      const f = PARQUE(), k = t - e.ini, cam = { x: 900, y: 1470, z: 1.75 + k * 0.06 }; fondoYCam(f, cam);
      M.gato(ui, GRIS, 'gris', { x: 560, y: 1780, s: 1.05, dir: 1, fase: 0, paso: 0, cola: { ang: -1.8, curl: 0.7 }, expr: M.EXPR.curioso, cabezaRot: 0.08 }, t);
      M.gato(ui, NAR, 'nar', { x: 1245, y: 1800, s: 1.1, dir: -1, fase: 0, paso: 0, cola: { ang: -1.8, curl: 0.7 }, expr: M.EXPR.curioso, cabezaRot: 0.06 }, t);
      M.humo(ui, [[880, 1490], [900, 1450], [930, 1470]], t, { ancho: 22, fuerza: prog(k, 0.3, 0.8) * 0.8, onda: 8, hebras: 3 });
    } },
  { a: () => tPal(3, 'después') - 0.1, nombre: '7 · Y después, la cola', dibuja(t, e) {
      const f = PARQUE(), k = t - e.ini, cam = { x: 1060, y: 1400, z: 1.3 + k * 0.05 }; fondoYCam(f, cam);
      const nar = { x: 820, y: 1800, s: 1.1, dir: -1, fase: 0, paso: 0, cola: { ang: -1.55, curl: 0.9, sway: Math.sin(t * 2) * 0.1 }, expr: M.EXPR.normal };
      const gx = lerp(1480, 1300, suave(prog(k, 0, 0.8)));
      M.gato(ui, NAR, 'nar', nar, t);
      M.gato(ui, GRIS, 'gris', { x: gx, y: 1790, s: 1.05, dir: -1, fase: paso(k), paso: 1 - prog(k, 0.6, 0.9), cola: { ang: -1.9, curl: 0.6 }, expr: M.EXPR.curioso, cabezaRot: -0.25, cabezaY: 30 }, t);
      const base = M.gatoPunto(nar, -176, -250), narizG = M.gatoPunto({ x: gx, s: 1.05, dir: -1, y: 1790 }, 196 + 95, -192 - 128 + 40);
      M.humo(ui, [base, [lerp(base[0], narizG[0], 0.5), base[1] - 60], narizG], t, { ancho: 30, fuerza: prog(k, 0.5, 1.1), onda: 16 });
    } },
  { a: 4, nombre: '8 · Rayos X: glándulas', dibuja(t, e) {
      const f = PARQUE(), k = t - e.ini, cam = { x: 1040, y: 1430, z: 1.9 + k * 0.04 }; fondoYCam(f, cam);
      const nar = { x: 820, y: 1800, s: 1.1, dir: -1, fase: 0, paso: 0, cola: { ang: -1.55, curl: 0.9, sway: Math.sin(t * 2) * 0.1 } };
      M.gato(ui, NAR, 'nar', nar, t);
      const c0 = M.gatoPunto(nar, -150, -215), tg = tPal(4, 'glándulas'), th = tPal(4, 'huella');
      M.rayosX(ui, c0[0] + 10, c0[1] - 20, 230, prog(t, e.ini + 0.1, e.ini + 0.45), (c, r) => {
        // cadera y cola vistas por dentro (el gato mira a la izquierda: su cola queda a la derecha)
        c.fillStyle = 'rgba(90,140,235,0.28)'; c.beginPath(); c.ellipse(-150, 90, 230, 140, 0.1, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(40, 0); c.quadraticCurveTo(70, -120, 60, -260); c.lineTo(120, -260); c.quadraticCurveTo(130, -110, 110, 20); c.fill();
        M.neon(c, [[-r, -30], [-120, -50], [-20, -40], [60, -10]], '#7fb4ff', 5);
        M.neon(c, [[70, -10], [95, -120], [90, -250]], '#7fb4ff', 6);
        M.neon(c, [[-120, 20], [-60, 40], [0, 20], [30, -10]], '#9a8cff', 4, false, 0.8);
        M.neon(c, [[-60, 40], [-50, 130], [-70, 240]], '#4f7fd8', 5, false, 0.7);
        const kg = prog(t, tg - 0.2, tg + 0.3);
        for (const [gx, gy] of [[66, 42], [104, 46]]) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = M.radial(c, gx, gy, 46, [[0, M.alfa('#f2ddff', kg)], [0.3, M.alfa('#b06cff', 0.85 * kg)], [1, 'rgba(176,108,255,0)']]); c.fillRect(gx - 46, gy - 46, 92, 92); c.restore(); }
        M.humo(c, [[85, 40], [40, -20], [-30, -60], [-80, -70]], t, { ancho: 24, fuerza: kg * (1 - 0.6 * prog(t, th, th + 0.5)), onda: 12 });
        M.huella(c, -90, -60, 85, prog(t, th - 0.1, th + 0.7));
      });
      M.flecha(ui, c0[0] + 95, c0[1] + 25, PI * 0.75, prog(t, tg, tg + 0.3), t, 70);
    } },
  { a: 5, nombre: '9 · Así saben quién es quién', dibuja(t, e) {
      const f = PARQUE(), k = t - e.ini, cam = { x: 1260, y: 1460, z: 2.4 + k * 0.08 }; fondoYCam(f, cam);
      const kq = prog(t, L(5).ini + 0.1, L(5).ini + 0.5);
      M.gato(ui, GRIS, 'gris', { x: 1100, y: 1790, s: 1.05, dir: 1, fase: 0, paso: 0, cola: { ang: -1.9, curl: 0.6 }, expr: M.mezclaExpr(M.EXPR.curioso, M.EXPR.sorpresa, kq), cabezaRot: -0.05 }, t);
      const n = M.gatoPunto({ x: 1100, y: 1790, s: 1.05, dir: 1 }, 196 + 100, -192 - 128 + 18);
      M.humo(ui, [[n[0] + 300, n[1] - 60], [n[0] + 140, n[1] + 10], [n[0] + 10, n[1]]], t, { ancho: 22, fuerza: 1, onda: 10 });
      M.huella(ui, n[0] - 230, n[1] - 90, 70 * (1 + 0.1 * Math.sin(t * 4)), kq, '#c79bff');
    } },
  { a: 6, nombre: '10 · Te trata como a otro gato', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 980, y: 1060, z: 1.3 + k * 0.03 }; fondoYCam(f, cam, 0.8);
      const tg = tPal(6, 'otro');
      M.persona(ui, PIEL, 'p', { x: 1150, y: 1060, s: 0.8, ojos: 1, sonrisa: 0.6, mira: -0.8 }, t);
      cojinDelante(); const x = lerp(1450, 830, suave(prog(k, 0, 1.6)));
      M.gato(ui, NAR, 'nar', { x, y: 1420, s: 1.0, dir: -1, fase: paso(k, 5), paso: 1 - prog(k, 1.3, 1.7), cola: { ang: -1.75, curl: 0.9, sway: Math.sin(t * 2) * 0.12, largo: 290 }, cabeza: k > 1.6 ? 'frente' : 'perfil', giro: 0.5, expr: M.EXPR.feliz }, t);
      // la persona "vista por el gato": orejas y bigotes de gato de neón sobre su cabeza
      const kg = prog(t, tg - 0.1, tg + 0.35);
      if (kg > 0) { ui.save(); ui.globalAlpha = kg; ui.translate(1150, 1060 - 120 * 0.8); ui.scale(0.8, 0.8);
        M.neon(ui, [[-150, -150], [-160, -330], [-60, -250]], '#c3b0ff', 7); M.neon(ui, [[150, -150], [160, -330], [60, -250]], '#c3b0ff', 7);
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) M.neon(ui, [[s * 50, -30 + i * 14], [s * 130, -40 + i * 18], [s * 210, -40 + i * 26]], '#c3b0ff', 3);
        ui.restore(); }
    } },
  { a: () => tPal(6, 'invita') - 0.2, nombre: '11 · Te invita a conocer su olor', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 1060, y: 1040, z: 1.7 + k * 0.05 }; fondoYCam(f, cam, 0.8);
      const to = tPal(6, 'olor');
      M.persona(ui, PIEL, 'p', { x: 1150, y: 1060, s: 0.8, ojos: t > to ? 0.0 : 1, sonrisa: 0.8, mira: -0.8, cabezaRot: -0.04 }, t);
      cojinDelante(); const g = { x: 830, y: 1420, s: 1.0, dir: -1, fase: 0, paso: 0, cola: { ang: -1.75, curl: 0.9, sway: Math.sin(t * 2) * 0.12, largo: 290 }, cabeza: 'frente', giro: 0.5, expr: M.EXPR.feliz };
      M.gato(ui, NAR, 'nar', g, t);
      const b = M.gatoPunto(g, -178, -230); M.humo(ui, [b, [b[0] + 60, b[1] - 120], [1080, 1030], [1140, 1022]], t, { ancho: 26, fuerza: 0.8 * prog(k, 0.2, 0.7), onda: 14 });
    } },
  { a: 7, nombre: '12 · Esa parte tan delicada', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 700, y: 1450, z: 1.6 + k * 0.04 }; fondoYCam(f, cam);
      const g = { x: 1000, y: 1720, s: 1.55, dir: 1, fase: 0, paso: 0, cola: { ang: -1.6, curl: 0.95, sway: Math.sin(t * 2) * 0.1 }, cabeza: 'frente', giro: -0.6, expr: M.EXPR.feliz, cabezaRot: -0.05 };
      M.gato(ui, NAR, 'nar', g, t);
      const td = tPal(7, 'delicada'), c0 = M.gatoPunto(g, -176, -230);
      M.resaltar(ui, [[c0[0] - 60, c0[1] - 50], [c0[0] - 30, c0[1] - 110], [c0[0] + 60, c0[1] - 90], [c0[0] + 60, c0[1] + 20], [c0[0] - 10, c0[1] + 80], [c0[0] - 80, c0[1] + 50]], prog(t, td - 0.4, td + 0.3), t);
      M.flecha(ui, c0[0] - 90, c0[1] + 10, 0, prog(t, td, td + 0.3), t);
    } },
  { a: () => tPal(7, 'confianza') - 0.45, nombre: '13 · Pura confianza', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 900, y: 1090, z: 2.3 + k * 0.05 }; fondoYCam(f, cam, 0.7);
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1200, s: 0.95, expr: M.EXPR.feliz, giro: 0.1, cabezaRot: Math.sin(t * 1.5) * 0.05, cola: 1 }, t);
      M.sinCamara(ui); for (let i = 0; i < 6; i++) { const s = prog(t, e.ini + 0.3 + i * 0.25, e.ini + 1.8 + i * 0.25); if (s > 0 && s < 1) M.corazon(ui, 540 + Math.sin(i * 2.1) * 300, 1100 - s * 500, 1.6, M.alfa('#ff6f8f', Math.sin(PI * s))); }
    } },
  { a: 8, nombre: '14 · Recuerdo: gatito y mamá', dibuja(t, e) {
      const f = NIDO(), k = t - e.ini, cam = { x: 780, y: 1480, z: 1.3 + k * 0.04 }; fondoYCam(f, cam);
      M.gato(ui, MAMA, 'mama', { x: 1080, y: 1760, s: 1.1, dir: -1, fase: 0, paso: 0, echado: 1, cola: { ang: -0.2, curl: -0.5, sway: 0.2 }, expr: M.EXPR.feliz, cabezaY: 20 }, t);
      const x = lerp(380, 560, suave(prog(k, 0, 2))); M.gato(ui, gatito, 'gatito', { x, y: 1830, s: 0.6, dir: 1, fase: paso(k, 7), paso: 1 - prog(k, 1.8, 2.1), cabezaS: 1.35, cabezaX: -30, cabezaY: 30, cola: { ang: -1.7, curl: 0.4, ancho: 40, largo: 200 }, expr: M.EXPR.curioso }, t);
      M.sinCamara(ui); M.recuerdo(ui, 1);
    } },
  { a: () => tPal(8, 'levantaba') - 0.1, nombre: '15 · Mamá lo limpia', dibuja(t, e) {
      const f = NIDO(), k = t - e.ini, cam = { x: 800, y: 1570, z: 1.75 + k * 0.05 }; fondoYCam(f, cam);
      const lame = Math.max(0, Math.sin(t * 5.5));
      M.gato(ui, MAMA, 'mama', { x: 1080, y: 1760, s: 1.1, dir: -1, fase: 0, paso: 0, echado: 1, cola: { ang: -0.2, curl: -0.5, sway: 0.2 }, expr: M.EXPR.feliz, cabezaRot: 0.35 + lame * 0.1, cabezaY: 70 + lame * 12, cabezaX: -10, lengua: lame }, t);
      M.gato(ui, gatito, 'gatito', { x: 650, y: 1830, s: 0.6, dir: -1, fase: 0, paso: 0, cabezaS: 1.35, cabezaX: -30, cabezaY: 30, cola: { ang: -1.55 + Math.sin(t * 3) * 0.05, curl: 0.4, ancho: 40, largo: 200 }, cabeza: 'frente', giro: 0.4, expr: M.EXPR.feliz }, t);
      M.sinCamara(ui); M.recuerdo(ui, 1);
    } },
  { a: 9, nombre: '16 · No es falta de respeto: es un hola', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, th = tPal(9, 'hola'), cerca = t > th - 0.35, cam = cerca ? { x: 900, y: 1100, z: 2.0 + (t - th) * 0.06 } : { x: 900, y: 1250, z: 1.3 + k * 0.05 }; fondoYCam(f, cam, 0.7);
      const kh = suave(prog(t, th - 0.1, th + 0.25));
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1200, s: 0.95, expr: M.mezclaExpr(M.EXPR.normal, M.EXPR.maullido, kh), giro: lerp(0.3, 0, kh), cabezaRot: Math.sin(t * 1.4) * 0.04, cola: 1 }, t);
      M.sinCamara(ui); if (cerca) M.ondas(ui, 760, 610, -2.4, t, kh);
    } },
  { a: 10, nombre: '17 · Comenta y sígueme', dibuja(t, e) {
      const f = SALA(), k = t - e.ini, cam = { x: 900, y: 1180, z: 1.6 + k * 0.04 }; fondoYCam(f, cam, 0.7);
      const ts = tPal(10, 'sígueme');
      M.gatoFrente(ui, NAR, 'nar', { x: 900, y: 1250, s: 0.95, expr: t > ts + 0.6 ? M.EXPR.feliz : M.EXPR.curioso, giro: Math.sin(t * 1.2) * 0.2, cabezaRot: Math.sin(t * 1.4) * 0.04, cola: 1 }, t);
      M.sinCamara(ui);
    } },
  { a: () => DUR - 4.6, nombre: '18 · Paseo en la sala (vuelve al inicio)', dibuja: t => paseoSala(t - DUR) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : Number.isInteger(e.a) ? L(e.a).ini - 0.12 : e.a; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.22);
  if (t < L(10).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  // "Día 1" pequeño en pantalla al principio (no en la voz)
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.shadowColor = 'rgba(0,0,0,0.35)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · LO QUE TU GATO TE DICE', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(10, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 3.2, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
// precalentar cachés
[SALA, COCINA, PARQUE, NIDO].forEach(f => f());
window.listo = true;
