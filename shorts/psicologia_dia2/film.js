// Psicología en 1 minuto · Día 2 · El violinista del metro.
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

// ---------- estación ----------
const estacion = new THREE.Group(); scene.add(estacion);
{
  const tp = texturaBaldosas([70, 62, 54], '#17120e', 8); tp.repeat.set(35, 8);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.42, metalness: 0.15 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1); piso.receiveShadow = true;
  const tw = texturaBaldosas([96, 84, 70], '#231b15', 4, 6); tw.repeat.set(35, 6);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(70, 6), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.6 }));
  pared.position.set(0, 3, -6); pared.receiveShadow = true;
  const franja = new THREE.Mesh(new THREE.BoxGeometry(70, 0.28, 0.06), new THREE.MeshStandardMaterial({ color: 0x5c1f14, roughness: 0.5 }));
  franja.position.set(0, 2.75, -5.96);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(70, 0.35, 0.1), new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.7 }));
  zocalo.position.set(0, 0.17, -5.95);
  const borde = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.32), new THREE.MeshStandardMaterial({ color: 0xb98a22, emissive: 0x6b4a08, emissiveIntensity: 0.5, roughness: 0.6 }));
  borde.rotation.x = -Math.PI / 2; borde.position.set(0, 0.012, 7.6);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ color: 0x18120e, roughness: 0.9 }));
  techo.rotation.x = Math.PI / 2; techo.position.set(0, 5.4, 1);
  estacion.techo = new THREE.Group(); estacion.techo.add(techo);
  const matCol = new THREE.MeshStandardMaterial({ color: 0x3b332c, roughness: 0.7 });
  const matLamp = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 1.6 });
  estacion.columnas = new THREE.Group();
  for (let x = -31.5; x <= 31.5; x += 7) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.4, 0.62), matCol); col.position.set(x, 2.7, 4.2); col.castShadow = col.receiveShadow = true;
    estacion.columnas.add(col);
  }
  for (let x = -28; x <= 28; x += 7) {
    if (x === 0) continue;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.34), matLamp); lamp.position.set(x, 5.36, -1.5); estacion.techo.add(lamp);
    if (Math.abs(x) <= 14) { const pl = new THREE.PointLight(0xffb36b, 26, 13, 2); pl.position.set(x, 4.9, -1.5); estacion.add(pl); }
  }
  // cartel luminoso de la estación
  const cc = document.createElement('canvas'); cc.width = 512; cc.height = 128; const cg = cc.getContext('2d');
  cg.fillStyle = '#20160c'; cg.fillRect(0, 0, 512, 128); cg.fillStyle = '#ffcf7d'; cg.font = '800 84px Poppins'; cg.textAlign = 'center'; cg.textBaseline = 'middle';
  cg.fillText('METRO', 256, 70);
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
  for (const x of [-10.5, 10.5]) {
    const cartel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 0.08), new THREE.MeshStandardMaterial({ color: 0x111111, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 1.3 }));
    cartel.position.set(x, 4.05, -5.9); estacion.add(cartel);
  }
  estacion.add(piso, pared, franja, zocalo, borde, estacion.techo, estacion.columnas);
  // portal de entrada (escena 3)
  const portal = new THREE.Group(), matP = new THREE.MeshStandardMaterial({ color: 0x241c17, roughness: 0.8 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.4, 4.4), matP); p1.position.set(0, 2.7, -3.9);
  const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.4, 7), matP); p2.position.set(0, 2.7, 5.4);
  const p3 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 3.7), matP); p3.position.set(0, 4.3, 0.1);
  const aro = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 3.6), matLamp); aro.position.set(-0.62, 3.16, 0.1);
  portal.add(p1, p2, p3, aro); portal.position.x = -13.5; portal.visible = false; estacion.add(portal); estacion.portal = portal;
}
const ambiente = new THREE.AmbientLight(0x6a5646, 0.9); scene.add(ambiente);
const relleno = new THREE.DirectionalLight(0xffc998, 1.1); relleno.position.set(-7, 12, 9); relleno.castShadow = true;
relleno.shadow.mapSize.set(2048, 2048); Object.assign(relleno.shadow.camera, { left: -24, right: 24, top: 12, bottom: -12, near: 1, far: 40 });
relleno.shadow.bias = -0.0005; relleno.shadow.radius = 5; scene.add(relleno);
const contra = new THREE.DirectionalLight(0x6f8cff, 0.5); contra.position.set(10, 5, 10); scene.add(contra);

