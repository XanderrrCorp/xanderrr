// Cuerpo pintado · "Si se te pone la piel de gallina con una canción, no es frío: es emoción."
// Usa motor.js (window.M). Aquí van escenarios, dibujos propios (corte de piel, brazo, cerebro, gato erizado), escenas y subtítulos.
// Loop: empieza y termina con Sofi escuchando música en su cuarto, en la misma pose.
const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';

const SOFI = M.gente({ tipo: 'mujer', piel: 'trigueña', pelo: { tipo: 'rizado', color: 'castaño' }, ropa: { tipo: 'sueter', color: '#2f8a86' }, pantalon: { tipo: 'largo', color: '#2e3a5c' }, ojos: '#4a2e1a' });
const AMIGO = M.gente({ tipo: 'hombre', piel: 'clara', pelo: { tipo: 'corto', color: 'castaño_claro' }, ropa: { tipo: 'camiseta', color: '#c45a4a' } });
const AVATAR = M.avatarHumano(SOFI, 'sonrisa');

const SUBS = [
  'Si se te pone la *piel de gallina* con una canción, no es *frío:* es *emoción.*',
  'Se llama *frisson.*',
  'Es que en la base de cada vello tienes un *músculo diminuto.*',
  'Cuando la canción llega a su *mejor parte,* tus *nervios* le dan la orden: se *contrae,* y el vello *se para.*',
  'A la vez, tu cerebro suelta *dopamina,* la química del *placer.*',
  'Y empieza *un poco antes,* cuando *presiente* que viene ese momento.',
  'Es una herencia de nuestros *antepasados peludos.*',
  'Como un *gato que se eriza,* el pelo parado los *abrigaba* y los hacía ver *más grandes.*',
  'Y *no a todos* les pasa: al parecer, quienes lo sienten tienen *más conexiones* entre la parte que *oye* y la que *siente.*',
  'Así que no es frío: es tu cuerpo *aplaudiendo* por dentro.',
  '*Sígueme* para entender tu cuerpo, y fíjate en tu *brazo* la próxima vez…',
];
const TROZOS = M.prepararSubs(T, SUBS, { maxPal: 5, maxCar: 26 });
const tPal = (i, palabra) => { for (const c of TROZOS) for (const p of c.ps) if (p.t >= L(i).ini - 0.01 && p.t <= L(i).fin && p.txt.toLowerCase().includes(palabra)) return p.t; return L(i).ini; };

