// Psicología en 1 minuto · Día 1 · Cómo pedir un aumento (números exactos + efecto ancla).
// Estilo nuevo: personajes de juguete con cara y gestos, colores vivos, subtítulos de 1-3 palabras abajo.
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

// ---------- oficina (en el origen) ----------
const OFI = new THREE.Group(); scene.add(OFI);
const ZJ = -2.55, ZE = 0.1;                    // z del jefe y de los empleados
{
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), new THREE.MeshStandardMaterial({ roughness: 0.6, map: lienzo(512, 512, (g, w, h) => {
    const r = azar(5); for (let i = 0; i < 8; i++) { const v = (r() - 0.5) * 26; g.fillStyle = `rgb(${214 + v},${166 + v},${112 + v})`; g.fillRect(0, i * 64, w, 62); g.fillStyle = 'rgba(120,80,40,0.35)'; g.fillRect(0, i * 64 + 62, w, 2);
      g.fillRect(((i * 197) % 400) + 40, i * 64, 2, 62); }
  }) })); piso.material.map.wrapS = piso.material.map.wrapT = THREE.RepeatWrapping; piso.material.map.repeat.set(4, 4);
  piso.rotation.x = -Math.PI / 2; piso.position.z = 0.5; piso.receiveShadow = true;
  const PARED = '#f4cdb2', ZOC = '#e3a98a';
  const fondo = caja(14, 5, 0.2, PARED); fondo.position.set(0, 2.5, -4.1);
  const frente = caja(14, 5, 0.2, '#f1c6a8'); frente.position.set(0, 2.5, 5.0);
  const izq = caja(0.2, 5, 9.2, PARED); izq.position.set(-6, 2.5, 0.45); const der = izq.clone(); der.position.x = 6;
  const z1 = caja(14, 0.25, 0.05, ZOC); z1.position.set(0, 0.12, -3.98); const z2 = z1.clone(); z2.position.z = 4.88;
  // ventana con atardecer
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({ map: lienzo(512, 372, (g, w, h) => {
    pintaCielo(g, w, h); g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(w * 0.62, h * 0.62, 46, 0, 7); g.fill();
    g.fillStyle = '#9b7fc0'; g.beginPath(); g.ellipse(w * 0.25, h, w * 0.45, h * 0.3, 0, 0, 7); g.fill(); g.fillStyle = '#7fc15f'; g.beginPath(); g.ellipse(w * 0.75, h * 1.05, w * 0.55, h * 0.25, 0, 0, 7); g.fill();
  }) })); vista.position.set(-2.7, 2.55, -3.99);
  const marco = new THREE.Group(); [[0, 0.83, 2.4, 0.1], [0, -0.83, 2.4, 0.1], [-1.15, 0, 0.1, 1.76], [1.15, 0, 0.1, 1.76], [0, 0, 0.06, 1.6], [0, 0, 2.2, 0.06]].forEach(([x, y, w, h]) => { const b = caja(w, h, 0.1, '#ffffff'); b.position.set(x, y, 0); marco.add(b); });
  marco.position.set(-2.7, 2.55, -3.95);
  // cuadro con gráfica que sube
  const graf = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.95), new THREE.MeshStandardMaterial({ map: lienzo(400, 292, (g, w, h) => {
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b8def'; [60, 95, 80, 140, 190].forEach((v, i) => g.fillRect(50 + i * 64, h - 40 - v, 40, v));
    g.strokeStyle = '#ef5b4b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 200); g.lineTo(170, 150); g.lineTo(240, 170); g.lineTo(345, 60); g.stroke();
  }), roughness: 0.7 })); graf.position.set(1.2, 2.7, -3.99);
  const gmarco = caja(1.42, 1.07, 0.06, '#6b4a33'); gmarco.position.set(1.2, 2.7, -4.0);
  // librero
  const lib = new THREE.Group(); const cuerpo = caja(1.5, 2.3, 0.5, '#8a5a3c'); cuerpo.position.y = 1.15; lib.add(cuerpo);
  const r = azar(11), col = ['#e2574c', '#4f8fe0', '#f2c14e', '#5fb36b', '#9a6fd1', '#f08a4b'];
  for (let f = 0; f < 3; f++) { const tabla = caja(1.4, 0.05, 0.46, '#6e452c'); tabla.position.set(0, 0.45 + f * 0.65, 0.03); lib.add(tabla); let x = -0.62;
    while (x < 0.55) { const w = 0.08 + r() * 0.07, h = 0.36 + r() * 0.16; const l = caja(w, h, 0.34, col[Math.floor(r() * 6)]); l.position.set(x + w / 2, 0.48 + f * 0.65 + h / 2, 0.05); lib.add(l); x += w + 0.015; } }
  lib.position.set(3.7, 0, -3.65);
  // planta
  const planta = new THREE.Group(); const maceta = cilindro(0.3, 0.22, 0.55, '#d9734e'); maceta.position.y = 0.28; planta.add(maceta);
  [[0, 0.95, 0, 0.36], [0.2, 1.2, 0.05, 0.28], [-0.2, 1.15, -0.05, 0.3], [0, 1.4, 0, 0.24]].forEach(([x, y, z, s]) => { const h = esfera(s, '#5cb04a'); h.position.set(x, y, z); planta.add(h); });
  planta.position.set(-4.7, 0, -3.3);
  // escritorio
  const mesa = new THREE.Group(); const tapa = caja(2.6, 0.1, 1.1, '#b9804f'); tapa.position.y = 0.86; const frontal = caja(2.5, 0.8, 0.06, '#9b6640'); frontal.position.set(0, 0.42, 0.5);
  const p1 = caja(0.08, 0.8, 1.0, '#9b6640'); p1.position.set(-1.2, 0.42, 0); const p2 = p1.clone(); p2.position.x = 1.2;
  const taza = cilindro(0.07, 0.06, 0.16, '#ffffff'); taza.position.set(-0.9, 0.99, 0.1);
  const papeles = caja(0.42, 0.04, 0.32, '#fbf6ea'); papeles.position.set(0.75, 0.93, 0.15); papeles.rotation.y = 0.2;
  const compu = caja(0.6, 0.4, 0.04, '#2e3440'); compu.position.set(-0.3, 1.13, -0.25); compu.rotation.x = -0.25; const pie = caja(0.08, 0.2, 0.08, '#2e3440'); pie.position.set(-0.3, 0.98, -0.3);
  mesa.add(tapa, frontal, p1, p2, taza, papeles, compu, pie); mesa.position.set(0, 0, -1.8);
  // pared del frente: puerta azul, reloj y póster
  const puerta = caja(1.1, 2.2, 0.08, '#3d6fb8'); puerta.position.set(1.6, 1.1, 4.88); const pmarco = caja(1.3, 2.35, 0.06, '#ffffff'); pmarco.position.set(1.6, 1.15, 4.9);
  const pomo = esfera(0.05, '#f2c14e', { metalness: 0.7, roughness: 0.3 }); pomo.position.set(1.25, 1.05, 4.82);
  const reloj = cilindro(0.32, 0.32, 0.05, '#ffffff'); reloj.rotation.x = Math.PI / 2; reloj.position.set(-1.4, 3.1, 4.88);
  const aguja = caja(0.03, 0.22, 0.02, '#333'); aguja.position.set(-1.4, 3.18, 4.84); const aguja2 = caja(0.15, 0.03, 0.02, '#333'); aguja2.position.set(-1.33, 3.1, 4.84);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.35), new THREE.MeshStandardMaterial({ map: lienzo(300, 405, (g, w, h) => {
    g.fillStyle = '#ffd36b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ef6b4b'; g.beginPath(); g.arc(w / 2, 150, 80, 0, 7); g.fill(); g.fillStyle = '#2f3a59'; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.fillText('¡TÚ', w / 2, 300); g.fillText('PUEDES!', w / 2, 352);
  }) })); poster.rotation.y = Math.PI; poster.position.set(-1.4, 1.8, 4.88);
  const sillon = new THREE.Group(); const asiento = caja(0.7, 0.12, 0.65, '#2f3a59'); asiento.position.y = 0.5; const resp = caja(0.7, 0.85, 0.12, '#2f3a59'); resp.position.set(0, 1.0, -0.33); sillon.add(asiento, resp); sillon.position.set(0, 0, -3.05);
  OFI.add(piso, fondo, frente, izq, der, z1, z2, vista, marco, graf, gmarco, lib, planta, mesa, puerta, pmarco, pomo, reloj, aguja, aguja2, poster, sillon);
}

