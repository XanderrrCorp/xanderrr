// Cuerpo pintado · "Si estornudas cuando sales al sol, no estás enfermo: tus cables están cruzados." (reflejo fótico del estornudo)
// Usa el motor de motor.js (window.M). Aquí va lo propio: escenarios (calle con sol, entrada oscura, parque, cabina, taller), diagramas y escenas.
// window.cuadro(t) es función pura del tiempo. Loop: empieza y termina con Leo caminando por la calle soleada en la misma posición.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';
const rng = M.rng;

// ───────────── subtítulos ─────────────
const SUBS = [
  'Si *estornudas* cuando sales al sol, no estás enfermo: tus *cables* están *cruzados.*',
  'Se llama *reflejo fótico* del estornudo.',
  'Es que el *nervio del ojo* pasa muy cerca del nervio que siente la *nariz.*',
  'Cuando la *luz* te pega de golpe, el ojo manda una *señal* muy fuerte…',
  '…y parte de ella, al parecer, se *cuela* en el cable de la *nariz.*',
  'Tu *cerebro* cree que algo te *pica,* y estornudas.',
  'Le pasa a entre *una de cada diez* y *una de cada tres* personas.',
  'Y se *hereda:* lo más probable es que a tu *papá* o a tu *mamá* también.',
  'Para un *piloto* es un riesgo: un estornudo con el sol de frente es *un segundo sin ver.*',
  'Es como dos *cables pelados* juntos: la *chispa* salta al otro.',
  'Así que no es *alergia:* es un *cruce de cables.*',
  '*Sígueme* para entender tu cuerpo, y la próxima vez que salgas al sol, *recuerda:*',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };

// ───────────── personajes ─────────────
const LEO = M.gente({ tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'camiseta', color: '#2f8a8a' }, pantalon: { tipo: 'largo', color: '#3a4566' }, ojos: '#4a2c18' });
const PAPA = M.gente({ tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'canoso' }, ropa: { tipo: 'camisa', color: '#6f8fc0' }, pantalon: { tipo: 'largo', color: '#5a4a3a' }, barba: true, gafas: true });
const MAMA = M.gente({ tipo: 'mujer', piel: 'canela', pelo: { tipo: 'coleta', color: 'castaño' }, ropa: { tipo: 'sueter', color: '#c0564a' }, pantalon: { tipo: 'largo', color: '#34405e' } });
const PILOTO = M.gente({ tipo: 'mujer', piel: 'morena', pelo: { tipo: 'coleta', color: 'negro' }, ropa: { tipo: 'camisa', color: '#e9edf2' }, pantalon: { tipo: 'largo', color: '#2a3550' } });
const GENTE = [
  ['mujer', 'clara', 'largo', 'rubio', 'vestido', '#d9a23c'], ['hombre', 'oscura', 'rapado', 'negro', 'camiseta', '#c0564a'], ['mujer', 'morena', 'rizado', 'negro', 'sueter', '#5a8a5a'],
  ['hombre', 'canela', 'corto', 'castaño', 'camisa', '#7a6ab0'], ['mujer', 'trigueña', 'coleta', 'castaño_claro', 'camiseta', '#3f7fbf'], ['hombre', 'clara', 'corto', 'pelirrojo', 'sueter', '#4a5a6a'],
  ['mujer', 'muy_oscura', 'rizado', 'negro', 'tirantes', '#e07a5a'], ['hombre', 'trigueña', 'corto', 'negro', 'camiseta', '#e0b040'], ['mujer', 'canela', 'largo', 'castaño', 'camisa', '#8ab0c0'],
].map(([tipo, piel, pt, pc, rt, rc], i) => M.gente({ tipo, piel, pelo: { tipo: pt, color: pc }, ropa: { tipo: rt, color: rc }, pantalon: { tipo: i % 3 ? 'largo' : 'corto', color: ['#34405e', '#5a4a3a', '#2a2a30'][i % 3] }, barba: i === 5, gafas: i === 3 }));
const AVATAR = M.avatarHumano(LEO, 'sonrisa');
const EH = M.EXPRH, mez = M.mezclaExpr;
const ENTRECERRAR = { ...EH.normal, ap: 0.35, apretar: 0.3, ceja: -0.1, cejaIn: 0.5, sonr: 0, nariz: 0.3 };
// expresión del estornudo en dos tiempos: "aaa…" (k 0→1) y "¡chú!" (después de tch)
const exprEstornudo = (t, t0, tch) => t < tch ? mez(EH.normal, EH.estornudo, suave(prog(t, t0, tch))) : mez(EH.estornudo, { ...EH.estornudo, ap: 0, ab: 0.35, o: 0.2, incl: 0.12, my: 0.4 }, suave(prog(t, tch, tch + 0.12))) ;

