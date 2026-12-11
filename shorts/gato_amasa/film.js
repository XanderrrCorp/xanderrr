// Dentro de tu gato · Día 1 · ¿Por qué tu gato amasa (hace pancito) sobre ti? (en loop).
// Estilo cálido ilustrado: ámbar y azul noche, gato de juguete en su cama, mano que lo acaricia, paneles 2D con luz.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920, PI = Math.PI, ORO = '#ffd27a', CREMA = '#fff3dd', ROJO = '#ff8a7a', VERDE = '#9be38a', AZUL = '#8fc8ff';
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const rebote = k => { const c = 1.70158 * 1.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function azar(semilla) { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- motor ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 200);
const composer = new EffectComposer(renderer); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.7, 0.85)); composer.addPass(new OutputPass());

// fondos (en pantalla): resplandor ámbar, noche azul, clínica, atardecer, morado
const fondo = (f) => lienzo(540, 960, f);
const radial = (g, w, h, cx, cy, r, stops) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
const polvo = (g, w, h, sem, col) => { const r = azar(sem); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, R = 0.6 + r() * 2; g.fillStyle = col; g.globalAlpha = 0.15 + r() * 0.4; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); } g.globalAlpha = 1; };
const FONDOS = {
  ambar: fondo((g, w, h) => { radial(g, w, h, w * 0.5, h * 0.46, h * 0.62, [[0, '#c98a45'], [0.45, '#7a4a22'], [1, '#1d120b']]); polvo(g, w, h, 3, '#ffd9a0'); }),
  noche: fondo((g, w, h) => { radial(g, w, h, w * 0.5, h * 0.45, h * 0.65, [[0, '#2c3f78'], [0.5, '#182448'], [1, '#090d1c']]); polvo(g, w, h, 4, '#b9d3ff'); }),
  clinica: fondo((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9fbf'); gr.addColorStop(1, '#3b6584'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    radial(g, w, h, w * 0.5, h * 0.12, h * 0.25, [[0, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]); }),
  morado: fondo((g, w, h) => { radial(g, w, h, w * 0.5, h * 0.45, h * 0.65, [[0, '#5a3a8a'], [0.5, '#2e1f55'], [1, '#100a20']]); polvo(g, w, h, 6, '#e8c8ff'); }),
  atardecer: fondo((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3566'); gr.addColorStop(0.45, '#8a6a8a'); gr.addColorStop(0.75, '#f0a56a'); gr.addColorStop(1, '#ffd9a0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    radial(g, w, h, w * 0.5, h * 0.8, h * 0.3, [[0, 'rgba(255,246,210,1)'], [0.12, 'rgba(255,236,180,0.9)'], [1, 'rgba(255,200,140,0)']]); }),
};

const cielo = new THREE.HemisphereLight(0xffe9cf, 0x3a2414, 1.1); scene.add(cielo);
const sol = new THREE.DirectionalLight(0xffd9a8, 2.6); sol.position.set(3, 6, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); sol.shadow.bias = -0.0005; sol.shadow.radius = 6; scene.add(sol);
const contra = new THREE.DirectionalLight(0xff9a4a, 1.6); contra.position.set(-4, 3, -5); scene.add(contra);

const _m = {};
const mat = (c, o = {}) => (_m[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o }));
const malla = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

// ---------- la cama ----------
const CAMA = new THREE.Group(); scene.add(CAMA);
const texCuadros = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#3a4560'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(120,135,170,0.45)' : 'rgba(25,30,45,0.5)'; g.fillRect(i * 64, 0, 30, h); g.fillRect(0, i * 64, w, 30); }
  g.strokeStyle = 'rgba(200,210,235,0.35)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 64 + 48, 0); g.lineTo(i * 64 + 48, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64 + 48); g.lineTo(w, i * 64 + 48); g.stroke(); } });
texCuadros.wrapS = texCuadros.wrapT = THREE.RepeatWrapping; texCuadros.repeat.set(2, 2);
{ const base = malla(new THREE.CylinderGeometry(1, 1.05, 0.32, 48), new THREE.MeshStandardMaterial({ map: texCuadros, roughness: 0.95 }), 0, 0.16, 0); base.scale.set(1.95, 1, 1.25);
  const borde = malla(new THREE.TorusGeometry(1, 0.2, 18, 48), new THREE.MeshStandardMaterial({ map: texCuadros, roughness: 0.95 }), 0, 0.3, 0); borde.rotation.x = PI / 2; borde.scale.set(1.95, 1.25, 1);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.4, depthWrite: false })); sombra.rotation.x = -PI / 2; sombra.scale.set(2.5, 1.6, 1); sombra.position.y = 0.005;
  CAMA.add(sombra, base, borde); }
const MESA = new THREE.Group(); scene.add(MESA);                    // mesa de la clínica
{ const tapa = malla(new THREE.BoxGeometry(3.8, 0.12, 2.0), mat('#c9d3dc', { metalness: 0.6, roughness: 0.3 }), 0, 0.22, 0); const pata = malla(new THREE.CylinderGeometry(0.12, 0.2, 1.6), mat('#9aa6b2', { metalness: 0.6, roughness: 0.35 }), 0, -0.6, 0);
  const manta = malla(new THREE.BoxGeometry(2.8, 0.06, 1.5), new THREE.MeshStandardMaterial({ map: texCuadros, roughness: 0.95 }), 0, 0.3, 0); MESA.add(tapa, pata, manta); }

// ---------- el gato (se llama PERRO por dentro para reutilizar las tomas) ----------
const PERRO = new THREE.Group(); scene.add(PERRO);
const PEL = mat('#8f8790', { roughness: 0.85 }), PEL2 = mat('#efe6dc', { roughness: 0.85 }), RAYA = mat('#5e5560', { roughness: 0.9 }), OREJA = mat('#8f8790', { roughness: 0.9 }), ROSA = mat('#f2a7b0', { roughness: 0.6 }),
  NEGRO = mat('#1b1412', { roughness: 0.3 }), BRILLO = mat('#ffffff', { roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.4 }), IRIS = mat('#b9d36a', { roughness: 0.25, emissive: '#6a8a20', emissiveIntensity: 0.25 }), BIGOTE = mat('#fff8ee', { roughness: 0.4 });
const TRONCO = new THREE.Group(); PERRO.add(TRONCO);
{ const t = malla(new THREE.CapsuleGeometry(0.36, 0.95, 10, 24), PEL, -0.15, 0.56, 0); t.rotation.z = PI / 2; t.scale.set(0.85, 1, 1); TRONCO.add(t);
  TRONCO.add(malla(new THREE.SphereGeometry(0.39, 28, 20), PEL, 0.42, 0.56, 0)); TRONCO.add(malla(new THREE.SphereGeometry(0.42, 28, 20), PEL, -0.72, 0.56, 0));
  const panza = malla(new THREE.SphereGeometry(0.32, 24, 16), PEL2, 0.3, 0.42, 0.16); panza.scale.set(1.5, 0.65, 0.6); TRONCO.add(panza);
  const lomo = malla(new THREE.SphereGeometry(0.5, 28, 20), RAYA, -0.18, 0.6, 0); lomo.scale.set(1.75, 0.6, 0.62); TRONCO.add(lomo); }
const PATAS = [];
[-1, 1].forEach(s => { const p = new THREE.Group(); p.position.set(0.7, 0.3, s * 0.17); const l = malla(new THREE.CapsuleGeometry(0.09, 0.42, 6, 14), PEL); l.rotation.z = PI / 2; const pie = malla(new THREE.SphereGeometry(0.11, 18, 12), PEL2, 0.32, -0.02, 0); pie.scale.set(1.3, 0.7, 1);
  p.add(l, pie); PERRO.add(p); PATAS.push(p); });
{ const mus = malla(new THREE.SphereGeometry(0.27, 24, 16), PEL, -0.7, 0.44, 0.3); mus.scale.set(1.25, 0.9, 0.55); PERRO.add(mus); const pt = malla(new THREE.CapsuleGeometry(0.085, 0.3, 6, 12), PEL2, -0.4, 0.28, 0.4); pt.rotation.z = PI / 2; PERRO.add(pt); PATAS.push(pt);
  const cola = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.05, 0.55, 0), new THREE.Vector3(-1.4, 0.35, 0.3), new THREE.Vector3(-1.2, 0.22, 0.75), new THREE.Vector3(-0.5, 0.2, 0.75), new THREE.Vector3(0.1, 0.2, 0.62)]);
  PERRO.add(malla(new THREE.TubeGeometry(cola, 40, 0.075, 10), PEL));
  const punta = malla(new THREE.SphereGeometry(0.08, 12, 10), RAYA, 0.12, 0.2, 0.62); PERRO.add(punta); }
