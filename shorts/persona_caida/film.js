// Cuerpo pintado · "Si cuando te estás quedando dormido sientes que te caes y das un brinco, no es un sueño cualquiera: es una falsa alarma."
// Usa motor.js (window.M). Aquí van escenarios, dibujos propios (cielo de caída, oficina, cocina, selva con primates, carro) y escenas.
// window.cuadro(t) es función pura del tiempo. Loop: empieza y termina con Lucas acostado en su cama, quedándose dormido, en la misma toma.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';

const LU = M.gente({ tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'pijama', color: '#4f6fb0' }, pantalon: { tipo: 'largo', color: '#3b4f86' }, ojos: '#3e2616' });
const LU_DIA = M.gente({ tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'camisa', color: '#e9e4d8' }, pantalon: { tipo: 'largo', color: '#2f3a52' }, ojos: '#3e2616' });
const AMIGA = M.gente({ tipo: 'mujer', piel: 'clara', pelo: { tipo: 'coleta', color: 'castaño_claro' }, ropa: { tipo: 'camiseta', color: '#d9824a' } });
const AVATAR = M.avatarHumano(LU, 'sonrisa');
const BOSTEZO = { ...M.EXPRH.dormido, ab: 1, o: 1, ceja: 0.5, cejaIn: 0.3, sonr: 0 };

// ───────────── subtítulos ─────────────
const SUBS = [
  'Si cuando te estás quedando *dormido* sientes que *te caes* y das un *brinco,* no es un sueño cualquiera: es una *falsa alarma.*',
  'Se llama *sacudida hípnica,* y le pasa a casi *siete de cada diez* personas.',
  'Es que, al dormirte, tu *cerebro* va *apagando* el cuerpo y los *músculos* se aflojan.',
  'Pero, al parecer, la parte que sigue *despierta* confunde esa *relajación* con una *caída.*',
  'Y dispara la *alarma:* todo el cuerpo se *tensa* de golpe.',
  'Te pasa más si estás muy *cansado,* *estresado* o tomaste *café* tarde.',
  'Una idea, *sin comprobar,* es que viene de los *primates* que dormían en los *árboles:* el brinco los *salvaba* de caerse.',
  'Es como un *copiloto* que se asusta y pisa el *freno.*',
  'Así que no es que te caigas: es tu cerebro *cuidándote.*',
  '*Sígueme* para entender tu cuerpo, porque esta noche, cuando te estés quedando *dormido…*',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };

// ───────────── escenarios ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const DORM = () => M.ESC.dormitorio();
// Cielo de sueño (para la caída): azul profundo, estrellas y nubes
const CIELO = () => M.fondo('cielo', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#0d1238'], [0.5, '#2a2a6e'], [1, '#5a3d86']]); c.fillRect(0, 0, 1600, 2300);
  c.fillStyle = M.radial(c, 800, 1150, 900, [[0, 'rgba(150,140,255,0.25)'], [1, 'rgba(150,140,255,0)']]); c.fillRect(0, 0, 1600, 2300);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,250,230,${0.4 + R() * 0.6})`; c.beginPath(); c.arc(R() * 1600, R() * 2300, 1.5 + R() * 3, 0, TAU); c.fill(); }
  for (let i = 0; i < 14; i++) { const x = R() * 1600, y = R() * 2300; for (let k = 0; k < 5; k++) M.mancha(c, x + (R() - 0.5) * 300, y + (R() - 0.5) * 80, 110 + R() * 90, 'rgba(190,180,255,0.20)'); }
}, { blur: 3, niebla: 'rgba(160,150,255,0.06)' });
// Fondo liso para el conteo de personas
const FILA = () => M.fondo('fila', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#1b2346'], [1, '#33295a']]); c.fillRect(0, 0, 1600, 2300);
  for (let i = 0; i < 40; i++) M.mancha(c, R() * 1600, R() * 2300, 40 + R() * 90, `rgba(${R() < 0.5 ? '255,200,120' : '140,160,255'},${0.08 + R() * 0.12})`);
}, { blur: 8, niebla: 'rgba(0,0,0,0)' });
// Oficina de noche: escritorio con monitor, ventana con ciudad
const OFICINA = () => M.fondo('oficina', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1650, [[0, '#1f3a44'], [1, '#2d4f58']]); c.fillRect(0, 0, 1600, 1650);
  cajaR(c, 860, 220, 620, 760, 10, '#16262c'); c.fillStyle = M.lineal(c, 0, 240, 0, 960, [[0, '#0b1330'], [1, '#283a6a']]); c.fillRect(880, 240, 580, 720);
  for (let x = 880; x < 1460; x += 64) { const h = 160 + R() * 360; c.fillStyle = '#121a36'; c.fillRect(x, 960 - h, 56, h); c.fillStyle = '#ffd98a'; for (let k = 0; k < 10; k++) if (R() < 0.5) c.fillRect(x + 8 + R() * 36, 960 - h + 20 + R() * (h - 40), 8, 12); }
  cajaR(c, 1164, 240, 12, 720, 2, '#16262c');
  // estante con carpetas
  cajaR(c, 120, 300, 520, 20, 4, '#5a4030'); cajaR(c, 120, 560, 520, 20, 4, '#5a4030');
  for (let k = 0; k < 9; k++) cajaR(c, 140 + k * 54, 300 - 150 - (k % 3) * 12, 44, 150 + (k % 3) * 12, 4, ['#c45a4a', '#3b6a9a', '#d9b45a', '#4f8a6a'][k % 4]);
  for (let k = 0; k < 7; k++) cajaR(c, 160 + k * 66, 560 - 170, 56, 170, 4, ['#e8e0c8', '#8a6a9a', '#3b6a9a'][k % 3]);
  // escritorio, monitor que brilla, lámpara
  cajaR(c, 60, 1300, 1480, 40, 8, '#6a4a34'); c.fillStyle = '#4f3626'; c.fillRect(90, 1340, 40, 310); c.fillRect(1470, 1340, 40, 310);
  cajaR(c, 900, 900, 520, 340, 16, '#1a1d24'); c.fillStyle = M.lineal(c, 0, 920, 0, 1220, [[0, '#9fd8ff'], [1, '#4f8fd8']]); c.fillRect(920, 920, 480, 300);
  c.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 8; k++) c.fillRect(950, 950 + k * 30, 120 + R() * 280, 10);
  cajaR(c, 1130, 1240, 60, 60, 6, '#1a1d24');
  c.fillStyle = M.radial(c, 1160, 1080, 700, [[0, 'rgba(140,200,255,0.35)'], [1, 'rgba(140,200,255,0)']]); c.fillRect(400, 400, 1300, 1300);
  for (let k = 0; k < 6; k++) { c.save(); c.translate(250 + k * 70, 1290 - k * 8); c.rotate((R() - 0.5) * 0.3); cajaR(c, -70, -10, 140, 14, 2, '#f2efe6'); c.restore(); }
  c.fillStyle = M.lineal(c, 0, 1650, 0, 2300, [[0, '#2a3036'], [1, '#1a1e22']]); c.fillRect(0, 1650, 1600, 650);
}, { blur: 6, niebla: 'rgba(120,180,220,0.08)' });
// Cocina de noche
const COCINA = () => M.fondo('cocina_noche', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1650, [[0, '#2c2a40'], [1, '#3e3a52']]); c.fillRect(0, 0, 1600, 1650);
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 4; for (let y = 760; y < 1200; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); }
  cajaR(c, 0, 200, 1600, 420, 0, '#4a4560'); for (let x = 20; x < 1600; x += 320) { c.strokeStyle = '#3a3550'; c.lineWidth = 8; c.strokeRect(x, 220, 290, 380); cajaR(c, x + 130, 560, 40, 10, 5, '#c9a05a'); }
  cajaR(c, 1000, 680, 420, 470, 12, '#5a5470'); c.fillStyle = M.lineal(c, 0, 700, 0, 1130, [[0, '#0e1430'], [1, '#2b3566']]); c.fillRect(1020, 700, 380, 430);
  c.fillStyle = '#f4efd8'; c.beginPath(); c.arc(1300, 800, 40, 0, TAU); c.fill(); c.fillStyle = '#121a40'; c.beginPath(); c.arc(1318, 790, 36, 0, TAU); c.fill();
  c.fillStyle = '#5a5470'; c.fillRect(1205, 700, 10, 430);
  cajaR(c, 0, 1200, 1600, 50, 0, '#8a6a4a'); c.fillStyle = '#5a5070'; c.fillRect(0, 1250, 1600, 400);
  for (let x = 0; x < 1600; x += 320) { c.strokeStyle = '#4a4060'; c.lineWidth = 6; c.strokeRect(x + 12, 1264, 296, 370); }
  cajaR(c, 200, 1090, 130, 110, 20, '#c9ccd2'); cajaR(c, 420, 1120, 220, 80, 14, '#2c2c30');
  c.fillStyle = M.radial(c, 500, 300, 900, [[0, 'rgba(255,200,120,0.30)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(0, 0, 1600, 1600);
  c.fillStyle = M.lineal(c, 0, 1650, 0, 2300, [[0, '#4a4050'], [1, '#2a2430']]); c.fillRect(0, 1650, 1600, 650);
  for (let y = 1650, h = 50; y < 2300; y += h, h *= 1.2) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(0, y, 1600, 3); }
}, { blur: 6, niebla: 'rgba(255,200,150,0.06)' });
// Selva al atardecer (árboles de fondo)
const SELVA = () => M.fondo('selva', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#f0a35a'], [0.35, '#e88a5a'], [0.6, '#7a6a7a'], [1, '#2a3a32']]); c.fillRect(0, 0, 1800, 2300);
  c.fillStyle = M.radial(c, 1200, 700, 500, [[0, 'rgba(255,240,190,1)'], [0.18, 'rgba(255,220,150,0.8)'], [1, 'rgba(255,220,150,0)']]); c.fillRect(600, 100, 1200, 1200);
  const copa = (x, y, r, col) => { c.fillStyle = col; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(x + (R() - 0.5) * r * 1.6, y + (R() - 0.5) * r * 0.8, r * (0.4 + R() * 0.4), 0, TAU); c.fill(); } };
  for (let x = -100; x < 1900; x += 220) { c.fillStyle = '#5a5a5a'; copa(x, 1000 + R() * 120, 200, ['#6a7a5a', '#5f7050'][Math.floor(R() * 2)]); }
  for (let x = 0; x < 1800; x += 300) { c.fillStyle = '#3a3a2a'; c.fillRect(x + 60, 1000, 40, 1300); }
  for (let x = -60; x < 1900; x += 260) copa(x, 1450 + R() * 100, 230, ['#3f5a3a', '#35503a', '#46603e'][Math.floor(R() * 3)]);
  c.fillStyle = M.lineal(c, 0, 1800, 0, 2300, [[0, '#2a3a2a'], [1, '#1a241c']]); c.fillRect(0, 1800, 1800, 500);
  for (let k = 0; k < 40; k++) { const x = R() * 1800; c.strokeStyle = 'rgba(40,70,40,0.8)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 40, 300 + R() * 300, x - 10, 500 + R() * 600); c.stroke(); }
}, { blur: 7, niebla: 'rgba(255,200,140,0.12)' });
const CALLE = () => M.ESC.calle();

// ───────────── ayudas ─────────────
const aPant = (cam, p) => [W / 2 + (p[0] - cam.x) * cam.z, H / 2 + (p[1] - cam.y) * cam.z];
const fondoYCam = (f, cam, par = 0.7) => { M.pintaFondo(ui, f, cam, par); M.camara(ui, cam); };
const temblor = (t, k, a = 14) => [Math.sin(t * 73) * a * k, Math.cos(t * 59) * a * k];
// cama: colchón con centro (CX, CY); Lucas acostado con la cadera en (HX, HY) y la cabeza en CAB
const CX = 900, CY = 1520, S = 0.82, HX = 956, HY = 1460, CAB = [HX - 458 * S, HY];
const MANTA = '#c9774f';
function acostado(t, pose = {}, o = {}) {
  M.cama(ui, CX, CY, { cubre: 0.62, manta: MANTA, ...o }, () => M.humano(ui, LU, { x: HX, y: HY, s: S, acostado: true, vista: 'perfil', expr: 'dormido', ...pose }, t));
}
// sentado en la cama mirando a la cámara, con la manta hasta la cintura
function sentado(t, pose = {}) {
  M.cama(ui, CX, CY, { cubre: 0.92, manta: MANTA }, () => { ui.save(); ui.beginPath(); ui.rect(-2000, -2000, 6000, 2000 + CY + 95); ui.clip();
    M.humano(ui, LU, { x: 620, y: CY + 30 + 307 * S, s: S, sentado: true, ...pose }, t); ui.restore(); });
}
const SENT_CAB = [620, CY + 30 + (307 - 958) * S + 0];   // centro aproximado de la cabeza sentado
// texto de neón (ej. "ZZZ", "?", "!")
function textoNeon(ctx, txt, x, y, tam, col, k = 1, rot = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(rebote(clamp(k)), rebote(clamp(k))); ctx.font = `800 ${tam}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 26; ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = `800 ${tam * 0.96}px Poppins`; ctx.fillText(txt, 0, 0); ctx.restore();
}
function zzz(ctx, x, y, t, k) { if (k <= 0) return; for (let i = 0; i < 3; i++) { const s = (t * 0.45 + i / 3) % 1; ctx.save(); ctx.globalAlpha = k * Math.sin(PI * s); textoNeon(ctx, 'z', x + s * 90 + Math.sin(s * 6 + i) * 14, y - s * 170, 40 + s * 40, '#9fb8ff'); ctx.restore(); } }
// rayas de velocidad (caída): en pantalla, suben
function rayasCaida(ctx, t, k) { if (k <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = (i * 197.3) % W, v = 1800 + (i % 5) * 400, y = H + 200 - ((t * v + i * 331) % (H + 600)), l = 120 + (i % 4) * 70;
    ctx.strokeStyle = `rgba(220,225,255,${0.35 * k})`; ctx.lineWidth = 3 + (i % 3) * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + l); ctx.stroke(); } ctx.restore(); }