// ───────────── escenarios ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const CALLE = () => M.ESC.calle();
const PLAZA = () => M.ESC.calle({ clave: 'b' });
const ENTRADA = () => M.fondo('entrada', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1650, [[0, '#2a2230'], [1, '#3a2e36']]); c.fillRect(0, 0, 1600, 1650);
  c.strokeStyle = 'rgba(255,255,255,0.04)'; c.lineWidth = 5; for (let x = 0; x < 1600; x += 120) { c.beginPath(); c.moveTo(x, 900); c.lineTo(x, 1650); c.stroke(); }
  cajaR(c, 0, 880, 1600, 20, 3, '#4a3c40');
  // perchero con abrigos y sombrero
  cajaR(c, 160, 420, 320, 22, 6, '#6a4a34'); [[190, '#7a3a3a'], [290, '#3a5a7a'], [390, '#c9a45a']].forEach(([x, col]) => { cajaR(c, x - 10, 440, 20, 30, 4, '#c9a45a'); cajaR(c, x - 50, 470, 100, 420, 40, col); });
  c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(240, 400, 90, 20, 0, 0, TAU); c.fill(); cajaR(c, 190, 330, 100, 75, 20, '#2a2a30');
  // cuadro y espejo
  cajaR(c, 620, 380, 300, 380, 150, '#6a5040'); cajaR(c, 640, 400, 260, 340, 130, '#4a5a70'); c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.ellipse(720, 500, 40, 100, 0.3, 0, TAU); c.fill();
  // marco de la puerta (derecha); la luz se pinta aparte
  cajaR(c, 1120, 300, 420, 1360, 10, '#5a4038'); cajaR(c, 1150, 330, 360, 1330, 6, '#1a1418');
  // tapete y piso
  c.fillStyle = M.lineal(c, 0, 1650, 0, 2300, [[0, '#4a3428'], [1, '#2a1c16']]); c.fillRect(0, 1650, 1600, 650);
  for (let y = 1650, h = 40; y < 2300; y += h, h *= 1.2) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, y, 1600, 3); }
  // lamparita tenue
  c.fillStyle = M.radial(c, 760, 200, 500, [[0, 'rgba(255,190,120,0.25)'], [1, 'rgba(255,190,120,0)']]); c.fillRect(200, 0, 1200, 900);
}, { blur: 6, niebla: 'rgba(120,90,110,0.08)' });
const PARQUE = () => M.fondo('parqueS', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1300, [[0, '#6fb4e6'], [1, '#d6eef7']]); c.fillRect(0, 0, 1600, 1300);
  c.fillStyle = M.radial(c, 1300, 240, 460, [[0, 'rgba(255,252,220,1)'], [0.15, 'rgba(255,240,180,0.9)'], [1, 'rgba(255,240,180,0)']]); c.fillRect(700, 0, 900, 900);
  for (let i = 0; i < 4; i++) { const x = R() * 1200; M.mancha(c, x, 220 + R() * 300, 130, 'rgba(255,255,255,0.85)'); M.mancha(c, x + 100, 240 + R() * 200, 100, 'rgba(255,255,255,0.75)'); }
  const arbol = (x, y, r, col) => { c.fillStyle = '#5a4030'; c.fillRect(x - 14, y, 28, 300); c.fillStyle = col; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x + (R() - 0.5) * r * 1.2, y - R() * r * 0.8, r * (0.45 + R() * 0.35), 0, TAU); c.fill(); } };
  for (let x = -60; x < 1700; x += 170) arbol(x, 1080 + R() * 60, 170, ['#4f8d45', '#5a9a4c', '#447a3e'][Math.floor(R() * 3)]);
  c.fillStyle = M.lineal(c, 0, 1300, 0, 2300, [[0, '#86c060'], [0.5, '#6aa84a'], [1, '#56903c']]); c.fillRect(0, 1300, 1600, 1000);
  c.fillStyle = '#e2cfa4'; c.beginPath(); c.moveTo(0, 1640); c.quadraticCurveTo(800, 1560, 1600, 1640); c.lineTo(1600, 1960); c.quadraticCurveTo(800, 1880, 0, 1960); c.fill();
  // banca y flores
  cajaR(c, 1080, 1420, 380, 26, 6, '#8a5a34'); cajaR(c, 1080, 1370, 380, 24, 6, '#9a6a3c'); cajaR(c, 1100, 1446, 16, 90, 4, '#2f2f2f'); cajaR(c, 1420, 1446, 16, 90, 4, '#2f2f2f');
  for (let k = 0; k < 60; k++) { c.fillStyle = ['#ffd04f', '#ff8fb0', '#ffffff', '#ff6f5a'][k % 4]; c.beginPath(); c.arc(R() * 1600, 1340 + R() * 260, 6 + R() * 6, 0, TAU); c.fill(); }
}, { blur: 5, niebla: 'rgba(255,250,230,0.16)' });
const CIELO = () => M.fondo('cielo', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#3f86d0'], [0.55, '#a9d4ef'], [0.62, '#e8f2f4'], [1, '#7aa0b8']]); c.fillRect(0, 0, 1800, 2300);
  c.fillStyle = M.radial(c, 1450, 500, 700, [[0, 'rgba(255,255,235,1)'], [0.12, 'rgba(255,245,200,0.95)'], [1, 'rgba(255,240,190,0)']]); c.fillRect(600, 0, 1200, 1300);
  for (let i = 0; i < 14; i++) { const x = R() * 1800, y = 1100 + R() * 450; for (let k = 0; k < 4; k++) M.mancha(c, x + k * 70, y + (R() - 0.5) * 40, 110 + R() * 60, 'rgba(255,255,255,0.8)'); }
  c.fillStyle = 'rgba(90,120,150,0.5)'; c.fillRect(0, 1500, 1800, 800);
}, { blur: 5, niebla: 'rgba(255,255,255,0.10)' });
const TALLER = () => M.fondo('taller', 1600, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1400, [[0, '#3c4a50'], [1, '#56666a']]); c.fillRect(0, 0, 1600, 1400);
  // tablero perforado con herramientas
  cajaR(c, 150, 300, 1300, 800, 10, '#b88a5a'); c.fillStyle = 'rgba(70,40,20,0.45)'; for (let x = 190; x < 1430; x += 50) for (let y = 340; y < 1080; y += 50) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
  cajaR(c, 260, 400, 40, 300, 10, '#c44a3a'); cajaR(c, 245, 380, 70, 70, 10, '#6a6e78'); cajaR(c, 420, 420, 30, 260, 8, '#e0b040'); cajaR(c, 560, 380, 200, 60, 20, '#3a6a9a');
  c.strokeStyle = '#d9822b'; c.lineWidth = 22; c.beginPath(); c.arc(1000, 600, 150, 0, TAU); c.stroke(); c.strokeStyle = '#3a8a4a'; c.beginPath(); c.arc(1240, 650, 110, 0, TAU); c.stroke();
  c.fillStyle = M.radial(c, 800, 200, 700, [[0, 'rgba(255,230,180,0.35)'], [1, 'rgba(255,230,180,0)']]); c.fillRect(0, 0, 1600, 1400);
  // mesa de trabajo
  c.fillStyle = '#7a5236'; c.fillRect(0, 1350, 1600, 70); c.fillStyle = M.lineal(c, 0, 1420, 0, 2300, [[0, '#9c6c46'], [1, '#6a4428']]); c.fillRect(0, 1420, 1600, 880);
  for (let y = 1420, h = 50; y < 2300; y += h, h *= 1.2) { c.fillStyle = 'rgba(60,35,20,0.3)'; c.fillRect(0, y, 1600, 3); }
}, { blur: 6, niebla: 'rgba(255,240,220,0.10)' });

