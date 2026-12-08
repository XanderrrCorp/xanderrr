// Psicología en 1 minuto · Día 4 · El experimento de Asch (la presión del grupo).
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

// ---------- sala del experimento ----------
const estacion = new THREE.Group(); scene.add(estacion);
const ZF = i => -5.4 + i * 0.95;          // puesto i de la fila (0-6 grises, 7 el dorado)
{
  const tp = texturaBaldosas([62, 44, 30], '#1a120c', 6, 10); tp.repeat.set(35, 8);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.6 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 1); piso.receiveShadow = true;
  const tw = texturaBaldosas([56, 46, 40], '#241c18', 2, 5); tw.repeat.set(24, 2);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(70, 6), new THREE.MeshStandardMaterial({ map: tw, roughness: 0.8 })); pared.position.set(0, 3, -6.6); pared.receiveShadow = true;
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.9 })); techo.rotation.x = Math.PI / 2; techo.position.set(0, 5.4, 1);
  estacion.techo = new THREE.Group(); estacion.techo.add(techo);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 8.4), new THREE.MeshStandardMaterial({ color: 0x4a2f1c, roughness: 0.4 })); mesa.position.set(0.72, 0.8, -2.05); mesa.castShadow = mesa.receiveShadow = true;
  const faldon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 8.4), new THREE.MeshStandardMaterial({ color: 0x2c1c12, roughness: 0.6 })); faldon.position.set(1.16, 0.4, -2.05); faldon.castShadow = true;
  estacion.mesa = new THREE.Group(); estacion.mesa.add(mesa, faldon);
  const matLamp = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc98a, emissiveIntensity: 0.9 });
  for (const z of [-4.6, -1.7, 1.2]) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.18, 20), matLamp); lamp.position.set(0.7, 3.3, z);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x111111 })); cable.position.set(0.7, 4.4, z);
    const pl = new THREE.PointLight(0xffb36b, 4.5, 9, 2); pl.position.set(0.7, 3.0, z); estacion.mesa.add(lamp, cable, pl);
  }
  // caballete con la tarjeta de las líneas
  const cc = document.createElement('canvas'); cc.width = 512; cc.height = 384; const g = cc.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#1a1210'; g.lineWidth = 14; g.lineCap = 'round';
  [[90, 210], [250, 150], [330, 210], [410, 270]].forEach(([x, l]) => { g.beginPath(); g.moveTo(x, 320); g.lineTo(x, 320 - l); g.stroke(); }); g.lineWidth = 4; g.beginPath(); g.moveTo(170, 30); g.lineTo(170, 354); g.stroke();
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
  const tarj = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshStandardMaterial({ map: ct, emissiveMap: ct, emissive: 0xffffff, emissiveIntensity: 0.55 })); tarj.rotation.y = -Math.PI / 2; tarj.position.set(3.3, 1.75, -2.0);
  const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x2c1c12 })); pata.position.set(3.34, 0.6, -2.0); estacion.mesa.add(tarj, pata);
  estacion.add(piso, pared, estacion.techo, estacion.mesa);
}

const ambiente = new THREE.AmbientLight(0x6a5646, 0.9); scene.add(ambiente);
const relleno = new THREE.DirectionalLight(0xffc998, 1.1); relleno.position.set(-7, 12, 9); relleno.castShadow = true;
relleno.shadow.mapSize.set(2048, 2048); Object.assign(relleno.shadow.camera, { left: -24, right: 24, top: 12, bottom: -12, near: 1, far: 40 });
relleno.shadow.bias = -0.0005; relleno.shadow.radius = 5; scene.add(relleno);
const contra = new THREE.DirectionalLight(0x6f8cff, 0.5); contra.position.set(10, 5, 10); scene.add(contra);

// protagonista dorado y su luz
const POS_ORO = new THREE.Vector3(0, 0, -2.3);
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



// ---------- utilería ----------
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
function fila(t, { senalan = 0, mat = matGris, aliado = -1 } = {}) {      // los 7 grises sentados a la mesa, mirando la tarjeta (+x)
  MULT.forEach((m, i) => {
    m.visible = i < 7; if (!m.visible) return; m.position.set(0, 0, ZF(i)); m.rotation.set(0, 0, Math.sin(t * 1.3 + i) * 0.02);
    const s = clamp(senalan - i); m.brazos[0].rotation.set(0, 0, s * (1.5 + Math.sin(t * 6 + i) * 0.05)); m.brazos[1].rotation.set(0, 0, 0); pintar(m, i === aliado ? matElige : mat);
  });
}
const cabezaDe = (m, dy = 0.42) => new THREE.Vector3(m.position.x, m.position.y + 1.6 * m.scale.y + dy, m.position.z);


