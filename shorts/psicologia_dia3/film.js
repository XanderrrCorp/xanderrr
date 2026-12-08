// Psicología en 1 minuto · Día 3 · El precio señuelo (las palomitas medianas).
// Todo es función pura del tiempo t (segundos): window.cuadro(t) dibuja ese instante.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1920, ORO = '#FFD77A';
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i];

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => k * k * (3 - 2 * k);
const fuera = k => 1 - Math.pow(1 - k, 3);
const rebote = k => { const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function azar(semilla) { let s = semilla; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const envolver = (x, a, b) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));

// ---------- motor ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const FONDO = new THREE.Color(0x0a0605);
scene.background = FONDO; scene.fog = new THREE.FogExp2(0x120b07, 0.03);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.12;
const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 120);
const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.7, 0.72);
composer.addPass(bloom); composer.addPass(new OutputPass());

// ---------- materiales ----------
const matGris = new THREE.MeshStandardMaterial({ color: 0x8d8c90, roughness: 0.95, metalness: 0 });
const matOro = new THREE.MeshStandardMaterial({ color: 0xffc04d, roughness: 0.24, metalness: 1, envMapIntensity: 5, emissive: 0x5a3600, emissiveIntensity: 0.3 });

function texturaBaldosas(base, junta, n, variacion = 10) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = azar(7 + n);
  g.fillStyle = junta; g.fillRect(0, 0, 512, 512);
  const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = (r() - 0.5) * variacion;
    g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`;
    g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------- muñeco ----------
const geoCuerpo = new THREE.CapsuleGeometry(0.23, 0.72, 8, 20), geoCabeza = new THREE.SphereGeometry(0.175, 24, 18),
  geoBrazo = new THREE.CapsuleGeometry(0.058, 0.5, 6, 10);
function muneco(mat, escala = 1) {
  const g = new THREE.Group(), cuerpo = new THREE.Mesh(geoCuerpo, mat), cabeza = new THREE.Mesh(geoCabeza, mat);
  cuerpo.position.y = 0.59; cabeza.position.y = 1.42;
  const brazos = [-1, 1].map(l => {
    const hombro = new THREE.Group(); hombro.position.set(0, 1.02, l * 0.285);       // el muñeco mira hacia +x
    const b = new THREE.Mesh(geoBrazo, mat); b.position.y = -0.27; hombro.add(b); g.add(hombro); return hombro;
  });
  g.add(cuerpo, cabeza);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.scale.setScalar(escala);
  return Object.assign(g, { cuerpo, cabeza, brazos, escala });
}
function caminar(m, fase, cadencia = 1) {          // pose de paso para un instante
  const s = Math.sin(fase * cadencia);
  m.position.y = Math.abs(Math.cos(fase * cadencia)) * 0.045 * m.escala;
  m.rotation.z = -0.07;
  m.brazos[0].rotation.set(0, 0, s * 0.55); m.brazos[1].rotation.set(0, 0, -s * 0.55);
}

// ---------- vestíbulo del cine ----------
const estacion = new THREE.Group(); scene.add(estacion);
const BY = 1.07, BZ = -4.45;          // altura del mostrador y línea donde van los cubos
{
  const tp = texturaBaldosas([78, 22, 28], '#1c080b', 6, 14); tp.repeat.set(35, 8);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.8 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1); piso.receiveShadow = true;
  const tw = texturaBaldosas([58, 40, 46], '#24161c', 2, 5); tw.repeat.set(24, 2);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(70, 6), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.75 })); pared.position.set(0, 3, -6); pared.receiveShadow = true;
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ color: 0x160e10, roughness: 0.9 })); techo.rotation.x = Math.PI / 2; techo.position.set(0, 5.4, 1);
  estacion.techo = new THREE.Group(); estacion.techo.add(techo); estacion.columnas = new THREE.Group(); estacion.portal = new THREE.Group();
  const matLamp = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 1.6 });
  for (let x = -21; x <= 21; x += 7) {
    if (x === 0) continue;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 20), matLamp); lamp.position.set(x, 5.37, -1.5); estacion.techo.add(lamp);
    if (Math.abs(x) <= 14) { const pl = new THREE.PointLight(0xffa56b, 24, 13, 2); pl.position.set(x, 4.9, -1.5); estacion.add(pl); }
  }
  // mostrador
  const matMadera = new THREE.MeshStandardMaterial({ color: 0x33201a, roughness: 0.55 });
  const mostrador = new THREE.Mesh(new THREE.BoxGeometry(8, BY - 0.04, 0.95), matMadera); mostrador.position.set(0, (BY - 0.04) / 2, -4.5); mostrador.castShadow = mostrador.receiveShadow = true;
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.04, 1.05), new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.3, metalness: 0.3 })); tapa.position.set(0, BY - 0.02, -4.5); tapa.receiveShadow = true;
  const filo = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xffc04d, metalness: 1, roughness: 0.3, emissive: 0x6b4a08, emissiveIntensity: 0.8 })); filo.position.set(0, BY - 0.12, -4.0);
  // letrero de neón y carteles
  const cc = document.createElement('canvas'); cc.width = 512; cc.height = 160; const cg = cc.getContext('2d');
  cg.fillStyle = '#1a0d10'; cg.fillRect(0, 0, 512, 160); cg.strokeStyle = '#ffcf7d'; cg.lineWidth = 8; cg.strokeRect(10, 10, 492, 140);
  cg.fillStyle = '#ffcf7d'; cg.font = '800 104px Poppins'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('CINE', 256, 86);
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), new THREE.MeshStandardMaterial({ color: 0x111111, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 1.5 })); neon.position.set(0, 4.3, -5.94);
  const luzNeon = new THREE.PointLight(0xffb060, 14, 8, 2); luzNeon.position.set(0, 4.2, -5.2);
  estacion.add(piso, pared, estacion.techo, mostrador, tapa, filo, neon, luzNeon);
  [[-5.2, 0x7a2a3a], [-3.4, 0x2a4a7a], [3.4, 0x7a5a2a], [5.2, 0x3a6a4a]].forEach(([x, col]) => {
    const marco = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.9, 0.06), new THREE.MeshStandardMaterial({ color: 0xb98a22, metalness: 0.8, roughness: 0.4 })); marco.position.set(x, 2.9, -5.95);
    const cartel = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.74), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: col, emissiveIntensity: 0.7 })); cartel.position.set(x, 2.9, -5.91); estacion.add(marco, cartel);
  });
  // máquina de palomitas
  const maq = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.6), new THREE.MeshStandardMaterial({ color: 0x331a08, emissive: 0xffb040, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 })); maq.position.set(-2.7, BY + 0.6, -4.6);
  const techoMaq = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.7), new THREE.MeshStandardMaterial({ color: 0xa81c24, roughness: 0.5 })); techoMaq.position.set(-2.7, BY + 1.23, -4.6); estacion.add(maq, techoMaq);
}

const ambiente = new THREE.AmbientLight(0x6a5646, 0.9); scene.add(ambiente);
const relleno = new THREE.DirectionalLight(0xffc998, 1.1); relleno.position.set(-7, 12, 9); relleno.castShadow = true;
relleno.shadow.mapSize.set(2048, 2048); Object.assign(relleno.shadow.camera, { left: -24, right: 24, top: 12, bottom: -12, near: 1, far: 40 });
relleno.shadow.bias = -0.0005; relleno.shadow.radius = 5; scene.add(relleno);
const contra = new THREE.DirectionalLight(0x6f8cff, 0.5); contra.position.set(10, 5, 10); scene.add(contra);

// protagonista dorado y su luz
const POS_ORO = new THREE.Vector3(0, 0, -2.3);
const oro = muneco(matOro, 1.08); oro.position.copy(POS_ORO); oro.rotation.y = Math.PI / 2; scene.add(oro);   // mira al mostrador (-z)
const foco = new THREE.SpotLight(0xffcf7a, 190, 16, 0.46, 0.75, 1.6); foco.position.set(0, 5.3, -1.8); foco.target.position.set(0, 1.0, -4.2);
foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -0.0008; foco.shadow.radius = 6; scene.add(foco, foco.target);
const haz = (() => {     // cono de luz visible
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,205,120,0.55)'); gr.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const m = new THREE.Mesh(new THREE.ConeGeometry(2.5, 5.6, 40, 1, true), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.22, fog: false }));
  m.position.set(0, 2.75, -3.5); m.rotation.x = -0.4; scene.add(m); return m;
})();

// multitud gris
const MULT = (() => {
  const r = azar(2007), lista = [];
  for (let i = 0; i < 130; i++) {
    const m = muneco(matGris, 0.92 + r() * 0.2);
    Object.assign(m, { x0: -24 + r() * 48, u: r(), vel: 2.6 + r() * 1.9, fase: r() * 6.28, n: i });
    scene.add(m); lista.push(m);
  }
  return lista;
})();
function multitud(t, { vel = 1, visibles = 130, ancho = 24, z = [-3.4, 6.2] } = {}) {
  MULT.forEach((m, i) => {
    m.visible = i < visibles; if (!m.visible) return;
    m.position.x = envolver(m.x0 + m.vel * vel * t, -ancho, ancho); m.position.z = lerp(z[0], z[1], m.u); m.rotation.y = vel < 0 ? Math.PI : 0;
    caminar(m, m.fase + t * m.vel * Math.abs(vel) * 2.6);
  });
}


// ---------- utilería ----------
const ABAJO = new THREE.Vector3(0, -1, 0), _v = new THREE.Vector3();
function apuntar(m, i, P) { m.updateMatrixWorld(true); const d = m.worldToLocal(_v.copy(P)).sub(m.brazos[i].position).normalize(); m.brazos[i].quaternion.setFromUnitVectors(ABAJO, d); }
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,0.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  scene.add(m); return m;
})();
// cubos de palomitas
const texRayas = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#b9ad92' : '#a3141d'; g.fillRect(i * 16, 0, 16, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const matCubo = new THREE.MeshStandardMaterial({ map: texRayas, roughness: 0.6 }), matPalomita = new THREE.MeshStandardMaterial({ color: 0xd9c98a, roughness: 0.9, emissive: 0x7a5a18, emissiveIntensity: 0.12 });
const geoCubo = new THREE.CylinderGeometry(0.2, 0.135, 0.44, 28), geoPal = new THREE.SphereGeometry(0.062, 8, 6);
function cubo(escala) {
  const g = new THREE.Group(), c = new THREE.Mesh(geoCubo, matCubo), r = azar(31); c.position.y = 0.22; g.add(c);
  for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.15, m = new THREE.Mesh(geoPal, matPalomita); m.position.set(Math.cos(a) * d, 0.44 + (0.15 - d) * 0.55 + r() * 0.03, Math.sin(a) * d); m.scale.setScalar(0.8 + r() * 0.5); g.add(m); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.scale.setScalar(escala); g.esc = escala; scene.add(g); return g;
}
const CHICA = cubo(0.6), MEDIANA = cubo(0.93), GRANDE = cubo(1.06), XB = { chica: -0.47, mediana: 0.0, grande: 0.5 };
const LLEVAN = [...Array(5)].map(() => cubo(0.6));
const tope = (c, extra = 0.16) => new THREE.Vector3(c.position.x, c.position.y + 0.62 * c.scale.y + extra, c.position.z);
function caer(c, t, t0) {            // el cubo cae sobre el mostrador con rebote
  const u = t - t0; c.visible = u >= 0; if (u < 0) return; const k = clamp(u / 0.32);
  c.position.y = BY + (1 - k * k) * 1.6 + (u > 0.32 ? Math.abs(Math.sin((u - 0.32) * 16)) * 0.09 * Math.exp(-(u - 0.32) * 7) : 0);
  const ap = u > 0.32 ? 1 + Math.sin((u - 0.32) * 22) * 0.12 * Math.exp(-(u - 0.32) * 8) : 1; c.scale.set(c.esc / Math.sqrt(ap), c.esc * ap, c.esc / Math.sqrt(ap));
}
function brotar(c, t, t0) { const k = prog(t, t0, t0 + 0.3); c.visible = t >= t0; c.scale.setScalar(c.esc * Math.max(0.001, rebote(k))); }
// aula del experimento (lejos del cine)
const X0 = 100, matElige = new THREE.MeshStandardMaterial({ color: 0xe8c078, roughness: 0.7, emissive: 0xff9020, emissiveIntensity: 0.28 });
const matProfe = new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.8 }), profe = muneco(matProfe, 1.1);
{
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.8 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(X0 + 4, 0, 0); suelo.receiveShadow = true;
  const muro = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshStandardMaterial({ color: 0x3a2e28, roughness: 0.8 })); muro.rotation.y = -Math.PI / 2; muro.position.set(X0 + 14, 4.5, 0);
  const pizarra = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.6, 7), new THREE.MeshStandardMaterial({ color: 0x18382c, roughness: 0.6, emissive: 0x0c2a1e, emissiveIntensity: 0.8 })); pizarra.position.set(X0 + 13.9, 3.0, 0);
  const marcoP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.8, 7.2), new THREE.MeshStandardMaterial({ color: 0xb98a22, metalness: 0.8, roughness: 0.4 })); marcoP.position.set(X0 + 13.95, 3.0, 0);
  const luzAula = new THREE.PointLight(0xffb070, 110, 36, 1.5); luzAula.position.set(X0 + 5, 7, 0);
  profe.position.set(X0 + 12.2, 0, 1.2); profe.rotation.y = Math.PI; scene.add(suelo, muro, pizarra, marcoP, luzAula, profe);
}
const ORDEN = (() => { const r = azar(84), a = [...Array(100).keys()]; for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();   // quién «elige» primero
function pintar(m, mat) { m.cuerpo.material = m.cabeza.material = mat; m.brazos.forEach(b => (b.children[0].material = mat)); }
function aula(t, eligen = 0) {       // 100 estudiantes en cuadrícula; los primeros `eligen` (orden fijo) se encienden
  MULT.forEach((m, i) => {
    m.visible = i < 100; if (!m.visible) return; const f = Math.floor(i / 10), c = i % 10, on = ORDEN.indexOf(i) < eligen;
    m.position.set(X0 + 9 - f * 1.05, on ? 0.06 : 0, (c - 4.5) * 0.95); m.rotation.set(0, 0, 0); m.brazos[0].rotation.set(0, 0, on ? 2.7 : 0); m.brazos[1].rotation.set(0, 0, 0); pintar(m, on ? matElige : matGris);
  });
}
const sinMultitud = () => MULT.forEach(m => (m.visible = false));
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }


// ---------- capa 2D: subtítulos, paneles, chips ----------
const ui = document.getElementById('ui').getContext('2d');
const SUBS = ['Nadie compra las palomitas *medianas.*', 'Y el cine *lo sabe.*', 'Las puso ahí para sacarte *más dinero.*', '*Día tres* enseñando psicología de la *influencia.*',
  'Vas al *cine.*', 'Palomitas chicas: *tres dólares.*', 'Grandes: *siete.*', '¿Cuál *eliges?*', 'Casi todos, *la chica.*', 'Pero ahora aparece una *mediana…*',
  '…a *seis con cincuenta.*', 'Y *de repente…*', '…la grande parece una *ganga.*', 'Por *cincuenta centavos* más…', '…¡te llevas casi *el doble!*', '*Sígueme,* que falta *lo mejor.*',
  'Un profesor del *MIT* lo probó…', '…con una revista y *cien estudiantes.*', 'Con *dos opciones…*', '…solo el *treinta y dos por ciento* eligió la cara.', 'Con el *señuelo…*',
  '…¡el *ochenta y cuatro por ciento!*', 'La mediana no está para *venderse.*', 'Está para *empujarte.*', 'Se llama *precio señuelo.*', 'Tu *cerebro* no sabe cuánto vale algo.',
  'Solo sabe *comparar.*', 'Así que *la próxima vez…*', '…busca la opción que *nadie elegiría.*', 'Esa es *la trampa.*', 'Comenta *"señuelo"…*', '…y *sígueme* para el *día cuatro.*'];
function palabras(marcado) {          // → [{txt, oro}]
  const out = []; let dorado = false;
  marcado.split(/(\*)/).forEach(tr => { if (tr === '*') dorado = !dorado; else tr.split(/\s+/).filter(Boolean).forEach(p => out.push({ txt: p, oro: dorado })); });
  // signos de apertura pegados a la palabra siguiente
  for (let i = out.length - 2; i >= 0; i--) if (/^[¿¡…]+$/.test(out[i].txt)) { out[i + 1].pre = out[i].txt; out.splice(i, 1); }
  return out;
}
function subtitulo(t) {
  // degradado oscuro fijo detrás de la zona de subtítulos
  const g = ui.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, 'rgba(6,3,2,0.9)'); g.addColorStop(0.62, 'rgba(6,3,2,0.66)'); g.addColorStop(1, 'rgba(6,3,2,0)');
  ui.fillStyle = g; ui.fillRect(0, 0, W, 640);
  const i = T.lineas.findIndex((l, k) => t >= l.ini - 0.04 && t < (T.lineas[k + 1] ? T.lineas[k + 1].ini - 0.04 : T.dur));
  if (i < 0) return;
  const ps = palabras(SUBS[i]), TAM = 66, ALTO = 82, MAXW = 940;
  ui.font = `700 ${TAM}px Poppins`; ui.textBaseline = 'middle'; ui.textAlign = 'left'; ui.lineJoin = 'round';
  const esp = ui.measureText(' ').width, filas = [[]]; let w = 0;
  ps.forEach(p => { p.w = ui.measureText((p.pre || '') + p.txt).width; if (w + p.w > MAXW && filas.at(-1).length) { filas.push([]); w = 0; } filas.at(-1).push(p); w += p.w + esp; });
  if (filas.length === 2 && filas[1].length === 1 && filas[0].length > 2) filas[1].unshift(filas[0].pop());     // sin viudas
  const k = prog(t, L(i).ini - 0.04, L(i).ini + 0.1), esc = lerp(0.86, 1, rebote(k));
  ui.save(); ui.translate(W / 2, 380); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 2.5);
  filas.forEach((f, n) => {
    const ancho = f.reduce((a, p) => a + p.w, 0) + esp * (f.length - 1); let x = -ancho / 2; const y = (n - (filas.length - 1) / 2) * ALTO;
    f.forEach(p => {
      const s = (p.pre || '') + p.txt;
      ui.shadowColor = 'rgba(0,0,0,0.85)'; ui.shadowBlur = 16; ui.shadowOffsetY = 4;
      ui.lineWidth = p.oro ? 12 : 9; ui.strokeStyle = p.oro ? '#2a1700' : '#0a0706'; ui.strokeText(s, x, y);
      ui.shadowColor = 'transparent'; ui.shadowBlur = 0; ui.shadowOffsetY = 0;
      ui.fillStyle = p.oro ? ORO : '#ffffff'; ui.fillText(s, x, y);
      x += p.w + esp;
    });
  });
  ui.restore();
}

function nota(x, y, s, a, doble) {
  ui.save(); ui.translate(x, y); ui.rotate(-0.18); ui.globalAlpha = a; ui.fillStyle = ORO; ui.strokeStyle = ORO; ui.shadowColor = 'rgba(255,190,70,0.9)'; ui.shadowBlur = 22; ui.lineWidth = s * 0.13; ui.lineCap = 'round';
  const cab = dx => { ui.beginPath(); ui.ellipse(dx, 0, s * 0.36, s * 0.27, -0.4, 0, 7); ui.fill(); ui.beginPath(); ui.moveTo(dx + s * 0.31, -s * 0.05); ui.lineTo(dx + s * 0.31, -s * 1.25); ui.stroke(); };
  cab(0);
  if (doble) { cab(s * 0.95); ui.lineWidth = s * 0.24; ui.lineCap = 'butt'; ui.beginPath(); ui.moveTo(s * 0.25, -s * 1.2); ui.lineTo(s * 1.32, -s * 1.2); ui.stroke(); }
  else { ui.beginPath(); ui.moveTo(s * 0.31, -s * 1.25); ui.quadraticCurveTo(s * 0.95, -s * 0.95, s * 0.72, -s * 0.38); ui.stroke(); }
  ui.restore();
}
function notas(t, t0, [ox, oy], { n = 7, alto = 560, fuerza = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const ciclo = (t - t0) / 1.7 + i / n; if (ciclo < i / n + 0.001 || t < t0) continue; const u = ciclo % 1;
    if (ciclo - u < 0 || (t - t0) < u * 1.7 - 0.0001 && ciclo < 1) continue;
    const ny = oy - u * alto; nota(ox + Math.sin(i * 2.4) * 110 + Math.sin(u * 5 + i) * 34 + u * 90 * (i % 2 ? 1 : -1), ny, 40 + (i % 3) * 12, Math.sin(Math.PI * u) * fuerza * clamp((ny - 500) / 110), i % 3 === 0);
  }
}
function violin2D(s) {            // dibujado alrededor del origen, en vertical
  const gr = ui.createLinearGradient(-60 * s, 0, 60 * s, 0); gr.addColorStop(0, '#7a2f0c'); gr.addColorStop(0.5, '#d9702a'); gr.addColorStop(1, '#8a380f');
  ui.fillStyle = '#1a1210'; ui.fillRect(-7 * s, -175 * s, 14 * s, 130 * s); ui.beginPath(); ui.arc(0, -180 * s, 13 * s, 0, 7); ui.fill();
  ui.fillStyle = gr; ui.beginPath(); ui.ellipse(0, -18 * s, 46 * s, 44 * s, 0, 0, 7); ui.fill(); ui.beginPath(); ui.ellipse(0, 62 * s, 58 * s, 54 * s, 0, 0, 7); ui.fill();
  ui.fillStyle = '#1a1210'; ui.fillRect(-9 * s, 78 * s, 18 * s, 30 * s); ui.fillRect(-14 * s, 30 * s, 28 * s, 5 * s);
  ui.strokeStyle = 'rgba(255,240,210,0.85)'; ui.lineWidth = 1.6 * s; for (const d of [-4.5, -1.5, 1.5, 4.5]) { ui.beginPath(); ui.moveTo(d * s, -170 * s); ui.lineTo(d * s, 80 * s); ui.stroke(); }
}
function rect(x, y, w, h, r) { ui.beginPath(); ui.roundRect(x, y, w, h, r); }
// panel de cifra: etiqueta pequeña arriba y número gigante
function panel(t, t0, { cy = 1330, etiqueta, valor, tam = 250, ancho, hasta = 1e9 }) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.28), sal = prog(t, hasta - 0.12, hasta), esc = lerp(0.5, 1, rebote(k)) * (1 - sal * 0.2);
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3) * (1 - sal);
  ui.font = `800 ${tam}px Poppins`; const wn = ui.measureText(valor).width;
  ui.font = '700 40px Poppins'; const we = ui.measureText(etiqueta).width + 26;
  const w = ancho || Math.max(wn, we) + 150, h = tam * 1.02 + 130;
  ui.shadowColor = 'rgba(0,0,0,0.7)'; ui.shadowBlur = 50; ui.shadowOffsetY = 18;
  rect(-w / 2, -h / 2, w, h, 44); ui.fillStyle = 'rgba(14,9,6,0.93)'; ui.fill();
  ui.shadowColor = 'rgba(255,200,90,0.55)'; ui.shadowBlur = 34; ui.shadowOffsetY = 0;
  ui.lineWidth = 6; ui.strokeStyle = ORO; ui.stroke(); ui.shadowBlur = 0;
  ui.textAlign = 'center'; ui.textBaseline = 'middle';
  ui.font = '700 40px Poppins'; ui.fillStyle = '#d9c9a8'; ui.letterSpacing = '5px'; ui.fillText(etiqueta, 0, -h / 2 + 68); ui.letterSpacing = '0px';
  ui.fillStyle = ORO; ui.fillRect(-60, -h / 2 + 104, 120, 5);
  const gr = ui.createLinearGradient(0, -tam / 2, 0, tam / 2 + 60); gr.addColorStop(0, '#fff1c4'); gr.addColorStop(0.5, ORO); gr.addColorStop(1, '#d9952b');
  ui.font = `800 ${tam}px Poppins`; ui.fillStyle = gr; ui.shadowColor = 'rgba(255,190,70,0.5)'; ui.shadowBlur = 40;
  ui.fillText(valor, 0, 62 + tam * 0.04);
  ui.restore();
}
function chip(t, t0, texto, cy = 1420, { cx = W / 2, pin = true, tam = 58, hasta = 1e9 } = {}) {
  if (t < t0 || t > hasta) return;
  const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k));
  ui.save(); ui.translate(cx, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.font = `700 ${tam}px Poppins`; ui.letterSpacing = '3px'; const w = ui.measureText(texto).width + (pin ? 190 : 90), h = tam * 2.14;
  ui.shadowColor = 'rgba(0,0,0,0.7)'; ui.shadowBlur = 40; ui.shadowOffsetY = 14;
  rect(-w / 2, -h / 2, w, h, h / 2); ui.fillStyle = 'rgba(14,9,6,0.93)'; ui.fill();
  ui.shadowColor = 'rgba(255,200,90,0.5)'; ui.shadowBlur = 26; ui.shadowOffsetY = 0; ui.lineWidth = 5; ui.strokeStyle = ORO; ui.stroke(); ui.shadowBlur = 0;
  // pin de ubicación
  const px = -w / 2 + 70;
  if (pin) { ui.fillStyle = ORO; ui.beginPath(); ui.arc(px, -8, 22, Math.PI, 0); ui.lineTo(px, 34); ui.closePath(); ui.fill(); ui.fillStyle = '#0e0906'; ui.beginPath(); ui.arc(px, -8, 9, 0, 7); ui.fill(); }
  ui.fillStyle = '#fff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(texto, pin ? px + 44 : -w / 2 + 45, 4);
  ui.restore();
}
let VIN = 0.62, VIN0 = 0.62;
function vineta(fuerza = VIN) {
  const g = ui.createRadialGradient(W / 2, H * 0.55, 420, W / 2, H * 0.55, 1180);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${fuerza})`); ui.fillStyle = g; ui.fillRect(0, 0, W, H);
  const b = ui.createLinearGradient(0, H - 420, 0, H); b.addColorStop(0, 'rgba(6,3,2,0)'); b.addColorStop(1, 'rgba(6,3,2,0.75)'); ui.fillStyle = b; ui.fillRect(0, H - 420, W, 420);
}