// ───────────── ayudas ─────────────
const fondoYCam = (f, cam, par = 0.75) => { M.pintaFondo(ui, f, cam, par); M.camara(ui, cam); };
// resplandor de sol en pantalla (k = fuerza), con rayos que giran despacio
const sol = (x, y, k, t) => { if (k <= 0) return; ui.save(); ui.globalCompositeOperation = 'lighter';
  ui.fillStyle = M.radial(ui, x, y, 900, [[0, `rgba(255,250,215,${0.85 * k})`], [0.12, `rgba(255,236,170,${0.55 * k})`], [0.5, `rgba(255,210,140,${0.14 * k})`], [1, 'rgba(255,200,120,0)']]); ui.fillRect(x - 900, y - 900, 1800, 1800);
  ui.translate(x, y); ui.rotate(t * 0.08); for (let i = 0; i < 12; i++) { ui.rotate(TAU / 12); ui.fillStyle = M.lineal(ui, 0, 0, 0, 900, [[0, `rgba(255,245,200,${0.16 * k})`], [1, 'rgba(255,245,200,0)']]); ui.beginPath(); ui.moveTo(-18, 0); ui.lineTo(18, 0); ui.lineTo(70, 900); ui.lineTo(-70, 900); ui.fill(); }
  ui.restore(); };
// gotitas del estornudo que salen de (x,y) hacia el ángulo a (k: 0..1 tiempo desde el ¡chú!)
const rocio = (x, y, a, k, esc = 1, abre = 0.9) => { if (k <= 0 || k >= 1) return; const R = rng(77); ui.save();
  for (let i = 0; i < 40; i++) { const da = (R() - 0.5) * abre, v = (250 + R() * 500) * esc, d = v * (1 - (1 - k) ** 2), r = (3 + R() * 7) * esc;
    ui.fillStyle = `rgba(210,235,255,${0.85 * (1 - k)})`; ui.beginPath(); ui.arc(x + Math.cos(a + da) * d, y + Math.sin(a + da) * d + k * k * 80 * esc, r, 0, TAU); ui.fill(); }
  ui.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; ui.lineWidth = 5 * esc; ui.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const da = (i - 3) * 0.16 * abre / 0.9, r0 = 60 * esc + k * 140 * esc; ui.beginPath(); ui.moveTo(x + Math.cos(a + da) * r0, y + Math.sin(a + da) * r0); ui.lineTo(x + Math.cos(a + da) * (r0 + 70 * esc), y + Math.sin(a + da) * (r0 + 70 * esc)); ui.stroke(); }
  ui.restore(); };
// texto "¡ACHÚ!" que salta
const achu = (x, y, k, tam = 92) => { if (k <= 0 || k >= 1) return; const s = rebote(clamp(k * 3)); ui.save(); ui.translate(x, y); ui.rotate(-0.12); ui.scale(s, s); ui.globalAlpha = 1 - prog(k, 0.7, 1);
  ui.font = `800 ${tam}px Poppins`; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.lineWidth = 14; ui.strokeStyle = '#2a2100'; ui.strokeText('¡ACHÚ!', 0, 0); ui.fillStyle = '#ffd632'; ui.fillText('¡ACHÚ!', 0, 0); ui.restore(); };
const pildora = (ctx, x, y, txt, k, { col = '#ffd632', tinta = '#2a2100', tam = 46, tache = 0 } = {}) => { if (k <= 0) return; const s = rebote(k); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `800 ${tam}px Poppins`; const w = ctx.measureText(txt).width + tam * 1.1, h = tam * 1.6; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.fillStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 3);
  if (tache > 0) { ctx.strokeStyle = '#e2343a'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 10, h * 0.3); ctx.lineTo(lerp(-w / 2 + 10, w / 2 - 10, tache), lerp(h * 0.3, -h * 0.3, tache)); ctx.stroke(); }
  ctx.restore(); };
// rayo eléctrico entre a y b (zigzag que cambia 20 veces por segundo)
const chispa = (ctx, a, b, t, k, col = '#fff3a0', ancho = 5) => { if (k <= 0) return; const R = rng(1 + Math.floor(t * 20)), pts = [a];
  for (let i = 1; i < 7; i++) { const u = i / 7, nx = -(b[1] - a[1]), ny = b[0] - a[0], d = Math.hypot(nx, ny) || 1, o = (R() - 0.5) * 0.35 * d; pts.push([lerp(a[0], b[0], u) + nx / d * o, lerp(a[1], b[1], u) + ny / d * o]); }
  pts.push(b); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
  for (const [w, al, c] of [[ancho * 4, 0.25, col], [ancho * 1.8, 0.6, col], [ancho * 0.6, 1, '#ffffff']]) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = M.alfa(c[0] === '#' ? c : '#ffffff', al * k); ctx.lineWidth = w; ctx.stroke(); }
  M.mancha(ctx, b[0], b[1], 40 * ancho / 5, `rgba(255,250,200,${0.8 * k})`); ctx.restore(); };
// punto que viaja por una curva (pulso de señal)
const pulso = (ctx, pts, s, col, r = 22) => { if (s <= 0 || s >= 1) return; const P = M.curva(pts, false, 12), p = P[Math.floor(s * (P.length - 1))]; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  M.mancha(ctx, p[0], p[1], r * 2.4, M.alfa(col, 0.9)); M.mancha(ctx, p[0], p[1], r, 'rgba(255,255,255,0.95)'); ctx.restore(); };

