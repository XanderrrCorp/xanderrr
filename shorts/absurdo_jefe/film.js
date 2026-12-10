// Datos absurdos · Día 1 · Si tu jefe te pide horas extra un viernes… (y la Fosa de las Marianas)
// Humor absurdo con datos reales: oficina de juguete, submarino y el fondo del mar. Loop: el último cuadro es el primero.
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
const FONDO_OF = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4b37a'); gr.addColorStop(1, '#f7d7a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- oficina (x = 0) ----------
const OF = new THREE.Group(); scene.add(OF);
{ const tex = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#8f9fb8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d8ca5'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 6); const p = plano(30, 16, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); p.rotation.x = -PI / 2; p.position.z = 5;
  const pared = caja(30, 7, 0.3, '#dfe9f3'); pared.position.set(0, 3.5, -1.6); const z = caja(30, 0.3, 0.32, '#b9c7d8'); z.position.set(0, 0.15, -1.6);
  const vent = caja(2.6, 1.8, 0.1, '#ffb877', { emissive: '#ff9a50', emissiveIntensity: 0.5 }); vent.position.set(-2.2, 3.1, -1.44);
  const marco = caja(2.8, 2.0, 0.06, '#ffffff'); marco.position.set(-2.2, 3.1, -1.47);
  const edif = lienzo(256, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(1, '#ffd08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = azar(4); for (let i = 0; i < 9; i++) { const x = i * 30, hh = 50 + r() * 100; g.fillStyle = '#5a4a7a'; g.fillRect(x, h - hh, 26, hh); g.fillStyle = '#ffe08a'; for (let y = h - hh + 8; y < h - 6; y += 14) g.fillRect(x + 6, y, 5, 6); } });
  const city = plano(2.5, 1.7, new THREE.MeshBasicMaterial({ map: edif })); city.position.set(-2.2, 3.1, -1.38);
  OF.add(p, pared, z, marco, vent, city); }
// escritorio, monitor, impresora y silla del jefe
const ESC = new THREE.Group(); scene.add(ESC); ESC.position.set(0.9, 0, -0.6);
{ const tab = caja(2.2, 0.1, 1.0, '#c98a52'); tab.position.y = 1.05; ESC.add(tab); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([x, z]) => { const pa = caja(0.08, 1.05, 0.08, '#8a5a32'); pa.position.set(x, 0.52, z); ESC.add(pa); });
  const mon = caja(0.9, 0.6, 0.06, '#22252e'); mon.position.set(0.1, 1.6, -0.2); const pan = plano(0.8, 0.5, mat('#7fd0ff', { emissive: '#4fb0ff', emissiveIntensity: 0.7 })); pan.position.set(0.1, 1.6, -0.165);
  const pie = caja(0.08, 0.3, 0.08, '#22252e'); pie.position.set(0.1, 1.22, -0.2); const imp = caja(0.6, 0.32, 0.45, '#e9ecf2'); imp.position.set(-0.7, 1.26, 0); const hoja = caja(0.36, 0.01, 0.3, '#ffffff'); hoja.position.set(-0.7, 1.43, 0.05);
  const taza = cilindro(0.08, 0.07, 0.16, '#ff5b4f'); taza.position.set(0.75, 1.18, 0.2); ESC.add(mon, pan, pie, imp, hoja, taza); }
const SILLA = new THREE.Group(); scene.add(SILLA); SILLA.position.set(-1.9, 0, -0.4);
{ const as = caja(0.8, 0.12, 0.8, '#2f3442'); as.position.y = 0.75; const resp = caja(0.8, 1.0, 0.12, '#2f3442'); resp.position.set(0, 1.3, -0.36); const pa = cilindro(0.05, 0.05, 0.7, '#9aa3b2'); pa.position.y = 0.36; const b = cilindro(0.35, 0.35, 0.05, '#9aa3b2'); b.position.y = 0.03;
  const placa = plano(0.6, 0.18, texto(256, 80, (g, w, h) => { g.fillStyle = '#ffd02e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2438'; g.font = '800 52px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JEFE', w / 2, h / 2 + 4); })); placa.position.set(0, 1.6, -0.29);
  SILLA.add(as, resp, pa, b, placa); }
