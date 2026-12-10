// Dentro de tu gato · Día 1 · Qué siente tu gato cuando lo duermen (≈5 min, en loop).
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
const NUM = { 'dos mil trece': '2013', 'dos mil diecinueve': '2019', 'Día uno': 'Día 1' };
const CLAVE = new Set('dolió miedo ahí paso griego buena muerte esconden dolor presa ronroneando ronroneo feliz calmarse cuidando sedante pinchazo vacuna afloja lenta profunda sol profundamente olerte escucharte pentobarbital vena dormido anestésico inconsciente cerebro interruptores conciencia respiración corazón despertar sígueme ojos músculo suspiro agónica reflejo temblores luchando vejiga fríos ciencia tokio extraños dueño orejas reconocían oregón seguro bebé quédate háblale voz casa rincón manta ti castigues calma pronto tarde semana escala culpa vida sufrimiento amarlo nombre'.split(' '));
const HABLADO = { '2013': 16, '2019': 18, '1': 4 };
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
function base() {
  scene.background = FONDOS.ambar; PERRO.visible = CAMA.visible = true; MESA.visible = false; MANO.visible = MANO_VET.visible = VIA.visible = PLATO.visible = false;
  PERRO.position.set(0, 0, 0); PERRO.rotation.set(0, 0, 0); CABEZA.position.copy(CAB0); CABEZA.rotation.set(0, 0, 0); PATAS.forEach(p => (p.rotation.x = 0));
  cielo.intensity = 1.1; sol.intensity = 2.6; contra.intensity = 1.6; contra.color.set(0xff9a4a); ojos(false); respira(0, 1);
}
function ojos(abiertos) { OJOS.forEach(o => { o.abierto.visible = abiertos; o.cerrado.visible = !abiertos; }); }
function respira(t, amp = 1, per = 3.6) { const s = Math.sin(t * 2 * PI / per) * 0.035 * amp; TRONCO.scale.set(1, 1 + s, 1 + s * 0.6); CABEZA.position.y = CAB0.y + s * 0.4; }
function soloPanel(fondo) { PERRO.visible = CAMA.visible = MESA.visible = false; MANO.visible = MANO_VET.visible = VIA.visible = PLATO.visible = false; scene.background = FONDOS[fondo]; }
function enClinica() { CAMA.visible = false; MESA.visible = true; scene.background = FONDOS.clinica; PERRO.position.y = 0.04; cielo.intensity = 1.5; contra.color.set(0xbfe0ff); contra.intensity = 1.0; }
const P0 = [[0.6, 2.3, 7.0], [0.35, 0.8, 0], 36];                                   // toma del primer y último cuadro
const TOMAS = {
  hero: k => camara([lerp(P0[0][0], 0.35, k), lerp(P0[0][1], 2.1, k), lerp(P0[0][2], 6.3, k)], P0[1], P0[2]),
  cabeza: k => camara([lerp(2.9, 2.6, k), lerp(2.1, 2.0, k), lerp(5.2, 4.8, k)], [0.75, 0.85, 0], 34),
  cabezaFrente: k => camara([lerp(5.6, 5.2, k), 2.0, lerp(2.9, 2.6, k)], [0.6, 0.8, 0], 34),
  arriba: k => camara([lerp(0.6, 0.2, k), 6.8, lerp(2.9, 2.5, k)], [0.2, 0.5, 0], 38),
  pata: k => camara([lerp(3.4, 3.1, k), 1.7, lerp(4.5, 4.2, k)], [0.85, 0.55, 0.2], 34),
  pecho: k => camara([lerp(0.6, 0.2, k), 2.2, lerp(6.2, 5.8, k)], [0.15, 0.7, 0], 36),
  lado: k => camara([lerp(-1.0, 0.6, k), 2.0, 6.6], [0.2, 0.75, 0], 38),
  lejos: k => camara([lerp(-0.4, 0.4, k), lerp(3.0, 2.6, k), lerp(10.5, 9.8, k)], [0.2, 0.9, 0], 36),
};
// escena base del perro durmiendo con la mano del dueño
function perroConMano(t, fase, toma, k, { manoOn = true, ojosA = false, amp = 1 } = {}) { respira(t, amp); ojos(ojosA); if (manoOn) acaricia(MANO, fase); TOMAS[toma](k); }
const puntoCabeza = () => pantalla(new THREE.Vector3(0.9, 1.05, 0.1));