// protagonista dorado y su luz
const POS_ORO = new THREE.Vector3(0, 0, -4.9);
const oro = muneco(matOro, 1.08); oro.position.copy(POS_ORO); oro.rotation.y = -Math.PI / 2; scene.add(oro);   // mira al andén (+z)
const foco = new THREE.SpotLight(0xffcf7a, 190, 16, 0.46, 0.75, 1.6); foco.position.set(0, 5.3, -2.6); foco.target.position.set(0, 0.9, -5);
foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -0.0008; foco.shadow.radius = 6; scene.add(foco, foco.target);
const haz = (() => {     // cono de luz visible
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,205,120,0.55)'); gr.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const m = new THREE.Mesh(new THREE.ConeGeometry(2.5, 5.6, 40, 1, true), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.22, fog: false }));
  m.position.set(0, 2.75, -4.4); m.rotation.x = -0.32; scene.add(m); return m;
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
function apuntar(m, i, P) {            // el brazo i del muñeco apunta al punto P (mundo)
  m.updateMatrixWorld(true); const d = m.worldToLocal(_v.copy(P)).sub(m.brazos[i].position).normalize();
  m.brazos[i].quaternion.setFromUnitVectors(ABAJO, d);
}
// violín y arco, hijos del dorado (su frente es +x local)
const matMadera = new THREE.MeshStandardMaterial({ color: 0xa8481a, roughness: 0.28, metalness: 0.1, emissive: 0x3a1200, emissiveIntensity: 0.5 });
const matNegro = new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.5 });
const violin = new THREE.Group();
{
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), matMadera); b1.scale.set(1.0, 0.3, 1.05); b1.position.x = 0.0;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 14), matMadera); b2.scale.set(1.0, 0.3, 1.05); b2.position.x = 0.17;
  const mastil = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.022, 0.032), matNegro); mastil.position.set(0.3, 0.035, 0);
  const voluta = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), matNegro); voluta.position.set(0.51, 0.035, 0);
  violin.add(b1, b2, mastil, voluta); violin.position.set(0.2, 1.17, 0.2); violin.rotation.set(0, -0.72, 0.12);
  violin.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.82, 6), new THREE.MeshStandardMaterial({ color: 0xf3e2c0, roughness: 0.5, emissive: 0x4a3a20 }));