// campana de alarma de neón
function campana(ctx, x, y, s, t, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * rebote(clamp(k)), s * rebote(clamp(k))); ctx.rotate(Math.sin(t * 38) * 0.22);
  M.neon(ctx, [[-70, 50], [-60, -10], [-50, -60], [-20, -90], [20, -90], [50, -60], [60, -10], [70, 50]], '#ff5a5a', 9);
  M.neon(ctx, [[-90, 52], [90, 52]], '#ff5a5a', 10); M.neon(ctx, [[0, -92], [0, -112]], '#ff5a5a', 8);
  ctx.fillStyle = '#ffd0d0'; ctx.beginPath(); ctx.arc(0, 74, 16, 0, TAU); ctx.fill(); ctx.restore();
  M.ondas(ctx, x - 90 * s, y - 20 * s, PI, t, k, '#ff7a7a'); M.ondas(ctx, x + 90 * s, y - 20 * s, 0, t, k, '#ff7a7a');
}
// cerebro con zonas que se apagan / quedan encendidas (dentro de rayos X)
function cerebroRX(c, r, t, { apagado = 0, despierta = 0, rojo = 0, corazon = 0 } = {}) {
  M.ANAT.cerebro(c, r, t);
  if (apagado > 0) { c.fillStyle = `rgba(6,12,32,${0.62 * apagado})`; c.fillRect(-r, -r, 2 * r, 2 * r); }
  if (despierta > 0) { const s = r / 200; c.save(); c.globalCompositeOperation = 'lighter'; const p = 0.75 + 0.25 * Math.sin(t * 9);
    c.fillStyle = M.radial(c, 40 * s, 120 * s, 90 * s, [[0, M.alfa('#fff3a0', despierta * p)], [0.4, M.alfa('#ffd632', 0.7 * despierta * p)], [1, 'rgba(255,214,50,0)']]); c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
  if (rojo > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = M.alfa('#ff3030', 0.45 * rojo * (0.6 + 0.4 * Math.sin(t * 22))); c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
  if (corazon > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = M.radial(c, 0, -20, r * 0.8, [[0, M.alfa('#ff8fb0', 0.6 * corazon)], [1, 'rgba(255,143,176,0)']]); c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    M.corazon(c, 0, -10, 4.2 * rebote(corazon) * (1 + 0.06 * Math.sin(t * 7)), M.alfa('#ff6f8f', 0.9)); }
}
// mono (primate) dormido sobre una rama: (x,y) = punto de apoyo sobre la rama; rodar 0..1 se resbala; brinco 0..1 despierta y se agarra
function mono(ctx, x, y, s, t, { rodar = 0, brinco = 0, seed = 0, dir = 1 } = {}) {
  const cafe = '#7a4a2a', osc = '#4f2c18', cara = '#e8c29a', despierto = brinco > 0.05;
  const salto = brinco > 0 ? -Math.sin(PI * clamp(brinco * 1.6)) * 30 : 0, resp = Math.sin(t * 2 + seed) * 3;
  ctx.save(); ctx.translate(x, y + salto); ctx.scale(s * dir, s); ctx.rotate(rodar * 0.55 * (1 - brinco));
  const ext = (a, b, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 + 20, b[0], b[1]); ctx.stroke(); };
  // cola colgando
  ctx.strokeStyle = osc; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, -50); ctx.bezierCurveTo(180, 40, 150 + Math.sin(t * 1.5 + seed) * 20, 200, 90, 240); ctx.stroke();
  // brazo y pierna colgando del lado lejano
  ext([-40, -40], [-30 + Math.sin(t + seed) * 6, 130], 22, osc); ext([70, -40], [80, 120], 24, osc);
  // cuerpo
  ctx.beginPath(); ctx.ellipse(20, -70 + resp * 0.3, 130, 72 + resp * 0.2, 0, 0, TAU); ctx.fillStyle = M.radial(ctx, -10, -110, 190, [[0, '#a06a40'], [0.6, cafe], [1, osc]]); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -50, 70, 40, 0, 0, TAU); ctx.fillStyle = 'rgba(232,194,154,0.35)'; ctx.fill();
  // cabeza
  const hx = -130, hy = -100 + (despierto ? -16 * clamp(brinco * 3) : 0);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + sx * 58, hy - 10, 22, 0, TAU); ctx.fillStyle = cafe; ctx.fill(); ctx.beginPath(); ctx.arc(hx + sx * 58, hy - 10, 12, 0, TAU); ctx.fillStyle = cara; ctx.fill(); }
  ctx.beginPath(); ctx.arc(hx, hy, 62, 0, TAU); ctx.fillStyle = M.radial(ctx, hx - 20, hy - 30, 90, [[0, '#a06a40'], [1, osc]]); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx - 4, hy + 10, 44, 40, 0, 0, TAU); ctx.fillStyle = cara; ctx.fill();
  ctx.strokeStyle = '#2a160c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const sx of [-1, 1]) { const ex = hx - 4 + sx * 18, ey = hy;
    if (despierto) { ctx.beginPath(); ctx.arc(ex, ey, 11, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(ex, ey + 1, 6, 0, TAU); ctx.fillStyle = '#1a0c06'; ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(ex, ey - 3, 9, 0.2, PI - 0.2); ctx.stroke(); } }
  ctx.beginPath(); if (despierto) { ctx.ellipse(hx - 4, hy + 30, 9, 11, 0, 0, TAU); ctx.fillStyle = '#4a1a10'; ctx.fill(); } else { ctx.arc(hx - 4, hy + 22, 10, 0.3, PI - 0.3); ctx.stroke(); }
  // brazo cercano: colgando o agarrado a la rama
  const kb = clamp(brinco * 2.5);
  ext([-60, -60], [lerp(-70, -120, kb), lerp(120, -10, kb)], 26, cafe);
  ctx.beginPath(); ctx.arc(lerp(-70, -120, kb), lerp(120, -10, kb), 18, 0, TAU); ctx.fillStyle = cara; ctx.fill();
  ext([90, -50], [lerp(110, 150, kb), lerp(110, -5, kb)], 28, cafe);
  ctx.restore();
  return [x + lerp(-70, -120, kb) * s * dir, y + salto + lerp(120, -10, kb) * s];
}
// rama gruesa en primer plano (nítida)
function rama(ctx, x0, x1, y, grosor = 60) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y - grosor * 0.4); ctx.bezierCurveTo((x0 + x1) / 2, y - grosor * 0.7, (x0 + x1) / 2, y - grosor * 0.2, x1, y - grosor * 0.3);
  ctx.lineTo(x1, y + grosor * 0.3); ctx.bezierCurveTo((x0 + x1) / 2, y + grosor * 0.4, (x0 + x1) / 2, y + grosor * 0.9, x0, y + grosor * 0.6); ctx.closePath();
  ctx.fillStyle = M.lineal(ctx, 0, y - grosor, 0, y + grosor, [[0, '#8a6040'], [0.5, '#5a3a24'], [1, '#3a2416']]); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 4; for (let x = x0 + 40; x < x1; x += 90) { ctx.beginPath(); ctx.moveTo(x, y - grosor * 0.2); ctx.quadraticCurveTo(x + 40, y, x + 70, y - grosor * 0.1); ctx.stroke(); }
  for (let k = 0; k < 6; k++) { const lx = x0 + (x1 - x0) * (k + 0.5) / 6, ly = y - grosor * 0.5; ctx.fillStyle = k % 2 ? '#4f7a3a' : '#3f6a30'; ctx.beginPath(); ctx.ellipse(lx, ly - 30, 60, 26, -0.5 + k * 0.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// carro visto de lado (mira a la derecha) con hueco de ventana; las personas se dibujan antes
function carro(ctx, x, y, t, rueda) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-620, 120); ctx.lineTo(-620, -60); ctx.quadraticCurveTo(-600, -120, -520, -130); ctx.lineTo(-330, -150); ctx.quadraticCurveTo(-220, -400, -80, -410);
  ctx.lineTo(220, -410); ctx.quadraticCurveTo(330, -400, 420, -170); ctx.lineTo(600, -140); ctx.quadraticCurveTo(660, -120, 660, -40); ctx.lineTo(660, 120); ctx.closePath();
  // ventana (hueco)
  ctx.moveTo(-270, -170); ctx.quadraticCurveTo(-190, -370, -70, -375); ctx.lineTo(210, -375); ctx.quadraticCurveTo(300, -360, 360, -170); ctx.closePath();
  ctx.fillStyle = M.lineal(ctx, 0, -410, 0, 120, [[0, '#e8605a'], [0.5, '#c8403a'], [1, '#8a2420']]); ctx.fill('evenodd');
  ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-270, -170); ctx.quadraticCurveTo(-190, -370, -70, -375); ctx.lineTo(210, -375); ctx.quadraticCurveTo(300, -360, 360, -170); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -375); ctx.lineTo(40, -170); ctx.stroke();
  cajaR(ctx, -60, -110, 90, 18, 9, '#2a2a30'); cajaR(ctx, 600, -100, 60, 40, 12, '#ffe9a8'); cajaR(ctx, -625, -90, 30, 50, 10, '#ff6a5a');
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-600, -120, 1240, 14);
  for (const wx of [-380, 420]) { ctx.save(); ctx.translate(wx, 110); ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fillStyle = '#1c1c22'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.fillStyle = '#b9bcc6'; ctx.fill();
    ctx.rotate(rueda); ctx.strokeStyle = '#6a6d78'; ctx.lineWidth = 10; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 50); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
