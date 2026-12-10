// Mente · Día 1 · ¿Por qué te sientes culpable cuando descansas?
// Animación 2D plana, paleta morada nocturna, personajes sin cara. Loop: el último cuadro es el primero.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
const W = 1080, H = 1920, PI = Math.PI, BLANCO = '#ffffff', LILA = '#b9a4ff', ROSA = '#ff8fb1', AMA = '#ffd98a';
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const rebote = k => { const c = 1.70158 * 1.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function azar(semilla) { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const ui = document.getElementById('ui').getContext('2d'); document.getElementById('gl').style.display = 'none';
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const sh = (blur = 24, y = 8, c = 'rgba(0,0,0,0.35)') => { ui.shadowColor = c; ui.shadowBlur = blur; ui.shadowOffsetY = y; };
const nosh = () => { ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0; };
function camara(cx, cy, z) { ui.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z); }
const sinCam = () => ui.setTransform(1, 0, 0, 1, 0, 0);
const aparece = (t, t0, d = 0.4) => clamp((t - t0) / d);

// ---------- subtítulos arriba, palabra por palabra, palabra clave con fondo morado ----------
const SUBS = ['¿Te has dado cuenta de que cuando por fin *descansas…* te sientes *culpable?*',
  'Te sientas en el *sillón…* y una voz por dentro te dice: «deberías estar *haciendo algo».*',
  'Eso no te hace *flojo.* Ni *débil.*', 'Muchas veces… es algo que aprendiste *de niño.*',
  'Quizá en tu casa, el *cariño* llegaba cuando *hacías cosas.*', 'Cuando *ayudabas.* Cuando sacabas *buenas notas.* Cuando *no molestabas.*',
  'Y descansar… se veía como *pereza.*', 'Así, tu cuerpo aprendió una *regla:* «si no estoy haciendo algo, *no valgo».*',
  '*Día 1* explicando lo que tu mente *no te dice.* *Sígueme,* que ahora viene *lo importante.*',
  'Esa regla te *sirvió* de niño. Te ayudó a sentirte *querido.*', 'Pero hoy eres *adulto…* y la regla *sigue sonando.*',
  'Por eso, cuando aparezca la *culpa,* no la *pelees.*', 'Pregúntale: «¿de quién es *esta voz?»*', 'Muchas veces… *no es la tuya.*',
  'Descansar no es un *premio* que tengas que ganarte. Es algo que tu cuerpo *necesita.*',
  'Si te pasa, comenta *«me pasa»…* y *sígueme* para entender tu mente.', 'Porque la próxima vez que te sientes a *descansar…* acuérdate de esta *pregunta:*'];
const HABLADO = { '1': 3 };
function palabras(marcado) {
  const out = []; let oro = false;
  marcado.split(/(\*)/).forEach(tr => { if (tr === '*') oro = !oro; else tr.split(/\s+/).filter(Boolean).forEach(p => out.push({ txt: p, oro })); });
  for (let i = out.length - 2; i >= 0; i--) if (/^[¿¡…"«]+$/.test(out[i].txt)) { out[i + 1].txt = out[i].txt + out[i + 1].txt; out.splice(i, 1); }
  return out;
}
const TROZOS = (() => {
  const out = [];
  T.lineas.forEach((l, i) => {
    const ps = palabras(SUBS[i]), peso = ps.map(p => HABLADO[p.txt.replace(/[^\d]/g, '')] || p.txt.replace(/[^\p{L}\d]/gu, '').length + 2), tot = peso.reduce((a, b) => a + b, 0);
    let acc = 0; ps.forEach((p, j) => { p.t = l.ini + (l.fin - l.ini) * acc / tot; acc += peso[j]; });
    let cur = [];
    ps.forEach((p, j) => { cur.push(p); const sig = ps[j + 1], largo = cur.map(q => q.txt).join(' ').length;
      if (!sig || /[,.:;…?!]["»]?$/.test(p.txt) || cur.length >= 4 || largo + sig.txt.length + 1 > 22) { out.push({ ps: cur, ini: cur[0].t }); cur = []; } });
  });
  out.forEach((c, k) => (c.fin = out[k + 1] ? out[k + 1].ini : T.dur));
  return out;
})();
function subtitulo(t) {
  if (t > T.lineas.at(-1).fin + 0.1) return;
  const c = TROZOS.find(c => t >= c.ini - 0.03 && t < c.fin - 0.03); if (!c) return;
  const TAM = 72; ui.font = `700 ${TAM}px Poppins`;
  const esp = ui.measureText(' ').width, ws = c.ps.map(p => ui.measureText(p.txt).width), ancho = ws.reduce((a, b) => a + b, 0) + esp * (ws.length - 1);
  const esc = Math.min(1, 960 / ancho);
  ui.save(); ui.translate(W / 2, 330); ui.scale(esc, esc); ui.textBaseline = 'middle'; ui.textAlign = 'left';
  let x = -ancho / 2;
  c.ps.forEach((p, i) => {
    const a = aparece(t, p.t - 0.04, 0.12); if (a <= 0) { x += ws[i] + esp; return; }
    ui.globalAlpha = a;
    if (p.oro) { ui.fillStyle = 'rgba(120,88,220,0.78)'; rect(x - 10, -TAM * 0.55, ws[i] + 20, TAM * 1.08, 12); ui.fill(); }
    ui.shadowColor = 'rgba(0,0,0,0.6)'; ui.shadowBlur = 14; ui.shadowOffsetY = 4; ui.fillStyle = BLANCO; ui.fillText(p.txt, x, 2); nosh();
    x += ws[i] + esp;
  });
  ui.restore();
}

// ---------- piezas de interfaz ----------
function pildora(t, t0, partes, { cy = 560, hasta = 1e9, cx = W / 2 } = {}) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k));
  const ws = partes.map(([s, , tam]) => { ui.font = `800 ${tam}px Poppins`; return ui.measureText(s).width; }), sep = 20, w = ws.reduce((a, b) => a + b, 0) + sep * (partes.length - 1) + 80, h = Math.max(...partes.map(p => p[2])) * 1.5;
  ui.save(); ui.translate(cx, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  sh(30, 10, 'rgba(10,5,25,0.5)'); rect(-w / 2, -h / 2, w, h, h / 2); ui.fillStyle = 'rgba(30,24,48,0.92)'; ui.fill(); nosh();
  ui.lineWidth = 3; ui.strokeStyle = 'rgba(185,164,255,0.35)'; ui.stroke();
  let x = -w / 2 + 40; ui.textBaseline = 'alphabetic'; ui.textAlign = 'left';
  partes.forEach(([s, col, tam], i) => { ui.font = `800 ${tam}px Poppins`; ui.fillStyle = col; ui.fillText(s, x, tam * 0.36); x += ws[i] + sep; });
  ui.restore();
}
function contador(t, t0, { a, etiqueta, color = LILA, cy = 600, hasta = 1e9 }) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.3), esc = lerp(0.55, 1, rebote(k));
  ui.font = '800 150px Poppins'; const wn = ui.measureText(a).width; ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; const we = ui.measureText(etiqueta).width; ui.letterSpacing = '0px';
  const w = Math.max(wn, we) + 100, h = 260;
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  sh(36, 12, 'rgba(10,5,25,0.55)'); rect(-w / 2, -h / 2, w, h, 34); ui.fillStyle = 'rgba(30,24,48,0.94)'; ui.fill(); nosh();
  ui.lineWidth = 3; ui.strokeStyle = 'rgba(185,164,255,0.35)'; ui.stroke();
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(a, 0, -24);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 84); ui.letterSpacing = '0px';
  ui.restore();
}
// botón de seguir (estilo red social)
function seguir(t, t0, cy = 900) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k)), late = 1 + 0.04 * Math.sin((t - t0) * 6);
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc * late, esc * late); ui.globalAlpha = clamp(k * 3);
  ui.font = '800 84px Poppins'; const w = ui.measureText('SÍGUEME').width + 220;
  sh(30, 10, 'rgba(10,5,25,0.5)'); rect(-w / 2, -70, w, 140, 70); ui.fillStyle = '#7a5ce0'; ui.fill(); nosh();
  ui.fillStyle = BLANCO; ui.beginPath(); ui.arc(-w / 2 + 78, 0, 42, 0, 7); ui.fill();
  ui.strokeStyle = '#7a5ce0'; ui.lineWidth = 11; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 78, -20); ui.lineTo(-w / 2 + 78, 20); ui.moveTo(-w / 2 + 58, 0); ui.lineTo(-w / 2 + 98, 0); ui.stroke();
  ui.fillStyle = BLANCO; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText('SÍGUEME', -w / 2 + 145, 4);
  ui.restore();
}
// globo de diálogo: claro (alguien habla) u oscuro (la voz interna)
function globo(t, t0, txt, x, y, { hasta = 1e9, tam = 46, oscuro = false, cola = -1, tiembla = 0, alfa = 1 } = {}) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.3), esc = lerp(0.5, 1, rebote(k)), ls = txt.split('\n');
  ui.font = `700 ${tam}px Poppins`; const w = Math.max(...ls.map(s => ui.measureText(s).width)) + 70, h = ls.length * tam * 1.25 + 46;
  const dx = tiembla * Math.sin(t * 47) * 5, dy = tiembla * Math.cos(t * 39) * 4;
  ui.save(); ui.translate(x + dx, y + dy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3) * alfa;
  sh(24, 8, oscuro ? 'rgba(255,60,110,0.35)' : 'rgba(10,5,25,0.4)');
  ui.fillStyle = oscuro ? '#2a1424' : '#f6f2fb';
  rect(-w / 2, -h / 2, w, h, 22); ui.fill();
  ui.beginPath(); ui.moveTo(cola * 30 - 18, h / 2 - 2); ui.lineTo(cola * 70, h / 2 + 42); ui.lineTo(cola * 30 + 22, h / 2 - 2); ui.fill(); nosh();
  if (oscuro) { ui.lineWidth = 4; ui.strokeStyle = 'rgba(255,110,150,0.75)'; rect(-w / 2, -h / 2, w, h, 22); ui.stroke(); }
  ui.fillStyle = oscuro ? '#ffd3e0' : '#2a2238'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  ls.forEach((s, i) => ui.fillText(s, 0, (i - (ls.length - 1) / 2) * tam * 1.25 + 2));
  ui.restore();
}
// etiqueta con línea (como «Hombros arriba»)
function etiquetaL(t, t0, txt, x, y, lx, ly, hasta = 1e9) {
  if (t < t0 || t > hasta) return; const a = aparece(t, t0, 0.35);
  ui.save(); ui.globalAlpha = a; ui.strokeStyle = 'rgba(255,255,255,0.8)'; ui.lineWidth = 3;
  ui.beginPath(); ui.moveTo(x, y + 18); ui.lineTo(lerp(x, lx, a), lerp(y + 18, ly, a)); ui.stroke();
  ui.fillStyle = BLANCO; ui.beginPath(); ui.arc(lx, ly, 6 * a, 0, 7); ui.fill();
  ui.font = '700 40px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'alphabetic'; ui.shadowColor = 'rgba(0,0,0,0.6)'; ui.shadowBlur = 10; ui.fillText(txt, x, y); ui.restore();
}
// papelito tachado (Flojo, Débil)
function tachado(t, t0, t1, txt, x, y, rot = -0.05) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.3), esc = lerp(0.5, 1, rebote(k)), tc = suave(prog(t, t1, t1 + 0.35));
  ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.font = '700 64px Poppins'; const w = ui.measureText(txt).width + 80;
  sh(20, 8); rect(-w / 2, -55, w, 110, 14); ui.fillStyle = '#f6f2fb'; ui.fill(); nosh();
  ui.fillStyle = '#2a2238'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 4);
  if (tc > 0) { ui.strokeStyle = '#e8487a'; ui.lineWidth = 10; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 20, 4); ui.lineTo(-w / 2 + 20 + (w - 40) * tc, -2); ui.stroke(); }
  ui.restore();
}
function corazon(x, y, s, a = 1, col = ROSA) {
  if (a <= 0) return; ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= a; ui.fillStyle = col; sh(18, 0, 'rgba(255,120,170,0.6)');
  ui.beginPath(); ui.moveTo(0, 18); ui.bezierCurveTo(-34, -6, -22, -34, 0, -18); ui.bezierCurveTo(22, -34, 34, -6, 0, 18); ui.fill(); nosh(); ui.restore();
}
// corazones que suben de (x0,y0) a (x1,y1)
function corazones(t, t0, x0, y0, x1, y1, n = 4, hasta = 1e9) {
  if (t < t0) return;
  for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.55 + i / n) % 1, nace = t - t0 - i / (n * 0.55); if (nace < 0) continue;
    const a = Math.sin(u * PI) * clamp((hasta - t) / 0.4); corazon(lerp(x0, x1, u) + Math.sin(u * 9 + i) * 24, lerp(y0, y1, u) - Math.sin(u * PI) * 120, 1 + u * 0.4, a); }
}
function zigzag(t, x, y, s = 1, a = 1) {
  if (a <= 0) return; ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= a; ui.strokeStyle = '#ff6b8e'; ui.lineWidth = 7; ui.lineCap = 'round'; ui.lineJoin = 'round';
  [[0, 0, -0.5], [46, 30, 0.2]].forEach(([dx, dy, r], i) => { const j = 1 + 0.12 * Math.sin(t * 14 + i * 2); ui.save(); ui.translate(dx, dy); ui.rotate(r); ui.scale(j, j);
    ui.beginPath(); ui.moveTo(-18, 10); ui.lineTo(-6, -12); ui.lineTo(4, 10); ui.lineTo(16, -12); ui.stroke(); ui.restore(); });
  ui.restore();
}
// ondas de sonido
function ondas(t, x, y, a = 1) {
  if (a <= 0) return; ui.save(); ui.strokeStyle = 'rgba(255,143,177,0.8)'; ui.lineWidth = 6; ui.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const u = ((t * 0.9) + i / 3) % 1; ui.globalAlpha = a * Math.sin(u * PI); [-1, 1].forEach(k => { ui.beginPath(); ui.arc(x, y, 50 + u * 120, k > 0 ? -0.5 : PI - 0.5, k > 0 ? 0.5 : PI + 0.5); ui.stroke(); }); }
  ui.restore();
}

