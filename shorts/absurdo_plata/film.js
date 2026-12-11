// Datos absurdos · Día 1 · Si tu hermano se come tu última galleta… (y la Luna)
// Humor absurdo con datos reales: cocina de juguete, cohete de cartón, el espacio y la Luna. Loop: el último cuadro es el primero.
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
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const texto = (w, h, f) => new THREE.MeshStandardMaterial({ map: lienzo(w, h, f), roughness: 0.6 });
const FONDO_CO = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#fff1c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- cocina (x = 0) ----------
const CO = new THREE.Group(); scene.add(CO);
{ const tex = lienzo(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f4ead8' : '#e86a5a'; g.fillRect(i * 64, j * 64, 64, 64); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 6); const p = plano(30, 16, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); p.rotation.x = -PI / 2; p.position.z = 5;
  const az = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#bfe6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a5d2cb'; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  az.wrapS = az.wrapT = THREE.RepeatWrapping; az.repeat.set(10, 2.5); const pared = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 0.3), new THREE.MeshStandardMaterial({ map: az, roughness: 0.6 })); pared.position.set(0, 3.5, -1.6); pared.receiveShadow = true;
  const mueble = caja(6, 1.0, 0.8, '#f6f0e6'); mueble.position.set(-0.5, 0.5, -1.05); const tope = caja(6.1, 0.08, 0.9, '#6b8ad8'); tope.position.set(-0.5, 1.04, -1.05);
  const alto = caja(4.2, 1.1, 0.5, '#f6f0e6'); alto.position.set(-0.8, 3.8, -1.3);
  [-2.4, -1.2, 0, 1.2].forEach(x => { const pu = caja(0.02, 0.6, 0.02, '#c9b89a'); pu.position.set(x + 0.4, 0.55, -0.64); CO.add(pu); });
  const vent = caja(1.8, 1.4, 0.1, '#bfe8ff', { emissive: '#9fd8ff', emissiveIntensity: 0.6 }); vent.position.set(2.2, 2.6, -1.44); const marco = caja(2.0, 1.6, 0.06, '#ffffff'); marco.position.set(2.2, 2.6, -1.47);
  const nev = caja(1.1, 2.5, 0.9, '#e9eef4'); nev.position.set(4.0, 1.25, -1.0); const man = caja(0.06, 0.6, 0.06, '#9aa3b2'); man.position.set(3.6, 1.6, -0.52);
  CO.add(p, pared, mueble, tope, alto, vent, marco, nev, man); }
// frasco de galletas y la galleta
const FRASCO = new THREE.Group(); scene.add(FRASCO); FRASCO.position.set(0.4, 1.08, -0.95);
{ const v = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })); v.position.y = 0.25;
  const t = cilindro(0.28, 0.28, 0.08, '#e86a5a'); t.position.y = 0.54; const et = plano(0.32, 0.14, texto(256, 110, (g, w, h) => { g.fillStyle = '#fff1c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a4a28'; g.font = '800 56px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GALLETAS', w / 2, h / 2 + 4); })); et.position.set(0, 0.25, 0.265);
  const migas = cilindro(0.22, 0.22, 0.02, '#c98a3a'); migas.position.y = 0.02; FRASCO.add(v, t, et, migas); }