const CABEZA = new THREE.Group(); CABEZA.position.set(0.9, 0.66, 0); PERRO.add(CABEZA);
const OREJAS = [];
{ const c = malla(new THREE.SphereGeometry(0.36, 32, 24), PEL, 0, 0.1, 0); c.scale.set(0.95, 0.88, 1.02);
  const frente = malla(new THREE.SphereGeometry(0.2, 16, 12), RAYA, 0.12, 0.32, 0); frente.scale.set(0.7, 0.25, 0.5);
  const hoc = [-1, 1].map(s => { const m = malla(new THREE.SphereGeometry(0.11, 18, 12), PEL2, 0.3, -0.02, s * 0.08); m.scale.set(0.8, 0.75, 0.9); return m; });
  const barb = malla(new THREE.SphereGeometry(0.08, 14, 10), PEL2, 0.26, -0.12, 0); barb.scale.set(0.8, 0.6, 0.9);
  const n = malla(new THREE.SphereGeometry(0.045, 14, 10), ROSA, 0.39, 0.05, 0); n.scale.set(0.8, 0.7, 1.3);
  CABEZA.add(c, frente, ...hoc, barb, n);
  [-1, 1].forEach(s => { const g = new THREE.Group(); g.position.set(-0.02, 0.36, s * 0.2); g.rotation.set(s * 0.32, 0, 0.05);
    const o = malla(new THREE.ConeGeometry(0.14, 0.3, 4), OREJA, 0, 0.1, 0); o.rotation.y = PI / 4; o.scale.set(1, 1, 0.45);
    const i = malla(new THREE.ConeGeometry(0.09, 0.2, 4), ROSA, 0.035, 0.07, 0); i.rotation.y = PI / 4; i.scale.set(1, 1, 0.3);
    g.add(o, i); CABEZA.add(g); OREJAS.push(g);
    for (let k = 0; k < 3; k++) { const b = malla(new THREE.CylinderGeometry(0.006, 0.004, 0.5, 5), BIGOTE, 0.34, -0.03 + (k - 1) * 0.035, s * 0.3); b.rotation.set(s * (PI / 2 - 0.25), 0, (k - 1) * 0.15); CABEZA.add(b); } }); }
const OJOS = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0.25, 0.15, s * 0.16); g.rotation.y = PI / 2 - s * 0.5;
  const abierto = new THREE.Group(); const ir = malla(new THREE.SphereGeometry(0.06, 16, 12), IRIS); ir.scale.set(1, 0.8, 0.6); abierto.add(ir);
  const pu = malla(new THREE.SphereGeometry(0.03, 10, 8), NEGRO, 0, 0, 0.025); pu.scale.set(0.35, 1.5, 0.6); abierto.add(pu); abierto.add(malla(new THREE.SphereGeometry(0.012, 8, 6), BRILLO, 0.018, 0.02, 0.04));
  const cerrado = malla(new THREE.TorusGeometry(0.05, 0.012, 8, 20, PI), NEGRO, 0, 0.01, 0.01); cerrado.rotation.z = PI;
  g.add(abierto, cerrado); CABEZA.add(g); return { abierto, cerrado }; });
const CAB0 = CABEZA.position.clone();

// ---------- manos ----------
function mano(manga, guante = false) {
  const g = new THREE.Group(), piel = guante ? mat('#7fc6d9', { roughness: 0.5 }) : mat('#f0c09a', { roughness: 0.7 });
  const brazo = malla(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 20), mat(manga, { roughness: 0.85 }), 0, 1.35, 0);
  const puno = malla(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 20), mat(manga, { roughness: 0.85 }), 0, 0.2, 0);
  const palma = malla(new THREE.SphereGeometry(0.17, 20, 14), piel, 0, 0.02, 0); palma.scale.set(1.25, 0.5, 1.05);
  g.add(brazo, puno, palma);
  for (let i = 0; i < 4; i++) { const d = malla(new THREE.CapsuleGeometry(0.042, 0.16, 4, 10), piel, -0.26, -0.03, -0.13 + i * 0.087); d.rotation.z = PI / 2 + 0.25; g.add(d); }
  const pul = malla(new THREE.CapsuleGeometry(0.045, 0.12, 4, 10), piel, -0.05, -0.02, 0.2); pul.rotation.set(0.9, 0, PI / 2); g.add(pul);
  scene.add(g); return g;
}
const MANO = mano('#3f5c9a'), MANO_VET = mano('#3d8f7d', true);
// caricia: recorre la cabeza y el lomo; fase en segundos
function acaricia(M, fase, { desde = 1.05, hasta = 0.15, alto = 1.0, z = 0 } = {}) {
  const per = 3.2, u = ((fase % per) + per) % per / per, ida = u < 0.72 ? suave(u / 0.72) : 1 - suave((u - 0.72) / 0.28);
  const x = lerp(desde, hasta, ida), sube = u < 0.72 ? 0 : Math.sin((u - 0.72) / 0.28 * PI) * 0.12;
  const yb = x > 0.6 ? lerp(alto, 1.06, clamp((x - 0.6) / 0.5)) : alto - 0.06;
  M.visible = true; M.position.set(x, yb + sube - 0.03, z + 0.02); M.rotation.set(0.15, 0, -0.75); M.scale.setScalar(0.72);
}
// vía en la pata y bolsa
const VIA = new THREE.Group(); scene.add(VIA);
{ const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(1.05, 0.36, 0.33), new THREE.Vector3(1.4, 0.7, 0.6), new THREE.Vector3(1.9, 2.0, 0.6), new THREE.Vector3(2.1, 3.4, 0.3)]);
  VIA.add(malla(new THREE.TubeGeometry(curva, 40, 0.018, 8), mat('#e9f3ff', { roughness: 0.2, transparent: true, opacity: 0.85 })));
  const venda = malla(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 18), mat('#7ab8ff'), 1.0, 0.34, 0.2); venda.rotation.z = PI / 2; VIA.add(venda); }
// plato de comida
const PLATO = new THREE.Group(); scene.add(PLATO);
{ PLATO.add(malla(new THREE.CylinderGeometry(0.34, 0.26, 0.16, 28), mat('#d9534f'), 0, 0.08, 0)); const com = malla(new THREE.SphereGeometry(0.28, 20, 10, 0, PI * 2, 0, PI / 2), mat('#8a5a2e'), 0, 0.12, 0); com.scale.y = 0.35; PLATO.add(com); }

// ---------- capa 2D ----------
const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const aparece = (t, t0, d = 0.35) => clamp((t - t0) / d);