oro.add(violin, arco);
const DIR_ARCO = new THREE.Vector3(0.2, 0.35, 0.9).normalize(), CRUCE = new THREE.Vector3(0.34, 1.25, 0.31);
function tocar(t, energia = 1) {       // pose de violinista; energia 0 = arco quieto
  violin.visible = arco.visible = true;
  const s = Math.sin(t * 9.5) * 0.17 * energia;
  arco.position.copy(CRUCE).addScaledVector(DIR_ARCO, s); arco.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), DIR_ARCO);
  oro.brazos[1].quaternion.setFromUnitVectors(ABAJO, _v.set(0.575, 0.2, 0.245).normalize());
  _v.copy(arco.position).addScaledVector(DIR_ARCO, -0.36).sub(oro.brazos[0].position).normalize(); oro.brazos[0].quaternion.setFromUnitVectors(ABAJO, _v);
  oro.rotation.z = Math.sin(t * 4.75) * 0.035 * energia;
}
// resplandor detrás del dorado
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,0.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.position.set(0, 1.5, -5.9); scene.add(m); return m;
})();
// estuche abierto con unas pocas monedas
const estuche = new THREE.Group();
{
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.13, 0.36), matNegro); caja.position.y = 0.065;
  const forro = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: 0x7a1420, roughness: 0.9 })); forro.position.y = 0.135;
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.36), matNegro); tapa.position.set(0, 0.3, -0.26); tapa.rotation.x = 1.15;
  estuche.add(caja, forro, tapa);
  const matMoneda = new THREE.MeshStandardMaterial({ color: 0xffc04d, roughness: 0.3, metalness: 1, envMapIntensity: 5, emissive: 0x5a3600, emissiveIntensity: 0.4 });
  [[-0.28, 0.02], [-0.12, -0.07], [0.02, 0.06], [0.2, -0.03], [0.31, 0.07], [-0.2, -0.02]].forEach(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 16), matMoneda); m.position.set(x, 0.152 + (i % 2) * 0.006, z); m.rotation.z = (i % 3) * 0.08; estuche.add(m);
  });
  [[0.1, -0.06, 0.3], [-0.05, 0.05, -0.5]].forEach(([x, z, r]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.004, 0.075), new THREE.MeshStandardMaterial({ color: 0x5d8a55, roughness: 0.8 })); b.position.set(x, 0.148, z); b.rotation.y = r; estuche.add(b);
  });
  estuche.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  estuche.position.set(0.15, 0, -3.75); scene.add(estuche);
}
// los 7 que se detienen
const matSiete = new THREE.MeshStandardMaterial({ color: 0x9a999d, roughness: 0.95 });
const SIETE = [...Array(7)].map((_, i) => {
  const a = (i - 3) * 0.36, R = 2.7 + (i % 2) * 0.35, m = muneco(matSiete, 0.95 + (i * 37 % 10) / 60);
  m.position.set(Math.sin(a) * R, 0, POS_ORO.z + Math.cos(a) * R); m.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a)); scene.add(m); return m;
});
// papás con niños
const PAREJAS = [...Array(4)].map((_, i) => { const adulto = muneco(matGris, 1.0 + (i % 2) * 0.07), nino = muneco(matGris, 0.56 + (i % 3) * 0.04); scene.add(adulto, nino); return { adulto, nino, i }; });
function pareja(p, x, z, t, { quiere = 0, tiron = 0, paso = 1 } = {}) {
  const { adulto: a, nino: n } = p; a.visible = n.visible = true;
  a.position.set(x, 0, z); a.rotation.set(0, 0, 0); caminar(a, t * 7 * paso + p.i * 1.7); a.position.x = x; a.rotation.z = -0.07 - tiron * 0.1;
  const atras = 0.1 + quiere * 0.3 + tiron * 0.1;
  n.position.set(x - atras, 0, z + 0.45); n.rotation.set(0, 0, 0); caminar(n, t * 10 * paso * (1 - quiere * 0.85) + p.i);
  n.position.x = x - atras; n.rotation.y = quiere * 1.25; n.rotation.z = -0.07 + tiron * 0.26;       // gira hacia el violín; con el tirón se inclina resistiéndose
  const ha = _v.set(x - atras * 0.5, 0.78 + tiron * 0.06, z + 0.34).clone();
  apuntar(a, 1, ha); apuntar(n, 0, ha);
  n.brazos[1].rotation.set(0, 0, quiere * (0.9 + Math.sin(t * 5 + p.i) * 0.15));       // el otro brazo señala hacia el músico
}
// teatro (lejos de la estación)
const X0 = 100, teatro = new THREE.Group();
{
  const alfombra = new THREE.Mesh(new THREE.PlaneGeometry(40, 26), new THREE.MeshStandardMaterial({ color: 0x3a0f12, roughness: 0.9 })); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(X0 + 4, 0, 0); alfombra.receiveShadow = true;
  const tarima = new THREE.Mesh(new THREE.BoxGeometry(7, 1, 16), new THREE.MeshStandardMaterial({ color: 0x6b4526, roughness: 0.45 })); tarima.position.set(X0 + 10.5, 0.5, 0); tarima.receiveShadow = true;
  const matTelon = new THREE.MeshStandardMaterial({ color: 0x8a1420, roughness: 0.8, emissive: 0x2a0406, emissiveIntensity: 0.6 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(18, 11), matTelon); fondo.rotation.y = -Math.PI / 2; fondo.position.set(X0 + 13.5, 5.5, 0);
  teatro.add(alfombra, tarima, fondo);
  for (const l of [-1, 1]) for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 11, 10), matTelon); c.position.set(X0 + 9.2 + (k % 2) * 0.3, 5.5, l * (4.4 + k * 0.75)); teatro.add(c); }
  const luzSala = new THREE.PointLight(0xff9a60, 90, 32, 1.6); luzSala.position.set(X0 + 2, 6.5, 0); teatro.add(luzSala);
  scene.add(teatro);
}
function publico(t) {            // la multitud, sentada en filas y aplaudiendo
  MULT.forEach((m, i) => {
    m.visible = i < 72; if (!m.visible) return; const f = Math.floor(i / 9), c = i % 9;
    m.position.set(X0 + 5.6 - f * 1.2, Math.abs(Math.sin(t * 9 + m.fase)) * 0.05, (c - 4) * 0.9 + (f % 2) * 0.45); m.rotation.set(0, 0, 0);
    const ap = Math.sin(t * 22 + m.fase * 3) * 0.28;
    m.brazos[0].rotation.set(0.42 + ap, 0, 2.5); m.brazos[1].rotation.set(-0.42 - ap, 0, 2.5);
  });
}
const sinMultitud = () => MULT.forEach(m => (m.visible = false));
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const cabezaViolin = () => oro.localToWorld(new THREE.Vector3(0.45, 1.3, 0.35));