const galletaG = () => { const g = new THREE.Group(); const b = cilindro(0.16, 0.16, 0.05, '#d9a05a'); b.rotation.x = PI / 2; g.add(b); for (let i = 0; i < 6; i++) { const ch = esfera(0.028, '#4a2e1a'); ch.position.set(Math.cos(i * 1.7) * 0.09, Math.sin(i * 2.3) * 0.09, 0.03); g.add(ch); } scene.add(g); return g; };
const GALLETA = galletaG(), GALLETA2 = galletaG();
// personajes
const YO = persona({ camisa: '#59b0ff' }); scene.add(YO);
const HNO = persona({ camisa: '#8be36b', pelo: '#2a1a10', escala: 0.82 }); scene.add(HNO);
const MAMA = persona({ camisa: '#ff7aa8', pelo: '#6a3a1a', escala: 1.05 }); scene.add(MAMA);
{ const moño = esfera(0.16, '#6a3a1a'); moño.position.set(0, 0.2, -0.22); MAMA.cab.add(moño); }
const POSTRE = new THREE.Group(); scene.add(POSTRE);
{ const pl = cilindro(0.3, 0.26, 0.04, '#ffffff'); const f = cilindro(0.2, 0.22, 0.2, '#f6d2a8'); f.position.y = 0.12; const c = cilindro(0.21, 0.21, 0.05, '#ff7aa8'); c.position.y = 0.24; const ce = esfera(0.06, '#e8343b'); ce.position.y = 0.32; POSTRE.add(pl, f, c, ce); }
// ---------- cohete de cartón ----------
const COH = new THREE.Group(); scene.add(COH);
const carton = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#c9935a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 3; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(0, i * 13); g.lineTo(w, i * 13); g.stroke(); }
  g.fillStyle = '#e8d07a'; g.fillRect(0, 110, w, 36); g.fillStyle = '#2a2438'; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.fillText('FRÁGIL · ESTE LADO ARRIBA', w / 2, 138); });
{ const mc = new THREE.MeshStandardMaterial({ map: carton, roughness: 0.9 }); const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.9), mc); cuerpo.position.y = 1.1; cuerpo.castShadow = true;
  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.8, 4), mc); nariz.position.y = 2.3; nariz.rotation.y = PI / 4; nariz.castShadow = true;
  [0, 1, 2, 3].forEach(i => { const a = caja(0.06, 0.6, 0.5, '#e8343b'); a.position.set(Math.cos(i * PI / 2) * 0.55, 0.5, Math.sin(i * PI / 2) * 0.55); a.rotation.y = -i * PI / 2; COH.add(a); });
  const ven = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 24), mat('#9aa3b2', { metalness: 0.5 })); ven.position.set(0, 1.35, 0.47); const cinta = caja(0.92, 0.1, 0.92, '#d8c08a'); cinta.position.y = 0.6;
  const tubo = cilindro(0.25, 0.32, 0.3, '#5a5a66'); tubo.position.y = 0.17; COH.add(cuerpo, nariz, ven, cinta, tubo); }
const LLAMA = new THREE.Group(); COH.add(LLAMA); LLAMA.position.y = -0.15;
{ const l1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 16), new THREE.MeshBasicMaterial({ color: '#ffb03a' })); l1.rotation.x = PI; l1.position.y = -0.5; const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 16), new THREE.MeshBasicMaterial({ color: '#fff4b0' })); l2.rotation.x = PI; l2.position.y = -0.3;
  const pl = new THREE.PointLight('#ffb03a', 8, 6, 1.5); pl.position.y = -0.6; LLAMA.add(l1, l2, pl); }
