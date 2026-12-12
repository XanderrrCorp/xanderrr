// Cuerpo pintado · "Si se te arrugan los dedos en el agua, no es que se empapen: es tu cerebro poniéndoles llantas."
// Usa el motor de motor.js (window.M). Aquí va lo propio: escenarios (tina, rayos X, calle con lluvia, laboratorio, lavaplatos), mano en primer plano y escenas.
// window.cuadro(t) es función pura del tiempo. Loop: empieza y termina con la persona en la tina mirándose la mano.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';
const PIEL = M.PIELES.canela;
const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;

// ───────────── subtítulos ─────────────
const SUBS = [
  'Si se te *arrugan* los dedos en el agua, no es que se empapen: es tu cerebro poniéndoles *llantas.*',
  'Se llama *arrugamiento por inmersión,* y lo controlan tus *nervios.*',
  'Es que, tras un rato en el agua, los *vasos de sangre* bajo la yema se *encogen.*',
  'La yema se *desinfla* y la piel se pliega en *surcos.*',
  'Y la prueba: si el *nervio* del dedo está dañado, ese dedo *no se arruga.*',
  'Y solo pasa en las yemas de *manos y pies,* justo lo que usas para *agarrar* y pisar.',
  'En *2013,* en Newcastle, la gente movió *canicas mojadas* más rápido con los dedos arrugados.',
  'Al parecer, los surcos *sacan el agua,* como una *llanta* bajo la lluvia.',
  'Eso sí: otro estudio *no logró repetirlo,* y aún se *discute.*',
  'Así que no es piel empapada: es *agarre* para lo *mojado.*',
  '*Sígueme* para más secretos de tu cuerpo, y la próxima vez en la tina, *mírate los dedos.*',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };

// ───────────── escenarios ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const BANO = () => M.fondo('bano', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1500, [[0, '#2f5d63'], [1, '#3d7473']]); c.fillRect(0, 0, 1800, 1500);
  // azulejos
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 5; for (let y = 520; y < 1500; y += 110) for (let x = ((y / 110) % 2) * 55; x < 1800; x += 110) c.strokeRect(x, y, 110, 110);
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let k = 0; k < 60; k++) c.fillRect(Math.floor(R() * 16) * 110, 520 + Math.floor(R() * 9) * 110, 110, 110);
  cajaR(c, 0, 500, 1800, 26, 4, '#e3dccb');
  // luz cálida
  c.fillStyle = M.radial(c, 1150, 420, 800, [[0, 'rgba(255,214,160,0.32)'], [1, 'rgba(255,214,160,0)']]); c.fillRect(0, 0, 1800, 1500);
  // ventana esmerilada
  cajaR(c, 1080, 120, 460, 560, 14, '#efe6d2'); c.fillStyle = M.lineal(c, 0, 150, 0, 650, [[0, '#ffe7bd'], [1, '#f2c78f']]); c.fillRect(1110, 150, 400, 500);
  cajaR(c, 1302, 150, 14, 500, 2, '#efe6d2'); cajaR(c, 1110, 392, 400, 14, 2, '#efe6d2');
  c.fillStyle = '#6f9a62'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(1150 + k * 14, 640 - k * 22, 60, 16, -0.6 - k * 0.1, 0, TAU); c.fill(); }
  // repisa con toallas, frascos y velas
  cajaR(c, 140, 760, 620, 22, 4, '#c9a47a');
  [[170, 600, '#e98b6c'], [260, 640, '#f2e7d4'], [340, 620, '#9cc6c1']].forEach(([x, y, col]) => { cajaR(c, x, y, 80, 760 - y, 18, col); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x, y + 30, 80, 8); });
  [[460, 680, '#d97a8a'], [530, 650, '#f0c45a'], [600, 690, '#7fb2d9']].forEach(([x, y, col]) => { cajaR(c, x, y, 50, 760 - y, 10, col); cajaR(c, x + 14, y - 22, 22, 26, 4, '#3c3c40'); });
  for (const x of [700, 735]) { cajaR(c, x, 700, 26, 60, 4, '#f7f1e3'); c.fillStyle = M.radial(c, x + 13, 690, 50, [[0, 'rgba(255,200,120,0.9)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(x - 40, 640, 106, 100); }
  // toallero con toalla
  cajaR(c, 160, 1000, 500, 16, 8, '#bfb7a6'); cajaR(c, 240, 1010, 300, 360, 20, '#f0d9c2'); c.fillStyle = 'rgba(200,120,90,0.45)'; c.fillRect(240, 1300, 300, 26);
  // piso
  c.fillStyle = M.lineal(c, 0, 1500, 0, 2300, [[0, '#d8cdb8'], [1, '#b9ab92']]); c.fillRect(0, 1500, 1800, 800);
  for (let y = 1500, h = 50; y < 2300; y += h, h *= 1.25) { c.fillStyle = 'rgba(120,100,80,0.3)'; c.fillRect(0, y, 1800, 3); }
  c.fillStyle = M.lineal(c, 0, 1500, 0, 1640, [[0, 'rgba(30,20,10,0.35)'], [1, 'rgba(30,20,10,0)']]); c.fillRect(0, 1500, 1800, 140);
  // planta alta
  c.fillStyle = '#d9c3a3'; c.beginPath(); c.moveTo(1460, 1500); c.lineTo(1640, 1500); c.lineTo(1610, 1300); c.lineTo(1490, 1300); c.fill();
  c.fillStyle = '#4f7d45'; for (let k = 0; k < 14; k++) { c.beginPath(); c.ellipse(1550 + (R() - 0.5) * 200, 1150 - R() * 360, 90, 26, R() * PI, 0, TAU); c.fill(); }
}, { blur: 6, niebla: 'rgba(255,240,225,0.14)' });

// tina en primer plano (nítida) con espuma; y = borde superior
const tina = (ctx, x, y, t, w = 1500) => {
  M.pega(ctx, M.cache('tina' + w, [x - w / 2 - 40, y - 60, x + w / 2 + 40, y + 900], 1.3, c => {
    M.pelaje(c, [[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 30, y + 500], [x + w / 2 - 140, y + 760], [x - w / 2 + 140, y + 760], [x - w / 2 + 30, y + 500]], { seed: 21, pelo: 0, textura: 1.2, claro: '#ffffff', oscuro: '#8aa2a8', sombra: 0.25,
      fill: c => M.lineal(c, 0, y, 0, y + 760, [[0, '#ffffff'], [0.4, '#eef3f3'], [1, '#c2d0d2']]) });
    c.fillStyle = M.lineal(c, 0, y - 22, 0, y + 30, [[0, '#ffffff'], [1, '#d6e0e1']]); c.beginPath(); c.roundRect(x - w / 2 - 30, y - 22, w + 60, 52, 26); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = '#d8b46a'; c.beginPath(); c.ellipse(x + s * (w / 2 - 170), y + 790, 50, 34, 0, 0, TAU); c.fill(); }
  }));
  // espuma: burbujas que se mueven un poco
  const R = rng(5); ctx.save();
  for (let k = 0; k < 90; k++) { const bx = x - w / 2 + 40 + R() * (w - 80), by = y - 18 - R() * 70 * Math.sin(PI * (bx - x + w / 2) / w), r = 18 + R() * 34 + Math.sin(t * 1.3 + k) * 2;
    ctx.fillStyle = M.radial(ctx, bx - r * 0.3, by - r * 0.4, r * 1.2, [[0, '#ffffff'], [0.7, '#eef4f6'], [1, '#c9d9de']]); ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); }
  ctx.restore();
};

