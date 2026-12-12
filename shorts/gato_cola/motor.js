// motor.js · Motor 2D "ilustración pintada" reutilizable (canvas 2D, sin Math.random: todo con semilla).
// Se carga como script clásico antes de film.js y deja todo en window.M.
// Incluye: utilidades, caché de lienzos, pelaje procedural, fondos desenfocados con atmósfera, cámara por planos,
// subtítulos karaoke con recuadro amarillo, círculo de rayos X, humo brillante, resaltado punteado + flechas,
// tarjeta "Seguir/Siguiendo" con corazones, marca de agua, transiciones, y los personajes articulados
// (gato paramétrico de perfil con ciclo de caminar, gato de frente sentado, cabezas con expresiones, persona).
(() => {
const M = (window.M = {});
const W = (M.W = 1080), H = (M.H = 1920), PI = Math.PI, TAU = PI * 2;
// ───────────────────────── utilidades ─────────────────────────
const clamp = (M.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
const lerp = (M.lerp = (a, b, k) => a + (b - a) * k);
const prog = (M.prog = (t, a, b) => clamp((t - a) / (b - a)));
const suave = (M.suave = k => k * k * (3 - 2 * k));
M.suave2 = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const rebote = (M.rebote = k => { const c = 1.70158 * 1.4; return k <= 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); });
const rng = (M.rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
M.hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
M.ruido = (x, s = 0) => { const i = Math.floor(x), f = x - i, h = n => { const r = Math.sin((n + s * 57.1) * 127.1) * 43758.5453; return r - Math.floor(r); }; return lerp(h(i), h(i + 1), suave(f)) * 2 - 1; };
M.mezclaColor = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
M.alfa = (c, a) => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; };
// ───────────────────────── caché de lienzos ─────────────────────────
const CACHE = new Map();
M.lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
// cache(clave, caja [x0,y0,x1,y1] en unidades, resolución, dibuja(ctx)) → {cv, x0, y0, R}. Se pinta con M.pega.
M.cache = (clave, caja, R, dibuja) => {
  if (CACHE.has(clave)) return CACHE.get(clave);
  const [x0, y0, x1, y1] = caja, cv = M.lienzo((x1 - x0) * R, (y1 - y0) * R), c = cv.getContext('2d');
  c.scale(R, R); c.translate(-x0, -y0); dibuja(c); const o = { cv, x0, y0, R }; CACHE.set(clave, o); return o;
};
M.pega = (ctx, o) => ctx.drawImage(o.cv, o.x0, o.y0, o.cv.width / o.R, o.cv.height / o.R);
// ───────────────────────── curvas y pelaje ─────────────────────────
// Curva cerrada suave (Catmull-Rom) muestreada densa: devuelve puntos.
M.curva = (pts, cerrada = true, n = 10) => {
  const out = [], N = pts.length, P = i => pts[cerrada ? (i + N) % N : clamp(i, 0, N - 1)];
  for (let i = 0; i < (cerrada ? N : N - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < n; k++) { const s = k / n, s2 = s * s, s3 = s2 * s;
      out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3))); }
  }
  if (!cerrada) out.push(pts[N - 1]); return out;
};
M.trazo = (ctx, pts, cerrar = true) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (cerrar) ctx.closePath(); };
const area = pts => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const caja = pts => pts.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
// Pelaje: relleno con degradado + textura de pelo interior + extras (rayas, manchas) + borde con cientos de pelitos.
// o: {fill(ctx,caja)→estilo, seed, pelo (largo borde), densidad, dir (ángulo textura), flujo (inclinación pelos),
//     largo(p,n)→factor, textura (nº trazos/1000u²), extras(ctx,R,caja), sombra (borde interior), claro, oscuro, ya (puntos ya densos)}
// M.BORDE ajusta todos los bordes de pelaje. densidad = fracción de pelitos que se dibujan; zonas = cuánto se respetan los "largo" por zona (1 = como antes).
M.BORDE = { largo: 0.6, paso: 1.2, contraste: 0.55, reparto: [0.88, 0.95], densidad: 0.38, zonas: 0.55 };  // antes: {1, 1, 1, [0.72, 0.88], 1, 1}
M.pelaje = (ctx, pts, o = {}) => {
  const R = rng(o.seed || 7), P = o.ya ? pts : M.curva(pts), b = caja(P), sentido = area(P) > 0 ? 1 : -1;
  const est = o.fill ? o.fill(ctx, b) : '#e8862f';
  ctx.save(); M.trazo(ctx, P); ctx.fillStyle = est; ctx.fill(); ctx.clip();
  if (o.extras) o.extras(ctx, R, b);
  // textura interior: trazos cortos semitransparentes con dirección y ruido
  const n = Math.round(((b[2] - b[0]) * (b[3] - b[1]) / 1000) * (o.textura ?? 5)), dir = o.dir ?? 0, lw = o.grosor ?? 1.3;
  ctx.lineCap = 'round';
  for (const [col, al] of [[o.claro || '#fff3dd', 0.16], [o.oscuro || '#7a3a10', 0.13]]) {
    ctx.beginPath();
    for (let i = 0; i < n / 2; i++) { const x = lerp(b[0], b[2], R()), y = lerp(b[1], b[3], R()), a = dir + M.ruido(x * 0.02 + y * 0.013, 3) * 0.5 + (R() - 0.5) * 0.35, l = 5 + R() * 9;
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 1.5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); }
    ctx.strokeStyle = M.alfa(col, al); ctx.lineWidth = lw; ctx.stroke();
  }
  if (o.sombra !== 0) { M.trazo(ctx, P); ctx.strokeStyle = `rgba(60,25,5,${o.sombra ?? 0.16})`; ctx.lineWidth = 9; ctx.filter = 'blur(3px)'; ctx.stroke(); ctx.filter = 'none'; }
  ctx.restore();
  // borde con pelo
  // M.BORDE: {largo, paso, contraste} global → borde suave con pocos pelitos finos y cortos (como la referencia).
  const B = M.BORDE, pelo = (o.pelo ?? 7) * B.largo; if (pelo <= 0) return;
  const paso = (o.paso ?? 2.2) * B.paso; let acc = 0; const lineas = [[], [], []];
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1;
    for (let s = acc; s < d; s += paso) {
      const x = p[0] + (dx * s) / d, y = p[1] + (dy * s) / d, nx = (dy / d) * sentido, ny = (-dx / d) * sentido;
      const f0 = o.largo ? o.largo([x, y], [nx, ny]) : 1; if (f0 <= 0.02) continue;
      const f = 1 + (f0 - 1) * B.zonas, rr = R(); if (rr > B.densidad) continue;
      const l = pelo * f * (0.3 + Math.pow(R(), 1.6) * 1.1), a = Math.atan2(ny, nx) + (o.flujo ?? 0) + (R() - 0.5) * 0.7, k = R();
      const lj = k < B.reparto[0] ? 0 : k < B.reparto[1] ? 1 : 2, ll = lj === 0 ? l : l * 0.8;
      lineas[lj].push([x - nx * ll * 0.45, y - ny * ll * 0.45, x + Math.cos(a) * ll * 0.55, y + Math.sin(a) * ll * 0.55, a]);
    }
    acc = ((acc - d) % paso + paso) % paso;
  }
  ctx.lineCap = 'round';
  [[est, 1, lw * 1.15], [M.alfa(o.oscuro || '#7a3a10', 0.45 * B.contraste), 1, lw * 0.8], [M.alfa(o.claro || '#fff3dd', 0.55 * B.contraste), 1, lw * 0.7]].forEach(([col, , g], j) => {
    ctx.beginPath(); for (const [x0, y0, x1, y1, a] of lineas[j]) { ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + Math.cos(a + 1.57) * 1.2, (y0 + y1) / 2 + Math.sin(a + 1.57) * 1.2, x1, y1); }
    ctx.strokeStyle = col; ctx.lineWidth = g; ctx.stroke();
  });
};
// Raya atigrada: trazo curvo ahusado (relleno) por una lista de puntos.
M.raya = (ctx, pts, ancho, col) => {
  const P = M.curva(pts, false, 8), izq = [], der = [];
  P.forEach((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], r = P[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, s = i / (P.length - 1), w = ancho * Math.sin(PI * clamp(s * 0.9 + 0.05)) ** 0.7;
    izq.push([p[0] - (dy / d) * w / 2, p[1] + (dx / d) * w / 2]); der.push([p[0] + (dy / d) * w / 2, p[1] - (dx / d) * w / 2]); });
  M.trazo(ctx, izq.concat(der.reverse())); ctx.fillStyle = col; ctx.fill();
};
M.radial = (ctx, x, y, r, paradas) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); paradas.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
M.lineal = (ctx, x0, y0, x1, y1, paradas) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); paradas.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
M.mancha = (ctx, x, y, r, col) => { const tr = col.startsWith('rgba') ? col.replace(/,[^,]*\)$/, ',0)') : M.alfa(col, 0); ctx.fillStyle = M.radial(ctx, x, y, r, [[0, col], [0.55, col.startsWith('rgba') ? col.replace(/,([^,]*)\)$/, (m, a) => ',' + (a * 0.6) + ')') : M.alfa(col, 0.6)], [1, tr]]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };
// ───────────────────────── fondos ─────────────────────────
// Fondo de escenario: dibuja(ctx) en un lienzo grande (unidades = px), lo desenfoca una vez y le pone niebla/atmósfera.
M.fondo = (clave, w, h, dibuja, { blur = 5, niebla = 'rgba(255,240,220,0.10)', nieblaY = 0.55 } = {}) => {
  if (CACHE.has(clave)) return CACHE.get(clave);
  const nitido = M.lienzo(w, h), c = nitido.getContext('2d'); dibuja(c, rng(M.hash(clave)));
  const cv = M.lienzo(w, h), d = cv.getContext('2d'); d.filter = `blur(${blur}px)`; d.drawImage(nitido, 0, 0); d.filter = 'none';
  d.fillStyle = M.lineal(d, 0, 0, 0, h, [[0, 'rgba(0,0,0,0)'], [nieblaY, niebla], [1, 'rgba(0,0,0,0)']]); d.fillRect(0, 0, w, h);
  const o = { cv, w, h }; CACHE.set(clave, o); return o;
};
// ───────────────────────── cámara ─────────────────────────
// Un plano es {x, y, z} (centro del mundo en pantalla y zoom). planos(t, [[t0, {x,y,z}], [t1, …]]) interpola con suavizado.
M.plano = (t, claves) => { let i = claves.findLastIndex(c => t >= c[0]); if (i < 0) return claves[0][1]; if (i === claves.length - 1) return claves[i][1];
  const [ta, a] = claves[i], [tb, b] = claves[i + 1], k = M.suave2(prog(t, ta, tb)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }; };
