// Dentro de tu cuerpo · Día 1 · ¿Por qué te dan ganas de orinar justo al llegar a casa? (síndrome de la llave en la puerta)
// Personajes de juguete, la puerta de casa, la vejiga y el cerebro con su freno. Loop: el último cuadro es el primero.
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920, AMA = '#FFE14A', VERDE = '#8BE36B', ROJO = '#FF6B5B', BLANCO = '#ffffff';
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i];

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const rebote = k => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function azar(semilla) { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- motor ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const pintaCielo = (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6c62ad'); gr.addColorStop(0.42, '#c98bb0'); gr.addColorStop(0.72, '#f5a982'); gr.addColorStop(1, '#ffd8a6');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
};
scene.background = lienzo(4, 512, pintaCielo);
const NIEBLA = new THREE.Fog(0xf3b796, 26, 80);
const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
const composer = new EffectComposer(renderer); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.18, 0.5, 0.92);
composer.addPass(bloom); composer.addPass(new OutputPass());

const cielo = new THREE.HemisphereLight(0xfff3e4, 0xb48a6a, 1.7); scene.add(cielo);
const sol = new THREE.DirectionalLight(0xffe4c4, 2.3); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
sol.shadow.bias = -0.0006; sol.shadow.radius = 4; scene.add(sol, sol.target);
const relleno = new THREE.DirectionalLight(0xc9d4ff, 0.6); scene.add(relleno, relleno.target);
function luces(cx, cz) { sol.position.set(cx + 5, 10, cz + 7); sol.target.position.set(cx, 0, cz); relleno.position.set(cx - 6, 4, cz + 3); relleno.target.position.set(cx, 1, cz); }

const _m = {};
const mat = (c, o = {}) => (_m[c + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o }));
const caja = (w, h, d, c, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? mat(c, o) : c); m.castShadow = m.receiveShadow = true; return m; };
const esfera = (r, c, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
const cilindro = (r1, r2, h, c, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 28), mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
// ---------- personajes de juguete ----------
const G = {
  pierna: new THREE.CapsuleGeometry(0.1, 0.42, 6, 14), zapato: new THREE.SphereGeometry(0.12, 16, 10), torso: new THREE.SphereGeometry(0.36, 32, 24),
  brazo: new THREE.CapsuleGeometry(0.075, 0.42, 6, 14), mano: new THREE.SphereGeometry(0.085, 16, 12), cabeza: new THREE.SphereGeometry(0.3, 36, 28),
  pelo: new THREE.SphereGeometry(0.318, 36, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), oreja: new THREE.SphereGeometry(0.065, 14, 10), ojo: new THREE.SphereGeometry(0.043, 16, 12),
  brillo: new THREE.SphereGeometry(0.013, 8, 6), nariz: new THREE.SphereGeometry(0.045, 14, 10), ceja: new THREE.BoxGeometry(0.11, 0.026, 0.03),
  arco: new THREE.TorusGeometry(0.075, 0.017, 8, 24, Math.PI), bocaO: new THREE.SphereGeometry(0.05, 16, 12), recta: new THREE.BoxGeometry(0.1, 0.02, 0.02),
};
const NEGRO = mat('#1d1b24', { roughness: 0.25 }), BOCA = mat('#6a2626', { roughness: 0.5 }), BLANCO_M = mat('#ffffff', { roughness: 0.2 });
function persona({ camisa, pantalon = '#2c3654', piel = '#f1c19b', pelo = '#5a3620', calvo = false, bigote = null, corbata = null, escala = 1 }) {
  const g = new THREE.Group(), M = c => mat(c), add = (padre, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const piernas = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.13, 0.62, 0); add(p, G.pierna, M(pantalon), 0, -0.3, 0); const z = add(p, G.zapato, M('#2a2220'), 0, -0.56, 0.05); z.scale.set(1, 0.6, 1.45); g.add(p); return p; });
  const torso = add(g, G.torso, M(camisa), 0, 1.0, 0); torso.scale.set(1, 1.15, 0.8);
  if (corbata) { const cue = add(g, new THREE.BoxGeometry(0.2, 0.16, 0.05), M('#ffffff'), 0, 1.3, 0.25); cue.rotation.x = -0.5; const c = add(g, new THREE.BoxGeometry(0.08, 0.36, 0.04), M(corbata), 0, 1.08, 0.29); c.rotation.x = -0.18; }
  const brazos = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * 0.38, 1.27, 0); add(h, G.brazo, M(camisa), 0, -0.26, 0); add(h, G.mano, M(piel), 0, -0.56, 0); g.add(h); return h; });
  const cab = new THREE.Group(); cab.position.y = 1.72; g.add(cab);
  add(cab, G.cabeza, M(piel), 0, 0, 0); [-1, 1].forEach(s => add(cab, G.oreja, M(piel), s * 0.3, -0.01, 0));
  const p = add(cab, G.pelo, M(pelo), 0, 0.01, -0.01); p.rotation.x = calvo ? -1.25 : -0.32;
  const ojos = [-1, 1].map(s => { const o = new THREE.Group(); o.position.set(s * 0.1, 0.05, 0.27); add(o, G.ojo, NEGRO, 0, 0, 0); add(o, G.brillo, BLANCO_M, 0.013, 0.016, 0.036); cab.add(o); return o; });
  const cejas = [-1, 1].map(s => { const c = add(cab, G.ceja, M(calvo ? pelo : '#3b2516'), s * 0.1, 0.14, 0.262); return c; });
  add(cab, G.nariz, M(piel), 0, -0.03, 0.3).scale.set(1, 0.9, 0.8);
  if (bigote) { const b = add(cab, new THREE.CapsuleGeometry(0.03, 0.14, 4, 10), M(bigote), 0, -0.085, 0.285); b.rotation.z = Math.PI / 2; }
  const boca = new THREE.Group(); boca.position.set(0, -0.135, 0.265); boca.rotation.x = 0.35; cab.add(boca);
  const feliz = add(boca, G.arco, BOCA, 0, 0.045, 0); feliz.rotation.z = Math.PI;
  const triste = add(boca, G.arco, BOCA, 0, -0.06, 0);
  const o = add(boca, G.bocaO, BOCA, 0, -0.01, 0); o.scale.set(0.9, 1.15, 0.45);
  const recta = add(boca, G.recta, BOCA, 0, -0.01, 0);
  g.scale.setScalar(escala);
  return Object.assign(g, { piernas, brazos, cab, ojos, cejas, boca: { feliz, triste, o, recta }, escala, semilla: Math.random() * 3 });
}
// gestos de la cara: boca 'feliz' | 'triste' | 'o' | 'recta'; cejas >0 preocupado, <0 enojado; alza sube cejas; habla anima la boca
function cara(p, t, { boca = 'feliz', cejas = 0, alza = 0, habla = false, ojos = 1, ceja1 = null } = {}) {
  const c1 = ceja1 ?? cejas;
  p.cejas[0].rotation.z = cejas * 0.38; p.cejas[1].rotation.z = -c1 * 0.38;
  p.cejas.forEach((c, i) => (c.position.y = 0.14 + alza * 0.035 + (i ? (c1 - cejas) * 0.02 : 0)));
  const parp = ((t * 0.55 + p.semilla) % 3.1) < 0.1 ? 0.12 : 1;
  p.ojos.forEach(o => o.scale.set(ojos, ojos * parp, ojos));
  Object.values(p.boca).forEach(m => (m.visible = false));
  if (habla) { const a = Math.abs(Math.sin(t * 15)) * 0.8 + Math.abs(Math.sin(t * 9.3)) * 0.4; p.boca.o.visible = true; p.boca.o.scale.set(1.15, 0.25 + a, 0.45); p.cab.rotation.x = Math.sin(t * 7) * 0.03; }
  else { p.boca[boca].visible = true; if (boca === 'o') p.boca.o.scale.set(0.9, 1.15, 0.45); }
}
const brazo = (p, i, z = 0, x = 0) => p.brazos[i].rotation.set(x, 0, i ? z : -z);       // z>0 abre el brazo hacia afuera; x<0 lo lleva al frente
const saluda = (p, t, i = 1) => brazo(p, i, 2.55 + Math.sin(t * 12) * 0.3);
const celebra = (p, t) => { brazo(p, 0, 2.7 + Math.sin(t * 9) * 0.12); brazo(p, 1, 2.7 + Math.sin(t * 9 + 1) * 0.12); p.position.y += Math.abs(Math.sin(t * 7)) * 0.22; };
const encoge = p => { brazo(p, 0, 0.55, -0.35); brazo(p, 1, 0.55, -0.35); p.cab.rotation.z = 0.12; };
const piensa = (p, i = 1) => { p.brazos[i].rotation.set(-2.15, 0, i ? -0.45 : 0.45); p.cab.rotation.z = 0.1; };
const orejas = p => { brazo(p, 0, 2.35, -0.25); brazo(p, 1, 2.35, -0.25); };
function camina(p, t, vel = 1) { const s = Math.sin(t * 9 * vel); p.piernas[0].rotation.x = s * 0.5; p.piernas[1].rotation.x = -s * 0.5; brazo(p, 0, 0.08, -s * 0.45); brazo(p, 1, 0.08, s * 0.45); p.position.y = Math.abs(Math.cos(t * 9 * vel)) * 0.05; }
const cabeza3D = (p, dy = 0.42) => new THREE.Vector3(p.position.x, p.position.y + (1.72 + 0.3) * p.scale.y + dy, p.position.z);