const S = [];   // escenas: [desde (línea), nombre, dibuja(t, a)]
const E = (desde, nombre, dibuja) => S.push({ desde, nombre, dibuja });
const kk = (t, a) => suave(prog(t, a.ini, a.fin));

E(0, 'abre: gato dormido y la caricia', (t, a) => { perroConMano(t, t, 'hero', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y); polvoUI(t); });
E(2, '¿le dolió? ¿tuvo miedo?', (t, a) => { perroConMano(t, t, 'cabeza', kk(t, a)); interrogantes(t, L(2).ini, [[260, 760, 0.9, 0], [520, 640, 1.1, 1.2], [790, 780, 0.8, 2.6]]); });
E(5, 'paso a paso', (t, a) => { perroConMano(t, t, 'lejos', kk(t, a)); polvoUI(t); huella(W / 2 - 180, 1460, 0.9, aparece(t, L(5).ini + 1.4)); huella(W / 2, 1400, 0.9, aparece(t, L(5).ini + 2.0)); huella(W / 2 + 180, 1340, 0.9, aparece(t, L(5).ini + 2.6)); });
E(6, 'algo que hacía contigo', (t, a) => { perroConMano(t, t, 'cabezaFrente', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 20, 160); });
E(7, 'la palabra: eutanasia', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255');
  tarjeta(t, L(8).ini, W / 2, 820, 700, 170, 'EUTANASIA', { tam: 84, color: ORO, brillo: 1 });
  tarjeta(t, L(9).ini + 0.1, W / 2 - 200, 1080, 360, 170, 'EU\n= buena', { tam: 52 }); tarjeta(t, L(9).ini + 2.0, W / 2 + 200, 1080, 360, 170, 'THÁNATOS\n= muerte', { tam: 52 });
  if (t > L(10).ini) tarjeta(t, L(10).ini, W / 2, 1310, 640, 120, 'UNA BUENA MUERTE', { tam: 52, color: VERDE, borde: 'rgba(155,227,138,0.8)', brillo: 1 }); });
E(11, 'no es rendirse: cuidarlo', (t, a) => { perroConMano(t, t, 'arriba', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 16, 140); polvoUI(t); });
E(13, 'los gatos esconden el dolor', (t, a) => { perroConMano(t, t, 'lado', kk(t, a), { manoOn: false }); polvoUI(t); if (t > L(14).ini) pildora(t, L(14).ini + 0.2, 'ESCONDEN EL DOLOR', 1300, { color: CREMA }); });
E(15, 'débil = presa fácil', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); tarjeta(t, L(15).ini + 0.2, W / 2, 820, 620, 120, 'EN LA NATURALEZA', { tam: 46 });
  tarjeta(t, L(15).ini + 1.6, W / 2, 1040, 760, 190, 'VERSE DÉBIL\n= PRESA FÁCIL', { tam: 60, color: ROJO, borde: 'rgba(255,138,122,0.8)', brillo: 0.5 }); });
E(16, 'el ronroneo', (t, a) => { perroConMano(t, t, 'pecho', kk(t, a)); const [x, y] = pantalla(new THREE.Vector3(0.2, 0.7, 0.3)); ondas(t, x - 120, y, -1, '255,210,160'); ondas(t, x + 120, y, 1, '255,210,160');
  if (t > L(16).ini) pildora(t, L(16).ini + 1.2, 'RONRONEA AUNQUE SUFRA', 1340, { hasta: L(17).ini, tam: 54 });
  if (t > L(17).ini) pildora(t, L(17).ini + 0.3, 'NO SIEMPRE ES FELICIDAD', 1340, { hasta: L(18).ini, tam: 52, color: CREMA });
  if (t > L(18).ini) pildora(t, L(18).ini + 0.3, 'SE CALMA A SÍ MISMO', 1340, { tam: 54, color: VERDE }); });