M.camara = (ctx, c) => ctx.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
M.sinCamara = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
// fondo con paralaje: el fondo se mueve menos que los personajes (par=0..1)
M.pintaFondo = (ctx, f, c, par = 0.6, ox = 0, oy = 0) => {
  const z = 1 + (c.z - 1) * par, x = lerp(f.w / 2, c.x - ox, par), y = lerp(f.h / 2, c.y - oy, par);
  ctx.setTransform(z, 0, 0, z, W / 2 - x * z, H / 2 - y * z); ctx.drawImage(f.cv, 0, 0); M.sinCamara(ctx);
};
// ───────────────────────── subtítulos karaoke ─────────────────────────
// SUBS: una cadena por línea de tiempos.json; *palabra* = palabra clave (recuadro amarillo con puntitos).
M.prepararSubs = (T, SUBS, { maxPal = 4, maxCar = 24 } = {}) => {
  const out = [];
  T.lineas.forEach((l, i) => {
    const ps = []; let clave = false;
    SUBS[i].split(/(\*)/).forEach(tr => { if (tr === '*') clave = !clave; else tr.split(/\s+/).filter(Boolean).forEach(p => ps.push({ txt: p, clave })); });
    const peso = ps.map(p => p.txt.replace(/[^\p{L}\d]/gu, '').length + 2.2), tot = peso.reduce((a, b) => a + b, 0); let acc = 0;
    ps.forEach((p, j) => { p.t = l.ini + ((l.fin - l.ini) * acc) / tot; acc += peso[j]; p.f = l.ini + ((l.fin - l.ini) * acc) / tot; });
    let cur = [];
    ps.forEach((p, j) => { cur.push(p); const sig = ps[j + 1], largo = cur.map(q => q.txt).join(' ').length;
      if (!sig || /[,.:;…?!]$/.test(p.txt) || cur.length >= maxPal || largo + sig.txt.length + 1 > maxCar) { out.push({ ps: cur, ini: cur[0].t }); cur = []; } });
  });
  out.forEach((c, k) => (c.fin = out[k + 1] ? Math.min(out[k + 1].ini, c.ps.at(-1).f + 0.6) : c.ps.at(-1).f + 0.5));
  return out;
};
M.subtitulos = (ctx, trozos, t, { y = 240, tam = 64, fuente = 'Poppins', ancho = 860 } = {}) => {
  const c = trozos.find(c => t >= c.ini - 0.02 && t < c.fin); if (!c) return;
  ctx.save(); ctx.font = `700 ${tam}px ${fuente}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const esp = Math.max(ctx.measureText(' ').width, tam * 0.3), ws = c.ps.map(p => ctx.measureText(p.txt).width);
  // reparte en 1 o 2 renglones
  const filas = [[]]; let x = 0; c.ps.forEach((p, i) => { if (x + ws[i] > ancho && filas.at(-1).length) { filas.push([]); x = 0; } filas.at(-1).push(i); x += ws[i] + esp; });
  const alto = tam * 1.18, entra = prog(t, c.ini - 0.02, c.ini + 0.14);
  ctx.globalAlpha = entra; ctx.translate(0, (1 - entra) * 10);
  filas.forEach((fila, r) => {
    const anchoF = fila.reduce((s, i) => s + ws[i], 0) + esp * (fila.length - 1); let xx = W / 2 - anchoF / 2; const yy = y + (r - (filas.length - 1) / 2) * alto;
    fila.forEach(i => { const p = c.ps[i], actual = t >= p.t && t < p.f + 0.02, dicha = t >= p.t;
      const prev = fila.indexOf(i) > 0 && c.ps[i - 1].clave, grupo = []; if (p.clave && !prev) for (let j = fila.indexOf(i); j < fila.length && c.ps[fila[j]].clave; j++) grupo.push(fila[j]);
      if (p.clave && !prev && dicha) { // recuadro amarillo con puntitos en esquinas (abarca palabras clave seguidas)
        const anchoG = grupo.reduce((s2, j) => s2 + ws[j], 0) + esp * (grupo.length - 1);
        const k = rebote(prog(t, p.t, p.t + 0.2)), pad = 8, bx = xx - pad, by = yy - tam * 0.62, bw = anchoG + pad * 2, bh = tam * 1.18;
        ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-bx - bw / 2, -by - bh / 2);
        ctx.fillStyle = 'rgba(70,58,20,0.30)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill();
        ctx.strokeStyle = '#f5cf3a'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.fillStyle = '#f5cf3a';
        for (const [px, py] of [[bx, by], [bx + bw, by + bh]]) { ctx.beginPath(); ctx.arc(px, py, 7, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
      ctx.fillStyle = actual || p.clave && dicha ? '#ffffff' : dicha ? 'rgba(235,235,240,0.55)' : 'rgba(225,225,232,0.40)';
      if (actual) { ctx.save(); const s = lerp(1.08, 1, prog(t, p.t, p.t + 0.12)); ctx.translate(xx + ws[i] / 2, yy); ctx.scale(s, s); ctx.fillText(p.txt, -ws[i] / 2, 0); ctx.restore(); }
      else ctx.fillText(p.txt, xx, 0 + yy);
      ctx.shadowColor = 'transparent'; xx += ws[i] + esp; });
  });
  ctx.restore();
};
// ───────────────────────── efectos didácticos ─────────────────────────
// Círculo de rayos X: fondo azul marino, borde blanco grueso; contenido(ctx) dibuja en coords locales (centro 0,0, radio r).
M.rayosX = (ctx, x, y, r, aparicion, contenido) => {
  if (aparicion <= 0) return; const s = rebote(aparicion);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,20,0.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = M.radial(ctx, -r * 0.3, -r * 0.3, r * 1.5, [[0, '#24406e'], [0.6, '#152a52'], [1, '#0a1530']]); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.save(); ctx.clip(); contenido(ctx, r); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = r * 0.055; ctx.strokeStyle = '#f4f6fb'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - r * 0.04, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,170,255,0.5)'; ctx.stroke();
  ctx.restore();
};
// Línea de neón (para rayos X)
M.neon = (ctx, pts, col = '#7fb4ff', ancho = 6, cerrar = false, brillo = 1) => {
  const P = M.curva(pts, cerrar, 8); ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
  M.trazo(ctx, P, cerrar); ctx.strokeStyle = M.alfa(col, 0.25 * brillo); ctx.lineWidth = ancho * 3.2; ctx.stroke();
  ctx.strokeStyle = M.alfa(col, 0.55 * brillo); ctx.lineWidth = ancho * 1.6; ctx.stroke();
  ctx.strokeStyle = M.alfa('#ffffff', 0.85 * brillo); ctx.lineWidth = ancho * 0.45; ctx.stroke(); ctx.restore();
};
// Humo / rastro de olor brillante: hebras onduladas a lo largo de una curva (pts), animadas con t.
M.humo = (ctx, pts, t, { col = '#b77cff', ancho = 26, fuerza = 1, hebras = 4, onda = 18, velocidad = 1.6, seed = 1 } = {}) => {
  if (fuerza <= 0) return; const P = M.curva(pts, false, 14), R = rng(seed);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let h = 0; h < hebras; h++) {
    const fase = R() * TAU, fr = 0.018 + R() * 0.012, desf = (R() - 0.5) * ancho * 0.6, w = ancho * (0.35 + R() * 0.5);
    const Q = P.map((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], r = P[Math.max(i - 1, 0)], dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, s = i / (P.length - 1);
      const o = desf * s + Math.sin(i * fr * 14 - t * velocidad * 3 + fase) * onda * (0.3 + s); return [p[0] - (dy / d) * o, p[1] + (dx / d) * o]; });
    for (const [mult, al] of [[3.2, 0.10], [1.6, 0.22], [0.55, 0.55]]) {
      ctx.beginPath(); Q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = M.alfa(mult < 1 ? '#f0e2ff' : col, al * fuerza); ctx.lineWidth = w * mult * 0.5; ctx.stroke();
    }
  }
  // chispitas que viajan por la curva
  for (let k = 0; k < 7; k++) { const s = ((t * 0.45 * velocidad + k / 7) % 1), i = Math.floor(s * (P.length - 1)), p = P[i], r = 3 + 4 * Math.sin(PI * s);
    ctx.fillStyle = M.alfa('#f4e8ff', 0.8 * fuerza * Math.sin(PI * s)); ctx.beginPath(); ctx.arc(p[0] + Math.sin(k * 7 + t * 3) * 8, p[1] + Math.cos(k * 5 + t * 2) * 8, r, 0, TAU); ctx.fill(); }
  ctx.restore();
};
// Huella digital de neón (círculos concéntricos cortados)
M.huella = (ctx, x, y, r, k, col = '#c79bff') => {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; const R = rng(11);
  for (let i = 1; i <= 7; i++) { const rr = (r * i) / 7, a0 = -PI / 2 - PI * 0.9 + R() * 0.5, a1 = a0 + (PI * 1.6 + R() * 0.3) * clamp(k * 1.6 - i * 0.08);
    ctx.beginPath(); ctx.ellipse(0, 0, rr * 0.78, rr, 0, a0, a1); ctx.strokeStyle = M.alfa(col, 0.35); ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = M.alfa('#f6ecff', 0.9); ctx.lineWidth = 3.5; ctx.stroke(); }
  ctx.restore();
};
// Contorno amarillo punteado alrededor de una forma (pts en coords de mundo), que se dibuja progresivamente.
M.resaltar = (ctx, pts, k, t = 0) => {
  if (k <= 0) return; const P = M.curva(pts, true, 10); let L = 0; P.forEach((p, i) => (L += Math.hypot(...[0, 1].map(j => P[(i + 1) % P.length][j] - p[j]))));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; M.trazo(ctx, P);
  ctx.setLineDash([L * clamp(k * 1.3), L]); ctx.strokeStyle = 'rgba(255,214,50,0.35)'; ctx.lineWidth = 16; ctx.stroke();
  ctx.setLineDash([2, 13]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = '#ffd632'; ctx.lineWidth = 6;
  ctx.save(); ctx.clip(); ctx.restore(); ctx.globalAlpha = clamp(k * 1.3); ctx.stroke(); ctx.restore();
};
// Flecha amarilla que apunta a (x,y) desde el ángulo a, con vaivén.
M.flecha = (ctx, x, y, a, k, t = 0, largo = 90) => {
  if (k <= 0) return; const s = rebote(k), d = 26 + Math.sin(t * 7) * 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.translate(-d - largo, 0);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10; ctx.fillStyle = '#ffd632'; ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(largo - 34, -11); ctx.lineTo(largo - 34, -28); ctx.lineTo(largo, 0); ctx.lineTo(largo - 34, 28); ctx.lineTo(largo - 34, 11); ctx.lineTo(0, 11); ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
  ctx.restore();
};
// Ondas de "señal" (arcos de neón que salen de un punto)
M.ondas = (ctx, x, y, a, t, k, col = '#8fd0ff') => { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const s = (t * 0.9 + i / 3) % 1, r = 30 + s * 120; ctx.beginPath(); ctx.arc(x, y, r, a - 0.6, a + 0.6); ctx.strokeStyle = M.alfa(col, 0.8 * k * (1 - s)); ctx.lineWidth = 9 * (1 - s) + 2; ctx.stroke(); }
  ctx.restore(); };
M.corazon = (ctx, x, y, s, col = '#ff5d7a') => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-22, -6, -12, -24, 0, -12); ctx.bezierCurveTo(12, -24, 22, -6, 0, 8); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
// ───────────────────────── tarjeta Seguir → Siguiendo ─────────────────────────
// t0: aparece; tClic: pasa a "Siguiendo" con corazoncitos; tFin: se va. avatar(ctx, r) dibuja el avatar en un círculo de radio r.
M.tarjetaSeguir = (ctx, t, { t0, tClic, tFin, x = W / 2, y = 760, nombre = '@xanderrr', avatar } = {}) => {
  if (t < t0 || t > tFin + 0.3) return;
  const k = rebote(prog(t, t0, t0 + 0.35)) * (1 - suave(prog(t, tFin, tFin + 0.3))), sig = t >= tClic, kc = prog(t, tClic, tClic + 0.25);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const w = 470, h = 132;
  ctx.shadowColor = 'rgba(0,0,0,0.30)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.arc(-w / 2 + h / 2, 0, h / 2 - 12, 0, TAU); ctx.fillStyle = '#ffe2b8'; ctx.fill(); ctx.clip(); if (avatar) avatar(ctx, -w / 2 + h / 2, 0, h / 2 - 12); ctx.restore();
  ctx.beginPath(); ctx.arc(-w / 2 + h / 2, 0, h / 2 - 12, 0, TAU); ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#1d1d24'; ctx.font = '700 34px Poppins'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(nombre, -w / 2 + h + 6, -24);
  const bx = -w / 2 + h + 6, by = 4, bw = 250, bh = 50, pul = 1 - 0.12 * Math.sin(PI * kc);
  ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(pul, pul);
  ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14); ctx.fillStyle = sig ? '#e9eaef' : '#2f7cf6'; ctx.fill();
  ctx.fillStyle = sig ? '#33343c' : '#ffffff'; ctx.font = '700 30px Poppins'; ctx.textAlign = 'center'; ctx.fillText(sig ? '✓ Siguiendo' : 'Seguir', 0, 2); ctx.restore();
  ctx.restore();
  if (sig) for (let i = 0; i < 7; i++) { const s = prog(t, tClic + i * 0.09, tClic + i * 0.09 + 1.3); if (s <= 0 || s >= 1) continue;
    M.corazon(ctx, x + 60 + Math.sin(i * 2.3) * 120 + Math.sin(s * 6 + i) * 18, y - 40 - s * 170, (0.9 + 0.5 * ((i * 37) % 5) / 5) * (1 - s * 0.3) * k, M.alfa(['#ff5d7a', '#ff8fb0', '#ffb347'][i % 3], 1 - s)); }
};
M.marca = (ctx, txt = '@xanderrr', y = 1390) => { ctx.save(); ctx.font = '700 36px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 6; ctx.fillText(txt, 48, y); ctx.restore(); };
M.vineta = (ctx, fuerza = 0.28) => { const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${fuerza})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); };
M.destello = (ctx, t, tCorte, dur = 0.14) => { const f = prog(t, tCorte, tCorte + dur); if (f > 0 && f < 1) { ctx.fillStyle = `rgba(255,255,255,${(1 - f) * 0.22})`; ctx.fillRect(0, 0, W, H); } };
M.recuerdo = (ctx, k) => { if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = M.alfa('#ffd9a0', 0.55 * k); ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, `rgba(60,30,10,${0.6 * k})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ═════════════════════════ PERSONAJES ═════════════════════════
// Pelajes: todo paramétrico. rayas: 'atigrado' | 'tigre' | 'ninguna'.
M.PELAJES = {
  naranja: { base: '#ea8a35', oscuro: '#c2621d', claro: '#f7b468', crema: '#fbe7c8', raya: '#a5480f', borde: '#b45a1a', ojo: ['#e4ea7a', '#9fc23c', '#4f7d1d'], nariz: '#e78f8d', oreja: '#efaaa5', rayas: 'atigrado' },
  gris: { base: '#9aa1ac', oscuro: '#6f7682', claro: '#c7ccd4', crema: '#f1f2f4', raya: '#454a54', borde: '#5c626d', ojo: ['#f2e06a', '#d4b032', '#8a6a10'], nariz: '#d99a9a', oreja: '#e8b4b2', rayas: 'atigrado' },
  mama: { base: '#efa253', oscuro: '#cf7a30', claro: '#fac78a', crema: '#fdf0dc', raya: '#b96a28', borde: '#c27031', ojo: ['#e8ee88', '#a6c64a', '#5a8526'], nariz: '#eb9b98', oreja: '#f2b3ae', rayas: 'atigrado' },
  negro: { base: '#2f2c33', oscuro: '#1a181d', claro: '#55515c', crema: '#4a4650', raya: '#141216', borde: '#1d1b20', ojo: ['#f5e66a', '#e0b93a', '#8a6a10'], nariz: '#5a4446', oreja: '#7a5a5c', rayas: 'ninguna' },
  tigre: { base: '#ef8a2c', oscuro: '#cf6a18', claro: '#f9b35e', crema: '#fdf4ea', raya: '#1c1410', borde: '#c0601a', ojo: ['#f0e070', '#d0a83a', '#7a5a10'], nariz: '#d88a80', oreja: '#f0b0a0', rayas: 'tigre' },
};
const ESC = 1;  // unidades del gato: cuerpo ~430 u de largo
// ── piezas cacheadas ──
const opPelo = (p, extra = {}) => ({ claro: p.claro, oscuro: p.oscuro, seed: 3, pelo: 4.5, textura: 6, ...extra });
// torso de perfil (mirando a la derecha). Origen: cadera-hombro centrados; y negativa hacia arriba.
const TORSO = [[-200, -40], [-190, -95], [-150, -128], [-80, -132], [0, -124], [70, -126], [125, -140], [165, -150], [195, -120], [205, -60], [190, 0], [150, 38], [80, 56], [0, 64], [-80, 62], [-150, 46], [-192, 10]];
function torso(p, clave) {
  return M.cache('torso' + clave, [-240, -200, 250, 120], 2.6, c => {
    M.pelaje(c, TORSO, opPelo(p, { seed: 11, dir: 0.05, flujo: -0.55, pelo: 5,
      largo: ([x, y], [nx, ny]) => (ny > 0.5 ? 2.4 : ny < -0.6 ? 0.8 : 1.1),
      fill: (c, b) => M.lineal(c, 0, -135, 0, 66, [[0, p.oscuro], [0.32, p.base], [0.62, p.claro], [0.8, p.crema], [1, p.crema]]),
      extras: (c, R) => {
        M.mancha(c, 150, 10, 110, M.alfa(p.crema, 0.95)); M.mancha(c, -40, -90, 160, M.alfa(p.claro, 0.35));
        if (p.rayas === 'atigrado') {
          for (let i = 0; i < 9; i++) { const x = -175 + i * 38 + R() * 8; M.raya(c, [[x, -140], [x - 6 + R() * 4, -100], [x - 14, -60 + R() * 10]], 13 - Math.abs(i - 4), M.alfa(p.raya, 0.85)); }
          c.save(); c.translate(-118, -30); for (let r = 22; r < 80; r += 20) { c.beginPath(); c.arc(0, 0, r, -2.6, 1.2); c.strokeStyle = M.alfa(p.raya, 0.55); c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); } c.restore();
        } else if (p.rayas === 'tigre') {
          for (let i = 0; i < 12; i++) { const x = -180 + i * 30 + R() * 6; M.raya(c, [[x, -140], [x - 8, -90], [x - 2, -30 - R() * 20]], 11, p.raya); }
        }
        c.fillStyle = M.lineal(c, 0, -40, 0, 70, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(90,50,20,0.10)']]); c.fillRect(-250, -40, 500, 120);
      } }));
  });
}
// segmento de pata (cápsula con pelo) de largo L, ancho a→b, hacia abajo desde el origen
function segmento(p, clave, L, a, b, oscurecer, conPata) {
  return M.cache('seg' + clave, [-a - 20, -a / 2 - 20, a + 40, L + b + 30], 2.6, c => {
    const pts = [[-a / 2, 0], [-a / 2 + 2, -a * 0.35], [0, -a / 2], [a / 2 - 2, -a * 0.35], [a / 2, 0], [b / 2 + 2, L * 0.55], [b / 2, L], [0, L + b * 0.35], [-b / 2, L], [-b / 2 - 2, L * 0.55]];
    const col = k => (oscurecer ? M.mezclaColor(k, '#3a2010', 0.28) : k);
    M.pelaje(c, pts, opPelo(p, { seed: M.hash(clave) % 999, dir: 1.57, flujo: 0.35, pelo: 3.6, sombra: 0.07, largo: ([x, y]) => (y < a * 0.15 ? 0 : 1),
      fill: c => M.lineal(c, -a / 2, 0, a / 2, 0, [[0, col(p.base)], [0.6, col(p.claro)], [1, col(p.crema)]]),
      extras: (c, R) => { if (p.rayas !== 'ninguna') for (let y = 14 + R() * 10; y < L - 10; y += 26) M.raya(c, [[-a / 2 - 4, y], [0, y + 5], [a / 2 + 4, y + 2]], 9, M.alfa(col(p.raya), p.rayas === 'tigre' ? 1 : 0.8)); } }));
    if (conPata) { // patita: elipse hacia delante con deditos
      const px = 10, py = L + 6;
      M.pelaje(c, [[-b / 2 - 4, py - 10], [px + b * 0.7, py - 14], [px + b * 0.95, py + 2], [px + b * 0.6, py + 14], [-b / 2, py + 14]], opPelo(p, { seed: 5, pelo: 4, textura: 2,
        fill: c => M.lineal(c, 0, py - 14, 0, py + 14, [[0, col(p.claro)], [1, col(p.crema)]]) }));
      c.strokeStyle = M.alfa(col(p.borde), 0.6); c.lineWidth = 2; c.lineCap = 'round';
      [0.35, 0.65].forEach(f => { c.beginPath(); c.moveTo(px + b * f, py + 13); c.lineTo(px + b * f - 2, py + 4); c.stroke(); });
    }
    else { c.globalCompositeOperation = 'destination-in'; c.fillStyle = M.lineal(c, 0, -a / 2, 0, a * 0.45, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); c.fillRect(-a - 20, -a / 2 - 20, 2 * a + 60, L + b + 60); c.globalCompositeOperation = 'source-over'; }
  });
}
// cola: curva viva (no cacheada) con pelo y anillos
function cola(ctx, p, base, ang, largo, ancho, t, sway, curl, seed) {
  const N = 14, C = [];
  for (let i = 0; i <= N; i++) { const s = i / N, a = ang + sway * s * s * 1.2 + curl * Math.max(0, s - 0.55) * 2.2 + Math.sin(t * 2.2 - s * 3) * 0.08 * s;
    const pr = C[i - 1] || base; C.push(i ? [pr[0] + Math.cos(a) * largo / N, pr[1] + Math.sin(a) * largo / N] : base); }
  const izq = [], der = [];
  C.forEach((q, i) => { const n = C[Math.min(i + 1, N)], r = C[Math.max(i - 1, 0)], dx = n[0] - r[0], dy = n[1] - r[1], d = Math.hypot(dx, dy) || 1, w = ancho * (1 - (i / N) * 0.35) * (i === N ? 0.6 : 1) / 2;
    izq.push([q[0] - (dy / d) * w, q[1] + (dx / d) * w]); der.push([q[0] + (dy / d) * w, q[1] - (dx / d) * w]); });
  const pts = izq.concat(der.reverse());
  M.pelaje(ctx, pts, { seed, ya: false, pelo: 6.5, textura: 3, claro: p.claro, oscuro: p.oscuro, sombra: 0.1, flujo: 0,
    fill: c => M.lineal(c, base[0], base[1], C[N][0], C[N][1], [[0, p.base], [1, p.oscuro]]),
    extras: c => { if (p.rayas !== 'ninguna') for (let i = 2; i < N; i += 2) { const q = C[i], n = C[i + 1], dx = n[0] - q[0], dy = n[1] - q[1], d = Math.hypot(dx, dy), w = ancho;
      M.raya(c, [[q[0] - (dy / d) * w, q[1] + (dx / d) * w], [q[0] + dx * 0.3, q[1] + dy * 0.3], [q[0] + (dy / d) * w, q[1] - (dx / d) * w]], 10, M.alfa(p.raya, p.rayas === 'tigre' ? 1 : 0.85)); } } });
  return C;
}
// ── cabezas ──
// Cabeza de frente (origen en el centro de la cara). Ancho ~260 u.
const CARA = (() => { const pts = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, s = Math.sin(a), c = Math.cos(a);
  const mej = Math.exp(-((a - 0.5) ** 2) / 0.09) + Math.exp(-((a - (PI - 0.5)) ** 2) / 0.09);
  pts.push([c * (118 + 26 * mej), s * (s > 0 ? 96 : 104) + 8 * mej]); } return pts; })();