// ---------- capa 2D: subtítulos, paneles, chips ----------
const ui = document.getElementById('ui').getContext('2d');
const SUBS = ['Más de *mil* personas…', '…pasaron al lado de un *genio.*', 'Y solo *siete* se detuvieron.', '*Día dos* enseñando psicología de la *influencia…*',
  '…hasta que nadie te pueda *manipular.*', 'Enero de *2007.*', 'Una estación de metro en *Washington.*', 'Un hombre saca un *violín…*', '…y empieza a *tocar.*',
  'No es *cualquiera.*', 'Es *Joshua Bell…*', '…uno de los *mejores* violinistas del *mundo.*', 'Su *violín* vale…', '…¡*tres millones y medio* de dólares!',
  'Días antes llenó un *teatro…*', '…con entradas de *cien dólares.*', '¿Y en el *metro?*', '*Cuarenta y cinco* minutos tocando.', '*Mil noventa y siete* personas pasan.',
  '*Siete* se detienen.', 'Gana *treinta y dos* dólares.', 'Pero *espera.*', 'Lo *raro* vino después.', 'Hubo un grupo que *sí quería* quedarse.', '*Uno tras otro…*',
  '…intentaban *detenerse.*', 'Los *niños.*', 'Y sus *papás…*', '…los *jalaban* para seguir.', '¿*Por qué?*', 'Tu *cerebro* no escucha la *música.*', 'Mira el *lugar…*',
  '…y decide *cuánto vale.*', 'El *valor* no está en ti.', 'Está en *dónde te ven.*', '¿Quieres que nadie te vuelva a *manipular?*', 'Comenta *"genio"…*', '…y *sígueme* para el *día tres.*'];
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
function cenital(pos, giro = 0) {      // mira hacia abajo con la pared del dorado en la parte baja de la pantalla
  cam.position.set(...pos); cam.up.set(Math.sin(giro), 0, Math.cos(giro)); mirar.set(pos[0], 0, pos[2]); cam.lookAt(mirar); cam.fov = 40; cam.updateProjectionMatrix();
}
function base() {        // estado por defecto antes de cada escena
  estacion.techo.visible = true; estacion.columnas.visible = true; estacion.portal.visible = false; oro.visible = true; haz.visible = true;
  haz.material.opacity = 0.14; foco.intensity = 190; scene.fog.density = 0.03; bloom.strength = 0.5; relleno.intensity = 1.1; ambiente.intensity = 0.9;
  oro.position.copy(POS_ORO); oro.rotation.set(0, -Math.PI / 2, 0); oro.brazos.forEach(b => b.rotation.set(0, 0, 0));
  violin.visible = arco.visible = false; halo.visible = false; halo.material.opacity = 1; estuche.visible = false; SIETE.forEach(m => (m.visible = false));
  PAREJAS.forEach(p => (p.adulto.visible = p.nino.visible = false)); matGris.transparent = false; matGris.opacity = 1; contra.intensity = 0.5;
  foco.position.set(0, 5.3, -2.6); foco.target.position.set(0, 0.9, -5); foco.angle = 0.46; VIN = 0.62;
}
const ESCENAS = [
  { desde: 0, nombre: '1 · Mil personas, un genio', dibuja(t, a) {
      const corte = L(2).ini - 0.06;
      if (t < corte) {                                  // 1A: plano general, la multitud cruza y el dorado quieto contra la pared
        const k = prog(t, 0, corte);
        multitud(t, { vel: 1.15, z: [-3.3, 4.6] });
        camara([lerp(-2.4, -1.2, k), 1.55, lerp(10.4, 8.2, k)], [0, 1.2, -4.9], 44);
      } else {                                          // 1B: plano bajo y cercano; pasan por delante sin mirar
        const k = prog(t, corte, a.fin);
        multitud(t, { vel: 1.15, z: [-3.4, -0.7] });
        camara([lerp(3.6, 2.9, k), 0.8, lerp(1.6, 0.9, k)], [0.3, 0.8, -4.9], 37);
        panel(t, L(2).ini + 0.42, { etiqueta: 'SE DETUVIERON', valor: '7', tam: 280, ancho: 520, cy: 1500 });
      }
    } },
  { desde: 3, nombre: '2 · Día 2', dibuja(t, a) {       // cenital: el río de gente y un solo punto de luz
      const k = prog(t, a.ini, a.fin);
      estacion.techo.visible = false; estacion.columnas.visible = false; haz.visible = false; scene.fog.density = 0.008; foco.intensity = 420;
      relleno.intensity = 2.6; ambiente.intensity = 1.5;
      multitud(t, { vel: -0.8, ancho: 12, z: [-3.2, 6.4] });       // con la cámara girada 180°, en pantalla siguen yendo de izquierda a derecha
      const h = lerp(18.5, 15.5, suave(k));
      cenital([lerp(0.9, -0.9, k), h, -1.2], lerp(0.1, -0.07, k));
      panel(t, a.ini + 0.18, { etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', valor: 'DÍA 2', tam: 210, cy: 900 });
    } },
  { desde: 5, nombre: '3 · Washington, 2007', dibuja(t, a) {   // la cámara entra a la estación por el portal
      const k = suave(prog(t, a.ini - 0.5, a.fin + 0.5));
      estacion.portal.visible = true;
      multitud(t, { vel: 0.7, visibles: 60, z: [1.3, 5.8] }); haz.material.opacity = 0.09;
      camara([lerp(-25, -8.5, k), lerp(1.9, 1.6, k), lerp(0.3, -0.9, k)], [0, 1.2, lerp(-3.2, -4.7, k)], 38);
      chip(t, a.ini + 0.2, 'WASHINGTON · 2007');
    } },

  { desde: 7, nombre: '4 · Saca un violín', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), sube = rebote(prog(t, a.ini + 0.15, a.ini + 0.6));
      sinMultitud(); estuche.visible = true; tocar(t, prog(t, L(8).ini - 0.1, L(8).ini + 0.2)); violin.scale.setScalar(Math.max(0.001, sube)); arco.scale.setScalar(Math.max(0.001, sube));
      camara([lerp(2.2, 1.5, k), 1.2, lerp(0.9, 0.5, k)], [-0.15, 0.95, -4.9], 40);
      notas(t, L(8).ini + 0.05, pantalla(cabezaViolin()));
    } },
  { desde: 9, nombre: '5 · Joshua Bell', dibuja(t, a) {
      const corte = L(10).ini - 0.06; sinMultitud(); tocar(t); halo.visible = true;
      if (t < corte) {                      // contrapicado lateral
        const k = prog(t, a.ini, corte); halo.material.opacity = 0.25;
        camara([lerp(-3.3, -2.9, k), 0.5, lerp(-0.9, -1.2, k)], [-0.1, 1.05, -4.9], 40);
      } else {                              // acercamiento lento de frente, el brillo crece detrás
        const k = prog(t, corte, a.fin); halo.material.opacity = lerp(0.2, 0.5, k); halo.scale.setScalar(lerp(0.8, 1.25, k)); foco.intensity = lerp(190, 240, k);
        camara([-0.3, lerp(1.3, 1.4, k), lerp(1.2, -1.0, suave(k))], [-0.2, lerp(1.0, 1.12, k), -4.9], 36);
        chip(t, L(10).ini + 0.12, 'JOSHUA BELL', 1470, { pin: false, tam: 70 });
      }
      notas(t, a.ini - 1, pantalla(cabezaViolin()), { n: 5, fuerza: 0.8 });
    } },
  { desde: 12, nombre: '6 · $3.500.000', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); sinMultitud(); tocar(t, 0.6); halo.visible = true; halo.material.opacity = 0.2;
      const c = cabezaViolin(), g = lerp(-0.55, 0.1, k);
      camara([c.x + lerp(-0.45, 0.15, k), c.y + 1.05, c.z + 1.15], [c.x + 0.05, c.y - 0.16, c.z - 0.12], 40);
      const u = fuera(prog(t, L(13).ini, L(13).ini + 0.75));
      panel(t, L(13).ini - 0.05, { etiqueta: 'SU VIOLÍN VALE', valor: '$' + Math.round(3500000 * u / 1000 * (u < 1 ? 1 : 1)).toLocaleString('es-CO').replace(/,/g, '.') + '.000', tam: 150, ancho: 960, cy: 1430 });
    } },
  { desde: 14, nombre: '7 · Teatro lleno', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); publico(t); oro.position.set(X0 + 9.3, 1, 0); oro.rotation.set(0, Math.PI, 0); tocar(t);
      foco.position.set(X0 + 4, 9, 0); foco.target.position.set(X0 + 9.3, 1.8, 0); foco.intensity = 900; foco.angle = 0.3; haz.visible = false; scene.fog.density = 0.016;
      relleno.intensity = 0.5; ambiente.intensity = 1.3; bloom.strength = 0.65;
      camara([X0 - lerp(4.5, 3.3, k), lerp(2.9, 2.6, k), lerp(-1.2, 0.4, k)], [X0 + 9.3, 2.1, 0], 44);
      panel(t, L(15).ini + 0.3, { etiqueta: 'POR ENTRADA', valor: '$100', tam: 230, cy: 1450 });
    } },
  { desde: 16, nombre: '8 · ¿Y en el metro? 45 min', dibuja(t, a) {     // desde atrás del dorado: la gente pasa de largo
      const k = prog(t, a.ini, a.fin); tocar(t); estuche.visible = true;
      multitud(t, { vel: -1.0, z: [-2.6, 5.5], visibles: 100 });
      camara([lerp(3.7, 3.3, k), 1.3, lerp(-4.7, -4.5, k)], [-0.5, 1.0, -4.75], 40);
      panel(t, L(17).ini + 0.05, { etiqueta: 'TOCANDO', valor: '45 min', tam: 190, cy: 1470 });
    } },
  { desde: 18, nombre: '9 · 1.097 personas pasan', dibuja(t, a) {       // travelling lateral con la multitud a toda velocidad
      const k = prog(t, a.ini, a.fin); tocar(t); estuche.visible = true;
      multitud(t, { vel: 2.1, z: [-3.1, 1.6] });
      camara([lerp(-5.5, -3.2, k), 1.15, 3.5], [lerp(-0.6, 0.6, k), 1.1, -4.9], 42);
      const u = prog(t, a.ini + 0.1, L(18).fin - 0.25);
      panel(t, a.ini + 0.1, { etiqueta: 'PERSONAS PASAN', valor: Math.round(1097 * suave(u)).toLocaleString('es-CO').replace(/,/g, '.'), tam: 220, ancho: 760, cy: 1460 });
    } },
  { desde: 19, nombre: '10 · Siete se detienen', dibuja(t, a) {         // la multitud se desvanece y quedan 7
      const k = prog(t, a.ini, a.fin); tocar(t); estuche.visible = true;
      multitud(t, { vel: 2.1 * (1 - prog(t, a.ini, a.ini + 0.4) * 0.6), z: [-3.1, 2.6] }); matGris.transparent = true; matGris.opacity = 1 - prog(t, a.ini, a.ini + 0.4);
      if (matGris.opacity < 0.02) sinMultitud();
      SIETE.forEach(m => (m.visible = true));
      camara([lerp(0.6, 0.3, k), lerp(3.7, 3.4, k), lerp(3.6, 3.1, k)], [0, 0.75, -3.6], 44);
      panel(t, a.ini + 0.3, { etiqueta: 'SE DETIENEN', valor: '7', tam: 250, ancho: 520, cy: 1500 });
    } },
  { desde: 20, nombre: '11 · $32', dibuja(t, a) {                      // estuche abierto con pocas monedas
      const k = prog(t, a.ini, a.fin); sinMultitud(); tocar(t, 0.5); estuche.visible = true;
      foco.target.position.set(0.15, 0, -3.9); foco.intensity = 260;
      camara([lerp(1.15, 0.85, k), lerp(1.45, 1.3, k), -2.0], [0.15, 0.3, -3.9], 40);
      panel(t, a.ini + 0.25, { etiqueta: 'GANÓ', valor: '$32', tam: 230, cy: 1450 });
    } },
  { desde: 21, nombre: '12 · Pero espera', dibuja(t, a) {               // empuje de cámara; la luz baja
      const k = prog(t, a.ini, a.fin), e = k * k; sinMultitud(); tocar(t, 1 - k); estuche.visible = true;
      relleno.intensity = lerp(1.1, 0.12, k); ambiente.intensity = lerp(0.9, 0.2, k); contra.intensity = lerp(0.5, 0.1, k); foco.angle = lerp(0.46, 0.2, k); haz.material.opacity = lerp(0.14, 0.3, k);
      VIN = lerp(0.62, 0.92, k);
      camara([lerp(-0.6, 0.1, e), lerp(1.6, 1.42, e), lerp(7.5, -1.9, e)], [0.05, 1.3, -4.9], lerp(44, 34, e));
    } },
  { desde: 23, nombre: '13 · Los niños', dibuja(t, a) {
      const corte = L(24).ini - 0.06; sinMultitud(); tocar(t); estuche.visible = true; relleno.intensity = 0.8; ambiente.intensity = 0.75;
      if (t < corte) {                      // 13A: llegan de la mano; los pequeños empiezan a girarse
        const k = prog(t, a.ini, corte);
        PAREJAS.forEach(p => { const x = -5.6 + p.i * 1.35 + (t - a.ini) * 1.5; pareja(p, x, -2.6 + (p.i % 2) * 0.9, t, { quiere: suave(clamp((x + 2.6) / 2.2)) * 0.55 }); });
        camara([lerp(5.6, 5.0, k), 1.9, lerp(3.6, 3.2, k)], [-0.7, 0.8, -3.4], 46);
      } else {                              // 13B: a la altura del niño, clavado mirando al violín
        const k = prog(t, corte, a.fin);
        PAREJAS.forEach(p => { const ret = clamp((t - corte) * 1.6 - (3 - p.i) * 0.7 + 1.2), x = 1.35 - (3 - p.i) * 1.5 + (t - corte) * 0.16; pareja(p, x, -2.3 - (3 - p.i) * 0.35, t, { quiere: lerp(0.5, 1, suave(ret)), paso: 0.25 }); });
        const x3 = 1.35 + (t - corte) * 0.16; camara([x3 + lerp(2.7, 2.3, k), 0.95, lerp(1.5, 1.2, k)], [x3 - 0.75, 0.72, -3.0], 42);
        notas(t, corte - 1, pantalla(cabezaViolin()), { n: 5, alto: 380, fuerza: 0.8 });
      }
    } },
  { desde: 27, nombre: '14 · Los papás los jalaban', dibuja(t, a) {      // de perfil: el adulto tira del brazo y se los lleva
      const k = prog(t, a.ini, a.fin), tir = suave(prog(t, a.ini + 0.1, a.ini + 0.7)); sinMultitud(); tocar(t); estuche.visible = true; relleno.intensity = 0.8; ambiente.intensity = 0.75;
      PAREJAS.forEach(p => { const x = 1.6 - (3 - p.i) * 1.5 + tir * (t - a.ini) * 1.3; pareja(p, x, -2.3 - (3 - p.i) * 0.35, t, { quiere: lerp(1, 0.75, tir), tiron: tir, paso: 0.3 + tir * 0.8 }); });
      const x3 = 1.6 + tir * (t - a.ini) * 1.3; camara([x3 - 0.9, 0.95, 3.3], [x3 - 0.25, 0.78, -2.3], 36);
    } },
  { desde: 29, nombre: '15 · Tu cerebro mira el lugar', dibuja(t, a) {
      sinMultitud(); tocar(t, 0.4); relleno.intensity = 0.15; ambiente.intensity = 0.25; foco.intensity = 90; haz.visible = false; VIN = 0.9;
      const k = prog(t, a.ini, a.fin); camara([0, 1.4, lerp(1.5, 0.4, k)], [0, 1.2, -4.9], 50);
      ui.fillStyle = 'rgba(8,4,3,0.72)'; ui.fillRect(0, 0, W, H); subtitulo(t);
      const ent = rebote(prog(t, a.ini, a.ini + 0.35)), esc = ent * lerp(1, 1.12, k);
      ui.save(); ui.translate(W / 2 - 15, 1090); ui.scale(esc, esc);
      // cabeza de perfil con contorno dorado
      ui.beginPath(); ui.moveTo(-170, 400); ui.quadraticCurveTo(-190, 250, -250, 120); ui.bezierCurveTo(-400, -230, -150, -430, 40, -400);
      ui.bezierCurveTo(200, -385, 270, -270, 262, -150); ui.quadraticCurveTo(300, -80, 345, 5); ui.quadraticCurveTo(350, 35, 290, 40); ui.lineTo(296, 95); ui.lineTo(278, 120); ui.lineTo(284, 160);
      ui.quadraticCurveTo(280, 250, 170, 240); ui.quadraticCurveTo(110, 240, 110, 400); ui.closePath();
      ui.fillStyle = 'rgba(22,13,7,0.96)'; ui.shadowColor = 'rgba(255,195,80,0.8)'; ui.shadowBlur = 46; ui.fill(); ui.lineWidth = 8; ui.strokeStyle = ORO; ui.lineJoin = 'round'; ui.stroke(); ui.shadowBlur = 0;
      // marco dorado dentro de la cabeza
      const mw = 300, mh = 370, mx = -200, my = -330, lleno = suave(prog(t, L(31).ini, L(32).ini + 0.25));
      ui.save(); rect(mx, my, mw, mh, 8); ui.clip(); ui.fillStyle = '#0b0706'; ui.fillRect(mx, my, mw, mh);
      if (lleno > 0) {              // «mira el lugar»: el marco se llena con el violín
        const gr = ui.createRadialGradient(mx + mw / 2, my + mh / 2, 10, mx + mw / 2, my + mh / 2, 260); gr.addColorStop(0, 'rgba(255,200,100,0.55)'); gr.addColorStop(1, 'rgba(60,30,10,0.2)');
        ui.globalAlpha = lleno; ui.fillStyle = gr; ui.fillRect(mx, my, mw, mh);
        ui.translate(mx + mw / 2, my + mh / 2 + 28 + (1 - lleno) * 160); ui.rotate(0.3); violin2D(1.18 * lerp(0.7, 1, lleno));
      }
      ui.restore();
      if (lleno < 0.5) { ui.globalAlpha = 1 - lleno * 2; ui.fillStyle = ORO; ui.font = '800 190px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText('?', mx + mw / 2, my + mh / 2 + 14); ui.globalAlpha = 1; }
      ui.lineWidth = 16; ui.strokeStyle = '#b9862a'; ui.strokeRect(mx, my, mw, mh); ui.lineWidth = 5; ui.strokeStyle = '#fff0c0'; ui.strokeRect(mx - 3, my - 3, mw + 6, mh + 6);
      ui.restore();
      // «no escucha la música»: las notas llegan a la cabeza y se apagan
      const m = prog(t, L(30).ini, L(31).ini);
      if (m > 0 && m < 1) for (let i = 0; i < 5; i++) { const u = clamp(m * 1.5 - i * 0.1); nota(lerp(1010, 800, u) + i * 12, 760 + i * 105 + Math.sin(u * 6 + i) * 18, 44, (1 - u) * clamp(u * 6), i % 2 === 0); }
      chip(t, L(32).ini + 0.3, '¿CUÁNTO VALE?', 1610, { pin: false, tam: 60 });
    } },
  { desde: 33, nombre: '16 · El valor está en dónde te ven', mitades: [
      (t, a) => { const k = prog(t, a.ini, a.fin); publico(t); MULT.forEach(m => (m.visible = false)); oro.position.set(X0 + 9.3, 1, 0); oro.rotation.set(0, Math.PI, 0); tocar(t); halo.visible = true;
        halo.position.set(X0 + 13.3, 2.7, 0); halo.rotation.y = -Math.PI / 2; halo.scale.setScalar(1.5); halo.material.opacity = 0.4;
        foco.position.set(X0 + 4, 9, 0); foco.target.position.set(X0 + 9.3, 1.8, 0); foco.intensity = 520; foco.angle = 0.3; haz.visible = false; scene.fog.density = 0.012; ambiente.intensity = 1.4; bloom.strength = 0.55;
        camara([X0 + lerp(1.2, 1.9, k), 1.9, 0], [X0 + 9.3, 1.55, 0], 34); },
      (t, a) => { const k = prog(t, a.ini, a.fin), osc = suave(prog(t, L(34).ini, L(34).ini + 0.5)); halo.position.set(0, 1.5, -5.9); halo.rotation.y = 0; halo.scale.setScalar(1);
        multitud(t, { vel: 1.1, z: [-3.4, -2.2], visibles: 50 }); tocar(t); relleno.intensity = lerp(0.5, 0.25, osc); ambiente.intensity = lerp(0.5, 0.3, osc); foco.intensity = lerp(70, 35, osc); haz.visible = false;
        camara([0, 0.9, lerp(3.2, 2.5, k)], [0, 0.55, -4.9], 34); } ],
    dibuja(t, a) {
      ui.fillStyle = ORO; ui.shadowColor = 'rgba(255,200,90,0.9)'; ui.shadowBlur = 30; ui.fillRect(W / 2 - 4, 0, 8, H); ui.shadowBlur = 0;
      chip(t, a.ini + 0.15, 'TEATRO', 1480, { cx: 270, pin: false, tam: 50 }); chip(t, a.ini + 0.3, 'METRO', 1480, { cx: 810, pin: false, tam: 50 });
      chip(t, L(34).ini + 0.1, '$100', 1610, { cx: 270, pin: false, tam: 64 }); chip(t, L(34).ini + 0.22, '$32', 1610, { cx: 810, pin: false, tam: 64 });
    } },
  { desde: 35, nombre: '17 · Comenta GENIO', dibuja(t, a) {             // plano general de la estación
      const k = prog(t, a.ini, a.fin); tocar(t); estuche.visible = true; SIETE.forEach(m => (m.visible = true));
      multitud(t, { vel: 1.0, z: [0.2, 5.4], visibles: 100 });
      camara([lerp(1.6, -0.6, k), lerp(4.6, 5.0, k), lerp(11.5, 13, k)], [0, 0.7, -4.9], 46);
      panel(t, L(36).ini - 0.05, { etiqueta: 'COMENTA', valor: 'GENIO', tam: 230, ancho: 860, cy: 1330 });
      chip(t, L(37).ini + 0.15, 'SÍGUEME · DÍA 3 ▸', 1610, { pin: false, tam: 56 });
      notas(t, a.ini - 1, pantalla(cabezaViolin()), { n: 4, alto: 300, fuerza: 0.7 });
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
    ui.fillStyle = `rgba(4,2,1,${0.5 * suave(prog(t, L(34).ini, L(34).ini + 0.5))})`; ui.fillRect(W / 2, 0, W / 2, H);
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