const PI = Math.PI;
const FONDO_ESTUDIO = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0f1438'); gr.addColorStop(0.55, '#26357e'); gr.addColorStop(1, '#3f8fb8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function texTejido(a, b, c, semilla) {
  return lienzo(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(0.55, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = azar(semilla);
    for (let i = 0; i < 70; i++) { const x = r() * w, y = h * (0.25 + r() * 0.6), R = 10 + r() * 34; const rg = g.createRadialGradient(x, y, 0, x, y, R); rg.addColorStop(0, 'rgba(255,220,235,0.35)'); rg.addColorStop(1, 'rgba(255,220,235,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { let x = r() * w, y = h * (0.3 + r() * 0.5); g.strokeStyle = `rgba(${120 + r() * 60},20,50,${0.35 + r() * 0.3})`; g.lineWidth = 3 + r() * 7; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { const nx = x + (r() - 0.5) * 160, ny = y + (r() - 0.5) * 90; g.quadraticCurveTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 60, nx, ny); x = nx; y = ny; } g.stroke(); }
  });
}
const texPiso = (a, b, semilla) => lienzo(512, 512, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); const r = azar(semilla);
  for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h, R = 6 + r() * 22; g.fillStyle = b; g.globalAlpha = 0.25 + r() * 0.3; g.beginPath(); g.ellipse(x, y, R, R * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
});
function sala(x, pared, piso) {
  const g = new THREE.Group(); g.position.x = x;
  const domo = new THREE.Mesh(new THREE.SphereGeometry(18, 48, 32), new THREE.MeshBasicMaterial({ map: texTejido(...pared), side: THREE.BackSide })); domo.position.y = 3;
  const t = texPiso(...piso); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(17, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); suelo.rotation.x = -PI / 2; suelo.receiveShadow = true;
  g.add(domo, suelo); scene.add(g); return g;
}
// células que flotan en las salas
const CELS = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: i % 3 ? '#ff9fbf' : '#ffd0a0', transparent: true, opacity: 0.45, roughness: 0.3, emissive: '#ff6f9f', emissiveIntensity: 0.25, depthWrite: false })); scene.add(m); return m; });
function celulas(t, cx) { const r = azar(77); CELS.forEach(m => { const a = r() * 6.28, R = 4 + r() * 7, v = 0.08 + r() * 0.1, s = 0.08 + r() * 0.22;
  m.position.set(cx + Math.cos(a + t * v) * R, 1 + r() * 6 + Math.sin(t * 0.7 + a) * 0.3, -3 + Math.sin(a + t * v) * R * 0.6); m.scale.setScalar(s); m.visible = true; }); }

// ---------- carita para órganos (compatible con cara()) ----------
const ESCLERA = mat('#ffffff', { roughness: 0.25 });
function carita(padre, x, y, z, s, ry = 0) {
  const cab = new THREE.Group(); cab.position.set(x, y, z); cab.scale.setScalar(s); cab.rotation.y = ry; padre.add(cab);
  const add = (pp, geo, m, a, b, c) => { const o = new THREE.Mesh(geo, m); o.position.set(a, b, c); pp.add(o); return o; };
  const ojos = [-1, 1].map(sx => { const o = new THREE.Group(); o.position.set(sx * 0.11, 0.05, 0); add(o, new THREE.SphereGeometry(0.075, 18, 14), ESCLERA, 0, 0, -0.02).scale.z = 0.5; add(o, G.ojo, NEGRO, 0, -0.005, 0.02); add(o, G.brillo, BLANCO_M, 0.013, 0.012, 0.06); cab.add(o); return o; });
  const cejas = [-1, 1].map(sx => add(cab, G.ceja, NEGRO, sx * 0.11, 0.14, 0.02));
  const boca = new THREE.Group(); boca.position.set(0, -0.1, 0.01); cab.add(boca);
  const feliz = add(boca, G.arco, BOCA, 0, 0.045, 0); feliz.rotation.z = PI; const triste = add(boca, G.arco, BOCA, 0, -0.06, 0);
  const o = add(boca, G.bocaO, BOCA, 0, -0.01, 0); o.scale.set(0.9, 1.15, 0.45); const recta = add(boca, G.recta, BOCA, 0, -0.01, 0);
  return { cab, ojos, cejas, boca: { feliz, triste, o, recta }, semilla: s * 1.7 };
}
function racimo(n, rx, ry, rz, r0, r1, color, semilla, sep = 0) {
  const g = new THREE.Group(), r = azar(semilla);
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), mat(color)); nucleo.scale.set(rx, ry, rz); nucleo.castShadow = true; g.add(nucleo);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.28, q = Math.sqrt(1 - u * u); const m = new THREE.Mesh(new THREE.SphereGeometry(r0 + r() * (r1 - r0), 20, 14), mat(color));
    m.position.set(q * Math.cos(a) * rx * 0.92, u * ry * 0.92, q * Math.sin(a) * rz * 0.92); if (m.position.y < -ry * 0.55) continue; m.castShadow = true; g.add(m); }
  return g;
}
// ---------- obreros de juguete ----------
function obrero(camisa) {
  const p = persona({ camisa, pantalon: '#33415e', escala: 0.55 });
  p.cab.children.forEach(o => { if (o.geometry === G.pelo) o.visible = false; });
  const casco = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 14, 0, PI * 2, 0, PI / 2), mat('#ffd02e', { roughness: 0.35 })); casco.position.y = 0.06; casco.castShadow = true;
  const ala = cilindro(0.4, 0.4, 0.03, '#ffd02e', { roughness: 0.35 }); ala.position.set(0, 0.07, 0.05); p.cab.add(casco, ala);
  const trapo = new THREE.Group(); const palo = cilindro(0.025, 0.025, 1.3, '#9a6b3f'); palo.position.y = -0.3; const pel = esfera(0.16, '#f4f0e6'); pel.scale.set(1.2, 0.6, 1.2); pel.position.y = -0.98;
  trapo.add(palo, pel); trapo.position.y = -0.56; p.brazos[1].add(trapo); trapo.visible = false; p.trapo = trapo;
  scene.add(p); return p;
}
const OBR = ['#ff8a2a', '#3f8cff', '#2fbf71', '#a066ff', '#ff4f6d'].map(obrero);
function rp(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); p.trapo.visible = false; }
const _ltr = {};
function letrero(txt, color = '#d9332f') {
  if (_ltr[txt]) return _ltr[txt];
  const tex = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = color; g.font = '800 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); });
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.04), [mat('#fffaf0'), mat('#fffaf0'), mat('#fffaf0'), mat('#fffaf0'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), mat('#fffaf0')]); b.position.y = 0.6; b.castShadow = true;
  const palo = cilindro(0.025, 0.025, 0.8, '#9a6b3f'); palo.position.y = 0.1; g.add(b, palo); scene.add(g); return (_ltr[txt] = g);
}
function conLetrero(p, t, txt, color) { const l = letrero(txt, color); l.visible = true; const sube = Math.abs(Math.sin(t * 6 + p.semilla)) * 0.08; l.position.set(p.position.x, p.position.y + 1.25 + sube, p.position.z + 0.15); l.rotation.set(0, p.rotation.y, Math.sin(t * 5 + p.semilla) * 0.08); brazo(p, 0, 2.75); brazo(p, 1, 2.75); }
await document.fonts.load('800 64px Poppins');
const FONDO_TARDE = lienzo(4, 512, pintaCielo);
const FONDO_CASA = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a55'); gr.addColorStop(1, '#8a5a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const mira = (p, x, z) => (p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z));
// ---------- puerta (reutilizable) ----------
const texNum = lienzo(128, 96, (g, w, h) => { g.fillStyle = '#f7ecd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a1a'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12', w / 2, h / 2 + 4); });
function puerta() {
  const g = new THREE.Group(); const marco = caja(1.55, 2.65, 0.16, '#6b3f22'); marco.position.y = 1.32;
  const hoja = caja(1.25, 2.42, 0.12, '#a8673a'); hoja.position.set(0, 1.23, 0.06);
  [[0, 1.75], [0, 0.75]].forEach(([x, y]) => { const pan = caja(0.9, 0.7, 0.04, '#94592f'); pan.position.set(x, y, 0.13); g.add(pan); });
  const pomo = esfera(0.075, '#ffd35a', { metalness: 0.7, roughness: 0.25 }); pomo.position.set(0.45, 1.2, 0.17);
  const cer = caja(0.12, 0.22, 0.04, '#e0b040', { metalness: 0.7, roughness: 0.3 }); cer.position.set(0.45, 1.05, 0.14);
  const num = plano(0.36, 0.27, new THREE.MeshStandardMaterial({ map: texNum, roughness: 0.6 })); num.position.set(0, 2.18, 0.13);
  g.add(marco, hoja, pomo, cer, num); scene.add(g); return g;
}
// ---------- calle (x = 0) ----------
const CALLE = new THREE.Group(); scene.add(CALLE);
{ const p = plano(60, 30, '#d7c2a8'); p.rotation.x = -PI / 2; p.position.z = 6; const v = plano(60, 0.06, '#b59c80'); v.rotation.x = -PI / 2; v.position.set(0, 0.005, 1.6);
  const fach = caja(30, 7, 0.4, '#e8a07a'); fach.position.set(0, 3.5, -0.25);
  const zocalo = caja(30, 0.5, 0.45, '#b86a4e'); zocalo.position.set(0, 0.25, -0.22);
  CALLE.add(p, v, fach, zocalo);
  [-3.4, 3.4, -9, 9].forEach(x => { const vent = caja(1.3, 1.3, 0.1, '#ffe3a0', { emissive: '#ffcf70', emissiveIntensity: 0.55 }); vent.position.set(x, 3.4, 0); const mar = caja(1.5, 1.5, 0.06, '#fff4e2'); mar.position.set(x, 3.4, -0.03); CALLE.add(mar, vent); });
  [-1.35, 1.35].forEach(x => { const m = cilindro(0.26, 0.2, 0.45, '#c8613f'); m.position.set(x, 0.22, 0.5); const b = esfera(0.36, '#4fae5a'); b.position.set(x, 0.72, 0.5); CALLE.add(m, b); });
  const farol = cilindro(0.05, 0.05, 3.2, '#2f3442'); farol.position.set(-5.5, 1.6, 1.2); const luz = esfera(0.2, '#fff2c0', { emissive: '#ffe08a', emissiveIntensity: 1.2 }); luz.position.set(-5.5, 3.3, 1.2); CALLE.add(farol, luz); }
const PUERTA_C = puerta(); PUERTA_C.position.set(0, 0, -0.05);
// ---------- casa por dentro (x = 150): puerta a la izquierda, baño a la derecha ----------
const HX = 150, CASA = new THREE.Group(); scene.add(CASA);
{ const tex = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9bfae'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 6);
  const p = plano(30, 18, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); p.rotation.x = -PI / 2; p.position.set(HX, 0, 4);
  const pared = caja(30, 7, 0.3, '#86b7c9'); pared.position.set(HX, 3.5, -0.2); const pared2 = caja(0.3, 7, 12, '#7aa9bb'); pared2.position.set(HX + 4.2, 3.5, 4);
  const cuadro = caja(1.2, 0.9, 0.05, '#fff7e8'); cuadro.position.set(HX + 0.2, 2.6, 0); const cuadroIn = caja(1.0, 0.7, 0.06, '#f2a65a'); cuadroIn.position.set(HX + 0.2, 2.6, 0.01);
  CASA.add(p, pared, pared2, cuadro, cuadroIn); }
const PUERTA_D = puerta(); PUERTA_D.position.set(HX - 2.4, 0, -0.05);
const INODORO = new THREE.Group(); scene.add(INODORO); INODORO.position.set(HX + 2.6, 0, 0.45);
{ const b = cilindro(0.26, 0.2, 0.42, '#ffffff', { roughness: 0.2 }); b.position.y = 0.21; const taza = cilindro(0.36, 0.28, 0.22, '#ffffff', { roughness: 0.2 }); taza.position.set(0, 0.5, 0.12); taza.scale.z = 1.25;
  const asiento = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 28), mat('#f2f2f2', { roughness: 0.25 })); asiento.rotation.x = -PI / 2; asiento.position.set(0, 0.62, 0.14); asiento.scale.y = 1.25;
  const agua = cilindro(0.24, 0.24, 0.02, '#8fd3ff', { roughness: 0.05, emissive: '#5fc3ff', emissiveIntensity: 0.3 }); agua.position.set(0, 0.58, 0.14); agua.scale.z = 1.2;
  const tanque = caja(0.62, 0.62, 0.26, '#ffffff', { roughness: 0.2 }); tanque.position.set(0, 0.95, -0.2); const tapa = caja(0.68, 0.06, 0.3, '#f2f2f2'); tapa.position.set(0, 1.29, -0.2);
  const boton = cilindro(0.05, 0.05, 0.03, '#c0c6d0', { metalness: 0.6 }); boton.position.set(0, 1.33, -0.2); INODORO.add(b, taza, asiento, agua, tanque, tapa, boton); }
