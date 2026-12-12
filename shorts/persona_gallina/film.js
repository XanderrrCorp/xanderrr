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
  const piel = x => -70 - 26 * k * Math.exp(-(((x + 10) / 90) ** 2));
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

// ───────────── personaje: audífonos y escena base ─────────────
function audifonos(c, q, pose, p, col = '#f4f1ee', copa = '#ff7aa8') {
  const s = pose.s ?? 1, [hx, hy] = p.cabeza, ww = q.cabW * 0.66 * s, cy = hy + q.cab * 0.06 * s;
  c.save(); c.lineCap = 'round';
  c.strokeStyle = '#2a2430'; c.lineWidth = 26 * s; c.beginPath(); c.ellipse(hx, cy, ww, q.cab * 0.66 * s, 0, PI * 1.04, PI * 1.96); c.stroke();
  c.strokeStyle = col; c.lineWidth = 18 * s; c.stroke();
  for (const d of [-1, 1]) { const x = hx + d * ww;
    c.fillStyle = M.lineal(c, x - 30 * s, 0, x + 30 * s, 0, [[0, M.mezclaColor(copa, '#ffffff', 0.35)], [1, M.mezclaColor(copa, '#40102a', 0.35)]]);
    c.beginPath(); c.roundRect(x - 26 * s, cy - 44 * s, 52 * s, 92 * s, 22 * s); c.fill();
    c.fillStyle = col; c.beginPath(); c.roundRect(x - (d < 0 ? 30 : -14) * s, cy - 36 * s, 16 * s, 76 * s, 8 * s); c.fill(); }
  c.restore();
}
// Sofi de frente con audífonos; devuelve puntos de mundo
function sofi(c, pose, t) { const p = M.humano(c, SOFI, pose, t); if (pose.vista !== 'perfil') audifonos(c, SOFI, pose, p); return p; }
const SOFI_Y = 1840, SOFI_X = 900;
// expresión "disfrutando": ojos cerrados y sonrisa
const DISFRUTA = { ...M.EXPRH.dormido, sonr: 0.8, ab: 0.1, rubor: 0.5 };
// Toma del loop: Sofi escucha en el cuarto, mece la cabeza; notas flotando. tp = t al inicio, t − DUR al final.
function tomaCuarto(tp) {
  const pose = { x: SOFI_X, y: SOFI_Y, s: 1, expr: DISFRUTA, cabezaRot: Math.sin(tp * TAU / 2.5) * 0.07, brazos: 'reposo' };
  const cam = M.encuadre(SOFI, pose, 'medio'); cam.x += 20; cam.y += 30 + Math.sin(tp * TAU / 10) * 6; cam.z *= 1.0 + 0.01 * Math.sin(tp * TAU / 10);
  M.pintaFondo(ui, CUARTO(), cam, 0.75); M.camara(ui, cam); const p = sofi(ui, pose, tp + 50);
  notas(ui, p.cabeza[0] + 330, p.cabeza[1] + 40, tp + 100, 1); M.sinCamara(ui);
}
// Antepasado peludo (silueta encorvada con pelaje); er = 0..1 erizado
function antepasado(c, x, y, s, er, t) {
  const cuerpo = (k) => M.cache('ante' + k, [-330, -820, 330, 40], 1.5, cc => {
    const P = [[-60, -760], [40, -770], [120, -700], [150, -600], [230, -560], [260, -420], [250, -250], [210, -230], [190, -380], [150, -420], [170, -250], [150, -60], [170, 0], [60, 0], [40, -200], [-20, -200], [-60, 0], [-170, 0], [-140, -80], [-150, -300], [-190, -250], [-230, -260], [-220, -420], [-180, -560], [-120, -620], [-130, -700]];
    M.pelaje(cc, P, { seed: 5, pelo: k ? 46 : 14, paso: k ? 2.6 : 3, textura: 6, dir: 1.4, flujo: 0, claro: '#b07a4a', oscuro: '#2a160a', sombra: 0.25,
      fill: c2 => M.lineal(c2, 0, -770, 0, 0, [[0, '#7a4a2a'], [1, '#4a2a16']]) });
    // cara
    cc.fillStyle = M.radial(cc, -20, -650, 90, [[0, '#d9a77a'], [1, '#a8724a']]); cc.beginPath(); cc.ellipse(-20, -650, 70, 82, 0, 0, TAU); cc.fill();
    cc.fillStyle = '#2a1a10'; for (const d of [-1, 1]) { cc.beginPath(); cc.arc(-20 + d * 26, -675, 10, 0, TAU); cc.fill(); }
    cc.fillStyle = 'rgba(60,30,15,0.6)'; cc.beginPath(); cc.ellipse(-20, -625, 22, 12, 0, 0, TAU); cc.fill();
    cc.strokeStyle = '#3a2010'; cc.lineWidth = 6; cc.beginPath(); cc.moveTo(-60, -705); cc.quadraticCurveTo(-20, -720, 20, -705); cc.stroke();
    cc.beginPath(); cc.moveTo(-45, -598); cc.quadraticCurveTo(-20, -590, 5, -598); cc.stroke();
  });
  c.save(); c.translate(x, y); const g = 1 + 0.1 * er; c.scale(s * g, s * g);
  c.fillStyle = M.radial(c, 0, 0, 260, [[0, 'rgba(20,10,5,0.35)'], [1, 'rgba(20,10,5,0)']]); c.save(); c.scale(1, 0.15); c.beginPath(); c.arc(0, 0, 260, 0, TAU); c.fill(); c.restore();
  c.globalAlpha = 1; M.pega(c, cuerpo(0)); if (er > 0) { c.globalAlpha = er; M.pega(c, cuerpo(1)); }
  c.restore();
}
// barra de canción con el "pico" (para "presiente")
function barraCancion(c, x, y, w, kCur, tPico, t) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++) { const u = i / 47, xx = x + u * w, h = 20 + 120 * Math.exp(-(((u - tPico) / 0.09) ** 2)) + 30 * Math.abs(Math.sin(i * 1.7 + t * 3)) * (0.4 + 0.6 * (u < kCur));
    c.fillStyle = u < kCur ? 'rgba(255,200,90,0.85)' : 'rgba(160,190,255,0.45)'; c.beginPath(); c.roundRect(xx - 6, y - h / 2, 12, h, 6); c.fill(); }
  c.restore();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + kCur * w, y, 16, 0, TAU); c.fill();
  c.font = '800 40px Poppins'; c.textAlign = 'center'; c.fillStyle = '#ffd24a'; c.shadowColor = '#ff9a2a'; c.shadowBlur = 16; c.fillText('★', x + tPico * w, y - 120);
}