E(19, 'se estaba cuidando', (t, a) => { perroConMano(t, t, 'cabeza', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 18, 150); if (t > L(19).ini + 2.5) pildora(t, L(19).ini + 2.7, 'SE ESTABA CUIDANDO', 1300, { color: VERDE }); });
E(20, '¿cómo se hace? sedante', (t, a) => { enClinica(); respira(t, 1); ojos(t < L(23).ini + 1); acaricia(MANO_VET, t, { alto: 1.02 });
  TOMAS[t < L(22).ini ? 'lado' : 'pata'](kk(t, a));
  if (t < L(22).ini && t > L(21).ini) tarjeta(t, L(21).ini + 0.3, W / 2, 1300, 760, 120, 'GUÍAS DE VETERINARIOS DE GATOS', { tam: 38 });
  if (t > L(22).ini) { const [x, y] = pantalla(new THREE.Vector3(0.95, 0.32, 0.25)); jeringa2D(t, L(22).ini + 0.2, x + 80, y - 110, -0.8, 0.8); }
  if (t > L(23).ini) pildora(t, L(23).ini + 0.3, 'SE AFLOJA', 1330, { color: AZUL }); });
E(24, 'respiración lenta', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255');
  const k = aparece(t, L(24).ini, 0.5); ui.save(); ui.globalAlpha = k; ui.strokeStyle = AZUL; ui.lineWidth = 10; ui.shadowColor = AZUL; ui.shadowBlur = 24; ui.beginPath();
  for (let x = 80; x <= W - 80; x += 6) { const y = 900 + Math.sin((x / 260 - t * 0.9)) * 120 * lerp(1, 0.6, prog(t, L(24).ini, L(24).fin)); x === 80 ? ui.moveTo(x, y) : ui.lineTo(x, y); } ui.stroke(); ui.restore();
  pildora(t, L(24).ini + 1.2, 'LENTA Y PROFUNDA', 1250, { color: AZUL }); });
E(25, 'dormido al sol', (t, a) => { perroConMano(t, t, 'arriba', kk(t, a), { manoOn: false }); scene.background = FONDOS.atardecer; polvoUI(t, '255,235,200'); });
E(26, 'profundamente dormido antes', (t, a) => { perroConMano(t, t, 'lejos', kk(t, a), { amp: 0.8 }); polvoUI(t); pildora(t, L(26).ini + 0.6, 'PROFUNDAMENTE DORMIDO', 1300, { tam: 54 }); });
E(27, 'el momento más importante', (t, a) => { perroConMano(t, t, 'cabeza', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 18, 150);
  if (t > L(28).ini) { ondas(t, x + 160, y - 40, 1, '255,220,170'); pildora(t, L(28).ini + 0.8, 'OLERTE', 1220, { hasta: L(28).ini + 2.0 }); pildora(t, L(28).ini + 2.1, 'ESCUCHARTE', 1220); } });
E(29, 'pentobarbital', (t, a) => { soloPanel('ambar'); polvoUI(t); frasco2D(t, L(29).ini + 0.8, W / 2, 960, L(30).ini); });
E(30, 'la vía / otra vía, ya dormido', (t, a) => { enClinica(); VIA.visible = t < L(31).ini; respira(t, 0.8); ojos(false); acaricia(MANO_VET, t, { alto: 1.02 }); TOMAS.pata(kk(t, a));
  if (t > L(31).ini) pildora(t, L(31).ini + 2.0, 'SIEMPRE YA DORMIDO', 1300, { color: VERDE }); });
E(32, 'anestésico, dosis alta', (t, a) => { soloPanel('ambar'); polvoUI(t); frasco2D(t, L(32).ini - 3, W / 2, 960, L(32).ini - 3);
  tarjeta(t, L(32).ini + 0.3, W / 2, 1400, 760, 110, 'ANESTÉSICO', { tam: 52 }); if (t > L(34).ini) tarjeta(t, L(34).ini + 0.3, W / 2, 1540, 760, 110, 'DOSIS MUCHO MÁS ALTA', { tam: 46, color: ROJO, borde: 'rgba(255,138,122,0.8)' }); });
