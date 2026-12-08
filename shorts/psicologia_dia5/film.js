// Psicología en 1 minuto · Día 5 · Si te humillan delante de todos, haz esto.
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


// ---------- sala ----------
const estacion = new THREE.Group(); scene.add(estacion);
{
  const tp = texturaBaldosas([62, 44, 30], '#1a120c', 6, 10); tp.repeat.set(35, 10);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(70, 20), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.6 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1); piso.receiveShadow = true;
  const tw = texturaBaldosas([56, 46, 40], '#241c18', 2, 5); tw.repeat.set(24, 2);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(70, 6), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.8 })); pared.position.set(0, 3, -6.6); pared.receiveShadow = true;
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(70, 20), new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.9 })); techo.rotation.x = Math.PI / 2; techo.position.set(0, 5.4, 1);
  estacion.techo = new THREE.Group(); estacion.techo.add(techo);
  const matLamp = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 0.9 });
  for (const x of [-3.2, 0, 3.2]) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.18, 20), matLamp); lamp.position.set(x, 3.9, -3.4);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x111111 })); cable.position.set(x, 4.7, -3.4);
    const pl = new THREE.PointLight(0xffb36b, 5, 10, 2); pl.position.set(x, 3.6, -3.4); estacion.techo.add(lamp, cable); estacion.add(pl);
  }
  estacion.add(piso, pared, estacion.techo);
}

const ambiente = new THREE.AmbientLight(0x6a5646, 0.9); scene.add(ambiente);
const relleno = new THREE.DirectionalLight(0xffc998, 1.1); relleno.position.set(-7, 12, 9); relleno.castShadow = true;
relleno.shadow.mapSize.set(2048, 2048); Object.assign(relleno.shadow.camera, { left: -24, right: 24, top: 12, bottom: -12, near: 1, far: 40 });
relleno.shadow.bias = -0.0005; relleno.shadow.radius = 5; scene.add(relleno);
const contra = new THREE.DirectionalLight(0x6f8cff, 0.5); contra.position.set(10, 5, 10); scene.add(contra);

// protagonista dorado y su luz
const POS_ORO = new THREE.Vector3(-0.62, 0, 0.3);
const oro = muneco(matOro, 1.08); oro.position.copy(POS_ORO); scene.add(oro);   // mira al mostrador (-z)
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