// píldora de texto pequeño (etiqueta)
function etiqueta(ctx, txt, x, y, k, col = '#ffd632') {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = rebote(clamp(k)); ctx.scale(s, s); ctx.font = '800 38px Poppins'; const w = ctx.measureText(txt).width + 60;
  ctx.beginPath(); ctx.roundRect(-w / 2, -34, w, 68, 34); ctx.fillStyle = 'rgba(20,18,40,0.72)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 2); ctx.restore();
}
// diez personas para "siete de cada diez"
const DIEZ = [
  { tipo: 'mujer', piel: 'clara', pelo: { tipo: 'largo', color: 'rubio' }, ropa: { tipo: 'sueter', color: '#c0564a' } },
  { tipo: 'hombre', piel: 'morena', pelo: { tipo: 'rapado', color: 'negro' }, ropa: { tipo: 'camiseta', color: '#3f7f86' } },
  { tipo: 'mujer', piel: 'oscura', pelo: { tipo: 'rizado', color: 'negro' }, ropa: { tipo: 'vestido', color: '#d9a03a' } },
  { tipo: 'hombre', piel: 'clara', pelo: { tipo: 'corto', color: 'pelirrojo' }, ropa: { tipo: 'camisa', color: '#5a7ac8' }, gafas: true },
  { tipo: 'mujer', piel: 'canela', pelo: { tipo: 'coleta', color: 'castaño' }, ropa: { tipo: 'camiseta', color: '#8a5ab0' } },
  { tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'castaño' }, ropa: { tipo: 'sueter', color: '#4f8a5a' }, barba: true },
  { tipo: 'mujer', piel: 'morena', pelo: { tipo: 'largo', color: 'negro' }, ropa: { tipo: 'tirantes', color: '#e0707a' } },
  { tipo: 'hombre', piel: 'muy_oscura', pelo: { tipo: 'rapado', color: 'negro' }, ropa: { tipo: 'camiseta', color: '#e8b04a' } },
  { tipo: 'hombre', piel: 'clara', pelo: { tipo: 'calvo', color: 'canoso' }, ropa: { tipo: 'camisa', color: '#9a9aa8' }, barba: true },
  { tipo: 'mujer', piel: 'trigueña', pelo: { tipo: 'corto', color: 'castaño_claro' }, ropa: { tipo: 'sueter', color: '#3a6ab0' } },
].map(o => M.gente({ ...o, pantalon: { tipo: 'largo', color: '#2f3a52' } }));
const SIETE = [0, 2, 3, 5, 6, 7, 9];