// ───────────── escenas ─────────────
const CONC = () => M.ESC.concierto();
const medio = (pose, dz = 1, dx = 0, dy = 0) => { const c = M.encuadre(SOFI, pose, 'medio', { dx, dy }); c.z *= dz; return c; };
const caraCam = (pose, dz = 1, dx = 0, dy = 0) => { const c = M.encuadre(SOFI, pose, 'cara', { dx, dy }); c.z *= dz; return c; };
// Brazo en primer plano (pantalla): antebrazo diagonal con manga del suéter; k = piel de gallina
function tomaBrazo(t, k, fondo = CUARTO(), cam = { x: 900, y: 1150, z: 1.6 }) {
  M.pintaFondo(ui, fondo, cam, 0.9); M.sinCamara(ui);
  ui.save(); ui.translate(540, 1080); ui.rotate(-0.42); ui.scale(1.0 + 0.02 * Math.sin(t), 1.0 + 0.02 * Math.sin(t));
  ui.shadowColor = 'rgba(30,10,5,0.45)'; ui.shadowBlur = 50; ui.shadowOffsetY = 30;
  ui.fillStyle = SOFI.piel; ui.beginPath(); ui.roundRect(-900, -230, 1500, 460, 200); ui.fill(); ui.shadowColor = 'transparent';
  brazoPiel(ui, -900, -230, 1500, 460, k, t, SOFI.piel);
  // manga
  ui.fillStyle = M.lineal(ui, 0, -280, 0, 280, [[0, SOFI.ropaLuz], [0.5, SOFI.ropa.color], [1, SOFI.ropaOsc]]); ui.beginPath(); ui.roundRect(420, -290, 700, 580, 120); ui.fill();
  ui.strokeStyle = SOFI.ropaOsc; ui.lineWidth = 10; for (let i = 0; i < 6; i++) { ui.beginPath(); ui.moveTo(440 + i * 14, -270); ui.lineTo(440 + i * 14, 270); ui.stroke(); }
  ui.restore();
}
const ESCENAS = [
  { a: 0, nombre: '0 · Cuarto: escucha música (loop)', dibuja: t => tomaCuarto(t) },
  { a: () => tPal(0, 'piel') - 0.2, nombre: '1 · Brazo: piel de gallina', dibuja(t, e) {
      const k = suave(prog(t, e.ini + 0.3, e.ini + 1.6)); tomaBrazo(t, k);
      const tf = tPal(0, 'frío'); copoTachado(ui, 820, 600, 1.1, prog(t, tf - 0.2, tf + 0.1) * (1 - prog(t, e.fin - 0.2, e.fin)), prog(t, tf + 0.25, tf + 0.55));
    } },
  { a: () => tPal(0, 'emoción') - 0.25, nombre: '2 · Cara: emoción', dibuja(t, e) {
      const k = t - e.ini, pose = { x: SOFI_X, y: SOFI_Y, expr: M.mezclaExpr(DISFRUTA, M.EXPRH.feliz, prog(k, 0.1, 0.5)), cabezaRot: Math.sin(t * 2.5) * 0.05 };
      const cam = caraCam(pose, 1.0 + k * 0.03, 0, 60); M.pintaFondo(ui, CUARTO(), cam, 0.8); M.camara(ui, cam); const p = sofi(ui, pose, t);
      dopamina(ui, p.cabeza[0], p.cabeza[1] - 40, 260, prog(k, 0.1, 0.5), t); M.sinCamara(ui);
    } },
  { a: 1, nombre: '3 · Concierto: se llama frisson', dibuja(t, e) {
      const k = t - e.ini, pose = { x: 800, y: 1820, expr: M.EXPRH.feliz, brazos: { der: 'estirar', izq: 'estirar' }, cabezaRot: Math.sin(t * 4) * 0.04 };
      const cam = M.encuadre(SOFI, pose, 'entero'); cam.z *= 1.25 + k * 0.05; cam.y -= 40; M.pintaFondo(ui, CONC(), cam, 0.7); M.camara(ui, cam); sofi(ui, pose, t); M.sinCamara(ui);
      const kf = rebote(prog(t, tPal(1, 'frisson') - 0.1, tPal(1, 'frisson') + 0.35));
      if (kf > 0) { ui.save(); ui.translate(540, 640); ui.scale(kf, kf); ui.font = '800 150px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
        ui.shadowColor = '#ff4fa0'; ui.shadowBlur = 40; ui.fillStyle = '#ffe9f4'; ui.fillText('FRISSON', 0, 0); ui.shadowBlur = 0; ui.lineWidth = 4; ui.strokeStyle = '#ff7ac0'; ui.strokeText('FRISSON', 0, 0); ui.restore(); }
    } },
  { a: 2, nombre: '4 · Rayos X: músculo en la base del vello', dibuja(t, e) {
      const k = t - e.ini; tomaBrazo(t, 0, CUARTO(), { x: 1000, y: 1100, z: 1.7 });
      const tm = tPal(2, 'músculo');
      M.rayosX(ui, 540, 980, 360, prog(k, 0.1, 0.5), (c, r) => { const o = corteP(c, r, 0, 0, t);
        M.resaltar(c, [[o.musculo[0] - 70, o.musculo[1] - 60], [o.musculo[0] + 60, o.musculo[1] - 90], [o.musculo[0] + 90, o.musculo[1] + 20], [o.musculo[0] - 40, o.musculo[1] + 70]], prog(t, tm - 0.2, tm + 0.4), t); });
      M.flecha(ui, 540 + 160, 980 + 190, -PI * 0.75, prog(t, tm, tm + 0.3), t, 90);
      const tv = tPal(2, 'vello'); M.flecha(ui, 540 - 250, 980 - 60, 0.3, prog(t, tv, tv + 0.3) * (1 - prog(t, tm - 0.1, tm + 0.1)), t, 80);
    } },
  { a: 3, nombre: '5 · Concierto: llega la mejor parte', dibuja(t, e) {
      const k = t - e.ini, pose = { x: 800, y: 1820, expr: M.mezclaExpr(M.EXPRH.sonrisa, M.EXPRH.sorpresa, prog(k, 0.5, 1.2)), cabezaRot: Math.sin(t * 3) * 0.04 };
      const cam = medio(pose, 1.05 + k * 0.08); M.pintaFondo(ui, CONC(), cam, 0.7); M.camara(ui, cam); const p = sofi(ui, pose, t);
      notas(ui, p.cabeza[0] - 300, p.cabeza[1] + 120, t, 1); notas(ui, p.cabeza[0] + 300, p.cabeza[1] + 80, t + 0.5, 1);
      M.ondas(ui, p.cabeza[0] - 120, p.cabeza[1] + 20, PI, t, prog(k, 0.6, 1.0), '#ffd24a'); M.ondas(ui, p.cabeza[0] + 120, p.cabeza[1] + 20, 0, t, prog(k, 0.6, 1.0), '#ffd24a'); M.sinCamara(ui);
    } },
  { a: () => tPal(3, 'nervios') - 0.3, nombre: '6 · Rayos X: el nervio da la orden y el vello se para', dibuja(t, e) {
      tomaBrazo(t, suave(prog(t, tPal(3, 'contrae'), tPal(3, 'para') + 0.3)), CUARTO(), { x: 1050, y: 1150, z: 1.8 });
      const tn = tPal(3, 'nervios'), tc = tPal(3, 'contrae'), tv = tPal(3, 'vello');
      const kn = prog(t, tn, tc), kc = suave(prog(t, tc - 0.1, tv + 0.4));
      M.rayosX(ui, 540, 1000, 400, prog(t, e.ini, e.ini + 0.4), (c, r) => { const o = corteP(c, r, kc, kn, t);
        if (kc > 0.9) M.flecha(c, o.punta[0] + 40, o.punta[1] + 120, -PI / 2, prog(t, tv + 0.2, tv + 0.5), t, 80); });
    } },
  { a: 4, nombre: '7 · Rayos X: dopamina en el cerebro', dibuja(t, e) {
      const k = t - e.ini, pose = { x: SOFI_X, y: SOFI_Y, expr: DISFRUTA, cabezaRot: Math.sin(t * 2.5) * 0.05 };
      const cam = caraCam(pose, 0.72 + k * 0.02, 0, 120); M.pintaFondo(ui, CONC(), cam, 0.8); M.camara(ui, cam); const p = sofi(ui, pose, t); M.sinCamara(ui);
      const sx = W / 2 + (p.cabeza[0] - cam.x) * cam.z, sy = H / 2 + (p.cabeza[1] - cam.y) * cam.z;
      const td = tPal(4, 'dopamina');
      M.rayosX(ui, sx, sy - 60, 280, prog(k, 0.1, 0.5), (c, r) => { M.ANAT.cerebro(c, r * 0.85, t); dopamina(c, 0, -10, 170, prog(t, td - 0.2, td + 0.5), t, 34); });
    } },
  { a: 5, nombre: '8 · Presiente: la dopamina llega antes del pico', dibuja(t, e) {
      const k = t - e.ini, pose = { x: SOFI_X, y: SOFI_Y, expr: M.mezclaExpr(M.EXPRH.pensativo, M.EXPRH.sonrisa, prog(k, 2.4, 3.4)), mira: [0.3, -0.4] };
      const cam = medio(pose, 1.0 + k * 0.03, 0, 140); M.pintaFondo(ui, CUARTO(), cam, 0.75); M.camara(ui, cam); const p = sofi(ui, pose, t); M.sinCamara(ui);
      const kc = lerp(0.12, 0.62, k / (e.fin - e.ini)); barraCancion(ui, 140, 1380, 800, kc, 0.72, t);
      const tp = tPal(5, 'antes'); dopamina(ui, 540, 1010 - 340, 280, prog(t, tp - 0.1, tp + 0.6), t, 30);
      if (t > tp) M.flecha(ui, 140 + kc * 800, 1240, PI / 2, prog(t, tp, tp + 0.3), t, 70);
    } },
  { a: 6, nombre: '9 · Antepasados peludos', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 900, y: 1350, z: 1.15 + k * 0.04 }; M.pintaFondo(ui, MONTE(), cam, 0.7); M.camara(ui, cam);
      antepasado(ui, 700, 1820, 1.2, 0, t); antepasado(ui, 1250, 1760, 0.95, 0, t + 1); M.sinCamara(ui); M.recuerdo(ui, 1);
    } },
  { a: 7, nombre: '10 · Gato que se eriza', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 900, y: 1450, z: 1.35 + k * 0.04 }; M.pintaFondo(ui, CUARTO(), cam, 0.7); M.camara(ui, cam);
      const te = tPal(7, 'eriza'), ke = suave(prog(t, te - 0.1, te + 0.4)), g = { x: 920, y: 1780, s: 1.4 * (1 + 0.14 * ke), dir: -1, fase: 0, paso: 0, agachado: 0, cola: { ang: lerp(-1.9, -1.5, ke), curl: lerp(0.7, 0.05, ke), ancho: lerp(1, 1.8, ke) * 46 }, expr: M.mezclaExpr(M.EXPR.normal, M.EXPR.sorpresa, ke), cuerpoRot: 0 };
      M.gato(ui, M.PELAJES.gris, 'gris', g, t);
      if (ke > 0) { ui.save(); ui.strokeStyle = M.alfa('#f2f2f2', 0.7 * ke); ui.lineWidth = 4; ui.lineCap = 'round'; const R = M.rng(3);
        for (let i = 0; i < 70; i++) { const a = -PI + R() * PI * 0.95, cx = 920 + 40, cy = 1780 - 300 * g.s / 1.4, rx = 330 * g.s / 1.4, ry = 260 * g.s / 1.4, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ui.beginPath(); ui.moveTo(x, y); ui.lineTo(x + Math.cos(a) * 26 * ke, y + Math.sin(a) * 26 * ke); ui.stroke(); } ui.restore(); }
      M.sinCamara(ui);
    } },
  { a: () => tPal(7, 'abrigaba') - 0.25, nombre: '11 · El pelo parado: abrigo y verse más grande', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 900, y: 1300, z: 1.1 + k * 0.03 }; M.pintaFondo(ui, MONTE(), cam, 0.7); M.camara(ui, cam);
      const tg = tPal(7, 'grandes'), er = suave(prog(t, e.ini + 0.1, e.ini + 0.8));
      antepasado(ui, 900, 1820, 1.2, er, t);
      const kg = prog(t, tg - 0.5, tg + 0.1), s2 = 1.2 * (1 + 0.1 * er) * 1.08;
      M.resaltar(ui, [[900 - 300 * s2, 1820], [900 - 290 * s2, 1820 - 420 * s2], [900 - 140 * s2, 1820 - 820 * s2], [900 + 140 * s2, 1820 - 820 * s2], [900 + 300 * s2, 1820 - 420 * s2], [900 + 300 * s2, 1820]], kg, t);
      for (const [x, y, a] of [[900 - 360 * s2, 1820 - 450 * s2, PI], [900 + 360 * s2, 1820 - 450 * s2, 0], [900, 1820 - 900 * s2, -PI / 2]]) M.flecha(ui, x, y, a, prog(t, tg, tg + 0.3), t, 70);
      M.sinCamara(ui);
      const ta = tPal(7, 'abrigaba'); if (t < tg - 0.4) { const ka = prog(t, ta - 0.1, ta + 0.3); for (let i = 0; i < 8; i++) { const s3 = ((t * 0.5 + i / 8) % 1); ui.fillStyle = M.alfa('#ffb060', ka * 0.5 * Math.sin(PI * s3)); ui.beginPath(); ui.arc(540 + Math.cos(i * 0.8) * 340, 1000 - s3 * 300, 22, 0, TAU); ui.fill(); } }
      M.recuerdo(ui, 1);
    } },
  { a: 8, nombre: '12 · No a todos les pasa', dibuja(t, e) {
      const k = t - e.ini, cam = { x: 800, y: 1250, z: 1.12 + k * 0.03 }; M.pintaFondo(ui, CONC(), cam, 0.7); M.camara(ui, cam);
      const pa = { x: 540, y: 1840, s: 0.92, expr: DISFRUTA, cabezaRot: Math.sin(t * 2.5) * 0.06 }, pb = { x: 1080, y: 1840, s: 0.95, expr: M.EXPRH.pensativo, brazos: 'cruzados', mira: [-0.5, 0] };
      const p = sofi(ui, pa, t); M.humano(ui, AMIGO, pb, t);
      dopamina(ui, p.cabeza[0], p.cabeza[1] + 300, 200, prog(k, 0.3, 0.8), t, 20); M.sinCamara(ui);
    } },
  { a: () => tPal(8, 'conexiones') - 0.9, nombre: '13 · Rayos X: más conexiones entre oír y sentir', dibuja(t, e) {
      const k = t - e.ini, pose = { x: SOFI_X, y: SOFI_Y, expr: DISFRUTA, cabezaRot: Math.sin(t * 2.5) * 0.04 };
      const cam = caraCam(pose, 0.72 + k * 0.02, 0, 120); M.pintaFondo(ui, CONC(), cam, 0.8); M.camara(ui, cam); const p = sofi(ui, pose, t); M.sinCamara(ui);
      const sx = W / 2 + (p.cabeza[0] - cam.x) * cam.z, sy = H / 2 + (p.cabeza[1] - cam.y) * cam.z;
      const to = tPal(8, 'oye'), ts = tPal(8, 'siente'), tc = tPal(8, 'conexiones');
      M.rayosX(ui, sx, sy - 60, 300, prog(k, 0.1, 0.5), (c, r) => { M.ANAT.cerebro(c, r * 0.85, t, 0.6);
        const A = [40, 10], B = [-70, -40], kk = prog(t, tc - 0.1, tc + 0.8);
        for (let i = 0; i < 9; i++) if (kk > i / 9) M.neon(c, [A, [lerp(A[0], B[0], 0.5) + (i - 4) * 4, lerp(A[1], B[1], 0.5) - 30 + (i - 4) * 9], B], i % 2 ? '#ffd24a' : '#8fd0ff', 3, false, 0.9);
        const ko = prog(t, to - 0.1, to + 0.3), ks = prog(t, ts - 0.1, ts + 0.3);
        c.save(); c.globalCompositeOperation = 'lighter'; if (ko > 0) M.mancha(c, A[0], A[1], 50 * ko, 'rgba(120,200,255,0.9)'); if (ks > 0) M.mancha(c, B[0], B[1], 50 * ks, 'rgba(255,120,180,0.9)'); c.restore();
        c.font = '800 34px Poppins'; c.textAlign = 'center'; c.fillStyle = M.alfa('#bfe6ff', ko); c.fillText('OÍR', A[0] + 30, A[1] + 80); c.fillStyle = M.alfa('#ffc0dd', ks); c.fillText('SENTIR', B[0] - 20, B[1] - 60); });
    } },
  { a: 9, nombre: '14 · No es frío: aplausos por dentro', dibuja(t, e) {
      const k = t - e.ini, pose = { x: SOFI_X, y: SOFI_Y, expr: M.EXPRH.feliz, brazos: 'abrazarse', cabezaRot: Math.sin(t * 2.5) * 0.05 };
      const cam = medio(pose, 1.0 + k * 0.04); M.pintaFondo(ui, CUARTO(), cam, 0.75); M.camara(ui, cam); const p = sofi(ui, pose, t); M.sinCamara(ui);
      copoTachado(ui, 830, 560, 0.8, prog(k, 0.1, 0.4) * (1 - prog(k, 1.6, 1.9)), prog(k, 0.5, 0.8));
      const ta = tPal(9, 'aplaudiendo'), ka = prog(t, ta - 0.2, ta + 0.3);
      for (let i = 0; i < 8; i++) { const s = prog(t, ta - 0.2 + i * 0.18, ta + 1.4 + i * 0.18); if (s > 0 && s < 1) M.corazon(ui, 540 + Math.sin(i * 2.1) * 330, 1300 - s * 600, 1.5, M.alfa(['#ff6f8f', '#ffd24a'][i % 2], Math.sin(PI * s))); }
      dopamina(ui, 540, 1250, 300, ka, t, 30);
    } },
  { a: 10, nombre: '15 · Sígueme', dibuja(t, e) {
      const k = t - e.ini, ts = tPal(10, 'sígueme'), pose = { x: SOFI_X, y: SOFI_Y, expr: M.EXPRH.sonrisa, brazos: t > ts + 0.2 && t < ts + 1.8 ? 'saludar' : 'reposo', mira: [0, 0] };
      const cam = medio(pose, 1.0 + k * 0.03, 0, 60); M.pintaFondo(ui, CUARTO(), cam, 0.75); M.camara(ui, cam); sofi(ui, pose, t); M.sinCamara(ui);
    } },
  { a: () => tPal(10, 'brazo') - 0.15, nombre: '16 · Fíjate en tu brazo', dibuja(t, e) { tomaBrazo(t, 0); } },
  { a: () => DUR - 1.2, nombre: '17 · Cuarto (vuelve al inicio)', dibuja: t => tomaCuarto(t - DUR) },
];
ESCENAS.forEach(e => { const v = typeof e.a === 'function' ? e.a() : e.a === 0 ? 0 : Number.isInteger(e.a) ? L(e.a).ini - 0.12 : e.a; e.ini = Math.round(v * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : DUR; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  M.sinCamara(ui); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); M.sinCamara(ui);
  M.vineta(ui, 0.22);
  if (t < L(10).fin + 0.3) M.subtitulos(ui, TROZOS, t, { y: 250, tam: 62 });
  const kd = prog(t, 0.3, 0.6) * (1 - prog(t, 4.3, 4.6)); if (kd > 0) { ui.save(); ui.globalAlpha = kd; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillStyle = 'rgba(255,255,255,0.75)'; ui.shadowColor = 'rgba(0,0,0,0.35)'; ui.shadowBlur = 8; ui.fillText('DÍA 1 · LO QUE TU CUERPO HACE SIN AVISAR', W / 2, 150); ui.restore(); }
  M.marca(ui, '@xanderrr', 1390);
  const ts = tPal(10, 'sígueme'); M.tarjetaSeguir(ui, t, { t0: ts - 0.25, tClic: ts + 0.7, tFin: ts + 2.4, x: 540, y: 470, nombre: '@xanderrr', avatar: AVATAR });
  if (e.ini > 0) M.destello(ui, t, e.ini);
};
await document.fonts.load('700 62px Poppins'); await document.fonts.load('800 62px Poppins');
[CUARTO, CONC, MONTE].forEach(f => f());
window.listo = true;