E(35, 'la respuesta: inconsciente', (t, a) => { perroConMano(t, t, 'cabezaFrente', kk(t, a), { amp: lerp(1, 0.4, prog(t, L(36).ini, L(37).fin)) }); if (t > L(36).ini) pildora(t, L(36).ini + 0.3, 'INCONSCIENTE', 1230); });
E(37, 'el cerebro se apaga primero', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); cerebro2D(t, L(37).ini, W / 2, 940, { apagado: suave(prog(t, L(37).ini + 0.8, L(37).fin + 0.3)) }); });
E(38, 'la casa y los interruptores', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); ui.save(); ui.translate(W / 2, 1000); ui.scale(1.35, 1.35); ui.translate(-W / 2, -1000); casa2D(t, L(38).ini, W / 2, 1000, [L(39).ini + 0.6, L(40).ini + 0.5, L(41).ini + 0.7]); ui.restore();
  latido(t, L(41).ini - 0.2, W / 2, 1560, L(41).ini + 1.2, 700); });
E(42, 'él ya está dormido', (t, a) => { perroConMano(t, t, 'arriba', kk(t, a), { amp: 0.25 }); polvoUI(t); if (t > L(43).ini) pildora(t, L(43).ini + 0.2, 'YA ESTÁ DORMIDO', 1250, { hasta: L(44).ini - 0.1 }); if (t > L(44).ini) pildora(t, L(44).ini + 0.2, 'NO PUEDE DESPERTAR', 1250); });
E(45, 'CTA: sígueme', (t, a) => { perroConMano(t, t, 'hero', kk(t, a)); contador(t, L(45).ini + 0.2, 'SÍGUEME', 'ASÍ TE LLEGAN LOS PRÓXIMOS', { cy: 1220 }); const [x, y] = puntoCabeza(); chispas(t, x, y); });
E(46, 'lo que más asusta', (t, a) => { perroConMano(t, t, 'lejos', kk(t, a), { manoOn: false, amp: 0 }); scene.background = FONDOS.morado; polvoUI(t, '230,200,255'); });
E(47, 'uno: los ojos abiertos', (t, a) => { if (t < L(49).ini) { perroConMano(t, t, 'cabezaFrente', kk(t, a), { manoOn: false, ojosA: true, amp: 0 }); contador(t, L(47).ini, '1', 'LOS OJOS', { cy: 1260 }); }
  else { soloPanel('ambar'); ojo2D(t, L(49).ini, W / 2, 950, { abierto: lerp(1, 0.78, prog(t, L(50).ini, L(50).fin)) }); if (t > L(50).ini) pildora(t, L(50).ini + 1.2, 'EL MÚSCULO SE RELAJÓ', 1330); } });
E(51, 'dos: un último suspiro', (t, a) => { perroConMano(t, t, 'pecho', kk(t, a), { manoOn: false, amp: 0 });
  const s = t > L(52).ini + 2.0 && t < L(52).ini + 3.4 ? Math.sin((t - L(52).ini - 2.0) / 1.4 * PI) * 0.06 : 0; TRONCO.scale.set(1, 1 + s, 1 + s * 0.6);
  contador(t, L(51).ini, '2', 'UN ÚLTIMO SUSPIRO', { cy: 1260 }); if (t > L(53).ini) tarjeta(t, L(53).ini + 0.2, W / 2, 560, 620, 110, 'RESPIRACIÓN AGÓNICA', { tam: 44 });
  if (t > L(54).ini) pildora(t, L(54).ini + 0.2, 'ES UN REFLEJO', 1460, { color: VERDE }); });
E(55, 'tres: pequeños temblores', (t, a) => { perroConMano(t, t, 'pata', kk(t, a), { manoOn: false, amp: 0 }); const tr = t > L(56).ini + 1 && t < L(56).fin + 1.5 ? Math.sin(t * 38) * 0.06 * Math.sin(prog(t, L(56).ini + 1, L(56).fin + 1.5) * PI) : 0;
  PATAS.forEach((p, i) => (p.rotation.x = tr * (i % 2 ? 1 : -1))); contador(t, L(55).ini, '3', 'PEQUEÑOS TEMBLORES', { cy: 1260 }); if (t > L(57).ini) pildora(t, L(57).ini + 0.2, 'NO ES DOLOR', 1460, { color: VERDE }); });