function oreja(c, p, lado, seed) {
  const s = lado, ext = [[s * 52, -78], [s * 112, -178], [s * 124, -60]], intr = [[s * 66, -84], [s * 108, -160], [s * 112, -72]];
  M.pelaje(c, ext, opPelo(p, { seed, pelo: 6, textura: 3, fill: c => M.lineal(c, s * 90, -180, s * 90, -60, [[0, p.oscuro], [1, p.base]]) }));
  M.pelaje(c, intr, { seed: seed + 1, pelo: 0, textura: 2, claro: '#ffe9e6', oscuro: '#b46a68', sombra: 0.2, fill: c => M.lineal(c, s * 100, -160, s * 90, -72, [[0, M.mezclaColor(p.oreja, '#ffffff', 0.25)], [1, p.oreja]]) });
  const R = rng(seed); c.lineCap = 'round';
  for (let i = 0; i < 13; i++) { const f = R(), x = lerp(s * 72, s * 112, f), y = -76 - R() * 10, l = 40 + R() * 45, a = -PI / 2 + s * (0.2 + R() * 0.5);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 - s * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.strokeStyle = 'rgba(255,250,245,0.85)'; c.lineWidth = 2.2; c.stroke(); }
}
function caraFrente(p, clave) {
  return M.cache('cara' + clave, [-200, -220, 200, 150], 3, c => {
    oreja(c, p, -1, 21); oreja(c, p, 1, 23);
    M.pelaje(c, CARA, opPelo(p, { seed: 31, pelo: 6.5, dir: -1.2, flujo: 0,
      largo: ([x, y], [nx, ny]) => (ny > 0 ? 1.0 + 1.4 * Math.abs(nx) : 0.6),
      fill: c => M.lineal(c, 0, -110, 0, 110, [[0, p.oscuro], [0.35, p.base], [0.8, p.claro], [1, p.claro]]),
      extras: (c, R) => {
        M.mancha(c, 0, 52, 92, M.alfa(p.crema, 1)); M.mancha(c, 0, 75, 80, M.alfa(p.crema, 0.9)); M.mancha(c, -52, -6, 46, M.alfa(p.claro, 0.6)); M.mancha(c, 52, -6, 46, M.alfa(p.claro, 0.6));
        if (p.rayas !== 'ninguna') { const col = M.alfa(p.raya, p.rayas === 'tigre' ? 1 : 0.85);
          M.raya(c, [[0, -104], [1, -80], [0, -50]], 9, col); M.raya(c, [[-26, -100], [-22, -78], [-14, -56]], 8, col); M.raya(c, [[26, -100], [22, -78], [14, -56]], 8, col);
          M.raya(c, [[-50, -96], [-46, -80], [-40, -66]], 6, col); M.raya(c, [[50, -96], [46, -80], [40, -66]], 6, col);
          for (const s of [-1, 1]) { M.raya(c, [[s * 146, 8], [s * 120, 12], [s * 92, 22]], 8, col); M.raya(c, [[s * 146, 36], [s * 124, 40], [s * 100, 46]], 7, col); } }
      } }));
    // almohadillas de bigotes
    for (const s of [-1, 1]) { M.mancha(c, s * 22, 54, 30, M.alfa(p.crema, 1)); c.fillStyle = M.alfa(p.borde, 0.45); [[14, 48], [24, 54], [34, 50], [20, 62], [32, 62]].forEach(([x, y]) => { c.beginPath(); c.arc(s * x, y, 1.8, 0, TAU); c.fill(); }); }
  });
}
// ojo: x,y centro; o = {ap (apertura 0..1), pup (0..1), mx,my (mirada), feliz (0..1 ojos cerrados contentos), abajo (párpado inferior 0..1)}
function ojo(c, p, x, y, rx, ry, lado, o) {
  c.save(); c.translate(x, y);
  if (o.feliz > 0.5) { c.beginPath(); c.moveTo(-rx * 0.9, 4); c.quadraticCurveTo(0, -ry * 1.1, rx * 0.9, 4); c.strokeStyle = '#2b170b'; c.lineWidth = 6.5; c.lineCap = 'round'; c.stroke(); c.restore(); return; }
  if (o.ap < 0.18) { c.beginPath(); c.moveTo(-rx, 2); c.quadraticCurveTo(0, ry * 0.5, rx, -2); c.strokeStyle = '#2b170b'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); c.restore(); return; }
  const tilt = lado * -0.12, alm = () => { c.beginPath(); c.moveTo(-rx, ry * 0.15 * lado); c.bezierCurveTo(-rx * 0.6, -ry * 1.25, rx * 0.6, -ry * 1.3, rx, -ry * 0.25 * lado); c.bezierCurveTo(rx * 0.55, ry * 1.25, -rx * 0.55, ry * 1.25, -rx, ry * 0.15 * lado); c.closePath(); };
  c.rotate(tilt * 0.3);
  c.save(); alm(); c.clip();
  c.fillStyle = M.radial(c, o.mx * 6, o.my * 4, rx * 1.05, [[0, p.ojo[0]], [0.55, p.ojo[1]], [1, p.ojo[2]]]); c.fillRect(-rx, -ry * 1.4, rx * 2, ry * 2.8);
  const pw = lerp(0.18, 0.62, o.pup) * rx; c.fillStyle = '#120c08'; c.beginPath(); c.ellipse(o.mx * rx * 0.35, o.my * ry * 0.2, pw, ry * 0.86, 0, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(o.mx * rx * 0.35 - rx * 0.28, -ry * 0.38, rx * 0.17, 0, TAU); c.fill(); c.globalAlpha = 0.6; c.beginPath(); c.arc(o.mx * rx * 0.35 + rx * 0.2, ry * 0.3, rx * 0.08, 0, TAU); c.fill(); c.globalAlpha = 1;
  // párpados
  const ap = clamp(o.ap), sup = lerp(ry * 1.4, -ry * 1.3, ap), inf = lerp(ry * 1.3, ry * 0.25, o.abajo || 0);
  c.fillStyle = p.base; c.beginPath(); c.moveTo(-rx * 1.2, -ry * 1.6); c.lineTo(rx * 1.2, -ry * 1.6); c.lineTo(rx * 1.2, sup - lado * 4); c.quadraticCurveTo(0, sup + ry * 0.25, -rx * 1.2, sup + lado * 4); c.closePath(); c.fill();
  c.strokeStyle = '#2b170b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-rx * 1.2, sup + lado * 4); c.quadraticCurveTo(0, sup + ry * 0.25, rx * 1.2, sup - lado * 4); c.stroke();
  if (o.abajo) { c.fillStyle = p.claro; c.beginPath(); c.moveTo(-rx * 1.2, ry * 1.6); c.lineTo(rx * 1.2, ry * 1.6); c.lineTo(rx * 1.2, inf); c.quadraticCurveTo(0, inf - ry * 0.2, -rx * 1.2, inf); c.fill(); }
  c.restore();
  alm(); c.strokeStyle = '#2b170b'; c.lineWidth = 6; c.stroke();
  c.restore();
}
function bigotes(c, x, y, lado, largo, t, k = 1) {
  c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) { const a = -0.22 + i * 0.16 + Math.sin(t * 1.3 + i) * 0.02, l = largo * (1 - i * 0.08);
    c.beginPath(); c.moveTo(x, y + i * 4); c.quadraticCurveTo(x + lado * Math.cos(a) * l * 0.55, y + i * 4 + Math.sin(a) * l * 0.55 - 6 * k, x + lado * Math.cos(a) * l, y + i * 4 + Math.sin(a) * l + 8); c.stroke(); }
  c.restore();
}
// boca: ab (0..1 abierta), sonr (sonrisa), colmillos
function boca(c, p, x, y, ab, sonr = 0, lengua = 0) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = M.alfa(p.borde, 0.9); c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -2); c.stroke();
  if (ab > 0.05) {
    const w = 18 + 10 * ab, h = 26 * ab;
    c.beginPath(); c.moveTo(-w, -2); c.quadraticCurveTo(0, 6 - 4 * sonr, w, -2); c.quadraticCurveTo(w * 0.8, h, 0, h + 2); c.quadraticCurveTo(-w * 0.8, h, -w, -2); c.closePath();
    c.fillStyle = '#5a1716'; c.fill(); c.save(); c.clip(); c.fillStyle = '#e07a86'; c.beginPath(); c.ellipse(0, h + 4, w * 0.7, h * 0.55 + lengua * 10, 0, 0, TAU); c.fill(); c.restore();
    c.fillStyle = '#fffaf0'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * 0.62, 0); c.lineTo(s * w * 0.48, 4 + 9 * ab); c.lineTo(s * w * 0.36, 1); c.fill(); }
    c.strokeStyle = '#7a3030'; c.lineWidth = 3; c.stroke();
  } else { c.strokeStyle = M.alfa(p.borde, 0.95); c.lineWidth = 3.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(s * 9, 8 + sonr * 3, s * 20, 2 - sonr * 4); c.stroke(); } }
  c.restore();
}
function nariz(c, p, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-15, -8); c.quadraticCurveTo(0, -13, 15, -8); c.quadraticCurveTo(14, -2, 2, 7); c.quadraticCurveTo(0, 9, -2, 7); c.quadraticCurveTo(-14, -2, -15, -8); c.closePath();
  c.fillStyle = M.lineal(c, 0, -12, 0, 8, [[0, M.mezclaColor(p.nariz, '#ffffff', 0.3)], [1, p.nariz]]); c.fill(); c.strokeStyle = M.alfa(p.borde, 0.6); c.lineWidth = 2; c.stroke(); c.restore();
}
// expresiones listas
M.EXPR = {
  normal: { ap: 1, pup: 0.45, mx: 0, my: 0, feliz: 0, abajo: 0, boca: 0, sonr: 0.3 },
  asco: { ap: 0.5, pup: 0.4, mx: 0, my: 0, feliz: 0, abajo: 0.35, boca: 0.75, sonr: -0.3 },
  sorpresa: { ap: 1.15, pup: 0.9, mx: 0, my: 0, feliz: 0, abajo: 0, boca: 0.35, sonr: 0 },
  feliz: { ap: 1, pup: 0.5, mx: 0, my: 0, feliz: 1, abajo: 0, boca: 0, sonr: 1 },
  curioso: { ap: 1.05, pup: 0.75, mx: 0.4, my: 0, feliz: 0, abajo: 0, boca: 0.15, sonr: 0 },
  maullido: { ap: 0.95, pup: 0.5, mx: 0, my: 0, feliz: 0, abajo: 0, boca: 0.55, sonr: 0.5 },
};
M.mezclaExpr = (a, b, k) => { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key] ?? a[key], k); return o; };
// parpadeo determinista
M.parpadeo = (t, seed = 0) => { const per = 3.1 + (seed % 3) * 0.7, f = ((t + seed * 1.37) % per) / per; return f > 0.955 ? Math.sin(((f - 0.955) / 0.045) * PI) : 0; };
// Cabeza de frente completa. e: expresión, giro (-1..1) desplaza rasgos.
M.cabezaFrente = (ctx, p, clave, e, t, { giro = 0, seed = 0 } = {}) => {
  const cara = caraFrente(p, clave); M.pega(ctx, cara);
  const g = giro * 26, bl = M.parpadeo(t, seed), ap = e.ap * (1 - bl);
  ojo(ctx, p, -52 + g * (giro > 0 ? 0.8 : 1.15), -8, 36 * (1 - Math.max(0, giro) * 0.2), 28, -1, { ...e, ap });
  ojo(ctx, p, 52 + g * (giro < 0 ? 0.8 : 1.15), -8, 36 * (1 + Math.min(0, giro) * 0.2), 28, 1, { ...e, ap });
  nariz(ctx, p, g * 1.1, 32); boca(ctx, p, g * 1.1, 52, e.boca, e.sonr);
  bigotes(ctx, -26 + g, 50, -1, 190, t); bigotes(ctx, 26 + g, 50, 1, 190, t);
};
// Cabeza de perfil 3/4 (mirando a la derecha). Origen centro del cráneo.
const PERFIL = [[-78, -40], [-60, -78], [-10, -96], [44, -86], [86, -50], [108, -8], [116, 22], [102, 44], [76, 62], [36, 74], [-14, 76], [-60, 60], [-86, 22]];
function caraPerfil(p, clave) {
  return M.cache('perf' + clave, [-160, -230, 160, 120], 3, c => {
    // oreja lejana
    c.save(); c.translate(-18, 4); c.scale(0.8, 0.92); oreja(c, { ...p, oscuro: M.mezclaColor(p.oscuro, '#000000', 0.15) }, -1, 41); c.restore();
    c.save(); c.translate(-48, 6); oreja(c, p, 1, 43); c.restore();
    M.pelaje(c, PERFIL, opPelo(p, { seed: 47, pelo: 5.5, dir: -0.4, flujo: -0.4,
      largo: ([x, y], [nx, ny]) => (x < 0 && ny > -0.2 ? 1.9 : x > 80 ? 0.35 : 0.8),
      fill: c => M.lineal(c, -40, -96, 60, 76, [[0, p.oscuro], [0.4, p.base], [0.85, p.claro], [1, p.crema]]),
      extras: c => { M.mancha(c, 82, 34, 62, M.alfa(p.crema, 1)); M.mancha(c, 30, 64, 60, M.alfa(p.crema, 0.9)); M.mancha(c, 46, -14, 40, M.alfa(p.claro, 0.55));
        if (p.rayas !== 'ninguna') { const col = M.alfa(p.raya, p.rayas === 'tigre' ? 1 : 0.85);
          M.raya(c, [[0, -96], [6, -76], [12, -56]], 9, col); M.raya(c, [[24, -92], [28, -74], [32, -60]], 7, col); M.raya(c, [[-30, -88], [-24, -68], [-18, -52]], 8, col);
          M.raya(c, [[-70, 0], [-40, 6], [-10, 12]], 8, col); M.raya(c, [[-66, 26], [-40, 30], [-16, 34]], 7, col); M.raya(c, [[14, 4], [40, 2]], 6, col); } } }));
    c.fillStyle = M.alfa(p.borde, 0.45); [[86, 36], [94, 42], [80, 44]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); });
  });
}
M.cabezaPerfil = (ctx, p, clave, e, t, { seed = 0, lengua = 0 } = {}) => {
  M.pega(ctx, caraPerfil(p, clave));
  const bl = M.parpadeo(t, seed); ojo(ctx, p, 50, -10, 22, 23, 1, { ...e, ap: e.ap * (1 - bl), mx: 0.55 + e.mx * 0.3 });
  nariz(ctx, p, 110, 10, 0.62);
  // boca de perfil
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = M.alfa(p.borde, 0.9); ctx.lineWidth = 3.2;
  if (e.boca > 0.08 || lengua > 0) { ctx.beginPath(); ctx.moveTo(108, 34); ctx.quadraticCurveTo(96, 44 + 16 * e.boca, 78, 44); ctx.lineTo(104, 30); ctx.closePath(); ctx.fillStyle = '#5a1716'; ctx.fill(); ctx.stroke();
    if (lengua > 0) { ctx.fillStyle = '#ef8a98'; ctx.beginPath(); ctx.ellipse(110 + lengua * 14, 40, 12 + lengua * 6, 7, 0.3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#b4505e'; ctx.lineWidth = 2; ctx.stroke(); } }
  else { ctx.beginPath(); ctx.moveTo(110, 26); ctx.quadraticCurveTo(104, 40, 86, 40 - e.sonr * 4); ctx.stroke(); }
  ctx.restore();
  bigotes(ctx, 90, 32, 1, 150, t); bigotes(ctx, 70, 34, -1, 70, t, 0.4);
};
// ── gato de perfil articulado ──
// pose: {x, y (suelo), s (escala), dir (1 derecha, -1 izquierda), fase (ciclo de pasos), paso (0..1 amplitud), cola: {ang, sway, curl},
//        cabeza: 'perfil' | 'frente', giro, expr, cabezaRot, cuerpoRot, agachado (0..1), lengua}
M.gato = (ctx, p, clave, pose, t) => {
  const s = pose.s ?? 1, dir = pose.dir ?? 1, fase = pose.fase ?? 0, paso = pose.paso ?? 0, ag = pose.agachado ?? 0, seed = M.hash(clave) % 97;
  const resp = Math.sin(t * 2.4 + seed) * 0.012, bob = -Math.abs(Math.sin(fase)) * 7 * paso + Math.sin(fase * 2) * 2 * paso;
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale(s * dir, s);
  // sombra en el suelo
  ctx.fillStyle = M.radial(ctx, 0, 0, 260, [[0, 'rgba(30,15,5,0.32)'], [1, 'rgba(30,15,5,0)']]); ctx.save(); ctx.scale(1, 0.13); ctx.beginPath(); ctx.arc(0, 0, 260, 0, TAU); ctx.fill(); ctx.restore();
  const ech = pose.echado ?? 0, hy = -170 + ag * 62 + ech * 82 + bob; // altura de cadera/hombro (pivotes de las patas)
  const HIP = [-122, hy], SHO = [128, hy + 6];
  // patas: [pivote, fase, trasera?, lejana?]  — secuencia lateral: TC 0, DC π/2, TL π, DL 3π/2
  const patas = [[HIP, PI, true, true], [SHO, PI * 1.5, false, true], [HIP, 0, true, false], [SHO, PI * 0.5, false, false]];
  const dibPata = ([piv, off, tras, lej]) => {
    const f = fase + off, sw = Math.sin(f) * paso, lev = Math.max(0, Math.cos(f)) * paso;
    let a1, aAbs; const k = lej ? 'L' : 'C';
    if (tras) { a1 = -0.28 - sw * 0.42 + ag * -0.9; aAbs = 0.32 + lev * 0.55 - sw * 0.1 + ag * 1.5; }
    else { a1 = 0.04 - sw * 0.45 + ag * -0.5; aAbs = -0.02 + lev * 0.95 - sw * 0.15 + ag * 0.9; }
    if (ech) { if (tras) { a1 = lerp(a1, -1.25, ech); aAbs = lerp(aAbs, -1.75, ech); } else { a1 = lerp(a1, -1.05, ech); aAbs = lerp(aAbs, -1.62, ech); } }
    const L1 = tras ? 88 : 84, L2 = tras ? 80 : 84;
    const up = segmento(p, clave + (tras ? 'mT' : 'bD') + k, L1, tras ? 96 : 62, tras ? 44 : 40, lej, false);
    const lo = segmento(p, clave + (tras ? 'pT' : 'pD') + k, L2, tras ? 40 : 38, 32, lej, true);
    ctx.save(); ctx.translate(piv[0] + (lej ? 16 : 0), piv[1] - (lej ? 6 : 0) - lev * 6); ctx.rotate(a1);
    ctx.save(); ctx.translate(0, L1 - 8); ctx.rotate(aAbs - a1); M.pega(ctx, lo); ctx.restore();
    M.pega(ctx, up); ctx.restore();
  };
  patas.filter(q => q[3]).forEach(dibPata);
  // cola
  const cp = pose.cola || {};
  cola(ctx, p, [-182, hy - 72], cp.ang ?? -1.9, cp.largo ?? 260, cp.ancho ?? 44, t, (cp.sway ?? 0) + Math.sin(fase * 0.5) * 0.12 * paso, cp.curl ?? 0.6, seed + 3);
  // torso
  ctx.save(); ctx.translate(0, hy + 28); ctx.rotate(pose.cuerpoRot ?? 0); ctx.scale(1.06, 1.12 + resp); M.pega(ctx, torso(p, clave)); ctx.restore();
  patas.filter(q => !q[3]).forEach(dibPata);
  // cabeza
  const e = pose.expr || M.EXPR.normal;
  ctx.save(); ctx.translate(188 + (pose.cabezaX ?? 0), hy - 122 + (pose.cabezaY ?? 0) + Math.sin(fase * 2) * 2 * paso); ctx.rotate(pose.cabezaRot ?? 0);
  ctx.scale(pose.cabezaS ?? 1, pose.cabezaS ?? 1);
  if (pose.cabeza === 'frente') { ctx.scale(0.8 * dir, 0.8); M.cabezaFrente(ctx, p, clave, e, t, { giro: pose.giro ?? 0, seed }); }
  else { ctx.scale(0.8, 0.8); M.cabezaPerfil(ctx, p, clave, e, t, { seed, lengua: pose.lengua ?? 0 }); }
  ctx.restore();
  ctx.restore();
  return { hy };
};
// Coordenadas de mundo de un punto local del gato (para humo, resaltados, rayos X)
M.gatoPunto = (pose, lx, ly) => { const s = pose.s ?? 1, dir = pose.dir ?? 1; return [pose.x + lx * s * dir, pose.y + ly * s]; };
// ── gato de frente sentado ──
const CUERPO_F = [[-92, -20], [-60, -60], [0, -70], [60, -60], [92, -20], [130, 90], [168, 220], [176, 300], [150, 340], [60, 352], [-60, 352], [-150, 340], [-176, 300], [-168, 220], [-130, 90]];
function cuerpoFrente(p, clave) {
  return M.cache('cf' + clave, [-230, -110, 230, 400], 2.6, c => {
    M.pelaje(c, CUERPO_F, opPelo(p, { seed: 61, pelo: 6, dir: 1.57, flujo: 0,
      largo: ([x, y], [nx]) => (Math.abs(nx) > 0.6 ? 1.5 : 0.8),
      fill: c => M.lineal(c, -176, 0, 176, 0, [[0, p.oscuro], [0.25, p.base], [0.5, p.claro], [0.75, p.base], [1, p.oscuro]]),
      extras: (c, R) => { M.mancha(c, 0, 90, 120, M.alfa(p.crema, 1)); M.mancha(c, 0, 200, 110, M.alfa(p.crema, 0.85));
        if (p.rayas !== 'ninguna') for (const s of [-1, 1]) for (let i = 0; i < 5; i++) M.raya(c, [[s * 175, 120 + i * 40], [s * 140, 112 + i * 42], [s * 110, 118 + i * 44]], 10, M.alfa(p.raya, 0.8)); } }));
    // patas delanteras
    for (const s of [-1, 1]) {
      M.pelaje(c, [[s * 30, 150], [s * 82, 150], [s * 86, 300], [s * 92, 340], [s * 70, 356], [s * 26, 356], [s * 22, 300]], opPelo(p, { seed: 70 + s, pelo: 6, dir: 1.57,
        fill: c => M.lineal(c, s * 26, 0, s * 90, 0, [[0, p.crema], [1, p.claro]]),
        extras: c => { if (p.rayas !== 'ninguna') for (let y = 190; y < 320; y += 34) M.raya(c, [[s * 88, y], [s * 70, y + 4], [s * 52, y + 3]], 7, M.alfa(p.raya, 0.55)); } }));
      c.strokeStyle = M.alfa(p.borde, 0.55); c.lineWidth = 2.5; [0.35, 0.65].forEach(f => { c.beginPath(); c.moveTo(s * lerp(28, 90, f), 356); c.lineTo(s * lerp(28, 90, f), 340); c.stroke(); });
    }
  });
}
M.gatoFrente = (ctx, p, clave, { x, y, s = 1, expr = M.EXPR.normal, giro = 0, cabezaRot = 0, cola: cl = 0 } = {}, t) => {
  const seed = M.hash(clave) % 97, resp = Math.sin(t * 2.4 + seed) * 0.015;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = M.radial(ctx, 0, 356, 240, [[0, 'rgba(30,15,5,0.35)'], [1, 'rgba(30,15,5,0)']]); ctx.save(); ctx.translate(0, 356); ctx.scale(1, 0.15); ctx.beginPath(); ctx.arc(0, 0, 240, 0, TAU); ctx.fill(); ctx.restore();
  // cola detrás (levantada si cl>0)
  cola(ctx, p, [120, 300], lerp(0.1, -1.35, cl), 250, 34, t, lerp(0.6, 0.25, cl), lerp(-0.2, 0.7, cl), seed + 9);
  ctx.save(); ctx.translate(0, 352); ctx.scale(1 + resp * 0.5, 1 + resp); ctx.translate(0, -352); M.pega(ctx, cuerpoFrente(p, clave)); ctx.restore();
  ctx.save(); ctx.translate(0, -80 - resp * 300); ctx.rotate(cabezaRot); M.cabezaFrente(ctx, p, clave, expr, t, { giro, seed }); ctx.restore();
  ctx.restore();
};
// avatar para la tarjeta
M.avatarGato = (p, clave) => (ctx, x, y, r) => { ctx.save(); ctx.translate(x, y + r * 0.25); ctx.scale(r / 150, r / 150); M.cabezaFrente(ctx, p, clave, M.EXPR.feliz, 0); ctx.restore(); };

// ── persona (mismo acabado: degradados + textura de tejido/pelo) ──
M.PIELES = { canela: { piel: '#e8b48c', sombra: '#c98a64', luz: '#f6d2b4', pelo: '#3b2418', peloLuz: '#6a4330', ropa: '#3f7f86', ropaOsc: '#2a5a60', labio: '#c4706a' } };
function personaCache(q, clave) {
  return M.cache('per' + clave, [-330, -420, 330, 720], 2.2, c => {
    // cuerpo con suéter
    M.pelaje(c, [[-120, 150], [-250, 230], [-300, 420], [-310, 700], [310, 700], [300, 420], [250, 230], [120, 150], [0, 175]], { seed: 81, pelo: 4, textura: 9, dir: 1.57, claro: '#9fd0d4', oscuro: '#173b40', sombra: 0.25,
      fill: c => M.lineal(c, -300, 0, 300, 0, [[0, q.ropaOsc], [0.45, q.ropa], [1, q.ropaOsc]]),
      extras: c => { c.strokeStyle = 'rgba(20,50,55,0.35)'; c.lineWidth = 3; for (let x = -300; x < 300; x += 22) { c.beginPath(); c.moveTo(x, 260); c.lineTo(x + 6, 700); c.stroke(); } } });
    // cuello
    M.pelaje(c, [[-56, 60], [56, 60], [62, 170], [0, 196], [-62, 170]], { seed: 82, pelo: 0, textura: 1, claro: q.luz, oscuro: q.sombra, sombra: 0.2, fill: c => M.lineal(c, 0, 60, 0, 190, [[0, q.sombra], [1, q.piel]]) });
    // cuello del suéter
    c.beginPath(); c.ellipse(0, 172, 92, 30, 0, 0, PI); c.lineWidth = 22; c.strokeStyle = q.ropaOsc; c.stroke();
    // pelo detrás
    M.pelaje(c, [[-170, -150], [-150, -300], [-40, -370], [90, -360], [175, -260], [185, -60], [170, 120], [120, 160], [-130, 160], [-182, 60]], { seed: 83, pelo: 12, textura: 10, dir: 1.4, flujo: 0.5, claro: q.peloLuz, oscuro: '#1a0e08', sombra: 0.3,
      fill: c => M.radial(c, -40, -260, 380, [[0, q.peloLuz], [0.5, q.pelo], [1, '#1d110b']]) });
    // cara
    M.pelaje(c, [[-128, -150], [-118, -230], [-60, -270], [40, -272], [112, -230], [126, -140], [118, -40], [84, 36], [30, 72], [-30, 72], [-86, 36], [-120, -40]], { seed: 84, pelo: 0, textura: 0.6, claro: q.luz, oscuro: q.sombra, sombra: 0.22,
      fill: c => M.radial(c, -10, -120, 210, [[0, q.luz], [0.6, q.piel], [1, q.sombra]]),
      extras: c => { M.mancha(c, -70, -30, 40, 'rgba(240,140,130,0.35)'); M.mancha(c, 70, -30, 40, 'rgba(240,140,130,0.35)'); } });
    // flequillo
    M.pelaje(c, [[-136, -140], [-128, -250], [-50, -300], [60, -300], [130, -250], [134, -170], [80, -230], [10, -205], [-60, -228], [-110, -180]], { seed: 85, pelo: 7, textura: 12, dir: 0.4, claro: q.peloLuz, oscuro: '#140a06', sombra: 0.2,
      fill: c => M.lineal(c, 0, -300, 0, -170, [[0, q.peloLuz], [1, q.pelo]]) });
    // orejas
    for (const s of [-1, 1]) M.pelaje(c, [[s * 118, -110], [s * 140, -120], [s * 146, -80], [s * 130, -50], [s * 116, -60]], { seed: 86 + s, pelo: 0, textura: 0.5, sombra: 0.3, fill: () => q.piel });
    // cejas
    c.strokeStyle = q.pelo; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 28, -150); c.quadraticCurveTo(s * 60, -166, s * 90, -152); c.stroke(); }
    // nariz
    c.strokeStyle = q.sombra; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -110); c.quadraticCurveTo(-4, -60, -16, -52); c.quadraticCurveTo(0, -44, 14, -50); c.stroke();
  });
}
// persona: {x, y (base de los hombros), s, expr: {ojos (0..1 apertura), boca: 0 sonrisa .. 1 mueca, olfatea}, mira}
M.persona = (ctx, q, clave, { x, y, s = 1, ojos = 1, mueca = 0, sonrisa = 0.6, mira = 0, cabezaRot = 0 } = {}, t) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const resp = Math.sin(t * 1.8) * 0.01; ctx.translate(0, -resp * 200);
  M.pega(ctx, personaCache(q, clave));
  ctx.save(); ctx.translate(0, -100); ctx.rotate(cabezaRot); ctx.translate(0, 100);
  const bl = M.parpadeo(t, 5), ap = ojos * (1 - bl);
  for (const s2 of [-1, 1]) {
    ctx.save(); ctx.translate(s2 * 58, -112);
    if (ap < 0.15) { ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, mueca > 0.3 ? -6 : 8, 22, 0); ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(0, 0, 24, 18 * ap, 0, 0, TAU); ctx.fillStyle = '#fffdf8'; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = M.radial(ctx, mira * 8, 0, 16, [[0, '#6b4a2e'], [0.7, '#3a2616'], [1, '#1c120a']]); ctx.beginPath(); ctx.arc(mira * 8, 2, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mira * 8 - 5, -4, 4.5, 0, TAU); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 18 * ap, 0, PI, TAU); ctx.strokeStyle = '#2a1810'; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.restore();
  }
  // boca
  ctx.save(); ctx.translate(0, -8); ctx.lineCap = 'round';
  if (mueca > 0.3) { ctx.beginPath(); ctx.moveTo(-34, 6); ctx.quadraticCurveTo(-10, -8, 6, 2); ctx.quadraticCurveTo(20, 10, 34, -2); ctx.strokeStyle = q.labio; ctx.lineWidth = 7; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-36, -4); ctx.quadraticCurveTo(0, 26 * sonrisa + 2, 36, -4); ctx.quadraticCurveTo(0, 10 * sonrisa + 4, -36, -4); ctx.fillStyle = sonrisa > 0.5 ? '#8a2f2f' : q.labio; ctx.fill(); ctx.strokeStyle = q.labio; ctx.lineWidth = 5; ctx.stroke();
    if (sonrisa > 0.5) { ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-30, -6, 60, 9); ctx.restore(); } }
  ctx.restore(); ctx.restore(); ctx.restore();
};
// ═════════════════════════ PERSONAS ARTICULADAS (M.gente + M.humano) ═════════════════════════
// Unidades: un adulto mide ~1070 u (origen = suelo entre los pies, y negativa hacia arriba). Ver MOTOR.md.
M.TONOS = { clara: '#f3cfb3', canela: '#e8b48c', trigueña: '#d9a074', morena: '#c08259', oscura: '#8d5a3b', muy_oscura: '#5e3a26' };
M.COLPELO = { negro: '#231a16', castaño: '#5a3624', castaño_claro: '#8a5a38', rubio: '#d9ad62', pelirrojo: '#b4532a', canoso: '#bdb7b0' };
const hx = (c, def) => (c && c[0] === '#' ? c : def);
const PROP = {
  hombre: { cab: 200, cabW: 150, cuello: 38, hombro: 124, torsoH: 320, cintura: 98, cadera: 92, muslo: 245, pierna: 235, pie: 28, brazo: 205, antebrazo: 185, mano: 68, gros: 1, mand: 1.0, ojo: 1 },
  mujer: { cab: 194, cabW: 142, cuello: 42, hombro: 102, torsoH: 298, cintura: 76, cadera: 100, muslo: 236, pierna: 226, pie: 26, brazo: 188, antebrazo: 170, mano: 60, gros: 0.86, mand: 0.86, ojo: 1.1 },
  nino: { cab: 186, cabW: 152, cuello: 20, hombro: 84, torsoH: 190, cintura: 74, cadera: 72, muslo: 140, pierna: 124, pie: 22, brazo: 116, antebrazo: 104, mano: 46, gros: 0.68, mand: 1.04, ojo: 1.28 },
};
PROP.nina = { ...PROP.nino, mand: 0.98 };
// M.gente({tipo, piel, pelo:{tipo,color}, ropa:{tipo,color}, pantalon:{tipo,color}, zapatos, ojos, barba, gafas}) → q
M.gente = (o = {}) => {
  const tipo = o.tipo || 'hombre', P = PROP[tipo], mujer = tipo === 'mujer' || tipo === 'nina';
  const piel = hx(M.TONOS[o.piel] || o.piel, M.TONOS.canela);
  const pelo = { tipo: (o.pelo && o.pelo.tipo) || (mujer ? 'largo' : 'corto'), color: hx(M.COLPELO[o.pelo && o.pelo.color] || (o.pelo && o.pelo.color), M.COLPELO.castaño) };
  const ropa = { tipo: (o.ropa && o.ropa.tipo) || 'camiseta', color: hx(o.ropa && o.ropa.color, '#3f7f86') };
  const pant = { tipo: (o.pantalon && o.pantalon.tipo) || 'largo', color: hx(o.pantalon && o.pantalon.color, '#3b4a6b') };
  const q = { ...P, tipo, mujer, nino: tipo === 'nino' || tipo === 'nina', piel, pielOsc: M.mezclaColor(piel, '#6a2c18', 0.3), pielLuz: M.mezclaColor(piel, '#fff6ee', 0.35),
    labio: M.mezclaColor(piel, '#b4404a', mujer && !(tipo === 'nina') ? 0.55 : 0.35), pelo, peloOsc: M.mezclaColor(pelo.color, '#000000', 0.45), peloLuz: M.mezclaColor(pelo.color, '#fff2dc', 0.32),
    ropa, ropaOsc: M.mezclaColor(ropa.color, '#0a0a14', 0.35), ropaLuz: M.mezclaColor(ropa.color, '#ffffff', 0.28),
    pant, pantOsc: M.mezclaColor(pant.color, '#0a0a14', 0.35), pantLuz: M.mezclaColor(pant.color, '#ffffff', 0.22),
    zapatos: hx(o.zapatos, '#f1f1f4'), ojos: hx(o.ojos, '#5b3a22'), barba: !!o.barba, gafas: !!o.gafas, ...(o.extra || {}) };
  q.alto = q.pie + q.pierna + q.muslo + q.torsoH + q.cuello + q.cab;
  q.id = 'h' + M.hash(JSON.stringify(o));
  return q;
};
// ── piezas cacheadas ──
const RH = 2.6;
// segmento (muslo, pierna, brazo, antebrazo) apuntando hacia +y desde el origen, largo L, ancho a→b.
// capas: [{col, osc, luz, desde, hasta, ex, tex}] (la primera suele ser piel; manga/pantalón encima con ex>0)
function segH(q, key, L, a, b, capas) {
  const m = Math.max(a, b) * 0.75 + 18;
  return M.cache('hs' + q.id + key, [-m, -a / 2 - 18, m, L + b / 2 + 18], RH, c => {
    for (const k of capas) {
      const ex = 1 + (k.ex || 0), A = a * ex, B = b * ex;
      const pts = [[-A / 2, 0], [-A / 2 + 2, -A * 0.35], [0, -A / 2], [A / 2 - 2, -A * 0.35], [A / 2, 0], [B / 2 + 2 + (k.bolsa || 0), L * 0.55], [B / 2, L], [0, L + B * 0.35], [-B / 2, L], [-B / 2 - 2 - (k.bolsa || 0), L * 0.55]];
      c.save(); c.beginPath(); c.rect(-m, (k.desde || 0) === 0 ? -a : k.desde * L, 2 * m, ((k.hasta ?? 1) >= 1 ? L + b : k.hasta * L) - ((k.desde || 0) === 0 ? -a : k.desde * L)); c.clip();
      M.pelaje(c, pts, { seed: M.hash(key) % 997, pelo: 0, textura: k.tex ?? 3, grosor: 1, dir: 1.57, claro: k.luz, oscuro: k.osc, sombra: k.sombra ?? 0.12,
        fill: c => M.lineal(c, -A / 2, 0, A / 2, 0, [[0, k.luz], [0.45, k.col], [1, k.osc]]),
        extras: c => { if (k.pliegues) { c.strokeStyle = M.alfa(k.osc, 0.22); c.lineWidth = 2; c.lineCap = 'round'; for (const f of [0.4, 0.72]) { const y = L * f; c.beginPath(); c.moveTo(-A * 0.38, y); c.quadraticCurveTo(-A * 0.1, y + 7, A * 0.05, y + 2); c.stroke(); } } } });
      if ((k.hasta ?? 1) < 1) { const y = k.hasta * L, w = lerp(A, B, k.hasta) / 2 + 1; c.beginPath(); c.moveTo(-w, y - 2); c.quadraticCurveTo(0, y + 5, w, y - 2); c.strokeStyle = M.alfa(k.osc, 0.7); c.lineWidth = 5; c.stroke(); }
      c.restore();
    }
  });
}
const capaPiel = q => ({ col: q.piel, osc: q.pielOsc, luz: q.pielLuz, tex: 0.6, sombra: 0.1 });
const capaRopa = (q, desde, hasta, ex = 0.12) => ({ col: q.ropa.color, osc: q.ropaOsc, luz: q.ropaLuz, desde, hasta, ex, tex: 3.5, pliegues: true });
const capaPant = (q, hasta, ex = 0.1) => ({ col: q.pant.color, osc: q.pantOsc, luz: q.pantLuz, desde: 0, hasta, ex, tex: 3.5, pliegues: true });
function brazoSegs(q) {
  const g = q.gros, t = q.ropa.tipo, larga = t !== 'camiseta' && t !== 'vestido' && t !== 'tirantes';
  const up = segH(q, 'bs' + t, q.brazo, 68 * g, 52 * g, t === 'tirantes' ? [capaPiel(q)] : t === 'camiseta' || t === 'vestido' ? [capaPiel(q), capaRopa(q, 0, 0.5, 0.12)] : [capaRopa(q, 0, 1, 0.08)]);
  const lo = segH(q, 'bi' + t, q.antebrazo, 54 * g, 40 * g, larga ? [capaPiel(q), capaRopa(q, 0, 0.88, 0.1)] : [capaPiel(q)]);
  return [up, lo];
}
function piernaSegs(q) {
  const g = q.gros, vest = q.ropa.tipo === 'vestido', pt = q.pant.tipo;
  const up = segH(q, 'ps' + pt + vest, q.muslo, 100 * g, 70 * g, vest ? [capaPiel(q)] : [capaPiel(q), capaPant(q, pt === 'corto' ? 0.62 : 1, pt === 'corto' ? 0.14 : 0.04)]);
  const lo = segH(q, 'pi' + pt + vest, q.pierna, 68 * g, 46 * g, vest || pt === 'corto' ? [capaPiel(q)] : [capaPiel(q), capaPant(q, 0.94, 0.12)]);
  return [up, lo];
}
// torso (origen = base del cuello). vista: 'frente' | 'perfil' | '34'
function torsoH(q, vista) {
  const T = q.torsoH, h = q.hombro, ci = q.cintura, ca = q.cadera, vest = q.ropa.tipo === 'vestido', fal = vest ? q.muslo * 0.78 : 0;
  return M.cache('ht' + q.id + vista, [-h - 80, -30, h + 80, T + 90 + fal], RH, c => {
    const R = rng(M.hash(q.id + vista)), tela = (pts, col, osc, luz, extras, x0 = -h, x1 = h) => M.pelaje(c, pts, { seed: R() * 999 | 0, pelo: 0, textura: 3.5, grosor: 1, dir: 1.57, claro: luz, oscuro: osc, sombra: 0.2,
      fill: c => M.lineal(c, x0, 0, x1, 0, [[0, luz], [0.42, col], [1, osc]]), extras });
    if (vista === 'perfil') {
      const pec = q.mujer && !q.nino ? 14 : 0, pan = q.nino ? 14 : 0;
      if (!vest) tela([[-48, T * 0.72], [44, T * 0.72], [52, T + 10], [40, T + 46], [-40, T + 50], [-54, T + 10]], q.pant.color, q.pantOsc, q.pantLuz, null, -50, 50);
      const pts = [[-26, -2], [20, -2], [40, 24], [50 + pec, 80], [44 + pec * 0.5, 150], [40 + pan, T * 0.7], [46, T * 0.92], [-46, T * 0.92], [-44, T * 0.7], [-50, 120], [-50, 40]];
      if (vest) pts.splice(6, 2, [52, T * 0.9], [70, T + fal], [-70, T + fal], [-52, T * 0.9]);
      tela(pts, q.ropa.color, q.ropaOsc, q.ropaLuz, c => { c.strokeStyle = M.alfa(q.ropaOsc, 0.5); c.lineWidth = 3; c.beginPath(); c.moveTo(-40, T * 0.9 - 6); c.lineTo(42, T * 0.9 - 6); c.stroke();
        M.mancha(c, 20, 60, 70, M.alfa(q.ropaLuz, 0.35)); }, -50, 55);
      c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(2, 12, 22, 2); c.strokeStyle = q.ropaOsc; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
      return;
    }
    const k = vista === '34' ? 0.86 : 1, X = x => x * k + (vista === '34' ? 8 : 0);
    if (!vest) tela([[X(-ci - 4), T * 0.74], [X(ci + 4), T * 0.74], [X(ca + 8), T + 6], [X(ca * 0.9), T + 50], [X(8), T + 52], [X(0), T + 30], [X(-8), T + 52], [X(-ca * 0.9), T + 50], [X(-ca - 8), T + 6]], q.pant.color, q.pantOsc, q.pantLuz,
      c => { c.strokeStyle = M.alfa(q.pantOsc, 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), T * 0.8); c.lineTo(X(0), T + 28); c.stroke(); }, X(-ca), X(ca));
    const pec = q.mujer && !q.nino;
    const pts = [[X(-q.cabW * 0.26), -4], [X(-h * 0.7), 8], [X(-h - 14), 34], [X(-h - 10), 96], [X(-h * 0.9 - (pec ? 4 : 0)), T * 0.45], [X(-ci - 6), T * 0.72], [X(-ca - (vest ? 14 : 10)), T * 0.93],
      [X(ca + (vest ? 14 : 10)), T * 0.93], [X(ci + 6), T * 0.72], [X(h * 0.9 + (pec ? 4 : 0)), T * 0.45], [X(h + 10), 96], [X(h + 14), 34], [X(h * 0.7), 8], [X(q.cabW * 0.26), -4]];
    if (vest) pts.splice(7, 0, [X(-ca - 46), T + fal], [X(ca + 46), T + fal]);
    tela(pts, q.ropa.color, q.ropaOsc, q.ropaLuz, c => {
      M.mancha(c, X(-h * 0.3), 90, 120, M.alfa(q.ropaLuz, 0.3)); M.mancha(c, X(h * 0.7), T * 0.6, 110, M.alfa(q.ropaOsc, 0.35));
      c.strokeStyle = M.alfa(q.ropaOsc, 0.45); c.lineWidth = 3; c.lineCap = 'round';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * h * 0.62), 40); c.quadraticCurveTo(X(s * h * 0.75), 70, X(s * h * 0.88), 74); c.stroke(); }  // costura hombro
      if (pec) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * h * 0.75), T * 0.36); c.quadraticCurveTo(X(s * h * 0.35), T * 0.42, X(s * 8), T * 0.36); c.strokeStyle = M.alfa(q.ropaOsc, 0.3); c.stroke(); }
      const tp = q.ropa.tipo;
      if (tp === 'sueter') { c.strokeStyle = M.alfa(q.ropaOsc, 0.5); c.lineWidth = 2.5; for (let x = -ca; x < ca; x += 12) { c.beginPath(); c.moveTo(X(x), T * 0.86); c.lineTo(X(x), T * 0.93); c.stroke(); } }
      if (tp === 'camisa' || tp === 'pijama') { c.strokeStyle = M.alfa(q.ropaOsc, 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(X(2), 30); c.lineTo(X(2), T * 0.93); c.stroke();
        c.fillStyle = M.mezclaColor(q.ropa.color, '#ffffff', 0.6); for (let y = 60; y < T * 0.9; y += T * 0.17) { c.beginPath(); c.arc(X(10), y, 5, 0, TAU); c.fill(); } }
      if (tp === 'pijama') { c.strokeStyle = M.alfa('#ffffff', 0.22); c.lineWidth = 9; for (let x = -h - 20; x < h + 20; x += 34) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), T + fal); c.stroke(); } }
      if (vest) { c.strokeStyle = M.alfa(q.ropaOsc, 0.5); c.lineWidth = 4; c.beginPath(); c.moveTo(X(-ci - 4), T * 0.62); c.quadraticCurveTo(X(0), T * 0.66, X(ci + 4), T * 0.62); c.stroke();
        c.lineWidth = 2.5; for (const s of [-1, 1, -0.4, 0.4]) { c.beginPath(); c.moveTo(X(s * ci * 0.8), T * 0.7); c.quadraticCurveTo(X(s * (ca + 10)), T + fal * 0.5, X(s * (ca + 30)), T + fal - 6); c.stroke(); } }
    });
    // cuello de la prenda
    const tp = q.ropa.tipo;
    c.lineCap = 'round';
    if (tp === 'camisa' || tp === 'pijama') for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * q.cabW * 0.28), -6); c.lineTo(X(s * q.cabW * 0.4), 34); c.lineTo(X(s * 4), 30); c.closePath(); c.fillStyle = M.mezclaColor(q.ropa.color, '#ffffff', 0.45); c.fill(); c.strokeStyle = M.alfa(q.ropaOsc, 0.6); c.lineWidth = 2.5; c.stroke(); }
    else { c.beginPath(); c.ellipse(X(0), 2, q.cabW * 0.27 * k, 16, 0, 0.1, PI - 0.1); c.strokeStyle = tp === 'sueter' ? q.ropaOsc : M.mezclaColor(q.ropaOsc, q.ropa.color, 0.3); c.lineWidth = tp === 'sueter' ? 14 : 8; c.stroke(); }
  });
}
// cabeza base sin pelo (origen centro de la cabeza; cara de -cab/2 a +cab/2). Dibujada a cab=200 y escalada.
const CARA_F = (mand, giro) => { const P = [[0, -100], [40, -97], [66, -78], [76, -42], [76, -4], [72, 30], [60 * mand, 62], [38 * mand, 88], [0, 100]];
  const izq = P.slice(1, -1).reverse().map(([x, y]) => [-x, y]), pts = P.concat(izq);
  return pts.map(([x, y]) => [x * (x > 0 ? 1 + giro * 0.06 : 1 - giro * 0.22) + giro * 6, y]); };