const MINIH = persona({ camisa: '#8be36b', pelo: '#2a1a10', escala: 0.5 }); COH.add(MINIH); MINIH.position.set(0, 0.42, 0.3); MINIH.piernas.forEach(p => (p.visible = false)); MINIH.brazos.forEach(p => (p.visible = false));
const HUMO = Array.from({ length: 14 }, () => { const m = esfera(1, '#f2f2f2', { roughness: 1 }); m.castShadow = false; scene.add(m); return m; });
// ---------- espacio (x = 200) y Luna (x = 300) ----------
const SX = 200, LX = 300;
const FONDO_ES = lienzo(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05061a'); gr.addColorStop(1, '#1a1040'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = azar(7); for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 1.6, 0, 7); g.fill(); } });
const texTierra = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#2f7fd8'; g.fillRect(0, 0, w, h); const r = azar(11); g.fillStyle = '#4fae5a'; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(r() * w, 40 + r() * (h - 80), 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 18 + r() * 40, 5 + r() * 8, 0, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); });
const TIERRA = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshStandardMaterial({ map: texTierra, roughness: 0.7 })); scene.add(TIERRA);
const texLuna = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, h); const r = azar(19); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 3 + r() * 18; g.fillStyle = 'rgba(120,115,110,0.45)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = 'rgba(240,238,232,0.4)'; g.beginPath(); g.arc(x - R * 0.2, y - R * 0.2, R * 0.7, 0, 7); g.fill(); } });
const LUNA = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshStandardMaterial({ map: texLuna, roughness: 0.95 })); scene.add(LUNA);
const SUELO_L = plano(60, 60, new THREE.MeshStandardMaterial({ map: (() => { const t = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b9b5ae'; g.fillRect(0, 0, w, h); const r = azar(23); for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, R = 4 + r() * 26; g.fillStyle = 'rgba(110,105,100,0.4)'; g.beginPath(); g.ellipse(x, y, R, R * 0.6, 0, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })(), roughness: 1 }));
SUELO_L.rotation.x = -PI / 2; SUELO_L.position.set(LX, 0, 0); scene.add(SUELO_L);
const TIERRA_C = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), new THREE.MeshStandardMaterial({ map: texTierra, roughness: 0.7, emissive: '#1a3a6a', emissiveIntensity: 0.3 })); scene.add(TIERRA_C);
const BANDERA = new THREE.Group(); scene.add(BANDERA); { const m = cilindro(0.03, 0.03, 1.6, '#d8d8d8'); m.position.y = 0.8; const b = plano(0.7, 0.45, texto(256, 160, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a05a'; g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.fill(); g.fillStyle = '#4a2e1a'; [[-20, -15], [25, 5], [-5, 25], [15, -25]].forEach(([a, c]) => { g.beginPath(); g.arc(w / 2 + a, h / 2 + c, 9, 0, 7); g.fill(); }); })); b.position.set(0.37, 1.35, 0); BANDERA.add(m, b); }

const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ['¿Sabías que si tu *hermano* se come tu *última galleta…*', '…lo más recomendable es decirle, con calma: *«la próxima me la compras tú»?*',
  'Y no meterlo en un *cohete de cartón…*', '…y lanzarlo *a la Luna.*', 'Para escapar de la Tierra, tendría que ir a unos *40.000 km por hora.*',
  'Y aun así, tardaría unos *3 días* en llegar.', 'A casi *400.000 km* de su galleta.', 'Allá pesaría *6 veces menos…*', '…pero seguiría *sin galletas.*',
  'Porque si no, lo más probable es que *mamá…*', '…te deje *sin postre* a ti.', '*Día 1* de datos que *nadie te pidió.* *Sígueme.*', 'Y la próxima vez que desaparezca una *galleta…* *acuérdate de esto:*'];
const HABLADO = { '1': 3, '3': 4, '6': 4, '40.000': 18, '400.000': 22 };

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
  scene.background = FONDO_CO; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0x8a7a9a); luces(0, 0); relleno.intensity = 0.6;
  OBR.forEach(p => (p.visible = false)); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(YO, 1.1, 0.3, -0.5); rp2(HNO, -0.4, 0.2, 0.4); MAMA.visible = false; POSTRE.visible = false; COH.visible = false; COH.position.set(0, 0, 0); COH.rotation.set(0, 0, 0); COH.scale.setScalar(1); LLAMA.visible = false;
  HUMO.forEach(h => (h.visible = false)); TIERRA.visible = LUNA.visible = SUELO_L.visible = TIERRA_C.visible = BANDERA.visible = false; GALLETA.visible = true; GALLETA2.visible = false; FRASCO.visible = true; cara(MINIH, 0, { boca: 'recta' });
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 60 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 650, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
// mano del hermano con la galleta a medio comer
function galletaEnMano(p, t) { brazo(p, 1, 0.25, -1.9 - 0.25 * Math.max(0, Math.sin(t * 4))); p.updateMatrixWorld(); const v = p.brazos[1].localToWorld(new THREE.Vector3(0, -0.62, 0.05)); GALLETA.position.copy(v); GALLETA.rotation.set(0, p.rotation.y, 0.3); }
const P0 = [[0.3, 1.9, 7.2], [0.2, 1.3, 0], 40];
function cocinaHook(t, fase, k) { HNO.rotation.y = 0.55; cara(HNO, fase, { boca: (fase % 1.2) < 0.6 ? 'o' : 'feliz', alza: 0.5 }); galletaEnMano(HNO, fase);
  YO.rotation.y = -0.7; cara(YO, fase, { boca: 'o', cejas: 1, alza: 1, ojos: 1.25 }); brazo(YO, 0, 0.5, -0.9);
  camara([lerp(P0[0][0], 0.1, k), lerp(P0[0][1], 1.8, k), lerp(P0[0][2], 6.4, k)], P0[1], P0[2]); }
function espacio() { scene.background = FONDO_ES; scene.fog = null; luces(SX, 0); cielo.intensity = 0.35; cielo.color.set(0xbfd0ff); cielo.groundColor.set(0x101030); sol.intensity = 2.8; relleno.intensity = 0.25; YO.visible = HNO.visible = false; FRASCO.visible = false; GALLETA.visible = false; }
function cohete(t, x, y, { escala = 1, llama = 1, incl = 0 } = {}) { COH.visible = true; COH.position.set(x, y, 0); COH.scale.setScalar(escala); COH.rotation.set(0, 0.25 + Math.sin(t * 1.3) * 0.08, incl + Math.sin(t * 7) * 0.015 * llama); LLAMA.visible = llama > 0; LLAMA.scale.set(1, llama * (0.85 + 0.3 * Math.abs(Math.sin(t * 23))), 1); }
const ESCENAS = [
  { desde: 0, nombre: '1 · ¿Mi galleta?', dibuja(t, a) { cocinaHook(t, t, suave(prog(t, 0, a.fin))); globoP(t, 0.6, '¿MI GALLETA?', cabeza3D(YO, 0.5)); pildora(t, 0.3, [['¿SABÍAS', BLANCO, 66], ['QUE…?', AMA, 66]], { cy: 400 }); } },
  { desde: 1, nombre: '2 · Lo recomendable', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); YO.rotation.y = -0.8; cara(YO, t, { boca: 'feliz', habla: t > L(1).ini + 1.9 && t < L(1).fin }); brazo(YO, 1, 0.4, -1.2);
      HNO.rotation.y = 0.6; cara(HNO, t, { boca: 'o', alza: 1, ojos: 1.2 }); galletaEnMano(HNO, 0);
      camara([lerp(1.6, 1.9, k), 1.85, lerp(5.0, 4.5, k)], [0.4, 1.45, 0.2], 40); pildora(t, L(1).ini + 0.2, [['LO', BLANCO, 70], ['RECOMENDABLE', VERDE, 70]], { cy: 400 });
      globoP(t, L(1).ini + 1.9, '¡LA PRÓXIMA ME LA COMPRAS TÚ!', cabeza3D(YO, 0.5), { tam: 46 }); } },
  { desde: 2, nombre: '3 · El cohete de cartón', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), s = rebote(prog(t, L(2).ini + 0.3, L(2).ini + 0.8)); HNO.visible = false; GALLETA.visible = false;
      cohete(t, -0.6, 0, { escala: Math.max(0.01, s) * 0.9, llama: 0 }); cara(MINIH, t, { boca: 'o', alza: 1, ojos: 1.3 });
      YO.rotation.y = -0.5; cara(YO, t, { boca: 'feliz', alza: 0.6 }); brazo(YO, 0, 0.3, -1.3); camara([lerp(0.6, 0.3, k), 2.1, lerp(7.6, 6.8, k)], [-0.2, 1.4, 0.2], 40);
      pildora(t, L(2).ini + 0.35, [['COHETE', AMA, 70], ['DE CARTÓN', BLANCO, 70]], { cy: 400 }); } },
  { desde: 3, nombre: '4 · ¡Despegue!', dibuja(t, a) { const u = prog(t, L(3).ini + 0.2, a.fin), y = 4 * u * u * 3; HNO.visible = false; GALLETA.visible = false;
      cohete(t, -0.6, y, { escala: 0.9, llama: 1 }); cara(MINIH, t, { boca: 'o', cejas: 1, alza: 1, ojos: 1.35 }); YO.rotation.y = -0.3; cara(YO, t, { boca: 'o', alza: 1 }); brazo(YO, 1, 2.6);
      HUMO.forEach((h, i) => { const r = azar(40 + i), v = (t * (0.6 + r() * 0.5) + r()) % 1; h.visible = u > 0; h.position.set(-0.6 + (r() - 0.5) * 2.4 * v, 0.2 + v * 0.6, (r() - 0.5) * 1.2 * v); h.scale.setScalar(0.15 + v * 0.55); });
      camara([0.3, 1.9 + y * 0.55, 7.2], [-0.4, 1.3 + y * 0.8, 0], 42); pildora(t, L(3).ini + 0.1, [['¡A LA', BLANCO, 74], ['LUNA!', AMA, 74]], { cy: 400 }); } },
  { desde: 4, nombre: '5 · 40.000 km/h · la Tierra se aleja', dibuja(t, a) { espacio(); const u = prog(t, a.ini, a.fin); TIERRA.visible = true; TIERRA.position.set(SX + 0.5, -5.5 - 6 * u, -6 - 10 * u); TIERRA.rotation.y = t * 0.1;
      cohete(t, SX, 0.6 + Math.sin(t * 2) * 0.05, { escala: 0.8, llama: 1.2, incl: -0.15 }); cara(MINIH, t, { boca: 'o', alza: 1, ojos: 1.3 });
      camara([SX + 2.4, 1.6, 5.6], [SX, 0.9, 0], 42); contador(t, L(4).ini + 1.4, { de: 0, a: 40000, etiqueta: 'KM POR HORA', color: AMA, cy: 430, dur: 1.4 }); } },
  { desde: 5, nombre: '6 · 3 días de viaje', dibuja(t, a) { espacio(); const u = prog(t, a.ini, L(7).ini); TIERRA.visible = true; TIERRA.position.set(SX - 3, -3, -30 - 40 * u); LUNA.visible = true; LUNA.position.set(SX + 2.5, 1.5, lerp(-60, -14, suave(u))); LUNA.rotation.y = t * 0.05;
      cohete(t, SX, 0.2, { escala: 0.7, llama: 1, incl: -0.5 }); cara(MINIH, t, { boca: t > L(6).ini ? 'triste' : 'recta', cejas: 1 });
      camara([SX - 1.6, 1.0, 5.2], [SX + 0.4, 0.5, -4], 44);
      if (t < L(6).ini) contador(t, L(5).ini + 0.8, { a: '3 DÍAS', etiqueta: 'DE VIAJE', color: '#9fd8ff', cy: 430 }); else contador(t, L(6).ini + 0.2, { de: 0, a: 384400, etiqueta: 'KM DE SU GALLETA', color: AMA, cy: 430, dur: 1.4 }); } },
  { desde: 7, nombre: '7 · En la Luna: 6 veces menos', dibuja(t, a) { scene.background = FONDO_ES; luces(LX, 0); cielo.intensity = 0.5; sol.intensity = 3.0; relleno.intensity = 0.3; FRASCO.visible = false; GALLETA.visible = false; YO.visible = false;
      SUELO_L.visible = true; TIERRA_C.visible = true; TIERRA_C.position.set(LX - 2.8, 4.6, -9); TIERRA_C.rotation.y = t * 0.1; BANDERA.visible = true; BANDERA.position.set(LX + 1.6, 0, -0.8);
      COH.visible = true; COH.position.set(LX - 1.8, 0, -0.6); COH.rotation.set(0, 0.4, 0.12); COH.scale.setScalar(0.85); MINIH.visible = false;
      const salto = t < L(8).ini ? Math.abs(Math.sin((t - a.ini) * 1.6)) * 0.55 : 0; rp2(HNO, LX, 0.3, 0.2, salto); HNO.brazos.forEach((b, i) => b.rotation.set(0, 0, (i ? 1 : -1) * (salto > 0.2 ? 1.6 : 0.2)));
      if (t < L(8).ini) cara(HNO, t, { boca: 'feliz', alza: 0.8 }); else { cara(HNO, t, { boca: 'triste', cejas: 1 }); encoge(HNO); }
      camara([LX + 0.6, 1.9, 6.2], [LX, 1.4, 0], 40); MINIH.visible = true;
      if (t < L(8).ini) contador(t, L(7).ini + 0.3, { a: '÷ 6', etiqueta: 'SU PESO EN LA LUNA', color: '#c9c6c0', cy: 430 });
      else { pildora(t, L(8).ini + 0.2, [['SIN', BLANCO, 80], ['GALLETAS', ROJO, 80]], { cy: 400 }); globoP(t, L(8).ini + 0.4, '…¿Y MI GALLETA?', cabeza3D(HNO, 0.5), { tam: 48 }); } } },
  { desde: 9, nombre: '8 · Mamá: sin postre', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); HNO.visible = false; GALLETA.visible = false; rp2(MAMA, -0.4, 0.1, 0.5); rp2(YO, 1.0, 0.4, -0.6);
      cara(MAMA, t, { boca: t > L(10).ini ? 'recta' : 'feliz', cejas: t > L(10).ini ? -1 : 0, habla: t > L(10).ini && t < L(10).fin }); brazo(MAMA, 1, 0.2, -1.6);
      POSTRE.visible = true; MAMA.updateMatrixWorld(); POSTRE.position.copy(MAMA.brazos[1].localToWorld(new THREE.Vector3(0, -0.66, 0.05))); POSTRE.position.y += 0.05;
      cara(YO, t, t > L(10).ini ? { boca: 'triste', cejas: 1 } : { boca: 'feliz', alza: 0.5 }); if (t > L(10).ini) encoge(YO);
      camara([lerp(0.2, 0.4, k), 1.9, lerp(6.4, 5.8, k)], [0.3, 1.4, 0.2], 40);
      if (t < L(10).ini) pildora(t, L(9).ini + 0.2, [['MAMÁ', AMA, 80], ['…', BLANCO, 80]], { cy: 400 }); else { pildora(t, L(10).ini + 0.1, [['SIN POSTRE', ROJO, 76]], { cy: 360 }); pildora(t, L(10).ini + 0.6, [['A TI', AMA, 76]], { cy: 490 }); } } },
  { desde: 11, nombre: '9 · Día 1 · sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); HNO.visible = false; GALLETA.visible = false; YO.position.set(0.2, 0, 1.0); YO.rotation.y = 0.05; saluda(YO, t); cara(YO, t, { boca: 'feliz', habla: Math.sin(t * 2) > 0 });
      camara([lerp(0.4, 0.2, k), 1.85, lerp(6.2, 5.6, k)], [0.2, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DATOS QUE NADIE TE PIDIÓ', color: AMA, cy: 430 }); pildora(t, L(11).ini + 1.6, [['SÍGUEME', AMA, 100]], { cy: 1250 }); } },
  { desde: 12, nombre: '10 · Vuelve a la galleta (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.2)); cocinaHook(t, fase, k);
      const fuera = 1 - prog(t, L(12).fin - 0.25, L(12).fin + 0.15); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(12).ini + 0.2, [['LA PRÓXIMA', BLANCO, 66], ['GALLETA…', AMA, 66]], { cy: 400 }); ui.restore(); } } },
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