E(58, 'cuatro: se relaja todo', (t, a) => { perroConMano(t, t, 'lado', kk(t, a), { manoOn: false, amp: 0 }); contador(t, L(58).ini, '4', 'SE RELAJA TODO', { cy: 1260 }); polvoUI(t);
  if (t > L(60).ini) pildora(t, L(60).ini + 0.2, 'SI LO SABES, NO ASUSTA', 1460, { color: VERDE }); });
E(61, 'lo que más le importa · ¿fríos?', (t, a) => { perroConMano(t, t, 'cabezaFrente', kk(t, a)); polvoUI(t);
  if (t > L(62).ini) { tarjeta(t, L(62).ini + 0.2, W / 2, 1300, 620, 120, '«LOS GATOS SON FRÍOS»', { tam: 46, color: CREMA }); const u = suave(prog(t, L(63).ini, L(63).ini + 0.5));
    if (u > 0) { ui.save(); ui.strokeStyle = ROJO; ui.lineWidth = 10; ui.lineCap = 'round'; ui.beginPath(); ui.moveTo(W / 2 - 270, 1300); ui.lineTo(W / 2 - 270 + 540 * u, 1295); ui.stroke(); ui.restore(); pildora(t, L(63).ini + 0.4, 'LA CIENCIA DICE OTRA COSA', 1470, { tam: 48, color: VERDE }); } } });
E(64, 'Tokio 2013: las voces', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); tarjeta(t, L(64).ini + 0.4, W / 2, 620, 640, 110, 'UNIVERSIDAD DE TOKIO · 2013', { tam: 40, color: ORO });
  [['extraño', L(65).ini + 0.2], ['extraño', L(65).ini + 0.8], ['extraño', L(65).ini + 1.4]].forEach(([s, t0], i) => tarjeta(t, t0, W / 2 - 300 + i * 300, 900, 260, 110, s, { tam: 40 }));
  tarjeta(t, L(65).ini + 2.4, W / 2, 1110, 520, 150, 'SU DUEÑO', { tam: 64, color: ORO, borde: 'rgba(255,214,150,0.9)', brillo: 1 }); });
E(66, 'mueve las orejas', (t, a) => { perroConMano(t, t, 'cabezaFrente', kk(t, a), { ojosA: t > L(66).ini + 1.4 });
  const tw = t > L(66).ini + 1.2 ? Math.sin(t * 9) * 0.25 * clamp((t - L(66).ini - 1.2) / 0.4) : 0; OREJAS.forEach((o, i) => (o.rotation.z = 0.05 + tw * (i ? 1 : -1)));
  if (t > L(66).ini + 1.5 && t < L(66).fin + 1.2) { const [x, y] = puntoCabeza(); ondas(t, x - 260, y, -1, '200,225,255', 3); }
  if (t > L(67).ini) pildora(t, L(67).ini + 0.8, 'TE RECONOCÍA', 1300); });
E(68, 'Oregón 2019: vínculo seguro', (t, a) => { soloPanel('morado'); polvoUI(t, '230,200,255'); tarjeta(t, L(68).ini + 0.4, W / 2, 640, 720, 110, 'UNIVERSIDAD ESTATAL DE OREGÓN · 2019', { tam: 34, color: ORO });
  if (t > L(69).ini) barras(t, L(69).ini + 1.0, [['VÍNCULO SEGURO', 0.65, '≈ 2 de cada 3', ORO], ['INSEGURO', 0.35, '', AZUL]], 920);
  if (t > L(70).ini) tarjeta(t, L(70).ini + 0.3, W / 2, 1370, 760, 140, 'COMO UN BEBÉ CON SU MAMÁ', { tam: 46, color: CREMA }); });
E(71, 'tú eras su lugar seguro', (t, a) => { perroConMano(t, t, 'cabeza', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 22, 170); pildora(t, L(71).ini + 0.4, 'SU LUGAR SEGURO', 1300); });
E(72, 'quédate, háblale', (t, a) => { perroConMano(t, t, 'hero', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y); polvoUI(t);
  if (t < L(73).ini) tarjeta(t, L(72).ini + 0.8, W / 2, 1300, 760, 130, 'LOS VETERINARIOS PREFIEREN\nQUE ESTÉS PRESENTE', { tam: 38 });
  if (t > L(74).ini) { ondas(t, x + 220, y - 30, -1, '200,225,255', 3); pildora(t, L(74).ini + 0.4, 'TU VOZ LA CONOCE', 1300); } });