// subtítulos: arriba, palabra por palabra; las anteriores en gris, la última en blanco, las clave en dorado
const NUM = { 'Día uno': 'Día 1' };
const CLAVE = new Set('amasa pan pata razones bonita nació gatitos mamá leche calor comida seguridad adultos glándulas olor marca mío sígueme tranquilo ronronea ojos babea salvo uñas regañes manta gruesa veterinario ti seguro pancito comenta pregúntate'.split(' '));
const HABLADO = { '1': 4 };
const limpia = s => s.toLowerCase().replace(/[^\p{L}\d]/gu, '');
const TROZOS = (() => {
  const out = [];
  T.lineas.forEach(l => {
    let txt = l.texto; Object.entries(NUM).forEach(([a, b]) => (txt = txt.replace(a, b)));
    const ps = txt.split(/\s+/).filter(Boolean).map(p => ({ txt: p, clave: CLAVE.has(limpia(p)) }));
    const peso = ps.map(p => HABLADO[limpia(p.txt)] || limpia(p.txt).length + 2), tot = peso.reduce((a, b) => a + b, 0);
    let acc = 0; ps.forEach((p, j) => { p.t = l.ini + (l.fin - l.ini) * acc / tot; acc += peso[j]; });
    let cur = [];
    ps.forEach((p, j) => { cur.push(p); const sig = ps[j + 1], largo = cur.map(q => q.txt).join(' ').length;
      if (!sig || /[,.:;…?!]["»]?$/.test(p.txt) && largo > 12 || cur.length >= 6 || largo + sig.txt.length + 1 > 30) { out.push({ ps: cur, ini: cur[0].t - 0.05 }); cur = []; } });
  });
  out.forEach((c, k) => (c.fin = Math.min(out[k + 1] ? out[k + 1].ini : DUR, c.ps.at(-1).t + 1.6)));
  return out;
})();
function subtitulo(t) {
  if (t > T.lineas.at(-1).fin + 0.1) return;
  const c = TROZOS.find(c => t >= c.ini && t < c.fin); if (!c) return;
  ui.font = '700 62px Poppins'; const esp = ui.measureText(' ').width;
  const ws = c.ps.map(p => ui.measureText(p.txt).width); let lineas = [[]], ancho = 0;
  c.ps.forEach((p, i) => { if (ancho + ws[i] > 860 && lineas.at(-1).length) { lineas.push([]); ancho = 0; } lineas.at(-1).push(i); ancho += ws[i] + esp; });
  const sale = 1 - prog(t, c.fin - 0.2, c.fin);
  lineas.forEach((ln, k) => { const tot = ln.reduce((a, i) => a + ws[i], 0) + esp * (ln.length - 1); let x = W / 2 - tot / 2; const y = 330 + k * 78 - (lineas.length - 1) * 39;
    ln.forEach(i => { const p = c.ps[i]; if (t < p.t - 0.02) { x += ws[i] + esp; return; }
      const ultimo = !c.ps[i + 1] || t < c.ps[i + 1].t - 0.02, a = aparece(t, p.t - 0.02, 0.18);
      ui.save(); ui.globalAlpha = a * sale; ui.textBaseline = 'middle'; ui.shadowColor = 'rgba(0,0,0,0.55)'; ui.shadowBlur = 14; ui.shadowOffsetY = 3;
      ui.fillStyle = p.clave ? ORO : ultimo ? '#ffffff' : 'rgba(255,255,255,0.62)'; ui.fillText(p.txt, x, y + (1 - a) * 10); ui.restore(); x += ws[i] + esp; }); });
}
// tarjeta oscura con borde (como las del ejemplo)
function tarjeta(t, t0, cx, cy, w, h, txt, { color = CREMA, borde = 'rgba(255,214,150,0.55)', tam = 46, brillo = 0, fondo = 'rgba(16,14,26,0.82)' } = {}) {
  if (t < t0) return; const k = aparece(t, t0, 0.3), e = lerp(0.7, 1, rebote(k));
  ui.save(); ui.translate(cx, cy); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = brillo ? borde : 'rgba(0,0,0,0.5)'; ui.shadowBlur = brillo ? 40 * brillo : 24; rect(-w / 2, -h / 2, w, h, 22); ui.fillStyle = fondo; ui.fill(); ui.shadowColor = 'transparent';
  ui.lineWidth = 4; ui.strokeStyle = borde; ui.stroke();
  ui.fillStyle = color; ui.font = `700 ${tam}px Poppins`; ui.textAlign = 'center'; ui.textBaseline = 'middle';
  String(txt).split('\n').forEach((s, i, a) => ui.fillText(s, 0, (i - (a.length - 1) / 2) * tam * 1.2 + 2)); ui.restore();
}
function pildora(t, t0, txt, cy, { color = ORO, tam = 64, hasta = 1e9 } = {}) {
  if (t < t0 || t > hasta) return; const k = aparece(t, t0, 0.3); ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(txt).width + 80, h = tam * 1.55;
  ui.save(); ui.translate(W / 2, cy); ui.scale(lerp(0.7, 1, rebote(k)), lerp(0.7, 1, rebote(k))); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(0,0,0,0.5)'; ui.shadowBlur = 26; rect(-w / 2, -h / 2, w, h, h / 2); ui.fillStyle = 'rgba(20,14,22,0.88)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.lineWidth = 4; ui.strokeStyle = color; ui.globalAlpha *= 0.7; ui.stroke(); ui.globalAlpha = clamp(k * 3);
  ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 3); ui.restore();
}
function brilloPunto(x, y, r, col, a = 1) { const g = ui.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ui.save(); ui.globalAlpha = a; ui.fillStyle = g; ui.fillRect(x - r, y - r, 2 * r, 2 * r); ui.restore(); }
// chispas doradas alrededor de un punto de pantalla (la caricia)
function chispas(t, x, y, n = 14, R = 120, sem = 3) { const r = azar(sem); for (let i = 0; i < n; i++) { const u = ((t * (0.35 + r() * 0.4) + r()) % 1), a = r() * 6.28, d = R * (0.3 + r() * 0.7);
  brilloPunto(x + Math.cos(a) * d * (0.5 + u * 0.5), y + Math.sin(a) * d * 0.6 - u * 90, 10 + r() * 10, 'rgba(255,214,140,0.95)', Math.sin(u * PI)); } }
// polvo de luz que flota por toda la pantalla
function polvoUI(t, col = '255,220,160') { const r = azar(9); for (let i = 0; i < 40; i++) { const x = (r() * W + t * (8 + r() * 14)) % W, y = (r() * H - t * (10 + r() * 20) + H * 4) % H, s = 2 + r() * 4; ui.fillStyle = `rgba(${col},${0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + i))})`; ui.beginPath(); ui.arc(x, y, s, 0, 7); ui.fill(); } }
function interrogantes(t, t0, puntos) { puntos.forEach(([x, y, s, d], i) => { if (t < t0 + d) return; const k = aparece(t, t0 + d, 0.4); ui.save(); ui.translate(x, y + Math.sin(t * 2 + i) * 12); ui.scale(lerp(0.5, 1, rebote(k)) * s, lerp(0.5, 1, rebote(k)) * s); ui.globalAlpha = clamp(k * 2);
  ui.font = '800 150px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.shadowColor = 'rgba(255,200,90,0.9)'; ui.shadowBlur = 30; ui.fillStyle = ORO; ui.fillText('?', 0, 0); ui.restore(); }); }
// ondas (olor o voz) que salen de un punto
function ondas(t, x, y, dir = -1, col = '255,220,170', n = 3) { for (let i = 0; i < n; i++) { const u = (t * 0.8 + i / n) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI) * 0.9; ui.strokeStyle = `rgb(${col})`; ui.lineWidth = 8; ui.lineCap = 'round';
  ui.beginPath(); ui.arc(x + dir * u * 110, y, 30 + u * 70, dir > 0 ? -0.7 : PI - 0.7, dir > 0 ? 0.7 : PI + 0.7); ui.stroke(); ui.restore(); } }

// ---------- ilustraciones 2D ----------
const RUTA_CEREBRO = (() => { const r = azar(21), pts = []; for (let i = 0; i <= 40; i++) { const a = PI * 1.05 - i / 40 * PI * 1.2, b = 1 + Math.sin(i * 1.9) * 0.05 + (r() - 0.5) * 0.04; pts.push([Math.cos(a) * 300 * b, -Math.sin(a) * 210 * b]); } return pts; })();
const VENAS = (() => { const r = azar(33), v = []; for (let i = 0; i < 26; i++) { let x = (r() - 0.5) * 460, y = -40 - r() * 140; const s = [[x, y]]; for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 80; s.push([x, y]); } v.push(s); } return v; })();
function cerebro2D(t, t0, cx, cy, { apagado = 0, foco = 0, foco2 = null, escala = 1 } = {}) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.scale(escala * lerp(0.85, 1, suave(k)), escala * lerp(0.85, 1, suave(k))); ui.globalAlpha = k;
  const luz = 1 - apagado;
  ui.beginPath(); RUTA_CEREBRO.forEach(([x, y], i) => (i ? ui.lineTo(x, y) : ui.moveTo(x, y))); ui.quadraticCurveTo(250, 120, 60, 110); ui.quadraticCurveTo(-200, 130, RUTA_CEREBRO[0][0], RUTA_CEREBRO[0][1]); ui.closePath();
  const g = ui.createRadialGradient(0, -40, 20, 0, -40, 330); g.addColorStop(0, `rgba(255,${190 * luz + 40},${120 * luz + 60},${0.35 + 0.3 * luz})`); g.addColorStop(1, `rgba(120,90,140,${0.15 + 0.2 * luz})`);
  ui.fillStyle = g; ui.fill(); ui.lineWidth = 6; ui.strokeStyle = `rgba(255,220,170,${0.35 + 0.5 * luz})`; ui.stroke();
  ui.save(); ui.clip(); ui.lineCap = 'round';
  VENAS.forEach((s, i) => { const on = luz * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)); ui.strokeStyle = `rgba(255,${200 + 40 * on},${120 + 60 * on},${0.15 + 0.7 * on})`; ui.lineWidth = 3 + 2 * on; ui.shadowColor = 'rgba(255,190,90,0.9)'; ui.shadowBlur = 16 * on;
    ui.beginPath(); s.forEach(([x, y], j) => (j ? ui.lineTo(x, y) : ui.moveTo(x, y))); ui.stroke(); });
  ui.restore();
  ui.beginPath(); ui.ellipse(120, 130, 120, 62, -0.15, 0, 7); ui.fillStyle = `rgba(120,200,255,${0.25 + 0.25 * luz})`; ui.fill(); ui.strokeStyle = `rgba(150,220,255,${0.5 + 0.4 * luz})`; ui.lineWidth = 5; ui.stroke();
  ui.beginPath(); ui.moveTo(10, 120); ui.lineTo(70, 120); ui.lineTo(40, 290); ui.lineTo(-10, 285); ui.closePath(); ui.fillStyle = `rgba(110,200,255,${0.35 + 0.35 * luz})`; ui.fill();
  if (foco) { brilloPunto(-40, -30, 160, 'rgba(255,170,80,0.95)', foco * (0.75 + 0.25 * Math.sin(t * 6))); brilloPunto(-40, -30, 60, 'rgba(255,250,220,1)', foco); }
  if (foco2) foco2(ui);
  ui.restore();
}
function casa2D(t, t0, cx, cy, tiempos) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.globalAlpha = k;
  ui.fillStyle = '#2a2140'; ui.beginPath(); ui.moveTo(-330, -60); ui.lineTo(0, -330); ui.lineTo(330, -60); ui.closePath(); ui.fill(); rect(-290, -70, 580, 470, 10); ui.fillStyle = '#3a2e5a'; ui.fill();
  const nombres = ['CONCIENCIA', 'RESPIRACIÓN', 'CORAZÓN'];
  nombres.forEach((n, i) => { const y = -10 + i * 140, off = t > tiempos[i] ? suave(prog(t, tiempos[i], tiempos[i] + 0.5)) : 0, luz = 1 - off;
    if (luz > 0.05) brilloPunto(-120, y + 50, 150, 'rgba(255,200,110,0.9)', luz * 0.7);
    rect(-220, y, 200, 110, 10); ui.fillStyle = `rgb(${lerp(255, 40, off)},${lerp(210, 34, off)},${lerp(130, 60, off)})`; ui.fill(); ui.strokeStyle = '#1a1428'; ui.lineWidth = 8; ui.stroke();
    ui.beginPath(); ui.moveTo(-120, y); ui.lineTo(-120, y + 110); ui.moveTo(-220, y + 55); ui.lineTo(-20, y + 55); ui.stroke();
    rect(20, y + 20, 250, 70, 35); ui.fillStyle = 'rgba(16,12,26,0.85)'; ui.fill(); ui.fillStyle = off > 0.5 ? 'rgba(255,255,255,0.45)' : CREMA; ui.font = '700 30px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(n, 145, y + 57); });
  ui.restore();
}
function ojo2D(t, t0, cx, cy, { abierto = 1, brillo = 1 } = {}) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.globalAlpha = k;
  const a = 230 * abierto; ui.beginPath(); ui.moveTo(-420, 0); ui.quadraticCurveTo(0, -a * 1.25, 420, 0); ui.quadraticCurveTo(0, a * 1.25, -420, 0); ui.closePath();
  ui.fillStyle = '#2a1a12'; ui.fill(); ui.save(); ui.clip();
  const g = ui.createRadialGradient(0, 0, 10, 0, 0, 200); g.addColorStop(0, '#1a0e08'); g.addColorStop(0.45, '#4a2a16'); g.addColorStop(0.8, '#8a5226'); g.addColorStop(1, '#3a2010'); ui.fillStyle = g; ui.beginPath(); ui.arc(0, 0, 200, 0, 7); ui.fill();
  ui.fillStyle = '#0a0604'; ui.beginPath(); ui.arc(0, 0, 90, 0, 7); ui.fill();
  ui.fillStyle = `rgba(255,255,255,${0.85 * brillo})`; ui.beginPath(); ui.ellipse(-60, -70, 46, 30, -0.4, 0, 7); ui.fill(); ui.beginPath(); ui.arc(50, 40, 12, 0, 7); ui.fill();
  ui.restore(); ui.lineWidth = 14; ui.strokeStyle = '#1a0e08'; ui.beginPath(); ui.moveTo(-420, 0); ui.quadraticCurveTo(0, -a * 1.25, 420, 0); ui.quadraticCurveTo(0, a * 1.25, -420, 0); ui.stroke();
  ui.restore();
}
function frasco2D(t, t0, cx, cy, jeringa = 0) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy + (1 - suave(k)) * 40); ui.globalAlpha = k;
  brilloPunto(0, 40, 320, 'rgba(255,210,140,0.35)');
  rect(-90, -250, 180, 70, 14); ui.fillStyle = '#9a1f2a'; ui.fill(); rect(-110, -190, 220, 40, 10); ui.fillStyle = '#c9ced8'; ui.fill();
  rect(-170, -150, 340, 420, 50); ui.fillStyle = 'rgba(235,240,250,0.35)'; ui.fill(); ui.lineWidth = 8; ui.strokeStyle = 'rgba(240,245,255,0.9)'; ui.stroke();
  rect(-150, 60, 300, 190, 30); ui.fillStyle = 'rgba(240,205,120,0.85)'; ui.fill();
  rect(-150, -50, 300, 110, 8); ui.fillStyle = '#ffffff'; ui.fill(); ui.fillStyle = '#2a3566'; ui.fillRect(-150, -50, 300, 14); ui.fillRect(-150, 46, 300, 14);
  ui.fillStyle = '#1a1a2a'; ui.font = '700 34px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('pentobarbital', 0, 5);
  ui.fillStyle = 'rgba(255,255,255,0.6)'; rect(-140, -130, 26, 230, 13); ui.fill();
  if (jeringa) { const j = suave(prog(t, jeringa, jeringa + 0.8)); ui.save(); ui.translate(260 - j * 40, 300 - j * 20); ui.rotate(-0.6); ui.globalAlpha = j * k;
    rect(-20, -170, 40, 260, 8); ui.fillStyle = 'rgba(235,240,250,0.6)'; ui.fill(); ui.strokeStyle = '#fff'; ui.lineWidth = 5; ui.stroke(); ui.fillStyle = '#f2c14e'; ui.fillRect(-14, -40, 28, 120);
    ui.fillStyle = '#c9ced8'; ui.fillRect(-4, 90, 8, 70); ui.fillRect(-8, -200, 16, 36); ui.fillRect(-36, -206, 72, 12); ui.restore(); }
  ui.restore();
}
function jeringa2D(t, t0, x, y, ang = -0.9, esc = 1) {
  if (t < t0) return; const k = aparece(t, t0, 0.4); ui.save(); ui.translate(x, y); ui.rotate(ang); ui.scale(esc, esc); ui.globalAlpha = k;
  brilloPunto(0, 0, 160, 'rgba(255,220,160,0.35)');
  rect(-22, -150, 44, 220, 10); ui.fillStyle = 'rgba(235,240,250,0.55)'; ui.fill(); ui.strokeStyle = '#ffffff'; ui.lineWidth = 5; ui.stroke(); ui.fillStyle = '#8fd0ff'; ui.fillRect(-15, -30, 30, 95);
  ui.fillStyle = '#c9ced8'; ui.fillRect(-4, 70, 8, 80); ui.fillRect(-8, -185, 16, 38); ui.fillRect(-40, -192, 80, 12); ui.restore();
}
function sillon2D(t, t0, cx, cy) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.globalAlpha = k;
  rect(-260, -170, 520, 330, 50); ui.fillStyle = '#7a3448'; ui.fill(); rect(-320, -40, 120, 250, 40); ui.fill(); rect(200, -40, 120, 250, 40); ui.fill(); rect(-230, 60, 460, 140, 30); ui.fillStyle = '#8f4058'; ui.fill();
  rect(-140, -60, 280, 200, 60); ui.fillStyle = '#3f6fc0'; ui.fill();
  ui.fillStyle = '#f0c09a'; ui.beginPath(); ui.arc(0, -120, 82, 0, 7); ui.fill(); ui.fillStyle = '#3a2418'; ui.beginPath(); ui.arc(0, -150, 80, PI, 2 * PI); ui.fill();
  ui.strokeStyle = '#3a2418'; ui.lineWidth = 7; ui.lineCap = 'round'; [-30, 30].forEach(x => { ui.beginPath(); ui.arc(x, -112, 16, 0.2, PI - 0.2); ui.stroke(); });
  ui.font = '800 60px Poppins'; ui.fillStyle = CREMA; ['z', 'z', 'Z'].forEach((z, i) => { const u = (t * 0.5 + i / 3) % 1; ui.globalAlpha = k * Math.sin(u * PI); ui.fillText(z, 110 + u * 90, -200 - u * 170); });
  ui.restore();
}
function escaner2D(t, t0, cx, cy) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.globalAlpha = k;
  rect(-380, 120, 760, 60, 20); ui.fillStyle = '#c9d3dc'; ui.fill();
  ui.lineWidth = 90; ui.strokeStyle = '#e8eef5'; ui.beginPath(); ui.arc(0, -20, 250, 0, 7); ui.stroke(); ui.lineWidth = 8; ui.strokeStyle = '#9aa6b2'; ui.beginPath(); ui.arc(0, -20, 205, 0, 7); ui.stroke();
  ui.fillStyle = 'rgba(120,200,255,0.25)'; ui.beginPath(); ui.arc(0, -20, 200, 0, 7); ui.fill();
  // perrito dentro
  ui.fillStyle = '#d39a58'; ui.beginPath(); ui.ellipse(-30, 70, 150, 60, 0, 0, 7); ui.fill(); ui.beginPath(); ui.arc(120, 20, 62, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(185, 35, 40, 26, 0, 0, 7); ui.fillStyle = '#ebc18a'; ui.fill();
  ui.fillStyle = '#94582c'; ui.beginPath(); ui.ellipse(95, 40, 24, 46, 0.3, 0, 7); ui.fill(); ui.fillStyle = '#1b1412'; ui.beginPath(); ui.arc(140, 5, 9, 0, 7); ui.fill(); ui.beginPath(); ui.arc(222, 28, 12, 0, 7); ui.fill();
  const barrido = (t * 0.7) % 1; ui.fillStyle = 'rgba(150,230,255,0.35)'; ui.fillRect(-200 + barrido * 400, -220, 18, 400);
  ui.restore();
}
function barras(t, t0, filas, cy = 900) {   // [[etiqueta, valor0..1, texto, color]]
  filas.forEach(([et, v, txt, col], i) => { const ti = t0 + i * 0.6; if (t < ti) return; const k = suave(prog(t, ti, ti + 0.9)), y = cy + i * 150;
    ui.save(); ui.globalAlpha = clamp((t - ti) * 4); ui.font = '700 40px Poppins'; ui.fillStyle = CREMA; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(et, 120, y - 46);
    rect(120, y - 18, 840, 46, 23); ui.fillStyle = 'rgba(255,255,255,0.12)'; ui.fill(); rect(120, y - 18, Math.max(46, 840 * v * k), 46, 23); ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = 20; ui.fill(); ui.shadowBlur = 0;
    ui.textAlign = 'right'; ui.fillStyle = '#ffffff'; ui.font = '800 40px Poppins'; ui.fillText(txt, 960, y - 46); ui.restore(); });
}
function latido(t, t0, cx, cy, paraEn, ancho = 760) {
  if (t < t0) return; const k = aparece(t, t0, 0.4); ui.save(); ui.translate(cx - ancho / 2, cy); ui.globalAlpha = k; ui.strokeStyle = ROJO; ui.lineWidth = 7; ui.shadowColor = ROJO; ui.shadowBlur = 18; ui.lineJoin = 'round';
  ui.beginPath(); const fin = (t - t0) * 260;
  for (let x = 0; x <= ancho; x += 4) { const tx = t0 + (x + Math.max(0, fin - ancho)) / 260, ph = (tx * 1.1) % 1; let y = 0; if (tx < paraEn) { if (ph > 0.4 && ph < 0.46) y = -90 * Math.sin((ph - 0.4) / 0.06 * PI); else if (ph > 0.46 && ph < 0.5) y = 40 * Math.sin((ph - 0.46) / 0.04 * PI); }
    if (x > fin) break; x ? ui.lineTo(x, y) : ui.moveTo(x, y); }
  ui.stroke(); ui.restore();
}
function reloj2D(t, t0, cx, cy, txt) { if (t < t0) return; const k = aparece(t, t0, 0.4); ui.save(); ui.translate(cx, cy); ui.globalAlpha = k; ui.lineWidth = 14; ui.strokeStyle = 'rgba(255,230,190,0.25)'; ui.beginPath(); ui.arc(0, 0, 170, 0, 7); ui.stroke();
  ui.strokeStyle = ORO; ui.shadowColor = ORO; ui.shadowBlur = 20; ui.beginPath(); ui.arc(0, 0, 170, -PI / 2, -PI / 2 + 2 * PI * suave(prog(t, t0, t0 + 2.2))); ui.stroke(); ui.shadowBlur = 0;
  ui.fillStyle = '#ffffff'; ui.font = '800 72px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(txt, 0, 0); ui.restore(); }
function contador(t, t0, a, etiqueta, { cy = 520, color = ORO } = {}) {
  if (t < t0) return; const k = aparece(t, t0, 0.3), e = lerp(0.6, 1, rebote(k));
  ui.font = '800 150px Poppins'; const wn = ui.measureText(a).width; ui.font = '700 40px Poppins'; const we = ui.measureText(etiqueta).width; const w = Math.max(wn, we) + 100, h = 260;
  ui.save(); ui.translate(W / 2, cy); ui.scale(e, e); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(0,0,0,0.5)'; ui.shadowBlur = 34; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(18,14,26,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.lineWidth = 4; ui.strokeStyle = 'rgba(255,214,150,0.5)'; ui.stroke(); ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(a, 0, -24);
  ui.font = '700 40px Poppins'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.restore();
}
function huella(x, y, s, a) { ui.save(); ui.translate(x, y); ui.scale(s, s); ui.globalAlpha = a; ui.fillStyle = ORO; ui.beginPath(); ui.ellipse(0, 20, 34, 28, 0, 0, 7); ui.fill(); [[-38, -18], [-14, -38], [14, -38], [38, -18]].forEach(([a2, b]) => { ui.beginPath(); ui.ellipse(a2, b, 13, 17, 0, 0, 7); ui.fill(); }); ui.restore(); }

// ---------- estado y tomas ----------
let TT = 0;
function camara(pos, obj, fov = 36) { cam.position.set(...pos); cam.lookAt(...obj); cam.fov = fov; cam.updateProjectionMatrix(); }
function ojos(abiertos) { OJOS.forEach(o => { o.abierto.visible = abiertos; o.cerrado.visible = !abiertos; }); }
function respira(t, amp = 1, per = 3.6) { const s = Math.sin(t * 2 * PI / per) * 0.035 * amp; TRONCO.scale.set(1, 1 + s, 1 + s * 0.6); CABEZA.position.y = CAB0.y + s * 0.4; }
const S = [];   // escenas: [desde (línea), nombre, dibuja(t, a)]
const E = (desde, nombre, dibuja) => S.push({ desde, nombre, dibuja });
const kk = (t, a) => suave(prog(t, a.ini, a.fin));
const P_PATA = PATAS.slice(0, 2).map(p => p.position.clone());
// amasar: las dos patas delanteras suben y bajan por turnos
function amasa(patas, t, f = 1.5, alto = 0.1) { patas.forEach((p, i) => { const l = Math.max(0, Math.sin(t * 2 * PI * f + i * PI)) * alto; p.position.y = 0.3 + l; p.rotation.z = l * 2.2; }); }
// segmento (brazo, pierna) entre dos puntos
function segmento(a, b, r, m) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const o = malla(new THREE.CapsuleGeometry(r, d.length(), 6, 14), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; }

// ---------- NUEVO 1: la cocina con la masa de pan ----------
const COCINA = new THREE.Group(); scene.add(COCINA);
const texAzulejo = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 3 ? '#f4ede2' : '#e7f0ee'; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } });
texAzulejo.wrapS = texAzulejo.wrapT = THREE.RepeatWrapping; texAzulejo.repeat.set(4, 2);
const texMadera = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#b77d48'; g.fillRect(0, 0, w, h); const r = azar(7); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(90,50,20,${0.1 + r() * 0.2})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.6, y + (r() - 0.5) * 30, w, y); g.stroke(); } });
const MASA = new THREE.Group();
{ const mueble = malla(new THREE.BoxGeometry(5, 0.9, 1.6), mat('#7fa39a', { roughness: 0.7 }), 0, 0.45, -0.2);
  const tapa = malla(new THREE.BoxGeometry(5.1, 0.1, 1.7), new THREE.MeshStandardMaterial({ map: texMadera, roughness: 0.55 }), 0, 0.95, -0.2);
  const pared = malla(new THREE.PlaneGeometry(10, 5), new THREE.MeshStandardMaterial({ map: texAzulejo, roughness: 0.4 }), 0, 2.5, -1.05);
  const repisa = malla(new THREE.BoxGeometry(2.4, 0.07, 0.35), new THREE.MeshStandardMaterial({ map: texMadera }), -0.6, 2.2, -0.88);
  COCINA.add(mueble, tapa, pared, repisa);
  [['#e0a050', 0.28], ['#c95d4a', 0.22], ['#f2e6cf', 0.32]].forEach(([c, h], i) => { const f = malla(new THREE.CylinderGeometry(0.13, 0.13, h, 20), mat(c, { roughness: 0.35 }), -1.4 + i * 0.4, 2.24 + h / 2, -0.85); COCINA.add(f); COCINA.add(malla(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20), mat('#7a5232'), -1.4 + i * 0.4, 2.26 + h, -0.85)); });
  for (let i = 0; i < 2; i++) COCINA.add(malla(new THREE.BoxGeometry(0.03, 0.18, 0.03), mat('#d8c39a', { metalness: 0.7, roughness: 0.3 }), -1.6 + i * 2.2, 0.75, 0.62));
  const harina = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshStandardMaterial({ color: '#fffaf0', transparent: true, opacity: 0.7, roughness: 1 })); harina.rotation.x = -PI / 2; harina.scale.set(1.3, 1, 1); harina.position.set(0, 1.005, 0.15); COCINA.add(harina);
  const m = malla(new THREE.SphereGeometry(0.36, 32, 20), mat('#f1d9a8', { roughness: 0.9 })); MASA.add(m); MASA.position.set(0, 1.12, 0.15); COCINA.add(MASA);
  const rodillo = new THREE.Group(); rodillo.add(malla(new THREE.CylinderGeometry(0.09, 0.09, 0.8, 20), new THREE.MeshStandardMaterial({ map: texMadera })));
  [-1, 1].forEach(s => rodillo.add(malla(new THREE.CylinderGeometry(0.035, 0.035, 0.25, 12), mat('#8a5a32'), 0, s * 0.52, 0))); rodillo.rotation.set(0, 0.5, PI / 2); rodillo.position.set(1.15, 1.09, 0.25); COCINA.add(rodillo);
  const tarro = malla(new THREE.CylinderGeometry(0.2, 0.18, 0.4, 24), mat('#eef3f6', { roughness: 0.2 }), -1.35, 1.2, -0.45); COCINA.add(tarro); }