// reloj de pared y calendario (viernes / lunes)
const RELOJ = new THREE.Group(); scene.add(RELOJ); RELOJ.position.set(1.2, 3.55, -1.42);
{ const cara = cilindro(0.42, 0.42, 0.06, '#ffffff'); cara.rotation.x = PI / 2; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 32), mat('#2f3442')); RELOJ.add(cara, aro);
  const h = caja(0.05, 0.24, 0.02, '#2a2438'); h.position.set(0, -0.12, 0.05); const m = caja(0.035, 0.34, 0.02, '#2a2438'); m.position.set(0, 0.17, 0.06); RELOJ.add(h, m); }
const calendario = dia => { const m = plano(0.8, 0.9, texto(256, 288, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8343b'; g.fillRect(0, 0, w, 80); g.fillStyle = '#fff'; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(dia, w / 2, 44); g.fillStyle = '#2a2438'; g.font = '800 120px Poppins'; g.fillText(dia === 'VIERNES' ? '18:00' : '9:00', w / 2, 180); })); m.position.set(2.5, 3.5, -1.43); scene.add(m); return m; };
const CAL_V = calendario('VIERNES'), CAL_L = calendario('LUNES');
// personajes
const EMP = persona({ camisa: '#59b0ff' }); scene.add(EMP);
const JEFE = persona({ camisa: '#ffffff', calvo: true, pelo: '#e8b08a', bigote: '#4a2e1a', corbata: '#e8343b', escala: 1.1 }); scene.add(JEFE);
const CAJA_C = caja(0.7, 0.45, 0.5, '#c9935a'); scene.add(CAJA_C); { const pl = esfera(0.14, '#4fae5a'); pl.position.set(0.15, 0.3, 0); CAJA_C.add(pl); const tz = cilindro(0.07, 0.06, 0.14, '#ff5b4f'); tz.position.set(-0.18, 0.28, 0); CAJA_C.add(tz); }
// ---------- submarino de juguete ----------
const SUB = new THREE.Group(); scene.add(SUB);
const subMat = mat('#ffd02e', { roughness: 0.35 });
{ const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.4, 12, 28), subMat); c.rotation.z = PI / 2; c.castShadow = true; const torre = caja(0.6, 0.45, 0.5, '#ffd02e'); torre.position.set(0.1, 0.7, 0);
  const peri = cilindro(0.05, 0.05, 0.5, '#9aa3b2'); peri.position.set(0.2, 1.1, 0); const peri2 = cilindro(0.05, 0.05, 0.25, '#9aa3b2'); peri2.rotation.z = PI / 2; peri2.position.set(0.3, 1.33, 0);
  const vent = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 28), mat('#9aa3b2', { metalness: 0.6 })); vent.position.set(-0.1, 0.05, 0.66);
  const vid = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.25, roughness: 0.05 })); vid.position.set(-0.1, 0.05, 0.61);
  const aleta = caja(0.1, 0.6, 0.06, '#e8343b'); aleta.position.set(-1.3, 0.25, 0); SUB.add(c, torre, peri, peri2, vent, aleta); }
const HELICE = new THREE.Group(); HELICE.position.set(-1.42, 0, 0); SUB.add(HELICE); [0, 1, 2].forEach(i => { const p = caja(0.04, 0.4, 0.1, '#e8343b'); p.rotation.x = i * 2.09; HELICE.add(p); });
// la cabeza del jefe asomada en la ventanilla
const MINI = persona({ camisa: '#ffffff', calvo: true, pelo: '#e8b08a', bigote: '#4a2e1a', escala: 0.62 }); SUB.add(MINI); MINI.position.set(-0.1, -1.03, 0.47); MINI.piernas.forEach(p => (p.visible = false)); MINI.brazos.forEach(p => (p.visible = false));
// ---------- mar (x = 100) ----------
const MX = 100;
const ARENA = plano(40, 40, '#3a3550'); ARENA.rotation.x = -PI / 2; ARENA.position.set(MX, -40, 0); scene.add(ARENA);
const ROCAS = [[-2.4, -1], [2.2, -1.6], [-1.2, -3], [3.4, -0.4], [-3.6, -2.5]].map(([x, z], i) => { const r = racimo(5, 0.7, 0.5, 0.6, 0.25, 0.35, '#2a2640', 90 + i); r.position.set(MX + x, -40, z); scene.add(r); return r; });
const PEZ = (c, s) => { const g = new THREE.Group(); const b = esfera(0.35, c); b.scale.set(1.4, 0.8, 0.6); const cola = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 3), mat(c)); cola.rotation.z = PI / 2; cola.position.x = -0.55;
  const o = esfera(0.06, '#1d1b24'); o.position.set(0.3, 0.08, 0.17); g.add(b, cola, o); g.scale.setScalar(s); scene.add(g); return g; };