E(75, 'en casa, su rincón, su manta', (t, a) => { perroConMano(t, t, 'lado', kk(t, a)); polvoUI(t);
  if (t > L(76).ini) pildora(t, L(76).ini + 0.3, 'EN CASA · SU RINCÓN · SU MANTA', 1300, { tam: 44, hasta: L(77).ini });
  if (t > L(77).ini) pildora(t, L(77).ini + 0.3, 'LO EXTRAÑO LOS ASUSTA', 1300, { tam: 50, hasta: L(78).ini, color: CREMA });
  if (t > L(79).ini) pildora(t, L(79).ini + 0.1, 'HUELE A TI', 1300, { tam: 64 }); });
E(80, 'si no pudiste estar', (t, a) => { enClinica(); respira(t, 0.6); ojos(false); acaricia(MANO_VET, t, { alto: 1.02 }); TOMAS.cabeza(kk(t, a)); if (t > L(82).ini) pildora(t, L(82).ini + 0.3, 'LO ACOMPAÑAN CON CALMA', 1300, { color: VERDE, tam: 50 }); });
E(83, '¿muy pronto o muy tarde?', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); interrogantes(t, L(83).ini + 1.5, [[300, 820, 1, 0], [780, 960, 1, 1.0]]);
  tarjeta(t, L(83).ini + 1.6, 300, 1000, 300, 100, '¿pronto?', { tam: 44 }); tarjeta(t, L(83).ini + 2.6, 780, 1140, 300, 100, '¿tarde?', { tam: 44 }); });
E(84, 'mejor una semana antes', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); tarjeta(t, L(84).ini + 0.3, W / 2, 760, 700, 110, 'EL DICHO DE LOS VETERINARIOS', { tam: 38 });
  tarjeta(t, L(85).ini + 0.2, W / 2 - 200, 1000, 360, 230, '1 semana\nantes', { tam: 50, color: VERDE, borde: 'rgba(155,227,138,0.9)', brillo: 0.8 });
  tarjeta(t, L(85).ini + 1.4, W / 2 + 200, 1000, 360, 230, '1 día\ntarde', { tam: 50, color: ROJO, borde: 'rgba(255,138,122,0.8)' });
  if (t > L(86).ini) tarjeta(t, L(86).ini + 0.5, W / 2, 1300, 760, 130, 'LOS GATOS ESCONDEN\nEL DOLOR', { tam: 44, color: CREMA }); });
E(87, 'la escala', (t, a) => { soloPanel('noche'); polvoUI(t, '190,210,255'); tarjeta(t, L(87).ini + 0.2, W / 2, 640, 700, 100, 'ESCALA DE CALIDAD DE VIDA', { tam: 36, color: ORO });
  const q = [['¿Le duele?', L(88).ini], ['¿Come?', L(88).ini + 0.8], ['¿Toma agua?', L(88).ini + 1.5], ['¿Se asea?', L(89).ini], ['¿Disfruta algo?', L(89).ini + 1.1], ['¿Se puede mover?', L(89).ini + 2.4]];
  q.forEach(([s, t0], i) => tarjeta(t, t0, i % 2 ? W / 2 + 225 : W / 2 - 225, 820 + Math.floor(i / 2) * 150, 420, 120, s, { tam: 40 }));
  tarjeta(t, L(90).ini, W / 2, 1290, 860, 120, '¿Más días buenos que malos?', { tam: 44, color: ORO, borde: 'rgba(255,214,150,0.9)', brillo: 0.6 });
  if (t > L(91).ini) pildora(t, L(91).ini + 1.4, 'SU CUERPO TE HABLA', 1460, { color: CREMA, tam: 50 }); });