const MESA = new THREE.Group(); scene.add(MESA); MESA.position.set(HX - 0.4, 0, 0.45);
{ const tab = caja(1.3, 0.08, 0.6, '#a8673a'); tab.position.y = 1.0; MESA.add(tab); [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]].forEach(([x, z]) => { const pa = caja(0.07, 1.0, 0.07, '#7d4a2a'); pa.position.set(x, 0.5, z); MESA.add(pa); });
  const plant = cilindro(0.12, 0.1, 0.2, '#e06a4a'); plant.position.set(0.4, 1.14, 0); const hoj = esfera(0.17, '#4fae5a'); hoj.position.set(0.4, 1.36, 0); MESA.add(plant, hoj); }
// ---------- protagonista y su llave ----------
const PJ = persona({ camisa: '#ff5b4f' }); scene.add(PJ);
const LLAVE = new THREE.Group(); { const oro = { metalness: 0.75, roughness: 0.25 }; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 10, 24), mat('#ffcc3a', oro)); const vara = caja(0.035, 0.2, 0.025, '#ffcc3a', oro); vara.position.y = -0.17;
  [[0.03, -0.21], [0.03, -0.26]].forEach(([x, y]) => { const d = caja(0.05, 0.025, 0.025, '#ffcc3a', oro); d.position.set(x, y, 0); LLAVE.add(d); }); LLAVE.add(aro, vara); }