// ---------- campus (lejos, en x = X0) ----------
const X0 = 60, CAMPUS = new THREE.Group(); scene.add(CAMPUS);
{
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mat('#82cf5c', { roughness: 0.9 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X0, 0, -20); suelo.receiveShadow = true;
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 22), mat('#f3d9d2', { roughness: 0.8 })); camino.rotation.x = -Math.PI / 2; camino.position.set(X0, 0.01, 7); camino.receiveShadow = true;
  const ed = new THREE.Group(); const LILA = '#efe8f8';
  const grada = caja(7.4, 0.35, 4.6, '#e3dbef'); grada.position.y = 0.17; const grada2 = caja(7.0, 0.35, 4.2, '#ebe4f5'); grada2.position.y = 0.5;
  const cuerpo = caja(6.4, 3.0, 3.0, LILA); cuerpo.position.set(0, 2.15, -0.5);
  const techo = caja(7.0, 0.4, 4.0, '#ffffff'); techo.position.set(0, 3.85, 0);
  const tri = new THREE.Shape(); tri.moveTo(-3.5, 0); tri.lineTo(3.5, 0); tri.lineTo(0, 1.25); tri.lineTo(-3.5, 0);
  const fronton = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 3.6, bevelEnabled: false }), mat('#f7f2ff')); fronton.position.set(0, 4.05, -1.8); fronton.castShadow = true;
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.36), new THREE.MeshBasicMaterial({ map: lienzo(680, 72, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3f7a'; g.font = '800 54px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '10px'; g.fillText('COLUMBIA', w / 2, h / 2 + 2); }) }));
  letrero.position.set(0, 3.85, 2.02);
  ed.add(grada, grada2, cuerpo, techo, fronton, letrero);
  for (let i = 0; i < 6; i++) { const c = cilindro(0.2, 0.22, 2.95, '#ffffff'); c.position.set(-2.75 + i * 1.1, 2.15, 1.55); ed.add(c); }
  for (let i = 0; i < 4; i++) { const v = caja(0.5, 1.0, 0.05, '#7d8fd6', { roughness: 0.3 }); v.position.set(-1.9 + i * 1.27, 2.2, 1.0); ed.add(v); }
  const puerta = caja(0.9, 1.5, 0.05, '#3d6fb8'); puerta.position.set(0, 1.45, 1.02); ed.add(puerta);
  ed.position.set(X0, 0, -6);
  CAMPUS.add(suelo, camino, ed);
  const r = azar(31);
  const arbol = (x, z, s) => { const g = new THREE.Group(); const tr = cilindro(0.09 * s, 0.12 * s, 1.0 * s, '#8b5a3a'); tr.position.y = 0.5 * s; const co = esfera(0.75 * s, ['#5db84b', '#4fa63f', '#6cc35a'][Math.floor(r() * 3)]); co.position.y = 1.45 * s; g.add(tr, co); g.position.set(X0 + x, 0, z); CAMPUS.add(g); };
  [[-2.6, 5, 1.1], [2.8, 3.5, 1.2], [-3.4, 1.0, 0.9], [4.2, -1.5, 1.3], [-5.0, -3.5, 1.4], [5.6, 6.5, 1.0], [-6.5, 7.5, 1.2], [6.8, 0.5, 1.1], [-8, -9, 1.6], [8.5, -10, 1.5]].forEach(a => arbol(...a));
  [[-1.4, 9, 0.35], [1.5, 10, 0.3], [-1.3, 3.2, 0.3], [1.3, 2.4, 0.32]].forEach(([x, z, s]) => { const b = esfera(s, '#5ab046'); b.position.set(X0 + x, s * 0.6, z); CAMPUS.add(b); });
  [[-22, -45, 16, '#a68cd0'], [10, -50, 20, '#b99bd8'], [30, -40, 13, '#93c96b'], [-8, -38, 10, '#8cc363']].forEach(([x, z, s, c]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 16), mat(c, { roughness: 1 })); m.scale.y = 0.45; m.position.set(X0 + x, -1, z); CAMPUS.add(m); });
}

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