const MANO_A = mano('#c0573e'), MANO_B = mano('#c0573e');
function cocina(t) { COCINA.visible = true; PERRO.visible = CAMA.visible = false; scene.background = FONDOS.ambar; cielo.intensity = 1.2;
  const u = t * 2 * PI * 0.75; [MANO_A, MANO_B].forEach((M, i) => { const p = Math.max(0, Math.sin(u + i * PI)); M.visible = true; M.scale.setScalar(0.7); M.rotation.set(0.45, -PI / 2, 0); M.position.set((i ? 0.22 : -0.22), 1.36 - p * 0.13, 0.22); });
  const sq = Math.abs(Math.sin(u)) * 0.12; MASA.scale.set(1.25 + sq, 0.55 - sq * 0.5, 1.05 + sq * 0.5); }

// ---------- NUEVO 2: sofá con la dueña, manta en las piernas y lámpara ----------
const SOFA2 = new THREE.Group(); scene.add(SOFA2);
const texManta = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#efe3cf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(200,80,60,0.45)'; g.fillRect(i * 64 + 20, 0, 18, h); g.fillRect(0, i * 64 + 20, w, 18); g.fillStyle = 'rgba(60,90,120,0.25)'; g.fillRect(i * 64 + 48, 0, 6, h); g.fillRect(0, i * 64 + 48, w, 6); } });
texManta.wrapS = texManta.wrapT = THREE.RepeatWrapping; texManta.repeat.set(1.5, 1.5);
const texPapel = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#6f4e6a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(255,220,190,0.08)'; g.fillRect(x, 0, 30, h); } const r = azar(12); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,214,160,0.18)'; g.beginPath(); g.arc(r() * w, r() * h, 5, 0, 7); g.fill(); } });
texPapel.wrapS = texPapel.wrapT = THREE.RepeatWrapping; texPapel.repeat.set(5, 2.5);
const MANTA = new THREE.Group(); const CARA = new THREE.Group(); const LAMPARA = new THREE.PointLight(0xffb867, 0, 8, 1.4);
{ const tela = mat('#6e8b5a', { roughness: 0.95 }), tela2 = mat('#7d9b68', { roughness: 0.95 });
  const piso = malla(new THREE.PlaneGeometry(14, 10), mat('#5a3a26', { roughness: 0.8 }), 0, 0, 0); piso.rotation.x = -PI / 2;
  const alfombra = malla(new THREE.CylinderGeometry(1.8, 1.8, 0.02, 48), mat('#d9b48a', { roughness: 1 }), 0, 0.01, 1.2); alfombra.scale.set(1.4, 1, 0.8);
  const pared = malla(new THREE.PlaneGeometry(14, 6), new THREE.MeshStandardMaterial({ map: texPapel, roughness: 0.95 }), 0, 3, -1.05);
  SOFA2.add(piso, alfombra, pared,
    malla(new THREE.BoxGeometry(2.8, 0.5, 1.1), tela, 0, 0.62, -0.2), malla(new THREE.BoxGeometry(2.8, 1.0, 0.3), tela, 0, 1.3, -0.72),
    malla(new THREE.BoxGeometry(0.32, 0.75, 1.1), tela2, -1.45, 0.78, -0.2), malla(new THREE.BoxGeometry(0.32, 0.75, 1.1), tela2, 1.45, 0.78, -0.2),
    malla(new THREE.BoxGeometry(1.25, 0.16, 0.95), tela2, -0.62, 0.95, -0.15), malla(new THREE.BoxGeometry(1.25, 0.16, 0.95), tela2, 0.62, 0.95, -0.15));
  const cojin = malla(new THREE.BoxGeometry(0.6, 0.5, 0.18), mat('#e8b04a', { roughness: 0.9 }), -1.0, 1.3, -0.5); cojin.rotation.z = 0.2; SOFA2.add(cojin);
  // cuadro con un gato dibujado
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshStandardMaterial({ map: lienzo(256, 200, (g, w, h) => { g.fillStyle = '#f3e7d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a32'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.fillStyle = '#3a2a3a'; g.beginPath(); g.ellipse(128, 130, 50, 40, 0, 0, 7); g.fill(); g.beginPath(); g.arc(128, 80, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(104, 66); g.lineTo(100, 36); g.lineTo(120, 56); g.moveTo(152, 66); g.lineTo(156, 36); g.lineTo(136, 56); g.fill(); }) }));
  cuadro.position.set(-0.9, 2.55, -1.03); SOFA2.add(cuadro);
  // lámpara de pie
  SOFA2.add(malla(new THREE.CylinderGeometry(0.25, 0.3, 0.06, 24), mat('#3a2a20'), 2.1, 0.03, -0.5), malla(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 10), mat('#3a2a20'), 2.1, 1.08, -0.5));
  const pantalla3 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.45, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: '#ffb860', emissiveIntensity: 1.4, side: THREE.DoubleSide })); pantalla3.position.set(2.1, 2.2, -0.5); SOFA2.add(pantalla3);
  LAMPARA.position.set(2.0, 2.0, -0.3); SOFA2.add(LAMPARA);
  // la dueña sentada
  const PIEL = mat('#e8b48e', { roughness: 0.7 }), SUETER = mat('#c0573e', { roughness: 0.9 }), PANT = mat('#3a4a6a', { roughness: 0.9 }), PELO = mat('#3a2418', { roughness: 0.8 });
  SOFA2.add(malla(new THREE.BoxGeometry(0.72, 0.28, 0.6), PANT, 0, 1.15, -0.3));
  const torso = malla(new THREE.CapsuleGeometry(0.3, 0.55, 8, 20), SUETER, 0, 1.62, -0.38); torso.scale.set(1, 1, 0.72); SOFA2.add(torso);
  SOFA2.add(malla(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 14), PIEL, 0, 2.05, -0.36));
  [-1, 1].forEach(s => { SOFA2.add(segmento([s * 0.18, 1.12, -0.25], [s * 0.18, 1.12, 0.42], 0.14, PANT), segmento([s * 0.18, 1.08, 0.45], [s * 0.18, 0.2, 0.52], 0.12, PANT));
    SOFA2.add(malla(new THREE.BoxGeometry(0.2, 0.12, 0.34), mat('#e9d2c0'), s * 0.18, 0.07, 0.6));
    SOFA2.add(segmento([s * 0.36, 1.86, -0.38], [s * 0.42, 1.42, -0.08], 0.09, SUETER)); });
  SOFA2.add(segmento([0.42, 1.42, -0.08], [0.12, 1.45, 0.28], 0.08, SUETER), malla(new THREE.SphereGeometry(0.085, 14, 10), PIEL, 0.06, 1.48, 0.33));
  SOFA2.add(segmento([-0.42, 1.42, -0.08], [-0.2, 1.4, 0.3], 0.08, SUETER), malla(new THREE.SphereGeometry(0.085, 14, 10), PIEL, -0.18, 1.43, 0.36));
  CARA.position.set(0, 2.33, -0.34); SOFA2.add(CARA);
  const cab = malla(new THREE.SphereGeometry(0.25, 28, 20), PIEL); cab.scale.set(0.95, 1.05, 0.95); CARA.add(cab);
  const pelo = malla(new THREE.SphereGeometry(0.27, 28, 20, 0, 2 * PI, 0, PI * 0.55), PELO, 0, 0.03, -0.02); pelo.rotation.x = -0.35; CARA.add(pelo);
  const moño = malla(new THREE.SphereGeometry(0.11, 16, 12), PELO, 0, 0.2, -0.2); CARA.add(moño);
  [-1, 1].forEach(s => { const o = malla(new THREE.TorusGeometry(0.035, 0.009, 6, 14, PI), NEGRO, s * 0.08, 0.02, 0.225); o.rotation.z = PI; CARA.add(o);
    const m = malla(new THREE.SphereGeometry(0.04, 10, 8), mat('#f09a8a', { roughness: 0.8 }), s * 0.13, -0.05, 0.2); m.scale.set(1, 0.6, 0.4); CARA.add(m); CARA.add(malla(new THREE.SphereGeometry(0.05, 10, 8), PIEL, s * 0.25, 0, 0)); });
  const boca = malla(new THREE.TorusGeometry(0.05, 0.01, 6, 14, PI), mat('#9a3a3a'), 0, -0.09, 0.22); boca.rotation.z = PI; CARA.add(boca);
  CARA.add(malla(new THREE.SphereGeometry(0.03, 10, 8), PIEL, 0, -0.02, 0.25));
  // manta sobre las piernas
  const mt = new THREE.MeshStandardMaterial({ map: texManta, roughness: 1 });
  MANTA.add(malla(new THREE.BoxGeometry(1.0, 0.07, 0.85), mt, 0, 0, 0)); const caida = malla(new THREE.BoxGeometry(1.0, 0.75, 0.06), mt, 0, -0.36, 0.44); caida.rotation.x = 0.12; MANTA.add(caida);
  MANTA.position.set(0, 1.29, 0.1); SOFA2.add(MANTA); }