PJ.brazos[1].add(LLAVE); LLAVE.position.set(0, -0.68, 0.04); LLAVE.scale.setScalar(1.6);
const LLAVE_M = LLAVE.clone(); scene.add(LLAVE_M);
// ---------- salas del cuerpo ----------
const CX = 0 + 50, VX = 100;                // cerebro · vejiga
sala(CX, ['#2a0b33', '#7a2457', '#d8698f', 3], ['#c2557a', '#8f2f57', 4]); sala(VX, ['#33260a', '#8a6a20', '#e7c35d', 5], ['#d6a855', '#a8782f', 6]);
const CEREBRO = new THREE.Group(); scene.add(CEREBRO); CEREBRO.position.set(CX - 1.2, 0, 0);
[-1, 1].forEach(s => { const h = racimo(34, 0.95, 1.0, 1.4, 0.3, 0.42, '#f6a0bd', 20 + s); h.position.set(s * 0.58, 2.35, 0); CEREBRO.add(h); });
{ const tallo = cilindro(0.38, 0.5, 1.5, '#e47f9f'); tallo.position.y = 0.75; CEREBRO.add(tallo); }
const caraCer = carita(CEREBRO, 0, 2.15, 1.62, 3.0);
// palanca de freno: 0 = freno puesto (palanca atrás), 1 = suelto
const FRENO = new THREE.Group(); scene.add(FRENO); FRENO.position.set(CX + 1.6, 0, 1.2);
{ const base = caja(0.9, 0.3, 0.6, '#4c5263'); base.position.y = 0.15; const placa = caja(0.6, 0.05, 0.45, '#ffd02e'); placa.position.y = 0.32; FRENO.add(base, placa); }
const BRAZO_F = new THREE.Group(); BRAZO_F.position.y = 0.32; FRENO.add(BRAZO_F);
{ const v = cilindro(0.05, 0.05, 1.3, '#c0c6d0', { metalness: 0.6, roughness: 0.3 }); v.position.y = 0.65; const bola = esfera(0.16, '#e8343b', { roughness: 0.3 }); bola.position.y = 1.32; BRAZO_F.add(v, bola); }
const texFreno = lienzo(256, 96, (g, w, h) => { g.fillStyle = '#d9332f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRENO', w / 2, h / 2 + 4); });
{ const cartel = plano(0.8, 0.3, new THREE.MeshStandardMaterial({ map: texFreno })); cartel.position.set(0, 0.15, 0.31); FRENO.add(cartel); }
function freno(k) { BRAZO_F.rotation.x = lerp(-0.55, 0.75, k); }
// vejiga con cara y su válvula
const VEJIGA = new THREE.Group(); scene.add(VEJIGA); VEJIGA.position.set(VX, 0, 0);
const vejMat = new THREE.MeshStandardMaterial({ color: '#f6c34a', roughness: 0.35, emissive: '#ff2020', emissiveIntensity: 0 });
const VEJ = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), vejMat); VEJ.castShadow = true; VEJ.position.y = 2.0; VEJIGA.add(VEJ);
{ const t = cilindro(0.18, 0.18, 0.9, '#e7a83a'); t.position.y = 0.6; const valv = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 12, 28), mat('#d9332f')); valv.rotation.x = PI / 2; valv.position.y = 0.55; VEJIGA.add(t, valv); }
const caraVej = carita(VEJIGA, 0, 2.05, 1.12, 2.6);
function vejiga(lleno, apriete, t) { const p = apriete * (0.5 + 0.5 * Math.sin(t * 18)); const s = lerp(0.85, 1.2, lleno); VEJ.scale.set(s * (1 - 0.08 * p), s * (1.05 + 0.1 * p), s * (1 - 0.08 * p)); caraVej.cab.position.y = 2.0 + (s - 1) * 0.9; caraVej.cab.position.z = 0.25 + s * 0.88; vejMat.emissiveIntensity = apriete * 0.35 * (0.6 + 0.4 * Math.sin(t * 14)); }
// ---------- perro de Pavlov (x = 200) ----------
const PVX = 200; { const p = plano(40, 40, '#1e2a66'); p.rotation.x = -PI / 2; p.position.x = PVX; scene.add(p); const aro = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.25, 64), new THREE.MeshBasicMaterial({ color: '#59d2ff' })); aro.rotation.x = -PI / 2; aro.position.set(PVX, 0.01, 0); scene.add(aro); }
const PERRO = new THREE.Group(); scene.add(PERRO); PERRO.position.set(PVX - 0.4, 0, 0.3);
const COLA = new THREE.Group(), CAB_P = new THREE.Group();
{ const pel = '#d9a066', cuerpo = esfera(0.5, pel); cuerpo.scale.set(1.5, 0.85, 0.85); cuerpo.position.y = 0.8; PERRO.add(cuerpo);
  [[-0.5, 0.25], [-0.5, -0.25], [0.5, 0.25], [0.5, -0.25]].forEach(([x, z]) => { const pa = cilindro(0.1, 0.09, 0.55, pel); pa.position.set(x, 0.3, z); PERRO.add(pa); });
  CAB_P.position.set(0.78, 1.25, 0); PERRO.add(CAB_P); const cab = esfera(0.36, pel); CAB_P.add(cab); const hoc = esfera(0.2, '#f0c690'); hoc.scale.set(1.3, 0.85, 0.9); hoc.position.set(0.3, -0.1, 0); CAB_P.add(hoc);
  const nar = esfera(0.07, '#2a1a12'); nar.position.set(0.55, -0.04, 0); CAB_P.add(nar);
  [-1, 1].forEach(s => { const o = esfera(0.045, '#1d1b24', { roughness: 0.2 }); o.position.set(0.24, 0.1, s * 0.17); CAB_P.add(o); const or = esfera(0.17, '#94582c'); or.scale.set(0.5, 1.2, 0.5); or.position.set(-0.05, 0.05, s * 0.33); or.rotation.x = s * 0.3; CAB_P.add(or); });
  COLA.position.set(-0.72, 1.0, 0); const c = cilindro(0.05, 0.03, 0.45, pel); c.position.y = 0.2; COLA.add(c); PERRO.add(COLA); }
const BOCA_P = esfera(0.09, '#8a2a2a'); BOCA_P.scale.set(1.2, 0.5, 1); BOCA_P.position.set(0.38, -0.2, 0); CAB_P.add(BOCA_P);
const CAMPANA = new THREE.Group(); scene.add(CAMPANA); CAMPANA.position.set(PVX + 1.6, 0, -0.3);
{ const poste = cilindro(0.04, 0.04, 2.6, '#6b4a2a'); poste.position.y = 1.3; const brazoC = caja(0.8, 0.06, 0.06, '#6b4a2a'); brazoC.position.set(-0.35, 2.6, 0); CAMPANA.add(poste, brazoC); }
const BADAJO = new THREE.Group(); BADAJO.position.set(-0.7, 2.57, 0); CAMPANA.add(BADAJO);
{ const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 0.42, 28, 1, true), mat('#ffcc3a', { metalness: 0.7, roughness: 0.25, side: THREE.DoubleSide })); cuerpo.position.y = -0.25; const top = esfera(0.1, '#ffcc3a', { metalness: 0.7, roughness: 0.25 }); top.position.y = -0.05; const bol = esfera(0.06, '#a07a20'); bol.position.y = -0.48; BADAJO.add(cuerpo, top, bol); }
const PLATO = new THREE.Group(); scene.add(PLATO); PLATO.position.set(PVX + 0.75, 0, 0.6);
{ const pl = cilindro(0.38, 0.3, 0.14, '#3f8cff'); pl.position.y = 0.07; PLATO.add(pl); const r = azar(4); for (let i = 0; i < 9; i++) { const c = esfera(0.07, '#a0522d'); c.position.set((r() - 0.5) * 0.45, 0.17, (r() - 0.5) * 0.45); PLATO.add(c); } }
// ---------- escáner (x = 250) ----------
const EX = 250; { const p = plano(40, 40, '#dfe6ee'); p.rotation.x = -PI / 2; p.position.x = EX; scene.add(p); const pared = caja(30, 7, 0.3, '#b9cde0'); pared.position.set(EX, 3.5, -3); scene.add(pared); }
const ESCANER = new THREE.Group(); scene.add(ESCANER); ESCANER.position.set(EX, 0, 0);
{ const aro = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.45, 24, 60), mat('#f4f6fa', { roughness: 0.3 })); aro.position.set(0, 1.5, -0.6); aro.castShadow = true;
  const luz = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 60), mat('#59d2ff', { emissive: '#59d2ff', emissiveIntensity: 1.2 })); luz.position.set(0, 1.5, -0.15);
  const camilla = caja(0.9, 0.18, 3.2, '#e9edf3'); camilla.position.set(0, 0.95, 1.2); const pie = caja(0.6, 0.86, 1.2, '#c9d1de'); pie.position.set(0, 0.43, 2.0);
  ESCANER.add(aro, luz, camilla, pie); }
const PACIENTE = persona({ camisa: '#9fdcff', pelo: '#2a1a10' }); scene.add(PACIENTE);

const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ['¿Por qué te dan *más ganas* de orinar justo cuando *llegas a tu puerta?*', 'Llevas *una hora* aguantando, *tranquilo.*', 'Pero sacas *la llave…* y de pronto *ya no puedes más.*',
  'No es *casualidad.* Tiene *nombre:*', '*Síndrome de la llave* en la puerta.', 'Y empieza *dentro de tu cabeza.*', 'Tu *vejiga* no decide sola cuándo *vaciarse.*',
  'Le pide *permiso* a tu *cerebro.*', 'Y el cerebro la tiene con el *freno puesto.*', 'Si este dato te sorprendió, *sígueme.* Lo que viene es *mejor.*',
  '¿Te acuerdas del *perro de Pavlov?*', 'Sonaba una *campana,* le daban *comida…*', '…y al final se le hacía *agua la boca* solo con oír *la campana.*',
  'A ti te pasó *lo mismo.*', 'Durante *años,* llegaste a casa… y fuiste *al baño.*', '*Puerta, baño.* *Puerta, baño.*', 'Hasta que tu cerebro aprendió: *puerta significa baño.*',
  'Entonces, apenas ves *tu puerta…*', '…suelta el *freno* antes de tiempo.', 'Y la vejiga *se aprieta,* aunque todavía *no hayas entrado.*',
  'En la *Universidad de Pittsburgh* lo vieron en un *escáner:*', 'a personas con este problema les mostraron *fotos* de los lugares que les *daban ganas…*',
  '…y su cerebro *se activaba distinto,* solo con ver *la foto.*', '¿El truco? *Rompe la costumbre.*', 'Al llegar, *no corras* al baño.', '*Respira,* deja las *llaves,* guarda tus *cosas.*',
  'Así le enseñas a tu cerebro que puerta *ya no significa baño.*', 'Si te pasa *muy seguido,* coméntalo con *tu médico.*', '*Día 1* contándote lo que pasa *dentro de tu cuerpo.*',
  '*Sígueme.* Porque la próxima vez que *llegues a casa…* te vas a *preguntar:*'];