// ── diagrama de la cabeza por dentro (de perfil, mirando a la derecha). Coords locales del círculo de rayos X (r≈380).
const N_OJO = [[150, -70], [90, -64], [20, -50], [-50, -30], [-110, -10]];        // nervio óptico: del ojo hacia atrás
const N_NAR = [[200, 40], [130, 30], [60, 0], [-10, -12], [-70, 20], [-120, 70]];  // trigémino: de la nariz hacia atrás
const PUNTO_CRUCE = [-20, -24];
const cabezaXR = (c, r, t, { kOjo = 1, kNar = 1, sOjo = -1, sNar = -1, salto = 0, brilloNar = 0, cerebro = 0.5 } = {}) => { const s = r / 380; c.save(); c.scale(s, s);
  // silueta de la cabeza
  c.fillStyle = 'rgba(120,170,255,0.12)'; const sil = [[-260, 180], [-300, 40], [-280, -120], [-200, -240], [-60, -300], [80, -290], [190, -220], [235, -120], [240, -40], [300, 40], [300, 70], [250, 90], [245, 140], [225, 175], [200, 220], [130, 260], [40, 250], [-40, 330], [-140, 340], [-200, 260]];
  M.trazo(c, M.curva(sil, true, 8)); c.fill(); M.neon(c, sil, '#9cc4ff', 5, true, 0.8);
  // cerebro
  M.neon(c, [[-240, -60], [-220, -170], [-120, -250], [20, -262], [150, -200], [190, -110], [150, -60], [60, -80], [-40, -70], [-160, -20], [-230, -10]], '#ff9ad5', 5, true, cerebro);
  for (const p of [[[-180, -120], [-120, -170], [-60, -130], [0, -190]], [[-60, -110], [20, -140], [100, -120]], [[-200, -60], [-130, -80], [-70, -60]]]) M.neon(c, p, '#ffb6e3', 3, false, cerebro * 0.8);
  // ojo
  c.fillStyle = 'rgba(80,170,255,0.25)'; c.beginPath(); c.arc(170, -72, 38, 0, TAU); c.fill(); M.neon(c, Array.from({ length: 16 }, (_, i) => [170 + Math.cos(i / 16 * TAU) * 38, -72 + Math.sin(i / 16 * TAU) * 38]), '#8fd0ff', 4, true);
  c.fillStyle = '#050a1a'; c.beginPath(); c.arc(196, -72, 13, 0, TAU); c.fill();
  // nariz por dentro
  M.neon(c, [[230, -70], [262, 10], [300, 52]], '#ffc0a0', 4, false, 0.6 + brilloNar);
  if (brilloNar > 0) { c.save(); c.globalCompositeOperation = 'lighter'; M.mancha(c, 240, 40, 90 + 20 * Math.sin(t * 20), `rgba(255,190,120,${0.7 * brilloNar})`); c.restore(); }
  // nervios
  M.neon(c, N_OJO, '#6fc8ff', 9, false, 0.25 + 0.75 * kOjo);
  M.neon(c, N_NAR, '#ffd640', 9, false, 0.25 + 0.75 * kNar);
  pulso(c, N_OJO, sOjo, '#8fd8ff'); pulso(c, N_NAR, sNar, '#ffe070');
  chispa(c, [PUNTO_CRUCE[0] + 4, PUNTO_CRUCE[1] - 14], [PUNTO_CRUCE[0] + 2, PUNTO_CRUCE[1] + 18], t, salto, '#fff3a0', 6);
  c.restore(); };
const XR_A_MUNDO = (cx, cy, r, p) => [cx + p[0] * r / 380, cy + p[1] * r / 380];

// cable pelado (de izquierda a derecha si dir=1), punta de cobre en (x,y)
const cable = (ctx, x, y, dir, col, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.lineCap = 'round'; ctx.strokeStyle = M.mezclaColor(col, '#000000', 0.4); ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.bezierCurveTo(-400, 0, -500, 200, -900, 260); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 52; ctx.stroke(); ctx.strokeStyle = M.mezclaColor(col, '#ffffff', 0.45); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-100, -12); ctx.bezierCurveTo(-400, -14, -500, 186, -900, 246); ctx.stroke();
  // hilos de cobre
  for (let i = 0; i < 7; i++) { const yy = (i - 3) * 6; ctx.strokeStyle = i % 2 ? '#e0904a' : '#f2b06a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-95, yy); ctx.quadraticCurveTo(-40, yy * 1.4, 0, yy * 2.2 + Math.sin(i * 3) * 4); ctx.stroke(); }
  ctx.restore(); };

// ───────────── tomas reutilizables ─────────────
// Paseo por la calle soleada: es la toma del loop (tp = t al inicio, tp = t − DUR al final)
function paseo(tp) {
  // en el empalme del loop (tp≈0) Leo frena casi hasta parar y sigue: así el último cuadro ≈ el primero
  const erf = z => { const s = Math.sign(z), x1 = Math.abs(z), k = 1 / (1 + 0.3275911 * x1); return s * (1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-x1 * x1)); };
  const rec = tp - 0.92 * 0.6 * Math.sqrt(PI) / 2 * erf(tp / 0.6), lento = 1 - 0.92 * Math.exp(-((tp / 0.6) ** 2));
  const x = 640 + rec * 190, pose = { x, y: 1800, s: 1, vista: 'perfil', dir: 1, paso: lerp(0.3, 1, lento), fase: rec * 7, expr: mez(EH.normal, ENTRECERRAR, 0.35), mira: [0.6, -0.2] };
  const cam = { x: x + 140, y: 1240, z: 1.22 };
  fondoYCam(CALLE(), cam, 0.7); M.humano(ui, LEO, pose, tp + 100); M.sinCamara(ui);
  sol(920, 280, 0.75, tp + 100);
}
// cámara con la cabeza en la altura de pantalla hy
const camMedio = (q, pose, z, hy = 760, dx = 0) => { const c = M.encuadre(q, pose, 'cara'); return { x: pose.x + dx, y: c.y + (960 - hy) / z, z }; };
// Leo de frente en la calle (medio plano)
function leoCalle(t, k, { expr = 'normal', brazos = 'reposo', zoom = 1, dx = 0, dy = 0, cabezaRot = 0, mira } = {}) {
  const pose = { x: 800, y: 1800, expr, brazos, cabezaRot, mira }, cam = camMedio(LEO, pose, 1.75 * zoom * (1 + k * 0.025), 760 + dy, dx);
  fondoYCam(CALLE(), cam, 0.7); const p = M.humano(ui, LEO, pose, t); M.sinCamara(ui); return { p, cam };
}
const aPantalla = (cam, p) => [W / 2 + (p[0] - cam.x) * cam.z, H / 2 + (p[1] - cam.y) * cam.z];

