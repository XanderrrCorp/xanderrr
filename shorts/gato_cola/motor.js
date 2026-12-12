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
M.BORDE = { largo: 0.55, paso: 1.5, contraste: 0.55, reparto: [0.86, 0.94] };  // antes: {1, 1, 1, [0.72, 0.88]}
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
      const f = o.largo ? o.largo([x, y], [nx, ny]) : 1; if (f <= 0.02) continue;
      const l = pelo * f * (0.45 + R() * 0.9), a = Math.atan2(ny, nx) + (o.flujo ?? 0) + (R() - 0.5) * 0.7, k = R();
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
})();