const PECES = [['#ff8a2a', 0.8], ['#59d2ff', 0.6], ['#ff5bb0', 0.7], ['#8be36b', 0.5]].map(([c, s]) => PEZ(c, s));
const RAPE = new THREE.Group(); scene.add(RAPE);                                       // pez linterna de las profundidades
{ const b = esfera(0.55, '#3b2f4a'); b.scale.set(1.2, 0.9, 0.8); const boca = esfera(0.3, '#120d18'); boca.scale.set(0.5, 0.6, 0.6); boca.position.set(0.55, -0.15, 0);
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), mat('#ffffff')); d.rotation.z = PI; d.position.set(0.58, 0.0, -0.15 + i * 0.075); RAPE.add(d); }
  const o = esfera(0.09, '#fff6c0', { emissive: '#ffe080', emissiveIntensity: 0.3 }); o.position.set(0.35, 0.22, 0.3); const pu = esfera(0.045, '#1d1b24'); pu.position.set(0.39, 0.23, 0.37);
  const ant = cilindro(0.02, 0.02, 0.7, '#3b2f4a'); ant.position.set(0.55, 0.7, 0); ant.rotation.z = -0.7; const luz = esfera(0.11, '#fff2a0', { emissive: '#ffe060', emissiveIntensity: 3 }); luz.position.set(0.85, 0.95, 0);
  const pl = new THREE.PointLight('#ffe080', 4, 6, 1.5); pl.position.copy(luz.position); RAPE.add(b, boca, o, pu, ant, luz, pl); }
const BURB = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false })); scene.add(m); return m; });
const LUZ_SUB = new THREE.SpotLight('#fff4d0', 0, 14, 0.5, 0.6, 1); scene.add(LUZ_SUB, LUZ_SUB.target);

const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ['¿Sabías que si tu *jefe* te pide *horas extra* un *viernes a las seis…*', '…lo más recomendable es decirle, con educación: *«hoy no puedo»?*',
  'Y no meterlo en un *submarino de juguete…*', '…y hundirlo hasta el fondo de la *Fosa de las Marianas.*', 'Casi *once mil metros* de profundidad.',
  'Donde el agua aprieta *mil veces* más fuerte que aquí arriba.', 'Y donde nadie ha encontrado nunca *una impresora.*', 'Porque si no, lo más probable es que *el lunes…*',
  '…te quedes *sin jefe* y *sin trabajo.*', '*Día 1* de datos que *nadie te pidió.* *Sígueme.*', 'Porque el *próximo viernes…* te vas a *acordar de esto:*'];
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
  scene.background = FONDO_OF; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0x8a7a9a); luces(0, 0); relleno.intensity = 0.6;
  OBR.forEach(p => (p.visible = false)); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(EMP, 0.6, 0.3); rp2(JEFE, -0.6, 0.5); SUB.visible = false; SUB.position.set(0, 0, 0); SUB.rotation.set(0, 0, 0); SUB.scale.setScalar(1); CAJA_C.visible = false; CAL_V.visible = true; CAL_L.visible = false;
  PECES.forEach(p => (p.visible = false)); RAPE.visible = false; BURB.forEach(b => (b.visible = false)); LUZ_SUB.intensity = 0; cara(MINI, 0, { boca: 'recta' });
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 64 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 650, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
// la toma del primer y último cuadro: el jefe se acerca al escritorio el viernes a las seis
const P0 = [[0.2, 1.95, 7.8], [0.05, 1.35, 0], 40];
function oficinaViernes(t, fase, k) { EMP.rotation.y = -0.35; C(EMP, { boca: 'feliz' }); JEFE.rotation.y = 0.95; C(JEFE, { boca: 'feliz', habla: (fase % 3) < 1.4 }); brazo(JEFE, 1, 0.3, -0.9 - 0.15 * Math.sin(fase * 3));
  camara([lerp(P0[0][0], 0.0, k), lerp(P0[0][1], 1.85, k), lerp(P0[0][2], 6.9, k)], P0[1], P0[2]); }