const tu = persona({ camisa: '#3f6fd8', pelo: '#5b3a22' });
const otro = persona({ camisa: '#ef7c3c', pelo: '#1f1a1a', piel: '#d9a47c' });
const jefe = persona({ camisa: '#5f6b7d', pantalon: '#3a4150', calvo: true, pelo: '#9aa0a8', bigote: '#8d939c', corbata: '#d6453d', escala: 1.06 });
scene.add(tu, otro, jefe);
const GENTE = [tu, otro, jefe];
const CASA = new Map([[tu, [0.62, 0, ZE, Math.PI]], [otro, [-0.62, 0, ZE, Math.PI]], [jefe, [0, 0, ZJ, 0]]]);
function reset(p) {
  const [x, y, z, ry] = CASA.get(p); p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala);
  p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0));
}
function camina(p, t, vel = 1) { const s = Math.sin(t * 9 * vel); p.piernas[0].rotation.x = s * 0.5; p.piernas[1].rotation.x = -s * 0.5; brazo(p, 0, 0.08, -s * 0.45); brazo(p, 1, 0.08, s * 0.45); p.position.y = Math.abs(Math.cos(t * 9 * vel)) * 0.05; }
const cabeza3D = (p, dy = 0.42) => new THREE.Vector3(p.position.x, p.position.y + (1.72 + 0.3) * p.scale.y + dy, p.position.z);