// ───────────── escenas ─────────────
const tEnf = tPal(0, 'enfermo'), tCab = tPal(0, 'cables'), tPica = tPal(5, 'estornudas');
const ESCENAS = [
  { a: 0, nombre: '0 · Paseo al sol (loop)', dibuja: t => paseo(t) },
  { a: 1.85, nombre: '1 · Cara al sol: ¡achú!', dibuja(t, e) {
      const k = t - e.ini, tch = tEnf - 0.05;
      const pose = { x: 800, y: 1800, vista: '34', expr: exprEstornudo(t, e.ini + 0.1, tch), mira: [0.7, -0.5], cabezaRot: t > tch ? 0.1 : -0.05 * prog(t, e.ini, tch) };
      const cam = M.encuadre(LEO, pose, 'cara', { dx: -40, dy: 40 }); cam.z *= 0.95 + k * 0.03; if (t > tch) { cam.x += Math.sin(t * 70) * 6 * (1 - prog(t, tch, tch + 0.4)); }
      fondoYCam(CALLE(), cam, 0.6); const p = M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      sol(1000, 260, lerp(0.6, 1.1, prog(t, e.ini, tch)), t);
      const n = aPantalla(cam, [p.cabeza[0] + 70, p.cabeza[1] + 30]); rocio(n[0], n[1], 0.25, prog(t, tch, tch + 0.9), 1.2); achu(760, 620, prog(t, tch, tch + 1.2));
    } },
  { a: () => tCab - 0.45, nombre: '2 · Rayos X: cables cruzados', dibuja(t, e) {
      const k = t - e.ini; const { p, cam } = leoCalle(t, k, { expr: mez(EH.normal, EH.sorpresa, 0.4), zoom: 0.95, dy: 60 });
      sol(1000, 200, 0.5, t);
      const c0 = aPantalla(cam, p.cabeza); const kc = prog(t, tCab - 0.1, tCab + 0.4);
      M.rayosX(ui, c0[0], c0[1] - 40, 300, prog(k, 0.05, 0.4), (c, r) => cabezaXR(c, r, t, { kOjo: 1, kNar: 1, salto: kc, cerebro: 0.4 }));
      const q = XR_A_MUNDO(c0[0], c0[1] - 40, 300, PUNTO_CRUCE); M.flecha(ui, q[0] - 30, q[1] + 30, PI * 0.25, kc, t, 80);
    } },
  { a: 1, nombre: '3 · Se llama reflejo fótico', dibuja(t, e) {
      const k = t - e.ini, tr = tPal(1, 'reflejo'); const { cam } = leoCalle(t, k, { expr: mez(EH.normal, EH.sonrisa, 0.6), brazos: { der: 'rascarse' }, zoom: 0.8, dx: 40, dy: 100 });
      sol(980, 240, 0.55, t);
      pildora(ui, 540, 1500, 'REFLEJO FÓTICO', prog(t, tr - 0.1, tr + 0.25), { tam: 56 });
      pildora(ui, 540, 1610, 'del estornudo', prog(t, tr + 0.5, tr + 0.75), { col: '#ffffff', tam: 38 });
    } },
  { a: 2, nombre: '4 · Nervio del ojo y de la nariz', dibuja(t, e) {
      const k = t - e.ini, to = tPal(2, 'ojo'), tn = tPal(2, 'nariz'), tc = tPal(2, 'cerca');
      const pose = { x: 800, y: 1800, vista: 'perfil', dir: 1, expr: 'normal', mira: [0.4, 0] }, cam = M.encuadre(LEO, pose, 'cara', { dx: -60 }); cam.z *= 0.75 + k * 0.02;
      fondoYCam(CALLE(), cam, 0.6); M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      const cx = 540, cy = 1000, r = 400;
      M.rayosX(ui, cx, cy, r, prog(k, 0.05, 0.4), (c, rr) => cabezaXR(c, rr, t, { kOjo: prog(t, to - 0.2, to + 0.2), kNar: prog(t, tn - 0.2, tn + 0.2), sOjo: prog(t, to, to + 1.2), sNar: prog(t, tn, tn + 1.0), cerebro: 0.3 }));
      const o = XR_A_MUNDO(cx, cy, r, [60, -56]); M.flecha(ui, o[0], o[1] - 20, PI / 2, prog(t, to, to + 0.3), t, 80);
      const n = XR_A_MUNDO(cx, cy, r, [90, 20]); M.flecha(ui, n[0], n[1] + 20, -PI / 2, prog(t, tn, tn + 0.3), t, 80);
      const q = XR_A_MUNDO(cx, cy, r, PUNTO_CRUCE); M.resaltar(ui, Array.from({ length: 10 }, (_, i) => [q[0] + Math.cos(i / 10 * TAU) * 110, q[1] + Math.sin(i / 10 * TAU) * 80]), prog(t, tc - 0.2, tc + 0.4), t);
    } },
  { a: 3, nombre: '5 · Sale de casa: luz de golpe', dibuja(t, e) {
      const k = t - e.ini, tl = tPal(3, 'luz'), ko = suave(prog(t, tl - 0.35, tl + 0.05));
      const SOMBRA = { mano: [-(LEO.hombro - 30), -(LEO.cuello + LEO.cab * 0.78)], codo: [1, 0.6], tipo: 'abierta' };
      const pose = { x: 700, y: 1800, expr: mez(EH.normal, ENTRECERRAR, ko), brazos: ko > 0.4 ? { der: SOMBRA } : 'reposo', cabezaRot: -0.06 * ko, mira: [0.5, 0] };
      const cam = camMedio(LEO, pose, 1.25 + k * 0.03, 720, 200);
      fondoYCam(ENTRADA(), cam, 0.75);
      // puerta que se abre: rectángulo de luz (en el mundo, a la derecha de Leo)
      const px = 1000, pw = 330, ancho = pw * ko; cajaR(ui, px - 30, 500, pw + 60, 1330, 8, '#5a4038');
      ui.fillStyle = M.lineal(ui, 0, 530, 0, 1810, [[0, '#fffaf0'], [1, '#ffe7b0']]); ui.fillRect(px, 530, pw, 1280);
      ui.fillStyle = '#6a4a3a'; ui.fillRect(px + ancho, 530, pw - ancho, 1280); ui.fillStyle = '#c9a45a'; ui.beginPath(); ui.arc(px + ancho + 40, 1180, 14, 0, TAU); ui.fill();
      if (ko > 0) { ui.save(); ui.globalCompositeOperation = 'lighter'; ui.fillStyle = `rgba(255,240,200,${0.35 * ko})`; ui.beginPath(); ui.moveTo(px, 1810); ui.lineTo(px + ancho, 1810); ui.lineTo(px - 200, 2300); ui.lineTo(px - 800, 2300); ui.fill(); ui.restore(); }
      M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      ui.save(); ui.globalCompositeOperation = 'lighter'; ui.fillStyle = M.lineal(ui, W, 0, 0, 0, [[0, `rgba(255,240,200,${0.75 * ko})`], [0.6, `rgba(255,230,180,${0.18 * ko})`], [1, 'rgba(255,230,180,0)']]); ui.fillRect(0, 0, W, H); ui.restore();
      ui.fillStyle = `rgba(255,255,240,${0.55 * (1 - prog(t, tl, tl + 0.5)) * ko})`; ui.fillRect(0, 0, W, H);
    } },
  { a: () => tPal(3, 'ojo') - 0.25, nombre: '6 · El ojo manda una señal fuerte', dibuja(t, e) {
      const k = t - e.ini, ts = tPal(3, 'señal');
      const pose = { x: 800, y: 1800, vista: 'perfil', dir: 1, expr: ENTRECERRAR, mira: [0.5, 0] }, cam = M.encuadre(LEO, pose, 'cara', { dx: 40, dy: -30 }); cam.z *= 1.25 + k * 0.04;
      fondoYCam(CALLE(), cam, 0.6); M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      sol(1050, 500, 1, t);
      M.rayosX(ui, 520, 1080, 330, prog(k, 0.05, 0.35), (c, r) => { c.save(); c.translate(90, 0); c.scale(1.1, 1.1); M.ANAT.ojo(c, r * 0.7, t);
          // la pupila se cierra con la luz
          c.restore(); const pup = lerp(1, 0.45, prog(k, 0.1, 0.5)); c.fillStyle = 'rgba(80,170,255,0.25)'; c.beginPath(); c.arc(90, 0, 90 * pup, 0, TAU); c.fill();
          const NV = [[0, 0], [-120, 10], [-220, 40], [-340, 60]]; M.neon(c, NV, '#6fc8ff', 12, false, 0.5 + 0.5 * prog(t, ts - 0.2, ts + 0.2));
          for (let i = 0; i < 3; i++) pulso(c, NV, ((t - ts) * 1.4 + i / 3) % 1, '#8fd8ff', 26);
          c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = PI - 0.5 + i * 0.14, s2 = (t * 1.5 + i / 8) % 1; c.strokeStyle = `rgba(255,240,170,${0.8 * (1 - s2)})`; c.lineWidth = 6; c.beginPath(); c.moveTo(330 - s2 * 200, -150 + i * 40); c.lineTo(330 - s2 * 200 - 60, -150 + i * 40 + 10); c.stroke(); } c.restore(); });
      M.ondas(ui, 300, 1110, PI, t, prog(t, ts - 0.1, ts + 0.3), '#8fd8ff');
    } },
  { a: 4, nombre: '7 · Se cuela en el cable de la nariz', dibuja(t, e) {
      const k = t - e.ini, tc = tPal(4, 'cuela'), tn = tPal(4, 'nariz');
      const pose = { x: 800, y: 1800, vista: 'perfil', dir: 1, expr: mez(ENTRECERRAR, EH.estornudo, 0.4 * prog(t, tn, tn + 0.6)), mira: [0.5, 0] }, cam = M.encuadre(LEO, pose, 'cara', { dx: -60 }); cam.z *= 0.75 + k * 0.02;
      fondoYCam(CALLE(), cam, 0.6); M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      const cx = 540, cy = 1000, r = 400, sO = prog(t, e.ini + 0.1, tc + 0.05), sN = (t - tc - 0.15) / 1.0;
      M.rayosX(ui, cx, cy, r, prog(k, 0.02, 0.3), (c, rr) => cabezaXR(c, rr, t, { kOjo: 1, kNar: prog(t, tc, tc + 0.4), sOjo: sO < 1 ? sO * 0.62 : -1, sNar: sN > 0 && sN < 1 ? lerp(0.45, 0, sN) : -1, salto: prog(t, tc - 0.1, tc + 0.1) * (1 - prog(t, tc + 0.9, tc + 1.3)), brilloNar: prog(t, tn - 0.1, tn + 0.4), cerebro: 0.3 }));
      const q = XR_A_MUNDO(cx, cy, r, PUNTO_CRUCE); M.flecha(ui, q[0] - 10, q[1] + 30, PI * 0.35, prog(t, tc, tc + 0.3), t, 80);
    } },
  { a: 5, nombre: '8 · El cerebro cree que algo pica', dibuja(t, e) {
      const k = t - e.ini, tp = tPal(5, 'pica'); const { p, cam } = leoCalle(t, k, { expr: mez(EH.normal, { ...EH.estornudo, ab: 0.3 }, prog(t, tp - 0.3, tp + 0.4)), zoom: 0.95, dy: 60 });
      const c0 = aPantalla(cam, p.cabeza);
      M.rayosX(ui, c0[0], c0[1] - 80, 270, prog(k, 0.05, 0.4), (c, r) => { M.ANAT.cerebro(c, r * 0.95, t);
        const kp = prog(t, tp - 0.2, tp + 0.2); if (kp > 0) { c.save(); c.translate(80, 170); c.rotate(-0.6 + Math.sin(t * 14) * 0.25); M.neon(c, [[0, 60], [0, -60]], '#fff0a0', 4, false, kp); for (let i = -4; i <= 4; i++) M.neon(c, [[0, i * 12], [28 * Math.sign(i || 1), i * 12 - 22], [-28 * Math.sign(i || 1), i * 12 - 22]], '#fff0a0', 2, false, kp * 0.7); c.restore(); } });
      const kq = prog(t, e.ini + 0.4, e.ini + 0.7); if (kq > 0) { ui.save(); ui.translate(c0[0] + 250, c0[1] - 300); ui.scale(rebote(kq), rebote(kq)); ui.font = '800 120px Poppins'; ui.textAlign = 'center'; ui.fillStyle = '#ffd632'; ui.strokeStyle = '#2a2100'; ui.lineWidth = 10; ui.strokeText('?', 0, 0); ui.fillText('?', 0, 0); ui.restore(); }
    } },
  { a: () => tPica - 0.55, nombre: '9 · ¡Achú! en primer plano', dibuja(t, e) {
      const k = t - e.ini, tch = tPica + 0.2;
      const pose = { x: 800, y: 1800, expr: exprEstornudo(t, e.ini, tch), brazos: t > tch ? 'reposo' : 'reposo', cabezaRot: t > tch ? 0.12 : -0.08 * prog(t, e.ini, tch), mira: [0, -0.6] };
      const cam = M.encuadre(LEO, pose, 'cara', { dy: 60 }); cam.z *= 0.9; if (t > tch) cam.y += -Math.sin(t * 60) * 8 * (1 - prog(t, tch, tch + 0.4));
      fondoYCam(CALLE(), cam, 0.6); const p = M.humano(ui, LEO, pose, t); M.sinCamara(ui);
      sol(980, 220, 0.7, t);
      const n = aPantalla(cam, [p.cabeza[0], p.cabeza[1] + 55]); rocio(n[0], n[1], PI / 2, prog(t, tch, tch + 0.9), 1.4, 2.6); achu(540, 560, prog(t, tch, tch + 1.2), 110);
    } },
  { a: 6, nombre: '10 · Una de cada diez, una de cada tres', dibuja(t, e) {
      const k = t - e.ini, td = tPal(6, 'diez'), tt = tPal(6, 'tres');
      const cam = { x: 800, y: 1320, z: 0.92 + k * 0.02 }; fondoYCam(PLAZA(), cam, 0.7);
      // 9 personas en dos filas (detrás más pequeñas)
      const pos = [[300, 1700, 0.5], [560, 1700, 0.5], [820, 1700, 0.5], [1080, 1700, 0.5], [1340, 1700, 0.5], [420, 1900, 0.58], [700, 1900, 0.58], [980, 1900, 0.58], [1260, 1900, 0.58]];
      const marcados = t < tt - 0.1 ? [6] : [6, 1, 3];
      pos.forEach(([x, y, s], i) => { const m = marcados.includes(i), tm = i === 6 ? td : tt;
        M.humano(ui, GENTE[i], { x, y, s, expr: m ? exprEstornudo(t, tm, tm + 0.5) : 'normal', mira: [0.3, -0.3] }, t + i); });
      pos.forEach(([x, y, s], i) => { if (!marcados.includes(i)) return; const tm = i === 6 ? td : tt, h = 1070 * s;
        M.resaltar(ui, [[x - 170 * s, y + 10], [x - 210 * s, y - h * 0.5], [x - 150 * s, y - h - 50], [x + 150 * s, y - h - 50], [x + 210 * s, y - h * 0.5], [x + 170 * s, y + 10]], prog(t, tm - 0.1, tm + 0.4), t); });
      M.sinCamara(ui);
      pildora(ui, 540, 1560, t < tt - 0.1 ? '1 de cada 10' : '1 de cada 3', t < tt - 0.1 ? prog(t, td - 0.1, td + 0.2) : prog(t, tt - 0.1, tt + 0.2), { tam: 60 });
    } },
  { a: 7, nombre: '11 · Se hereda: la familia', dibuja(t, e) {
      const k = t - e.ini, th = tPal(7, 'hereda'), tpp = tPal(7, 'papá'), tm = tPal(7, 'mamá');
      const cerca = t > tpp - 0.3, cam = cerca ? { x: 800, y: 1150, z: 1.15 + (t - tpp) * 0.03 } : { x: 800, y: 1250, z: 0.95 + k * 0.03 }; fondoYCam(PARQUE(), cam, 0.7);
      const pp = M.humano(ui, PAPA, { x: 470, y: 1820, s: 1.0, expr: t > tpp - 0.1 ? exprEstornudo(t, tpp - 0.1, tpp + 0.35) : 'sonrisa', mira: [0.3, -0.3] }, t);
      const pm = M.humano(ui, MAMA, { x: 1130, y: 1820, s: 0.96, expr: t > tm - 0.1 ? exprEstornudo(t, tm - 0.1, tm + 0.35) : 'sonrisa', mira: [-0.3, -0.3] }, t + 3);
      const pl = M.humano(ui, LEO, { x: 800, y: 1880, s: 0.9, expr: 'feliz', brazos: 'reposo', mira: [0, -0.2] }, t + 7);
      // líneas de "herencia" de neón entre las cabezas
      const kh = prog(t, th - 0.1, th + 0.5);
      for (const [pt, tx] of [[pp, tpp], [pm, tm]]) M.resaltar(ui, Array.from({ length: 10 }, (_, i) => [pt.cabeza[0] + Math.cos(i / 10 * TAU) * 130, pt.cabeza[1] + Math.sin(i / 10 * TAU) * 150]), prog(t, tx - 0.1, tx + 0.4), t);
      M.sinCamara(ui); sol(950, 160, 0.6, t); pildora(ui, 540, 1560, 'SE HEREDA', kh * (1 - prog(t, tpp - 0.4, tpp - 0.2)), { tam: 60 });
    } },
  { a: 8, nombre: '12 · Piloto con el sol de frente', dibuja(t, e) {
      const k = t - e.ini, tr = tPal(8, 'riesgo'), te = tPal(8, 'estornudo'), tsv = tPal(8, 'segundo');
      const cerca = t > te - 0.25, tch = tsv - 0.15;
      const pose = { x: 700, y: 1900, vista: 'perfil', dir: 1, sentado: true, expr: t < te - 0.25 ? mez(EH.normal, ENTRECERRAR, 0.5) : exprEstornudo(t, te - 0.2, tch), brazos: { der: { mano: [260, 120], codo: [-1, 0.6], tipo: 'puño' }, izq: { mano: [240, 140], codo: [-1, 0.6], tipo: 'puño' } }, mira: [0.6, -0.1] };
      const cam = cerca ? camMedio(PILOTO, pose, 2.0 + k * 0.03, 800, 150) : camMedio(PILOTO, pose, 1.3 + k * 0.03, 760, 170);
      if (t > tch) cam.x += Math.sin(t * 60) * 8 * (1 - prog(t, tch, tch + 0.5));
      fondoYCam(CIELO(), cam, 0.4);
      // asiento
      const G = pose.y - (PILOTO.pierna + PILOTO.pie * 1.4); cajaR(ui, pose.x - 260, G - 520, 120, 560, 40, '#2a2e36'); cajaR(ui, pose.x - 230, G - 20, 330, 90, 30, '#30343c');
      const p = M.humano(ui, PILOTO, pose, t);
      // tablero y parabrisas (nítidos, delante)
      ui.fillStyle = '#23262d'; ui.beginPath(); ui.moveTo(pose.x + 200, G - 60); ui.quadraticCurveTo(pose.x + 600, G - 200, pose.x + 1500, G - 200); ui.lineTo(pose.x + 1500, G + 900); ui.lineTo(pose.x + 200, G + 900); ui.fill();
      for (let i = 0; i < 4; i++) { const gx = pose.x + 600 + i * 170, gy = G - 60 + i * 6; ui.fillStyle = '#0d0f14'; ui.beginPath(); ui.arc(gx, gy, 55, 0, TAU); ui.fill(); ui.strokeStyle = '#8fd8ff'; ui.lineWidth = 4; ui.stroke();
        ui.strokeStyle = '#ffd640'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(gx, gy); ui.lineTo(gx + Math.cos(t * (1 + i * 0.3) + i) * 40, gy + Math.sin(t * (1 + i * 0.3) + i) * 40); ui.stroke(); }
      ui.fillStyle = '#1a1c22'; ui.beginPath(); ui.moveTo(pose.x + 360, G - 150); ui.lineTo(pose.x + 420, G - 150); ui.lineTo(pose.x + 900, G - 1400); ui.lineTo(pose.x + 820, G - 1400); ui.fill();
      cajaR(ui, pose.x - 400, G - 1420, 2000, 70, 20, '#1a1c22');
      M.sinCamara(ui);
      sol(980, 520, lerp(0.8, 1.1, prog(t, tr, te)), t);
      const n = aPantalla(cam, [p.cabeza[0] + 70, p.cabeza[1] + 30]); rocio(n[0], n[1], 0.3, prog(t, tch, tch + 0.9), cam.z * 0.9);
      // un segundo sin ver: los párpados se cierran
      const kv = prog(t, tch, tch + 0.12) * (1 - prog(t, tch + 0.95, tch + 1.2));
      if (kv > 0) { ui.fillStyle = `rgba(8,6,10,${0.92 * kv})`; ui.fillRect(0, 0, W, H);
        pildora(ui, 540, 1100, '1 segundo sin ver', prog(t, tch + 0.1, tch + 0.35), { col: '#ffffff', tam: 56 }); }
      if (!cerca) pildora(ui, 540, 1560, '⚠ RIESGO', prog(t, tr - 0.1, tr + 0.2), { col: '#ff6a4a', tinta: '#ffffff', tam: 56 });
    } },
  { a: 9, nombre: '13 · Dos cables pelados: la chispa salta', dibuja(t, e) {
      const k = t - e.ini, tp = tPal(9, 'pelados'), tc = tPal(9, 'chispa'), tsa = tPal(9, 'salta');
      const cam = { x: 800, y: 1310, z: 1.35 + k * 0.04 }; fondoYCam(TALLER(), cam, 0.7);
      const gap = lerp(260, 120, suave(prog(t, e.ini, tc)));
      cable(ui, 800 - gap / 2, 1260, 1, '#3a7fd6', t); cable(ui, 800 + gap / 2, 1330, -1, '#e8b830', t);
      M.resaltar(ui, Array.from({ length: 10 }, (_, i) => [800 + Math.cos(i / 10 * TAU) * (gap / 2 + 160), 1295 + Math.sin(i / 10 * TAU) * 140]), prog(t, tp - 0.1, tp + 0.4), t);
      const ks = prog(t, tc - 0.05, tc + 0.1); if (ks > 0) { chispa(ui, [800 - gap / 2 + 10, 1262], [800 + gap / 2 - 10, 1328], t, ks * (0.75 + 0.25 * Math.sin(t * 40)), '#bfe4ff', 7); chispa(ui, [800 - gap / 2 + 10, 1255], [800 + gap / 2 - 10, 1335], t + 0.37, ks * 0.6, '#bfe4ff', 4); }
      // el pulso viaja por el cable amarillo después de la chispa
      const s = (t - tsa) / 0.9; if (s > 0 && s < 1) { const x = 800 + gap / 2 + s * 700; ui.save(); ui.globalCompositeOperation = 'lighter'; M.mancha(ui, x, 1330 + s * s * 180, 70, 'rgba(255,230,120,0.9)'); ui.restore(); }
      M.sinCamara(ui);
    } },
  { a: 10, nombre: '14 · No es alergia: es un cruce de cables', dibuja(t, e) {
      const k = t - e.ini, ta = tPal(10, 'alergia'), tcr = tPal(10, 'cruce');
      const { p, cam } = leoCalle(t, k, { expr: t > tcr - 0.2 ? 'feliz' : mez(EH.normal, EH.pensativo, 0.6), brazos: t > tcr - 0.2 ? { der: 'señalar' } : 'cruzados', zoom: 0.85, dy: 170 });
      sol(980, 240, 0.5, t);
      pildora(ui, 540, 1440, 'ALERGIA', prog(t, ta - 0.25, ta), { col: '#ffffff', tinta: '#3a3a44', tam: 56, tache: prog(t, ta + 0.2, ta + 0.5) });
      const kc = prog(t, tcr - 0.2, tcr + 0.4); if (kc > 0) { const c0 = aPantalla(cam, p.cabeza);
        M.rayosX(ui, c0[0], c0[1] - 330, 170, kc, (c, r) => {
          M.neon(c, [[-200, -70], [-80, -30], [80, 40], [200, 70]], '#6fc8ff', 9);
          M.neon(c, [[-200, 70], [-80, 30], [80, -40], [200, -70]], '#ffd640', 9);
          chispa(c, [-4, -22], [4, 22], t, 0.9); });
        pildora(ui, 540, 1610, 'CRUCE DE CABLES', kc, { tam: 56 }); }
    } },
  { a: 11, nombre: '15 · Sígueme (CTA)', dibuja(t, e) {
      const k = t - e.ini, ts = tPal(11, 'sígueme');
      leoCalle(t, k, { expr: 'feliz', brazos: t < ts + 1.6 ? { der: 'saludar' } : 'reposo', zoom: 0.8, dy: 120 });
      sol(980, 240, 0.55, t);
    } },
  { a: () => DUR - 2.6, nombre: '16 · Paseo al sol (vuelve al inicio)', dibuja: t => paseo(t - DUR) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : Number.isInteger(e.a) ? L(e.a).ini - 0.12 : e.a; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.22);
  if (t < L(11).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  // "Día 1" pequeño en pantalla al principio (no en la voz)
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.8)'; ui.shadowColor = 'rgba(0,0,0,0.45)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · SECRETOS DE TU CUERPO', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(11, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 3.0, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
[CALLE, PLAZA, ENTRADA, PARQUE, CIELO, TALLER].forEach(f => f());
window.listo = true;