const _cBur = new THREE.Color(), _cSup = new THREE.Color('#3aa8e0'), _cFon = new THREE.Color('#03051a');
function mar(t, d) {       // d: 0 superficie → 1 fondo
  _cBur.lerpColors(_cSup, _cFon, Math.pow(d, 0.6)); scene.background = _cBur; scene.fog = new THREE.Fog(_cBur, 6, 22); luces(MX, 0);
  cielo.intensity = lerp(1.8, 0.25, d); sol.intensity = lerp(2.0, 0.0, d); relleno.intensity = lerp(0.6, 0.1, d); cielo.color.set(0xbfe8ff); cielo.groundColor.set(0x1a3a6a);
}
const ESCENAS = [
  { desde: 0, nombre: '1 · Viernes 18:00: ¿horas extra?', dibuja(t, a) { oficinaViernes(t, t, suave(prog(t, 0, a.fin)));
      globoP(t, 0.7, '¿HORAS EXTRA?', cabeza3D(JEFE, 0.5)); pildora(t, 0.4, [['VIERNES', BLANCO, 66], ['18:00', AMA, 66]], { cy: 400 }); } },
  { desde: 1, nombre: '2 · «Hoy no puedo»', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); EMP.rotation.y = -0.6; C(EMP, { boca: 'feliz', habla: t > L(1).ini + 1.9 && t < L(1).fin }); JEFE.rotation.y = 0.95; C(JEFE, { boca: 'o', alza: 1 });
      camara([lerp(0.9, 1.3, k), 1.85, lerp(5.6, 5.0, k)], [0.4, 1.45, 0.3], 40); pildora(t, L(1).ini + 0.2, [['LO', BLANCO, 70], ['RECOMENDABLE', VERDE, 70]], { cy: 400 });
      globoP(t, L(1).ini + 2.0, 'HOY NO PUEDO', cabeza3D(EMP, 0.5)); } },
  { desde: 2, nombre: '3 · El submarino de juguete', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), s = rebote(prog(t, L(2).ini + 0.3, L(2).ini + 0.8)); JEFE.visible = false;
      SUB.visible = true; SUB.position.set(-0.6, 0.75, 0.8); SUB.scale.setScalar(Math.max(0.01, s)); SUB.rotation.y = 0.35 + Math.sin(t * 2) * 0.05; HELICE.rotation.x = t * 12; C(MINI, { boca: 'o', alza: 1, ojos: 1.3 });
      EMP.rotation.y = -0.5; C(EMP, { boca: 'feliz', alza: 0.6 }); brazo(EMP, 0, 0.3, -1.3); camara([lerp(0.4, 0.1, k), 2.0, lerp(7.4, 6.6, k)], [-0.1, 1.2, 0.4], 40);
      pildora(t, L(2).ini + 0.35, [['SUBMARINO', AMA, 70], ['DE JUGUETE', BLANCO, 70]], { cy: 400 }); } },
  { desde: 3, nombre: '4 · Bajando a la Fosa de las Marianas', dibuja(t, a) {
      const d = suave(prog(t, L(3).ini, L(6).ini - 0.3)), y = -0.5 - 38.2 * d, fin = t > L(6).ini - 0.3; mar(t, d);
      SUB.visible = true; SUB.position.set(MX + Math.sin(t * 0.8) * 0.2, fin ? -39.25 : y, 0); SUB.rotation.set(0, 0.3, fin ? 0.06 : -0.35 + 0.05 * Math.sin(t * 3)); HELICE.rotation.x = t * (fin ? 2 : 14);
      const apr = t > L(5).ini && t < L(6).ini ? Math.sin(prog(t, L(5).ini, L(6).ini) * PI) : 0; SUB.scale.set(1 + 0.06 * apr * Math.sin(t * 20), 1 - 0.18 * apr, 1 - 0.1 * apr);
      C(MINI, apr > 0.2 ? { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 } : fin ? { boca: 'triste', cejas: 1 } : { boca: 'o', alza: 1 });
      LUZ_SUB.intensity = d > 0.4 ? 25 * d : 0; LUZ_SUB.position.set(SUB.position.x + 1.2, SUB.position.y + 0.1, 0.3); LUZ_SUB.target.position.set(SUB.position.x + 4, SUB.position.y - 2, 0);
      const cy = fin ? -38.6 : y + 0.4; camara([MX + 0.6, cy + 0.6, 7.4], [MX + 0.2, cy, 0], 42);
      BURB.forEach((b, i) => { const r = azar(30 + i), u = ((t * (0.4 + r() * 0.3) + r()) % 1); b.visible = true; b.position.set(SUB.position.x - 1.3 + (r() - 0.5) * 0.6 + Math.sin(t * 3 + i) * 0.1, SUB.position.y + u * 4, (r() - 0.5) * 0.8); b.scale.setScalar((0.04 + r() * 0.08) * (1 - u * 0.4)); });
      PECES.forEach((p, i) => { if (d > 0.55) return; const r = azar(60 + i), ph = (t * (0.25 + r() * 0.2) + r()) % 1; p.visible = true; p.position.set(MX - 5 + ph * 10, y + (r() - 0.5) * 5, -2 - r() * 2); p.rotation.y = 0; });
      if (fin) { RAPE.visible = true; RAPE.position.set(MX + 2.6 + Math.sin(t * 1.2) * 0.2, -38.3 + Math.sin(t * 1.7) * 0.15, -0.8); RAPE.rotation.y = PI + 0.3; }
      if (t < L(4).ini) pildora(t, L(3).ini + 0.3, [['FOSA DE LAS', BLANCO, 64], ['MARIANAS', AMA, 64]], { cy: 400 });
      else if (t < L(5).ini) contador(t, L(4).ini, { a: miles(10935 * d), etiqueta: 'METROS DE PROFUNDIDAD', color: '#7fd8ff', cy: 430 });
      else if (t < L(6).ini) contador(t, L(5).ini, { de: 1, a: 1000, sufijo: '', etiqueta: 'VECES MÁS PRESIÓN', color: ROJO, cy: 430, dur: 1.2 });
      else contador(t, L(6).ini + 0.2, { a: '0', etiqueta: 'IMPRESORAS ENCONTRADAS', color: AMA, cy: 430 });
      if (t > L(5).ini && t < L(6).ini) { ui.save(); ui.globalAlpha = 0.35 * apr; ui.fillStyle = '#000'; ui.fillRect(0, 0, W, H); ui.restore(); } } },
  { desde: 7, nombre: '5 · El lunes: sin jefe y sin trabajo', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); CAL_V.visible = false; CAL_L.visible = true; JEFE.visible = false;
      EMP.position.set(-0.2, 0, 0.9); EMP.rotation.y = 0.15; C(EMP, t > L(8).ini ? { boca: 'triste', cejas: 1 } : { boca: 'recta', cejas: 0.5 }); brazo(EMP, 0, 0.2, -1.05); brazo(EMP, 1, 0.2, -1.05); EMP.cab.rotation.x = t > L(8).ini ? 0.25 : 0;
      CAJA_C.visible = true; CAJA_C.position.set(-0.2, 1.05, 1.42); CAJA_C.rotation.y = 0.15;
      camara([lerp(-0.6, -0.9, k), 1.9, lerp(7.0, 6.4, k)], [-0.9, 1.3, 0.2], 40);
      if (t < L(8).ini) pildora(t, L(7).ini + 0.2, [['EL', BLANCO, 70], ['LUNES…', AMA, 70]], { cy: 400 });
      else { pildora(t, L(8).ini + 0.3, [['SIN JEFE', AMA, 70]], { cy: 360 }); pildora(t, L(8).ini + 0.9, [['Y SIN TRABAJO', ROJO, 70]], { cy: 490 }); } } },
  { desde: 9, nombre: '6 · Día 1 · sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); JEFE.visible = false; EMP.position.set(-0.6, 0, 1.0); EMP.rotation.y = 0.1; saluda(EMP, t); C(EMP, { boca: 'feliz', habla: Math.sin(t * 2) > 0 });
      camara([lerp(-0.4, -0.6, k), 1.85, lerp(6.4, 5.8, k)], [-0.6, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DATOS QUE NADIE TE PIDIÓ', color: AMA, cy: 430 }); pildora(t, L(9).ini + 1.6, [['SÍGUEME', AMA, 100]], { cy: 1250 }); } },
  { desde: 10, nombre: '7 · Vuelve al viernes (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.2)); oficinaViernes(t, fase, k);
      const fuera = 1 - prog(t, L(10).fin - 0.25, L(10).fin + 0.15); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(10).ini + 0.2, [['EL PRÓXIMO', BLANCO, 66], ['VIERNES', AMA, 66]], { cy: 400 }); ui.restore(); } } },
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