// ---------- utilería 3D ----------
const texBillete = lienzo(128, 64, (g, w, h) => { g.fillStyle = '#5cb85c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f7d32'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#e8f5e9'; g.beginPath(); g.arc(w / 2, h / 2, 17, 0, 7); g.fill(); g.fillStyle = '#2f7d32'; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 1); });
const BILL = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: texBillete, side: THREE.DoubleSide, roughness: 0.6 })); m.castShadow = true; scene.add(m); return m; });
let nBill = 0;
function billetes(t, t0, [cx, cy, cz], { n = 24, ancho = 2.4, sube = false } = {}) {
  if (t < t0) return; const r = azar(91 + Math.round(t0 * 10));
  for (let i = 0; i < n && nBill < BILL.length; i++) {
    const m = BILL[nBill++], a = r(), b = r(), c = r(), u = (t - t0) * (0.5 + b * 0.35) + a;
    const k = sube ? u % 1 : 1 - (u % 1), y = cy + (sube ? k * 3.2 : k * 3.6);
    m.visible = sube || (t - t0) * (0.5 + b * 0.35) + a < 1 + a + 3 ? true : false;
    m.position.set(cx + (a - 0.5) * ancho + Math.sin(u * 6 + i) * 0.25, y, cz + (c - 0.5) * ancho * 0.6); m.rotation.set(u * 7 + i, u * 5, u * 3);
    if (!sube && t - t0 < (a ? 0 : 0)) m.visible = false;
  }
}
const ANCLA = new THREE.Group(); scene.add(ANCLA);
{
  const m = mat('#3e4757', { metalness: 0.6, roughness: 0.35 }); const ad = (geo, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; ANCLA.add(o); return o; };
  ad(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 14), 0, 0.55, 0); ad(new THREE.TorusGeometry(0.1, 0.03, 10, 24), 0, 1.09, 0); ad(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 12), 0, 0.88, 0, Math.PI / 2);
  ad(new THREE.TorusGeometry(0.36, 0.045, 10, 28, Math.PI), 0, 0.46, 0, Math.PI); [-1, 1].forEach(s => ad(new THREE.ConeGeometry(0.08, 0.2, 12), s * 0.36, 0.52, 0));
  ad(new THREE.CylinderGeometry(0.018, 0.018, 6, 8), 0, 4.15, 0);
}
const _carteles = {};
function cartel(txt, color = '#2f3a59') {
  if (_carteles[txt + color]) return _carteles[txt + color];
  const tex = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 34); g.fill(); g.lineWidth = 12; g.strokeStyle = color; g.stroke();
    g.fillStyle = color; g.font = '800 150px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 8); });
  const lado = mat('#ffffff'), m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.05), [lado, lado, lado, lado, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), lado]);
  m.castShadow = true; scene.add(m); return (_carteles[txt + color] = m);
}
const P_CARTEL = new THREE.Vector3(-0.15, 0.91, -1.55);
function ponCartel(t, t0, txt, color) { const m = cartel(txt, color); if (t < t0) return m; const k = rebote(prog(t, t0, t0 + 0.35)); m.visible = true; m.position.set(P_CARTEL.x, P_CARTEL.y + 0.225 * k, P_CARTEL.z); m.scale.set(k, k, 1); m.rotation.set(-0.12, 0.08, 0); return m; }
function caeAncla(t, t0) {
  if (t < t0) return; const u = t - t0, k = clamp(u / 0.45), y = u < 0.45 ? lerp(5, 0, k * k) : Math.abs(Math.sin((u - 0.45) * 12)) * 0.15 * Math.exp(-(u - 0.45) * 6);
  ANCLA.visible = true; ANCLA.position.set(0.55, 0.91 + y, -1.65); ANCLA.scale.setScalar(0.62); ANCLA.rotation.set(0, -0.4, Math.sin(u * 8) * 0.12 * Math.exp(-u * 3));
}

// ---------- capa 2D ----------
const ui = document.getElementById('ui').getContext('2d');
const _v = new THREE.Vector3();
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
const SUBS = ['¿Sabías que pedir *4.850…*', '…te puede dar *más* que pedir *5.000?*', '*Mira.*', 'Dos empleados piden un *aumento.*', 'Uno pide *5.000.*',
  'El otro, *4.850.*', 'Al de 5.000 le contraofertan *muy abajo.*', 'Al otro, *casi no* le regatean.', '*¿Por qué?*', 'En *2013,* la *Universidad de Columbia* lo puso a prueba.',
  'Un número *redondo* suena *inventado.*', 'Y lo inventado *se regatea.*', 'Pero un número *exacto…*', '…suena a que *hiciste la cuenta.*', 'Como si supieras algo que *tu jefe no sabe.*',
  '*Sígueme,* que falta el *segundo truco.*', '*Pide tú primero.*', 'El *primer número* que se dice en la mesa…', '…se queda *pegado* en la cabeza del otro.', 'Se llama *efecto ancla.*',
  'Si tu jefe dice *"3.000"…*', '…toda la charla gira alrededor de *3.000.*', 'Si tú dices *"4.850"…*', '…ahora gira alrededor de *tu número.*', 'Pero *ojo:* tiene que ser *creíble.*',
  'Si *exageras,* tu jefe *deja de escucharte.*', '*Entonces:*', 'pide *tú primero…*', '…con un número *exacto…*', '…y dando *una razón.*',
  '*Día uno* enseñando psicología de la *influencia.*', 'Comenta *"aumento"…*', '…y *sígueme,* que mañana te enseño a detectar a un *mentiroso.*'];