// ---------- escenas ----------
const mirar = new THREE.Vector3();
function camara(pos, obj, fov = 40, giro = 0) {
  cam.position.set(...pos); cam.up.set(Math.sin(giro), Math.cos(giro), 0); mirar.set(...obj); cam.lookAt(mirar); cam.fov = fov; cam.updateProjectionMatrix();
}
function cenital(pos, giro = 0) {
  cam.position.set(...pos); cam.up.set(Math.sin(giro), 0, Math.cos(giro)); mirar.set(pos[0], 0, pos[2]); cam.lookAt(mirar); cam.fov = 40; cam.updateProjectionMatrix();
}
const etiqueta = (t, t0, texto, P, o = {}) => { const [x, y] = pantalla(P); chip(t, t0, texto, y + (o.dy || 0), { cx: x, pin: false, tam: o.tam || 54, hasta: o.hasta }); };
function dinero(t, t0, [ox, oy]) {            // signos $ que suben
  for (let i = 0; i < 7; i++) {
    const c = (t - t0) / 1.3 - i * 0.13; if (c < 0) continue; const u = c % 1, y = oy - u * 520;
    ui.save(); ui.globalAlpha = Math.sin(Math.PI * u) * clamp((y - 500) / 110); ui.font = `800 ${70 + (i % 3) * 18}px Poppins`; ui.textAlign = 'center'; ui.fillStyle = ORO; ui.shadowColor = 'rgba(255,190,70,0.9)'; ui.shadowBlur = 24;
    ui.fillText('$', ox + Math.sin(i * 2.3) * 170 + Math.sin(u * 5 + i) * 26, y); ui.restore();
  }
}
function cubo2D(x, y, h) {                  // cubo de palomitas dibujado; (x, y) es el centro de la base
  const w1 = h * 0.33, w2 = h * 0.5;
  ui.save(); ui.beginPath(); ui.moveTo(x - w1, y); ui.lineTo(x + w1, y); ui.lineTo(x + w2, y - h); ui.lineTo(x - w2, y - h); ui.closePath(); ui.fillStyle = '#f6ecd4'; ui.fill(); ui.clip();
  ui.fillStyle = '#c8202a'; for (let i = -3; i <= 3; i += 2) { ui.beginPath(); ui.moveTo(x + i * w1 / 3.5 - w1 / 7, y); ui.lineTo(x + i * w1 / 3.5 + w1 / 7, y); ui.lineTo(x + i * w2 / 3.5 + w2 / 7, y - h); ui.lineTo(x + i * w2 / 3.5 - w2 / 7, y - h); ui.fill(); }
  ui.restore(); ui.fillStyle = '#fff0b8'; for (let i = -2; i <= 2; i++) { ui.beginPath(); ui.arc(x + i * w2 * 0.42, y - h - h * (0.1 + (2 - Math.abs(i)) * 0.07), h * 0.17, 0, 7); ui.fill(); }
}
function cabeza2D(t, a, dentro) {           // cabeza de perfil con un marco dorado adentro
  ui.fillStyle = 'rgba(8,4,3,0.74)'; ui.fillRect(0, 0, W, H); subtitulo(t);
  const k = prog(t, a.ini, a.fin), esc = rebote(prog(t, a.ini, a.ini + 0.35)) * lerp(1, 1.1, k);
  ui.save(); ui.translate(W / 2 - 15, 1090); ui.scale(esc, esc);
  ui.beginPath(); ui.moveTo(-170, 400); ui.quadraticCurveTo(-190, 250, -250, 120); ui.bezierCurveTo(-400, -230, -150, -430, 40, -400);
  ui.bezierCurveTo(200, -385, 270, -270, 262, -150); ui.quadraticCurveTo(300, -80, 345, 5); ui.quadraticCurveTo(350, 35, 290, 40); ui.lineTo(296, 95); ui.lineTo(278, 120); ui.lineTo(284, 160);
  ui.quadraticCurveTo(280, 250, 170, 240); ui.quadraticCurveTo(110, 240, 110, 400); ui.closePath();
  ui.fillStyle = 'rgba(22,13,7,0.96)'; ui.shadowColor = 'rgba(255,195,80,0.8)'; ui.shadowBlur = 46; ui.fill(); ui.lineWidth = 8; ui.strokeStyle = ORO; ui.lineJoin = 'round'; ui.stroke(); ui.shadowBlur = 0;
  const mw = 330, mh = 370, mx = -215, my = -330;
  ui.save(); rect(mx, my, mw, mh, 8); ui.clip(); ui.fillStyle = '#0b0706'; ui.fillRect(mx, my, mw, mh); dentro(mx, my, mw, mh); ui.restore();
  ui.lineWidth = 16; ui.strokeStyle = '#b9862a'; ui.strokeRect(mx, my, mw, mh); ui.lineWidth = 5; ui.strokeStyle = '#fff0c0'; ui.strokeRect(mx - 3, my - 3, mw + 6, mh + 6);
  ui.restore();
}
const POV = (z = -1.25, y = 1.72, x = 0) => camara([x, y, z], [0.01, 1.33, BZ], 46);
function base() {        // estado por defecto antes de cada escena
  estacion.techo.visible = true; oro.visible = true; haz.visible = true; haz.material.opacity = 0.1; foco.intensity = 75; scene.fog.density = 0.03; bloom.strength = 0.4;
  relleno.intensity = 0.9; ambiente.intensity = 0.8; contra.intensity = 0.5; foco.position.set(0, 5.3, -1.8); foco.target.position.set(0, 1.0, -4.2); foco.angle = 0.5; VIN = 0.62;
  oro.position.copy(POS_ORO); oro.rotation.set(0, Math.PI / 2, 0); oro.brazos.forEach(b => b.rotation.set(0, 0, 0)); profe.brazos.forEach(b => b.rotation.set(0, 0, 0));
  [[CHICA, XB.chica], [MEDIANA, XB.mediana], [GRANDE, XB.grande]].forEach(([c, x]) => { c.visible = true; c.position.set(x, BY, BZ); c.rotation.set(0, 0, 0); c.scale.setScalar(c.esc); });
  LLEVAN.forEach(c => (c.visible = false)); halo.visible = false; halo.material.opacity = 0.6; halo.scale.setScalar(1); halo.rotation.set(0, 0, 0);
  MULT.forEach((m, i) => { if (i < 100 && m.cuerpo.material !== matGris) pintar(m, matGris); }); matGris.transparent = false; matGris.opacity = 1;
}
const ESCENAS = [
  { desde: 0, nombre: '1 · Nadie compra las medianas', dibuja(t, a) {
      const corte = L(1).ini - 0.06;
      if (t < corte) {                                  // 1A: la mediana sola bajo la luz
        const k = prog(t, 0, corte); sinMultitud(); oro.visible = false; halo.visible = true; halo.position.set(0, 1.5, -5.2); halo.material.opacity = 0.35;
        camara([lerp(-0.12, 0.1, k), 1.62, lerp(-2.5, -2.85, k)], [0, 1.4, BZ], 42);
        panel(t, 0.95, { etiqueta: 'MEDIANAS VENDIDAS', valor: '0', tam: 260, cy: 1470 });
      } else {                                          // 1B: desde detrás del mostrador; el cine cuenta el dinero
        const k = prog(t, corte, a.fin); multitud(t, { vel: 0.8, z: [0.2, 5.5], visibles: 80 });
        camara([lerp(-1.9, -1.5, k), 1.9, -5.75], [0.25, 1.0, -1.5], 50);
        oro.brazos[0].rotation.set(0, 0, 0.5 + Math.sin(t * 3) * 0.1);
        dinero(t, L(2).ini + 0.1, [540, 1250]);
      }
    } },
  { desde: 3, nombre: '2 · Día 3', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); estacion.techo.visible = false; haz.visible = false; scene.fog.density = 0.008; foco.intensity = 160; relleno.intensity = 2.4; ambiente.intensity = 1.4;
      multitud(t, { vel: -0.8, ancho: 12, z: [-1.2, 6.4] });
      cenital([lerp(0.9, -0.9, k), lerp(18.5, 15.5, suave(k)), -0.6], lerp(0.1, -0.07, k));
      panel(t, a.ini + 0.18, { etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', valor: 'DÍA 3', tam: 210, cy: 900 });
    } },
  { desde: 4, nombre: '3 · Vas al cine', dibuja(t, a) {             // el dorado camina hacia el mostrador
      const k = prog(t, a.ini, a.fin), z = lerp(2.2, 0.6, k); sinMultitud(); haz.material.opacity = 0.05;
      caminar(oro, t * 8); oro.position.set(0, oro.position.y, z); oro.rotation.set(0, Math.PI / 2, 0);
      camara([0.7, 1.95, z + 3.9], [0, 1.9, -5], 46);
    } },
  { desde: 5, nombre: '4 · Chicas $3, grandes $7', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); sinMultitud(); oro.visible = false; MEDIANA.visible = false; brotar(CHICA, t, L(5).ini + 0.1); brotar(GRANDE, t, L(6).ini + 0.05);
      POV(lerp(-1.1, -1.4, k), 1.75, lerp(-0.08, 0.08, k));
      etiqueta(t, L(5).ini + 0.85, '$3', tope(CHICA), { tam: 66 }); etiqueta(t, L(6).ini + 0.4, '$7', tope(GRANDE), { tam: 66 });
    } },
  { desde: 7, nombre: '5 · ¿Cuál eliges?', dibuja(t, a) {
      const corte = L(8).ini - 0.06; MEDIANA.visible = false;
      if (t < corte) {                                  // 5A: desde el mostrador, el dorado duda
        const k = prog(t, a.ini, corte); multitud(t, { vel: 0.7, z: [1.5, 6], visibles: 50 });
        oro.brazos[0].rotation.set(0, 0, 2.55); oro.rotation.z = Math.sin(t * 5) * 0.06;
        camara([0, 2.0, lerp(-5.9, -5.7, k)], [0, 1.75, -2.3], 42);
        const [hx, hy] = pantalla(new THREE.Vector3(0.5, 1.95, -2.3)), e = rebote(prog(t, a.ini + 0.1, a.ini + 0.4));
        ui.save(); ui.translate(hx, hy); ui.scale(e, e); ui.rotate(0.15); ui.font = '800 190px Poppins'; ui.textAlign = 'center'; ui.fillStyle = ORO; ui.shadowColor = 'rgba(255,190,70,0.9)'; ui.shadowBlur = 30; ui.fillText('?', 0, 0); ui.restore();
      } else {                                          // 5B: casi todos se van con la chica
        const k = prog(t, corte, a.fin); MULT.forEach((m, i) => {
          m.visible = i < 5; if (!m.visible) return; const x = -3.4 + i * 1.25 + (t - corte) * 1.5; m.position.set(x, 0, -1.4); m.rotation.set(0, 0, 0); caminar(m, t * 8 + i); m.position.x = x;
          m.brazos[1].rotation.set(0, 0, 1.25); LLEVAN[i].visible = true; LLEVAN[i].position.set(x + 0.42 * m.escala, 0.72 * m.escala + m.position.y, -1.4 + 0.28 * m.escala);
        });
        CHICA.visible = false; camara([lerp(3.4, 3.0, k), 1.35, 2.6], [0.1, 0.95, -1.6], 42);
        chip(t, L(8).ini + 0.55, 'LA CHICA · $3', 1480, { pin: false, tam: 62 });
      }
    } },
  { desde: 9, nombre: '6 · Aparece la mediana', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), golpe = L(9).ini + 0.95; sinMultitud(); oro.visible = false; caer(MEDIANA, t, golpe - 0.32);
      const fl = Math.exp(-Math.max(0, t - golpe) * 6) * (t >= golpe ? 1 : 0); relleno.intensity = 0.7 + fl * 2; ambiente.intensity = 0.7; VIN = 0.75;
      POV(lerp(-1.45, -1.25, k), lerp(1.7, 1.66, k), 0); cam.position.y += fl * 0.03 * Math.sin(t * 60);
      etiqueta(t, a.ini - 1, '$3', tope(CHICA), { tam: 60 }); etiqueta(t, a.ini - 1, '$7', tope(GRANDE), { tam: 60 });
      if (t >= golpe + 0.2) etiqueta(t, L(10).ini + 0.2, '$6,50', new THREE.Vector3(0, BY + 0.62 * 0.93 + 0.2, BZ), { tam: 70 });
    } },
  { desde: 11, nombre: '7 · La grande parece una ganga', dibuja(t, a) {
      const corte = L(13).ini - 0.06; sinMultitud(); oro.visible = false; halo.visible = true; halo.position.set(XB.grande, 1.48, -5.1);
      if (t < corte) {                                  // 7A: empuje hacia la grande, que se enciende
        const k = prog(t, a.ini, corte); halo.material.opacity = lerp(0.1, 0.8, k); halo.scale.setScalar(lerp(0.7, 1.15, k));
        GRANDE.scale.setScalar(GRANDE.esc * (1 + 0.04 * Math.sin(t * 12) * k)); ambiente.intensity = 0.6; relleno.intensity = 0.7;
        camara([lerp(-0.35, 0.3, k), lerp(1.68, 1.55, k), lerp(-1.9, -2.75, suave(k))], [lerp(0.2, 0.47, k), 1.38, BZ], 44);
        chip(t, L(12).ini + 0.6, '¡GANGA!', 1470, { pin: false, tam: 84 });
      } else {                                          // 7B: mediana contra grande
        const k = prog(t, corte, a.fin); CHICA.visible = false; halo.material.opacity = 0.7;
        camara([lerp(0.15, 0.32, k), 1.62, -2.15], [0.25, 1.36, BZ], 44);
        panel(t, L(13).ini + 0.2, { etiqueta: 'POR SOLO', valor: '+50¢', tam: 220, cy: 1470, hasta: L(14).ini + 0.1 });
        panel(t, L(14).ini + 0.1, { etiqueta: 'TE LLEVAS CASI', valor: 'EL DOBLE', tam: 150, ancho: 860, cy: 1470 });
      }
    } },
  { desde: 15, nombre: '8 · Sígueme (CTA a la mitad)', dibuja(t, a) {   // el dorado se gira hacia ti y saluda
      const k = prog(t, a.ini, a.fin); multitud(t, { vel: 0.8, z: [-1.2, -0.4], visibles: 26 }); MULT.forEach(m => { if (Math.abs(m.position.x) < 2.2) m.visible = false; });
      oro.position.set(0, 0, -1.9); oro.rotation.set(0, -Math.PI / 2, 0); oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 13) * 0.28);
      halo.visible = true; halo.position.set(0, 1.5, -3.2); halo.scale.setScalar(1.7); halo.material.opacity = 0.45;
      camara([lerp(0.5, 0.3, k), 1.5, lerp(2.3, 1.9, k)], [0, 1.05, -1.9], 38);
      chip(t, a.ini + 0.12, 'SÍGUEME ▸', 1480, { pin: false, tam: 96 });
    } },
  { desde: 16, nombre: '9 · Un profesor del MIT', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); aula(t); oro.visible = false; haz.visible = false; scene.fog.density = 0.012; ambiente.intensity = 1.3; relleno.intensity = 0.5;
      foco.position.set(X0 + 8, 8, 1.2); foco.target.position.set(X0 + 12.2, 1.2, 1.2); foco.intensity = 420; foco.angle = 0.32; profe.brazos[0].rotation.set(0, 0, 2.2 + Math.sin(t * 4) * 0.25);
      camara([X0 - lerp(5.5, 4.2, k), lerp(4.6, 4.1, k), lerp(-3.2, -2.2, k)], [X0 + 9, 1.3, 0.6], 46);
      chip(t, L(17).ini + 0.35, 'MIT · 100 ESTUDIANTES', 1480, { pin: false, tam: 58 });
    } },
  { desde: 18, nombre: '10 · Dos opciones: 32 %', dibuja(t, a) {      // desde arriba: se encienden los que eligen la cara
      const k = prog(t, a.ini, a.fin), u = suave(prog(t, L(19).ini + 0.15, L(19).ini + 1.4)), n = Math.round(32 * u);
      aula(t, n); oro.visible = false; haz.visible = false; scene.fog.density = 0.006; ambiente.intensity = 0.9; relleno.intensity = 0.3; foco.intensity = 0; bloom.strength = 0.25; profe.visible = true;
      camara([X0 + lerp(0.6, 1.4, k), 15.5, 0], [X0 + 4.9, 0, 0], 50, 0); cam.up.set(1, 0, 0); cam.lookAt(X0 + 4.9, 0, 0);
      chip(t, a.ini + 0.15, '2 OPCIONES', 1480, { pin: false, tam: 62, hasta: L(19).ini + 0.1 });
      panel(t, L(19).ini + 0.1, { etiqueta: 'ELIGIÓ LA CARA', valor: n + '%', tam: 230, ancho: 640, cy: 1480 });
    } },
  { desde: 20, nombre: '11 · Con el señuelo: 84 %', dibuja(t, a) {    // desde el frente, casi toda la sala levanta la mano
      const k = prog(t, a.ini, a.fin), u = suave(prog(t, L(21).ini + 0.1, L(21).ini + 1.0)), n = Math.round(lerp(32, 84, u));
      aula(t, n); oro.visible = false; haz.visible = false; scene.fog.density = 0.012; ambiente.intensity = 0.9; relleno.intensity = 0.3; foco.intensity = 0; bloom.strength = 0.25;
      camara([X0 + 12.6, lerp(3.6, 4.2, k), lerp(-3.4, -2.6, k)], [X0 + 4.6, 0.7, 0.3], 50);
      chip(t, a.ini + 0.15, '3 OPCIONES', 1480, { pin: false, tam: 62, hasta: L(21).ini + 0.05 });
      panel(t, L(21).ini + 0.05, { etiqueta: 'CON EL SEÑUELO', valor: n + '%', tam: 230, ancho: 640, cy: 1480 });
    } },
  { desde: 22, nombre: '12 · Está para empujarte', dibuja(t, a) {      // la mediana salta y empuja al dorado hacia la grande
      const k = prog(t, a.ini, a.fin), t0 = L(23).ini + 0.3, s = clamp((t - t0) / 0.28), ida = Math.sin(Math.PI * clamp((t - t0) / 0.5)), emp = fuera(clamp((t - t0 - 0.14) / 0.45));
      sinMultitud(); oro.position.set(-0.05, 0, -2.75); MEDIANA.position.set(lerp(0, 0.1, ida), BY + ida * 0.25, BZ + ida * 1.25); MEDIANA.rotation.z = -ida * 0.5;
      oro.position.x = -0.05 + emp * 0.75; oro.rotation.z = -Math.sin(Math.PI * clamp((t - t0 - 0.14) / 0.6)) * 0.28;
      halo.visible = true; halo.position.set(XB.grande + 0.25, 1.48, -5.1); halo.material.opacity = emp * 0.8; ambiente.intensity = 0.7; relleno.intensity = 0.8;
      camara([lerp(-2.7, -2.4, k), 2.0, lerp(0.9, 0.6, k)], [0.35, 1.0, -3.5], 44);
    } },
  { desde: 24, nombre: '13 · Precio señuelo', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); sinMultitud(); oro.visible = false; halo.visible = true; halo.position.set(0, 1.45, -5.1); halo.material.opacity = 0.75; halo.scale.setScalar(lerp(0.8, 1.1, k));
      ambiente.intensity = 0.45; relleno.intensity = 0.5; foco.angle = 0.2; foco.target.position.set(0, 1.2, BZ);
      camara([lerp(0.5, -0.3, k), lerp(1.45, 1.55, k), -2.75], [0, 1.42, BZ], 42);
      panel(t, a.ini + 0.15, { etiqueta: 'SE LLAMA PRECIO', valor: 'SEÑUELO', tam: 170, ancho: 900, cy: 1470 });
    } },
  { desde: 25, nombre: '14 · Tu cerebro solo compara', dibuja(t, a) {
      sinMultitud(); oro.visible = false; relleno.intensity = 0.15; ambiente.intensity = 0.25; foco.intensity = 80; haz.visible = false; VIN = 0.9; POV(-0.6, 1.8, 0);
      const c = suave(prog(t, L(26).ini - 0.05, L(26).ini + 0.3));
      cabeza2D(t, a, (mx, my, mw, mh) => {
        ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = ORO;
        if (c < 1) { ui.globalAlpha = 1 - c; ui.font = '800 150px Poppins'; ui.fillText('$?', mx + mw / 2, my + mh / 2 + 10); }
        if (c > 0) { ui.globalAlpha = c; cubo2D(mx + 78, my + mh - 70 + (1 - c) * 60, 105); cubo2D(mx + mw - 92, my + mh - 70 + (1 - c) * 60, 195); ui.fillStyle = ORO; ui.font = '800 84px Poppins'; ui.fillText('<', mx + 152, my + mh - 120); }
        ui.globalAlpha = 1;
      });
      chip(t, L(26).ini + 0.35, 'SOLO COMPARA', 1610, { pin: false, tam: 60 });
    } },
  { desde: 27, nombre: '15 · La opción que nadie elegiría', dibuja(t, a) {
      const corte = L(29).ini - 0.06; sinMultitud();
      if (t < corte) {                                  // 15A: por encima del hombro del dorado
        const k = prog(t, a.ini, corte), s = prog(t, L(28).ini + 0.5, L(28).ini + 0.8); oro.position.set(-0.55, 0, -2.6);
        MEDIANA.rotation.z = Math.sin(t * 24) * 0.07 * s; halo.visible = s > 0; halo.position.set(0, 1.45, -5.1); halo.material.opacity = s * 0.6;
        camara([lerp(0.75, 0.55, k), lerp(2.25, 2.1, k), lerp(-0.4, -0.8, k)], [0.05, 1.2, BZ], 46);
        chip(t, L(28).ini + 0.55, 'NADIE LA ELIGE', 1480, { pin: false, tam: 62 });
      } else {                                          // 15B: contrapicado a la trampa, la luz baja
        const k = prog(t, corte, a.fin); oro.visible = false; CHICA.visible = GRANDE.visible = false; ambiente.intensity = 0.3; relleno.intensity = 0.25; foco.angle = 0.16; foco.target.position.set(0, 1.2, BZ); VIN = 0.9;
        halo.visible = true; halo.position.set(0, 1.45, -5.1); halo.material.opacity = 0.5;
        camara([lerp(-0.25, 0.15, k), 1.3, lerp(-3.2, -3.4, k)], [0, 1.42, BZ], 44);
        chip(t, L(29).ini + 0.2, 'LA TRAMPA', 1470, { pin: false, tam: 88 });
      }
    } },
  { desde: 30, nombre: '16 · Comenta SEÑUELO', dibuja(t, a) {          // plano general del vestíbulo
      const k = prog(t, a.ini, a.fin); multitud(t, { vel: 0.9, z: [0.2, 5.6], visibles: 90 });
      oro.position.set(0, 0, -2.6); oro.rotation.set(0, -Math.PI / 2, 0); oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 12) * 0.25);
      camara([lerp(1.4, -0.4, k), lerp(4.3, 4.7, k), lerp(9.5, 11, k)], [0, 0.9, -4.5], 46);
      panel(t, L(30).ini - 0.05, { etiqueta: 'COMENTA', valor: 'SEÑUELO', tam: 180, ancho: 900, cy: 1330 });
      chip(t, L(31).ini + 0.15, 'SÍGUEME · DÍA 4 ▸', 1590, { pin: false, tam: 56 });
    } },

];
ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

const gl = document.getElementById('gl'), mitad = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W / 2; c.height = H; return c; });
window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  if (e.mitades) {                             // pantalla dividida: dos tomas, se queda la franja central de cada una
    e.mitades.forEach((f, n) => { base(); f(t, e); composer.render(); mitad[n].getContext('2d').drawImage(gl, W / 4, 0, W / 2, H, 0, 0, W / 2, H); });
    ui.clearRect(0, 0, W, H); ui.drawImage(mitad[0], 0, 0); ui.drawImage(mitad[1], W / 2, 0);
    
    vineta(0.45); subtitulo(t); e.dibuja(t, e);
  } else {
    base(); e.dibuja(t, e);                     // 1ª pasada: coloca lo 3D (lo 2D que pinte se borra)
    composer.render();
    ui.clearRect(0, 0, W, H); VIN0 = VIN; vineta(VIN0); subtitulo(t); e.dibuja(t, e);      // 2ª pasada: viñeta → subtítulo → paneles
  }
  const f = prog(t, e.ini, e.ini + 0.1); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,225,170,${(1 - f) * 0.22})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('700 66px Poppins'); await document.fonts.load('800 66px Poppins');
window.listo = true;