function sofa(t, { gruesa = 0, amasando = true } = {}) { SOFA2.visible = true; CAMA.visible = false; scene.background = FONDOS.ambar; LAMPARA.intensity = 5; cielo.intensity = 0.9; sol.intensity = 2.0; contra.intensity = 1.0;
  MANTA.scale.set(1, 1 + gruesa * 1.6, 1); const top = 1.29 + 0.035 * (1 + gruesa * 1.6);
  PERRO.scale.setScalar(0.42); PERRO.position.set(-0.02, top - 0.08, 0.12); PERRO.rotation.set(0, -0.3, 0);
  if (amasando) amasa(PATAS.slice(0, 2), t, 1.4, 0.12); CARA.rotation.set(0.25, 0, Math.sin(t * 0.7) * 0.05); }
const cabezaGato = () => { PERRO.updateMatrixWorld(); return PERRO.localToWorld(new THREE.Vector3(0.95, 0.8, 0)); };

// ---------- NUEVO 3: caja de cartón con la mamá gata y sus gatitos ----------
const CAJA = new THREE.Group(); scene.add(CAJA);
const texToalla = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#9fc7d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(80,130,160,0.2)'; g.fillRect(0, i * 16, w, 8); } });
{ const carton = mat('#c89a62', { roughness: 0.95 }), carton2 = mat('#b5864f', { roughness: 0.95 });
  const piso = malla(new THREE.PlaneGeometry(16, 12), mat('#8a5f3c', { roughness: 0.7 }), 0, -0.01, 0); piso.rotation.x = -PI / 2; CAJA.add(piso);
  CAJA.add(malla(new THREE.BoxGeometry(3.6, 0.06, 2.8), carton, 0, 0.03, 0), malla(new THREE.BoxGeometry(3.6, 0.9, 0.06), carton2, 0, 0.45, -1.4), malla(new THREE.BoxGeometry(0.06, 0.9, 2.8), carton2, -1.8, 0.45, 0), malla(new THREE.BoxGeometry(0.06, 0.9, 2.8), carton2, 1.8, 0.45, 0), malla(new THREE.BoxGeometry(3.6, 0.32, 0.06), carton, 0, 0.16, 1.4));
  const s1 = malla(new THREE.BoxGeometry(3.6, 0.04, 0.8), carton, 0, 1.05, -1.65); s1.rotation.x = 0.7; const s2 = malla(new THREE.BoxGeometry(0.8, 0.04, 2.8), carton, -2.1, 1.0, 0); s2.rotation.z = -0.6; const s3 = s2.clone(); s3.position.x = 2.1; s3.rotation.z = 0.6; CAJA.add(s1, s2, s3);
  const toalla = malla(new THREE.BoxGeometry(3.4, 0.08, 2.6), new THREE.MeshStandardMaterial({ map: texToalla, roughness: 1 }), 0, 0.09, 0); CAJA.add(toalla); }