const HABLADO = { '4.850': 30, '5.000': 9, '3.000': 8, '2013,': 14 };     // peso de cada cifra según lo que dura dicha en voz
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
function contador(t, t0, { de, a, etiqueta, color = '#fff4d8', cy = 430, dur = 0.7, hasta = 1e9, sufijo = '' }) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), v = de === undefined ? a : lerp(de, a, suave(prog(t, t0 + 0.15, t0 + 0.15 + dur))), esc = lerp(0.55, 1, rebote(k));
  const val = typeof a === 'string' ? a : miles(v) + sufijo;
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

// ---------- cámara y escenas ----------
function camara(pos, obj, fov = 40) { cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...obj); cam.fov = fov; cam.updateProjectionMatrix(); }
function base() {
  OFI.visible = true; CAMPUS.visible = false; scene.fog = null; luces(0, -1); cielo.intensity = 1.7; sol.intensity = 2.3;
  GENTE.forEach(reset); [tu, otro].forEach(p => cara(p, 0)); cara(jefe, 0, { boca: 'recta' });
  BILL.forEach(b => (b.visible = false)); nBill = 0; ANCLA.visible = false; Object.values(_carteles).forEach(c => (c.visible = false));
}
let TT = 0; const C = (p, o = {}) => cara(p, TT, o);
function enCampus() { OFI.visible = false; CAMPUS.visible = true; scene.fog = NIEBLA; luces(X0, 4); jefe.visible = false; }
// tomas de la oficina
const OTS_TU = (k, o = {}) => camara([0.3 + lerp(0, 0.12, k) + (o.x || 0), 1.78, -1.5 + lerp(0, 0.15, k)], [0.62, 1.5 + (o.y || 0), ZE], o.fov || 44);
const OTS_OTRO = (k, o = {}) => camara([-0.3 - lerp(0, 0.12, k) + (o.x || 0), 1.78, -1.5 + lerp(0, 0.15, k)], [-0.62, 1.5 + (o.y || 0), ZE], o.fov || 44);
const AL_JEFE = (k, lado = 1, o = {}) => camara([lado * lerp(0.3, 0.18, k), 1.95, -0.75 - lerp(0, 0.15, k)], [0, 1.78 + (o.y || 0), ZJ], o.fov || 42);
const ANCHO = k => camara([lerp(-0.4, 0.4, k), 2.75, -3.75], [0, 1.25, 0.3], 44);
const MESA = (k, o = {}) => camara([lerp(0.8, 0.6, k) + (o.x || 0), lerp(3.4, 3.2, k), lerp(1.0, 0.75, k)], [0.1, 1.05, -1.75], 40);