const CALLE = () => M.fondo('calle', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1300, [[0, '#0e1a2e'], [1, '#26344c']]); c.fillRect(0, 0, 1800, 1300);
  for (let x = -40; x < 1800; x += 170 + R() * 80) { const h = 400 + R() * 600; c.fillStyle = ['#18243a', '#1d2b44', '#141f33'][Math.floor(R() * 3)]; c.fillRect(x, 1250 - h, 160, h + 60);
    for (let wy = 1250 - h + 40; wy < 1200; wy += 70) for (let wx = x + 20; wx < x + 140; wx += 44) if (R() > 0.45) { c.fillStyle = R() > 0.5 ? 'rgba(255,200,120,0.75)' : 'rgba(170,210,255,0.5)'; c.fillRect(wx, wy, 24, 34); } }
  // faroles con halo
  for (const x of [250, 900, 1550]) { cajaR(c, x - 8, 520, 16, 760, 4, '#0b1220'); c.fillStyle = M.radial(c, x, 520, 260, [[0, 'rgba(255,214,150,0.85)'], [0.2, 'rgba(255,190,110,0.35)'], [1, 'rgba(255,190,110,0)']]); c.fillRect(x - 260, 260, 520, 520); }
  // asfalto mojado con reflejos
  c.fillStyle = M.lineal(c, 0, 1300, 0, 2300, [[0, '#1d2433'], [1, '#0f141f']]); c.fillRect(0, 1300, 1800, 1000);
  for (const x of [250, 900, 1550]) { c.fillStyle = M.lineal(c, 0, 1300, 0, 2200, [[0, 'rgba(255,200,120,0.45)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(x - 40, 1300, 80, 900); }
  c.fillStyle = 'rgba(255,255,255,0.7)'; for (let x = 0; x < 1800; x += 300) c.fillRect(x, 1780, 160, 14);
  for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(150,180,230,${0.1 + R() * 0.15})`; c.beginPath(); c.ellipse(R() * 1800, 1350 + R() * 900, 60 + R() * 120, 8 + R() * 10, 0, 0, TAU); c.fill(); }
}, { blur: 7, niebla: 'rgba(140,170,220,0.12)' });

const LAB = () => M.fondo('lab', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1350, [[0, '#dfe6e3'], [1, '#c9d5d1']]); c.fillRect(0, 0, 1800, 1350);
  // pizarra con gráfica
  cajaR(c, 200, 180, 900, 560, 12, '#8a8f8c'); cajaR(c, 220, 200, 860, 520, 6, '#f8faf8');
  c.strokeStyle = '#3a6fb0'; c.lineWidth = 8; c.beginPath(); c.moveTo(290, 640); c.lineTo(290, 260); c.moveTo(290, 640); c.lineTo(1020, 640); c.stroke();
  cajaR(c, 420, 420, 160, 220, 4, '#5aa0d8'); cajaR(c, 700, 330, 160, 310, 4, '#e98b6c');
  c.strokeStyle = '#c44'; c.lineWidth = 5; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(300 + k * 30, 240); c.lineTo(420 + k * 40, 240 + (k % 2) * 8); c.stroke(); }
  // estantes con frascos
  for (let k = 0; k < 3; k++) { const y = 300 + k * 260; cajaR(c, 1250, y, 480, 18, 3, '#9a8066');
    for (let x = 1270; x < 1700; x += 70 + R() * 30) { const h = 70 + R() * 110; cajaR(c, x, y - h, 46, h, 10, ['rgba(120,190,210,0.8)', 'rgba(230,200,120,0.8)', 'rgba(200,140,190,0.8)', 'rgba(150,210,150,0.8)'][Math.floor(R() * 4)]); } }
  c.fillStyle = M.radial(c, 900, 300, 900, [[0, 'rgba(255,255,240,0.35)'], [1, 'rgba(255,255,240,0)']]); c.fillRect(0, 0, 1800, 1350);
  // mesa
  c.fillStyle = M.lineal(c, 0, 1350, 0, 2300, [[0, '#f1f1ec'], [1, '#cfd2cc']]); c.fillRect(0, 1350, 1800, 950);
  c.fillStyle = M.lineal(c, 0, 1350, 0, 1450, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 1350, 1800, 100);
}, { blur: 6, niebla: 'rgba(255,255,255,0.15)' });

const COCINA = () => M.fondo('cocinaD', 1800, 2300, (c, R) => {
  c.fillStyle = '#e8d9bd'; c.fillRect(0, 0, 1800, 1400);
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 4; for (let y = 700; y < 1400; y += 70) for (let x = ((y / 70) % 2) * 70; x < 1800; x += 140) c.strokeRect(x, y, 140, 70);
  // ventana con jardín sobre el lavaplatos
  cajaR(c, 480, 160, 840, 640, 14, '#f7f2e6'); c.fillStyle = M.lineal(c, 0, 190, 0, 770, [[0, '#9fd0e8'], [1, '#e8f4e6']]); c.fillRect(510, 190, 780, 580);
  c.fillStyle = '#6fa060'; for (let k = 0; k < 18; k++) { c.beginPath(); c.arc(510 + R() * 780, 650 + R() * 140, 60 + R() * 60, 0, TAU); c.fill(); }
  cajaR(c, 892, 190, 16, 580, 2, '#f7f2e6');
  // plantitas en el alféizar
  for (const x of [560, 700, 1150]) { cajaR(c, x, 770, 90, 80, 10, '#c9774e'); c.fillStyle = '#4f8a45'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + 45 + (R() - 0.5) * 70, 740 - R() * 60, 34, 12, R() * PI, 0, TAU); c.fill(); } }
  // gabinetes arriba
  for (const x of [0, 1380]) { cajaR(c, x + 20, 80, 400, 520, 12, '#6f9a8f'); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 5; c.strokeRect(x + 50, 110, 340, 460); }
  // repisa con platos y tazas
  cajaR(c, 80, 1040, 330, 16, 3, '#8b5a3c'); for (let k = 0; k < 4; k++) { c.fillStyle = ['#f2ece0', '#e9b44c', '#7fb2d9', '#f2ece0'][k]; c.beginPath(); c.ellipse(130 + k * 80, 980, 38, 60, 0, 0, TAU); c.fill(); }
  // mesón
  c.fillStyle = '#3f3f46'; c.fillRect(0, 1380, 1800, 60); c.fillStyle = M.lineal(c, 0, 1440, 0, 2300, [[0, '#7a5638'], [1, '#5a3d27']]); c.fillRect(0, 1440, 1800, 860);
  c.fillStyle = M.radial(c, 900, 500, 1000, [[0, 'rgba(255,250,230,0.3)'], [1, 'rgba(255,250,230,0)']]); c.fillRect(0, 0, 1800, 2300);
}, { blur: 6, niebla: 'rgba(255,250,235,0.14)' });

// lavaplatos en primer plano (nítido) con agua y espuma; y = borde
const lavaplatos = (ctx, x, y, t) => {
  M.pega(ctx, M.cache('lava', [x - 760, y - 60, x + 760, y + 700], 1.3, c => {
    c.fillStyle = '#4a4a52'; c.beginPath(); c.roundRect(x - 760, y - 40, 1520, 90, 10); c.fill();
    M.pelaje(c, [[x - 620, y], [x + 620, y], [x + 600, y + 560], [x - 600, y + 560]], { seed: 31, pelo: 0, textura: 1.5, claro: '#ffffff', oscuro: '#5a6670', sombra: 0.3,
      fill: c => M.lineal(c, 0, y, 0, y + 560, [[0, '#c9d2d8'], [1, '#8f9aa3']]) });
    c.fillStyle = M.lineal(c, 0, y + 20, 0, y + 200, [[0, 'rgba(150,200,225,0.85)'], [1, 'rgba(110,170,200,0.9)']]); c.fillRect(x - 600, y + 30, 1200, 530);
  }));
  const R = rng(9); for (let k = 0; k < 40; k++) { const bx = x - 560 + R() * 1120, by = y + 40 + R() * 30, r = 14 + R() * 24 + Math.sin(t * 1.4 + k) * 2;
    ctx.fillStyle = M.radial(ctx, bx - r * 0.3, by - r * 0.4, r * 1.2, [[0, 'rgba(255,255,255,0.95)'], [1, 'rgba(210,230,240,0.85)']]); ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); }
};

// ───────────── mano en primer plano (palma hacia la cámara) ─────────────
// coords locales: muñeca en (0, 330), base de los dedos en y≈-10. k = arrugas (0..1), curl = dedos doblados (0..1)
const DEDOS = [{ x: -112, w: 66, l: 250, a: -0.10 }, { x: -38, w: 70, l: 285, a: -0.03 }, { x: 36, w: 68, l: 265, a: 0.03 }, { x: 104, w: 58, l: 205, a: 0.11 }];
const dedoPts = (d, f = 1, curl = 0) => { const w = d.w * f, l = d.l * (1 - 0.42 * curl); return [[-w / 2, 30], [-w / 2 * 0.99, -l * 0.5], [-w / 2 * 0.92, -l + w * 0.5], [-w * 0.3, -l + w * 0.1], [0, -l], [w * 0.3, -l + w * 0.1], [w / 2 * 0.92, -l + w * 0.5], [w / 2 * 0.99, -l * 0.5], [w / 2, 30]]; };
const rotPts = (pts, a, ox, oy) => pts.map(([x, y]) => [ox + x * Math.cos(a) - y * Math.sin(a), oy + x * Math.sin(a) + y * Math.cos(a)]);
const surcos = (c, d, curl, k, R) => {   // arrugas en la yema (coords del dedo)
  const l = d.l * (1 - 0.42 * curl), w = d.w;
  for (let j = 0; j < 7; j++) { const y = -l + w * 0.32 + j * (l * 0.42 - w * 0.3) / 6, amp = 4 + R() * 4;
    const pts = []; for (let i = 0; i <= 8; i++) { const x = lerp(-w * 0.42, w * 0.42, i / 8); pts.push([x, y + Math.sin(i * 1.7 + j * 2.3 + R()) * amp + (j % 2 ? 3 : -3) * Math.cos(i)]); }
    M.trazo(c, pts, false); c.strokeStyle = `rgba(140,70,70,${0.55 * k})`; c.lineWidth = 3.2; c.stroke();
    c.save(); c.translate(0, 3.5); M.trazo(c, pts, false); c.strokeStyle = `rgba(255,236,226,${0.55 * k})`; c.lineWidth = 2.2; c.stroke(); c.restore(); }
  for (let j = 0; j < 3; j++) { const x = (j - 1) * w * 0.22; M.trazo(c, [[x, -l + w * 0.25], [x + 3, -l + w * 0.6], [x - 2, -l + w * 1.0]], false); c.strokeStyle = `rgba(140,70,70,${0.4 * k})`; c.lineWidth = 2.5; c.stroke(); }
};
const manoCache = (q, arrugada, curl) => M.cache(`mano${arrugada}${curl}`, [-260, -330, 260, 400], 1.6, c => {
  const f = arrugada ? 0.93 : 1, pielF = (c, a, b) => M.lineal(c, 0, a, 0, b, arrugada ? [[0, '#f0c7b8'], [0.5, q.piel], [1, q.sombra]] : [[0, q.luz], [0.5, q.piel], [1, q.sombra]]);
  const op = { pelo: 0, textura: 0.8, claro: q.luz, oscuro: q.sombra, sombra: 0.22 };
  // pulgar
  M.pelaje(c, rotPts([[-36, 40], [-38, -90], [-28, -150], [0, -168], [28, -150], [38, -90], [40, 40]].map(([x, y]) => [x * f, y]), -0.75, -150, 170), { ...op, seed: 40, fill: c => pielF(c, -60, 220) });
  DEDOS.forEach((d, i) => { const ox = d.x, oy = -10, P = rotPts(dedoPts(d, f, curl), d.a, ox, oy);
    M.pelaje(c, P, { ...op, seed: 41 + i, fill: c => pielF(c, oy - d.l, oy + 40) });
    // pliegues de nudillo
    c.save(); c.translate(ox, oy); c.rotate(d.a); c.strokeStyle = 'rgba(150,80,60,0.35)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const fy of [0.33, 0.62]) { const y = -d.l * (1 - 0.42 * curl) * fy; c.beginPath(); c.moveTo(-d.w * 0.3, y); c.quadraticCurveTo(0, y + 6, d.w * 0.3, y); c.stroke(); }
    if (arrugada) surcos(c, d, curl, 1, rng(70 + i));
    c.restore(); });
  if (arrugada) { c.save(); c.translate(-150, 170); c.rotate(-0.75); surcos(c, { w: 76, l: 168 }, 0, 1, rng(90)); c.restore(); }
  // palma
  M.pelaje(c, [[-150, -20], [-60, -42], [40, -40], [140, -14], [160, 120], [120, 300], [60, 400], [-60, 400], [-130, 290], [-165, 150]], { ...op, seed: 50, fill: c => M.radial(c, 0, 90, 260, [[0, q.luz], [0.6, q.piel], [1, q.sombra]]) });
  c.strokeStyle = 'rgba(150,80,60,0.38)'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-150, 60); c.quadraticCurveTo(-20, 40, 130, 20); c.stroke(); c.beginPath(); c.moveTo(-140, 110); c.quadraticCurveTo(-20, 120, 60, 80); c.stroke(); c.beginPath(); c.moveTo(-100, 40); c.quadraticCurveTo(-80, 200, -20, 330); c.stroke();
  // cubrir la unión de los dedos con la palma
  for (const d of DEDOS) { c.fillStyle = M.radial(c, d.x, -10, d.w * 0.6, [[0, M.alfa(q.piel, 0.9)], [1, M.alfa(q.piel, 0)]]); c.fillRect(d.x - d.w, -10 - d.w, d.w * 2, d.w * 2); }
});
// mano: {x, y, s, rot, k (arrugas 0..1), curl, espejo}
const mano = (ctx, { x, y, s = 1, rot = 0, k = 0, curl = 0, espejo = false }) => {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(espejo ? -s : s, s);
  M.pega(ctx, manoCache(PIEL, 0, curl)); if (k > 0) { ctx.globalAlpha = clamp(k); M.pega(ctx, manoCache(PIEL, 1, curl)); }
  ctx.restore();
};
// punto en coords de mano → mundo
const manoPunto = ({ x, y, s = 1, rot = 0, espejo = false }, lx, ly) => { lx *= espejo ? -s : s; ly *= s; return [x + lx * Math.cos(rot) - ly * Math.sin(rot), y + lx * Math.sin(rot) + ly * Math.cos(rot)]; };
const yema = (pose, i) => { const d = DEDOS[i], l = d.l * (1 - 0.42 * (pose.curl || 0)) - d.w * 0.5, a = d.a; return manoPunto(pose, d.x + Math.sin(a) * l, -10 - Math.cos(a) * l); };

// gotas de agua que caen de la mano
const gotas = (ctx, x0, x1, y, t, n = 6) => { ctx.save(); for (let i = 0; i < n; i++) { const s = (t * 0.9 + i / n) % 1, x = lerp(x0, x1, ((i * 37) % n) / n), yy = y + s * s * 500;
  ctx.fillStyle = `rgba(200,230,255,${0.8 * (1 - s)})`; ctx.beginPath(); ctx.ellipse(x, yy, 7, 11, 0, 0, TAU); ctx.fill(); } ctx.restore(); };
// lluvia
const lluvia = (ctx, t, n = 120, col = 'rgba(190,210,255,0.45)') => { const R = rng(3); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) { const x = R() * 1300 - 100, v = 1600 + R() * 600, y = ((R() * 2200 + t * v) % 2200) - 150; ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 50); } ctx.stroke(); ctx.restore(); };
// llanta de perfil: dibujo de la banda (surcos) que gira
const llanta = (ctx, x, y, r, t, k) => {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#16171b'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.rotate(t * 3); ctx.strokeStyle = '#2c2e35'; ctx.lineWidth = 16; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)); ctx.lineTo(Math.cos(a + 0.08) * (r - 50), Math.sin(a + 0.08) * (r - 50)); ctx.stroke(); }
  ctx.fillStyle = M.radial(ctx, -r * 0.15, -r * 0.15, r * 0.62, [[0, '#d9dde4'], [0.7, '#9aa2ad'], [1, '#5c636e']]); ctx.beginPath(); ctx.arc(0, 0, r * 0.58, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a515c'; for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate((i / 5) * TAU); ctx.beginPath(); ctx.ellipse(0, -r * 0.34, r * 0.09, r * 0.17, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#2a2e35'; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, TAU); ctx.fill(); ctx.restore();
  ctx.restore();
  // chorros de agua que salen por los surcos (k)
  if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const s = (t * 1.6 + i / 14) % 1, a = -0.2 - s * 0.9, d = r + s * 220;
      ctx.fillStyle = `rgba(160,210,255,${0.7 * k * (1 - s)})`; ctx.beginPath(); ctx.arc(x - Math.cos(a) * d * 0.95 - 20, y + r - 30 - Math.sin(-a) * s * 240, 8 + 10 * (1 - s), 0, TAU); ctx.fill(); }
    ctx.restore(); }
};
// banda de llanta vista de frente (rectángulo con surcos) para comparar con la yema
const banda = (ctx, x, y, w, h, t, k) => { ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fillStyle = '#1b1c21'; ctx.fill(); ctx.clip();
  const off = (t * 220) % 120; ctx.strokeStyle = '#3a3d45'; ctx.lineWidth = 18; for (let yy = -h / 2 - 120 + off; yy < h / 2 + 120; yy += 120) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(-w * 0.1, yy + 50); ctx.lineTo(w * 0.1, yy + 50); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  ctx.fillStyle = '#0d0e11'; for (const xx of [-w * 0.22, w * 0.22]) ctx.fillRect(xx - 10, -h / 2, 20, h);
  ctx.restore(); };

// ───────────── persona en la tina ─────────────
const fondoYCam = (f, cam, par = 0.75) => { M.pintaFondo(ui, f, cam, par); M.camara(ui, cam); };
const persona = (o, t) => M.persona(ui, PIEL, 'p', o, t);
// toma de la tina: la persona mira su mano levantada. kArr = arrugas, sorpresa = 0..1
function tomaTina(t, cam, { kArr = 1, sorpresa = 0, manoY = 0 } = {}) {
  const f = BANO(); fondoYCam(f, cam, 0.75);
  persona({ x: 900, y: 1290, s: 0.95, ojos: 1 + sorpresa * 0.25, sonrisa: lerp(0.4, 0.1, sorpresa), mira: 0.7, cabezaRot: 0.06 }, t);
  tina(ui, 900, 1420, t);
  const pose = { x: 1180, y: 1180 + manoY + Math.sin(t * 1.2) * 6, s: 0.62, rot: -0.15 + Math.sin(t * 0.9) * 0.03, k: kArr };
  mano(ui, pose); gotas(ui, pose.x - 50, pose.x + 60, pose.y + 230, t, 4);
  return pose;
}

// ───────────── escenas ─────────────
const ESCENAS = [
  { a: 0, nombre: '0 · Tina: mira sus dedos (loop)', dibuja: t => tomaTina(t, { x: 980, y: 1180, z: 1.25 + Math.sin(t * 0.4) * 0.02 }) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : Number.isInteger(e.a) ? L(e.a).ini - 0.12 : e.a; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

const AVATAR = (ctx, x, y, r) => { ctx.save(); ctx.translate(x, y + r * 0.1); ctx.scale(r / 260, r / 260); mano(ctx, { x: 0, y: -40, s: 0.75, k: 1 }); ctx.restore(); };
window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.22);
  if (t < L(10).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.shadowColor = 'rgba(0,0,0,0.35)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · LO QUE TU CUERPO HACE SOLO', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(10, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 3.2, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
[BANO, CALLE, LAB, COCINA].forEach(f => f());
window.listo = true;