const ABAJO = new THREE.Vector3(0, -1, 0), _v = new THREE.Vector3();
const halo = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,0.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  scene.add(m); return m;
})();
const matElige = new THREE.MeshStandardMaterial({ color: 0xd9a860, roughness: 0.7, emissive: 0xff9020, emissiveIntensity: 0.1 });     // el que cede / el aliado
const matActor = new THREE.MeshStandardMaterial({ color: 0x56555c, roughness: 0.95 });
function pintar(m, mat) { m.cuerpo.material = m.cabeza.material = mat; m.brazos.forEach(b => (b.children[0].material = mat)); }
const sinMultitud = () => MULT.forEach(m => (m.visible = false));
function pantalla(P) { const v = _v.copy(P).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const cabezaDe = (m, dy = 0.42) => new THREE.Vector3(m.position.x, m.position.y + 1.6 * m.scale.y + dy, m.position.z);


// ---------- capa 2D: subtítulos, paneles, chips ----------
const ui = document.getElementById('ui').getContext('2d');
const SUBS = ['Si alguien te *humilla* delante de *todos…*', '…*haz esto.*', '*No* te rías.', '*No* te defiendas.', '*No* contestes.',
  'Quédate callado *dos segundos…*', '…y míralo *a los ojos.*', 'Ese *silencio* le pesa más *a él* que a ti.', 'Luego dile, *tranquilo:*', '*"¿Puedes repetirlo?"*',
  'Un insulto tiene gracia *una sola vez.*', 'Repetido *en frío,* frente a todos…', '…suena *ridículo.*', '*Sígueme,* que falta la parte *más fuerte.*',
  'El que humilla busca *una reacción.*', 'Si te *enojas,* gana.', 'Si te *ríes,* gana.', 'Pero si le pides que *lo repita…*', '…lo obligas a *elegir.*',
  'Quedar como *el agresor…*', '…o *retroceder.*', 'Casi siempre dice: *"era broma".*', 'Y ahí el grupo deja de mirarte *a ti.*', 'Lo mira *a él.*',
  '*Día cinco* enseñando psicología de la *influencia.*', 'Comenta *"repítelo"…*', '…y *sígueme,* que mañana te enseño a conseguir un *sí* con *una sola palabra.*'];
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
function chip(t, t0, texto, cy = 1420, { cx = W / 2, pin = true, tam = 58, hasta = 1e9, color = '#fff' } = {}) {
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
  ui.fillStyle = color; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(texto, pin ? px + 44 : -w / 2 + 45, 4);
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
const globo = (t, t0, texto, m, o = {}) => { let [x, y] = pantalla(cabezaDe(m)); const gw = texto.length * (o.tam || 52) * 0.66 + 110; x = clamp(x, gw / 2 + 20, W - gw / 2 - 20); chip(t, t0, texto, Math.max(y, 560), { cx: x, pin: false, tam: o.tam || 52, hasta: o.hasta, color: o.color }); };
function velo(a) { ui.fillStyle = `rgba(8,4,3,${a})`; ui.fillRect(0, 0, W, H); }
function sudor(t, t0, [x, y]) {             // gotas que resbalan desde la cabeza
  for (let i = 0; i < 5; i++) { const u = ((t - t0) * 1.9 + i * 0.23) % 1; if (t < t0) return; const gx = x + (i - 2) * 46 + (i % 2 ? 60 : -60), gy = y + u * 170 + (i % 3) * 30;
    ui.save(); ui.globalAlpha = Math.sin(Math.PI * u) * 0.95; ui.fillStyle = '#bfe6ff'; ui.shadowColor = 'rgba(150,210,255,0.9)'; ui.shadowBlur = 16; ui.beginPath(); ui.moveTo(gx, gy - 26); ui.quadraticCurveTo(gx + 20, gy + 6, gx, gy + 14); ui.quadraticCurveTo(gx - 20, gy + 6, gx, gy - 26); ui.fill(); ui.restore(); }
}
// ---------- personajes de la escena ----------
const matMalo = new THREE.MeshStandardMaterial({ color: 0x6b2a24, roughness: 0.8, emissive: 0x3a0a06, emissiveIntensity: 0.35 });
const matFrio = new THREE.MeshStandardMaterial({ color: 0x77808f, roughness: 0.95 });
const ROJO = '#ff7a66';
const POS = new THREE.Vector3(-0.62, 0, 0.3), PM = new THREE.Vector3(0.62, 0, 0.3);
const malo = MULT[0];
const haciaY = (m, P) => -Math.atan2(P.z - m.position.z, P.x - m.position.x);
// el abusón (MULT[0]) frente al dorado y 9 grises en arco detrás. miran: 0 = al dorado, 1 = al abusón
function grupo(t, { rien = 0, miran = 0, senala = 0, mat = matGris, atras = 0 } = {}) {
  MULT.forEach((m, i) => {
    m.visible = i < 10; if (!m.visible) return; m.rotation.set(0, 0, 0); m.brazos.forEach(b => b.rotation.set(0, 0, 0));
    if (i === 0) {
      m.scale.setScalar(1.2); m.position.set(PM.x + atras, Math.abs(Math.sin(t * 9)) * 0.06 * rien, PM.z); m.rotation.y = Math.PI; m.rotation.z = 0.06 * senala;
      m.brazos[1].rotation.set(0, 0, senala * (1.45 + Math.sin(t * 7) * 0.08)); pintar(m, matMalo); return;
    }
    const j = i - 1, fila2 = j >= 5, n = fila2 ? j - 5 : j, tot = fila2 ? 4 : 5, R = fila2 ? 2.45 : 1.75, an = Math.PI * (1.14 + 0.72 * (n + (fila2 ? 0.5 : 0)) / (tot - (fila2 ? 0 : 1)));
    m.scale.setScalar(0.96 + (i % 3) * 0.05); m.position.set(Math.cos(an) * R, Math.abs(Math.sin(t * 10 + i * 1.7)) * 0.07 * rien, 0.2 + Math.sin(an) * R * 0.85);
    const a0 = haciaY(m, POS), a1 = haciaY(m, PM); m.rotation.y = lerp(a0, a1, suave(clamp(miran * 1.6 - (i % 4) * 0.15)));
    m.rotation.z = Math.sin(t * 10 + i * 1.7) * 0.05 * rien; pintar(m, mat);
  });
}
function mirada(a) {                 // línea punteada de cabeza a cabeza
  if (a <= 0) return; const [x1, y1] = pantalla(new THREE.Vector3(POS.x + 0.2, 1.55, POS.z)), [x2, y2] = pantalla(new THREE.Vector3(malo.position.x - 0.24, 1.72, PM.z));
  ui.save(); ui.globalAlpha = a; ui.strokeStyle = ORO; ui.lineWidth = 9; ui.lineCap = 'round'; ui.setLineDash([4, 26]); ui.shadowColor = 'rgba(255,200,90,0.95)'; ui.shadowBlur = 24;
  ui.beginPath(); ui.moveTo(x1, y1); ui.lineTo(lerp(x1, x2, clamp(a)), lerp(y1, y2, clamp(a))); ui.stroke(); ui.restore();
}
function base() {        // estado por defecto antes de cada escena
  estacion.techo.visible = true; oro.visible = true; haz.visible = true; haz.material.opacity = 0.1; haz.position.set(POS.x, 2.75, POS.z); haz.rotation.set(0, 0, 0);
  foco.color.set(0xffcf7a); foco.intensity = 60; foco.position.set(POS.x - 0.4, 5.2, POS.z + 1.6); foco.target.position.set(POS.x, 1.0, POS.z); foco.angle = 0.36; scene.fog.density = 0.03; bloom.strength = 0.45;
  relleno.intensity = 0.6; relleno.color.set(0xffc998); ambiente.intensity = 0.6; ambiente.color.set(0x6a5646); contra.intensity = 0.5; VIN = 0.62;
  oro.position.copy(POS); oro.rotation.set(0, 0, 0); oro.scale.setScalar(1.08); oro.brazos.forEach(b => b.rotation.set(0, 0, 0));
  halo.visible = false; halo.material.opacity = 0.6; halo.scale.setScalar(1); halo.rotation.set(0, 0, 0);
  matGris.transparent = false; matGris.opacity = 1;
}
const frio = k => { relleno.color.set(0xffc998).lerp(new THREE.Color(0x9db4ff), k); ambiente.color.set(0x6a5646).lerp(new THREE.Color(0x46506a), k); contra.intensity = 0.5 + k * 0.9; };
const haloOro = (op = 0.2, s = 1.3) => { halo.visible = true; halo.position.set(oro.position.x, 1.3, oro.position.z - 0.7); halo.scale.setScalar(s); halo.material.opacity = op; };
const DOS = (k, o = {}) => camara([lerp(-0.5, 0.4, k) + (o.x || 0), 1.7 + (o.y || 0), lerp(6.6, 6.0, k) + (o.z || 0)], [0, 1.1 + (o.my || 0), 0.2], o.fov || 40);
const ESCENAS = [
  { desde: 0, nombre: '1 · Te humillan delante de todos', dibuja(t, a) {
      const corte = L(1).ini - 0.06;
      if (t < corte) {                                  // 1A: el abusón señala, el grupo se ríe, el dorado se encoge
        const k = prog(t, 0, corte), enc = suave(prog(t, 0.3, 1.1)); grupo(t, { rien: 1, senala: suave(prog(t, 0.1, 0.4)) });
        oro.rotation.z = 0.16 * enc; oro.scale.setScalar(1.08 - 0.07 * enc); foco.intensity = 35;
        camara([lerp(0.9, 0.3, k), lerp(2.5, 2.2, k), lerp(8.2, 7.2, k)], [0, 1.0, -0.2], 44);
        [2, 4, 7, 9].forEach((i, n) => globo(t, 0.35 + n * 0.22, 'JA JA', MULT[i], { tam: 44 }));
        chip(t, 1.05, 'DELANTE DE TODOS', 1480, { pin: false, tam: 62 });
      } else {                                          // 1B: primer plano del dorado
        const k = prog(t, corte, a.fin); grupo(t, { rien: 0.4, senala: 1 }); haloOro(0.22, 1.5); foco.intensity = 80;
        camara([POS.x + lerp(0.5, 0.2, k), 1.5, lerp(3.6, 3.2, k)], [POS.x + 0.1, 1.15, POS.z], 36);
        chip(t, L(1).ini + 0.05, 'HAZ ESTO ▸', 1480, { pin: false, tam: 92 });
      }
    } },
  { desde: 2, nombre: '2 · Tres cosas que NO', dibuja(t, a) {
      const c1 = L(3).ini - 0.06, c2 = L(4).ini - 0.06; grupo(t, { rien: 0.6, senala: 1 });
      if (t < c1) {                                     // reírte con ellos
        const k = prog(t, a.ini, c1); oro.position.y = Math.abs(Math.sin(t * 11)) * 0.06; oro.rotation.z = Math.sin(t * 11) * 0.06;
        DOS(k, { x: -1.6, z: -1.2 }); chip(t, a.ini + 0.1, '✕  REÍRTE', 1480, { pin: false, tam: 84, color: ROJO });
      } else if (t < c2) {                              // defenderte
        const k = prog(t, c1, c2); oro.brazos.forEach(b => b.rotation.set(0, 0, 1.9 + Math.sin(t * 16) * 0.25)); oro.rotation.z = 0.12;
        camara([lerp(-3.4, -3.0, k), 1.7, lerp(3.4, 3.0, k)], [0.1, 1.2, 0.3], 40); chip(t, c1 + 0.1, '✕  DEFENDERTE', 1480, { pin: false, tam: 84, color: ROJO });
      } else {                                          // contestar
        const k = prog(t, c2, a.fin); oro.rotation.z = -0.2; oro.position.x = POS.x + 0.22; oro.brazos[0].rotation.set(0, 0, 1.5);
        camara([lerp(3.0, 2.6, k), 1.9, lerp(4.2, 3.8, k)], [0, 1.2, 0.3], 40); chip(t, c2 + 0.1, '✕  CONTESTAR', 1480, { pin: false, tam: 84, color: ROJO });
      }
    } },
  { desde: 5, nombre: '3 · Dos segundos de silencio', dibuja(t, a) {
      const c1 = L(6).ini - 0.06, c2 = L(7).ini - 0.06;
      if (t < c1) {                                     // 3A: todo se congela; cuenta de dos segundos
        const k = prog(t, a.ini, c1); grupo(t, { senala: 1 - suave(prog(t, a.ini + 0.3, a.ini + 0.8)) }); relleno.intensity = lerp(0.6, 0.25, k); ambiente.intensity = lerp(0.6, 0.4, k); VIN = lerp(0.62, 0.88, k); foco.intensity = 95; haz.material.opacity = 0.2;
        camara([lerp(-0.4, 0, k), lerp(4.6, 4.0, k), lerp(7.0, 6.4, k)], [0, 0.9, 0], 42);
        const n = t < a.ini + 1.05 ? '1' : '2'; panel(t, a.ini + 0.25, { etiqueta: 'SEGUNDOS DE SILENCIO', valor: n, tam: 250, cy: 1480 });
        if (n === '2') panel(t, a.ini + 1.05, { etiqueta: 'SEGUNDOS DE SILENCIO', valor: '2', tam: 250, cy: 1480 });
      } else if (t < c2) {                              // 3B: perfil, mirada fija
        const k = prog(t, c1, c2); grupo(t); relleno.intensity = 0.3; ambiente.intensity = 0.45; VIN = 0.85; haloOro(0.15);
        camara([lerp(-0.15, 0.1, k), 1.62, lerp(4.5, 4.1, k)], [0, 1.75, 0.3], 34);
        mirada(prog(t, c1 + 0.15, c1 + 0.6)); chip(t, c1 + 0.35, 'A LOS OJOS', 1480, { pin: false, tam: 76 });
      } else {                                          // 3C: el silencio le pesa al abusón
        const k = prog(t, c2, a.fin), ced = suave(prog(t, c2 + 0.5, a.fin)); grupo(t, { miran: k * 0.5 }); malo.scale.setScalar(1.2 - 0.08 * ced); malo.rotation.z = -0.1 * ced; relleno.intensity = 0.3; ambiente.intensity = 0.45; VIN = 0.85;
        camara([PM.x + lerp(-0.6, -0.3, k), 1.65, lerp(3.5, 3.1, k)], [PM.x - 0.05, 1.62, PM.z], 36);
        sudor(t, c2 + 0.45, pantalla(new THREE.Vector3(PM.x, 1.8, PM.z))); chip(t, c2 + 0.5, 'EL SILENCIO PESA', 1480, { pin: false, tam: 62 });
      }
    } },
  { desde: 8, nombre: '4 · ¿Puedes repetirlo?', dibuja(t, a) {
      const corte = L(9).ini - 0.06;
      if (t < corte) {                                  // 4A: el dorado, tranquilo
        const k = prog(t, a.ini, corte); grupo(t, { miran: 0.3 }); haloOro(0.22, 1.5); foco.intensity = 85;
        camara([POS.x + lerp(-1.6, -1.2, k), 1.55, lerp(3.4, 3.0, k)], [POS.x + 0.15, 1.2, POS.z], 36);
        chip(t, a.ini + 0.55, 'TRANQUILO', 1480, { pin: false, tam: 76 });
      } else {                                          // 4B: la frase
        const k = prog(t, corte, a.fin); grupo(t, { miran: 0.3 }); oro.brazos[0].rotation.set(0, 0, 0.9); haloOro(0.2);
        DOS(k, { y: 0.1 });
        panel(t, corte + 0.08, { etiqueta: 'DILE ESTO', valor: '¿Puedes repetirlo?', tam: 86, ancho: 980, cy: 1440 });
      }
    } },
  { desde: 10, nombre: '5 · Repetido en frío suena ridículo', dibuja(t, a) {
      const corte = L(11).ini - 0.06;
      if (t < corte) {                                  // 5A: la primera vez, todos ríen
        const k = prog(t, a.ini, corte); grupo(t, { rien: 1, senala: 1 });
        camara([lerp(2.6, 2.1, k), 2.3, lerp(6.6, 6.0, k)], [0.1, 1.0, -0.2], 44);
        globo(t, a.ini + 0.2, 'JA JA JA', malo, { tam: 56 }); [3, 5, 8].forEach((i, n) => globo(t, a.ini + 0.5 + n * 0.2, 'JA', MULT[i], { tam: 44 }));
        panel(t, L(10).ini + 1.35, { etiqueta: 'TIENE GRACIA', valor: '1 vez', tam: 170, ancho: 760, cy: 1480 });
      } else {                                          // 5B: en frío, nadie se ríe
        const k = prog(t, corte, a.fin), f = suave(prog(t, corte, corte + 0.5)); grupo(t, { miran: 1, mat: matFrio }); frio(f); relleno.intensity = 0.45; malo.rotation.z = -0.08; malo.scale.setScalar(1.14);
        camara([lerp(-2.4, -1.9, k), 2.3, lerp(6.6, 6.0, k)], [0.1, 1.0, -0.2], 44);
        globo(t, corte + 0.5, '…', malo, { tam: 64, color: '#9aa3b5' });
        chip(t, L(12).ini + 0.1, 'RIDÍCULO', 1480, { pin: false, tam: 92 });
      }
    } },
  { desde: 13, nombre: '6 · Sígueme (CTA a la mitad)', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); grupo(t, { miran: 0 }); oro.rotation.y = -Math.PI / 2 + 0.25; oro.brazos[1].rotation.set(0, 0, 2.7 + Math.sin(t * 13) * 0.28); haloOro(0.24, 1.6); foco.intensity = 85;
      camara([POS.x + lerp(0.5, 0.2, k), 1.45, lerp(3.9, 3.5, k)], [POS.x + 0.1, 1.1, POS.z], 38);
      chip(t, a.ini + 0.12, 'SÍGUEME ▸', 1480, { pin: false, tam: 96 });
    } },
  { desde: 14, nombre: '7 · Busca una reacción', dibuja(t, a) {
      const c1 = L(15).ini - 0.06, c2 = L(16).ini - 0.06;
      if (t < c1) {                                     // 7A: el abusón, de cerca
        const k = prog(t, a.ini, c1); grupo(t, { senala: 1, rien: 0.3 }); relleno.intensity = 0.35; VIN = 0.8;
        camara([PM.x + lerp(-1.5, -1.1, k), 1.5, lerp(3.2, 2.8, k)], [PM.x, 1.35, PM.z], 38);
        chip(t, L(14).ini + 0.75, 'BUSCA UNA REACCIÓN', 1480, { pin: false, tam: 58 });
      } else if (t < c2) {                              // 7B: te enojas → gana
        const k = prog(t, c1, c2); grupo(t, { senala: 1, rien: 1 }); oro.rotation.z = -0.16; oro.position.x = POS.x + 0.15; oro.brazos.forEach(b => b.rotation.set(0, 0, 0.8 + Math.sin(t * 22) * 0.2));
        DOS(k, { x: -1.4, z: -1.6 }); panel(t, c1 + 0.1, { etiqueta: 'SI TE ENOJAS', valor: 'GANA', tam: 190, ancho: 760, cy: 1480 });
      } else {                                          // 7C: te ríes → gana
        const k = prog(t, c2, a.fin); grupo(t, { senala: 1, rien: 1 }); oro.position.y = Math.abs(Math.sin(t * 11)) * 0.06; oro.rotation.z = Math.sin(t * 11) * 0.06;
        DOS(k, { x: 1.6, z: -1.6 }); panel(t, c2 + 0.1, { etiqueta: 'SI TE RÍES', valor: 'GANA', tam: 190, ancho: 760, cy: 1480 });
      }
    } },
  { desde: 17, nombre: '8 · Lo obligas a elegir', dibuja(t, a) {
      const corte = L(19).ini - 0.06;
      if (t < corte) {                                  // 8A: la pregunta; todo el grupo gira hacia él
        const k = prog(t, a.ini, corte); grupo(t, { miran: prog(t, L(17).ini + 0.6, L(18).ini + 0.6) }); oro.brazos[0].rotation.set(0, 0, 0.9); haloOro(0.2);
        camara([lerp(-0.6, 0.2, k), lerp(3.6, 3.2, k), lerp(7.2, 6.6, k)], [0, 0.9, -0.1], 44);
        globo(t, L(17).ini + 0.45, '¿Puedes repetirlo?', oro, { tam: 44, color: ORO });
        chip(t, L(18).ini + 0.25, 'TIENE QUE ELEGIR', 1480, { pin: false, tam: 62 });
      } else {                                          // 8B: dos salidas
        const k = prog(t, corte, a.fin); grupo(t, { miran: 1 }); relleno.intensity = 0.3; VIN = 0.85; foco.color.set(0xffffff); foco.position.set(PM.x + 0.4, 5.2, PM.z + 1.6); foco.target.position.set(PM.x, 1, PM.z); foco.intensity = 70; haz.position.set(PM.x, 2.75, PM.z);
        malo.rotation.y = Math.PI + Math.sin((t - corte) * 9) * 0.35;
        camara([PM.x + lerp(-0.3, 0, k), 1.6, lerp(3.8, 3.4, k)], [PM.x, 1.62, PM.z], 36);
        sudor(t, corte + 0.2, pantalla(new THREE.Vector3(PM.x, 1.8, PM.z)));
        chip(t, L(19).ini + 0.35, 'AGRESOR', 1420, { cx: 290, pin: false, tam: 60, color: ROJO }); chip(t, L(20).ini + 0.2, 'RETROCEDER', 1560, { cx: 760, pin: false, tam: 60 });
      }
    } },
  { desde: 21, nombre: '9 · «Era broma»', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), at = suave(prog(t, a.ini + 0.2, a.fin)) * 0.75; grupo(t, { miran: 1, atras: at }); malo.brazos.forEach(b => b.rotation.set(0, 0, 2.3 * suave(prog(t, a.ini + 0.2, a.ini + 0.6)))); malo.scale.setScalar(lerp(1.2, 1.05, at / 0.75)); haloOro(0.22, 1.5);
      camara([lerp(0.2, 0.7, k), 1.7, lerp(7.2, 6.8, k)], [0.4, 1.1, 0.2], 40);
      globo(t, L(21).ini + 0.75, 'era broma…', malo, { tam: 54 });
    } },
  { desde: 22, nombre: '10 · Ahora lo miran a él', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), g = suave(prog(t, L(23).ini - 0.15, L(23).ini + 0.35)); grupo(t, { miran: g, atras: 0.75 }); malo.scale.setScalar(1.05); malo.rotation.z = -0.08;
      estacion.techo.visible = false; scene.fog.density = 0.012; relleno.intensity = 0.35; ambiente.intensity = 0.5; VIN = 0.8; bloom.strength = 0.3;
      const fx = lerp(POS.x, PM.x + 0.75, g); foco.color.set(0xffcf7a).lerp(new THREE.Color(0xffffff), g); foco.position.set(fx, 6.5, 1.2); foco.target.position.set(fx, 0.8, PM.z); foco.intensity = 130; foco.angle = 0.2; haz.position.set(fx, 2.75, PM.z); haz.material.opacity = 0.18;
      camara([lerp(-0.3, 0.3, k), lerp(8.6, 7.6, k), lerp(5.4, 4.8, k)], [0.1, 0.6, -0.3], 44);
      chip(t, L(23).ini + 0.2, 'LO MIRAN A ÉL', 1480, { pin: false, tam: 76 });
    } },
  { desde: 24, nombre: '11 · Día 5', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); grupo(t, { miran: 0, atras: 1.4 }); malo.scale.setScalar(1.0); malo.rotation.y = 0; oro.rotation.y = -Math.PI / 2; oro.brazos.forEach(b => b.rotation.set(0, 0, 2.6 + Math.sin(t * 6) * 0.1)); haloOro(0.26, 1.7); foco.intensity = 95; haz.material.opacity = 0.2;
      camara([POS.x + lerp(-0.6, 0.2, k), lerp(1.2, 1.4, k), lerp(4.6, 4.0, k)], [POS.x, 1.25, POS.z], 40);
      panel(t, a.ini + 0.18, { etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', valor: 'DÍA 5', tam: 210, cy: 1480 });
    } },
  { desde: 25, nombre: '12 · Comenta REPÍTELO', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); grupo(t, { miran: 0, atras: 1.4 }); malo.scale.setScalar(1.0); oro.rotation.y = -Math.PI / 2 + 0.2; oro.brazos[1].rotation.set(0, 0, 2.7 + Math.sin(t * 12) * 0.25); haloOro(0.2, 1.5);
      camara([lerp(2.2, 3.0, k), lerp(2.6, 3.0, k), lerp(6.8, 7.4, k)], [0, 0.5, -0.2], 46);
      panel(t, L(25).ini - 0.05, { etiqueta: 'COMENTA', valor: 'REPÍTELO', tam: 160, ancho: 900, cy: 1310 });
      chip(t, L(26).ini + 0.15, 'SÍGUEME ▸', 1560, { pin: false, tam: 72 });
      chip(t, L(26).ini + 1.5, 'MAÑANA: UN SÍ CON 1 PALABRA', 1700, { pin: false, tam: 42 });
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