ojos(false);
const GATITOS = [['#e0954a', '#f6dcc0', '#b86a2a'], ['#f2ece4', '#ffffff', '#d8cfc4'], ['#2e2a2c', '#5a5052', '#1a1718']].map(([a, b, c], i) => {
  const g = PERRO.clone(true); const COL = { '#8f8790': mat(a, { roughness: 0.85 }), '#efe6dc': mat(b, { roughness: 0.85 }), '#5e5560': mat(c, { roughness: 0.9 }) };
  g.traverse(o => { if (o.isMesh) { const h = '#' + o.material.color.getHexString(); if (COL[h]) o.material = COL[h]; } });
  g.scale.setScalar(0.36); g.rotation.y = PI / 2 - 0.1 * (i - 1); g.position.set(-0.75 + i * 0.6, 0.08, 1.08); scene.add(g); return g; });
function caja(t, { amasan = true } = {}) { CAJA.visible = true; CAMA.visible = false; scene.background = FONDOS.ambar; PERRO.position.set(0.05, 0.08, -0.25); PERRO.scale.setScalar(1);
  GATITOS.forEach((g, i) => { g.visible = true; if (amasan) amasa([g.children[1], g.children[2]], t + i * 0.37, 1.8 + i * 0.15, 0.1); const s = Math.sin(t * 5 + i) * 0.015; g.children[0].scale.set(1, 1 + s, 1); }); respira(t, 0.8); }