// ───────────── la toma del loop ─────────────
// tp = t al inicio y t − DUR al final: todo es continuo en tp = 0, así el último cuadro ≈ el primero
function tomaLoop(tp, t) {
  const cam = { x: 820 + tp * 8, y: 1360, z: 1.32 + tp * 0.014 }; fondoYCam(DORM(), cam);
  const k = clamp(0.55 + tp * 0.12);
  acostado(t, { expr: M.mezclaExpr(M.EXPRH.normal, M.EXPRH.dormido, k) });
  M.sinCamara(ui);
}

// ───────────── escenas ─────────────
// a: línea (número) o tiempo (función); dibuja(t, e) con e.ini / e.fin
const ESCENAS = [
  { a: 0, nombre: '0 · Se está quedando dormido (loop)', dibuja: t => tomaLoop(t, t) },
  { a: () => tPal(0, 'sientes') - 0.1, nombre: '1 · Siente que cae', dibuja(t, e) {
      const k = t - e.ini, py = 1300 + k * 260, cam = { x: 800, y: py - 420 + 0 * k, z: 1.05 + k * 0.04 }; fondoYCam(CIELO(), { ...cam, y: 1150 - k * 120 }, 0.5); M.camara(ui, cam);
      const fl = Math.sin(t * 9), pose = { x: 800, y: py, s: 0.95, expr: 'sorpresa', brazos: { der: { mano: [150 + fl * 30, -250 + fl * 20], codo: [1, 0.6], tipo: 'abierta' }, izq: { mano: [150 - fl * 30, -240 - fl * 20], codo: [1, 0.6], tipo: 'abierta' } } };
      const cx = 800, cy = py - 520; ui.translate(cx, cy); ui.rotate(Math.sin(k * 1.8) * 0.16 - 0.05); ui.translate(-cx, -cy);
      M.humano(ui, LU, pose, t); M.sinCamara(ui); rayasCaida(ui, t, 1);
    } },
  { a: () => tPal(0, 'brinco') - 0.25, nombre: '2 · Da un brinco en la cama', dibuja(t, e) {
      const k = t - e.ini, tb = tPal(0, 'brinco'), kb = prog(t, tb - 0.05, tb + 0.35), sal = Math.sin(PI * kb) * 60;
      const [dx, dy] = temblor(t, (1 - prog(t, tb + 0.1, tb + 0.6)) * (kb > 0 ? 1 : 0), 12);
      const cam = { x: 760 + dx, y: 1400 + dy, z: 1.5 + k * 0.03 }; fondoYCam(DORM(), cam);
      acostado(t, { y: HY - sal, expr: kb > 0 ? 'sorpresa' : 'dormido' });
      M.sinCamara(ui); const pc = aPant(cam, CAB); if (kb > 0) { M.ondas(ui, pc[0] - 40, pc[1] - 120, -PI / 2 - 0.4, t, 1 - prog(t, tb + 0.9, tb + 1.3), '#ffe27a'); M.ondas(ui, pc[0] + 360, pc[1] - 110, -PI / 2 + 0.3, t, 1 - prog(t, tb + 0.9, tb + 1.3), '#ffe27a'); }
    } },
  { a: () => tPal(0, 'sueño') - 0.35, nombre: '3 · Sentado: falsa alarma', dibuja(t, e) {
      const k = t - e.ini, ta = tPal(0, 'alarma'), cam = { x: 640, y: 1120 - k * 10, z: 1.75 + k * 0.05 }; fondoYCam(DORM(), cam);
      sentado(t, { expr: t > ta - 0.3 ? M.mezclaExpr(M.EXPRH.sorpresa, M.EXPRH.pensativo, prog(t, ta + 0.5, ta + 1.1)) : 'sorpresa', brazos: k < 0.8 ? 'reposo' : { der: 'rascarse', izq: 'reposo' } });
      M.sinCamara(ui); const ka = prog(t, ta - 0.25, ta + 0.1); campana(ui, 790, 640, 0.9, t, ka);
      if (ka > 0) { ui.fillStyle = `rgba(255,40,40,${0.12 * ka * (0.5 + 0.5 * Math.sin(t * 20))})`; ui.fillRect(0, 0, W, H); }
    } },
  { a: 1, nombre: '4 · Se llama sacudida hípnica', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 900 + k * 25, y: 1380, z: 1.08 + k * 0.03 }; fondoYCam(DORM(), cam);
      const pulso = Math.max(0, Math.sin(k * 3.2)) ** 6, sal = pulso * 22;
      acostado(t, { y: HY - sal, expr: pulso > 0.3 ? 'sorpresa' : 'dormido' });
      const kr = prog(t, e.ini + 0.3, e.ini + 1.0);
      M.resaltar(ui, [[CAB[0] - 120, HY - 40], [CAB[0] - 60, HY - 150], [HX, HY - 190], [CX + 470, HY - 150], [CX + 500, HY + 40], [HX, HY + 120], [CAB[0] - 60, HY + 110]], kr, t);
      M.sinCamara(ui); const pc = aPant(cam, [HX, HY - 190]); M.flecha(ui, pc[0], pc[1] - 10, PI / 2, prog(t, e.ini + 0.7, e.ini + 1.0), t);
      // zigzag de neón: la sacudida
      const kz = pulso; if (kz > 0.05) { const p0 = aPant(cam, [CAB[0] + 40, HY - 230]); ui.save(); ui.globalAlpha = kz; M.neon(ui, [[p0[0], p0[1]], [p0[0] + 40, p0[1] - 50], [p0[0] + 80, p0[1]], [p0[0] + 120, p0[1] - 50], [p0[0] + 160, p0[1]]], '#ffe27a', 7); ui.restore(); }
    } },
  { a: () => tPal(1, 'siete') - 0.45, nombre: '5 · Siete de cada diez', dibuja(t, e) {
      const k = t - e.ini, ts = tPal(1, 'siete'), cam = { x: 540, y: 960 - k * 6, z: 1 + k * 0.012 }; fondoYCam(FILA(), cam, 0.3);
      DIEZ.forEach((q, i) => { const fila = i < 5 ? 0 : 1, col = i % 5, x = 160 + col * 190 + (fila ? 0 : 0), y = fila ? 1330 : 900;
        const j = SIETE.indexOf(i), kj = j >= 0 ? prog(t, ts + j * 0.13, ts + j * 0.13 + 0.25) : 0, hop = j >= 0 ? Math.sin(PI * kj) * 26 : 0;
        if (kj > 0) M.mancha(ui, x, y - 200, 170, `rgba(255,214,50,${0.38 * kj})`);
        ui.save(); if (j < 0) ui.globalAlpha = 1 - 0.45 * prog(t, ts + 0.9, ts + 1.2);
        M.humano(ui, q, { x, y: y - hop, s: 0.36, expr: kj > 0.3 ? 'sorpresa' : 'normal', brazos: kj > 0.3 ? 'cara' : 'reposo' }, t + i * 0.7); ui.restore(); });
      M.sinCamara(ui);
      const n = SIETE.filter((_, j) => t >= ts + j * 0.13).length; if (n > 0) textoNeon(ui, `${n} de 10`, 540, 1640, 120, '#ffd632', prog(t, ts, ts + 0.2));
    } },
  { a: 2, nombre: '6 · El cerebro apaga el cuerpo', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 640, y: 1400, z: 1.65 + k * 0.04 }; fondoYCam(DORM(), cam);
      acostado(t, {}); M.sinCamara(ui);
      const ta = tPal(2, 'apagando'), pc = aPant(cam, CAB);
      M.rayosX(ui, 560, 720, 250, prog(t, e.ini + 0.15, e.ini + 0.5), (c, r) => cerebroRX(c, r, t, { apagado: prog(t, ta - 0.2, ta + 0.8) }));
      M.flecha(ui, pc[0] + 20, pc[1] - 90, -PI / 2 + 0.2, prog(t, e.ini + 0.5, e.ini + 0.8), t, 70);
      zzz(ui, pc[0] + 60, pc[1] - 160, t, prog(t, ta, ta + 0.5));
    } },
  { a: () => tPal(2, 'músculos') - 0.4, nombre: '7 · Los músculos se aflojan', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 980 - k * 20, y: 1400, z: 1.2 + k * 0.03 }; fondoYCam(DORM(), cam);
      acostado(t, {});
      // línea de tensión sobre el cuerpo: de zigzag (tenso) a plana (relajado), y luces que se apagan de la cabeza a los pies
      const kr = suave(prog(k, 0.3, 1.8)), n = 15, pts = [];
      for (let i = 0; i <= n; i++) { const x = lerp(CAB[0] + 20, CX + 460, i / n), y = HY - 230 + (i % 2 ? -1 : 1) * 40 * (1 - kr) + Math.sin(t * 3 + i) * 3; pts.push([x, y]); }
      M.neon(ui, pts, M.mezclaColor('#ff6f8a', '#7fb4ff', kr), 7);
      for (let i = 0; i < 8; i++) { const x = lerp(CAB[0] + 40, CX + 420, i / 7), on = 1 - prog(k, 0.3 + i * 0.16, 0.5 + i * 0.16); M.mancha(ui, x, HY - 110, 40, `rgba(255,230,140,${0.15 + 0.7 * on})`); }
      M.sinCamara(ui);
    } },
  { a: 3, nombre: '8 · La parte que sigue despierta', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 600, y: 1420, z: 1.9 + k * 0.04 }; fondoYCam(DORM(), cam);
      acostado(t, {}); M.sinCamara(ui);
      const td = tPal(3, 'despierta');
      M.rayosX(ui, 540, 760, 270, prog(t, e.ini + 0.1, e.ini + 0.45), (c, r) => cerebroRX(c, r, t, { apagado: 1, despierta: prog(t, td - 0.2, td + 0.3) }));
      M.flecha(ui, 540 + 50 * 1.35, 760 + 120 * 1.35, PI * 0.8, prog(t, td, td + 0.3), t, 80);
    } },
  { a: () => tPal(3, 'confunde') - 0.25, nombre: '9 · Confunde relajarse con caer', dibuja(t, e) {
      const k = t - e.ini, tc = tPal(3, 'caída'), cae = prog(t, tc - 0.9, tc + 0.2), dy = cae * cae * 500 + k * 40;
      const cam = { x: 900, y: 1300 + dy * 0.6, z: 1.0 }; fondoYCam(CIELO(), { x: 800, y: 1150 - k * 80, z: 1 }, 0.4); M.camara(ui, cam);
      const cx = 900, cy = 1500 + dy; ui.translate(cx, cy); ui.rotate(-0.12 * cae + Math.sin(k * 2) * 0.04); ui.translate(-cx, -cy); ui.translate(0, dy);
      acostado(t, { expr: cae > 0.6 ? M.mezclaExpr(M.EXPRH.dormido, M.EXPRH.sorpresa, prog(t, tc - 0.1, tc + 0.3)) : 'dormido' });
      M.sinCamara(ui); rayasCaida(ui, t, cae); textoNeon(ui, '?', 300, 640, 150, '#ffd632', prog(t, e.ini + 0.3, e.ini + 0.6), Math.sin(t * 3) * 0.12);
    } },
  { a: 4, nombre: '10 · Dispara la alarma', dibuja(t, e) {
      const k = t - e.ini, ta = tPal(4, 'alarma'), cam = { x: 620, y: 1420, z: 1.85 + k * 0.05 }; fondoYCam(DORM(), cam);
      acostado(t, {}); M.sinCamara(ui);
      const kr = prog(t, ta - 0.2, ta + 0.2);
      M.rayosX(ui, 560, 780, 250, prog(t, e.ini + 0.05, e.ini + 0.35), (c, r) => cerebroRX(c, r, t, { apagado: 0.8, despierta: 1, rojo: kr }));
      campana(ui, 860, 520, 0.75, t, kr);
      if (kr > 0) { ui.fillStyle = `rgba(255,40,40,${0.14 * kr * (0.5 + 0.5 * Math.sin(t * 20))})`; ui.fillRect(0, 0, W, H); }
    } },
  { a: () => tPal(4, 'todo') - 0.15, nombre: '11 · Todo el cuerpo se tensa', dibuja(t, e) {
      const k = t - e.ini, tg = tPal(4, 'golpe'), kt = prog(t, tPal(4, 'tensa') - 0.1, tPal(4, 'tensa') + 0.2), sal = Math.sin(PI * kt) * 50;
      const [dx, dy] = temblor(t, kt * (1 - prog(t, tg + 0.3, tg + 0.8)), 10);
      const cam = { x: 900 + dx, y: 1380 + dy, z: 1.15 + k * 0.03 }; fondoYCam(DORM(), cam);
      acostado(t, { y: HY - sal, expr: kt > 0 ? 'escalofrio' : 'dormido' });
      M.resaltar(ui, [[CAB[0] - 120, HY - 40 - sal], [CAB[0] - 60, HY - 160 - sal], [HX, HY - 200 - sal], [CX + 470, HY - 160], [CX + 500, HY + 40], [HX, HY + 120], [CAB[0] - 60, HY + 110]], kt, t);
      M.sinCamara(ui);
      const a = aPant(cam, [CAB[0], HY - 200]), b = aPant(cam, [CX + 300, HY - 230]);
      M.flecha(ui, a[0], a[1], PI / 2, prog(t, tg - 0.2, tg + 0.1), t, 70); M.flecha(ui, b[0], b[1], PI / 2, prog(t, tg - 0.1, tg + 0.2), t, 70);
    } },
  { a: 5, nombre: '12 · Cansado', dibuja(t, e) {
      const k = t - e.ini, pose = { x: 800, y: 1800, s: 1, expr: M.mezclaExpr(M.EXPRH.dormido, BOSTEZO, Math.sin(PI * prog(k, 0.1, 1.3))), brazos: 'estirar' }, cam = M.encuadre(LU_DIA, pose, 'medio', { dy: -40 }); cam.z *= 1 + k * 0.04;
      fondoYCam(OFICINA(), cam); M.humano(ui, LU_DIA, pose, t); M.sinCamara(ui);
      zzz(ui, 720, 600, t, prog(k, 0.2, 0.5));
    } },
  { a: () => tPal(5, 'estresado') - 0.2, nombre: '13 · Estresado', dibuja(t, e) {
      const k = t - e.ini, pose = { x: 800, y: 1800, s: 1, expr: 'triste', brazos: 'cara' }, cam = M.encuadre(LU_DIA, pose, 'medio', { dx: 30, dy: -60 }); cam.z *= 1.08 + k * 0.05;
      fondoYCam(OFICINA(), cam); M.humano(ui, LU_DIA, pose, t); M.sinCamara(ui);
      // nube de garabatos de estrés
      const ks = prog(k, 0.1, 0.4); if (ks > 0) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 3 + t * 4, r = 60 + 30 * Math.sin(i * 1.7 + t * 6); pts.push([540 + Math.cos(a) * r * 1.6, 520 + Math.sin(a) * r * 0.7]); } ui.save(); ui.globalAlpha = ks; M.neon(ui, pts, '#ff6a6a', 5); ui.restore(); }
    } },
  { a: () => tPal(5, 'tomaste') - 0.15, nombre: '14 · Café tarde', dibuja(t, e) {
      const k = t - e.ini, taza = (c, q) => { cajaR(c, -38, -60, 76, 84, 12, '#f4efe6'); c.strokeStyle = '#f4efe6'; c.lineWidth = 10; c.beginPath(); c.arc(42, -20, 20, -1.2, 1.2); c.stroke(); c.fillStyle = '#5a3420'; c.fillRect(-32, -56, 64, 10); };
      const pose = { x: 760, y: 1800, s: 1, expr: 'sonrisa', brazos: 'sostener', objeto: taza }, cam = M.encuadre(LU_DIA, pose, 'medio', { dx: 80, dy: -30 }); cam.z *= 1 + k * 0.05;
      fondoYCam(COCINA(), cam); const P = M.humano(ui, LU_DIA, pose, t);
      M.humo(ui, [[P.manoDer[0], P.manoDer[1] - 70], [P.manoDer[0] + 20, P.manoDer[1] - 160], [P.manoDer[0] - 10, P.manoDer[1] - 250]], t, { col: '#ffffff', ancho: 18, fuerza: 0.6, onda: 10 });
      // reloj de pared (nítido): las 11 de la noche
      const rx = 1020, ry = 860; ui.beginPath(); ui.arc(rx, ry, 80, 0, TAU); ui.fillStyle = '#f4efe6'; ui.fill(); ui.lineWidth = 10; ui.strokeStyle = '#3a3550'; ui.stroke();
      ui.strokeStyle = '#2a2430'; ui.lineCap = 'round'; for (const [a, l, w] of [[-PI / 2 - PI / 6 - k * 0.02, 42, 9], [-PI / 2 + k * 0.6, 62, 5]]) { ui.lineWidth = w; ui.beginPath(); ui.moveTo(rx, ry); ui.lineTo(rx + Math.cos(a) * l, ry + Math.sin(a) * l); ui.stroke(); }
      M.sinCamara(ui); const pr = aPant(cam, [rx, ry]); M.flecha(ui, pr[0] - 90 * cam.z, pr[1], 0, prog(k, 0.3, 0.6), t, 70);
    } },
  { a: 6, nombre: '15 · Primates en los árboles', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 900, y: 1200 + k * 40, z: 1.0 + k * 0.02 }; fondoYCam(SELVA(), cam, 0.5);
      rama(ui, -200, 1300, 900, 70); mono(ui, 520, 870, 0.75, t, { seed: 1 }); rama(ui, 500, 2000, 1550, 80); mono(ui, 1180, 1515, 0.9, t, { seed: 2, dir: -1 });
      M.sinCamara(ui); etiqueta(ui, '¿IDEA SIN COMPROBAR?', 540, 470, prog(t, tPal(6, 'sin') - 0.1, tPal(6, 'sin') + 0.2));
    } },
  { a: () => tPal(6, 'primates') - 0.2, nombre: '16 · Duerme en la rama y se resbala', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 820, y: 1430, z: 1.5 + k * 0.05 }; fondoYCam(SELVA(), cam, 0.6);
      rama(ui, 0, 1700, 1550, 90); mono(ui, 860, 1515, 1.05, t, { seed: 2, dir: -1, rodar: suave(prog(k, 0.6, 2.6)) * 0.8 });
      M.sinCamara(ui); zzz(ui, 380, 820, t, 1 - prog(k, 1.6, 2.0));
    } },
  { a: () => tPal(6, 'brinco') - 0.2, nombre: '17 · El brinco lo salva', dibuja(t, e) {
      const k = t - e.ini, tb = tPal(6, 'brinco'), kb = prog(t, tb - 0.05, tb + 0.6), cam = { x: 860, y: 1450, z: 1.7 + k * 0.04 }; fondoYCam(SELVA(), cam, 0.6);
      rama(ui, 0, 1700, 1550, 90); const mano = mono(ui, 860, 1515, 1.05, t, { seed: 2, dir: -1, rodar: 0.8 * (1 - kb), brinco: kb });
      const ts = tPal(6, 'salvaba'); M.resaltar(ui, [[mano[0] - 60, mano[1] - 60], [mano[0] + 60, mano[1] - 60], [mano[0] + 70, mano[1] + 60], [mano[0] - 60, mano[1] + 70]], prog(t, ts - 0.2, ts + 0.3), t);
      M.sinCamara(ui); const pm = aPant(cam, mano); M.flecha(ui, pm[0] - 80, pm[1] + 40, 0.3, prog(t, ts, ts + 0.3), t, 70);
      M.ondas(ui, 540, 700, -PI / 2, t, Math.sin(PI * prog(t, tb, tb + 1.0)), '#ffe27a');
    } },
  { a: 7, nombre: '18 · Como un copiloto', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 820 + k * 30, y: 1350, z: 1.05 }; fondoYCam(CALLE(), { x: 400 + t * 260 % 800, y: 1250, z: 1.05 }, 0.9); M.camara(ui, cam);
      const ta = tPal(7, 'asusta'), ka = prog(t, ta - 0.1, ta + 0.2), bote = Math.sin(t * 13) * 3, cx = 820 + k * 30;
      M.humano(ui, AMIGA, { x: cx - 120, y: 1500 + bote, s: 0.62, vista: 'perfil', sentado: true, expr: 'normal', brazos: { der: { mano: [170, 20], codo: [0, 1], tipo: 'puño' } } }, t);
      M.humano(ui, LU_DIA, { x: cx + 100, y: 1520 + bote, s: 0.66, vista: 'perfil', sentado: true, expr: ka > 0 ? 'sorpresa' : 'sonrisa', brazos: ka > 0 ? { der: { mano: [220, -20], codo: [0, 1], tipo: 'abierta' } } : 'reposo', mira: ka > 0 ? [1, 0] : [0.5, 0] }, t);
      carro(ui, cx, 1560 + bote * 0.6, t, t * 12);
      M.sinCamara(ui);
    } },
  { a: () => tPal(7, 'pisa') - 0.25, nombre: '19 · Pisa un freno que no existe', dibuja(t, e) {
      const k = t - e.ini, tf = tPal(7, 'freno'), cam = { x: 960, y: 1260, z: 1.8 + k * 0.05 }; fondoYCam(CALLE(), { x: 400 + t * 260 % 800, y: 1250, z: 1.3 }, 0.9); M.camara(ui, cam);
      const cx = 820 + (tPal(7, 'pisa') - 0.25 - L(7).ini + 0.12) * 30, bote = Math.sin(t * 13) * 3;
      M.humano(ui, LU_DIA, { x: cx + 100, y: 1520 + bote, s: 0.66, vista: 'perfil', sentado: true, expr: 'sorpresa', brazos: { der: { mano: [220, -20], codo: [0, 1], tipo: 'abierta' } }, mira: [1, 0] }, t);
      carro(ui, cx, 1560 + bote * 0.6, t, t * 12); M.sinCamara(ui);
      const kp = prog(t, tf - 0.35, tf);
      M.rayosX(ui, 560, 1450, 220, prog(t, e.ini + 0.1, e.ini + 0.4), (c, r) => {
        // pedal imaginario (punteado) y pie que lo pisa
        c.save(); c.setLineDash([14, 12]); M.neon(c, [[40, 40], [110, -40]], '#ffd632', 8); M.neon(c, [[110, -40], [130, 120]], '#ffd632', 5); c.restore();
        c.save(); c.translate(lerp(-40, 30, kp), lerp(-90, -10, kp)); M.neon(c, [[-180, -120], [-120, -20], [-60, 30], [60, 40], [100, 20], [60, -10], [-60, -40], [-120, -130]], '#9fe0ff', 7, true); c.restore();
        textoNeon(c, '!', 120, -130, 80, '#ff7a7a', kp);
      });
    } },
  { a: 8, nombre: '20 · No es que te caigas', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 860 - k * 25, y: 1370, z: 1.12 + k * 0.04 }; fondoYCam(DORM(), cam);
      acostado(t, { expr: M.mezclaExpr(M.EXPRH.dormido, M.EXPRH.sonrisa, 0.35) }); M.sinCamara(ui);
      zzz(ui, aPant(cam, CAB)[0] + 30, aPant(cam, CAB)[1] - 150, t, prog(k, 0.2, 0.6));
    } },
  { a: () => tPal(8, 'cerebro') - 0.3, nombre: '21 · Tu cerebro cuidándote', dibuja(t, e) {
      const k = t - e.ini, tc = tPal(8, 'cuidándote'), cam = { x: 620, y: 1420, z: 1.8 + k * 0.04 }; fondoYCam(DORM(), cam);
      acostado(t, { expr: M.mezclaExpr(M.EXPRH.dormido, M.EXPRH.sonrisa, 0.5) }); M.sinCamara(ui);
      M.rayosX(ui, 560, 760, 260, prog(t, e.ini + 0.05, e.ini + 0.35), (c, r) => cerebroRX(c, r, t, { corazon: prog(t, tc - 0.3, tc + 0.2) }));
      for (let i = 0; i < 6; i++) { const s = prog(t, tc + i * 0.2, tc + 1.3 + i * 0.2); if (s > 0 && s < 1) M.corazon(ui, 560 + Math.sin(i * 2.1) * 300, 900 - s * 450, 1.6, M.alfa('#ff6f8f', Math.sin(PI * s))); }
    } },
  { a: 9, nombre: '22 · Sígueme', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 640, y: 1160, z: 1.55 + k * 0.03 }; fondoYCam(DORM(), cam);
      sentado(t, { expr: 'feliz', brazos: { der: 'saludar', izq: 'reposo' } }); M.sinCamara(ui);
    } },
  { a: () => tPal(9, 'porque') - 0.1, nombre: '23 · Esta noche…', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 600 + k * 10, y: 1420, z: 2.1 - k * 0.05 }; fondoYCam(DORM(), cam);
      acostado(t, { expr: M.mezclaExpr(M.EXPRH.sonrisa, M.EXPRH.normal, prog(k, 0, 1)) }); M.sinCamara(ui);
    } },
  { a: () => tPal(9, 'cuando') - 0.1, nombre: '24 · Se está quedando dormido (vuelve al inicio)', dibuja: t => tomaLoop(t - DUR, t) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : L(e.a).ini - 0.12; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.24);
  if (t < L(9).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.shadowColor = 'rgba(0,0,0,0.35)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · ENTIENDE TU CUERPO', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(9, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 3.2, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
[DORM, CIELO, FILA, OFICINA, COCINA, SELVA, CALLE].forEach(f => f());
console.log(window.ESCENAS.map(e => e.ini.toFixed(2) + " " + e.nombre).join("\n"));
window.listo = true;