E(92, 'la culpa', (t, a) => { perroConMano(t, t, 'lejos', kk(t, a), { manoOn: false }); polvoUI(t); scene.background = FONDOS.morado; if (t > L(93).ini) pildora(t, L(93).ini + 0.2, 'MIRA LO QUE HICISTE', 1300); });
E(94, 'le diste una vida', (t, a) => { soloPanel('atardecer'); polvoUI(t, '255,235,200'); const k = aparece(t, L(94).ini, 1.2);
  ui.save(); ui.globalAlpha = k; ui.fillStyle = 'rgba(30,22,40,0.85)'; ui.beginPath(); ui.ellipse(W / 2, 1720, 900, 160, 0, 0, 7); ui.fill();
  ui.translate(W / 2 + 40, 1600); ui.fillStyle = '#1c1420';                       // silueta de gato sentado mirando el sol
  ui.beginPath(); ui.ellipse(0, -60, 85, 110, 0, 0, 7); ui.fill(); ui.beginPath(); ui.arc(0, -200, 62, 0, 7); ui.fill();
  [-1, 1].forEach(s => { ui.beginPath(); ui.moveTo(s * 18, -250); ui.lineTo(s * 52, -300); ui.lineTo(s * 58, -228); ui.fill(); });
  ui.lineWidth = 26; ui.lineCap = 'round'; ui.strokeStyle = '#1c1420'; ui.beginPath(); ui.moveTo(70, 30); ui.quadraticCurveTo(190, 40, 170, -60); ui.stroke(); ui.restore();
  if (t > L(96).ini) pildora(t, L(96).ini + 0.2, 'LE AHORRASTE EL SUFRIMIENTO', 760, { tam: 46, color: CREMA }); });
E(97, 'amarlo hasta el final', (t, a) => { perroConMano(t, t, 'cabeza', kk(t, a)); const [x, y] = puntoCabeza(); chispas(t, x, y, 24, 180); if (t > L(98).ini) pildora(t, L(98).ini + 0.2, 'AMARLO HASTA EL FINAL', 1300, { tam: 54 }); });
E(99, 'escribe su nombre', (t, a) => { perroConMano(t, t, 'arriba', kk(t, a)); polvoUI(t); tarjeta(t, L(99).ini + 1.2, W / 2, 1240, 760, 150, 'Escribe su nombre\nen los comentarios', { tam: 50, color: ORO, brillo: 0.6 });
  [[200, 1450], [360, 1400], [720, 1400], [880, 1450]].forEach(([x, y], i) => huella(x, y, 0.6, aparece(t, L(99).ini + 1.6 + i * 0.3) * 0.8)); });
E(100, 'Día 1 · sígueme (y vuelve al inicio)', (t, a) => { const fase = t - DUR; perroConMano(t, fase, 'hero', 1 - suave(prog(t, a.ini, DUR - 0.3)));
  const [x, y] = puntoCabeza(); chispas(fase, x, y); polvoUI(fase);
  const fuera = 1 - prog(t, L(101).fin - 0.05, L(101).fin + 0.35); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; contador(t, L(100).ini, 'DÍA 1', 'DENTRO DE TU GATO', { cy: 1240 }); pildora(t, L(101).ini, 'SÍGUEME', 1480); ui.restore(); } });

S.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.12) * 30) / 30; });
S.forEach((e, i) => { e.fin = S[i + 1] ? S[i + 1].ini : DUR; });
window.ESCENAS = S.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  TT = t; const e = S.findLast(x => t >= x.ini) || S[0];
  base(); ui.clearRect(0, 0, W, H); e.dibuja(t, e);           // la 3D se coloca y lo 2D se dibuja en la misma pasada
  composer.render();
  const v = ui.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ui.save(); ui.fillStyle = v; ui.globalCompositeOperation = 'source-over'; ui.fillRect(0, 0, W, H); ui.restore();
  subtitulo(t);
  const f = prog(t, e.ini, e.ini + 0.35); if (e.ini > 0 && f < 1) { ui.save(); ui.globalCompositeOperation = 'destination-over'; ui.fillStyle = `rgba(0,0,0,${(1 - f) * 0.6})`; ui.fillRect(0, 0, W, H); ui.restore(); }
};
await document.fonts.load('800 84px Poppins'); await document.fonts.load('700 66px Poppins');
window.listo = true;