function base() {
  scene.background = FONDOS.ambar; PERRO.visible = true; CAMA.visible = MESA.visible = false; [MANO, MANO_VET, MANO_A, MANO_B, VIA, PLATO, COCINA, SOFA2, CAJA, ...GATITOS].forEach(o => (o.visible = false));
  PERRO.position.set(0, 0, 0); PERRO.rotation.set(0, 0, 0); PERRO.scale.setScalar(1); CABEZA.position.copy(CAB0); CABEZA.rotation.set(0, 0, 0); PATAS.forEach(p => (p.rotation.set(0, 0, 0))); PATAS.slice(0, 2).forEach((p, i) => p.position.copy(P_PATA[i]));
  cielo.intensity = 1.1; sol.intensity = 2.6; contra.intensity = 1.6; contra.color.set(0xff9a4a); LAMPARA.intensity = 0; ojos(false); respira(0, 1);
}
function soloPanel(fondo) { PERRO.visible = false; scene.background = FONDOS[fondo]; }

const TOMAS = {
  cocina: k => camara([lerp(0.35, -0.1, k), lerp(2.75, 2.5, k), lerp(3.9, 3.4, k)], [0, 1.05, 0], 38),
  cocinaLado: k => camara([lerp(2.4, 2.0, k), lerp(1.9, 1.8, k), lerp(2.6, 2.4, k)], [0, 1.1, 0.1], 36),
  regazo: k => camara([lerp(0.9, 0.55, k), lerp(2.1, 2.0, k), lerp(2.9, 2.6, k)], [0, 1.4, 0.1], 36),
  sofaLejos: k => camara([lerp(-0.7, 0.4, k), lerp(2.3, 2.1, k), lerp(6.6, 6.0, k)], [0, 1.45, 0], 38),
  cara: k => camara([lerp(0.7, 0.35, k), lerp(2.0, 2.1, k), lerp(2.6, 2.3, k)], [0, 1.8, -0.1], 34),
  lado: k => camara([lerp(2.6, 2.3, k), lerp(1.8, 1.9, k), lerp(1.9, 2.2, k)], [0, 1.45, 0.1], 36),
  gatoCara: k => { const c = cabezaGato(); camara([c.x + lerp(0.55, 0.4, k), c.y + 0.25, c.z + lerp(1.15, 1.0, k)], [c.x - 0.05, c.y - 0.05, c.z], 34); },
  caja: k => camara([lerp(0.5, 0.1, k), lerp(3.8, 3.4, k), lerp(6.0, 5.4, k)], [0, 0.35, 0.2], 38),
  cajaCerca: k => camara([lerp(1.9, 1.5, k), lerp(1.5, 1.4, k), lerp(3.4, 3.1, k)], [-0.15, 0.35, 0.75], 34),
  cajaArriba: k => camara([lerp(0.5, 0.1, k), 6.4, lerp(2.6, 2.1, k)], [0, 0.2, 0.2], 38),
};
const P = (x, y, z) => pantalla(new THREE.Vector3(x, y, z));

// ---------- 2D: la almohadilla de la pata con sus glándulas ----------
function pata2D(t, t0, cx, cy, olor = 0) {
  if (t < t0) return; const k = aparece(t, t0, 0.5); ui.save(); ui.translate(cx, cy); ui.scale(lerp(0.8, 1, suave(k)), lerp(0.8, 1, suave(k))); ui.globalAlpha = k;
  ui.fillStyle = '#8f8790'; ui.beginPath(); ui.ellipse(0, 20, 330, 360, 0, 0, 7); ui.fill();
  ui.fillStyle = '#f2a7b0'; ui.beginPath(); ui.moveTo(-150, 160); ui.bezierCurveTo(-190, 40, -80, -10, 0, 20); ui.bezierCurveTo(80, -10, 190, 40, 150, 160); ui.bezierCurveTo(100, 230, -100, 230, -150, 160); ui.fill();
  const dedos = [[-190, -110, -0.4], [-70, -200, -0.15], [70, -200, 0.15], [190, -110, 0.4]];
  dedos.forEach(([x, y, r]) => { ui.save(); ui.translate(x, y); ui.rotate(r); ui.beginPath(); ui.ellipse(0, 0, 62, 80, 0, 0, 7); ui.fill(); ui.restore(); });
  [[-130, -60], [0, -110], [130, -60]].forEach(([x, y], i) => { const p = 0.6 + 0.4 * Math.sin(t * 4 + i); brilloPunto(x, y, 70, 'rgba(255,214,120,0.95)', p * aparece(t, t0 + 0.8 + i * 0.25, 0.4)); });
  if (olor > 0) for (let i = 0; i < 9; i++) { const u = ((t - olor) * 0.5 + i / 9) % 1, x0 = (i % 3 - 1) * 130; if (t < olor) break;
    ui.save(); ui.globalAlpha = Math.sin(u * PI) * 0.85 * aparece(t, olor, 0.5); ui.strokeStyle = '#ffd27a'; ui.lineWidth = 9; ui.lineCap = 'round'; ui.beginPath();
    for (let s = 0; s <= 1.001; s += 0.1) { const y = -110 - (u * 380 + s * 120), x = x0 + Math.sin(s * 6 + t * 3 + i) * 26; s ? ui.lineTo(x, y) : ui.moveTo(x, y); } ui.stroke(); ui.restore(); }
  ui.restore();
}
function gota(t, x, y, t0) { if (t < t0) return; const u = ((t - t0) * 0.6) % 1; ui.save(); ui.globalAlpha = 0.9; ui.fillStyle = 'rgba(200,235,255,0.9)'; ui.shadowColor = '#bfe6ff'; ui.shadowBlur = 12; ui.beginPath(); const yy = y + u * 40, r = 9 + u * 5; ui.moveTo(x, yy - r * 2); ui.quadraticCurveTo(x + r, yy - r * 0.3, x, yy + r); ui.quadraticCurveTo(x - r, yy - r * 0.3, x, yy - r * 2); ui.fill(); ui.restore(); }
function harina(t) { const r = azar(17); for (let i = 0; i < 26; i++) { const u = ((t * (0.25 + r() * 0.3) + r()) % 1), x = W / 2 + (r() - 0.5) * 600, y = 1250 - u * 420 + (r() - 0.5) * 120; ui.fillStyle = `rgba(255,250,235,${0.6 * Math.sin(u * PI)})`; ui.beginPath(); ui.arc(x + Math.sin(t + i) * 20, y, 3 + r() * 5, 0, 7); ui.fill(); } }
const pancito = (t, toma, k, o) => { sofa(t, o); ojos(false); respira(t, 0.7); TOMAS[toma](k); };

