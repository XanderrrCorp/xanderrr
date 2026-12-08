// Dentro de tu cuerpo · Día 1 · Qué pasa si dejas el azúcar 30 días.
// Cuerpo transparente de juguete y «salas» por dentro (cerebro, páncreas, hígado, lengua) con mini obreros. Loop: el último cuadro es el primero.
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
// ---------- fondos y salas del cuerpo ----------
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
const CX = 0, PX = 50, HX = 100, LX = 150, GX = -60;           // cerebro · páncreas · hígado · lengua · estudio del cuerpo entero
const SALAS = [sala(CX, ['#2a0b33', '#7a2457', '#d8698f', 3], ['#c2557a', '#8f2f57', 4]), sala(PX, ['#3a1a0b', '#8a4a20', '#e7a35d', 5], ['#d68b55', '#a85f2f', 6]),
  sala(HX, ['#2b0b14', '#7a2230', '#d8636c', 7], ['#c65a62', '#8f2f3a', 8]), sala(LX, ['#300a24', '#86275e', '#f07fa6', 9], ['#d8668e', '#a33a66', 10])];
const ESTUDIO = new THREE.Group(); scene.add(ESTUDIO);
{ const p = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: '#1e2a66', roughness: 0.8 })); p.rotation.x = -PI / 2; p.position.x = GX; p.receiveShadow = true;
  const aro = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.45, 64), new THREE.MeshBasicMaterial({ color: '#59d2ff' })); aro.rotation.x = -PI / 2; aro.position.set(GX, 0.01, 0);
  ESTUDIO.add(p, aro); }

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

// ---------- cerebro (sala CX) ----------
const CEREBRO = new THREE.Group(); scene.add(CEREBRO); CEREBRO.position.set(CX, 0, 0);
const cerebroCuerpo = new THREE.Group(); CEREBRO.add(cerebroCuerpo);
[-1, 1].forEach(s => { const h = racimo(34, 0.95, 1.0, 1.4, 0.3, 0.42, '#f6a0bd', 20 + s); h.position.set(s * 0.58, 2.35, 0); cerebroCuerpo.add(h); });
{ const tallo = cilindro(0.38, 0.5, 1.5, '#e47f9f'); tallo.position.y = 0.75; cerebroCuerpo.add(tallo); }
const caraCer = carita(cerebroCuerpo, 0, 2.15, 1.62, 3.0);
function sirena() {
  const g = new THREE.Group(); const base = cilindro(0.3, 0.34, 0.2, '#4c5263'); base.position.y = 0.1;
  const domoM = new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff1a1a', emissiveIntensity: 1, roughness: 0.25, transparent: true, opacity: 0.95 });
  const domo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 18, 0, PI * 2, 0, PI / 2), domoM); domo.position.y = 0.2;
  const hazM = new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const giro = new THREE.Group(); giro.position.y = 0.32;
  [1, -1].forEach(s => { const h = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5, 24, 1, true), hazM); h.rotation.z = s * PI / 2; h.position.x = s * 2.5; giro.add(h); });
  const luz = new THREE.PointLight('#ff2a2a', 0, 14, 1.2); luz.position.y = 0.8;
  g.add(base, domo, giro, luz); return { g, domoM, hazM, giro, luz };
}
const SIR = sirena(); SIR.g.position.set(0, 3.55, 0); CEREBRO.add(SIR.g);
function ponSirena(t, f, verde = false) {
  const c = verde ? '#3bea6a' : '#ff3030'; SIR.domoM.color.set(c); SIR.domoM.emissive.set(c); SIR.hazM.color.set(verde ? '#3bea6a' : '#ff3a3a');
  const pul = 0.6 + 0.4 * Math.sin(t * 14);
  SIR.domoM.emissiveIntensity = verde ? 0.8 : 0.15 + f * 1.6 * pul; SIR.hazM.opacity = verde ? 0 : 0.32 * f; SIR.giro.rotation.y = t * 6; SIR.giro.visible = f > 0.01 && !verde;
  SIR.luz.color.set(c); SIR.luz.intensity = verde ? 6 : f * (14 + 10 * pul);
}
// tubo del azúcar con su tazón
const TUBO = new THREE.Group(); CEREBRO.add(TUBO); TUBO.position.set(-1.75, 0, 1.6);
{ const vid = new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 7, 28, 1, true), vid); tubo.position.y = 5.5;
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.3, 28, 1, true), mat('#8a93a8', { metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide })); boca.position.y = 1.95;
  const anillo = cilindro(0.38, 0.38, 0.12, '#8a93a8', { metalness: 0.5, roughness: 0.35 }); anillo.position.y = 2.2;
  const tazon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 14, 0, PI * 2, PI / 2, PI / 2), mat('#4fb3ff', { side: THREE.DoubleSide })); tazon.position.y = 0.62; tazon.castShadow = true;
  const pata = cilindro(0.12, 0.25, 0.1, '#4fb3ff'); pata.position.y = 0.05; const col = cilindro(0.06, 0.06, 0.5, '#4fb3ff'); col.position.y = 0.3;
  TUBO.add(tubo, boca, anillo, tazon, pata, col); }