const ESCENAS = [
  { desde: 0, nombre: '1 · ¿Sabías que pedir 4.850…?', dibuja(t, a) {
      const corte = L(1).ini - 0.06;
      if (t < corte) {                                  // 1A: tú, de frente, pidiendo 4.850
        const k = prog(t, 0, corte); OTS_TU(k, { x: 0.05 }); C(tu, { habla: t > 0.5 && t < 2.8, alza: 0.4 }); C(jefe, { boca: 'recta' }); brazo(tu, 1, 0.3, -0.5);
        globo(t, 0.9, '4.850', tu, { color: '#2f8f3a', tam: 80 });
      } else {                                          // 1B: los dos; ¿4.850 > 5.000?
        const k = prog(t, corte, a.fin); ANCHO(k); C(tu, { boca: 'feliz' }); C(otro, { boca: 'feliz', alza: 0.5 });
        globo(t, corte + 0.02, '4.850', tu, { color: '#2f8f3a', tam: 60 }); globo(t, L(1).ini + 0.9, '5.000', otro, { color: '#d9463a', tam: 60 });
        pildora(t, L(1).ini + 0.5, [['4.850', VERDE, 96], ['>', BLANCO, 80], ['5.000', ROJO, 96], ['?', BLANCO, 80]]);
      }
    } },
  { desde: 2, nombre: '2 · Dos empleados piden un aumento', dibuja(t, a) {
      const k = suave(prog(t, a.ini, a.fin)); camara([lerp(2.4, 1.3, k), lerp(2.6, 2.2, k), lerp(4.2, 3.4, k)], [0, 1.25, -1.2], 42);
      C(jefe, { boca: 'feliz' }); C(tu); C(otro); tu.cab.rotation.y = 0.2; otro.cab.rotation.y = -0.2;
      pildora(t, L(3).ini + 0.9, [['AUMENTO', AMA, 96], ['↑', VERDE, 96]]);
    } },
  { desde: 4, nombre: '3 · Uno pide 5.000', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); OTS_OTRO(k); C(otro, { habla: t < L(4).fin - 0.1, alza: 0.4 }); brazo(otro, 0, 0.25, -0.6); C(jefe, { boca: 'recta' });
      globo(t, L(4).ini + 0.55, '5.000', otro, { color: '#d9463a', tam: 84 });
    } },
  { desde: 5, nombre: '4 · El otro, 4.850', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); OTS_TU(k); C(tu, { habla: t > L(5).ini + 0.4 && t < L(5).fin - 0.1, alza: 0.3 }); brazo(tu, 1, 0.25, -0.6); C(jefe, { boca: 'recta' });
      globo(t, L(5).ini + 0.55, '4.850', tu, { color: '#2f8f3a', tam: 84 });
    } },
  { desde: 6, nombre: '5 · Al de 5.000: muy abajo', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); AL_JEFE(k, -1); C(jefe, { habla: t > L(6).ini + 0.9 && t < L(6).fin - 0.2, cejas: -1 }); jefe.cab.rotation.y = -0.22;
      globo(t, L(6).ini + 1.0, '3.000', jefe, { color: '#d9463a', tam: 80 });
      contador(t, L(6).ini + 1.0, { de: 5000, a: 3000, etiqueta: 'CONTRAOFERTA', color: ROJO, dur: 0.7 });
    } },
  { desde: 7, nombre: '6 · Al otro, casi no le regatean', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); AL_JEFE(k, 1); C(jefe, { habla: t > L(7).ini + 0.3 && t < L(7).fin - 0.1, boca: 'feliz' }); jefe.cab.rotation.y = 0.22;
      globo(t, L(7).ini + 0.4, '4.700', jefe, { color: '#2f8f3a', tam: 80 });
      contador(t, L(7).ini + 0.4, { de: 4850, a: 4700, etiqueta: 'CONTRAOFERTA', color: VERDE, dur: 0.6 });
    } },
  { desde: 8, nombre: '7 · ¿Por qué? Columbia', dibuja(t, a) {
      const corte = L(9).ini - 0.06;
      if (t < corte) {                                  // 7A: encoge los hombros
        OTS_TU(0.5); encoge(tu); C(tu, { boca: 'o', cejas: 1, alza: 1 });
        pildora(t, a.ini + 0.05, [['?', AMA, 130]], { cy: 520 });
      } else {                                          // 7B: el campus
        const k = suave(prog(t, corte, a.fin)); enCampus();
        tu.position.set(X0 + 0.45, 0, 7.2); tu.rotation.y = Math.PI; otro.position.set(X0 - 0.45, 0, 7.2); otro.rotation.y = Math.PI; C(tu); C(otro); tu.cab.rotation.x = -0.25; otro.cab.rotation.x = -0.25;
        camara([X0 + lerp(1.4, 0.4, k), lerp(2.0, 2.6, k), lerp(13.5, 11.5, k)], [X0, lerp(1.6, 2.6, k), -4], 42);
        pildora(t, corte + 0.45, [['COLUMBIA', AMA, 72], ['2013', BLANCO, 60]]);
      }
    } },
  { desde: 10, nombre: '8 · Redondo = inventado', dibuja(t, a) {
      const corte = L(11).ini - 0.06;
      if (t < corte) {                                  // 8A: el jefe desconfía de 5.000
        const k = prog(t, a.ini, corte); AL_JEFE(k, -1); C(jefe, { boca: 'recta', cejas: -0.6, ceja1: 0.9 }); piensa(jefe, 0); jefe.cab.rotation.y = -0.2;
        globo(t, a.ini + 0.2, '5.000?', jefe, { color: '#d9463a', tam: 64 });
        pildora(t, L(10).ini + 0.6, [['REDONDO', BLANCO, 66], ['=', BLANCO, 66], ['INVENTADO', ROJO, 66]]);
      } else {                                          // 8B: y se regatea
        const k = prog(t, corte, a.fin); OTS_OTRO(k, { fov: 30 }); encoge(otro); C(otro, { boca: 'triste', cejas: 1 }); otro.cab.rotation.x = 0.15;
        pildora(t, corte + 0.3, [['SE REGATEA', ROJO, 84]]);
        contador(t, corte + 0.3, { de: 5000, a: 3000, etiqueta: '5.000 → 3.000', color: ROJO, dur: 0.6, cy: 640, hasta: a.fin });
      }
    } },
  { desde: 12, nombre: '9 · Un número exacto', dibuja(t, a) {
      const corte = L(14).ini - 0.06;
      if (t < corte) {                                  // 9A: la cuenta
        const k = prog(t, a.ini, corte); OTS_TU(k, { y: 0.25 }); C(tu, { boca: 'feliz', habla: t > L(13).ini && t < L(13).fin - 0.1 }); piensa(tu, 1);
        hoja(t, a.ini + 0.15, [['Mercado', '4.600'], ['Proyectos', '+180'], ['Horas extra', '+70'], ['—'], ['TOTAL', '4.850', '#2f8f3a']]);
      } else {                                          // 9B: el jefe, impresionado
        const k = prog(t, corte, a.fin); AL_JEFE(k, 1, { fov: 30 }); C(jefe, { boca: 'o', alza: 1, ojos: 1.3 }); jefe.cab.rotation.set(-0.06, 0.18, 0.05);
        pildora(t, corte + 0.6, [['¿SABE ALGO', BLANCO, 66], ['QUE YO NO?', AMA, 66]]);
      }
    } },
  { desde: 15, nombre: '10 · Sígueme (CTA a la mitad)', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); tu.rotation.y = 0; saluda(tu, t); C(tu, { boca: 'feliz', habla: t < L(15).fin - 0.1, alza: 0.4 }); C(jefe, { boca: 'recta' });
      camara([0.62 + lerp(-0.4, 0, k), 1.65, lerp(3.4, 3.0, k)], [0.62, 1.5, ZE], 38);
      pildora(t, a.ini + 0.1, [['SÍGUEME', AMA, 104], ['▸', BLANCO, 90]]);
    } },
  { desde: 16, nombre: '11 · Pide tú primero', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); OTS_TU(k, { fov: 36 }); brazo(tu, 1, 2.95); C(tu, { boca: 'feliz', alza: 0.6 });
      pildora(t, a.ini + 0.1, [['1º', VERDE, 104], ['PIDE TÚ', BLANCO, 84]]);
    } },
  { desde: 17, nombre: '12 · Efecto ancla', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); MESA(k); C(jefe, { boca: 'o', alza: 0.6 });
      ponCartel(t, L(17).ini + 0.45, '4.850', '#2f8f3a'); caeAncla(t, L(18).ini + 0.15);
      pildora(t, L(19).ini + 0.2, [['EFECTO', BLANCO, 76], ['ANCLA', AMA, 96], ['⚓', BLANCO, 76]]);
    } },
  { desde: 20, nombre: '13 · Si tu jefe dice 3.000', dibuja(t, a) {
      const corte = L(21).ini - 0.06;
      if (t < corte) { const k = prog(t, a.ini, corte); AL_JEFE(k, 1); C(jefe, { habla: t > L(20).ini + 0.6, cejas: -0.4 }); globo(t, L(20).ini + 0.7, '3.000', jefe, { color: '#d9463a', tam: 84 }); }
      else { const k = prog(t, corte, a.fin); MESA(k, { x: -0.3 }); ponCartel(t, corte, '3.000', '#d9463a'); caeAncla(t, corte + 0.05); C(tu, { boca: 'triste' }); C(otro, { boca: 'triste' });
        orbita(t, corte + 0.5, new THREE.Vector3(P_CARTEL.x, 1.2, P_CARTEL.z), ['2.800', '3.100', '3.200', '2.900'], '#d9463a'); }
    } },
  { desde: 22, nombre: '14 · Si tú dices 4.850', dibuja(t, a) {
      const corte = L(23).ini - 0.06;
      if (t < corte) { const k = prog(t, a.ini, corte); OTS_TU(k); C(tu, { habla: t > L(22).ini + 0.5 && t < L(22).fin - 0.1, alza: 0.5 }); brazo(tu, 1, 0.3, -0.7); globo(t, L(22).ini + 0.6, '4.850', tu, { color: '#2f8f3a', tam: 84 }); }
      else { const k = prog(t, corte, a.fin); MESA(k, { x: 0.3 }); ponCartel(t, corte, '4.850', '#2f8f3a'); caeAncla(t, corte + 0.05); C(jefe, { boca: 'o', alza: 0.8 });
        orbita(t, corte + 0.5, new THREE.Vector3(P_CARTEL.x, 1.2, P_CARTEL.z), ['4.700', '4.800', '4.900', '4.750'], '#2f8f3a'); }
    } },
  { desde: 24, nombre: '15 · Ojo: que sea creíble', dibuja(t, a) {
      const corte = L(25).ini - 0.06;
      if (t < corte) { const k = prog(t, a.ini, corte); OTS_TU(k); piensa(tu, 1); C(tu, { boca: 'recta', cejas: 0.6 });
        pildora(t, a.ini + 0.15, [['OJO:', ROJO, 80], ['CREÍBLE', BLANCO, 80]]); }
      else { const k = prog(t, corte, a.fin), gira = suave(prog(t, L(25).ini + 0.8, L(25).ini + 1.5)); camara([lerp(0.1, -0.1, k), 2.15, lerp(-0.45, -0.6, k)], [0, 1.6, ZJ], 52); globo(t, corte + 0.1, '¡20.000!', tu, { color: '#d9463a', tam: 70, hasta: L(25).ini + 0.8 });
        C(jefe, { boca: 'triste', cejas: -1 }); orejas(jefe); jefe.rotation.y = gira * 2.6; brazo(tu, 0, 2.2); C(tu, { habla: true });
        pildora(t, L(25).ini + 0.6, [['✕', ROJO, 80], ['EXAGERAR', BLANCO, 80]]); }
    } },
  { desde: 26, nombre: '16 · Resumen', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), mano = suave(prog(t, L(29).ini, L(29).ini + 0.4));
      tu.position.set(0.25, 0, -0.75); camara([lerp(1.9, 1.5, k), 2.25, lerp(3.6, 3.2, k)], [0.1, 1.35, -1.4], 40);
      jefe.position.z = ZJ + 0.35; brazo(jefe, 1, 0.1, -1.35 * mano); brazo(tu, 0, 0.1, -1.35 * mano); C(jefe, { boca: mano > 0.5 ? 'feliz' : 'recta' }); C(tu, { boca: 'feliz' });
      billetes(t, L(29).ini + 0.5, [0.2, 1.6, -1.2], { n: 26, ancho: 2.6 });
      lista(t, [[L(27).ini, 'PIDE TÚ PRIMERO'], [L(28).ini + 0.2, 'NÚMERO EXACTO'], [L(29).ini + 0.35, 'DA UNA RAZÓN']]);
    } },
  { desde: 30, nombre: '17 · Día 1', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); enCampus(); otro.visible = false; tu.position.set(X0, 0, 6.6); tu.rotation.y = 0; celebra(tu, t); C(tu, { boca: 'o', alza: 1 });
      camara([X0 + lerp(-0.7, 0.4, k), 1.7, lerp(12.0, 11.2, k)], [X0, 1.85, 6.6], 40);
      billetes(t, a.ini + 0.2, [X0, 1.4, 6.6], { n: 30, ancho: 3.0 });
      contador(t, a.ini + 0.2, { a: 'DÍA 1', etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', color: AMA });
    } },
  { desde: 31, nombre: '18 · Comenta AUMENTO', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); enCampus(); tu.position.set(X0 + 0.45, 0, 6.6); tu.rotation.y = -0.2; otro.position.set(X0 - 0.5, 0, 6.3); otro.rotation.y = 0.25;
      saluda(tu, t); brazo(otro, 0, 2.6 + Math.sin(t * 11 + 1) * 0.3); C(tu, { boca: 'feliz' }); C(otro, { boca: 'feliz' });
      camara([X0 + lerp(0.5, -0.3, k), lerp(2.0, 2.4, k), lerp(12.4, 13.2, k)], [X0, 2.0, 6.4], 40);
      contador(t, L(31).ini - 0.05, { a: 'AUMENTO', etiqueta: 'COMENTA', color: AMA, cy: 450 });
      pildora(t, L(32).ini + 0.2, [['SÍGUEME', AMA, 84], ['▸', BLANCO, 70]], { cy: 680 });
      pildora(t, L(32).ini + 1.4, [['MAÑANA:', BLANCO, 44], ['CÓMO DETECTAR A UN MENTIROSO', AMA, 44]], { cy: 820 });
    } },
];
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  TT = t; const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  base(); e.dibuja(t, e);                     // 1ª pasada: coloca lo 3D
  composer.render();
  ui.clearRect(0, 0, W, H);
  const b = ui.createLinearGradient(0, H - 700, 0, H); b.addColorStop(0, 'rgba(20,10,30,0)'); b.addColorStop(1, 'rgba(20,10,30,0.35)'); ui.fillStyle = b; ui.fillRect(0, H - 700, W, 700);
  e.dibuja(t, e); subtitulo(t);              // 2ª pasada: lo 2D (la 3D se recoloca igual) y subtítulos encima
  const f = prog(t, e.ini, e.ini + 0.1); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,255,255,${(1 - f) * 0.35})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