// ───────────── escenarios ─────────────
const cajaR = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
// Cuarto con luces cálidas (guirnalda, cama, póster, lámpara)
const CUARTO = () => M.fondo('cuarto', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1400, [[0, '#3a2a3e'], [1, '#5a3a48']]); c.fillRect(0, 0, 1800, 1400);
  c.fillStyle = M.radial(c, 1300, 600, 800, [[0, 'rgba(255,190,120,0.35)'], [1, 'rgba(255,190,120,0)']]); c.fillRect(0, 0, 1800, 1400);
  // ventana de noche
  cajaR(c, 120, 220, 520, 700, 12, '#e3c9a0'); c.fillStyle = M.lineal(c, 0, 250, 0, 890, [[0, '#1d2348'], [1, '#3a3266']]); c.fillRect(150, 250, 460, 640);
  c.fillStyle = '#f3e9c9'; c.beginPath(); c.arc(480, 380, 46, 0, TAU); c.fill();
  c.fillStyle = '#26284a'; for (let x = 150; x < 610; x += 70) { const h = 120 + R() * 220; c.fillRect(x, 890 - h, 60, h); }
  c.fillStyle = '#ffd98a'; for (let k = 0; k < 40; k++) c.fillRect(160 + R() * 440, 700 + R() * 180, 8, 12);
  cajaR(c, 372, 250, 14, 640, 2, '#e3c9a0');
  // póster con notas
  cajaR(c, 820, 200, 360, 480, 6, '#e8d9b8'); c.fillStyle = M.lineal(c, 0, 220, 0, 660, [[0, '#d0643f'], [1, '#6a3a7a']]); c.fillRect(840, 220, 320, 440);
  c.fillStyle = '#f6e7c8'; c.beginPath(); c.arc(1000, 420, 110, 0, TAU); c.fill(); c.fillStyle = '#2a1a2a'; c.beginPath(); c.arc(1000, 420, 34, 0, TAU); c.fill();
  // guirnalda de luces
  c.strokeStyle = '#2a1a20'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 120); for (let x = 0; x <= 1800; x += 30) c.lineTo(x, 120 + Math.sin(x / 1800 * PI * 3) ** 2 * 120); c.stroke();
  for (let x = 40; x < 1800; x += 110) { const y = 130 + Math.sin(x / 1800 * PI * 3) ** 2 * 120; c.fillStyle = M.radial(c, x, y, 60, [[0, 'rgba(255,220,140,0.9)'], [0.2, 'rgba(255,200,110,0.5)'], [1, 'rgba(255,200,110,0)']]); c.fillRect(x - 60, y - 60, 120, 120); }
  // repisa con planta y parlante
  cajaR(c, 1300, 760, 460, 22, 4, '#7a5236'); cajaR(c, 1340, 640, 110, 120, 14, '#2c2a30'); c.fillStyle = '#4a4850'; c.beginPath(); c.arc(1395, 700, 36, 0, TAU); c.fill();
  cajaR(c, 1560, 680, 80, 80, 10, '#c9764a'); c.fillStyle = '#5f8a4c'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(1600 + (R() - 0.5) * 120, 640 - R() * 90, 22, 50, (R() - 0.5) * 1.6, 0, TAU); c.fill(); }
  // lámpara
  cajaR(c, 1500, 900, 10, 500, 4, '#2a1f1a'); c.fillStyle = '#f2d39a'; c.beginPath(); c.moveTo(1430, 900); c.lineTo(1580, 900); c.lineTo(1550, 800); c.lineTo(1460, 800); c.fill();
  c.fillStyle = M.radial(c, 1505, 880, 400, [[0, 'rgba(255,210,140,0.45)'], [1, 'rgba(255,210,140,0)']]); c.fillRect(1100, 480, 800, 800);
  // piso y cama
  c.fillStyle = M.lineal(c, 0, 1400, 0, 2300, [[0, '#6a4532'], [1, '#4c3024']]); c.fillRect(0, 1400, 1800, 900);
  c.fillStyle = M.lineal(c, 0, 1400, 0, 1520, [[0, 'rgba(20,10,5,0.45)'], [1, 'rgba(20,10,5,0)']]); c.fillRect(0, 1400, 1800, 120);
  cajaR(c, 100, 1150, 900, 420, 40, '#4a6a8a'); cajaR(c, 120, 1100, 860, 140, 50, '#eadfcf'); cajaR(c, 130, 1220, 850, 330, 30, '#6f8fae');
  c.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = 0; k < 8; k++) c.fillRect(150 + k * 105, 1230, 40, 300);
  // alfombra redonda
  c.fillStyle = '#c98a5a'; c.beginPath(); c.ellipse(1100, 1950, 650, 220, 0, 0, TAU); c.fill(); c.strokeStyle = '#e8c08a'; c.lineWidth = 16; c.beginPath(); c.ellipse(1100, 1950, 560, 180, 0, 0, TAU); c.stroke();
}, { blur: 6, niebla: 'rgba(255,200,150,0.12)' });
// Concierto: escenario con focos de colores y público
const CONCIERTO = () => M.fondo('concierto', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#120a26'], [0.5, '#2a1240'], [1, '#160a1e']]); c.fillRect(0, 0, 1800, 2300);
  // focos
  c.globalCompositeOperation = 'lighter';
  [[300, '#ff4fa0'], [700, '#4fb0ff'], [1100, '#ffcf4f'], [1500, '#a04fff']].forEach(([x, col], i) => {
    const g = M.lineal(c, x, 0, x + (i % 2 ? -200 : 200), 1500, [[0, M.alfa(col, 0.55)], [1, M.alfa(col, 0)]]); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0); c.lineTo(x + (i % 2 ? -200 : 200) + 260, 1500); c.lineTo(x + (i % 2 ? -200 : 200) - 260, 1500); c.fill(); });
  for (let k = 0; k < 120; k++) { const x = R() * 1800, y = R() * 1100; c.fillStyle = M.radial(c, x, y, 30, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(x - 30, y - 30, 60, 60); }
  c.globalCompositeOperation = 'source-over';
  // tarima y pantallas
  cajaR(c, 0, 1050, 1800, 80, 0, '#2a2030'); cajaR(c, 560, 450, 680, 400, 16, '#1a1030'); c.fillStyle = M.lineal(c, 560, 450, 1240, 850, [[0, '#ff6fa8'], [1, '#6f6fff']]); c.globalAlpha = 0.6; c.fillRect(580, 470, 640, 360); c.globalAlpha = 1;
  // público (siluetas con brazos arriba)
  for (let fila = 0; fila < 3; fila++) for (let x = -40; x < 1840; x += 90 + fila * 20) {
    const y = 1300 + fila * 170 + R() * 30, s = 1 + fila * 0.35; c.fillStyle = ['#2b1a3a', '#1f1230', '#140a20'][fila];
    c.beginPath(); c.arc(x, y - 90 * s, 34 * s, 0, TAU); c.fill(); cajaR(c, x - 50 * s, y - 60 * s, 100 * s, 400, 40 * s, c.fillStyle);
    if (R() < 0.4) { c.save(); c.translate(x + 30 * s, y - 50 * s); c.rotate(-0.3 - R() * 0.4); cajaR(c, -10 * s, -170 * s, 22 * s, 170 * s, 10 * s, c.fillStyle); c.restore(); }
  }
}, { blur: 5, niebla: 'rgba(200,120,255,0.10)' });
// Monte (antepasados): bosque al atardecer
const MONTE = () => M.fondo('monte', 1800, 2300, (c, R) => {
  c.fillStyle = M.lineal(c, 0, 0, 0, 1300, [[0, '#e8a05a'], [0.6, '#f2c98a'], [1, '#e9d8a8']]); c.fillRect(0, 0, 1800, 1300);
  c.fillStyle = M.radial(c, 1200, 800, 500, [[0, 'rgba(255,240,200,0.9)'], [1, 'rgba(255,240,200,0)']]); c.fillRect(0, 0, 1800, 1300);
  c.fillStyle = '#b07a52'; c.beginPath(); c.moveTo(0, 1000); for (let x = 0; x <= 1800; x += 100) c.lineTo(x, 900 + Math.sin(x * 0.004) * 120 + R() * 30); c.lineTo(1800, 1300); c.lineTo(0, 1300); c.fill();
  const arbol = (x, y, r, col) => { c.fillStyle = '#4a3020'; c.fillRect(x - 14, y, 28, 300); c.fillStyle = col; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (R() - 0.5) * r, y + (R() - 0.5) * r * 0.6, r * (0.5 + R() * 0.4), 0, TAU); c.fill(); } };
  for (let x = 0; x < 1900; x += 230) arbol(x + R() * 60, 950 + R() * 60, 150, ['#6a7a3a', '#5a6a32', '#7a8a44'][Math.floor(R() * 3)]);
  c.fillStyle = M.lineal(c, 0, 1250, 0, 2300, [[0, '#a8904a'], [1, '#6a5a2c']]); c.fillRect(0, 1250, 1800, 1050);
  c.strokeStyle = 'rgba(90,70,30,0.6)'; c.lineWidth = 4; for (let k = 0; k < 300; k++) { const x = R() * 1800, y = 1260 + R() * 1040; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * 16, y - 20 - R() * 26); c.stroke(); }
  // roca
  c.fillStyle = '#8a7a6a'; c.beginPath(); c.ellipse(1450, 1700, 260, 120, 0, 0, TAU); c.fill();
}, { blur: 5, niebla: 'rgba(255,220,170,0.18)' });