// cubos de azúcar
const texCubo = lienzo(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const r = azar(3); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(200,215,235,${r() * 0.7})`; g.fillRect(r() * w, r() * h, 3, 3); } });
const CUBOS = Array.from({ length: 20 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshStandardMaterial({ map: texCubo, roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.12 })); m.castShadow = true; scene.add(m); return m; });

// ---------- páncreas (sala PX) ----------
const PANCREAS = new THREE.Group(); scene.add(PANCREAS); PANCREAS.position.set(PX, 0, 0);
for (let i = 0; i < 11; i++) { const k = i / 10, r = lerp(0.72, 0.38, k); const m = racimo(6, r, r * 0.9, r, r * 0.35, r * 0.5, '#f5b54f', 40 + i); m.position.set(lerp(-2.0, 2.2, k), 0.85 + Math.sin(k * 3.2) * 0.35, Math.sin(k * 5) * 0.2); PANCREAS.add(m); }
const caraPan = carita(PANCREAS, -1.75, 1.05, 0.72, 2.4);
const INSUL = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), new THREE.MeshStandardMaterial({ color: '#ffd84a', emissive: '#ffb400', emissiveIntensity: 0.9, roughness: 0.3 })); scene.add(m); return m; });

// ---------- hígado (sala HX) ----------
const HIGADO = new THREE.Group(); scene.add(HIGADO); HIGADO.position.set(HX, 0, 0);
{ const l1 = esfera(1, '#b3463d'); l1.scale.set(1.9, 0.95, 1.2); l1.position.set(-0.35, 1.15, 0); const l2 = esfera(1, '#a83f37'); l2.scale.set(1.15, 0.72, 0.95); l2.position.set(1.35, 0.95, 0.1); HIGADO.add(l1, l2); }
const caraHig = carita(HIGADO, -0.55, 1.35, 1.18, 2.3);
const GRASA = []; { const r = azar(55); for (let i = 0; i < 26; i++) { const a = -0.3 + r() * 3.6, u = 0.25 + r() * 0.65, q = Math.sqrt(1 - u * u);
  const lob = i % 4 === 3, [sx, sy, sz, ox, oy, oz] = lob ? [1.15, 0.72, 0.95, 1.35, 0.95, 0.1] : [1.9, 0.95, 1.2, -0.35, 1.15, 0];
  const m = esfera(0.14 + r() * 0.12, '#ffe27a', { roughness: 0.35, emissive: '#ffcc33', emissiveIntensity: 0.15 }); m.position.set(ox + q * Math.cos(a) * sx, oy + u * sy, oz + q * Math.sin(a) * sz);
  if (m.position.z > 0.9 && Math.abs(m.position.x + 0.55) < 0.75 && m.position.y < 1.8) continue; m.userData.s = m.scale.x; HIGADO.add(m); GRASA.push(m); } }

// ---------- lengua (sala LX) ----------
const LENGUA = new THREE.Group(); scene.add(LENGUA); LENGUA.position.set(LX, 0, 0);
{ const l = esfera(1, '#ef7389', { roughness: 0.45 }); l.scale.set(1.9, 0.5, 2.8); l.position.y = 0.35; const surco = esfera(1, '#c9506a'); surco.scale.set(0.07, 0.05, 2.0); surco.position.set(0, 0.84, 0.2); LENGUA.add(l, surco); }
const PAPILAS = []; { const r = azar(66); while (PAPILAS.length < 95) { const x = (r() * 2 - 1) * 1.7, z = (r() * 2 - 1) * 2.6, e = (x / 1.9) ** 2 + (z / 2.8) ** 2; if (e > 0.86 || Math.abs(x) < 0.12) continue;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.075 + r() * 0.03, 12, 8), new THREE.MeshStandardMaterial({ color: '#9a8a90', roughness: 0.5 })); m.position.set(x, 0.35 + 0.5 * Math.sqrt(1 - e), z); m.castShadow = true; m.userData.z = z; LENGUA.add(m); PAPILAS.push(m); } }
const CUPCAKE = new THREE.Group(); scene.add(CUPCAKE);
{ const pap = cilindro(0.5, 0.38, 0.55, '#6fc0ff'); pap.position.y = 0.27; const crema = [[0, 0.62, 0.55], [0, 0.88, 0.42], [0, 1.08, 0.28]].map(([x, y, r]) => { const m = esfera(r, '#ffb0d0', { roughness: 0.4 }); m.position.set(x, y, 0); m.scale.y = 0.75; return m; });
  const cer = esfera(0.13, '#e3223a', { roughness: 0.2 }); cer.position.y = 1.32; CUPCAKE.add(pap, ...crema, cer); }
const FRESA = new THREE.Group(); scene.add(FRESA);
{ const tex = lienzo(256, 128, (g, w, h) => { g.fillStyle = '#e8283d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe36b'; for (let y = 10; y < h; y += 18) for (let x = (y / 18 % 2) * 12; x < w; x += 24) { g.beginPath(); g.ellipse(x, y, 3, 5, 0, 0, 7); g.fill(); } });
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 })); c.scale.set(1, 1.15, 1); const pos = c.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const k = 1 - clamp((-y) / 0.5) * 0.55; pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k); } c.geometry.computeVertexNormals(); c.castShadow = true;
  FRESA.add(c); for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 8), mat('#3fae3f')); h.position.set(Math.cos(i) * 0.18, 0.55, Math.sin(i) * 0.18); h.rotation.set(Math.sin(i) * 1.3, 0, -Math.cos(i) * 1.3); FRESA.add(h); } }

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

// ---------- cuerpo entero transparente (estudio GX) ----------
const PIEL_T = new THREE.MeshStandardMaterial({ color: '#9fdcff', transparent: true, opacity: 0.34, roughness: 0.15, depthWrite: false, emissive: '#3aa0ff', emissiveIntensity: 0.12 });
const GIG = persona({ camisa: '#9fdcff', escala: 4.2 }); scene.add(GIG);
const CEJ = new Set(GIG.cejas);
GIG.traverse(o => { if (!o.isMesh) return; if (o.geometry === G.pelo) { o.visible = false; return; } if ([NEGRO, BOCA, BLANCO_M].includes(o.material) || CEJ.has(o)) return; o.material = PIEL_T; o.castShadow = false; });
const ORG = {}, ORG_CER = new THREE.MeshStandardMaterial({ color: '#f6a0bd', roughness: 0.45, emissive: '#ff2020', emissiveIntensity: 0 });
{ const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: c, emissiveIntensity: 0 });
  const pon = (padre, nombre, geo, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); padre.add(o); ORG[nombre] = o; return o; };
  const cer = racimo(14, 0.13, 0.12, 0.17, 0.045, 0.06, '#f6a0bd', 81); cer.position.set(0, 0.15, -0.04); cer.scale.setScalar(0.85); GIG.cab.add(cer); ORG.cerebro = cer;
  cer.traverse(o => { if (o.isMesh) o.material = ORG_CER; });
  pon(GIG, 'corazon', new THREE.SphereGeometry(0.075, 20, 14), '#e8344b', 0.07, 1.16, 0.06);
  pon(GIG, 'pulmonI', new THREE.SphereGeometry(0.1, 20, 14), '#ff9fae', -0.13, 1.2, -0.03, 0.8, 1.2, 0.7); pon(GIG, 'pulmonD', new THREE.SphereGeometry(0.1, 20, 14), '#ff9fae', 0.15, 1.21, -0.04, 0.7, 1.1, 0.7);
  pon(GIG, 'higado', new THREE.SphereGeometry(0.12, 20, 14), '#b3463d', -0.1, 0.97, 0.06, 1.4, 0.75, 0.9);
  pon(GIG, 'estomago', new THREE.SphereGeometry(0.09, 20, 14), '#f49ab2', 0.12, 0.96, 0.06, 1.1, 0.9, 0.8);
  pon(GIG, 'pancreas', new THREE.CapsuleGeometry(0.035, 0.17, 6, 12), '#f5b54f', 0.03, 0.87, 0.05).rotation.z = PI / 2;
  const int = racimo(10, 0.11, 0.07, 0.06, 0.03, 0.04, '#f2a07a', 83); int.position.set(0, 0.76, 0.03); GIG.add(int); }
// ---------- capa 2D ----------
const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ['*¡Alarma general!* Te quedaste *sin azúcar.*', 'Esto pasa *dentro de tu cuerpo* si la dejas *30 días.*', '*Día uno.*',
  'Tu cerebro pide su *dosis de dulce…* y *no llega.*', 'Lo ideal son *6 cucharaditas* al día.', 'Mucha gente come *el triple.*', '*Día tres.*',
  'Muchos sienten *antojo,* *mal humor* y *dolor de cabeza.*', 'Tu cerebro se pone *en huelga.*', '*Sígueme,* que lo del *día nueve* es *increíble.*', '*Día cinco.*',
  'Tu *páncreas* por fin *descansa.*', 'Ya no tiene que soltar *insulina* a lo loco cada vez que comes.', '*Día nueve.* Tu *hígado.*',
  'En un estudio con niños, en solo *9 días* con poco azúcar…', '…la *grasa del hígado* bajó *casi a la mitad.*', '*Día catorce.*', 'Tu *lengua* ya es *otra.*',
  'Las *células del gusto* se renuevan más o menos cada *10 días.*', 'En otro estudio, quienes *bajaron el azúcar…*', '…sintieron los postres un *40%* más dulces.',
  'Una *fresa…* te sabe a *caramelo.*', '*Día treinta.*', 'El antojo *se apaga.*', 'Y tu cuerpo trabaja *tranquilo.*',
  '*Día uno* enseñando lo que pasa *dentro de tu cuerpo.*', '*Sígueme* y comenta qué quieres que *deje mañana.*', 'Y recuerda: apenas dejas el azúcar… dentro de ti *suena esto:*'];
const HABLADO = { '30': 8, '6': 5, '9': 6, '10': 5, '40': 18 };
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

// ---------- cámara, estado base y acciones ----------
function camara(pos, obj, fov = 40) { cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...obj); cam.fov = fov; cam.updateProjectionMatrix(); }
let TT = 0; const C = (p, o = {}) => cara(p, TT, o);
const DUR = T.dur;
function base() {
  scene.background = FONDO_ESTUDIO; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0xa0506a);
  OBR.forEach(p => { p.visible = false; p.rotation.order = 'XYZ'; }); Object.values(_ltr).forEach(l => (l.visible = false));
  CUBOS.forEach(c => (c.visible = false)); INSUL.forEach(c => (c.visible = false)); CUPCAKE.visible = FRESA.visible = false; CELS.forEach(c => (c.visible = false));
  ponSirena(0, 0); cerebroCuerpo.position.set(0, 0, 0); cerebroCuerpo.rotation.set(0, 0, 0); PANCREAS.position.set(PX, 0, 0); HIGADO.position.set(HX, 0, 0);
  [caraCer, caraPan, caraHig].forEach(c => cara(c, 0, { boca: 'feliz' })); GRASA.forEach(m => m.scale.setScalar(m.userData.s)); PAPILAS.forEach(m => { m.material.color.set('#9a8a90'); m.scale.setScalar(1); });
  GIG.position.set(GX, 0, 0); GIG.rotation.set(0, 0, 0); GIG.cab.rotation.set(0, 0, 0); GIG.brazos.forEach(b => b.rotation.set(0, 0, 0)); GIG.piernas.forEach(b => b.rotation.set(0, 0, 0)); cara(GIG, 0, { boca: 'feliz' });
  ORG_CER.emissiveIntensity = 0; ORG_CER.emissive.set('#ff2020'); Object.values(ORG).forEach(o => { if (o.material && o.material !== ORG_CER) { o.material.emissive.copy(o.material.color); o.material.emissiveIntensity = 0; } });
}
function enSala(cx, t) { luces(cx, 0); celulas(t, cx); }
function enEstudio() { luces(GX, 0); cielo.color.set(0xe8f0ff); cielo.groundColor.set(0x3a4a8a); }
// obreros corriendo en círculo alrededor del cerebro; fase = tiempo de carrera
function corren(t, fase, panico) {
  for (let i = 0; i < 4; i++) { const p = OBR[i], a = i * PI / 2 + fase * 1.1, x = Math.cos(a) * 2.45, z = 0.6 + Math.sin(a) * 1.9;
    rp(p, x, z, Math.atan2(-Math.sin(a), Math.cos(a) * 0.78)); camina(p, fase + i * 0.3, panico ? 1.5 : 0.7);
    if (panico) { orejas(p); C(p, { boca: 'o', cejas: 1, alza: 1 }); } else C(p, { boca: 'feliz' }); }
}
function cerebroEstado(t, f, fase) {
  ponSirena(fase, f); if (f > 0.5) { C(caraCer, { boca: 'o', cejas: 1, alza: 1, ojos: 1.25 }); cerebroCuerpo.position.x = Math.sin(fase * 47) * 0.035 * f; } else C(caraCer, { boca: 'feliz' });
}
const P0 = [[0, 2.55, 8.2], [0, 2.15, 0.4], 46];                          // la toma del primer (y último) cuadro
const CUBO_POS = i => { const capa = Math.floor(i / 6), j = i % 6; return [1.35 + (j % 3 - 1) * 0.33, 0.15 + capa * 0.31, 2.3 + (Math.floor(j / 3) - 0.5) * 0.33]; };
function cubos(t, n, t0, t1, n0 = 0) {
  for (let i = 0; i < Math.min(n, CUBOS.length); i++) { const ti = i < n0 ? -1 : lerp(t0, t1, (i - n0) / Math.max(1, n - n0)); if (t < ti) continue; const [x, y, z] = CUBO_POS(i), k = ti < 0 ? 1 : clamp((t - ti) / 0.3);
    const c = CUBOS[i]; c.visible = true; c.position.set(CX + x, y + (1 - k * k) * 3, z); c.rotation.set(0, (1 - k) * 2 + i * 0.07, 0); }
}
function lanzaInsulina(t, t0, intensidad = 1) {
  INSUL.forEach((b, i) => { const r = azar(100 + i), per = 1.1, des = r() * per, u = ((t - t0 + des) % per) / per; if (t < t0) return;
    const ox = PX + (i % 3 - 1) * 1.3, x = ox + (r() - 0.5) * 3 * u, y = 1.2 + u * 4.2 - u * u * 3.2, z = 1.4 + u * (1 + r() * 1.5);
    b.visible = true; b.position.set(x, y, z); b.scale.setScalar(intensidad); });
}

const ESCENAS = [
  { desde: 0, nombre: '1 · ¡Alarma!', dibuja(t, a) {
      enSala(CX, t); cerebroEstado(t, 1, t); corren(t, t, true);
      const k = suave(prog(t, 0, a.fin)); camara([P0[0][0], lerp(P0[0][1], 2.45, k), lerp(P0[0][2], 6.9, k)], P0[1], P0[2]);
      pildora(t, 0.25, [['¡ALARMA!', ROJO, 120]], { cy: 470 }); alarmaUI(t, 1);
    } },
  { desde: 1, nombre: '2 · Dentro de tu cuerpo, 30 días', dibuja(t, a) {
      enEstudio(); const k = suave(prog(t, a.ini, a.fin)); camara([GX + lerp(0.8, 0.2, k), lerp(5.6, 7.0, k), lerp(24, 15.5, k)], [GX, lerp(5.6, 7.4, k), 0], 36);
      C(GIG, { boca: 'o', alza: 1 }); brazo(GIG, 0, 0.35); brazo(GIG, 1, 0.35); ORG_CER.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 14);
      pildora(t, L(1).ini + 0.7, [['30 DÍAS', AMA, 100], ['SIN AZÚCAR', BLANCO, 72]], { cy: 360 }); alarmaUI(t, 0.35);
    } },
  { desde: 2, nombre: '3 · Día 1: el dulce no llega', dibuja(t, a) {
      enSala(CX, t); ponSirena(t, 0.25); const k = prog(t, a.ini, a.fin);
      const p = OBR[0]; rp(p, CX - 1.0, 2.25, -2.3); C(p, { boca: 'triste', cejas: 1 }); p.cab.rotation.x = -0.35 * suave(prog(t, L(3).ini, L(3).ini + 0.6)); brazo(p, 0, 0.3, -0.9); brazo(p, 1, 0.3, -0.9);
      C(caraCer, { boca: t > L(3).ini + 1.2 ? 'triste' : 'recta', cejas: 1 });
      camara([lerp(0.4, 0.1, k), 2.4, lerp(7.4, 6.9, k)], [-1.3, 1.7, 1.3], 44);
      contador(t, L(2).ini - 0.05, { a: 'DÍA 1', etiqueta: 'SIN AZÚCAR', color: AMA, hasta: L(3).ini + 0.15 });
      if (t > L(3).ini + 0.15) insignia(t, 'DÍA 1'); globo(t, L(3).ini + 1.35, '¿Y EL DULCE?', p, { tam: 56 });
    } },
  { desde: 4, nombre: '4 · 6 cucharaditas · el triple', dibuja(t, a) {
      enSala(CX, t); const k = prog(t, a.ini, a.fin); insignia(t, 'DÍA 1');
      const n = t < L(5).ini ? Math.round(lerp(0, 6, prog(t, L(4).ini + 0.5, L(4).ini + 1.5)) + 0.49) : 18;
      cubos(t, n, t < L(5).ini ? L(4).ini + 0.5 : L(5).ini, t < L(5).ini ? L(4).ini + 1.5 : L(5).ini + 0.9, t < L(5).ini ? 0 : 6);
      const p = OBR[1]; rp(p, CX + 0.25, 2.9, 0.6); const sorpresa = t > L(5).ini + 0.4; C(p, sorpresa ? { boca: 'o', alza: 1, ojos: 1.3 } : { boca: 'feliz' }); if (sorpresa) orejas(p); else piensa(p, 0);
      C(caraCer, { boca: sorpresa ? 'o' : 'feliz', alza: sorpresa ? 1 : 0 });
      camara([lerp(2.0, 1.7, k), lerp(2.7, 2.8, k), lerp(8.4, 7.8, k)], [0.75, 1.45, 1.5], 44);
      contador(t, L(4).ini + 0.3, { de: 0, a: 6, etiqueta: 'CUCHARADITAS · LO IDEAL', color: VERDE, hasta: L(5).ini - 0.02, dur: 1.0 });
      contador(t, L(5).ini, { de: 6, a: 18, etiqueta: 'LO QUE COME MUCHA GENTE', color: ROJO, dur: 0.8 });
    } },
  { desde: 6, nombre: '5 · Día 3: huelga', dibuja(t, a) {
      enSala(CX, t);
      if (t < L(8).ini - 0.06) {
        const k = prog(t, a.ini, L(8).ini); ponSirena(t, 0.3); C(caraCer, { boca: 'triste', cejas: -1 }); cerebroCuerpo.position.x = Math.sin(t * 38) * 0.03; cerebroCuerpo.rotation.z = Math.sin(t * 23) * 0.015;
        [[0, -2.1, 1.6, 0.7], [1, 2.1, 1.7, -0.7]].forEach(([i, x, z, ry]) => { const p = OBR[i]; rp(p, x, z, ry); orejas(p); C(p, { boca: 'triste', cejas: 1 }); p.cab.rotation.z = Math.sin(t * 3 + i) * 0.15; });
        camara([lerp(0.3, -0.2, k), 2.6, lerp(7.6, 7.0, k)], [0, 2.45, 0.4], 44);
        contador(t, L(6).ini - 0.05, { a: 'DÍA 3', etiqueta: 'SIN AZÚCAR', color: AMA, hasta: L(7).ini + 0.1 });
        if (t > L(7).ini + 0.1) insignia(t, 'DÍA 3');
        sintomas(t, [[L(7).ini + 0.6, 'ANTOJO'], [L(7).ini + 1.35, 'MAL HUMOR'], [L(7).ini + 2.0, 'DOLOR DE CABEZA']]);
      } else {
        const k = prog(t, L(8).ini, a.fin); ponSirena(t, 0.6); C(caraCer, { boca: 'triste', cejas: -1 }); insignia(t, 'DÍA 3');
        ['¡DULCE YA!', 'HUELGA', '¡AZÚCAR!', 'HUELGA'].forEach((txt, i) => { const p = OBR[i]; rp(p, -1.65 + i * 1.1, 2.7 + (i % 2) * 0.3, 0); camina(p, t + i * 0.25, 0.9); conLetrero(p, t, txt, i % 2 ? '#2f3a59' : '#d9332f'); C(p, { boca: 'triste', cejas: -1 }); });
        camara([lerp(0.4, 0, k), 2.1, lerp(8.2, 7.6, k)], [0, 1.75, 1.6], 44);
      }
    } },
  { desde: 9, nombre: '6 · CTA: sígueme', dibuja(t, a) {
      enEstudio(); const k = suave(prog(t, a.ini, a.fin)); camara([GX + lerp(-0.6, 0.3, k), 6.6, lerp(19, 17.5, k)], [GX, 6.9, 0], 38);
      saluda(GIG, t); C(GIG, { boca: 'feliz', habla: t < L(9).fin - 0.2 }); ORG_CER.emissiveIntensity = 0.25;
      pildora(t, L(9).ini + 0.05, [['SÍGUEME', AMA, 110]], { cy: 360 }); pildora(t, L(9).ini + 1.25, [['DÍA 9:', BLANCO, 66], ['INCREÍBLE', VERDE, 66]], { cy: 1270 });
    } },
  { desde: 10, nombre: '7 · Día 5: el páncreas descansa', dibuja(t, a) {
      enSala(PX, t);
      if (t < L(12).ini - 0.06) {
        const k = prog(t, a.ini, L(12).ini); C(caraPan, { boca: 'feliz', ojos: t > L(11).ini + 0.6 ? 0.15 : 1 });
        const p = OBR[0]; rp(p, PX - 0.1, 0.15, 0, 1.72); p.rotation.order = 'YXZ'; p.rotation.set(-PI / 2, PI / 2, 0); brazo(p, 0, 2.95); brazo(p, 1, 2.95); C(p, { boca: 'feliz', ojos: 0.12 });
        const q = OBR[1]; rp(q, PX + 1.75, 1.45, -0.4, -0.3); q.piernas.forEach(l => (l.rotation.x = -1.5)); brazo(q, 0, 0.5, -0.2); brazo(q, 1, 0.5, -0.2); C(q, { boca: 'feliz' }); q.cab.rotation.z = Math.sin(t * 2) * 0.08;
        camara([PX + lerp(-0.2, -0.5, k), lerp(3.2, 3.0, k), lerp(9.0, 8.4, k)], [PX - 0.8, 1.35, 0.3], 44);
        contador(t, L(10).ini - 0.05, { a: 'DÍA 5', etiqueta: 'SIN AZÚCAR', color: AMA, hasta: L(11).ini + 0.1 });
        if (t > L(11).ini + 0.1) { insignia(t, 'DÍA 5'); zzz(t, new THREE.Vector3(PX - 0.6, 2.0, 0.15)); pildora(t, L(11).ini + 0.5, [['PÁNCREAS', BLANCO, 70], ['DESCANSA', VERDE, 70]], { cy: 470 }); }
      } else {
        const k = prog(t, L(12).ini, a.fin); C(caraPan, { boca: 'o', cejas: 1, alza: 1 }); PANCREAS.position.x = PX + Math.sin(t * 40) * 0.03;
        [0, 1, 2].forEach(i => { const p = OBR[i]; rp(p, PX + (i - 1) * 1.3, 1.45, 0); brazo(p, 1, 2.2 + Math.sin(t * 14 + i) * 0.7, -0.4); brazo(p, 0, 1.2 + Math.sin(t * 14 + i + 1.5) * 0.6); C(p, { boca: 'o', cejas: 1 }); });
        lanzaInsulina(t, L(12).ini - 0.3);
        camara([PX + lerp(-0.4, 0.0, k), 2.8, lerp(9.0, 8.4, k)], [PX - 0.6, 1.9, 0.6], 46); insignia(t, 'DÍA 5');
        pildora(t, L(12).ini + 0.05, [['ANTES:', ROJO, 70], ['INSULINA A LO LOCO', BLANCO, 56]], { cy: 470 });
      }
    } },
  { desde: 13, nombre: '8 · Día 9: el hígado', dibuja(t, a) {
      enSala(HX, t); const k = suave(prog(t, a.ini, a.fin));
      camara([HX + lerp(1.4, 0.4, k), lerp(3.6, 3.2, k), lerp(9.6, 8.4, k)], [HX + 0.35, 1.45, 0.2], 46);
      const baja = prog(t, L(15).ini + 0.2, L(15).ini + 1.8); GRASA.forEach((m, i) => { if (i % 2 === 0) { const kk = clamp(baja * 2 - (i / GRASA.length)); m.scale.setScalar(m.userData.s * (1 - suave(kk))); } });
      C(caraHig, t > L(15).ini + 0.6 ? { boca: 'feliz', alza: 0.6 } : { boca: 'recta', cejas: 0.6 });
      if (t > L(14).ini) [[0, -2.45, 1.35, 0.5], [1, 2.75, 1.35, -0.5]].forEach(([i, x, z, ry]) => { const p = OBR[i]; rp(p, HX + x, z, ry); p.trapo.visible = true; brazo(p, 1, 0.5 + Math.sin(t * 10 + i) * 0.35, -0.9); C(p, { boca: 'feliz' }); });
      contador(t, L(13).ini - 0.05, { a: 'DÍA 9', etiqueta: 'SIN AZÚCAR', color: AMA, hasta: L(14).ini + 0.1 });
      if (t > L(14).ini + 0.1) insignia(t, 'DÍA 9');
      pildora(t, L(14).ini + 0.3, [['ESTUDIO', BLANCO, 62], ['9 DÍAS', AMA, 62]], { cy: 470, hasta: L(15).ini - 0.05 });
      contador(t, L(15).ini, { de: 7.2, a: 3.8, dec: 1, sufijo: '%', etiqueta: 'GRASA EN EL HÍGADO', color: VERDE, dur: 1.4 });
    } },
  { desde: 16, nombre: '9 · Día 14: la lengua', dibuja(t, a) {
      enSala(LX, t); const k = suave(prog(t, a.ini, a.fin));
      camara([LX + lerp(3.4, 2.4, k), lerp(3.6, 3.0, k), lerp(5.6, 5.0, k)], [LX, 0.6, 0.2], 42);
      const ola = prog(t, L(18).ini, L(18).fin - 0.3);
      PAPILAS.forEach(m => { const u = clamp(ola * 1.6 - (m.userData.z + 2.8) / 5.6 * 0.6); m.material.color.lerpColors(_gris, _rosa, u); m.scale.setScalar(1 + Math.sin(u * PI) * 0.8); });
      [[2, -0.7, 0.9, 0.4], [3, 0.75, -0.2, -0.3]].forEach(([i, x, z, ry]) => { const p = OBR[i]; rp(p, LX + x, z, ry, 0.78); C(p, { boca: 'feliz' }); if (t > L(18).ini) celebra(p, t + i); });
      contador(t, L(16).ini - 0.05, { a: 'DÍA 14', etiqueta: 'SIN AZÚCAR', color: AMA, hasta: L(17).ini + 0.1 });
      if (t > L(17).ini + 0.1) insignia(t, 'DÍA 14');
      pildora(t, L(18).ini + 0.4, [['SE RENUEVAN', BLANCO, 62], ['~10 DÍAS', AMA, 62]], { cy: 470 });
    } },
  { desde: 19, nombre: '10 · +40% más dulce · la fresa', dibuja(t, a) {
      enSala(LX, t); insignia(t, 'DÍA 14'); PAPILAS.forEach(m => m.material.color.copy(_rosa));
      if (t < L(21).ini - 0.06) {
        const k = prog(t, a.ini, L(21).ini), c = rebote(prog(t, L(19).ini + 0.2, L(19).ini + 0.6)); CUPCAKE.visible = true; CUPCAKE.position.set(LX, 0.82, 0.6); CUPCAKE.scale.setScalar(Math.max(0.01, c)); CUPCAKE.rotation.y = t * 0.4;
        [[2, -1.05, 0.4, 0.6], [3, 1.05, 0.5, -0.6]].forEach(([i, x, z, ry]) => { const p = OBR[i]; rp(p, LX + x, z, ry, 0.78); const w = t > L(20).ini + 0.5; C(p, w ? { boca: 'o', alza: 1, ojos: 1.3 } : { boca: 'feliz' }); if (w) orejas(p); });
        camara([LX + lerp(0.6, 0.2, k), lerp(2.4, 2.2, k), lerp(5.4, 4.8, k)], [LX, 1.25, 0.5], 42);
        pildora(t, L(19).ini + 0.3, [['ESTUDIO:', BLANCO, 60], ['MENOS AZÚCAR', AMA, 60]], { cy: 470, hasta: L(20).ini - 0.05 });
        contador(t, L(20).ini, { de: 0, a: 40, sufijo: '%', etiqueta: 'MÁS DULCE', color: AMA, dur: 1.2 });
        destellos(t, L(20).ini + 0.6, new THREE.Vector3(LX, 1.4, 0.6));
      } else {
        const k = prog(t, L(21).ini, a.fin), u = t - L(21).ini, y = u < 0.45 ? lerp(4, 0, (u / 0.45) ** 2) : Math.abs(Math.sin((u - 0.45) * 10)) * 0.25 * Math.exp(-(u - 0.45) * 4);
        FRESA.visible = true; FRESA.position.set(LX + 0.1, 1.38 + y, 0.7); FRESA.rotation.set(0, u * 0.8, Math.sin(u * 6) * 0.1 * Math.exp(-u));
        const p = OBR[2]; rp(p, LX - 0.85, 0.45, 0.7, 0.78); C(p, { boca: 'o', alza: 1, ojos: 1.3 }); if (u > 0.8) celebra(p, t);
        const q = OBR[3]; rp(q, LX + 1.0, 0.55, -0.6, 0.78); C(q, { boca: 'feliz', alza: 1 }); if (u > 0.9) celebra(q, t + 1);
        camara([LX + lerp(0.3, 0.1, k), lerp(2.2, 2.0, k), lerp(4.6, 4.1, k)], [LX, 1.3, 0.6], 40);
        destellos(t, L(21).ini + 0.5, new THREE.Vector3(LX + 0.1, 1.5, 0.7), 12, 230); globo(t, L(21).ini + 1.0, '¡CARAMELO!', p, { tam: 60 });
      }
    } },
  { desde: 22, nombre: '11 · Día 30', dibuja(t, a) {
      if (t < L(23).ini - 0.06) {
        enEstudio(); const k = suave(prog(t, a.ini, L(23).ini)); camara([GX + lerp(-1.5, 1.0, k), 6.6, lerp(21, 18.5, k)], [GX, 7.0, 0], 36);
        C(GIG, { boca: 'feliz', alza: 0.6 }); brazo(GIG, 0, 0.5); brazo(GIG, 1, 0.5);
        Object.values(ORG).forEach(o => { if (o.material && o.material !== ORG_CER) { o.material.emissive.set('#40ff8a'); o.material.emissiveIntensity = 0.45 + 0.2 * Math.sin(t * 5); } }); ORG_CER.emissive.set('#40ff8a'); ORG_CER.emissiveIntensity = 0.5;
        contador(t, L(22).ini - 0.05, { a: 'DÍA 30', etiqueta: 'SIN AZÚCAR', color: VERDE, cy: 400 });
      } else {
        enSala(CX, t); const k = prog(t, L(23).ini, a.fin); ponSirena(t, 0, true); C(caraCer, { boca: 'feliz', alza: 0.5, ojos: t > L(24).ini ? 0.15 : 1 }); insignia(t, 'DÍA 30', VERDE);
        [[0, -2.0, 1.9, 0.5], [1, 2.0, 1.9, -0.5], [2, -1.0, 2.8, 0.2]].forEach(([i, x, z, ry]) => { const p = OBR[i]; rp(p, x, z, ry); C(p, { boca: 'feliz' }); if (i === 2) celebra(p, t); else { brazo(p, 0, 0.3 + Math.sin(t * 4 + i) * 0.2); p.cab.rotation.z = Math.sin(t * 3 + i) * 0.12; } });
        camara([lerp(-0.5, 0.4, k), 2.6, lerp(8.0, 7.2, k)], [0, 2.0, 0.6], 44);
        pildora(t, L(23).ini + 0.2, [['ANTOJO', BLANCO, 70], ['APAGADO', VERDE, 70]], { cy: 470, hasta: L(24).ini - 0.05 });
        pildora(t, L(24).ini + 0.1, [['CUERPO', BLANCO, 70], ['TRANQUILO', VERDE, 70]], { cy: 470 });
      }
    } },
  { desde: 25, nombre: '12 · Día 1', dibuja(t, a) {
      enEstudio(); const k = suave(prog(t, a.ini, a.fin)); camara([GX + lerp(1.0, -0.5, k), 7.0, lerp(20, 18, k)], [GX, 7.4, 0], 36);
      celebra(GIG, t); C(GIG, { boca: 'o', alza: 1 }); Object.values(ORG).forEach(o => { if (o.material && o.material !== ORG_CER) { o.material.emissive.set('#40ff8a'); o.material.emissiveIntensity = 0.4; } });
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DENTRO DE TU CUERPO', color: AMA, cy: 400 }); confeti(t, a.ini + 0.15);
    } },
  { desde: 26, nombre: '13 · Comenta y sígueme', dibuja(t, a) {
      enSala(CX, t); const k = prog(t, a.ini, a.fin); ponSirena(t, 0, true); C(caraCer, { boca: 'feliz', habla: true });
      ['¿QUÉ', 'DEJO', 'MAÑANA?'].forEach((txt, i) => { const p = OBR[i]; rp(p, -0.98 + i * 0.98, 2.6, 0); conLetrero(p, t, txt, i === 2 ? '#d9332f' : '#2f3a59'); C(p, { boca: 'feliz' }); });
      const p = OBR[3]; rp(p, 2.2, 2.0, -0.4); saluda(p, t, 0); C(p, { boca: 'feliz' });
      camara([lerp(0.4, -0.2, k), 2.5, lerp(9.4, 8.9, k)], [0, 1.95, 1.4], 44);
      pildora(t, L(26).ini + 0.1, [['SÍGUEME', AMA, 96], ['▸', BLANCO, 70]], { cy: 450 });
      pildora(t, L(26).ini + 1.0, [['COMENTA:', BLANCO, 54], ['¿QUÉ DEJO MAÑANA?', AMA, 54]], { cy: 610 });
    } },
  { desde: 27, nombre: '14 · …dentro de ti suena esto (loop)', dibuja(t, a) {
      const fase = t - DUR, f = suave(prog(t, L(27).fin - 0.55, DUR - 0.15)); enSala(CX, fase);
      cerebroEstado(t, f, fase); if (f < 0.01) ponSirena(t, 0, false);
      corren(t, fase, f > 0.35);
      const k = suave(prog(t, a.ini, DUR)); camara([lerp(0.9, P0[0][0], k), lerp(3.0, P0[0][1], k), lerp(9.6, P0[0][2], k)], P0[1], P0[2]);
      alarmaUI(fase, f);
    } },
];
const _gris = new THREE.Color('#9a8a90'), _rosa = new THREE.Color('#ff5f8a');
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  TT = t; const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  base(); e.dibuja(t, e);
  composer.render();
  ui.clearRect(0, 0, W, H);
  const b = ui.createLinearGradient(0, H - 700, 0, H); b.addColorStop(0, 'rgba(20,10,30,0)'); b.addColorStop(1, 'rgba(20,10,30,0.35)'); ui.fillStyle = b; ui.fillRect(0, H - 700, W, 700);
  if (e.desde === 10 && t >= L(12).ini - 0.06) tinte(1);
  e.dibuja(t, e); subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.1); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,255,255,${(1 - f) * 0.35})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