const HABLADO = { '1': 3 };

function palabras(marcado) {
  const out = []; let oro = false;
  marcado.split(/(\*)/).forEach(tr => { if (tr === '*') oro = !oro; else tr.split(/\s+/).filter(Boolean).forEach(p => out.push({ txt: p, oro })); });
  for (let i = out.length - 2; i >= 0; i--) if (/^[¿¡…"]+$/.test(out[i].txt)) { out[i + 1].txt = out[i].txt + out[i + 1].txt; out.splice(i, 1); }
  return out;
}
const TROZOS = (() => {
  const out = [];
  T.lineas.forEach((l, i) => {
    const ps = palabras(SUBS[i]), peso = ps.map(p => HABLADO[p.txt.replace(/[^\d.]/g, '').replace(/\.$/, '')] || p.txt.replace(/[^\p{L}\d]/gu, '').length + 2), tot = peso.reduce((a, b) => a + b, 0);
    let acc = 0; ps.forEach((p, j) => { p.t = l.ini + (l.fin - l.ini) * acc / tot; acc += peso[j]; });
    let cur = [];
    ps.forEach((p, j) => { cur.push(p); const sig = ps[j + 1], largo = cur.map(q => q.txt).join(' ').length;
      if (!sig || /[,.:;…?!]["»]?$/.test(p.txt) || cur.length >= 3 || largo + sig.txt.length + 1 > 17) { out.push({ ps: cur, ini: cur[0].t }); cur = []; } });
  });
  out.forEach((c, k) => (c.fin = out[k + 1] ? out[k + 1].ini : T.dur));
  return out;
})();
function subtitulo(t) {
  if (t > T.lineas.at(-1).fin + 0.35) return;                       // el final queda limpio, igual que el primer cuadro (loop)
  const c = TROZOS.find(c => t >= c.ini - 0.03 && t < c.fin - 0.03); if (!c) return;
  const TAM = 84; ui.font = `800 ${TAM}px Poppins`; ui.letterSpacing = '1px';
  const esp = ui.measureText(' ').width, txt = c.ps.map(p => p.txt.toUpperCase()), ws = txt.map(s => ui.measureText(s).width), ancho = ws.reduce((a, b) => a + b, 0) + esp * (txt.length - 1);
  const k = prog(t, c.ini - 0.03, c.ini + 0.12), esc = lerp(0.72, 1, rebote(k)) * Math.min(1, 980 / ancho);
  ui.save(); ui.translate(W / 2, 1440); ui.scale(esc, esc); ui.textBaseline = 'middle'; ui.textAlign = 'left'; ui.lineJoin = 'round';
  let x = -ancho / 2;
  txt.forEach((s, i) => {
    ui.shadowColor = 'rgba(0,0,0,0.55)'; ui.shadowBlur = 18; ui.shadowOffsetY = 6; ui.lineWidth = 17; ui.strokeStyle = '#141018'; ui.strokeText(s, x, 0);
    ui.shadowColor = 'transparent'; ui.fillStyle = c.ps[i].oro ? AMA : BLANCO; ui.fillText(s, x, 0); x += ws[i] + esp;
  });
  ui.restore(); ui.letterSpacing = '0px';
}
// píldora superior (como «no es negocio»): partes = [[texto, color, tamaño], …]
function pildora(t, t0, partes, { cy = 430, hasta = 1e9, cx = W / 2 } = {}) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), esc = lerp(0.55, 1, rebote(k));
  const ws = partes.map(([s, , tam]) => { ui.font = `800 ${tam}px Poppins`; return ui.measureText(s).width; }), sep = 22, w = ws.reduce((a, b) => a + b, 0) + sep * (partes.length - 1) + 80, h = Math.max(...partes.map(p => p[2])) * 1.45;
  ui.save(); ui.translate(cx, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 10; rect(-w / 2, -h / 2, w, h, 26); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  let x = -w / 2 + 40; ui.textBaseline = 'alphabetic'; ui.textAlign = 'left';
  partes.forEach(([s, col, tam], i) => { ui.font = `800 ${tam}px Poppins`; ui.fillStyle = col; ui.fillText(s, x, tam * 0.36); x += ws[i] + sep; });
  ui.restore();
}
// contador (como «200 POLICÍAS»): número grande y etiqueta abajo; puede contar de «de» a «a»
function contador(t, t0, { de, a, etiqueta, color = '#fff4d8', cy = 430, dur = 0.7, hasta = 1e9, sufijo = '', dec = 0 }) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), v = de === undefined ? a : lerp(de, a, suave(prog(t, t0 + 0.15, t0 + 0.15 + dur))), esc = lerp(0.55, 1, rebote(k));
  const val = typeof a === 'string' ? a : (dec ? v.toFixed(dec).replace('.', ',') : miles(v)) + sufijo;
  ui.font = '800 150px Poppins'; const wn = ui.measureText(val).width; ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; const we = ui.measureText(etiqueta).width; ui.letterSpacing = '0px';
  const w = Math.max(wn, we) + 90, h = 250;
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.5)'; ui.shadowBlur = 36; ui.shadowOffsetY = 12; rect(-w / 2, -h / 2, w, h, 30); ui.fillStyle = 'rgba(32,26,46,0.92)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.font = '800 150px Poppins'; ui.fillStyle = color; ui.fillText(val, 0, -22);
  ui.font = '800 40px Poppins'; ui.letterSpacing = '4px'; ui.fillStyle = 'rgba(255,255,255,0.85)'; ui.fillText(etiqueta, 0, 82); ui.letterSpacing = '0px';
  ui.restore();
}
// globo de diálogo blanco sobre la cabeza de un personaje
function globo(t, t0, texto, p, { hasta = 1e9, color = '#2a2438', tam = 64, dy = 0.42 } = {}) {
  if (t < t0 || t > hasta) return;
  let [x, y] = pantalla(cabeza3D(p, dy)); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6;
  x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 720, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4);
  ui.restore();
}
// chips que orbitan alrededor de un punto 3D (los números «pegados» al ancla)
function orbita(t, t0, P, numeros, color) {
  if (t < t0) return; const [cx, cy] = pantalla(P);
  numeros.forEach((n, i) => { const a = (t - t0) * 1.3 + i * 6.283 / numeros.length, k = prog(t, t0 + i * 0.12, t0 + i * 0.12 + 0.3), R = 250 * rebote(k);
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.55 - 60; ui.save(); ui.globalAlpha = clamp(k * 3); ui.font = '800 46px Poppins'; const w = ui.measureText(n).width + 44;
    ui.shadowColor = 'rgba(30,10,40,0.35)'; ui.shadowBlur = 16; rect(x - w / 2, y - 34, w, 68, 34); ui.fillStyle = '#ffffff'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(n, x, y + 2); ui.restore(); });
}
// hoja con la cuenta
function hoja(t, t0, filas) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k));
  ui.save(); ui.translate(W / 2, 520); ui.rotate(-0.04); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 30; ui.shadowOffsetY = 12; rect(-330, -230, 660, 460, 24); ui.fillStyle = '#fffaf0'; ui.fill(); ui.shadowColor = 'transparent';
  ui.strokeStyle = 'rgba(90,140,220,0.35)'; ui.lineWidth = 3; for (let i = 0; i < 6; i++) { ui.beginPath(); ui.moveTo(-300, -150 + i * 72); ui.lineTo(300, -150 + i * 72); ui.stroke(); }
  filas.forEach(([izq, der, color], i) => { if (t < t0 + 0.25 + i * 0.32) return; const y = -175 + i * 72;
    if (izq === '—') { ui.strokeStyle = '#2f3a59'; ui.lineWidth = 6; ui.beginPath(); ui.moveTo(-280, y + 10); ui.lineTo(280, y + 10); ui.stroke(); return; }
    ui.font = `800 ${i === filas.length - 1 ? 62 : 46}px Poppins`; ui.fillStyle = color || '#2f3a59'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(izq, -280, y); ui.textAlign = 'right'; ui.fillText(der, 280, y); });
  ui.restore();
}
// lista de pasos ✓
function lista(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 360 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = VERDE; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.strokeStyle = '#20301a'; ui.lineWidth = 8; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(-w / 2 + 44, 0); ui.lineTo(-w / 2 + 55, 12); ui.lineTo(-w / 2 + 73, -10); ui.stroke();
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}