E(0, 'abre: manos amasando pan', (t, a) => { cocina(t); TOMAS.cocina(kk(t, a)); harina(t); polvoUI(t); });
E(1, 'pata, pata, pata (en el regazo)', (t, a) => { pancito(t, 'regazo', kk(t, a)); const f = L(1).fin;
  [['PATA', f - 1.7, 260], ['PATA', f - 1.1, 540], ['PATA', f - 0.5, 820]].forEach(([s, t0, x]) => tarjeta(t, t0, x, 1500, 240, 110, s, { tam: 48, color: ORO })); });
E(2, 'tres razones', (t, a) => { pancito(t, 'sofaLejos', kk(t, a)); tarjeta(t, L(2).ini + 0.2, W / 2, 620, 520, 110, 'NO ESTÁ LOCO', { tam: 50, color: CREMA });
  ['1', '2', '3'].forEach((n, i) => tarjeta(t, L(2).ini + 1.4 + i * 0.25, W / 2 - 240 + i * 240, 1560, 170, 170, n, { tam: 100, color: ORO, brillo: 0.5 })); });
E(3, '1 · desde que nació', (t, a) => { caja(t, { amasan: false }); TOMAS.caja(kk(t, a)); polvoUI(t); contador(t, L(3).ini + 0.1, '1', 'DESDE QUE NACIÓ', { cy: 1450 }); });
E(4, 'los gatitos amasan para la leche', (t, a) => { caja(t); TOMAS.cajaCerca(kk(t, a)); if (t > L(4).ini + 2.6) { const [x, y] = P(-0.15, 0.6, 0.45); chispas(t, x, y, 16, 150); } pildora(t, L(4).ini + 3.2, 'MÁS LECHE', 1500, { color: CREMA }); });
E(5, 'calor, comida, seguridad', (t, a) => { caja(t); TOMAS.cajaArriba(kk(t, a)); polvoUI(t);
  [['CALOR', L(5).ini + 1.4, ORO], ['COMIDA', L(5).ini + 2.1, CREMA], ['SEGURIDAD', L(5).ini + 2.7, VERDE]].forEach(([s, t0, c], i) => tarjeta(t, t0, W / 2, 1300 + i * 140, 520, 110, s, { tam: 48, color: c })); });
E(6, 'de adulto, también', (t, a) => { pancito(t, 'lado', kk(t, a)); pildora(t, L(6).ini + 0.8, 'DE ADULTO, TAMBIÉN', 1500, { tam: 58 }); });
E(7, '2 · glándulas en las patas', (t, a) => { soloPanel('morado'); polvoUI(t, '230,200,255'); contador(t, L(7).ini + 0.1, '2', 'GLÁNDULAS DE OLOR', { cy: 600 }); pata2D(t, L(7).ini + 0.6, W / 2, 1240, L(8).ini + 1.0);
  if (t > L(8).ini + 2.3) pildora(t, L(8).ini + 2.3, 'TÚ NO LO NOTAS', 1700, { tam: 50, color: CREMA }); });
E(9, 'te marca: esto es mío', (t, a) => { pancito(t, 'cara', kk(t, a)); const [x, y] = P(0, 1.45, 0.15); chispas(t, x, y, 16, 160);
  if (t > L(9).ini + 1.8) { [[230, 1330], [850, 1330], [300, 1560], [780, 1560]].forEach(([hx, hy], i) => huella(hx, hy, 0.7, aparece(t, L(9).ini + 1.9 + i * 0.15) * 0.85)); pildora(t, L(9).ini + 2.0, '«ESTO ES MÍO»', 1450, { tam: 62 }); } });
E(10, 'CTA: Día 1 · sígueme', (t, a) => { pancito(t, 'sofaLejos', kk(t, a)); const [x, y] = P(0, 1.5, 0.15); chispas(t, x, y); contador(t, L(10).ini + 0.2, 'DÍA 1', 'DENTRO DE TU GATO', { cy: 1300 }); if (t > L(11).ini) pildora(t, L(11).ini + 0.1, 'SÍGUEME', 1560); });
E(12, '3 · está tranquilo', (t, a) => { pancito(t, 'regazo', kk(t, a)); contador(t, L(12).ini + 0.1, '3', 'ESTÁ TRANQUILO', { cy: 1500 }); });
E(13, 'ronronea, entrecierra los ojos, babea', (t, a) => { pancito(t, 'gatoCara', kk(t, a)); const c = cabezaGato(); const [x, y] = pantalla(c); ondas(t, x - 230, y + 60, -1, '255,210,160'); ondas(t, x + 230, y + 60, 1, '255,210,160');
  const [bx, by] = pantalla(PERRO.localToWorld(new THREE.Vector3(1.18, 0.5, 0))); gota(t, bx, by, L(13).ini + 3.0);
  if (t > L(13).ini) pildora(t, L(13).ini + 0.2, 'RONRONEA', 1500, { hasta: L(13).ini + 1.4, tam: 56 }); if (t > L(13).ini + 1.5) pildora(t, L(13).ini + 1.5, 'OJOS ENTRECERRADOS', 1500, { hasta: L(13).ini + 3.0, tam: 50 }); if (t > L(13).ini + 3.0) pildora(t, L(13).ini + 3.0, 'BABEA', 1500, { tam: 56 }); });
E(14, 'aquí me siento a salvo', (t, a) => { pancito(t, 'sofaLejos', kk(t, a), { amasando: false }); const [x, y] = P(0, 1.5, 0.15); chispas(t, x, y, 22, 170); polvoUI(t); pildora(t, L(14).ini + 1.2, 'AQUÍ ME SIENTO A SALVO', 1560, { tam: 50, color: VERDE }); });
E(15, 'uñas: manta gruesa', (t, a) => { const g = suave(prog(t, L(15).ini + 2.4, L(15).ini + 3.4)); pancito(t, 'lado', kk(t, a), { gruesa: g });
  if (t < L(15).ini + 2.4) pildora(t, L(15).ini + 0.6, 'NO LO REGAÑES', 1500, { color: ROJO, tam: 56 }); else pildora(t, L(15).ini + 2.4, 'MANTA GRUESA', 1500, { color: VERDE }); });
E(16, '¿cuándo ir al veterinario?', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255');
  [['Amasa sin parar', L(16).ini + 0.6], ['Se ve ansioso', L(16).ini + 1.6]].forEach(([s, t0], i) => tarjeta(t, t0, W / 2, 820 + i * 160, 640, 120, s, { tam: 48, color: ROJO }));
  if (t > L(16).ini + 2.6) tarjeta(t, L(16).ini + 2.6, W / 2, 1200, 800, 130, 'CONSULTA A TU VETERINARIO', { tam: 44, color: VERDE, brillo: 0.6 }); });
E(17, 'te eligió como su lugar seguro', (t, a) => { pancito(t, 'cara', kk(t, a), { amasando: t < L(17).ini + 2 }); const [x, y] = P(0, 1.5, 0.15); chispas(t, x, y, 24, 180); pildora(t, L(17).ini + 1.8, 'SU LUGAR SEGURO', 1500, { tam: 60 }); });
E(18, 'comenta', (t, a) => { pancito(t, 'sofaLejos', kk(t, a)); tarjeta(t, L(18).ini + 0.3, W / 2, 1500, 800, 150, '¿Tu gato también\nhace pancito?', { tam: 52, color: ORO, brillo: 0.6 }); });
E(19, 'sígueme (y vuelve a la cocina)', (t, a) => { const fase = t - DUR; cocina(fase); TOMAS.cocina(1 - suave(prog(t, a.ini + 0.4, DUR - 0.3))); harina(fase); polvoUI(fase);
  const fuera = 1 - prog(t, L(19).fin - 0.05, L(19).fin + 0.35); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; contador(t, L(19).ini, 'DÍA 1', 'DENTRO DE TU GATO', { cy: 1440 }); pildora(t, L(19).ini + 0.2, 'SÍGUEME', 1680); ui.restore(); } });

S.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.12) * 30) / 30; });
S.forEach((e, i) => { e.fin = S[i + 1] ? S[i + 1].ini : DUR; });
window.ESCENAS = S.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  TT = t; const e = S.findLast(x => t >= x.ini) || S[0];
  base(); ui.clearRect(0, 0, W, H); e.dibuja(t, e);
  composer.render();
  const v = ui.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ui.save(); ui.fillStyle = v; ui.globalCompositeOperation = 'source-over'; ui.fillRect(0, 0, W, H); ui.restore();
  subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.35); if (e.ini > 0 && f < 1) { ui.save(); ui.globalCompositeOperation = 'destination-over'; ui.fillStyle = `rgba(0,0,0,${(1 - f) * 0.6})`; ui.fillRect(0, 0, W, H); ui.restore(); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