// ───────────── dibujos propios del tema ─────────────
// Corte de piel visto por dentro (centrado en 0,0, radio r): epidermis arriba, folículo inclinado, músculo erector.
// k = contracción (0 relajado, 1 contraído: vello de pie y bulto en la piel). kn = señal nerviosa (0..1, viaja por el nervio).
function corteP(c, r, k, kn, t) {
  const sup = -70 - 26 * k;                                    // la piel se abulta sobre el folículo
  const piel = x => -70 - 26 * k * Math.exp(-((x + 10) / 90) ** 2);
  // dermis
  c.fillStyle = 'rgba(120,150,230,0.18)'; c.fillRect(-r, -70, 2 * r, r + 70);
  // epidermis (banda)
  c.beginPath(); c.moveTo(-r, piel(-r)); for (let x = -r; x <= r; x += 8) c.lineTo(x, piel(x)); for (let x = r; x >= -r; x -= 8) c.lineTo(x, piel(x) + 38); c.closePath();
  c.fillStyle = 'rgba(150,190,255,0.32)'; c.fill();
  M.neon(c, Array.from({ length: 2 * r / 16 + 1 }, (_, i) => [-r + i * 16, piel(-r + i * 16)]), '#bfe0ff', 4, false);
  // folículo: base en (60,150), sale a la piel en (-10, sup); al contraerse rota hacia la vertical
  const ang = lerp(-2.05, -1.62, k), bx = 40, by = 150, L = 200;
  const tope = [bx + Math.cos(ang) * L, by + Math.sin(ang) * L];
  c.save(); c.translate(bx, by); c.rotate(ang + PI / 2);
  c.fillStyle = 'rgba(140,170,255,0.35)'; c.beginPath(); c.ellipse(0, -L / 2, 26, L / 2 + 6, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,190,160,0.55)'; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill();   // bulbo
  c.restore();
  // vello: del bulbo hacia afuera, sigue el ángulo del folículo
  const largo = 330, punta = [bx + Math.cos(ang) * (L + largo), by + Math.sin(ang) * (L + largo)];
  M.neon(c, [[bx, by], tope, [lerp(tope[0], punta[0], 0.5) + (1 - k) * 8, lerp(tope[1], punta[1], 0.5)], punta], '#ffe9a8', 7, false);
  // músculo erector: del costado del folículo (a 40% de su largo) a la epidermis, a la derecha
  const m0 = [bx + Math.cos(ang) * L * 0.45, by + Math.sin(ang) * L * 0.45], m1 = [lerp(170, 150, k), piel(160) + 36];
  const grosor = lerp(16, 26, k);
  c.save(); c.lineCap = 'round'; c.strokeStyle = M.alfa('#ff5f6f', 0.85); c.lineWidth = grosor;
  c.shadowColor = '#ff3050'; c.shadowBlur = 10 + 20 * k; c.beginPath(); c.moveTo(...m0); c.quadraticCurveTo((m0[0] + m1[0]) / 2 + 10 * (1 - k), (m0[1] + m1[1]) / 2 + 20 * (1 - k), ...m1); c.stroke();
  c.strokeStyle = 'rgba(255,220,220,0.6)'; c.lineWidth = 3; c.setLineDash([6, 8]); c.stroke(); c.restore();
  // nervio (amarillo) que llega desde abajo a la derecha al músculo, con un pulso
  const nv = [[r, 180], [200, 150], [140, 80], [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2]];
  M.neon(c, nv, '#ffd24a', 4, false, 0.5 + 0.5 * kn);
  if (kn > 0 && kn < 1) { const P = M.curva(nv, false, 10), p = P[Math.min(P.length - 1, Math.floor(kn * P.length))];
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = M.radial(c, p[0], p[1], 40, [[0, 'rgba(255,250,200,1)'], [0.3, 'rgba(255,210,80,0.8)'], [1, 'rgba(255,210,80,0)']]); c.fillRect(p[0] - 40, p[1] - 40, 80, 80); c.restore(); }
  return { musculo: [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2], punta, bulto: [-10, sup] };
}
// Primer plano de piel del antebrazo: bultitos y vellos que se levantan con k.
function brazoPiel(c, x0, y0, w, h, k, t, tono = '#d99a6c') {
  c.save(); c.beginPath(); c.roundRect(x0, y0, w, h, 60); c.clip();
  c.fillStyle = M.lineal(c, 0, y0, 0, y0 + h, [[0, M.mezclaColor(tono, '#ffffff', 0.18)], [0.5, tono], [1, M.mezclaColor(tono, '#5a2a10', 0.35)]]); c.fillRect(x0, y0, w, h);
  const R = M.rng(41);
  for (let i = 0; i < 130; i++) { const x = x0 + R() * w, y = y0 + R() * h, s = 0.7 + R() * 0.6, d = R() * 0.5, kk = clamp((k - d) / 0.5);
    if (kk > 0) { c.fillStyle = M.radial(c, x - 3, y - 4, 16 * s, [[0, `rgba(255,235,215,${0.55 * kk})`], [0.6, `rgba(230,170,130,${0.35 * kk})`], [1, 'rgba(120,60,30,0)']]); c.beginPath(); c.arc(x, y, 16 * s, 0, TAU); c.fill();
      c.fillStyle = `rgba(110,50,25,${0.25 * kk})`; c.beginPath(); c.arc(x + 4, y + 7, 9 * s, 0, PI); c.fill(); }
    const a = lerp(0.25 + (R() - 0.5) * 0.3, -1.45 + (R() - 0.5) * 0.4, suave(kk)), l = 38 * s;
    c.strokeStyle = 'rgba(70,35,15,0.75)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.restore();
}
// Cerebro de perfil en neón (centrado 0,0, mira a la derecha)
function cerebro(c, s, brillo = 0.8) {
  c.save(); c.scale(s, s);
  const borde = [[-180, 40], [-190, -40], [-150, -110], [-70, -150], [30, -150], [120, -120], [180, -60], [190, 10], [150, 60], [70, 80], [20, 110], [-60, 100], [-140, 90]];
  c.fillStyle = 'rgba(255,150,190,0.22)'; M.trazo(c, M.curva(borde)); c.fill();
  M.neon(c, M.curva(borde), '#ff9ccf', 6, true, brillo);
  for (const g of [[[-150, -40], [-100, -80], [-40, -60], [10, -100], [80, -80]], [[-140, 30], [-80, 10], [-20, 30], [40, -10], [120, 0]], [[-60, -130], [-40, -90]], [[60, -140], [70, -100], [130, -70]]])
    M.neon(c, g, '#ff9ccf', 4, false, brillo * 0.8);
  c.fillStyle = 'rgba(255,150,190,0.22)'; c.beginPath(); c.ellipse(90, 150, 30, 70, -0.3, 0, TAU); c.fill(); // tronco
  c.restore();
}
// Chispas de dopamina (puntos dorados que suben y titilan alrededor de x,y)
function dopamina(c, x, y, rad, k, t, n = 26) {
  if (k <= 0) return; const R = M.rng(77); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = rad * Math.sqrt(R()), fase = R() * TAU, sube = ((t * 0.4 + R()) % 1);
    const px = x + Math.cos(a) * d + Math.sin(t * 2 + fase) * 10, py = y + Math.sin(a) * d * 0.7 - sube * 60, al = k * Math.sin(PI * sube) * (0.6 + 0.4 * Math.sin(t * 6 + fase)), rr = 14 + R() * 16;
    c.fillStyle = M.radial(c, px, py, rr, [[0, `rgba(255,250,210,${al})`], [0.35, `rgba(255,200,70,${0.7 * al})`], [1, 'rgba(255,200,70,0)']]); c.fillRect(px - rr, py - rr, 2 * rr, 2 * rr); }
  c.restore();
}
// Nota musical neón
function nota(c, x, y, s, col, al = 1) { c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(s, s); c.shadowColor = col; c.shadowBlur = 14; c.fillStyle = col;
  c.beginPath(); c.ellipse(0, 0, 16, 12, -0.4, 0, TAU); c.fill(); c.fillRect(12, -60, 5, 60); c.beginPath(); c.moveTo(14, -60); c.quadraticCurveTo(40, -46, 34, -20); c.lineTo(30, -24); c.quadraticCurveTo(32, -44, 14, -48); c.fill(); c.restore(); }
function notas(c, x, y, t, k, cols = ['#ffd24a', '#ff8fc8', '#8fd0ff']) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const s = ((t * 0.35 + i / 6) % 1); nota(c, x + Math.sin(i * 2.3 + t) * 140 + (i - 2.5) * 40, y - s * 420, 1.3, cols[i % 3], k * Math.sin(PI * s)); } }
// Copo de nieve tachado ("no es frío")
function copoTachado(c, x, y, s, k, kt) { if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; M.neon(c, [[0, 0], [Math.cos(a) * 80, Math.sin(a) * 80]], '#9fe2ff', 6, false); const b = [Math.cos(a) * 50, Math.sin(a) * 50];
    M.neon(c, [[b[0] + Math.cos(a + 0.8) * 22, b[1] + Math.sin(a + 0.8) * 22], b, [b[0] + Math.cos(a - 0.8) * 22, b[1] + Math.sin(a - 0.8) * 22]], '#9fe2ff', 5, false); }
  if (kt > 0) M.neon(c, [[-100, -100], [lerp(-100, 100, kt), lerp(-100, 100, kt)]], '#ff4f5f', 12, false);
  c.restore(); }