// ---------- 2D extra ----------
function insignia(t, txt, color = AMA) {
  ui.font = '800 46px Poppins'; const w = ui.measureText(txt).width + 56;
  ui.save(); ui.shadowColor = 'rgba(0,0,0,0.4)'; ui.shadowBlur = 18; rect(56, 262, w, 76, 22); ui.fillStyle = 'rgba(32,26,46,0.88)'; ui.fill(); ui.shadowColor = 'transparent';
  ui.fillStyle = color; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(txt, 84, 302); ui.restore();
}
function alarmaUI(t, f) {
  if (f <= 0.01) return; const pul = 0.55 + 0.45 * Math.sin(t * 14);
  const g = ui.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.75); g.addColorStop(0, 'rgba(255,0,20,0)'); g.addColorStop(1, `rgba(255,0,20,${0.6 * f * pul})`);
  ui.fillStyle = g; ui.fillRect(0, 0, W, H);
}
function tinte(f, c = '255,170,60') { if (f <= 0) return; const g = ui.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.7); g.addColorStop(0, `rgba(${c},${0.1 * f})`); g.addColorStop(1, `rgba(60,30,0,${0.55 * f})`); ui.fillStyle = g; ui.fillRect(0, 0, W, H); }
function sintomas(t, items) {
  items.forEach(([t0, txt], i) => { if (t < t0) return; const k = prog(t, t0, t0 + 0.25), esc = lerp(0.6, 1, rebote(k)), y = 560 + i * 118;
    ui.save(); ui.translate(W / 2, y); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.font = '800 56px Poppins'; const w = ui.measureText(txt).width + 160;
    ui.shadowColor = 'rgba(30,10,40,0.45)'; ui.shadowBlur = 26; ui.shadowOffsetY = 8; rect(-w / 2, -48, w, 96, 26); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
    ui.fillStyle = ROJO; ui.beginPath(); ui.arc(-w / 2 + 58, 0, 28, 0, 7); ui.fill(); ui.fillStyle = '#fff'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('!', -w / 2 + 58, 3);
    ui.fillStyle = '#ffffff'; ui.textAlign = 'left'; ui.fillText(txt, -w / 2 + 104, 3); ui.restore(); });
}
function zzz(t, P) { const [x, y] = pantalla(P); for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI); ui.font = `800 ${50 + u * 40}px Poppins`; ui.fillStyle = '#e9f3ff'; ui.strokeStyle = '#1b2440'; ui.lineWidth = 10; ui.textAlign = 'center';
  ui.strokeText('Z', x + 40 + u * 90, y - 40 - u * 220); ui.fillText('Z', x + 40 + u * 90, y - 40 - u * 220); ui.restore(); } }
function destellos(t, t0, P, n = 9, R = 260) {
  if (t < t0) return; const [cx, cy] = pantalla(P), r = azar(5);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, d = R * (0.4 + r() * 0.6), u = ((t - t0) * (0.8 + r()) + r()) % 1, s = Math.sin(u * PI) * (18 + r() * 22);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8; ui.save(); ui.translate(x, y); ui.rotate(u * 2); ui.fillStyle = i % 2 ? AMA : '#ffffff'; ui.beginPath();
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? s * 0.28 : s; ui.lineTo(Math.cos(k * PI / 4) * rr, Math.sin(k * PI / 4) * rr); } ui.fill(); ui.restore(); }
}
function confeti(t, t0) {
  if (t < t0) return; const r = azar(13), col = [AMA, VERDE, ROJO, '#59d2ff', '#ff8ad8', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x0 = r() * W, v = 380 + r() * 420, y = -60 + ((t - t0) * v + r() * 300), a = (t - t0) * (3 + r() * 5) + r() * 6; if (y > H + 40) continue;
    ui.save(); ui.translate(x0 + Math.sin(a) * 30, y); ui.rotate(a); ui.scale(1, Math.cos(a * 1.3)); ui.fillStyle = col[i % 6]; ui.fillRect(-11, -6, 22, 12); ui.restore(); }
}
function camara(pos, obj, fov = 40) { cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...obj); cam.fov = fov; cam.updateProjectionMatrix(); }
let TT = 0; const C = (p, o = {}) => cara(p, TT, o);
const DUR = T.dur;
function base() {
  scene.background = FONDO_TARDE; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0xa0506a); luces(0, 0);
  OBR.forEach(p => { p.visible = false; p.rotation.order = 'XYZ'; }); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(PJ, 0, 2); LLAVE.visible = false; LLAVE_M.visible = false; PACIENTE.visible = false;
  cara(caraCer, 0, { boca: 'feliz' }); cara(caraVej, 0, { boca: 'feliz' }); freno(0); vejiga(0.5, 0, 0); CEREBRO.position.x = CX - 1.2;
  PERRO.rotation.set(0, 0, 0); CAB_P.rotation.set(0, 0, 0); COLA.rotation.set(0, 0, 0); BADAJO.rotation.set(0, 0, 0); PLATO.visible = true; BOCA_P.scale.set(1.2, 0.5, 1);
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function enSala(cx, t) { luces(cx, 0); celulas(t, cx); scene.background = FONDO_ESTUDIO; }
// baile de «me hago»: piernas cruzadas, rebote, manos abajo
function aguanta(p, t, f = 1) { const s = Math.sin(t * 13); p.piernas[0].rotation.z = 0.22 * f; p.piernas[1].rotation.z = -0.22 * f; p.position.y += Math.abs(s) * 0.07 * f; p.rotation.z = s * 0.05 * f;
  brazo(p, 0, 0.25, -0.55 * f); p.cab.rotation.z = Math.sin(t * 6.5) * 0.1 * f; }
function urgencia(t, v, { x = 960, y0 = 1180, alto = 470, a = 1 } = {}) {
  if (a <= 0) return; v = clamp(v); ui.save(); ui.globalAlpha = a;
  ui.shadowColor = 'rgba(0,0,0,0.45)'; ui.shadowBlur = 20; rect(x - 40, y0 - alto - 10, 80, alto + 20, 40); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  const col = v < 0.5 ? `rgb(${lerp(110, 255, v * 2)},220,90)` : `rgb(255,${lerp(220, 70, (v - 0.5) * 2)},70)`;
  const h = Math.max(24, (alto - 8) * v); rect(x - 28, y0 - h + 2, 56, h - 4, 28); ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = v > 0.85 ? 30 + 20 * Math.sin(t * 16) : 10; ui.fill(); ui.shadowBlur = 0;
  ui.font = '800 30px Poppins'; ui.fillStyle = '#ffffff'; ui.textAlign = 'center'; ui.letterSpacing = '3px'; ui.fillText('URGENCIA', x - 8, y0 + 50); ui.letterSpacing = '0px'; ui.restore();
}
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 64 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 700, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
function babas(t, t0, P) { if (t < t0) return; const [x, y] = pantalla(P); for (let i = 0; i < 4; i++) { const u = ((t - t0) * 1.1 + i / 4) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI); ui.fillStyle = '#9fe0ff'; ui.beginPath(); ui.ellipse(x + (i - 1.5) * 14, y + u * 140, 9, 14, 0, 0, 7); ui.fill(); ui.restore(); } }
function ondasCampana(t, t0, P) { if (t < t0) return; const [x, y] = pantalla(P); for (let i = 0; i < 3; i++) { const u = ((t - t0) * 1.6 + i / 3) % 1; ui.save(); ui.globalAlpha = 1 - u; ui.strokeStyle = AMA; ui.lineWidth = 10; ui.lineCap = 'round';
  [-1, 1].forEach(s => { ui.beginPath(); ui.arc(x, y, 60 + u * 140, s > 0 ? -0.6 : PI - 0.6 + 0.0, s > 0 ? 0.6 : PI + 0.6); ui.stroke(); }); ui.restore(); } }
function fotoPuerta(t, t0, cx, cy, s = 1) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)) * s; ui.save(); ui.translate(cx, cy); ui.rotate(-0.06); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(0,0,0,0.5)'; ui.shadowBlur = 30; ui.fillStyle = '#ffffff'; ui.fillRect(-170, -210, 340, 400); ui.shadowColor = 'transparent'; ui.fillStyle = '#e8a07a'; ui.fillRect(-150, -190, 300, 300);
  ui.fillStyle = '#6b3f22'; ui.fillRect(-62, -120, 124, 230); ui.fillStyle = '#a8673a'; ui.fillRect(-52, -110, 104, 220); ui.fillStyle = '#ffd35a'; ui.beginPath(); ui.arc(30, 0, 9, 0, 7); ui.fill();
  ui.fillStyle = '#2a2438'; ui.font = '800 34px Poppins'; ui.textAlign = 'center'; ui.fillText('TU PUERTA', 0, 160); ui.restore(); }