// ---------- personajes sin cara ----------
// origen = cadera. sentado: piernas hacia abajo desde el asiento. brazos: ángulo hacia afuera desde «colgando».
function persona(x, y, s, o = {}) {
  const { camisa = '#7cbf9e', pant = '#2e3350', piel = '#d9a487', pelo = '#2a1e1c', peinado = 'corto', sentado = false, bI = 0.14, bD = 0.14, hombros = 0, alfa = 1, inclina = 0, brilla = 0, hoja = 0, cabezaI = 0 } = o;
  if (alfa <= 0) return;
  ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= alfa;
  if (brilla > 0) { const g = ui.createRadialGradient(0, -200, 40, 0, -200, 420); g.addColorStop(0, `rgba(255,214,140,${0.35 * brilla})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ui.fillStyle = g; ui.fillRect(-450, -650, 900, 950); }
  const zap = '#1b1724';
  ui.fillStyle = pant;
  if (sentado) { rect(-80, -20, 160, 60, 26); ui.fill(); }
  else { [-1, 1].forEach(k => { rect(k * 32 - 24, -24, 48, 278, 22); ui.fill(); }); ui.fillStyle = zap; [-1, 1].forEach(k => { ui.beginPath(); ui.ellipse(k * 36, 258, 36, 16, 0, 0, 7); ui.fill(); }); }
  ui.rotate(inclina);
  const hy = hombros;
  // pelo largo por detrás
  if (peinado === 'largo') { ui.fillStyle = pelo; rect(-64, -430 + hy, 128, 170, 56); ui.fill(); }
  // torso
  rect(-78, -292 + hy * 0.5, 156, 312 - hy * 0.5, 58); ui.fillStyle = camisa; ui.fill();
  ui.save(); ui.clip(); ui.fillStyle = 'rgba(0,0,0,0.13)'; ui.fillRect(26, -320, 80, 360); ui.restore();
  // brazos
  [[-1, bI], [1, bD]].forEach(([k, a]) => { ui.save(); ui.translate(k * 64, -258 + hy); ui.rotate(-k * a);
    rect(-23, -6, 46, 222, 23); ui.fillStyle = camisa; ui.fill(); ui.fillStyle = 'rgba(0,0,0,0.08)'; ui.fill();
    ui.fillStyle = piel; ui.beginPath(); ui.arc(0, 222, 23, 0, 7); ui.fill();
    if (hoja && k === 1) { ui.save(); ui.translate(0, 250); ui.rotate(k * a - 0.1); sh(12, 4); ui.fillStyle = '#fbf8f0'; ui.fillRect(-70, -10, 140, 104); nosh();
      ui.strokeStyle = '#e0604a'; ui.lineWidth = 5; ui.beginPath(); ui.moveTo(-40, 50); ui.lineTo(-40, 20); ui.lineTo(-15, 2); ui.lineTo(10, 20); ui.lineTo(10, 50); ui.closePath(); ui.stroke();
      ui.fillStyle = '#f4c84a'; ui.beginPath(); ui.arc(42, 14, 13, 0, 7); ui.fill(); ui.strokeStyle = '#5a8ad8'; [24, 40, 54].forEach(px => { ui.beginPath(); ui.moveTo(px, 82); ui.lineTo(px, 56); ui.stroke(); }); ui.restore(); }
    ui.restore(); });
  // cuello y cabeza (sin cara)
  ui.fillStyle = piel; ui.fillRect(-19, -326 + hy, 38, 44);
  ui.save(); ui.translate(0, -378 + hy); ui.rotate(cabezaI);
  ui.beginPath(); ui.ellipse(0, 0, 54, 64, 0, 0, 7); ui.fill();
  ui.fillStyle = 'rgba(0,0,0,0.07)'; ui.beginPath(); ui.ellipse(16, 4, 38, 58, 0, -PI / 2, PI / 2); ui.fill();
  ui.fillStyle = pelo; ui.beginPath(); ui.ellipse(0, -18, 58, 52, 0, PI * 0.96, PI * 2.04); ui.fill();
  if (peinado === 'largo') { ui.beginPath(); ui.ellipse(-30, -26, 40, 34, -0.4, 0, 7); ui.fill(); }
  ui.restore();
  ui.restore();
}

// piernas de alguien sentado, vistas de frente: rodillas hacia nosotros y canillas hacia abajo (van delante del cojín)
function piernasSentado(x, y, s, { pant = '#2e3350', alfa = 1, inclina = 0 } = {}) {
  if (alfa <= 0) return; ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= alfa;
  [-1, 1].forEach(k => { ui.fillStyle = pant; rect(k * 38 - 25, 86, 50, 128, 20); ui.fill();
    ui.fillStyle = '#1b1724'; ui.beginPath(); ui.ellipse(k * 40, 212, 36, 15, 0, 0, 7); ui.fill();
    ui.fillStyle = pant; rect(k * 38 - 33, 34, 66, 80, 30); ui.fill(); ui.fillStyle = 'rgba(255,255,255,0.06)'; ui.beginPath(); ui.ellipse(k * 38 - 6, 56, 18, 12, 0, 0, 7); ui.fill(); });
  ui.restore();
}
// ---------- escenarios ----------
const C = { pared: '#2c2442', pared2: '#1f1930', piso: '#2a1f2c', piso2: '#231a26', sofa: '#6a5a9e', sofa2: '#5a4b8a', sofa3: '#7b6bb2' };
function fondoPared(c1, c2) { const g = ui.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3); }
function piso(y, c1 = C.piso, c2 = C.piso2) {
  ui.fillStyle = c1; ui.fillRect(-W, y, W * 3, H * 2); ui.fillStyle = 'rgba(0,0,0,0.25)'; ui.fillRect(-W, y, W * 3, 14);
  ui.strokeStyle = c2; ui.lineWidth = 4; for (let i = 1; i < 8; i++) { const yy = y + i * i * 9 + i * 20; ui.beginPath(); ui.moveTo(-W, yy); ui.lineTo(W * 2, yy); ui.stroke(); }
}
function cuadroLuna(x, y, w, h) {
  sh(20, 8); rect(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, 8); ui.fillStyle = '#211a30'; ui.fill(); nosh();
  ui.save(); rect(x - w / 2, y - h / 2, w, h, 4); ui.clip();
  const g = ui.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#5a4a82'); g.addColorStop(1, '#3a2f5a'); ui.fillStyle = g; ui.fillRect(x - w / 2, y - h / 2, w, h);
  ui.fillStyle = '#e8c87e'; ui.beginPath(); ui.arc(x + w * 0.22, y - h * 0.12, h * 0.17, 0, 7); ui.fill();
  ui.fillStyle = '#2e2548'; ui.beginPath(); ui.moveTo(x - w / 2, y + h / 2); ui.quadraticCurveTo(x - w * 0.1, y + h * 0.05, x + w / 2, y + h * 0.3); ui.lineTo(x + w / 2, y + h / 2); ui.fill();
  ui.restore();
}
function ventanaCiudad(x, y, w, h, calida = false) {
  sh(20, 6); rect(x - 12, y - 12, w + 24, h + 24, 8); ui.fillStyle = calida ? '#4a3a52' : '#251d36'; ui.fill(); nosh();
  ui.save(); rect(x, y, w, h, 4); ui.clip();
  if (calida) { const g = ui.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f2d3a0'); g.addColorStop(1, '#e6b878'); ui.fillStyle = g; ui.fillRect(x, y, w, h); }
  else { ui.fillStyle = '#171330'; ui.fillRect(x, y, w, h); const r = azar(5);
    for (let i = 0; i < 5; i++) { const bx = x + i * w / 5, bh = h * (0.35 + r() * 0.4); ui.fillStyle = '#2a2350'; ui.fillRect(bx, y + h - bh, w / 5 - 6, bh);
      for (let j = 0; j < 8; j++) if (r() > 0.55) { ui.fillStyle = '#e8c87e'; ui.fillRect(bx + 8 + (j % 2) * 20, y + h - bh + 16 + Math.floor(j / 2) * 34, 10, 14); } } }
  ui.restore(); ui.fillStyle = calida ? '#4a3a52' : '#251d36'; ui.fillRect(x + w / 2 - 6, y, 12, h); ui.fillRect(x, y + h * 0.45, w, 12);
}
function lampara(x, y, int = 1) {
  const g = ui.createRadialGradient(x, y - 560, 20, x, y - 560, 700); g.addColorStop(0, `rgba(255,214,150,${0.42 * int})`); g.addColorStop(0.4, `rgba(255,190,130,${0.14 * int})`); g.addColorStop(1, 'rgba(255,190,130,0)');
  ui.fillStyle = g; ui.fillRect(x - 900, y - 1300, 1800, 1700);
  ui.fillStyle = '#1d1726'; ui.fillRect(x - 6, y - 520, 12, 520); ui.beginPath(); ui.ellipse(x, y, 60, 14, 0, 0, 7); ui.fill();
  ui.fillStyle = '#e9d6b0'; ui.beginPath(); ui.moveTo(x - 50, y - 620); ui.lineTo(x + 50, y - 620); ui.lineTo(x + 86, y - 520); ui.lineTo(x - 86, y - 520); ui.closePath(); ui.fill();
  ui.fillStyle = `rgba(255,230,180,${0.9 * int})`; ui.beginPath(); ui.ellipse(x, y - 520, 86, 12, 0, 0, 7); ui.fill();
}
function sofa(x, y, w = 640) {
  sh(30, 14, 'rgba(0,0,0,0.4)'); rect(x - w / 2, y - 250, w, 270, 46); ui.fillStyle = C.sofa2; ui.fill(); nosh();
  ui.fillStyle = C.sofa; [-1, 1].forEach(k => { rect(x + k * w / 4 - w / 4 + 14, y - 226, w / 2 - 28, 220, 34); ui.fill(); });
  ui.fillStyle = '#1b1622'; [-1, 1].forEach(k => ui.fillRect(x + k * (w / 2 - 20) - 10, y + 100, 20, 34));
}
function sofaFrente(x, y, w = 640) {
  sh(14, 6, 'rgba(0,0,0,0.3)'); rect(x - w / 2 + 10, y - 20, w - 20, 120, 28); ui.fillStyle = C.sofa3; ui.fill(); nosh(); ui.fillStyle = 'rgba(0,0,0,0.12)'; ui.fillRect(x - w / 2 + 20, y + 70, w - 40, 20);
  [-1, 1].forEach(k => { sh(16, 6, 'rgba(0,0,0,0.35)'); rect(x + k * (w / 2) - 52, y - 140, 104, 250, 44); ui.fillStyle = C.sofa2; ui.fill(); nosh(); });
}
function mesitaTe(x, y, t, a = 1) {
  if (a <= 0) return; ui.save(); ui.globalAlpha *= a;
  ui.fillStyle = '#3a2c3c'; ui.fillRect(x - 70, y, 140, 16); ui.fillRect(x - 8, y, 16, 160); ui.fillRect(x - 50, y + 150, 100, 12);
  ui.fillStyle = '#f1ece6'; rect(x - 26, y - 46, 52, 46, 8); ui.fill(); ui.strokeStyle = '#f1ece6'; ui.lineWidth = 7; ui.beginPath(); ui.arc(x + 30, y - 24, 12, -PI / 2, PI / 2); ui.stroke();
  ui.strokeStyle = 'rgba(255,255,255,0.35)'; ui.lineWidth = 5; ui.lineCap = 'round';
  for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i * 0.5) % 1; ui.globalAlpha = a * Math.sin(u * PI) * 0.8; ui.beginPath(); ui.moveTo(x - 8 + i * 14, y - 56 - u * 30); ui.bezierCurveTo(x + 10 + i * 14, y - 80 - u * 40, x - 20 + i * 14, y - 100 - u * 50, x + i * 14, y - 130 - u * 60); ui.stroke(); }
  ui.restore();
}
// sala de hoy: adulto en el sofá (y opcionalmente el niño que fue)
const SOFA_Y = 1330, ADU_X = 440, NIN_X = 660;
function sala(t, o = {}) {
  const { lamp = 1, nino = 0, ninoX = NIN_X, adulto = {}, ninoO = {}, te = 0, fantasma = 0 } = o;
  fondoPared(C.pared, C.pared2); piso(1500);
  ventanaCiudad(-40, 560, 200, 380); cuadroLuna(540, 690, 400, 250);
  if (fantasma > 0) persona(820, 1260, 1.02, { camisa: '#c96a6a', peinado: 'largo', pelo: '#4a3226', alfa: fantasma * 0.4, bI: 0.1, bD: 0.1 });
  lampara(940, 1500, lamp);
  sofa(540, SOFA_Y);
  mesitaTe(135, 1360, t, te);
  const resp = 2.5 * Math.sin(t * 1.6);
  const HY = SOFA_Y - 40, NO = { sentado: true, camisa: '#f2b84a', pant: '#3a3f66', alfa: nino, ...ninoO };
  persona(ADU_X, HY, 1.0, { sentado: true, hombros: resp, ...adulto });
  if (nino > 0) persona(ninoX, HY + 8, 0.62, NO);
  sofaFrente(540, SOFA_Y);
  piernasSentado(ADU_X, HY, 1.0, adulto);
  if (nino > 0) piernasSentado(ninoX, HY + 8, 0.62, NO);
}
// casa de la infancia: ventana cálida, repisa, papá y mamá
function casa(t, o = {}) {
  const { papas = 1 } = o;
  fondoPared('#352a4a', '#261e36'); piso(1560, '#2e2230', '#271c29');
  ventanaCiudad(560, 520, 300, 420, true);
  const g = ui.createRadialGradient(710, 730, 40, 710, 900, 900); g.addColorStop(0, 'rgba(255,214,150,0.22)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.fillStyle = '#3e3150'; ui.fillRect(80, 700, 330, 16);
  [['#e0a050', 130, 44], ['#d8c070', 210, 36], ['#8fb08a', 300, 52]].forEach(([c, x, h]) => { ui.fillStyle = c; rect(x - 22, 700 - h, 44, h, 10); ui.fill(); });
  return papas;
}
function papas(t, { alfa = 1 } = {}) {
  persona(720, 1380, 1.0, { camisa: '#c96a6a', peinado: 'largo', pelo: '#4a3226', alfa, bI: 0.12, bD: 0.12 });
  persona(900, 1370, 1.06, { camisa: '#4f5c84', pelo: '#2a1e1c', alfa, bI: 0.1, bD: 0.12 });
}
function nota(t, t0, x, y) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.35), esc = lerp(0.4, 1, rebote(k));
  ui.save(); ui.translate(x, y); ui.rotate(-0.04); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  sh(30, 12); ui.fillStyle = '#f3ead8'; ui.fillRect(-330, -160, 660, 320); nosh();
  ui.strokeStyle = 'rgba(120,150,200,0.35)'; ui.lineWidth = 3; for (let i = 0; i < 5; i++) { ui.beginPath(); ui.moveTo(-300, -90 + i * 62); ui.lineTo(300, -90 + i * 62); ui.stroke(); }
  ui.fillStyle = '#e8487a'; ui.beginPath(); ui.arc(0, -140, 16, 0, 7); ui.fill();
  ui.fillStyle = '#2a2238'; ui.font = '700 54px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  ui.fillText('«Si no estoy', 0, -64); ui.fillText('haciendo algo…', 0, 2);
  ui.fillStyle = '#d03a68'; ui.font = '800 66px Poppins'; ui.fillText('no valgo.»', 0, 78);
  const u = suave(prog(t, t0 + 0.9, t0 + 1.3)); ui.strokeStyle = '#d03a68'; ui.lineWidth = 7; ui.beginPath(); ui.moveTo(-150, 120); ui.lineTo(-150 + 300 * u, 116); ui.stroke();
  ui.restore();
}
function oscurecer(a) { if (a <= 0) return; sinCam(); ui.fillStyle = `rgba(12,8,22,${a})`; ui.fillRect(0, 0, W, H); }
// comentario «me pasa»
function comentario(t, t0, cy = 640) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.3), esc = lerp(0.5, 1, rebote(k));
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  sh(30, 10, 'rgba(10,5,25,0.5)'); rect(-330, -80, 660, 160, 40); ui.fillStyle = '#f6f2fb'; ui.fill(); nosh();
  ui.fillStyle = '#8f7ae0'; ui.beginPath(); ui.arc(-250, 0, 46, 0, 7); ui.fill(); ui.fillStyle = '#f6f2fb'; ui.beginPath(); ui.arc(-250, -12, 16, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(-250, 26, 26, 16, 0, PI, 0); ui.fill();
  ui.fillStyle = '#2a2238'; ui.font = '800 66px Poppins'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText('me pasa', -170, 4);
  corazon(240, 0, 1.1, 1, '#ff5f8f');
  ui.restore();
}

// ---------- escenas ----------
const P0 = [540, 1010, 1.0];
const BASE = { bI: 0.14, bD: 0.14 };
const ESCENAS = [
  { desde: 0, nombre: '1 · Descansas… culpa', dibuja(t, a) { const k = suave(prog(t, 0, a.fin)), c = aparece(t, L(0).ini + 2.5, 0.4);
      camara(lerp(P0[0], 470, k), lerp(P0[1], 1040, k), lerp(P0[2], 1.22, k));
      sala(t, { adulto: { ...BASE, hombros: 2.5 * Math.sin(t * 1.6) - 14 * c } }); zigzag(t, ADU_X + 70, 930, 1, c); } },
  { desde: 1, nombre: '2 · La voz interna', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin));
      camara(470, lerp(1040, 1000, k), lerp(1.22, 1.34, k)); sala(t, { adulto: { ...BASE, hombros: -14 + 2 * Math.sin(t * 1.6) } }); zigzag(t, ADU_X + 70, 930, 1);
      sinCam(); globo(t, L(1).ini + 2.3, 'Deberías estar\nhaciendo algo', 680, 640, { oscuro: true, tiembla: 1, tam: 54 }); } },
  { desde: 2, nombre: '3 · No eres flojo', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin));
      camara(ADU_X, lerp(1060, 1040, k), lerp(1.85, 1.95, k)); sala(t, { adulto: { ...BASE, hombros: -14 } });
      sinCam(); tachado(t, L(2).ini + 0.15, L(2).ini + 0.75, 'Flojo', 290, 640, -0.06); tachado(t, L(2).ini + 1.05, L(2).ini + 1.5, 'Débil', 790, 700, 0.05);
      etiquetaL(t, L(2).ini + 0.4, 'Hombros arriba', 250, 1060, 385, 1170); } },
  { desde: 3, nombre: '4 · De niño (recuerdo)', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin));
      camara(lerp(500, 560, k), 1170, lerp(1.2, 1.05, k)); casa(t); papas(t);
      persona(340, 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', bI: 0.1, bD: 0.1 });
      sinCam(); ui.fillStyle = `rgba(255,220,180,${0.35 * (1 - aparece(t, a.ini, 0.6))})`; ui.fillRect(0, 0, W, H);
      pildora(t, L(3).ini + 1.3, [['DE', BLANCO, 64], ['NIÑO', AMA, 64]], { cy: 560 }); } },
  { desde: 4, nombre: '5 · El cariño llegaba cuando…', dibuja(t, a) { const lev = suave(prog(t, L(4).ini + 0.2, L(4).ini + 0.8));
      camara(560, 1170, 1.05); casa(t); papas(t);
      persona(lerp(340, 450, lev), 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', bI: 0.1, bD: lerp(0.1, 1.5, lev), hoja: lev > 0.05 });
      corazones(t, L(4).ini + 2.0, 760, 1000, 470, 1120, 4);
      sinCam(); pildora(t, L(4).ini + 0.4, [['EL', BLANCO, 58], ['CARIÑO', ROSA, 58], ['LLEGABA SI…', BLANCO, 58]], { cy: 560 }); } },
  { desde: 5, nombre: '6 · Ayudabas · notas · no molestabas', dibuja(t, a) { const d = L(5).fin - L(5).ini;
      camara(560, 1170, 1.05); casa(t); papas(t);
      persona(450, 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', bI: 0.1, bD: 1.5, hoja: true }); corazones(t, a.ini - 1, 760, 1000, 470, 1120, 4);
      sinCam(); [['AYUDABAS', 0.05], ['BUENAS NOTAS', 0.33], ['NO MOLESTABAS', 0.7]].forEach(([s, f], i) => {
        const t0 = L(5).ini + d * f; if (t < t0) return; const kk = prog(t, t0, t0 + 0.3), e = lerp(0.6, 1, rebote(kk)), y = 520 + i * 120;
        ui.save(); ui.translate(W / 2, y); ui.scale(e, e); ui.globalAlpha = clamp(kk * 3); ui.font = '800 54px Poppins'; const w = ui.measureText(s).width + 150;
        sh(24, 8, 'rgba(10,5,25,0.5)'); rect(-w / 2, -46, w, 92, 46); ui.fillStyle = 'rgba(30,24,48,0.92)'; ui.fill(); nosh(); corazon(-w / 2 + 58, 0, 1, 1);
        ui.fillStyle = BLANCO; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(s, -w / 2 + 100, 3); ui.restore(); }); } },
  { desde: 6, nombre: '7 · Descansar = pereza', dibuja(t, a) { const sen = suave(prog(t, a.ini, a.ini + 0.5));
      camara(560, 1170, 1.05); casa(t); papas(t);
      const NO6 = { camisa: '#f2b84a', pant: '#3a3f66', sentado: sen > 0.5, bI: 0.2, bD: 0.2, hombros: -16 * aparece(t, L(6).ini + 1.4, 0.4) }, ny = sen > 0.5 ? 1560 : 1490;
      persona(450, ny, 0.62, NO6); if (sen > 0.5) piernasSentado(450, ny, 0.62, NO6);
      zigzag(t, 500, 1350, 0.8, aparece(t, L(6).ini + 1.4, 0.3));
      sinCam(); globo(t, L(6).ini + 0.7, '¿Otra vez sin\nhacer nada?', 720, 820, { tam: 48, cola: 1 });
      pildora(t, L(6).ini + 1.6, [['PEREZA', ROSA, 70]], { cy: 560 }); } },
  { desde: 7, nombre: '8 · La regla', dibuja(t, a) {
      camara(560, 1170, 1.05); casa(t); papas(t, { alfa: 0.6 });
      persona(450, 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', bI: 0.06, bD: 0.06, hombros: -16 }); zigzag(t, 500, 1240, 0.8);
      oscurecer(0.45 * aparece(t, a.ini, 0.4));
      pildora(t, L(7).ini + 0.3, [['UNA', BLANCO, 60], ['REGLA', LILA, 60]], { cy: 520 }); nota(t, L(7).ini + 1.5, W / 2, 820); } },
  { desde: 8, nombre: '9 · CTA Día 1 · sígueme', dibuja(t, a) {
      camara(...P0); sala(t, { adulto: { ...BASE, bD: lerp(0.14, 2.6, suave(prog(t, L(8).ini + 2.9, L(8).ini + 3.3))) } });
      oscurecer(0.5 * aparece(t, a.ini, 0.3));
      contador(t, L(8).ini + 0.1, { a: 'DÍA 1', etiqueta: 'LO QUE TU MENTE NO TE DICE', cy: 620 });
      seguir(t, L(8).ini + 3.0, 900); pildora(t, L(8).ini + 4.0, [['AHORA VIENE', BLANCO, 50], ['LO IMPORTANTE', LILA, 50]], { cy: 1060 }); } },
  { desde: 9, nombre: '10 · El niño que fuiste, a tu lado', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), n = aparece(t, a.ini + 0.2, 0.8);
      camara(lerp(540, 550, k), 1060, lerp(1.12, 1.2, k));
      sala(t, { adulto: BASE, nino: n, ninoO: { brilla: n, bI: 0.1, bD: 0.1 } });
      corazon(NIN_X, 990 + 20 * Math.sin(t * 3), 1.5, aparece(t, L(9).ini + 2.4, 0.4));
      sinCam(); const X = x => W / 2 + (x - lerp(540, 550, k)) * lerp(1.12, 1.2, k), Y = y => H / 2 + (y - 1060) * lerp(1.12, 1.2, k);
      etiquetaL(t, a.ini + 0.9, 'De niño', X(NIN_X + 160), Y(980), X(NIN_X + 20), Y(1100)); } },
  { desde: 10, nombre: '11 · Hoy eres adulto · sigue sonando', dibuja(t, a) { const z = 1.2;
      camara(550, 1060, z); sala(t, { adulto: { ...BASE, hombros: -10 * aparece(t, L(10).ini + 1.8, 0.4) }, nino: 1, ninoO: { brilla: 0.6, bI: 0.1, bD: 0.1, hombros: -10 * aparece(t, L(10).ini + 1.8, 0.4) } });
      sinCam(); const X = x => W / 2 + (x - 550) * z, Y = y => H / 2 + (y - 1060) * z;
      etiquetaL(t, L(10).ini + 0.2, 'Hoy', X(ADU_X - 220), Y(860), X(ADU_X - 60), Y(960));
      etiquetaL(t, a.ini - 1, 'De niño', X(NIN_X + 160), Y(980), X(NIN_X + 20), Y(1100));
      if (t > L(10).ini + 1.7) { ondas(t, W / 2, 640, aparece(t, L(10).ini + 1.7, 0.3)); globo(t, L(10).ini + 1.8, 'Si no hago algo,\nno valgo', W / 2, 640, { oscuro: true, tiembla: 0.6, tam: 50, cola: 0 }); } } },
  { desde: 11, nombre: '12 · Llega la culpa: no la pelees', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin));
      camara(lerp(550, 520, k), 1040, lerp(1.2, 1.28, k)); sala(t, { adulto: { ...BASE, hombros: -14 }, nino: 1, ninoO: { brilla: 0.4, bI: 0.1, bD: 0.1 } }); zigzag(t, ADU_X + 70, 930, 1);
      sinCam(); globo(t, a.ini + 0.1, 'Deberías estar\nhaciendo algo', 700, 640, { oscuro: true, tiembla: 1, tam: 54 });
      pildora(t, L(11).ini + 1.9, [['NO LA', BLANCO, 64], ['PELEES', LILA, 64]], { cy: 1640 }); } },
  { desde: 12, nombre: '13 · ¿De quién es esta voz?', dibuja(t, a) {
      camara(520, 1040, 1.28); sala(t, { adulto: { ...BASE, hombros: -6, cabezaI: 0.12 }, nino: 1, ninoO: { brilla: 0.4, bI: 0.1, bD: 0.1 } });
      sinCam(); globo(t, a.ini - 1, 'Deberías estar\nhaciendo algo', 700, 640, { oscuro: true, tiembla: 0.5, tam: 54 });
      globo(t, L(12).ini + 0.4, '¿De quién es\nesta voz?', 330, 900, { tam: 52, cola: 1 }); } },
  { desde: 13, nombre: '14 · No es la tuya', dibuja(t, a) { const f = aparece(t, a.ini, 0.6), va = 1 - aparece(t, L(13).ini + 1.2, 0.7), k = suave(prog(t, a.ini, a.fin));
      camara(lerp(520, 560, k), lerp(1040, 1020, k), lerp(1.28, 1.08, k)); sala(t, { adulto: { ...BASE, hombros: lerp(-6, 0, 1 - va) }, nino: 1, ninoO: { brilla: 0.4, bI: 0.1, bD: 0.1 }, fantasma: f * va });
      sinCam(); globo(t, a.ini - 1, 'Deberías estar\nhaciendo algo', 700, 640, { oscuro: true, tiembla: 0.3, tam: 54, alfa: va });
      pildora(t, L(13).ini + 1.3, [['NO ES', BLANCO, 66], ['LA TUYA', LILA, 66]], { cy: 1660 }); } },
  { desde: 14, nombre: '15 · Descansar no se gana', dibuja(t, a) { const r = suave(prog(t, a.ini, a.ini + 1.2)), k = suave(prog(t, a.ini, a.fin));
      camara(lerp(560, 520, k), lerp(1020, 1040, k), lerp(1.08, 1.18, k));
      sala(t, { lamp: 1 + 0.35 * r, te: r, adulto: { bI: lerp(0.14, 0.35, r), bD: lerp(0.14, 0.62, r), inclina: -0.04 * r, hombros: 4 }, nino: 1, ninoX: lerp(NIN_X, 600, r), ninoO: { brilla: 0.4, inclina: -0.16 * r, bI: 0.1, bD: 0.1 } });
      corazones(t, L(14).ini + 3.0, 520, 1000, 540, 820, 3);
      sinCam(); pildora(t, L(14).ini + 0.3, [['NO ES UN', BLANCO, 62], ['PREMIO', LILA, 62]], { cy: 560, hasta: L(14).ini + 2.55 });
      pildora(t, L(14).ini + 2.6, [['TU CUERPO LO', BLANCO, 58], ['NECESITA', LILA, 58]], { cy: 560 }); } },
  { desde: 15, nombre: '16 · CTA comenta «me pasa» · sígueme', dibuja(t, a) {
      camara(520, 1040, 1.18); sala(t, { lamp: 1.35, te: 1, adulto: { bI: 0.35, bD: 0.62, inclina: -0.04, hombros: 4 }, nino: 1, ninoX: 600, ninoO: { brilla: 0.4, inclina: -0.16, bI: 0.1, bD: 0.1 } });
      oscurecer(0.45 * aparece(t, a.ini, 0.3)); comentario(t, L(15).ini + 0.5, 640); seguir(t, L(15).ini + 2.2, 880); } },
  { desde: 16, nombre: '17 · …y vuelve al inicio (loop)', dibuja(t, a) { const k = suave(prog(t, a.ini, DUR - 0.3)), fase = t - DUR, r = 1 - k;
      camara(lerp(520, P0[0], k), lerp(1040, P0[1], k), lerp(1.18, P0[2], k));
      sala(fase, { lamp: 1 + 0.35 * r, te: r, adulto: { bI: lerp(0.14, 0.35, r), bD: lerp(0.14, 0.62, r), inclina: -0.04 * r, hombros: lerp(2.5 * Math.sin(fase * 1.6), 4, r) }, nino: 1 - aparece(t, a.ini + 0.4, 1.6), ninoX: lerp(NIN_X, 600, r), ninoO: { brilla: 0.4, inclina: -0.16 * r, bI: 0.1, bD: 0.1 } }); } },
];
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));
window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  sinCam(); ui.clearRect(0, 0, W, H); ui.save(); e.dibuja(t, e); ui.restore(); sinCam();
  const v = ui.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,2,16,0.5)'); ui.fillStyle = v; ui.fillRect(0, 0, W, H);
  subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.2); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(14,10,26,${(1 - f) * 0.55})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 72px Poppins');
window.listo = true;