const CARA_P = [[-20, -100], [25, -98], [55, -80], [68, -50], [71, -22], [72, -8], [64, 4], [70, 16], [82, 30], [90, 40], [80, 46], [70, 48], [72, 58], [68, 64], [71, 72], [64, 82], [63, 92], [46, 103], [18, 100], [-8, 88], [-28, 72], [-44, 58], [-80, 40], [-96, 0], [-92, -50], [-64, -88]];
function caraH(q, vista) {
  return M.cache('hc' + q.id + vista, [-140, -150, 140, 160], 4.2, c => {
    const giro = vista === '34' ? 0.55 : 0, prof = vista === 'perfil', pts = prof ? CARA_P : CARA_F(q.mand, giro);
    const oreja = (x, y, s) => { c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, 13, 24, s * 0.12, 0, TAU); c.fillStyle = M.lineal(c, -13, 0, 13, 0, [[0, q.piel], [1, q.pielOsc]]); c.fill();
      c.beginPath(); c.ellipse(s * 2, 2, 6, 14, s * 0.12, 0, TAU); c.fillStyle = M.alfa(q.pielOsc, 0.6); c.fill(); c.restore(); };
    if (!prof) { if (giro < 0.3) oreja(-76, 10, -1); oreja(76 + giro * 6, 10, 1); }
    M.pelaje(c, pts, { seed: 91, pelo: 0, textura: 0.5, grosor: 1, claro: q.pielLuz, oscuro: q.pielOsc, sombra: 0.16,
      fill: c => M.radial(c, prof ? 30 : -14 + giro * 20, -30, 150, [[0, q.pielLuz], [0.55, q.piel], [1, q.pielOsc]]),
      extras: c => { if (!prof) { M.mancha(c, giro * 20, -60, 60, M.alfa(q.pielLuz, 0.4)); M.mancha(c, 70 + giro * 10, 30, 40, M.alfa(q.pielOsc, 0.35)); }
        c.fillStyle = M.lineal(c, 0, 60, 0, 110, [[0, 'rgba(0,0,0,0)'], [1, M.alfa(q.pielOsc, 0.25)]]); c.fillRect(-120, 60, 240, 60);
        if (q.barba) { const bp = prof ? [[-20, 40], [30, 50], [60, 52], [74, 60], [70, 76], [64, 92], [46, 104], [10, 98], [-30, 70]] : [[-72, 20], [-60, 58], [-36, 86], [0, 100], [36, 86], [60, 58], [72, 20], [56, 44], [30, 52], [0, 46], [-30, 52], [-56, 44]];
          M.pelaje(c, bp, { seed: 93, pelo: 0, textura: 18, grosor: 1.2, dir: 1.57, claro: q.peloLuz, oscuro: q.peloOsc, sombra: 0.1, fill: () => M.alfa(q.pelo.color, 0.85) }); } } });
    if (prof) { oreja(-12, 8, -1); c.beginPath(); c.moveTo(80, 30); c.quadraticCurveTo(84, 40, 76, 42); c.strokeStyle = M.alfa(q.pielOsc, 0.7); c.lineWidth = 3; c.stroke(); return; }
    // nariz (frente / 3/4)
    const nx = giro * 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(nx + 4, -4); c.quadraticCurveTo(nx + 10, 22, nx + 12, 34); c.strokeStyle = M.alfa(q.pielOsc, 0.55); c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(nx - 12, 40); c.quadraticCurveTo(nx, 48, nx + 12, 40); c.strokeStyle = M.alfa(q.pielOsc, 0.8); c.lineWidth = 3.5; c.stroke();
    M.mancha(c, nx - 2, 30, 12, M.alfa(q.pielLuz, 0.7));
    c.fillStyle = M.alfa(q.pielOsc, 0.85); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(nx + s * 7, 42, 4, 2.5, 0, 0, TAU); c.fill(); }
  });
}
// pelo: capa 'atras' (detrás de la cara y del torso) y 'delante'. Estilos: corto, largo, coleta, rizado, rapado, calvo.
function bump(cx, cy, rx, ry, n, amp, a0 = 0, a1 = TAU) { const P = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([cx + Math.cos(a) * (rx + amp * Math.abs(Math.sin(a * 7))), cy + Math.sin(a) * (ry + amp * Math.abs(Math.sin(a * 7)))]); } return P; }
function peloH(q, vista, capa) {
  const st = q.pelo.tipo; if (st === 'calvo') return null;
  return M.cache('hp' + q.id + vista + capa, [-200, -200, 200, 320], 4, c => {
    const prof = vista === 'perfil', g = vista === '34' ? 0.55 : 0, X = x => x * (x > 0 ? 1 + g * 0.06 : 1 - g * 0.22) + g * 6;
    const mech = (pts, seed, o = {}) => M.pelaje(c, pts.map(([x, y]) => [prof ? x : X(x), y]), { seed, pelo: 0, textura: o.tex ?? 16, grosor: 1.5, dir: o.dir ?? 1.45, flujo: 0.4, claro: q.peloLuz, oscuro: q.peloOsc, sombra: 0.25,
      fill: c => M.radial(c, prof ? 10 : -30, -110, 260, [[0, q.peloLuz], [0.4, q.pelo.color], [1, q.peloOsc]]),
      extras: o.mechones ? (c, R) => { for (let i = 0; i < o.mechones.n; i++) { const [p0, p1, p2] = o.mechones.f(R, i); M.raya(c, [p0, p1, p2].map(([x, y]) => [prof ? x : X(x), y]), 2 + R() * 3.5, M.alfa(R() < 0.55 ? q.peloLuz : q.peloOsc, 0.4)); } } : null });
    const radial = (cx, cy, r0, r1, a0, a1) => ({ n: 40, f: (R, i) => { const a = lerp(a0, a1, R()); return [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a + 0.1) * (r0 + r1) / 2, cy + Math.sin(a + 0.1) * (r0 + r1) / 2], [cx + Math.cos(a + 0.05) * r1, cy + Math.sin(a) * r1]]; } });
    const cae = (x0, x1, y0, y1) => ({ n: 34, f: (R) => { const x = lerp(x0, x1, R()), d = (R() - 0.5) * 20; return [[x, y0 + R() * 30], [x + d, (y0 + y1) / 2], [x + d * 0.5 - Math.sign(x) * 6, y1 - R() * 40]]; } });
    if (capa === 'atras') {
      if (st === 'largo') prof ? mech([[-20, -118], [40, -110], [60, -80], [-20, -60], [-40, -10], [-58, 60], [-64, 180], [-84, 240], [-120, 230], [-130, 120], [-116, 0], [-100, -70], [-64, -106]], 11, { mechones: cae(-120, -60, -60, 230), dir: 1.7 })
        : mech([[-82, -60], [-92, -112], [-50, -140], [0, -146], [50, -140], [92, -112], [84, -60], [96, 20], [106, 120], [112, 196], [100, 232], [78, 246], [50, 232], [0, 236], [-50, 232], [-78, 246], [-100, 232], [-112, 196], [-106, 120], [-96, 20]], 12, { mechones: cae(-110, 110, -20, 240) });
      if (st === 'rizado') mech(bump(prof ? -16 : 0, -24, 108, 120, 60, 14), 13, { pelo: 4, tex: 22, dir: 0.8 });
      if (st === 'coleta') { if (prof) mech([[-80, -70], [-60, -84], [-100, -30], [-118, 60], [-134, 150], [-150, 190], [-150, 120], [-128, 30], [-108, -40]], 14, { mechones: cae(-140, -100, -60, 180) });
        else mech([[-20, -128], [20, -134], [48, -150], [36, -176], [0, -186], [-36, -176], [-48, -150]], 14, { dir: 0.3 }); }
      return;
    }
    if (st === 'corto') prof ? mech([[-96, -6], [-100, -60], [-72, -110], [-10, -130], [44, -118], [70, -86], [72, -58], [44, -72], [10, -70], [-14, -54], [-24, -16], [-34, 16], [-58, 28], [-86, 40]], 21, { mechones: radial(-20, -20, 40, 120, -2.9, -0.6), dir: 0.3 })
      : mech([[-80, -2], [-86, -60], [-62, -112], [-10, -132], [46, -124], [82, -92], [88, -40], [82, -2], [74, -36], [62, -64], [28, -78], [-10, -72], [-48, -78], [-70, -52]], 22, { mechones: radial(0, -10, 50, 128, -2.8, -0.3), dir: 0.2 });
    if (st === 'largo') prof ? mech([[-40, -120], [30, -116], [64, -84], [70, -60], [30, -70], [0, -64], [-30, -40], [-40, 0], [-52, -60]], 23, { mechones: radial(-20, -20, 40, 110, -2.6, -0.5), dir: 0.3 })
      : (mech([[-88, -50], [-73, -18], [-68, 60], [-72, 140], [-86, 200], [-98, 216], [-106, 170], [-108, 80], [-102, 0]], 25, { mechones: cae(-104, -72, -40, 200) }),
        mech([[88, -50], [73, -18], [68, 60], [72, 140], [86, 200], [98, 216], [106, 170], [108, 80], [102, 0]], 26, { mechones: cae(72, 104, -40, 200) }),
        mech([[-86, -6], [-92, -72], [-56, -124], [0, -136], [56, -126], [92, -76], [88, -6], [76, -34], [60, -64], [22, -82], [-14, -74], [-50, -62], [-74, -36]], 24, { mechones: radial(20, -20, 30, 132, -2.95, -0.15), dir: 0.3 }));
    if (st === 'coleta') prof ? mech([[-90, -30], [-90, -80], [-50, -116], [20, -122], [62, -86], [70, -58], [30, -70], [-10, -60], [-30, -20], [-60, 20]], 27, { mechones: radial(-30, -10, 40, 115, -2.9, -0.7), dir: 0.2 })
      : mech([[-82, -10], [-86, -70], [-54, -118], [0, -128], [54, -118], [86, -70], [82, -10], [74, -50], [40, -82], [0, -88], [-40, -82], [-74, -50]], 28, { mechones: radial(0, -10, 60, 128, -2.9, -0.25), dir: 0.2 });
    if (st === 'rizado') mech(bump(prof ? 10 : 0, -86, 86, 40, 40, 12, PI * 1.02, TAU * 0.99).concat([[prof ? 70 : 80, -60], [0, -64], [prof ? -40 : -80, -60]]), 29, { pelo: 4, tex: 22, dir: 0.8 });
    if (st === 'rapado') { c.save(); c.globalAlpha = 0.55; mech(prof ? [[-96, -6], [-98, -60], [-70, -106], [-10, -122], [44, -112], [66, -80], [40, -80], [0, -76], [-30, -20], [-70, 20]] : [[-78, -10], [-82, -60], [-60, -108], [0, -122], [60, -108], [82, -60], [78, -10], [60, -60], [0, -80], [-60, -60]], 30, { pelo: 1.5, tex: 30, dir: 1.2 }); c.restore(); }
  });
}
// expresiones (todas numéricas → se pueden mezclar con M.mezclaExpr)
const EB = { ap: 1, feliz: 0, apretar: 0, ceja: 0, cejaIn: 0, sonr: 0.3, ab: 0, o: 0, dientes: 0, torcida: 0, nariz: 0, temblor: 0, rubor: 0.25, mx: 0, my: 0, incl: 0 };
M.EXPRH = {
  normal: { ...EB },
  feliz: { ...EB, feliz: 1, ceja: 0.3, sonr: 1, ab: 0.5, rubor: 0.6 },
  sonrisa: { ...EB, ceja: 0.15, sonr: 0.9, ab: 0.1, rubor: 0.45 },
  sorpresa: { ...EB, ap: 1.3, ceja: 1, cejaIn: 0.2, sonr: 0, ab: 0.75, o: 1 },
  asco: { ...EB, ap: 0.5, ceja: -0.5, cejaIn: -0.7, sonr: -0.6, ab: 0.3, torcida: 0.9, nariz: 1, dientes: 0.6, rubor: 0 },
  dormido: { ...EB, ap: 0, ceja: -0.1, sonr: 0.1, ab: 0.06, o: 0.5, rubor: 0.15 },
  estornudo: { ...EB, ap: 0.22, apretar: 0.6, ceja: 0.9, cejaIn: 0.9, sonr: 0.05, ab: 0.8, o: 0.45, nariz: 0.7, my: -0.6, incl: -0.16, rubor: 0.5 },
  escalofrio: { ...EB, ap: 1.15, ceja: 0.6, cejaIn: 1, sonr: -0.25, ab: 0.12, dientes: 1, temblor: 1, rubor: 0 },
  triste: { ...EB, ap: 0.8, ceja: 0.1, cejaIn: 1, sonr: -0.6, my: 0.4, rubor: 0.1 },
  enojado: { ...EB, ap: 0.85, ceja: -0.7, cejaIn: -1, sonr: -0.5, ab: 0.1, dientes: 0.5, rubor: 0.3 },
  pensativo: { ...EB, ap: 0.85, ceja: 0.3, cejaIn: 0.2, sonr: -0.05, torcida: 0.4, mx: 0.5, my: -0.6 },
};
const exprDe = e => (typeof e === 'string' ? M.EXPRH[e] || EB : { ...EB, ...(e || {}) });
// rasgos vivos sobre la cara (frente/34). Escala cab=200.
function rasgosF(ctx, q, e, t, giro, seed) {
  const bl = M.parpadeo(t, seed), ap = e.ap * (1 - bl), ojoS = q.ojo, nx = giro * 16, ink = '#2a1810';
  ctx.lineCap = ctx.lineJoin = 'round';
  if (e.rubor > 0) for (const s of [-1, 1]) M.mancha(ctx, s * 46 + nx * (s > 0 ? 0.6 : 1.3), 40, 26, `rgba(235,110,110,${0.32 * e.rubor})`);
  for (const s of [-1, 1]) {
    const lejos = giro > 0 && s < 0, ex = s * 31 + nx * (lejos ? 1.4 : 0.8), rx = 16 * ojoS * (lejos ? 0.82 : 1), ry = 11.5 * ojoS * (1 + Math.max(0, e.ap - 1) * 0.6);
    ctx.save(); ctx.translate(ex, 6);
    // ceja
    const cy = -27 - e.ceja * 10 - Math.max(0, e.ap - 1) * 10, inn = -e.cejaIn * 9;
    M.raya(ctx, [[-s * 6, cy + inn + 3], [s * rx * 0.5, cy - 4 + inn * 0.3], [s * rx * 1.3, cy + 3]].map(([x, y]) => [x * (lejos ? 0.85 : 1), y]), q.mujer ? 6 : 9, q.mujer ? q.peloOsc : M.mezclaColor(q.pelo.color, '#000000', 0.3));
    if (e.feliz > 0.5) { ctx.beginPath(); ctx.moveTo(-rx, 3); ctx.quadraticCurveTo(0, -ry * 1.3, rx, 3); ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke(); }
    else if (ap < 0.12 && e.apretar > 0.3) { ctx.beginPath(); ctx.moveTo(-s * rx, -6); ctx.lineTo(s * rx * 0.6, 1); ctx.lineTo(-s * rx, 7); ctx.strokeStyle = ink; ctx.lineWidth = 4.5; ctx.stroke(); }
    else if (ap < 0.12) { ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.quadraticCurveTo(0, ry * 0.9, rx, 0); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
      if (q.mujer) for (const f of [0.55, 0.85]) { const x = s * rx * f; ctx.beginPath(); ctx.moveTo(x, ry * 0.3 * (1 - f) + 3); ctx.lineTo(x + s * 5, ry * 0.3 + 6); ctx.lineWidth = 2.5; ctx.stroke(); } }
    else {
      const alm = () => { ctx.beginPath(); ctx.moveTo(-rx, 1); ctx.bezierCurveTo(-rx * 0.55, -ry * 1.25, rx * 0.55, -ry * 1.25, rx, -1 - s * 1); ctx.bezierCurveTo(rx * 0.5, ry * 1.05, -rx * 0.5, ry * 1.05, -rx, 1); ctx.closePath(); };
      ctx.save(); alm(); ctx.fillStyle = '#fbf7f2'; ctx.fill(); ctx.clip();
      const ix = e.mx * rx * 0.42 + giro * rx * 0.25, iy = e.my * ry * 0.35, ir = ry * 0.98;
      ctx.fillStyle = M.radial(ctx, ix, iy, ir, [[0, M.mezclaColor(q.ojos, '#ffffff', 0.25)], [0.6, q.ojos], [1, M.mezclaColor(q.ojos, '#000000', 0.5)]]); ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
      ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.48, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ix - ir * 0.35, iy - ir * 0.38, ir * 0.24, 0, TAU); ctx.fill();
      const sup = lerp(ry * 1.1, -ry * 1.25, clamp(ap)), inf = ry * (1.2 - 0.5 * e.apretar);
      ctx.fillStyle = q.piel; ctx.fillRect(-rx * 1.3, -ry * 2, rx * 2.6, sup + ry * 2); ctx.fillRect(-rx * 1.3, inf, rx * 2.6, ry * 2);
      ctx.fillStyle = M.alfa(q.pielOsc, 0.25); ctx.fillRect(-rx * 1.3, sup - 3, rx * 2.6, 3);
      ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = q.mujer ? 4.5 : 3.6;
      const ct = ap < 1 ? sup : -ry * 1.25; ctx.beginPath(); ctx.moveTo(-rx * 1.02, 1); ctx.bezierCurveTo(-rx * 0.55, ct, rx * 0.55, ct, rx * 1.02, -1 - s); ctx.stroke();
      if (q.mujer && ap > 0.5) { ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(s * rx * 0.98, -2 - s); ctx.lineTo(s * (rx + 7), -9); ctx.moveTo(s * rx * 0.75, -ry * 0.72); ctx.lineTo(s * (rx * 0.75 + 4), -ry * 0.72 - 7); ctx.stroke(); }
      ctx.strokeStyle = M.alfa(q.pielOsc, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-rx * 0.7, ry * 0.95); ctx.quadraticCurveTo(0, ry * 1.25, rx * 0.8, ry * 0.8); ctx.stroke();
    }
    ctx.restore();
  }
  if (e.nariz > 0.05) { ctx.strokeStyle = M.alfa(q.pielOsc, 0.7 * e.nariz); ctx.lineWidth = 2.2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(nx + s * 6, 4); ctx.quadraticCurveTo(nx + s * 13, 12, nx + s * 9, 20); ctx.stroke(); } }
  // boca
  ctx.save(); ctx.translate(nx * 0.9, 64);
  const w = 26 * (1 - 0.45 * e.o) * (1 + e.dientes * 0.25) * (q.nino ? 0.85 : 1), cyL = -e.sonr * 9 + e.torcida * 7, cyR = -e.sonr * 9 - e.torcida * 7, ab = e.ab;
  if (e.dientes > 0.3 && ab < 0.4) {
    const h = 10 + e.dientes * 6, bp = () => { ctx.beginPath(); ctx.moveTo(-w, cyL); ctx.quadraticCurveTo(0, -h * 0.7, w, cyR); ctx.quadraticCurveTo(0, h * 0.9, -w, cyL); ctx.closePath(); }; bp();
    ctx.fillStyle = '#fffaf2'; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(150,120,110,0.45)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-w, (cyL + cyR) / 2); ctx.lineTo(w, (cyL + cyR) / 2); for (let x = -w + 9; x < w - 4; x += 9) { ctx.moveTo(x, -h); ctx.lineTo(x, h); } ctx.stroke(); ctx.restore();
    bp(); ctx.strokeStyle = q.labio; ctx.lineWidth = 3.5; ctx.stroke();
  } else if (ab > 0.05) {
    const up = -2 - ab * 4 - e.o * ab * 8 + e.sonr * 2, lo = 6 + ab * 30 + e.o * ab * 6 - e.sonr * 2;
    const bp = () => { ctx.beginPath(); ctx.moveTo(-w, cyL); ctx.bezierCurveTo(-w * 0.5, up, w * 0.5, up, w, cyR); ctx.bezierCurveTo(w * (0.6 + e.o * 0.3), lo, -w * (0.6 + e.o * 0.3), lo, -w, cyL); ctx.closePath(); }; bp();
    ctx.fillStyle = '#5c1d1e'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#e07a80'; ctx.beginPath(); ctx.ellipse(0, lo + 2, w * 0.6, Math.max(4, lo * 0.35), 0, 0, TAU); ctx.fill();
    if (e.sonr > 0.3 && e.o < 0.5) { ctx.fillStyle = '#fffaf2'; ctx.fillRect(-w, up - 6, 2 * w, 10 + ab * 3); }
    ctx.restore(); bp(); ctx.strokeStyle = q.labio; ctx.lineWidth = 3.5; ctx.stroke();
  } else { ctx.beginPath(); ctx.moveTo(-w, cyL); ctx.quadraticCurveTo(0, 8 * e.sonr + 3, w, cyR); ctx.strokeStyle = M.mezclaColor(q.labio, '#3a1010', 0.3); ctx.lineWidth = 4; ctx.stroke();
    if (q.mujer && !q.nino) { ctx.beginPath(); ctx.moveTo(-w * 0.6, cyL * 0.5 + 4); ctx.quadraticCurveTo(0, 12 + 6 * e.sonr, w * 0.6, cyR * 0.5 + 4); ctx.strokeStyle = M.alfa(q.labio, 0.7); ctx.lineWidth = 5; ctx.stroke(); } }
  ctx.restore();
  if (q.gafas) { ctx.save(); ctx.strokeStyle = '#26201c'; ctx.lineWidth = 4.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 31 + nx - 24, -8, 48, 34, 12); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(nx - 7, 4); ctx.quadraticCurveTo(nx, 0, nx + 7, 4); ctx.stroke(); ctx.restore(); }
}
function rasgosP(ctx, q, e, t, seed) {
  const bl = M.parpadeo(t, seed), ap = e.ap * (1 - bl), ink = '#2a1810'; ctx.lineCap = ctx.lineJoin = 'round';
  if (e.rubor > 0) M.mancha(ctx, 40, 40, 24, `rgba(235,110,110,${0.3 * e.rubor})`);
  M.raya(ctx, [[34, -24 - e.ceja * 10], [52, -30 - e.ceja * 10 - e.cejaIn * 5], [68, -24 - e.ceja * 8 - e.cejaIn * 8]], q.mujer ? 6 : 8, q.peloOsc);
  ctx.save(); ctx.translate(52, 4); const ry = 11 * q.ojo;
  if (e.feliz > 0.5) { ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(0, -ry, 10, 0); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(); }
  else if (ap < 0.12) { ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(0, 6, 10, 2); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(2, -ry * 1.2, 11, -2); ctx.quadraticCurveTo(4, ry, -10, 0); ctx.fillStyle = '#fbf7f2'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = q.ojos; ctx.beginPath(); ctx.arc(5 + e.mx * 2, e.my * 3, ry * 0.85, 0, TAU); ctx.fill(); ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(6, e.my * 3, ry * 0.42, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(3, -4, 2.6, 0, TAU); ctx.fill();
    const sup = lerp(ry * 1.1, -ry * 1.2, clamp(ap)); ctx.fillStyle = q.piel; ctx.fillRect(-14, -ry * 2, 28, sup + ry * 2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(2, Math.min(sup, -ry * 1.2) * (ap < 1 ? 0 : 1) + (ap < 1 ? sup : 0), 12, -2); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
  // boca de perfil
  ctx.save(); ctx.translate(70, 64);
  if (e.ab > 0.15) { ctx.beginPath(); ctx.moveTo(1, -6 - e.ab * 3); ctx.quadraticCurveTo(-14, -2, -16, 2 - e.sonr * 6); ctx.quadraticCurveTo(-10, 6 + e.ab * 16, 0, 6 + e.ab * 14); ctx.closePath(); ctx.fillStyle = '#5c1d1e'; ctx.fill(); ctx.strokeStyle = q.labio; ctx.lineWidth = 3; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-8, 2 + e.sonr * 2, -16, -e.sonr * 7); ctx.strokeStyle = M.mezclaColor(q.labio, '#3a1010', 0.3); ctx.lineWidth = 3.5; ctx.stroke(); }
  ctx.restore();
}
// mano viva: origen en la muñeca, apunta hacia +y. tipo: abierta | relajada | puño | señala | sostiene. pulgar hacia +x (lado=1) o -x.
function manoH(ctx, q, tipo, lado, k) {
  ctx.save(); ctx.scale(k * lado, k); ctx.lineCap = ctx.lineJoin = 'round';
  const dedos = [];
  if (tipo === 'abierta') { [-11, -3.5, 4, 11].forEach((x, i) => dedos.push([[x, 38], [x * 1.6, 38 + [26, 31, 30, 24][i]], 9.5])); dedos.push([[14, 22], [32, 6], 10.5]); }
  else if (tipo === 'relajada') { [-9, -3, 3, 9].forEach((x, i) => dedos.push([[x, 40], [x * 1.05, 40 + [20, 25, 24, 19][i]], 9])); dedos.push([[13, 20], [17, 40], 10]); }
  else if (tipo === 'señala') { dedos.push([[-8, 40], [-8, 78], 9.5]); dedos.push([[12, 24], [6, 40], 10]); }
  else { dedos.push([[13, 22], [6, 40], 10]); }  // puño / sostiene
  const palma = () => { ctx.beginPath(); if (tipo === 'puño' || tipo === 'señala' || tipo === 'sostiene') ctx.ellipse(0, 30, 19, 20, 0, 0, TAU); else ctx.roundRect(-17, 2, 34, 44, 13); };
  const todo = () => { palma(); for (const [a, b] of dedos) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } };
  ctx.strokeStyle = q.pielOsc; palma(); ctx.lineWidth = 4; ctx.stroke(); for (const [a, b, w] of dedos) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = w + 3.5; ctx.stroke(); }
  const g = M.lineal(ctx, -20, 0, 20, 0, [[0, q.pielLuz], [0.5, q.piel], [1, M.mezclaColor(q.piel, q.pielOsc, 0.5)]]);
  ctx.fillStyle = g; ctx.strokeStyle = g; palma(); ctx.fill(); for (const [a, b, w] of dedos) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = w; ctx.stroke(); }
  ctx.strokeStyle = M.alfa(q.pielOsc, 0.6); ctx.lineWidth = 1.8;
  if (tipo === 'puño' || tipo === 'sostiene' || tipo === 'señala') for (const x of [-10, -3, 4]) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 2, 47); ctx.stroke(); }
  ctx.restore();
}
function zapatoH(ctx, q, vista, k, ang = 0) {
  ctx.save(); ctx.scale(k, k); ctx.rotate(ang); const z = q.zapatos, zo = M.mezclaColor(z, '#000000', 0.35);
  ctx.beginPath(); if (vista === 'perfil') { ctx.moveTo(-26, -24); ctx.lineTo(18, -24); ctx.quadraticCurveTo(64, -18, 76, 2); ctx.lineTo(76, 10); ctx.lineTo(-28, 10); ctx.closePath(); }
  else ctx.roundRect(-26, -22, 52, 34, [12, 12, 8, 8]);
  ctx.fillStyle = M.lineal(ctx, 0, -24, 0, 10, [[0, M.mezclaColor(z, '#ffffff', 0.25)], [1, zo]]); ctx.fill(); ctx.strokeStyle = M.alfa(zo, 0.8); ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = M.mezclaColor(z, '#ffffff', 0.6); vista === 'perfil' ? ctx.fillRect(-28, 4, 104, 7) : ctx.fillRect(-26, 5, 52, 7);
  ctx.restore();
}
// cinemática inversa de 2 huesos: devuelve codo/rodilla del lado de 'pista' ([x,y] dirección preferida)
const ik2 = (S, T, L1, L2, pista) => {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 1, Math.hypot(dx, dy))), th = Math.atan2(dy, dx);
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const E = [+1, -1].map(sg => [S[0] + Math.cos(th + sg * al) * L1, S[1] + Math.sin(th + sg * al) * L1]).sort((a, b) => ((b[0] - S[0]) * pista[0] + (b[1] - S[1]) * pista[1]) - ((a[0] - S[0]) * pista[0] + (a[1] - S[1]) * pista[1]))[0];
  const b = Math.atan2(T[1] - E[1], T[0] - E[0]); return [E, [E[0] + Math.cos(b) * L2, E[1] + Math.sin(b) * L2]];
};
M.ik2 = ik2;
const pegaEntre = (ctx, o, P, Q, sy = 1) => { ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(Math.atan2(Q[1] - P[1], Q[0] - P[0]) - PI / 2); if (sy !== 1) ctx.scale(1, sy); M.pega(ctx, o); ctx.restore(); };
// poses de brazos: objetivo de la mano relativo al hombro (x hacia afuera en frente / hacia delante en perfil), pista del codo, tipo de mano
const UNA = ['saludar', 'señalar', 'sostener', 'rascarse'];  // poses de un solo brazo ('der'); el otro queda en reposo
M.POSES_BRAZO = {
  reposo: { f: (q, A) => [[16, A * 0.97], [1, 0.2], 'relajada'], p: (q, A) => [[A * 0.06, A * 0.97], [-1, 0], 'relajada'] },
  saludar: { f: (q, A, t) => [[A * 0.42 + Math.sin(t * 9) * A * 0.12, -A * 0.58], [1, 0.5], 'abierta'], p: (q, A, t) => [[A * 0.3 + Math.sin(t * 9) * A * 0.1, -A * 0.62], [0.3, 1], 'abierta'] },
  señalar: { f: (q, A) => [[A * 0.97, -A * 0.06], [0, 1], 'señala'], p: (q, A) => [[A * 0.97, -A * 0.14], [0, 1], 'señala'] },
  cara: { f: (q, A) => [[-(q.hombro - q.cabW * 0.6 * q.cab / 200), -(22 + q.cuello + q.cab * 0.04)], [1, 0.2], 'abierta', [0.4, 1]], p: (q, A) => [[q.cab * 0.36, -(26 + q.cuello + q.cab * 0.06)], [0.2, 1], 'abierta'] },
  rascarse: { f: (q, A, t) => [[-(q.hombro - q.cabW * 0.28) + Math.sin(t * 16) * 6, -(22 + q.cuello + q.cab * 0.86) + Math.cos(t * 16) * 5], [1, -0.4], 'relajada'], p: (q, A, t) => [[-q.cab * 0.05 + Math.sin(t * 16) * 6, -(26 + q.cuello + q.cab * 0.9)], [1, -0.3], 'relajada'] },
  sostener: { f: (q, A) => [[-q.hombro * 0.45, A * 0.42], [0.6, 1], 'sostiene'], p: (q, A) => [[A * 0.45, A * 0.3], [-0.3, 1], 'sostiene'] },
  cruzados: { f: (q, A) => [[-q.hombro * 1.25, A * 0.4], [1, 0.6], 'relajada'], p: (q, A) => [[A * 0.2, A * 0.4], [0, 1], 'relajada'] },
  abrazarse: { f: (q, A) => [[-q.hombro * 1.5, A * 0.12], [1, 1], 'abierta', [0.6, 0.9]], p: (q, A) => [[A * 0.16, A * 0.16], [0, 1], 'abierta'] },
  estirar: { f: (q, A) => [[A * 0.28, -A * 0.95], [1, 0], 'abierta'], p: (q, A) => [[A * 0.12, -A * 0.98], [-1, 0], 'abierta'] },
  jarras: { f: (q, A) => [[-q.hombro * 0.25, A * 0.58], [1, -0.2], 'puño'], p: (q, A) => [[-10, A * 0.58], [-1, 0], 'puño'] },
};
// geometría del cuerpo (también para encuadres y puntos)
function geo(q, pose) {
  const vista = pose.vista || 'frente', sent = pose.sentado ? 1 : 0, paso = pose.paso ?? 0, fase = pose.fase ?? 0;
  const u = (((fase / TAU) % 1) + 1) % 1;
  const hipH = sent ? (vista === 'frente' ? q.pierna + q.pie + q.muslo * 0.18 : q.pierna + q.pie * 1.4) : (q.pie + q.pierna + q.muslo) * 0.985 - paso * 10 - paso * 7 * (Math.cos(4 * PI * u) + 1) / 2;
  const hipY = -hipH, N = hipY - q.torsoH, cabY = N - q.cuello - q.cab / 2;
  return { vista, u, hipY, N, cabY };
}
// pose: {x, y (suelo), s, dir (1 mira a la derecha en perfil), vista: 'frente'|'perfil'|'34', expr (nombre u objeto), brazos: nombre | {der, izq} (nombre o {mano:[x,y], codo:[x,y], tipo}),
//        fase, paso (0..1 caminar), sentado, acostado, cabezaRot, inclina (torso), objeto(ctx, q) dibujado en la mano 'der', mira:[mx,my]}
M.humano = (ctx, q, pose, t) => {
  const s = pose.s ?? 1, dir = pose.dir ?? 1, G = geo(q, pose), vista = G.vista, prof = vista !== 'frente', e = exprDe(pose.expr), seed = M.hash(q.id) % 41;
  if (pose.mira) { e.mx = pose.mira[0]; e.my = pose.mira[1]; }
  const tiembla = e.temblor * (Math.sin(t * 61) * 2.6 + Math.sin(t * 37) * 1.6), resp = Math.sin(t * 1.9 + seed) * 2.2;
  const A = q.brazo + q.antebrazo, kM = q.mano / 68, kZ = q.mano / 60, paso = pose.paso ?? 0, fase = pose.fase ?? 0;
  const pts = {};
  ctx.save(); ctx.translate(pose.x + tiembla * s, pose.y); ctx.scale(s * dir, s);
  if (pose.acostado) { ctx.rotate(-PI / 2); ctx.translate(0, -G.hipY); }  // cadera en (x,y), cabeza hacia la izquierda (dir=-1: derecha)
  // sombra
  if (!pose.acostado && !pose.sinSombra) { ctx.fillStyle = M.radial(ctx, 0, 0, 200, [[0, 'rgba(20,10,5,0.30)'], [1, 'rgba(20,10,5,0)']]); ctx.save(); ctx.scale(1, 0.14); ctx.beginPath(); ctx.arc(0, 0, 200, 0, TAU); ctx.fill(); ctx.restore(); }
  const [mUp, mLo] = piernaSegs(q), [bUp, bLo] = brazoSegs(q);
  const hipY = G.hipY, N = G.N + resp * 0.3 - (e.temblor > 0 ? 6 : 0);
  // ── piernas ──
  const pierna = (lado, lejos) => {
    let H = prof ? [lejos ? -6 : 6, hipY] : [lado * q.cadera * 0.52, hipY], F, pista = prof ? [1, 0] : [lado * 0.15, -1], ang = 0;
    if (pose.sentado && prof) { F = [q.muslo + (lejos ? -10 : 10), -q.pie]; pista = [0.6, -1]; if (vista === '34') { H = [H[0] + (lejos ? -1 : 1) * q.cadera * 0.35, H[1]]; F[0] += (lejos ? -1 : 1) * q.cadera * 0.35; } }
    else if (pose.sentado) { const K = [lado * q.cadera * 0.6, hipY + q.muslo * 0.22]; pegaEntre(ctx, mLo, K, [K[0], K[1] + q.pierna]);
      ctx.save(); ctx.translate(K[0], K[1] + q.pierna + 4); zapatoH(ctx, q, 'frente', kZ); ctx.restore();
      pegaEntre(ctx, mUp, H, K, 0.3); const r = 31 * q.gros, vest = q.ropa.tipo === 'vestido', col = vest ? q.piel : q.pant.color, co = vest ? q.pielOsc : q.pantOsc;
      ctx.beginPath(); ctx.ellipse(K[0], K[1] - 4, r * 1.05, r * 0.9, 0, 0, TAU); ctx.fillStyle = M.radial(ctx, K[0] - r * 0.3, K[1] - r * 0.4, r * 1.4, [[0, M.mezclaColor(col, '#ffffff', 0.25)], [0.6, col], [1, co]]); ctx.fill();
      pts[lado < 0 ? 'pieIzq' : 'pieDer'] = [K[0], K[1] + q.pierna]; return; }
    else if (paso > 0 && prof) {
      const u = (((fase / TAU + (lejos ? 0.5 : 0)) % 1) + 1) % 1, S = 0.27 * (q.muslo + q.pierna) * paso * (vista === '34' ? 0.8 : 1);
      if (u < 0.5) { F = [lerp(S, -S, u / 0.5), -q.pie]; ang = u > 0.38 ? -((u - 0.38) / 0.12) * 0.45 * paso : 0; }
      else { const k = (u - 0.5) / 0.5; F = [lerp(-S, S, M.suave2(k)), -q.pie - Math.sin(PI * k) * q.pierna * 0.22 * paso]; ang = lerp(-0.45, 0.12, k) * paso * Math.sin(PI * Math.min(1, k * 1.3)) ; }
      if (vista === '34') { H = [H[0] + (lejos ? -q.cadera * 0.35 : q.cadera * 0.35), H[1]]; F = [F[0] + (lejos ? -q.cadera * 0.35 : q.cadera * 0.35), F[1]]; }
    } else if (prof) { if (vista === '34') H = [H[0] + (lejos ? -q.cadera * 0.35 : q.cadera * 0.35), H[1]]; F = [H[0] + (lejos ? -8 : 8), -q.pie]; }
    else F = [lado * q.cadera * 0.58, -q.pie];
    const [K, T] = ik2(H, F, q.muslo, q.pierna, pista);
    pegaEntre(ctx, mLo, K, T); pegaEntre(ctx, mUp, H, K);
    ctx.save(); ctx.translate(T[0], T[1] + 4); if (prof) zapatoH(ctx, q, 'perfil', kZ * 0.95, ang); else zapatoH(ctx, q, 'frente', kZ); ctx.restore();
    pts[lejos ? 'pieIzq' : 'pieDer'] = T;
  };
  // ── brazos ──
  const nombreDe = cual => (pose.brazos && typeof pose.brazos === 'object' ? pose.brazos[cual] : cual === 'der' ? pose.brazos : (UNA.includes(pose.brazos) ? 'reposo' : pose.brazos));
  const despues = cual => { const n = nombreDe(cual); return n && typeof n === 'object' ? n.mano && n.mano[1] < -(q.cuello + 30) : ['cara', 'rascarse', 'saludar', 'estirar'].includes(n); };
  const brazo = (lado, cual) => {
    const nombre = nombreDe(cual);
    const Sx = vista === '34' ? (cual === 'der' ? q.hombro * 0.86 + 2 : -q.hombro * 0.86 + 14) : prof ? (cual === 'der' ? -4 : -12) : lado * q.hombro, Sh = [Sx, N + (prof ? 30 : 26) + (e.temblor > 0 ? -8 : 0)];
    let obj, pista, tipo, fs = [1, 1];
    if (nombre && typeof nombre === 'object') { obj = nombre.mano; pista = nombre.codo || (prof ? [-1, 0.3] : [1, 0.4]); tipo = nombre.tipo || 'relajada'; fs = nombre.escorzo || fs; }
    else if (paso > 0 && prof && (!nombre || nombre === 'reposo')) { const u = (((fase / TAU + (cual === 'der' ? 0.5 : 0)) % 1) + 1) % 1, sw = Math.cos(TAU * u) * 0.5 * paso;
      obj = [Math.sin(sw) * q.brazo + Math.sin(sw + 0.3 + 0.35 * paso) * q.antebrazo, Math.cos(sw) * q.brazo + Math.cos(sw + 0.3 + 0.35 * paso) * q.antebrazo]; pista = [-1, 0]; tipo = 'relajada'; }
    else { const P = (M.POSES_BRAZO[nombre] || M.POSES_BRAZO.reposo)[prof ? 'p' : 'f'](q, A, t); obj = P[0]; pista = P[1]; tipo = P[2]; fs = P[3] || fs; }
    const T0 = prof ? [Sh[0] + obj[0], Sh[1] + obj[1]] : [Sh[0] + lado * obj[0], Sh[1] + obj[1]], pst = prof ? pista : [lado * pista[0], pista[1]];
    const [E, T] = ik2(Sh, T0, q.brazo * fs[0], q.antebrazo * fs[1], pst);
    pegaEntre(ctx, bUp, Sh, E, fs[0]); pegaEntre(ctx, bLo, E, T, fs[1]);
    ctx.save(); ctx.translate(T[0], T[1]); ctx.rotate(Math.atan2(T[1] - E[1], T[0] - E[0]) - PI / 2);
    if (cual === 'der' && pose.objeto && tipo === 'sostiene') { ctx.save(); ctx.translate(0, q.mano * 0.45); ctx.rotate(-(Math.atan2(T[1] - E[1], T[0] - E[0]) - PI / 2)); ctx.scale(dir, 1); pose.objeto(ctx, q); ctx.restore(); }
    manoH(ctx, q, tipo, prof ? 1 : -lado, kM); ctx.restore();
    pts[cual === 'der' ? 'manoDer' : 'manoIzq'] = [T[0], T[1]];
  };
  const rot = (pose.cabezaRot ?? 0) + e.incl, cy = G.cabY + resp * 0.3 - (e.temblor > 0 ? 6 : 0);
  const cuello = () => {
    ctx.save(); ctx.beginPath(); const nw = q.cabW * (q.nino ? 0.24 : q.mujer ? 0.25 : 0.3) * (vista === 'perfil' ? 0.85 : 1), nx0 = vista === 'perfil' ? -10 : 0;
    ctx.roundRect(nx0 - nw, cy + q.cab * 0.3, nw * 2, N - (cy + q.cab * 0.3) + 12, nw * 0.6); ctx.fillStyle = M.lineal(ctx, 0, cy + q.cab * 0.3, 0, N + 10, [[0, q.pielOsc], [0.55, q.piel], [1, q.piel]]); ctx.fill(); ctx.restore(); };
  const cabeza = () => { const k = q.cab / 200;
    ctx.save(); ctx.translate(0, cy + q.cab * 0.4); ctx.rotate(rot); ctx.translate(0, -q.cab * 0.4); ctx.scale(k, k);
    const v = vista === 'perfil' ? 'perfil' : vista;
    const pA = peloH(q, v, 'atras'); if (pA && (v === 'perfil' || q.pelo.tipo !== 'largo')) M.pega(ctx, pA);
    M.pega(ctx, caraH(q, v));
    if (v === 'perfil') rasgosP(ctx, q, e, t, seed); else rasgosF(ctx, q, e, t, v === '34' ? 0.55 : 0, seed);
    const pD = peloH(q, v, 'delante'); if (pD) M.pega(ctx, pD);
    ctx.restore();
    pts.cabeza = [0, cy];
  };
  const torso = () => { ctx.save(); ctx.translate(0, N); if (pose.inclina) ctx.rotate(pose.inclina); M.pega(ctx, torsoH(q, vista)); ctx.restore(); };
  const largoAtras = () => { if (vista !== 'perfil' && q.pelo.tipo === 'largo') { ctx.save(); const k = q.cab / 200; ctx.translate(0, cy + q.cab * 0.4); ctx.rotate(rot); ctx.translate(0, -q.cab * 0.4); ctx.scale(k, k); M.pega(ctx, peloH(q, vista, 'atras')); ctx.restore(); } };
  pts.cadera = [0, hipY];
  if (prof) {
    largoAtras(); if (!pose.sentado) brazo(-1, 'izq'); pierna(-1, true);
    cuello(); torso(); pierna(1, false); if (pose.sentado) brazo(-1, 'izq');
    if (despues('der')) { cabeza(); brazo(1, 'der'); } else { brazo(1, 'der'); cabeza(); }
  } else {
    largoAtras(); pierna(-1); pierna(1); cuello(); torso();
    const dI = despues('izq'), dD = despues('der');
    if (!dI) brazo(-1, 'izq'); if (!dD) brazo(1, 'der');
    cabeza(); if (dI) brazo(-1, 'izq'); if (dD) brazo(1, 'der');
  }
  ctx.restore();
  // puntos a coordenadas de mundo
  const W2 = p => (pose.acostado ? [pose.x, pose.y] : [pose.x + tiembla * s + p[0] * s * dir, pose.y + p[1] * s]);
  const out = {}; for (const k in pts) out[k] = W2(pts[k]); return out;
};
// Encuadre de cámara para una persona: plano 'entero' | 'medio' | 'cara' (devuelve {x,y,z} para M.camara / M.plano)
M.encuadre = (q, pose, plano = 'entero', { dx = 0, dy = 0 } = {}) => {
  const s = pose.s ?? 1, G = geo(q, pose), cab = pose.y + G.cabY * s;
  if (plano === 'cara') return { x: pose.x + dx, y: cab + q.cab * 0.12 * s + dy, z: 760 / (q.cab * s * 1.3) };
  if (plano === 'medio') return { x: pose.x + dx, y: cab + (q.cab * 0.5 + q.cuello + q.torsoH * 0.38) * s + dy, z: 1250 / ((q.torsoH + q.cab + q.cuello) * s) };
  const alto = -G.cabY + q.cab * 0.6; return { x: pose.x + dx, y: pose.y - alto * s * 0.5 + dy, z: 1250 / (alto * s) };
};
M.avatarHumano = (q, expr = 'sonrisa') => (ctx, x, y, r) => { ctx.save(); ctx.translate(x, y + r * 0.15); const k = r / (q.cab * 0.72); ctx.scale(k, k); ctx.translate(0, -geo(q, {}).cabY); M.humano(ctx, q, { x: 0, y: 0, expr, sinSombra: true }, 0); ctx.restore(); };
// ═════════════════════════ ESCENARIOS PARA PERSONAS (fondos cacheados y desenfocados, 1600×2300 px) ═════════════════════════
// M.ESC.dormitorio() / .bano() / .calle() / .concierto() → objeto de fondo para M.pintaFondo(ctx, f, cam). Suelo en y≈1650.
// Personaje de pie: y del suelo ≈ 1650-1800 con cámara centrada en (800, ~1200).
const rr = (c, x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
M.ESC = {
  dormitorio: (o = {}) => M.fondo('esc_dorm' + (o.clave || ''), 1600, 2300, (c, R) => {
    c.fillStyle = M.lineal(c, 0, 0, 0, 1650, [[0, '#1b2440'], [1, '#2a3558']]); c.fillRect(0, 0, 1600, 1650);
    c.strokeStyle = 'rgba(255,255,255,0.04)'; c.lineWidth = 4; for (let x = 0; x < 1600; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1650); c.stroke(); }
    rr(c, 980, 260, 460, 620, 14, '#3a4466'); c.fillStyle = M.lineal(c, 0, 290, 0, 850, [[0, '#0e1530'], [1, '#2a3a6a']]); c.fillRect(1010, 290, 400, 560);
    c.fillStyle = '#f4efd8'; c.beginPath(); c.arc(1300, 400, 46, 0, TAU); c.fill(); c.fillStyle = '#16204a'; c.beginPath(); c.arc(1322, 388, 42, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,240,0.8)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(1020 + R() * 380, 300 + R() * 520, 1.5 + R() * 2, 0, TAU); c.fill(); }
    c.fillStyle = '#3a4466'; c.fillRect(1205, 290, 10, 560); c.fillRect(1010, 560, 400, 10);
    c.fillStyle = '#4a3a5e'; c.fillRect(940, 230, 60, 720); c.fillRect(1420, 230, 60, 720);
    c.fillStyle = M.lineal(c, 0, 1650, 0, 2300, [[0, '#3a2a30'], [1, '#21171c']]); c.fillRect(0, 1650, 1600, 650);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4; for (let y = 1700; y < 2300; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); }
    // mesita y lámpara encendida
    rr(c, 120, 1380, 300, 280, 12, '#5a4048'); rr(c, 140, 1420, 260, 10, 4, '#7a5a60');
    c.fillStyle = M.radial(c, 270, 1180, 560, [[0, 'rgba(255,200,120,0.55)'], [0.4, 'rgba(255,170,90,0.18)'], [1, 'rgba(255,170,90,0)']]); c.fillRect(0, 600, 900, 1200);
    c.fillStyle = '#d9b46a'; c.fillRect(262, 1250, 16, 130); c.beginPath(); c.moveTo(190, 1260); c.lineTo(350, 1260); c.lineTo(310, 1130); c.lineTo(230, 1130); c.closePath(); c.fillStyle = '#ffe2a8'; c.fill();
    c.fillStyle = 'rgba(40,40,80,0.4)'; c.fillRect(600, 300, 220, 280); rr(c, 615, 315, 190, 250, 4, '#5a6a9a');
  }, { blur: 6, niebla: 'rgba(120,140,220,0.08)' }),
  bano: (o = {}) => M.fondo('esc_bano' + (o.clave || ''), 1600, 2300, (c, R) => {
    c.fillStyle = '#cfe3e6'; c.fillRect(0, 0, 1600, 1650);
    c.strokeStyle = 'rgba(90,130,140,0.35)'; c.lineWidth = 4; for (let x = 0; x < 1600; x += 110) { c.beginPath(); c.moveTo(x, 700); c.lineTo(x, 1650); c.stroke(); } for (let y = 700; y < 1650; y += 110) { c.beginPath(); c.moveTo(0, y); c.lineTo(1600, y); c.stroke(); }
    c.fillStyle = '#e9f1f0'; c.fillRect(0, 0, 1600, 700); rr(c, 0, 690, 1600, 18, 4, '#9fc3c6');
    // ducha con cortina
    rr(c, 900, 120, 14, 1200, 6, '#b8c4c8'); c.fillStyle = '#c8d4d8'; c.beginPath(); c.arc(1120, 300, 70, PI, TAU); c.fill(); rr(c, 1110, 160, 20, 140, 6, '#b8c4c8');
    c.fillStyle = M.lineal(c, 0, 0, 1600, 0, [[0.55, '#f2b5b0'], [0.7, '#f7cfcb'], [0.85, '#eaa6a1']]); c.beginPath(); c.moveTo(1240, 200); for (let x = 1240; x <= 1600; x += 40) c.quadraticCurveTo(x + 20, 230, x + 40, 200); c.lineTo(1600, 1300); c.lineTo(1260, 1300); c.closePath(); c.fill();
    // tina
    rr(c, 560, 1260, 1000, 380, 80, '#ffffff'); c.fillStyle = M.lineal(c, 0, 1260, 0, 1640, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(60,100,110,0.25)']]); c.fillRect(560, 1300, 1000, 340);
    rr(c, 600, 1240, 920, 50, 25, '#e7eef0'); c.fillStyle = '#9ed4e4'; c.fillRect(620, 1250, 880, 20);
    // vapor
    for (let i = 0; i < 9; i++) M.mancha(c, 650 + R() * 800, 900 + R() * 400, 120 + R() * 80, 'rgba(255,255,255,0.35)');
    // espejo y lavabo
    rr(c, 120, 360, 300, 420, 150, '#a8c8cc'); rr(c, 140, 380, 260, 380, 130, '#dfeef0'); rr(c, 100, 1180, 340, 60, 20, '#ffffff'); rr(c, 200, 1240, 140, 400, 20, '#eef3f3');
    c.fillStyle = M.lineal(c, 0, 1650, 0, 2300, [[0, '#a7c4c6'], [1, '#86a6a8']]); c.fillRect(0, 1650, 1600, 650);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 4; for (let x = -800; x < 1600; x += 130) { c.beginPath(); c.moveTo(x, 2300); c.lineTo(x + 650, 1650); c.stroke(); c.beginPath(); c.moveTo(x + 800, 2300); c.lineTo(x + 150, 1650); c.stroke(); }
  }, { blur: 6, niebla: 'rgba(255,255,255,0.14)' }),
  calle: (o = {}) => M.fondo('esc_calle' + (o.clave || ''), 1600, 2300, (c, R) => {
    c.fillStyle = M.lineal(c, 0, 0, 0, 1300, [[0, '#7fc0ea'], [1, '#d8eef5']]); c.fillRect(0, 0, 1600, 1300);
    c.fillStyle = M.radial(c, 1250, 260, 420, [[0, 'rgba(255,250,210,1)'], [0.15, 'rgba(255,240,180,0.9)'], [1, 'rgba(255,240,180,0)']]); c.fillRect(800, 0, 800, 800);
    for (let i = 0; i < 4; i++) { const x = R() * 1500; M.mancha(c, x, 200 + R() * 300, 120, 'rgba(255,255,255,0.8)'); M.mancha(c, x + 90, 220 + R() * 300, 100, 'rgba(255,255,255,0.7)'); }
    const cols = ['#e9b08a', '#d98f6e', '#f2d29a', '#b9c7a5', '#e8c0b0', '#c9a48a'];
    for (let x = -40; x < 1600; x += 270) { const h = 600 + R() * 300, col = cols[(x / 270 + 1) % cols.length | 0]; c.fillStyle = col; c.fillRect(x, 1500 - h, 260, h);
      c.fillStyle = 'rgba(255,255,255,0.5)'; for (let y = 1500 - h + 60; y < 1350; y += 130) for (let k = 0; k < 3; k++) rr(c, x + 30 + k * 75, y, 50, 80, 6, 'rgba(110,150,170,0.7)');
      rr(c, x + 90, 1330, 80, 170, 8, M.mezclaColor(col, '#000000', 0.35)); c.fillStyle = M.mezclaColor(col, '#000000', 0.15); c.fillRect(x, 1500 - h, 260, 18); }
    for (let x = 120; x < 1600; x += 520) { c.fillStyle = '#6a4a30'; c.fillRect(x - 12, 1250, 24, 300); c.fillStyle = '#5aa05a'; c.beginPath(); c.arc(x, 1180, 130, 0, TAU); c.arc(x - 90, 1250, 90, 0, TAU); c.arc(x + 90, 1250, 90, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,200,0.25)'; c.beginPath(); c.arc(x + 30, 1130, 80, 0, TAU); c.fill(); }
    c.fillStyle = '#d9d2c4'; c.fillRect(0, 1500, 1600, 330); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 4; for (let x = 0; x < 1600; x += 160) { c.beginPath(); c.moveTo(x, 1500); c.lineTo(x - 60, 1830); c.stroke(); }
    c.fillStyle = '#a9a39a'; c.fillRect(0, 1830, 1600, 30); c.fillStyle = '#5a5e66'; c.fillRect(0, 1860, 1600, 440);
    c.fillStyle = '#f2f2e8'; for (let x = 40; x < 1600; x += 260) c.fillRect(x, 2060, 140, 18);
  }, { blur: 5, niebla: 'rgba(255,250,230,0.14)' }),
  concierto: (o = {}) => M.fondo('esc_concierto' + (o.clave || ''), 1600, 2300, (c, R) => {
    c.fillStyle = M.lineal(c, 0, 0, 0, 2300, [[0, '#0b0820'], [0.6, '#1d1240'], [1, '#0a0614']]); c.fillRect(0, 0, 1600, 2300);
    c.globalCompositeOperation = 'lighter';
    const luces = ['#ff4fa0', '#4fb4ff', '#ffd04f', '#a46bff', '#4fffc0'];
    for (let i = 0; i < 7; i++) { const x = 100 + i * 230, col = luces[i % luces.length], a = (R() - 0.5) * 0.7;
      c.save(); c.translate(x, 80); c.rotate(a); c.fillStyle = M.lineal(c, 0, 0, 0, 1500, [[0, M.alfa(col, 0.55)], [1, M.alfa(col, 0)]]); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(220, 1500); c.lineTo(-220, 1500); c.closePath(); c.fill(); c.restore();
      M.mancha(c, x, 80, 60, M.alfa(col, 0.9)); }
    for (let i = 0; i < 60; i++) M.mancha(c, R() * 1600, 300 + R() * 900, 6 + R() * 14, M.alfa(luces[i % 5], 0.7));
    c.globalCompositeOperation = 'source-over';
    rr(c, 0, 1250, 1600, 60, 0, '#2a1d4a'); c.fillStyle = '#140c26'; c.fillRect(0, 1310, 1600, 990);
    c.fillStyle = '#07040f'; for (let x = -40; x < 1640; x += 70) { const h = 80 + R() * 60, y = 1560 + R() * 60; c.beginPath(); c.arc(x, y - h, 34, 0, TAU); c.fill(); c.beginPath(); c.roundRect(x - 50, y - h + 20, 100, 400, 40); c.fill();
      if (R() < 0.3) { c.beginPath(); c.roundRect(x + 20, y - h - 160, 22, 170, 10); c.fill(); } }
  }, { blur: 7, niebla: 'rgba(160,100,255,0.10)' }),
};
// Cama vista de lado (primer plano nítido). (x,y) = centro de la cara superior del colchón. persona() se dibuja entre colchón y manta.
// o: {ancho=900, col (madera), sabana, manta (color), cubre (0..1 fracción desde los pies), almohada}
M.cama = (ctx, x, y, o = {}, persona) => {
  const w = o.ancho ?? 900, mad = o.col || '#7a5238', man = o.manta || '#5b78c4', sab = o.sabana || '#f3f0ea';
  ctx.save(); ctx.translate(x, y);
  rr(ctx, -w / 2 - 40, -260, 60, 520, 20, M.mezclaColor(mad, '#000000', 0.15)); rr(ctx, w / 2 - 20, -60, 60, 320, 20, mad);
  rr(ctx, -w / 2, -10, w, 120, 30, sab); ctx.fillStyle = M.lineal(ctx, 0, -10, 0, 110, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,40,0.18)']]); ctx.fillRect(-w / 2, -10, w, 120);
  rr(ctx, -w / 2 - 10, 100, w + 20, 90, 16, mad); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-w / 2 - 10, 160, w + 20, 30);
  ctx.save(); ctx.translate(-w / 2 + 130, -40); ctx.beginPath(); ctx.ellipse(0, 0, 120, 52, -0.05, 0, TAU); ctx.fillStyle = M.radial(ctx, -30, -20, 150, [[0, '#ffffff'], [1, '#dcd8d2']]); ctx.fill(); ctx.restore();
  ctx.restore();
  if (persona) persona();
  ctx.save(); ctx.translate(x, y); const k = o.cubre ?? 0.72, x0 = w / 2 - w * k;
  M.pelaje(ctx, [[x0, -150], [x0 + 80, -176], [w * 0.15, -170], [w / 2 - 50, -150], [w / 2 + 20, -40], [w / 2 + 16, 130], [x0 - 10, 140], [x0 - 30, 0]], { seed: 5, pelo: 0, textura: 3, grosor: 1, dir: 0, claro: '#ffffff', oscuro: '#000000', sombra: 0.2,
    fill: c => M.lineal(c, 0, -100, 0, 140, [[0, M.mezclaColor(man, '#ffffff', 0.25)], [0.5, man], [1, M.mezclaColor(man, '#000000', 0.3)]]),
    extras: c => { c.strokeStyle = M.alfa(M.mezclaColor(man, '#000000', 0.5), 0.3); c.lineWidth = 4; for (const f of [0.3, 0.55, 0.8]) { const xx = lerp(x0, w / 2, f); c.beginPath(); c.moveTo(xx, -160); c.quadraticCurveTo(xx + 30, -10, xx - 10, 130); c.stroke(); }
      c.fillStyle = M.alfa(sab, 0.95); c.beginPath(); c.roundRect(x0 - 30, -170, 70, 310, 30); c.fill(); } });
  ctx.restore();
};
// ── dibujos anatómicos para M.rayosX (coords locales: centro 0,0, radio r; k = aparición 0..1; t = tiempo) ──
M.ANAT = {
  cerebro: (c, r, t, k = 1) => { const s = r / 200; c.save(); c.scale(s, s);
    M.neon(c, [[-150, 20], [-160, -50], [-110, -120], [-20, -150], [70, -140], [140, -90], [160, -10], [130, 60], [60, 80], [0, 70], [-80, 90], [-140, 70]], '#ff9ad5', 7, true);
    for (const p of [[[-110, -60], [-60, -90], [-20, -50], [30, -100]], [[-120, 20], [-60, -10], [0, 20], [60, -30], [120, -20]], [[-60, 60], [0, 40], [60, 50]], [[60, -120], [80, -60], [130, -60]]]) M.neon(c, p, '#ffb6e3', 4);
    M.neon(c, [[40, 80], [60, 130], [50, 180]], '#ff9ad5', 9); for (let i = 0; i < 6; i++) { const a = t * 2 + i; c.fillStyle = M.alfa('#fff0fb', 0.6 + 0.4 * Math.sin(a * 3)); c.beginPath(); c.arc(Math.sin(a * 1.3) * 110, Math.cos(a * 0.9) * 70 - 30, 6, 0, TAU); c.fill(); } c.restore(); },
  // piel en corte: superficie con vello, poro, músculo erector; erizado 0..1 levanta el vello (piel de gallina)
  piel: (c, r, t, { erizado = 0 } = {}) => { const s = r / 200; c.save(); c.scale(s, s);
    const sup = x => -40 + Math.sin(x * 0.03) * 6 - erizado * 26 * Math.exp(-((x - 10) ** 2) / 1200);
    c.fillStyle = 'rgba(255,170,150,0.18)'; c.beginPath(); c.moveTo(-210, sup(-210)); for (let x = -210; x <= 210; x += 10) c.lineTo(x, sup(x)); c.lineTo(210, 220); c.lineTo(-210, 220); c.fill();
    M.neon(c, Array.from({ length: 43 }, (_, i) => [-210 + i * 10, sup(-210 + i * 10)]), '#ffb08a', 5);
    M.neon(c, [[-210, 60], [-100, 70], [0, 55], [100, 70], [210, 60]], '#ff8a8a', 3, false, 0.6);
    M.neon(c, [[-6, 20], [-14, sup(10) + 6]], '#ffd8a0', 5); M.neon(c, [[14, 20], [6, sup(10) + 6]], '#ffd8a0', 5);
    c.save(); c.translate(10, sup(10)); c.rotate(lerp(0.75, 0, erizado)); M.neon(c, [[0, 30], [0, -10], [4, -60], [10, -110]], '#ffe9c0', 4); c.restore();
    c.save(); c.translate(-2, 50); c.fillStyle = 'rgba(255,220,170,0.25)'; c.beginPath(); c.ellipse(0, 0, 24, 40, 0, 0, TAU); c.fill(); M.neon(c, [[-20, 0], [0, -38], [20, 0], [0, 38]], '#ffe0b0', 3, true); c.restore();
    const L = lerp(1, 0.75, erizado); M.neon(c, [[20, 70], [70 * L, 40 + 20 * (1 - L)], [110 * L, sup(110) + 20]], '#ff6f8a', 7 + erizado * 4);
    c.fillStyle = 'rgba(160,200,255,0.8)'; c.font = '700 26px Poppins'; c.restore(); },
  nervio: (c, r, t, k = 1) => { const s = r / 200; c.save(); c.scale(s, s);
    const P = [[-200, 60], [-100, 20], [0, 40], [100, 0], [200, -40]]; M.neon(c, P, '#ffe56a', 12, false, 0.7); M.neon(c, P.map(([x, y]) => [x, y - 18]), '#ffd040', 4); M.neon(c, P.map(([x, y]) => [x, y + 18]), '#ffd040', 4);
    const C = M.curva(P, false, 12), i = Math.floor(((t * 0.8) % 1) * (C.length - 1)), p = C[i]; c.save(); c.globalCompositeOperation = 'lighter'; M.mancha(c, p[0], p[1], 40, 'rgba(255,255,220,0.9)'); c.restore(); c.restore(); },
  ojo: (c, r, t, k = 1) => { const s = r / 200; c.save(); c.scale(s, s);
    M.neon(c, [[-150, 0], [-60, -80], [60, -80], [150, 0], [60, 80], [-60, 80]], '#9fe0ff', 6, true);
    c.fillStyle = 'rgba(80,170,255,0.25)'; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); M.neon(c, Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * TAU) * 62, Math.sin(i / 20 * TAU) * 62]), '#8fd0ff', 5, true);
    c.fillStyle = '#050a1a'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, -16, 9, 0, TAU); c.fill(); c.restore(); },
  nariz: (c, r, t, k = 1) => { const s = r / 200; c.save(); c.scale(s, s);
    M.neon(c, [[-40, -170], [-30, -80], [-10, 20], [40, 80], [60, 110], [20, 130], [-20, 120]], '#ffc0a0', 7);
    M.neon(c, [[-30, -60], [10, -20], [30, 40], [10, 90]], '#ff9a9a', 4, false, 0.7); M.neon(c, [[-120, 20], [-60, 0], [0, 40]], '#ff9a9a', 4, false, 0.7);
    for (let i = 0; i < 5; i++) { const s2 = ((t * 0.5 + i / 5) % 1); c.fillStyle = M.alfa('#d9b0ff', Math.sin(PI * s2)); c.beginPath(); c.arc(lerp(140, 20, s2), lerp(160, 110, s2) + Math.sin(i + t * 4) * 8, 7, 0, TAU); c.fill(); } c.restore(); },
  mano: (c, r, t, k = 1) => { const s = r / 200; c.save(); c.scale(s, s); c.translate(0, 40);
    M.neon(c, [[-60, 150], [-70, 20], [-90, -30], [-110, -60]], '#bfe0ff', 6); M.neon(c, [[60, 150], [70, 30]], '#bfe0ff', 6);
    [[-50, -90, -0.25], [-15, -130, -0.08], [20, -125, 0.08], [55, -95, 0.25]].forEach(([x, y, a]) => { M.neon(c, [[x * 0.8, 10], [x, y * 0.5], [x + a * 60, y]], '#d8ecff', 6); c.fillStyle = '#e8f4ff'; [[x, y * 0.5], [x * 0.9, y * 0.2]].forEach(([px, py]) => { c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); }); });
    M.neon(c, [[-70, 20], [-15, 10], [70, 30]], '#bfe0ff', 5); c.restore(); },
};
})();