// toma del primer y último cuadro: el protagonista en su puerta, aguantando
const P0 = [[1.3, 1.75, 8.8], [0.5, 1.2, 0.3], 40];
function enPuerta(t, fase, k = 0) { PJ.position.set(0.95, 0, 0.75); PJ.rotation.set(0, -0.28, 0); aguanta(PJ, fase, 1); C(PJ, { boca: 'recta', cejas: 1, ojos: 1.15 }); brazo(PJ, 1, 0.35, -0.9); LLAVE.visible = true;
  camara([lerp(P0[0][0], 1.0, k), lerp(P0[0][1], 1.65, k), lerp(P0[0][2], 7.8, k)], P0[1], P0[2]); }
const ESCENAS = [
  { desde: 0, nombre: '1 · En la puerta, a punto', dibuja(t, a) { enPuerta(t, t, suave(prog(t, 0, a.fin)));
      pildora(t, 0.35, [['¿POR QUÉ', BLANCO, 62], ['JUSTO AL LLEGAR?', AMA, 62]], { cy: 400 }); urgencia(t, 0.86 + 0.05 * Math.sin(t * 9)); } },
  { desde: 1, nombre: '2 · Una hora aguantando', dibuja(t, a) { const k = prog(t, a.ini, a.fin), x = lerp(-6.5, -2.2, k); PJ.position.set(x, 0, 1.0); PJ.rotation.y = PI / 2; camina(PJ, t, 0.8); C(PJ, { boca: 'feliz' });
      camara([x + 0.4, 1.7, 8.4], [x + 0.6, 1.15, 0.4], 40); contador(t, L(1).ini + 0.1, { a: '1 HORA', etiqueta: 'AGUANTANDO', color: VERDE, cy: 430 }); urgencia(t, 0.3 + 0.03 * Math.sin(t * 3)); } },
  { desde: 2, nombre: '3 · Saca la llave y explota', dibuja(t, a) { const k = prog(t, a.ini, a.fin), sube = suave(prog(t, L(2).ini + 1.4, L(2).ini + 1.9));
      PJ.position.set(0.95, 0, 0.75); PJ.rotation.y = -0.28; LLAVE.visible = t > L(2).ini + 0.5; brazo(PJ, 1, 0.35, -0.9 * suave(prog(t, L(2).ini + 0.2, L(2).ini + 0.7)));
      if (sube > 0.3) { aguanta(PJ, t, sube); C(PJ, { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 }); } else C(PJ, { boca: 'feliz' });
      camara([lerp(1.4, 1.0, k), 1.7, lerp(8.4, 7.4, k)], [0.6, 1.2, 0.3], 40); urgencia(t, lerp(0.3, 0.97, sube) + 0.02 * Math.sin(t * 12));
      if (sube > 0.5) pildora(t, L(2).ini + 1.6, [['¡YA NO', BLANCO, 84], ['PUEDO MÁS!', ROJO, 84]], { cy: 420 }); } },
  { desde: 3, nombre: '4 · Tiene nombre', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); enPuerta(t, t); camara([lerp(2.4, 2.0, k), lerp(1.6, 1.45, k), lerp(4.4, 3.8, k)], [0.55, 1.2, 0.2], 40);
      pildora(t, L(3).ini + 0.2, [['NO ES', BLANCO, 70], ['CASUALIDAD', AMA, 70]], { cy: 400, hasta: L(4).ini - 0.05 });
      pildora(t, L(4).ini, [['SÍNDROME DE LA', BLANCO, 66]], { cy: 360 }); pildora(t, L(4).ini + 0.35, [['LLAVE EN LA PUERTA', AMA, 70]], { cy: 480 }); urgencia(t, 0.9); } },
  { desde: 5, nombre: '5 · Dentro de tu cabeza (zoom)', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); enPuerta(t, t); const cab = cabeza3D(PJ, -0.3);
      camara([lerp(1.3, cab.x + 0.05, k), lerp(1.7, cab.y + 0.02, k), lerp(7.0, cab.z + 0.45, k)], [cab.x, cab.y, cab.z], lerp(40, 30, k));
      pildora(t, L(5).ini + 0.25, [['DENTRO DE', BLANCO, 70], ['TU CABEZA', AMA, 70]], { cy: 400 }); } },
  { desde: 6, nombre: '6 · La vejiga pide permiso', dibuja(t, a) { enSala(VX, t); const k = prog(t, a.ini, a.fin); vejiga(0.55, 0, t);
      C(caraVej, t > L(7).ini ? { boca: 'o', alza: 1 } : { boca: 'feliz' }); const p = OBR[1]; rp(p, VX + 1.25, 1.35, -0.6); C(p, { boca: 'feliz' }); brazo(p, 0, 0.3, -1.0);
      camara([VX + lerp(0.6, 0.3, k), 2.6, lerp(10.2, 9.4, k)], [VX + 0.3, 1.7, 0.3], 44);
      pildora(t, L(6).ini + 0.1, [['TU', BLANCO, 72], ['VEJIGA', AMA, 72]], { cy: 400, hasta: L(7).ini - 0.05 });
      pildora(t, L(7).ini, [['PIDE', BLANCO, 72], ['PERMISO', AMA, 72]], { cy: 400 }); globoP(t, L(7).ini + 0.4, '¿PUEDO?', new THREE.Vector3(VX, 3.7, 0.5)); } },
  { desde: 8, nombre: '7 · El freno puesto', dibuja(t, a) { enSala(CX, t); const k = prog(t, a.ini, a.fin); freno(0); C(caraCer, { boca: 'recta', cejas: -0.6 });
      const p = OBR[0]; rp(p, CX + 1.6, 1.85, PI); brazo(p, 0, 0.2, -2.3); brazo(p, 1, 0.2, -2.3); p.rotation.x = -0.12; C(p, { boca: 'recta', cejas: -1 });
      camara([CX + lerp(0.9, 0.5, k), 2.9, lerp(11.2, 10.4, k)], [CX + 0.2, 2.0, 0.6], 44); pildora(t, L(8).ini + 0.2, [['FRENO', ROJO, 80], ['PUESTO', BLANCO, 80]], { cy: 400 });
      globoP(t, L(8).ini + 0.5, '¡TODAVÍA NO!', new THREE.Vector3(CX - 1.2, 4.1, 0.4), { tam: 56 }); } },
  { desde: 9, nombre: '8 · CTA sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(-2.6, 0, 1.2); PJ.rotation.y = 0.1; saluda(PJ, t); C(PJ, { boca: 'feliz', habla: t < L(9).fin - 0.2 });
      camara([-2.6 + lerp(-0.3, 0.2, k), 1.8, lerp(7.8, 7.0, k)], [-2.6, 1.3, 0.4], 40);
      pildora(t, L(9).ini + 0.05, [['SÍGUEME', AMA, 110]], { cy: 380 }); pildora(t, L(9).ini + 1.6, [['LO QUE VIENE', BLANCO, 62], ['ES MEJOR', VERDE, 62]], { cy: 1240 }); } },
  { desde: 10, nombre: '9 · Pavlov', dibuja(t, a) { luces(PVX, 0); scene.background = FONDO_ESTUDIO; const k = prog(t, a.ini, a.fin); COLA.rotation.z = 0.6 + Math.sin(t * 14) * 0.35;
      const suena = t > L(11).ini && (t < L(11).ini + 1.2 || t > L(12).ini + 0.2); if (suena) BADAJO.rotation.z = Math.sin(t * 22) * 0.35;
      PLATO.visible = t > L(11).ini + 1.0 && t < L(12).ini; if (PLATO.visible) { CAB_P.rotation.z = -0.35; }
      if (t > L(12).ini + 0.6) { CAB_P.rotation.z = 0.15 * Math.sin(t * 2); BOCA_P.scale.set(1.2, 1.2, 1); }
      camara([PVX + lerp(0.8, 0.5, k), 2.3, lerp(10.0, 9.2, k)], [PVX + 0.5, 1.2, 0], 42);
      pildora(t, L(10).ini + 0.1, [['EL PERRO DE', BLANCO, 66], ['PAVLOV', AMA, 66]], { cy: 400, hasta: L(12).ini + 0.5 });
      if (suena) ondasCampana(t, L(11).ini, new THREE.Vector3(PVX + 0.9, 2.3, -0.3)); babas(t, L(12).ini + 0.8, new THREE.Vector3(PVX + 0.78, 0.95, 0.35));
      pildora(t, L(12).ini + 0.6, [['REFLEJO', AMA, 70], ['CONDICIONADO', BLANCO, 70]], { cy: 400 }); } },
  { desde: 13, nombre: '10 · Puerta, baño, años', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA;
      const per = 2.4, u = ((t - a.ini) % per) / per, x = lerp(HX - 2.3, HX + 2.0, suave(clamp(u * 1.4))); PJ.position.set(x, 0, 0.9); PJ.rotation.y = PI / 2; if (u < 0.72) { camina(PJ, t, 1.2); aguanta(PJ, t, 0.4); C(PJ, { boca: 'o', cejas: 1 }); } else C(PJ, { boca: 'feliz', alza: 0.5 });
      camara([lerp(HX - 0.6, x, 0.6), 2.0, 8.6], [lerp(HX - 0.6, x, 0.6), 1.2, 0.4], 42); const anios = Math.min(10, 1 + Math.floor((t - L(14).ini) / per * 1.6));
      if (t < L(14).ini) pildora(t, L(13).ini + 0.1, [['A TI', BLANCO, 80], ['TAMBIÉN', AMA, 80]], { cy: 400 });
      else if (t < L(16).ini) contador(t, L(14).ini, { a: anios + (anios > 1 ? ' AÑOS' : ' AÑO'), etiqueta: 'PUERTA → BAÑO', color: AMA, cy: 430 });
      else pildora(t, L(16).ini + 0.3, [['PUERTA', BLANCO, 90], ['=', AMA, 90], ['BAÑO', AMA, 90]], { cy: 430 });
      if (t > L(15).ini && t < L(16).ini) pildora(t, L(15).ini, [[u < 0.5 ? 'PUERTA' : 'BAÑO', u < 0.5 ? BLANCO : AMA, 64]], { cy: 640 }); } },
  { desde: 17, nombre: '11 · Ve la puerta: suelta el freno', dibuja(t, a) {
      if (t < L(19).ini - 0.06) { enSala(CX, t); const k = prog(t, a.ini, L(19).ini), suelta = suave(prog(t, L(18).ini + 0.1, L(18).ini + 0.6)); freno(suelta);
        const p = OBR[0]; rp(p, CX + 1.6, 1.95, PI); brazo(p, 0, 0.2, -2.3 + suelta * 0.9); brazo(p, 1, 0.2, -2.3 + suelta * 0.9); C(p, suelta > 0.5 ? { boca: 'o', alza: 1 } : { boca: 'recta' });
        C(caraCer, suelta > 0.5 ? { boca: 'o', alza: 1, ojos: 1.2 } : { boca: 'feliz', alza: 0.5 }); camara([CX + lerp(0.9, 0.5, k), 2.9, lerp(11.0, 10.2, k)], [CX + 0.2, 2.0, 0.6], 44);
        fotoPuerta(t, L(17).ini + 0.2, 300, 560, 0.75); if (suelta > 0.3) pildora(t, L(18).ini + 0.3, [['FRENO', BLANCO, 76], ['SUELTO', ROJO, 76]], { cy: 400 }); }
      else { enSala(VX, t); const k = prog(t, L(19).ini, a.fin), ap = suave(prog(t, L(19).ini, L(19).ini + 0.5)); vejiga(0.75, ap, t); C(caraVej, { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 }); VEJIGA.position.x = VX + Math.sin(t * 40) * 0.03 * ap;
        camara([VX + lerp(0.3, 0.1, k), 2.5, lerp(9.6, 8.8, k)], [VX + 0.2, 1.8, 0.3], 44); alarmaUI(t, 0.7 * ap); pildora(t, L(19).ini + 0.3, [['SE', BLANCO, 80], ['APRIETA', ROJO, 80]], { cy: 400 }); urgencia(t, 0.97); } } },
  { desde: 20, nombre: '12 · Escáner en Pittsburgh', dibuja(t, a) { luces(EX, 0); scene.background = FONDO_ESTUDIO; const k = suave(prog(t, a.ini, a.fin)), entra = suave(prog(t, a.ini, a.ini + 1.6));
      const p = PACIENTE; p.visible = true; p.rotation.set(-PI / 2, 0, 0); p.position.set(EX, 1.3, lerp(3.4, 1.5, entra)); cara(p, t, { boca: 'recta' });
      camara([EX + lerp(4.0, 3.2, k), lerp(3.0, 2.7, k), lerp(8.6, 7.8, k)], [EX, 1.3, 0.6], 42);
      pildora(t, L(20).ini + 0.1, [['U. DE', BLANCO, 62], ['PITTSBURGH', AMA, 62]], { cy: 360 }); fotoPuerta(t, L(21).ini + 1.0, W / 2, 760);
      if (t > L(22).ini + 0.3) { destellos(t, L(22).ini + 0.3, new THREE.Vector3(EX, 1.3, -0.3), 12, 220); pildora(t, L(22).ini + 0.3, [['SE ACTIVA', BLANCO, 64], ['DISTINTO', AMA, 64]], { cy: 1240 }); } } },
  { desde: 23, nombre: '13 · El truco', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA; const k = suave(prog(t, a.ini, a.fin));
      PJ.position.set(HX - 0.9, 0, 1.0); PJ.rotation.y = 0.35; C(PJ, { boca: 'feliz', ojos: t > L(25).ini && t < L(25).ini + 1.0 ? 0.15 : 1 });
      if (t > L(25).ini + 0.8) { LLAVE_M.visible = true; LLAVE_M.position.set(HX - 0.6, 1.07, 0.5); LLAVE_M.rotation.set(-PI / 2, 0, 0.4); LLAVE_M.scale.setScalar(1.6); } else { LLAVE.visible = t > L(24).ini; brazo(PJ, 1, 0.2, -0.6); }
      const resp = t > L(25).ini && t < L(25).ini + 1.0; if (resp) { PJ.scale.set(1.04, 1.04, 1.04); brazo(PJ, 0, 0.5); brazo(PJ, 1, 0.5); }
      camara([HX + lerp(0.4, 0.0, k), 2.0, lerp(8.0, 7.2, k)], [HX - 0.5, 1.2, 0.5], 42);
      if (t < L(24).ini) pildora(t, L(23).ini + 0.1, [['ROMPE LA', BLANCO, 76], ['COSTUMBRE', AMA, 76]], { cy: 400 });
      else if (t < L(26).ini) lista(t, [[L(24).ini + 0.1, 'NO CORRAS AL BAÑO'], [L(25).ini + 0.1, 'RESPIRA'], [L(25).ini + 0.8, 'DEJA LAS LLAVES'], [L(25).ini + 1.6, 'GUARDA TUS COSAS']]);
      else pildora(t, L(26).ini + 0.2, [['PUERTA', BLANCO, 86], ['≠', ROJO, 86], ['BAÑO', AMA, 86]], { cy: 430 }); } },
  { desde: 27, nombre: '14 · Médico', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA; const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(HX - 0.9, 0, 1.0); PJ.rotation.y = 0.35; C(PJ, { boca: 'feliz' }); piensa(PJ, 0);
      camara([HX + lerp(0.0, -0.3, k), 2.0, lerp(7.2, 6.6, k)], [HX - 0.6, 1.3, 0.5], 42);
      pildora(t, L(27).ini + 0.1, [['¿TE PASA', BLANCO, 66], ['MUY SEGUIDO?', AMA, 66]], { cy: 380 }); pildora(t, L(27).ini + 1.1, [['CONSULTA', BLANCO, 66], ['A TU MÉDICO', VERDE, 66]], { cy: 510 }); } },
  { desde: 28, nombre: '15 · Día 1', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(-2.6, 0, 1.2); PJ.rotation.y = 0.1; celebra(PJ, t); C(PJ, { boca: 'o', alza: 1 });
      camara([-2.6 + lerp(0.3, -0.2, k), 1.8, lerp(7.8, 7.0, k)], [-2.6, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DENTRO DE TU CUERPO', color: AMA, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 29, nombre: '16 · Sígueme y vuelve a la puerta (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.25)); enPuerta(t, fase, k);
      const fuera = 1 - prog(t, L(29).fin - 0.2, L(29).fin + 0.25); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(29).ini + 0.05, [['SÍGUEME', AMA, 100]], { cy: 400 }); ui.restore(); }
      urgencia(fase, 0.86 + 0.05 * Math.sin(fase * 9), { a: prog(t, a.ini, a.ini + 0.6) }); } },
];

ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  TT = t; const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  base(); e.dibuja(t, e);
  composer.render();
  ui.clearRect(0, 0, W, H);
  const b = ui.createLinearGradient(0, H - 700, 0, H); b.addColorStop(0, 'rgba(20,10,30,0)'); b.addColorStop(1, 'rgba(20,10,30,0.35)'); ui.fillStyle = b; ui.fillRect(0, H - 700, W, 700);
  e.dibuja(t, e); subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.1); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,255,255,${(1 - f) * 0.35})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