// ---------- capa 2D: subtítulos, paneles, chips ----------
const ui = document.getElementById('ui').getContext('2d');
const SUBS = ['Te muestro *tres líneas.*', 'Una es obviamente *la más larga.*', 'Y *aun así…*', '…vas a elegir *la equivocada.*', '*Día cuatro* enseñando psicología de la *influencia.*',
  'Año *mil novecientos cincuenta y uno.*', 'Un psicólogo sienta a *ocho personas* en una mesa.', 'La pregunta es *ridícula* de fácil.', '¿Cuál línea es *igual* a esta?', 'Pero hay una *trampa.*',
  '*Siete* son *actores.*', 'Y todos responden *mal…*', '…*a propósito.*', 'Solo queda *uno.*', 'Ve la respuesta *correcta.*', '*Duda.*', '*Suda.*', '*Sígueme,* que ahora viene *lo fuerte.*',
  '*Tres de cada cuatro…*', '…repitieron la respuesta *falsa* al menos una vez.', 'Solo para *no quedar mal.*', 'Pero *mira esto.*', 'Bastaba *un solo aliado…*', '…uno que dijera *la verdad…*',
  '…y *casi nadie* volvía a ceder.', 'No te manipula *uno.*', 'Te manipula *el grupo.*', 'Así que la próxima vez que *todos* digan lo mismo…', '…sé tú el que *rompe la fila.*',
  'Comenta *"línea"…*', '…y *sígueme* para el *día cinco.*'];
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
const globo = (t, t0, texto, m, o = {}) => { const [x, y] = pantalla(cabezaDe(m)); chip(t, t0, texto, Math.max(y, 560), { cx: x, pin: false, tam: o.tam || 52, hasta: o.hasta, color: o.color }); };
function velo(a) { ui.fillStyle = `rgba(8,4,3,${a})`; ui.fillRect(0, 0, W, H); }
// tarjeta con líneas: items = [{x, largo, etq, oro, ref}]
function tarjeta(t, t0, cy, items, alto = 620) {
  if (t < t0) return; const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k)), w = 880;
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(0,0,0,0.7)'; ui.shadowBlur = 50; ui.shadowOffsetY = 18; rect(-w / 2, -alto / 2, w, alto, 44); ui.fillStyle = 'rgba(14,9,6,0.94)'; ui.fill();
  ui.shadowColor = 'rgba(255,200,90,0.55)'; ui.shadowBlur = 34; ui.shadowOffsetY = 0; ui.lineWidth = 6; ui.strokeStyle = ORO; ui.stroke(); ui.shadowBlur = 0;
  const baseY = alto / 2 - 130;
  items.forEach(it => {
    const x = it.x * w / 2, on = it.oro ? clamp(it.oro) : 0;
    if (it.ref) { ui.strokeStyle = 'rgba(255,215,122,0.35)'; ui.lineWidth = 3; ui.setLineDash([10, 10]); ui.beginPath(); ui.moveTo(x + 105, -alto / 2 + 50); ui.lineTo(x + 105, alto / 2 - 50); ui.stroke(); ui.setLineDash([]); }
    ui.lineCap = 'round'; ui.lineWidth = 22 + on * 6; ui.strokeStyle = on > 0 ? ORO : '#ffffff'; ui.shadowColor = 'rgba(255,200,90,0.95)'; ui.shadowBlur = on * 40;
    ui.beginPath(); ui.moveTo(x, baseY); ui.lineTo(x, baseY - it.largo); ui.stroke(); ui.shadowBlur = 0;
    ui.font = '800 60px Poppins'; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillStyle = on > 0 ? ORO : '#d9c9a8'; ui.fillText(it.etq, x, baseY + 72);
  });
  ui.restore();
}
function sudor(t, t0, [x, y]) {             // gotas que resbalan desde la cabeza
  for (let i = 0; i < 5; i++) { const u = ((t - t0) * 1.9 + i * 0.23) % 1; if (t < t0) return; const gx = x + (i - 2) * 46 + (i % 2 ? 60 : -60), gy = y + u * 170 + (i % 3) * 30;
    ui.save(); ui.globalAlpha = Math.sin(Math.PI * u) * 0.95; ui.fillStyle = '#bfe6ff'; ui.shadowColor = 'rgba(150,210,255,0.9)'; ui.shadowBlur = 16; ui.beginPath(); ui.moveTo(gx, gy - 26); ui.quadraticCurveTo(gx + 20, gy + 6, gx, gy + 14); ui.quadraticCurveTo(gx - 20, gy + 6, gx, gy - 26); ui.fill(); ui.restore(); }
}
const POS = new THREE.Vector3(0, 0, ZF(7));
function base() {        // estado por defecto antes de cada escena
  estacion.techo.visible = true; estacion.mesa.visible = true; oro.visible = true; haz.visible = true; haz.material.opacity = 0.1; haz.position.set(0, 2.75, POS.z); haz.rotation.set(0, 0, 0);
  foco.intensity = 60; foco.position.set(1.6, 5.2, POS.z + 1.2); foco.target.position.set(0, 1.0, POS.z); foco.angle = 0.42; scene.fog.density = 0.03; bloom.strength = 0.45;
  relleno.intensity = 0.6; ambiente.intensity = 0.6; contra.intensity = 0.5; VIN = 0.62;
  oro.position.copy(POS); oro.rotation.set(0, 0, 0); oro.scale.setScalar(1.08); oro.brazos.forEach(b => b.rotation.set(0, 0, 0));
  halo.visible = false; halo.material.opacity = 0.6; halo.scale.setScalar(1); halo.rotation.set(0, -Math.PI / 2, 0);
  MULT.forEach((m, i) => { if (i < 24 && m.cuerpo.material !== matGris) pintar(m, matGris); }); matGris.transparent = false; matGris.opacity = 1;
}
const CAM_FILA = (k, o = {}) => camara([lerp(3.5, 3.1, k) + (o.x || 0), 1.75 + (o.y || 0), lerp(4.0, 3.5, k) + (o.z || 0)], [0.1, 1.2, o.mz ?? -1.6], o.fov || 44);
const ESCENAS = [
  { desde: 0, nombre: '1 · Tres líneas', dibuja(t, a) {
      const corte = L(2).ini - 0.06;
      if (t < corte) {                                  // 1A: la tarjeta; una es obviamente la más larga
        const k = prog(t, 0, corte); fila(t); CAM_FILA(k); velo(0.55); subtitulo(t);
        tarjeta(t, 0.1, 1040, [{ x: -0.5, largo: 230, etq: 'A' }, { x: 0, largo: 300, etq: 'B' }, { x: 0.5, largo: 400, etq: 'C', oro: (t - L(1).ini - 0.9) / 0.2 }]);
        chip(t, L(1).ini + 1.0, 'LA MÁS LARGA', 1480, { pin: false, tam: 62 });
      } else {                                          // 1B: todos señalan lo mismo; el dorado duda
        const k = prog(t, corte, a.fin); fila(t, { senalan: 7 }); oro.rotation.y = Math.sin(t * 4) * 0.25;
        camara([lerp(3.4, 3.0, k), 1.5, lerp(3.9, 3.5, k)], [0, 1.2, 0.7], 40);
        chip(t, L(3).ini + 0.75, 'LA EQUIVOCADA', 1480, { pin: false, tam: 70 });
      }
    } },
  { desde: 4, nombre: '2 · Día 4', dibuja(t, a) {       // cenital de la mesa
      const k = prog(t, a.ini, a.fin); fila(t); estacion.techo.visible = false; haz.visible = false; scene.fog.density = 0.008; relleno.intensity = 1.8; ambiente.intensity = 1.1; bloom.strength = 0.12;
      cam.position.set(0.6, lerp(15, 12.5, suave(k)), -2.0); cam.up.set(lerp(1, 0.93, k), 0, lerp(0, 0.2, k)); cam.lookAt(0.6, 0, -2.0); cam.fov = 44; cam.updateProjectionMatrix();
      panel(t, a.ini + 0.18, { etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', valor: 'DÍA 4', tam: 210, cy: 1480 });
    } },
  { desde: 5, nombre: '3 · 1951: ocho en una mesa', dibuja(t, a) {
      const k = suave(prog(t, a.ini, a.fin)); fila(t);
      camara([lerp(7.5, 4.6, k), lerp(2.7, 2.1, k), lerp(7.5, 5.0, k)], [0.2, 1.0, -1.9], 46);
      chip(t, a.ini + 0.25, '1951', 1470, { pin: false, tam: 84, hasta: L(6).ini + 0.9 });
      panel(t, L(6).ini + 0.9, { etiqueta: 'PERSONAS EN LA MESA', valor: '8', tam: 250, cy: 1480 });
    } },
  { desde: 7, nombre: '4 · La pregunta fácil', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin), p = L(8).ini + 0.75; fila(t); CAM_FILA(k, { x: -0.4, z: -0.6 }); velo(0.6); subtitulo(t);
      tarjeta(t, a.ini + 0.1, 1040, [{ x: -0.68, largo: 300, etq: '?', ref: true, oro: t > p ? 0.6 + 0.4 * Math.sin((t - p) * 14) : 0 }, { x: -0.12, largo: 220, etq: 'A' }, { x: 0.28, largo: 300, etq: 'B' }, { x: 0.68, largo: 390, etq: 'C' }]);
      chip(t, L(8).ini + 0.15, '¿CUÁL ES IGUAL?', 1480, { pin: false, tam: 62 });
    } },
  { desde: 9, nombre: '5 · Siete son actores', dibuja(t, a) {
      const c1 = L(10).ini - 0.06, c2 = L(11).ini - 0.06;
      if (t < c1) {                                     // 5A: la luz baja sobre la mesa
        const k = prog(t, a.ini, c1); fila(t); relleno.intensity = lerp(0.8, 0.25, k); ambiente.intensity = lerp(0.75, 0.4, k); VIN = lerp(0.62, 0.88, k);
        camara([lerp(5.5, 4.2, k * k), 2.6, lerp(-7.2, -6.4, k)], [0, 1.0, -1.5], 46);
      } else if (t < c2) {                              // 5B: los siete, más oscuros
        const k = prog(t, c1, c2); fila(t, { mat: matActor }); relleno.intensity = 0.4; ambiente.intensity = 0.5;
        camara([lerp(2.6, 2.9, k), 1.6, lerp(-7.6, -7.2, k)], [0, 1.2, -1.5], 40);
        panel(t, L(10).ini + 0.1, { etiqueta: 'SON ACTORES', valor: '7', tam: 260, cy: 1480 });
      } else {                                          // 5C: uno tras otro señalan la respuesta falsa
        const k = prog(t, c2, a.fin), n = (t - c2) / 0.2; fila(t, { mat: matActor, senalan: n }); relleno.intensity = 0.5; ambiente.intensity = 0.55;
        CAM_FILA(k, { y: 0.15 });
        MULT.slice(0, 7).forEach((m, i) => { if (i >= 2) globo(t, c2 + (i + 1) * 0.2, 'A', m); });
        chip(t, L(12).ini + 0.1, 'RESPUESTA FALSA', 1480, { pin: false, tam: 62 });
      }
    } },
  { desde: 13, nombre: '6 · Solo queda uno', dibuja(t, a) {
      const corte = L(15).ini - 0.06; fila(t, { mat: matActor, senalan: 7 }); relleno.intensity = 0.3; ambiente.intensity = 0.45; halo.visible = true; halo.position.set(-1.2, 1.4, POS.z); halo.material.opacity = 0.18;
      if (t < corte) {                                  // 6A: el foco cae sobre el dorado; él sí ve la correcta
        const k = prog(t, a.ini, corte); camara([lerp(3.4, 3.0, k), 1.5, lerp(2.6, 2.3, k)], [0, 1.15, POS.z - 0.1], 36);
        globo(t, L(14).ini + 0.35, 'B', oro, { color: ORO, tam: 70 });
      } else {                                          // 6B: primer plano; duda y suda
        const k = prog(t, corte, a.fin); oro.rotation.y = Math.sin((t - corte) * 11) * 0.45 * (t < L(16).ini ? 1 : 0.3); VIN = 0.85;
        camara([lerp(2.9, 2.6, k), 1.6, POS.z + lerp(0.8, 0.6, k)], [0, 1.3, POS.z], 34);
        sudor(t, L(16).ini - 0.05, pantalla(new THREE.Vector3(0, 1.75, POS.z)));
      }
    } },
  { desde: 17, nombre: '7 · Sígueme (CTA a la mitad)', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); fila(t, { mat: matActor }); oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 13) * 0.28); halo.visible = true; halo.position.set(-1.2, 1.4, POS.z); halo.scale.setScalar(1.5); halo.material.opacity = 0.22;
      camara([lerp(3.6, 3.3, k), 1.45, POS.z + 0.15], [0, 1.05, POS.z], 38);
      chip(t, a.ini + 0.12, 'SÍGUEME ▸', 1480, { pin: false, tam: 96 });
    } },
  { desde: 18, nombre: '8 · Tres de cada cuatro', dibuja(t, a) {
      const corte = L(20).ini - 0.06;
      if (t < corte) {                                  // 8A: cuatro muñecos; tres se encienden
        const k = prog(t, a.ini, corte), XR = -25; estacion.mesa.visible = false; oro.visible = false; haz.visible = false; foco.position.set(XR, 6, 2); foco.target.position.set(XR, 1, -3); foco.intensity = 90; foco.angle = 0.4;
        MULT.forEach((m, i) => { m.visible = i < 4; if (!m.visible) return; const on = i < 3 && t > L(19).ini + 0.15 + i * 0.3; m.position.set(XR + (i - 1.5) * 0.78, on ? 0.05 : 0, -3); m.rotation.set(0, -Math.PI / 2, 0);
          m.brazos[0].rotation.set(0, 0, on ? 2.7 : 0); m.brazos[1].rotation.set(0, 0, 0); pintar(m, on ? matElige : matGris); });
        camara([XR + lerp(-0.3, 0.3, k), 1.5, lerp(5.6, 5.0, k)], [XR, 1.05, -3], 40);
        panel(t, L(18).ini + 0.15, { etiqueta: 'CEDIERON AL MENOS UNA VEZ', valor: '3 de 4', tam: 190, ancho: 860, cy: 1480 });
      } else {                                          // 8B: el dorado termina señalando lo mismo que todos
        const k = prog(t, corte, a.fin); fila(t, { mat: matActor, senalan: 7 }); oro.brazos[0].rotation.set(0, 0, 1.5 * suave(prog(t, corte + 0.1, corte + 0.45)));
        camara([lerp(2.7, 2.4, k), 1.55, POS.z + lerp(2.2, 1.9, k)], [0, 1.2, POS.z - 0.6], 40);
        globo(t, corte + 0.45, 'A', oro, { tam: 70 });
      }
    } },
  { desde: 21, nombre: '9 · Un solo aliado', dibuja(t, a) {
      const corte = L(24).ini - 0.06, al = L(22).ini + 0.55;
      fila(t, { mat: matActor, senalan: 7, aliado: t >= al ? 6 : -1 }); if (t >= al) MULT[6].brazos[0].rotation.set(0, 0, 2.6);
      if (t < corte) {                                  // 9A: uno de la fila se enciende y dice la verdad
        const k = prog(t, a.ini, corte); oro.brazos[0].rotation.set(0, 0, 1.5 * (1 - suave(prog(t, al + 0.3, al + 0.7))));
        camara([lerp(3.3, 2.9, k), 1.6, lerp(2.9, 2.5, k)], [0, 1.25, -0.2], 40);
        chip(t, al, '1 ALIADO', 1480, { pin: false, tam: 70 }); globo(t, L(23).ini + 0.4, 'B', MULT[6], { color: ORO, tam: 62 });
      } else {                                          // 9B: el dorado se endereza y responde lo que ve
        const k = prog(t, corte, a.fin), s = rebote(prog(t, corte + 0.1, corte + 0.45)); oro.brazos[0].rotation.set(0, 0, 2.6 * s); oro.position.y = 0.06 * s; halo.visible = true; halo.position.set(-1.2, 1.4, POS.z); halo.material.opacity = 0.25 * s;
        camara([lerp(2.2, 2.5, k), 1.3, POS.z + lerp(1.3, 1.5, k)], [0, 1.3, POS.z - 0.45], 40);
        globo(t, corte - 1, 'B', MULT[6], { color: ORO, tam: 56 }); globo(t, corte + 0.3, 'B', oro, { color: ORO, tam: 72 });
        chip(t, L(24).ini + 0.55, 'CASI NADIE CEDÍA', 1480, { pin: false, tam: 62 });
      }
    } },
  { desde: 25, nombre: '10 · Te manipula el grupo', dibuja(t, a) {      // un círculo de grises se cierra sobre el dorado
      const k = prog(t, a.ini, a.fin), XR = 25, R = lerp(3.6, 1.55, suave(prog(t, L(26).ini - 0.2, a.fin)));
      estacion.mesa.visible = false; oro.position.set(XR, 0, -1); oro.rotation.y = -Math.PI / 2 + Math.sin(t * 5) * 0.5; haz.position.set(XR, 2.75, -1);
      foco.position.set(XR, 6, 0.5); foco.target.position.set(XR, 1, -1); foco.intensity = 110; foco.angle = 0.3; relleno.intensity = 0.3; ambiente.intensity = 0.45; VIN = 0.85;
      MULT.forEach((m, i) => { m.visible = i < 12; if (!m.visible) return; const an = i / 12 * 6.283 + t * 0.15; m.position.set(XR + Math.cos(an) * R, 0, -1 + Math.sin(an) * R); m.rotation.set(0, Math.PI - an, 0);
        m.brazos[0].rotation.set(0, 0, 1.45); m.brazos[1].rotation.set(0, 0, 0); pintar(m, matActor); });
      camara([XR + lerp(-0.8, 0.8, k), lerp(6.8, 5.8, k), lerp(6.2, 5.4, k)], [XR, 0.9, -1], 42);
      chip(t, L(26).ini + 0.35, 'EL GRUPO', 1480, { pin: false, tam: 84 });
    } },
  { desde: 27, nombre: '11 · Rompe la fila', dibuja(t, a) {             // todos caminan en fila; el dorado se sale
      const k = prog(t, a.ini, a.fin), XR = -25, sale = suave(prog(t, L(28).ini + 0.1, L(28).ini + 0.75));
      estacion.mesa.visible = false; foco.position.set(XR + 1.6, 6, 1.5); foco.target.position.set(XR + 1.6, 1, 0); foco.intensity = 120 * sale + 30; foco.angle = 0.34; haz.position.set(XR + 1.6, 2.75, 0); haz.material.opacity = 0.14 * sale;
      MULT.forEach((m, i) => { m.visible = i < 11; if (!m.visible) return; const j = i >= 5 ? i + 1 : i; m.position.set(XR, 0, -7 + j * 1.15 + ((t - a.ini) * 1.0) % 1.15); m.rotation.set(0, 0, 0); caminar(m, t * 7 + j); m.rotation.y = -Math.PI / 2; pintar(m, matGris); });
      const zo = -7 + 5 * 1.15 + ((t - a.ini) * 1.0) % 1.15; caminar(oro, t * 7 * (1 - sale)); oro.position.set(XR + sale * 1.6, oro.position.y, lerp(zo, 0, sale)); oro.rotation.set(0, -Math.PI / 2 + sale * 0.5, 0);
      if (sale > 0.9) oro.brazos[0].rotation.set(0, 0, 2.6);
      camara([XR + lerp(2.6, 3.2, k), lerp(2.7, 2.4, k), lerp(6.4, 5.6, k)], [XR + 0.5, 1.0, -0.8], 44);
      chip(t, L(28).ini + 0.75, 'ROMPE LA FILA', 1480, { pin: false, tam: 70 });
    } },
  { desde: 29, nombre: '12 · Comenta LÍNEA', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); fila(t, { aliado: 6 }); oro.rotation.y = -0.9; oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 12) * 0.25); halo.visible = true; halo.position.set(-1.2, 1.4, POS.z); halo.material.opacity = 0.2;
      camara([lerp(5.6, 6.3, k), lerp(2.6, 3.0, k), lerp(5.4, 6.0, k)], [0.2, 0.4, -1.2], 46);
      panel(t, L(29).ini - 0.05, { etiqueta: 'COMENTA', valor: 'LÍNEA', tam: 210, ancho: 860, cy: 1330 });
      chip(t, L(30).ini + 0.15, 'SÍGUEME · DÍA 5 ▸', 1590, { pin: false, tam: 56 });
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
