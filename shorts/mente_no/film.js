// Mente · Día 1 · ¿Por qué pides perdón por todo?
// Animación 2D plana, paleta morada nocturna, personajes sin cara. Loop: el último cuadro es el primero.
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
const SUBS = ['¿Te has dado cuenta de que pides *perdón…* hasta cuando *no hiciste nada?*',
  'Te chocas con una *silla…* y le dices *«perdón»* a la silla.', 'El mesero te trae el *plato equivocado…* y tú le pides *perdón* a él.',
  'Escribes un *mensaje…* y empiezas con *«perdón por molestar».*', 'Eso no es solo *buena educación.*',
  'Muchas veces, es una *alarma* que aprendiste *de niño.*', 'Quizá en tu casa, un *error* podía terminar en *gritos…* o en *silencio.*',
  'Y aprendiste a pedir perdón *antes* de que alguien *se enojara.*',
  '*Día 1* explicando lo que tu mente *no te dice.* *Sígueme,* que ahora viene *el truco.*',
  'La próxima vez que vayas a decir *«perdón»…* cámbialo por *«gracias».*', 'En vez de *«perdón por la demora»…* di *«gracias por esperarme».*',
  'En vez de *«perdón por molestar»…* di *«gracias por tu tiempo».*', 'El mensaje es *el mismo.* Pero tú ya no te haces *pequeño.*',
  'Pedir perdón cuando *fallas* está bien. Pedirlo por *existir,* no.', 'Si te pasa, comenta *«me pasa»…* y *sígueme* para entender tu mente.',
  'Porque la próxima vez que te choques con una *silla…* acuérdate de *esto:*'];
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
  const { camisa = '#7cbf9e', pant = '#2e3350', piel = '#d9a487', pelo = '#2a1e1c', peinado = 'corto', sentado = false, bI = 0.14, bD = 0.14, hombros = 0, alfa = 1, inclina = 0, brilla = 0, hoja = 0, cabezaI = 0, paso = 0 } = o;
  if (alfa <= 0) return;
  ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha *= alfa;
  if (brilla > 0) { const g = ui.createRadialGradient(0, -200, 40, 0, -200, 420); g.addColorStop(0, `rgba(255,214,140,${0.35 * brilla})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ui.fillStyle = g; ui.fillRect(-450, -650, 900, 950); }
  const zap = '#1b1724';
  ui.fillStyle = pant;
  if (sentado) { rect(-80, -20, 160, 60, 26); ui.fill(); }
  else { [-1, 1].forEach(k => { ui.save(); ui.translate(k * 32, -10); ui.rotate(k * paso); ui.fillStyle = pant; rect(-24, -14, 48, 278, 22); ui.fill(); ui.fillStyle = zap; ui.beginPath(); ui.ellipse(k * 4, 268, 36, 16, 0, 0, 7); ui.fill(); ui.restore(); }); }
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

// ---------- escenarios nuevos ----------
const VERDE = '#7fe0a8', ROJO = '#ff6b7e';
// pasillo de casa con cuadros, planta y una silla de madera
function silla(x, y, rot = 0, s = 1) {
  ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(s, s); sh(20, 10, 'rgba(0,0,0,0.35)');
  ui.fillStyle = '#9a6a44'; rect(-90, -150, 180, 26, 8); ui.fill(); nosh();
  ui.fillStyle = '#7a5034'; ui.fillRect(-82, -126, 18, 126); ui.fillRect(64, -126, 18, 126);
  ui.fillStyle = '#8a5c3c'; ui.fillRect(64, -400, 22, 260); ui.fillRect(64 - 2, -400, 26, 22);
  [-340, -290, -240].forEach(yy => ui.fillRect(64, yy, 22, 14)); ui.fillStyle = '#7a5034'; ui.fillRect(64, -150, 22, 26);
  ui.restore();
}
function pasillo(t, o = {}) {
  const { luz = 1 } = o;
  fondoPared('#33305a', '#221f3c'); piso(1520, '#3a2c3a', '#302330');
  ui.fillStyle = '#2a2648'; ui.fillRect(-W, 1440, W * 3, 80);
  [[220, 720, 190, 240, '#e8a07a'], [470, 660, 150, 150, '#8fc6b0'], [860, 740, 220, 170, '#e8c87e']].forEach(([x, y, w, h, c]) => {
    sh(16, 6); ui.fillStyle = '#1a1630'; ui.fillRect(x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24); nosh();
    ui.fillStyle = c; ui.fillRect(x - w / 2, y - h / 2, w, h); ui.fillStyle = 'rgba(0,0,0,0.18)'; ui.beginPath(); ui.arc(x - w * 0.1, y + h * 0.1, Math.min(w, h) * 0.28, 0, 7); ui.fill(); });
  const g = ui.createRadialGradient(540, 300, 40, 540, 600, 1100); g.addColorStop(0, `rgba(255,220,170,${0.22 * luz})`); g.addColorStop(1, 'rgba(255,220,170,0)'); ui.fillStyle = g; ui.fillRect(-W, -H, W * 3, H * 3);
  ui.fillStyle = '#c96a4a'; rect(-60, 1360, 120, 160, 18); ui.fill(); ui.fillStyle = '#5fae7e'; [[-30, -0.5], [0, 0], [30, 0.5]].forEach(([dx, r]) => { ui.save(); ui.translate(dx, 1360); ui.rotate(r); ui.beginPath(); ui.ellipse(0, -110, 34, 110, 0, 0, 7); ui.fill(); ui.restore(); });
}
const PX0 = 150, VEL = 105, CHOQUE = () => L(1).ini + 0.7;
const caminaX = t => PX0 + VEL * Math.min(t, CHOQUE());
function caminante(t, o = {}) { const anda = t < CHOQUE(), f = t * 7.5;
  persona(caminaX(t) + (o.dx || 0), 1270 + (anda ? -Math.abs(Math.sin(f)) * 10 : 0), 1.0, { camisa: '#7cbf9e', paso: anda ? 0.32 * Math.sin(f) : 0, bI: anda ? 0.14 + 0.3 * Math.sin(f) : 0.14, bD: anda ? 0.14 - 0.3 * Math.sin(f) : 0.14, ...o }); }
function estrellas(t, t0, x, y) { if (t < t0 || t > t0 + 1.4) return; const u = prog(t, t0, t0 + 1.4);
  ui.save(); ui.globalAlpha = 1 - u; ui.fillStyle = AMA; for (let i = 0; i < 7; i++) { const an = i / 7 * PI * 2 + 0.3, r = 40 + u * 140; ui.save(); ui.translate(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.7); ui.rotate(u * 4 + i);
    ui.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? 9 : 22, a2 = j / 10 * PI * 2; ui.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr); } ui.fill(); ui.restore(); } ui.restore(); }
// restaurante: pared vino, lámparas colgantes, mesa con mantel
function restaurante(t, o = {}) {
  fondoPared('#4a2438', '#2a1424'); piso(1560, '#3a2028', '#2e1820');
  ventanaCiudad(80, 520, 260, 400);
  [300, 760].forEach(x => { ui.fillStyle = '#1a0e16'; ui.fillRect(x - 3, -200, 6, 720); ui.fillStyle = '#e0a050'; ui.beginPath(); ui.moveTo(x - 70, 580); ui.lineTo(x + 70, 580); ui.lineTo(x + 34, 510); ui.lineTo(x - 34, 510); ui.fill();
    const g = ui.createRadialGradient(x, 600, 10, x, 900, 520); g.addColorStop(0, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ui.fillStyle = g; ui.fillRect(x - 600, 560, 1200, 1100); });
}
function mesa(x, y, w = 720) { sh(24, 10); ui.fillStyle = '#f3ead8'; rect(x - w / 2, y, w, 300, 14); ui.fill(); nosh(); ui.fillStyle = '#e0d4bc'; ui.fillRect(x - w / 2, y + 40, w, 10); ui.fillStyle = 'rgba(160,60,70,0.85)'; ui.fillRect(x - 60, y, 120, 300); }
function plato(x, y, tipo, a = 1) { if (a <= 0) return; ui.save(); ui.globalAlpha *= a; ui.translate(x, y); sh(10, 4); ui.fillStyle = '#ffffff'; ui.beginPath(); ui.ellipse(0, 0, 110, 34, 0, 0, 7); ui.fill(); nosh();
  if (tipo === 'pez') { ui.fillStyle = '#8fb0d0'; ui.beginPath(); ui.ellipse(-10, -14, 62, 24, 0, 0, 7); ui.fill(); ui.beginPath(); ui.moveTo(48, -14); ui.lineTo(86, -38); ui.lineTo(86, 10); ui.fill(); ui.fillStyle = '#1a1a2a'; ui.beginPath(); ui.arc(-48, -20, 5, 0, 7); ui.fill(); }
  else { ui.fillStyle = '#f2c860'; for (let i = 0; i < 9; i++) { ui.beginPath(); ui.ellipse(-50 + i * 12, -14 - Math.sin(i) * 6, 30, 14, i, 0, 7); ui.fill(); } ui.fillStyle = '#d84a3a'; ui.beginPath(); ui.arc(0, -26, 16, 0, 7); ui.fill(); }
  ui.restore(); }
function ticket(t, t0, x, y) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.rotate(0.06); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(18, 6); ui.fillStyle = '#fffdf6'; ui.fillRect(-120, -110, 240, 220); nosh(); ui.fillStyle = '#2a2238'; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.fillText('PEDISTE:', 0, -50); plato(0, 40, 'pasta'); ui.restore(); }
function cruz(t, t0, x, y, s = 1) { if (t < t0) return; const k = prog(t, t0, t0 + 0.25); ui.save(); ui.translate(x, y); ui.scale(s * lerp(0.4, 1, rebote(k)), s * lerp(0.4, 1, rebote(k))); ui.globalAlpha = clamp(k * 3);
  ui.strokeStyle = ROJO; ui.lineWidth = 16; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-40, -40); ui.lineTo(40, 40); ui.moveTo(40, -40); ui.lineTo(-40, 40); ui.stroke(); ui.restore(); }
function check(t, t0, x, y, s = 1) { if (t < t0) return; const k = prog(t, t0, t0 + 0.25); ui.save(); ui.translate(x, y); ui.scale(s * lerp(0.4, 1, rebote(k)), s * lerp(0.4, 1, rebote(k))); ui.globalAlpha = clamp(k * 3);
  ui.strokeStyle = VERDE; ui.lineWidth = 16; ui.lineCap = 'round'; ui.lineJoin = 'round'; ui.beginPath(); ui.moveTo(-40, 0); ui.lineTo(-10, 32); ui.lineTo(44, -34); ui.stroke(); ui.restore(); }
// celular con chat
function celular(t, o = {}) { const { nombre = 'Jefe', msjs = [], escribe = null, cx = W / 2, cy = 1080, s = 1 } = o;
  ui.save(); ui.translate(cx, cy); ui.scale(s, s);
  sh(50, 20, 'rgba(0,0,0,0.55)'); rect(-300, -560, 600, 1120, 70); ui.fillStyle = '#14101e'; ui.fill(); nosh();
  rect(-276, -536, 552, 1072, 52); ui.fillStyle = '#efe9f7'; ui.fill();
  ui.save(); rect(-276, -536, 552, 1072, 52); ui.clip();
  ui.fillStyle = '#6a52c8'; ui.fillRect(-276, -536, 552, 150); ui.fillStyle = '#d9cff7'; ui.beginPath(); ui.arc(-190, -452, 40, 0, 7); ui.fill();
  ui.fillStyle = BLANCO; ui.font = '700 44px Poppins'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(nombre, -130, -452);
  let y = -330; msjs.forEach(([txt, mio, a = 1, tach = 0]) => { if (a <= 0) return; ui.globalAlpha = a; ui.font = '600 38px Poppins'; const w = Math.min(440, ui.measureText(txt).width + 50), x = mio ? 250 - w : -250;
    ui.fillStyle = mio ? '#8f7ae0' : BLANCO; sh(8, 3, 'rgba(0,0,0,0.12)'); rect(x, y, w, 80, 26); ui.fill(); nosh(); ui.fillStyle = mio ? BLANCO : '#2a2238'; ui.fillText(txt, x + 25, y + 42);
    if (tach > 0) { ui.strokeStyle = ROJO; ui.lineWidth = 7; ui.beginPath(); ui.moveTo(x + 18, y + 42); ui.lineTo(x + 18 + (w - 36) * tach, y + 40); ui.stroke(); }
    ui.globalAlpha = 1; y += 110; });
  ui.fillStyle = BLANCO; ui.fillRect(-276, 400, 552, 136); ui.fillStyle = '#f2eefa'; rect(-250, 424, 400, 86, 43); ui.fill();
  if (escribe) { const [txt, u] = escribe, n = Math.floor(txt.length * clamp(u)); ui.fillStyle = '#2a2238'; ui.font = '600 34px Poppins'; ui.fillText(txt.slice(0, n) + ((t * 2) % 1 < 0.5 ? '|' : ''), -225, 468); }
  ui.fillStyle = '#6a52c8'; ui.beginPath(); ui.arc(205, 467, 42, 0, 7); ui.fill(); ui.fillStyle = BLANCO; ui.beginPath(); ui.moveTo(188, 447); ui.lineTo(228, 467); ui.lineTo(188, 487); ui.fill();
  ui.restore(); ui.restore(); }
function fondoNoche(t, c1 = '#241c3e', c2 = '#120e22') { fondoPared(c1, c2); const r = azar(11); for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H; ui.fillStyle = `rgba(220,210,255,${0.15 + 0.25 * Math.sin(t * 1.3 + i) ** 2})`; ui.beginPath(); ui.arc(x, y, 2 + r() * 2, 0, 7); ui.fill(); } }
// polaroid con ícono
function polaroid(t, t0, x, y, rot, dibu) { if (t < t0) return; const k = prog(t, t0, t0 + 0.35), e = lerp(0.4, 1, rebote(k)); ui.save(); ui.translate(x, y); ui.rotate(rot); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  sh(26, 10); ui.fillStyle = '#fbf8f0'; ui.fillRect(-150, -170, 300, 340); nosh(); ui.fillStyle = '#3a2f5a'; ui.fillRect(-126, -146, 252, 240); ui.save(); ui.beginPath(); ui.rect(-126, -146, 252, 240); ui.clip(); dibu(); ui.restore(); ui.restore(); }
// sirena de alarma
function sirena(t, x, y, a = 1) { if (a <= 0) return; ui.save(); ui.globalAlpha *= a; const p = 0.5 + 0.5 * Math.sin(t * 9);
  const g = ui.createRadialGradient(x, y, 20, x, y, 520); g.addColorStop(0, `rgba(255,70,90,${0.55 * p})`); g.addColorStop(1, 'rgba(255,70,90,0)'); ui.fillStyle = g; ui.fillRect(x - 600, y - 600, 1200, 1200);
  ui.save(); ui.translate(x, y); ui.rotate(t * 3); ui.fillStyle = `rgba(255,120,130,${0.25 + 0.2 * p})`; [0, PI].forEach(r => { ui.beginPath(); ui.moveTo(0, 0); ui.arc(0, 0, 700, r - 0.25, r + 0.25); ui.fill(); }); ui.restore();
  ui.fillStyle = '#2a1424'; rect(x - 120, y + 60, 240, 50, 12); ui.fill(); ui.fillStyle = `rgb(${200 + 55 * p},60,80)`; ui.beginPath(); ui.arc(x, y + 60, 100, PI, 0); ui.fill();
  ui.fillStyle = 'rgba(255,255,255,0.5)'; ui.beginPath(); ui.ellipse(x - 40, y + 10, 16, 34, -0.4, 0, 7); ui.fill(); ui.restore(); }
function jarronRoto(x, y, a = 1) { ui.save(); ui.globalAlpha *= a; ui.fillStyle = '#5aa0c8'; [[-60, 0, 0.4], [10, 8, -0.8], [60, -4, 1.2], [-20, 14, 2]].forEach(([dx, dy, r]) => { ui.save(); ui.translate(x + dx, y + dy); ui.rotate(r); ui.beginPath(); ui.moveTo(-30, 0); ui.lineTo(0, -26); ui.lineTo(28, 4); ui.lineTo(4, 16); ui.fill(); ui.restore(); }); ui.restore(); }
function nube(t, x, y, a = 1) { if (a <= 0) return; ui.save(); ui.globalAlpha *= a; ui.fillStyle = '#4a3f66'; [[0, 0, 80], [-80, 20, 60], [80, 20, 64], [-30, -40, 60], [40, -36, 56]].forEach(([dx, dy, r]) => { ui.beginPath(); ui.arc(x + dx, y + dy, r, 0, 7); ui.fill(); });
  if ((t * 1.7) % 1 < 0.15) { ui.strokeStyle = AMA; ui.lineWidth = 10; ui.lineJoin = 'round'; ui.beginPath(); ui.moveTo(x + 10, y + 70); ui.lineTo(x - 20, y + 140); ui.lineTo(x + 20, y + 140); ui.lineTo(x - 10, y + 220); ui.stroke(); } ui.restore(); }
function palabraVolteo(t, t0, a, b, cy) { if (t < t0) return; const u = prog(t, t0 + 1.1, t0 + 1.6), sy = Math.abs(Math.cos(u * PI)), txt = u < 0.5 ? a : b, col = u < 0.5 ? ROJO : VERDE;
  const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(W / 2, cy); ui.scale(e, e * Math.max(0.02, sy)); ui.globalAlpha = clamp(k * 3);
  ui.font = '800 130px Poppins'; const w = ui.measureText(txt).width + 120; sh(40, 14, 'rgba(10,5,25,0.55)'); rect(-w / 2, -120, w, 240, 40); ui.fillStyle = 'rgba(30,24,48,0.95)'; ui.fill(); nosh();
  ui.lineWidth = 6; ui.strokeStyle = col; ui.stroke(); ui.fillStyle = col; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 6); ui.restore(); }
function cambio(t, t0, de, a, cy) { if (t < t0) return; const u = suave(prog(t, t0 + 1.0, t0 + 1.4));
  ui.save(); ui.globalAlpha = aparece(t, t0, 0.3); ui.font = '700 50px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  const w1 = ui.measureText(de).width + 70; rect(W / 2 - w1 / 2, cy - 55, w1, 110, 30); ui.fillStyle = 'rgba(40,20,36,0.92)'; ui.fill(); ui.fillStyle = '#ffc3cf'; ui.fillText(de, W / 2, cy);
  if (u > 0) { ui.strokeStyle = ROJO; ui.lineWidth = 8; ui.beginPath(); ui.moveTo(W / 2 - w1 / 2 + 20, cy); ui.lineTo(W / 2 - w1 / 2 + 20 + (w1 - 40) * u, cy - 3); ui.stroke(); }
  if (t > t0 + 1.5) { const k = prog(t, t0 + 1.5, t0 + 1.8), e = lerp(0.5, 1, rebote(k)); ui.save(); ui.translate(W / 2, cy + 160); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins';
    const w2 = ui.measureText(a).width + 80; sh(30, 10, 'rgba(40,200,120,0.35)'); rect(-w2 / 2, -62, w2, 124, 34); ui.fillStyle = '#1f3a2e'; ui.fill(); nosh(); ui.lineWidth = 4; ui.strokeStyle = VERDE; ui.stroke(); ui.fillStyle = VERDE; ui.fillText(a, 0, 3); ui.restore(); }
  ui.restore(); }

// ---------- escenas ----------
const P0 = [540, 1010, 1.0];
const CLIENTE = { camisa: '#7cbf9e' }, MESERO = { camisa: '#f4f0ea', pant: '#1e1a26', pelo: '#3a2a20' };
const ESCENAS = [
  { desde: 0, nombre: '1 · Caminas… ¿pides perdón por todo?', dibuja(t, a) { camara(...P0); pasillo(t); silla(700, 1520, 0); caminante(t);
      pildora(t, L(0).ini + 0.6, [['¿PIDES', BLANCO, 64], ['PERDÓN', LILA, 64]], { cy: 560 }); pildora(t, L(0).ini + 1.6, [['POR', BLANCO, 64], ['TODO?', AMA, 64]], { cy: 690 }); } },
  { desde: 1, nombre: '2 · Choque con la silla', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), ch = CHOQUE(), gol = prog(t, ch, ch + 0.25), vuelve = suave(prog(t, ch + 0.25, ch + 1.0));
      camara(lerp(540, 620, k), lerp(1010, 1150, k), lerp(1.0, 1.25, k)); pasillo(t); silla(700 + 30 * gol - 10 * vuelve, 1520, 0.22 * Math.sin(gol * PI) * (1 - vuelve) + 0.08 * gol * (1 - vuelve));
      caminante(t, { inclina: t > ch + 1.3 ? 0.16 * suave(prog(t, ch + 1.3, ch + 1.7)) : 0, bD: t > ch + 1.3 ? 0.5 : undefined }); estrellas(t, ch, 640, 1260);
      globo(t, ch + 1.3, '¡Ay, perdón!', 820, 820, { tam: 54, cola: -1 }); sinCam(); pildora(t, ch + 2.2, [['A UNA', BLANCO, 54], ['SILLA', AMA, 54]], { cy: 560 }); } },
  { desde: 2, nombre: '3 · Restaurante: plato equivocado', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), ll = suave(prog(t, a.ini + 0.2, a.ini + 1.1));
      camara(lerp(560, 540, k), lerp(1100, 1060, k), lerp(1.08, 1.16, k)); restaurante(t);
      persona(380, 1330, 0.95, { sentado: true, ...CLIENTE, inclina: t > L(2).ini + 2.6 ? 0.12 : 0, bD: 0.2 });
      persona(lerp(1150, 790, ll), 1240, 1.0, { ...MESERO, bD: 1.5 });
      mesa(540, 1360); plato(lerp(1150, 790, ll) + 110, 1000, 'pez', 1 - prog(t, a.ini + 1.3, a.ini + 1.35)); plato(420, 1360, 'pez', prog(t, a.ini + 1.3, a.ini + 1.35));
      ticket(t, a.ini + 1.7, 840, 700); cruz(t, a.ini + 2.2, 840, 740, 1.3);
      globo(t, L(2).ini + 2.7, '¡Perdón, perdón!', 330, 760, { tam: 50, cola: 1 }); } },
  { desde: 3, nombre: '4 · El mensaje: perdón por molestar', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); fondoNoche(t);
      celular(t, { nombre: 'Jefe', s: lerp(0.95, 1.02, k), msjs: [['¿Tienes el informe?', false]], escribe: ['Perdón por molestar…', prog(t, L(3).ini + 1.3, L(3).ini + 3.0)] }); } },
  { desde: 4, nombre: '5 · No es solo educación', dibuja(t, a) { fondoNoche(t);
      polaroid(t, a.ini + 0.05, 260, 760, -0.12, () => { ui.translate(0, 80); silla(0, 0, 0.15, 0.5); });
      polaroid(t, a.ini + 0.25, 540, 700, 0.04, () => { plato(0, -20, 'pez'); });
      polaroid(t, a.ini + 0.45, 820, 760, 0.12, () => { ui.fillStyle = '#14101e'; rect(-60, -110, 120, 200, 18); ui.fill(); ui.fillStyle = '#8f7ae0'; rect(-44, -60, 90, 30, 10); ui.fill(); });
      tachado(t, a.ini + 0.9, L(4).fin - 0.4, 'Solo educación', W / 2, 1200, -0.04); } },
  { desde: 5, nombre: '6 · Una alarma aprendida', dibuja(t, a) { fondoNoche(t, '#2a1428', '#120a16'); const k = suave(prog(t, a.ini, a.fin));
      sirena(t, W / 2, 820, aparece(t, a.ini + 0.2, 0.4)); persona(W / 2, 1500, lerp(0.62, 0.68, k), { camisa: '#f2b84a', pant: '#3a3f66', hombros: -14, bI: 0.05, bD: 0.05 });
      pildora(t, L(5).ini + 0.8, [['UNA', BLANCO, 64], ['ALARMA', ROJO, 64]], { cy: 560 }); etiquetaL(t, L(5).ini + 2.2, 'De niño', 820, 1220, W / 2 + 40, 1260); } },
  { desde: 6, nombre: '7 · Un error: gritos… o silencio', dibuja(t, a) { const d = L(6).fin - L(6).ini, gr = L(6).ini + d * 0.55, si = L(6).ini + d * 0.82;
      camara(560, 1130, 1.05); casa(t); const calla = aparece(t, si, 0.5);
      persona(720, 1380, 1.0, { camisa: '#c96a6a', peinado: 'largo', pelo: '#4a3226', alfa: 1 - 0.5 * calla, bI: 0.12, bD: t > gr ? 0.9 : 0.12 });
      persona(900, 1370, 1.06, { camisa: '#4f5c84', pelo: '#2a1e1c', alfa: 1 - 0.5 * calla, bI: 0.1, bD: t > gr ? 1.2 : 0.12 });
      persona(380, 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', hombros: -16, bI: 0.06, bD: 0.06 }); jarronRoto(460, 1650);
      sinCam(); pildora(t, L(6).ini + 1.0, [['UN', BLANCO, 56], ['ERROR', AMA, 56]], { cy: 560, hasta: gr }); if (t > gr && t < si) { ondas(t, 800, 960, 1); zigzag(t, 840, 900, 1.2); }
      oscurecer(0.4 * calla); if (t > si) pildora(t, si + 0.1, [['SILENCIO', LILA, 60]], { cy: 560 }); } },
  { desde: 7, nombre: '8 · Perdón antes de que se enoje', dibuja(t, a) { camara(560, 1130, 1.05); casa(t); papas(t, { alfa: 0.75 });
      nube(t, 810, 760, aparece(t, L(7).ini + 1.4, 0.6)); persona(380, 1490, 0.62, { camisa: '#f2b84a', pant: '#3a3f66', hombros: -16, bI: 0.06, bD: 0.06, inclina: 0.1 }); jarronRoto(460, 1650);
      ['perdón', 'perdón', '¡perdón!'].forEach((s, i) => globo(t, L(7).ini + 0.3 + i * 0.55, s, 300 + i * 40, 1020 - i * 130, { tam: 40 - i * -4, cola: 1 }));
      sinCam(); pildora(t, L(7).ini + 1.9, [['ANTES', AMA, 60], ['DEL ENOJO', BLANCO, 60]], { cy: 560 }); } },
  { desde: 8, nombre: '9 · CTA Día 1 · sígueme', dibuja(t, a) { fondoNoche(t); persona(W / 2, 1560, 0.8, { ...CLIENTE, alfa: 0.35, bD: lerp(0.14, 2.6, suave(prog(t, L(8).ini + 2.9, L(8).ini + 3.3))) });
      contador(t, L(8).ini + 0.1, { a: 'DÍA 1', etiqueta: 'LO QUE TU MENTE NO TE DICE', cy: 620 }); seguir(t, L(8).ini + 3.0, 900);
      pildora(t, L(8).ini + 4.0, [['AHORA VIENE', BLANCO, 50], ['EL TRUCO', AMA, 50]], { cy: 1060 }); } },
  { desde: 9, nombre: '10 · Perdón → Gracias', dibuja(t, a) { fondoNoche(t, '#1e2a3a', '#0e1420'); palabraVolteo(t, L(9).ini + 0.2, 'PERDÓN', 'GRACIAS', 900);
      if (t > L(9).ini + 1.7) corazones(t, L(9).ini + 1.7, 380, 1150, 700, 700, 5); } },
  { desde: 10, nombre: '11 · Gracias por esperarme (café)', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), ll = suave(prog(t, a.ini, a.ini + 1.0));
      camara(lerp(560, 600, k), 1080, lerp(1.05, 1.12, k)); restaurante(t);
      persona(380, 1330, 0.95, { sentado: true, camisa: '#e88fb0', peinado: 'largo', pelo: '#3a2618' }); mesa(460, 1360, 560);
      persona(lerp(1150, 800, ll), 1270, 1.0, { ...CLIENTE, paso: ll < 1 ? 0.3 * Math.sin(t * 7) : 0, bD: t > L(10).ini + 2.2 ? 0.9 : 0.14 });
      oscurecer(0.2); cambio(t, L(10).ini + 0.1, 'Perdón por la demora', 'Gracias por esperarme', 560); if (t > L(10).ini + 2.0) corazones(t, L(10).ini + 2.0, 330, 980, 160, 820, 3); } },
  { desde: 11, nombre: '12 · Gracias por tu tiempo (mensaje)', dibuja(t, a) { fondoNoche(t); const u = prog(t, L(11).ini + 1.6, L(11).ini + 3.0);
      celular(t, { nombre: 'Jefe', cy: 1180, s: 0.9, msjs: [['¿Tienes el informe?', false], ['Perdón por molestar…', true, 1, suave(prog(t, L(11).ini + 0.6, L(11).ini + 1.1))], ['Gracias por tu tiempo', true, aparece(t, L(11).ini + 3.0, 0.3)]],
        escribe: u < 1 && t > L(11).ini + 1.6 ? ['Gracias por tu tiempo', u] : null });
      if (t > L(11).ini + 3.1) check(t, L(11).ini + 3.1, 860, 680, 1.2); } },
  { desde: 12, nombre: '13 · Ya no te haces pequeño', dibuja(t, a) { const d = L(12).fin - L(12).ini, ch = suave(prog(t, L(12).ini, L(12).ini + d * 0.45)), cr = suave(prog(t, L(12).ini + d * 0.5, L(12).fin));
      camara(540, 1060, 1.0); pasillo(t, { luz: 1 + cr }); const s = lerp(lerp(1.0, 0.55, ch), 1.08, cr);
      persona(W / 2, 1280 + (1 - s) * 260, s, { ...CLIENTE, hombros: -16 * ch * (1 - cr), brilla: cr, bI: 0.14 + 0.2 * cr, bD: 0.14 + 0.2 * cr });
      pildora(t, L(12).ini + 0.2, [['EL MISMO', BLANCO, 54], ['MENSAJE', LILA, 54]], { cy: 560, hasta: L(12).ini + d * 0.5 }); if (cr > 0) pildora(t, L(12).ini + d * 0.5, [['YA NO TE HACES', BLANCO, 50], ['PEQUEÑO', AMA, 50]], { cy: 560 }); } },
  { desde: 13, nombre: '14 · Fallas: sí · Existir: no', dibuja(t, a) { fondoNoche(t); const d = L(13).fin - L(13).ini;
      pildora(t, L(13).ini + 0.2, [['PERDÓN', LILA, 56], ['CUANDO FALLAS', BLANCO, 56]], { cy: 720 }); check(t, L(13).ini + d * 0.35, 540, 860, 1.1);
      pildora(t, L(13).ini + d * 0.55, [['PERDÓN', LILA, 56], ['POR EXISTIR', BLANCO, 56]], { cy: 1100 }); cruz(t, L(13).ini + d * 0.85, 540, 1240, 1.1);
      persona(W / 2, 1640, 0.55, { ...CLIENTE, brilla: 0.6, alfa: 0.8 }); } },
  { desde: 14, nombre: '15 · CTA comenta «me pasa» · sígueme', dibuja(t, a) { camara(...P0); pasillo(t); silla(700, 1520, 0); persona(caminaX(CHOQUE()), 1270, 1.0, { ...CLIENTE, brilla: 0.4 });
      oscurecer(0.45 * aparece(t, a.ini, 0.3)); comentario(t, L(14).ini + 0.5, 640); seguir(t, L(14).ini + 2.2, 880); } },
  { desde: 15, nombre: '16 · …y vuelve al inicio (loop)', dibuja(t, a) { const fase = t - DUR, k = suave(prog(t, a.ini + 1.8, a.ini + 2.8));
      camara(...P0); pasillo(fase); silla(700, 1520, 0);
      persona(lerp(caminaX(CHOQUE()), PX0 - 400, k), 1270, 1.0, { ...CLIENTE, alfa: 1 - k });
      if (t > a.ini + 2.6) caminante(fase); globo(t, a.ini + 0.3, '¿Perdón?', 820, 880, { tam: 50, cola: -1, hasta: a.ini + 2.0 }); const f2 = 1 - prog(t, DUR - 1.3, DUR - 0.9); if (f2 > 0) { ui.save(); ui.globalAlpha = f2; pildora(t, L(15).ini + 2.2, [['ACUÉRDATE', BLANCO, 60], ['DE ESTO', AMA, 60]], { cy: 560 }); ui.restore(); } } },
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
