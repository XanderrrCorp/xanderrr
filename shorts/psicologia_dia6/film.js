// Psicología en 1 minuto · Día 6 · La palabra «porque» (el estudio de la fotocopiadora).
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
const SUBS = ['Si quieres que te digan *que sí…*', '…agrega *esta palabra.*', '*Una sola.*', 'Y funciona aunque la razón sea *absurda.*',
  'Año *mil novecientos setenta y ocho.*', 'Una *fila* para sacar *fotocopias.*', 'Alguien pide *colarse:*', '*"¿Puedo pasar primero?"*', '*Seis de cada diez* lo dejan.',
  'Luego *cambia* la frase:', '"¿Puedo pasar? *Porque* tengo prisa."', '*Noventa y cuatro por ciento* dice que sí.', '*Sígueme,* que ahora viene *lo raro.*',
  'Tercera prueba, con una razón *tonta:*', '"*Porque* tengo que sacar copias."', '¡*Todos* estaban ahí para sacar copias!', 'Y *aun así…*', '…*noventa y tres por ciento* dijo que sí.',
  'Tu cerebro *no escucha* la razón.', 'Escucha la palabra *"porque".*', '*Ojo:* solo funciona con favores *pequeños.*', 'Así que no pidas *a secas.*', 'Pide… y agrega *un porque.*',
  '*Día seis* enseñando psicología de la *influencia.*', 'Comenta *"porque"…*', '…y *sígueme,* que mañana te enseño cómo pedir *un aumento.*'];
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
// ---------- fotocopiadora y fila ----------
const ROJO = '#ff7a66';
const copi = new THREE.Group(); scene.add(copi);
const matLuz = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, emissive: 0xb8ffd8, emissiveIntensity: 0.4 });
const luzCopi = new THREE.PointLight(0xb8ffd8, 0, 6, 2);
{
  const gris = new THREE.MeshStandardMaterial({ color: 0xcfc8bb, roughness: 0.55 }), osc = new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.5 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 1.1), gris); cuerpo.position.y = 0.475;
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 1.14), osc); tapa.position.y = 1.02;
  const ranura = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.9), matLuz); ranura.position.set(-0.48, 0.93, 0);
  const bandeja = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.8), gris); bandeja.position.set(-0.66, 0.62, 0); bandeja.rotation.z = -0.15;
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 })); hoja.position.set(-0.68, 0.66, 0); hoja.rotation.z = -0.15;
  luzCopi.position.set(-0.7, 1.1, 0); copi.add(cuerpo, tapa, ranura, bandeja, hoja, luzCopi); copi.position.set(3.05, 0, 0);
  copi.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}
const XF = i => 0.95 - i * 0.82;                       // puesto i de la fila (0 = el primero)
const PA = new THREE.Vector3(1.95, 0, 1.15), PB = new THREE.Vector3(2.0, 0, 0), POS = PA;
const primero = MULT[0];
// fila de 7 grises mirando a la copiadora. gira: el primero voltea hacia el dorado · no: niega con la cabeza · si: asiente
function cola(t, { gira = 0, no = 0, si = 0, n = 7, copias = 0 } = {}) {
  MULT.forEach((m, i) => {
    m.visible = i < n; if (!m.visible) return; m.scale.setScalar(0.96 + (i % 3) * 0.05); m.brazos.forEach(b => b.rotation.set(0, 0, 0)); pintar(m, matGris);
    m.position.set(XF(i), 0, Math.sin(i * 2.3) * 0.06); m.rotation.set(0, Math.sin(t * 0.9 + i * 2) * 0.12, Math.sin(t * 1.3 + i) * 0.02);
    if (copias) m.brazos[1].rotation.set(0, 0, 1.2 * clamp(copias * 7 - i));
    if (i === 0) { m.rotation.y = -0.9 * gira + Math.sin(t * 13) * 0.4 * no; m.position.y = Math.abs(Math.sin(t * 9)) * 0.07 * si; m.position.x = XF(0) - 0.25 * si; if (si) m.brazos[1].rotation.set(0, 0, 1.3); }
  });
}
function oroPide(k = 0) {         // 0 = pidiendo a un lado de la fila · 1 = ya frente a la copiadora
  const s = suave(clamp(k)); oro.position.lerpVectors(PA, PB, s); oro.rotation.y = lerp(Math.PI * 0.82, 0, s); if (s < 0.5) oro.brazos[0].rotation.set(0, 0, 0.8);
}
function flash(t, t0) { const u = t - t0; if (u < 0) return; const f = Math.max(0, Math.sin(u * 5)) ** 6; matLuz.emissiveIntensity = 0.4 + f * 3; luzCopi.intensity = f * 4; }
function base() {
  estacion.techo.visible = true; oro.visible = true; copi.visible = true; matLuz.emissiveIntensity = 0.4; luzCopi.intensity = 0; haz.visible = true; haz.material.opacity = 0.1; haz.position.set(PA.x, 2.75, PA.z); haz.rotation.set(0, 0, 0);
  foco.color.set(0xffcf7a); foco.intensity = 60; foco.position.set(PA.x + 0.5, 5.2, PA.z + 1.4); foco.target.position.set(PA.x, 1.0, PA.z * 0.5); foco.angle = 0.42; scene.fog.density = 0.03; bloom.strength = 0.45;
  relleno.intensity = 0.85; relleno.color.set(0xffc998); ambiente.intensity = 0.7; ambiente.color.set(0x6a5646); contra.intensity = 0.5; VIN = 0.62;
  oro.position.copy(PA); oro.rotation.set(0, 0, 0); oro.scale.setScalar(1.08); oro.brazos.forEach(b => b.rotation.set(0, 0, 0));
  halo.visible = false; halo.material.opacity = 0.6; halo.scale.setScalar(1); halo.rotation.set(0, 0, 0);
}
const haloOro = (op = 0.2, s = 1.3) => { halo.visible = true; halo.position.set(oro.position.x, 1.3, oro.position.z - 0.7); halo.scale.setScalar(s); halo.material.opacity = op; };
// tomas base
const DOS = (k, o = {}) => camara([1.5 + lerp(-0.3, 0.3, k) + (o.x || 0), 1.7 + (o.y || 0), lerp(6.4, 5.9, k) + (o.z || 0)], [1.5, 1.1, 0.4], o.fov || 40);          // el dorado y el primero de la fila
const FILA = (k, o = {}) => camara([lerp(5.6, 5.1, k) + (o.x || 0), 2.3 + (o.y || 0), lerp(5.0, 4.5, k) + (o.z || 0)], [1.25, 1.0, 0.2], o.fov || 46);                     // la fila en diagonal desde la copiadora
const ESCENAS = [
  { desde: 0, nombre: '1 · Que te digan que sí', dibuja(t, a) {
      const c1 = L(1).ini - 0.06, c2 = L(3).ini - 0.06;
      if (t < c1) {                                     // 1A: pide y le dicen que no
        const k = prog(t, 0, c1); cola(t, { gira: 1, no: t > 0.5 ? 1 : 0 }); oroPide(0); DOS(k);
        globo(t, 0.55, 'NO', primero, { tam: 64, color: ROJO }); chip(t, 0.95, '¿QUE TE DIGAN QUE SÍ?', 1480, { pin: false, tam: 54 });
      } else if (t < c2) {                              // 1B: una palabra
        const k = prog(t, c1, c2); cola(t, { gira: 1 }); oroPide(0); haloOro(0.22, 1.5); foco.intensity = 85;
        camara([PA.x + lerp(0.9, 0.6, k), 1.5, PA.z + lerp(3.2, 2.8, k)], [PA.x - 0.05, 1.15, PA.z], 36);
        panel(t, c1 + 0.1, { etiqueta: 'AGREGA', valor: '1 palabra', tam: 130, ancho: 800, cy: 1480 });
      } else {                                          // 1C: aunque la razón sea absurda
        const k = prog(t, c2, a.fin); cola(t, { gira: 1, si: 1 }); oroPide(prog(t, c2 + 0.4, c2 + 1.3)); flash(t, c2 + 1.3); FILA(k, { x: -0.8, z: -0.6 });
        globo(t, c2 + 0.15, 'SÍ', primero, { tam: 64, color: ORO }); chip(t, L(3).ini + 1.5, 'RAZÓN ABSURDA', 1480, { pin: false, tam: 66 });
      }
    } },
  { desde: 4, nombre: '2 · 1978: la fila de fotocopias', dibuja(t, a) {
      const corte = L(5).ini - 0.06; oro.visible = false; haz.visible = false; foco.intensity = 0;
      if (t < corte) {                                  // 2A: la copiadora
        const k = prog(t, a.ini, corte); cola(t); flash(t, a.ini);
        camara([lerp(1.6, 2.0, k), 1.9, lerp(4.4, 3.9, k)], [2.6, 0.9, 0], 40); chip(t, a.ini + 0.3, '1978', 1470, { pin: false, tam: 96 });
      } else {                                          // 2B: toda la fila
        const k = suave(prog(t, corte, a.fin)); cola(t, { copias: 0 }); flash(t, corte);
        camara([lerp(6.6, 5.4, k), lerp(3.2, 2.6, k), lerp(5.6, 4.8, k)], [0.4, 0.9, 0], 46); chip(t, corte + 0.3, 'FILA DE FOTOCOPIAS', 1480, { tam: 52 });
      }
    } },
  { desde: 6, nombre: '3 · «¿Puedo pasar primero?» → 60 %', dibuja(t, a) {
      const c1 = L(7).ini - 0.06, c2 = L(8).ini - 0.06;
      if (t < c1) {                                     // 3A: llega el dorado
        const k = suave(prog(t, a.ini, c1)); cola(t, { gira: k }); oro.position.set(lerp(3.4, PA.x, k), 0, lerp(3.6, PA.z, k)); oro.rotation.y = Math.PI * 0.82; caminar(oro, t * 9 * (1 - k)); oro.rotation.y = Math.PI * 0.82; oro.rotation.z = 0;
        haz.position.set(oro.position.x, 2.75, oro.position.z); foco.target.position.set(oro.position.x, 1, oro.position.z); FILA(k);
        chip(t, a.ini + 0.3, 'SE QUIERE COLAR', 1480, { pin: false, tam: 62 });
      } else if (t < c2) {                              // 3B: pide sin razón
        const k = prog(t, c1, c2); cola(t, { gira: 1 }); oroPide(0); DOS(k, { x: 0.5 });
        globo(t, c1 + 0.1, '¿Puedo pasar primero?', oro, { tam: 44 });
      } else {                                          // 3C: 60 %
        const k = prog(t, c2, a.fin); cola(t, { gira: 1 }); oroPide(0); DOS(k, { x: -1.6, z: -1.2, y: 0.3 });
        panel(t, c2 + 0.12, { etiqueta: 'SIN DAR RAZÓN', valor: '60%', tam: 250, cy: 1480 });
      }
    } },
  { desde: 9, nombre: '4 · «Porque tengo prisa» → 94 %', dibuja(t, a) {
      const c1 = L(10).ini - 0.06, c2 = L(11).ini - 0.06;
      if (t < c1) {                                     // 4A: primer plano del dorado
        const k = prog(t, a.ini, c1); cola(t, { gira: 1 }); oroPide(0); haloOro(0.22, 1.5); foco.intensity = 85;
        camara([PA.x + lerp(-1.0, -0.7, k), 1.5, PA.z + lerp(3.3, 2.9, k)], [PA.x, 1.15, PA.z], 36); chip(t, a.ini + 0.3, 'CAMBIA LA FRASE', 1480, { pin: false, tam: 62 });
      } else if (t < c2) {                              // 4B: la frase con «porque»
        const k = prog(t, c1, c2); cola(t, { gira: 1 }); oroPide(0); DOS(k, { x: 0.4, y: 0.1 });
        globo(t, c1 + 0.1, '¿Puedo pasar?', oro, { tam: 46, hasta: L(10).ini + 0.72 });
        panel(t, L(10).ini + 0.72, { etiqueta: '…TENGO PRISA', valor: 'PORQUE', tam: 170, ancho: 860, cy: 1460 });
      } else {                                          // 4C: lo dejan pasar · 94 %
        const k = prog(t, c2, a.fin); cola(t, { gira: 1 - k, si: 1 }); oroPide(prog(t, c2 + 0.1, c2 + 0.8)); flash(t, c2 + 0.9); FILA(k, { x: -0.6, z: -0.4 });
        panel(t, c2 + 0.5, { etiqueta: 'CON «PORQUE TENGO PRISA»', valor: '94%', tam: 250, cy: 1480 });
      }
    } },
  { desde: 12, nombre: '5 · Sígueme (CTA a la mitad)', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); cola(t); oro.position.copy(PB); oro.rotation.y = -Math.PI / 2 - 0.3; oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 13) * 0.28); haloOro(0.24, 1.6); foco.target.position.set(PB.x, 1, PB.z); foco.intensity = 85;
      camara([PB.x + lerp(-0.5, -0.2, k), 1.45, lerp(3.7, 3.3, k)], [PB.x - 0.1, 1.1, PB.z], 38);
      chip(t, a.ini + 0.12, 'SÍGUEME ▸', 1480, { pin: false, tam: 96 });
    } },
  { desde: 13, nombre: '6 · La razón tonta → 93 %', dibuja(t, a) {
      const c1 = L(14).ini - 0.06, c2 = L(15).ini - 0.06, c3 = L(16).ini - 0.06;
      if (t < c1) {                                     // 6A: tercera prueba
        const k = prog(t, a.ini, c1); cola(t, { gira: 1 }); oroPide(0); camara([lerp(-1.6, -1.2, k), 2.0, lerp(4.6, 4.2, k)], [1.6, 1.1, 0.5], 42);
        panel(t, a.ini + 0.15, { etiqueta: 'PRUEBA', valor: '3', tam: 230, cy: 1480, hasta: L(13).ini + 1.1 }); chip(t, L(13).ini + 1.1, 'RAZÓN TONTA', 1480, { pin: false, tam: 76 });
      } else if (t < c2) {                              // 6B: la frase
        const k = prog(t, c1, c2); cola(t, { gira: 1 }); oroPide(0); DOS(k, { x: 0.4, y: 0.1 });
        panel(t, c1 + 0.1, { etiqueta: '«PORQUE…', valor: 'tengo que sacar copias»', tam: 68, ancho: 980, cy: 1460 });
      } else if (t < c3) {                              // 6C: ¡todos estaban ahí para lo mismo!
        const k = prog(t, c2, c3); cola(t, { gira: 1, copias: prog(t, c2, c2 + 0.9) }); oroPide(0); FILA(k, { x: 1.0, y: 0.6, z: 0.6 });
        [1, 3, 5].forEach((i, n) => globo(t, c2 + 0.25 + n * 0.25, 'copias', MULT[i], { tam: 40 })); chip(t, c2 + 0.5, 'TODOS IBAN A LO MISMO', 1480, { pin: false, tam: 54 });
      } else {                                          // 6D: y aun así · 93 %
        const k = prog(t, c3, a.fin), p = L(17).ini; cola(t, { gira: 1, si: t > p ? 1 : 0 }); oroPide(prog(t, p + 0.1, p + 0.8)); flash(t, p + 0.9); DOS(k, { x: 1.4, z: -0.6, y: 0.2 });
        panel(t, p + 0.1, { etiqueta: 'CON LA RAZÓN TONTA', valor: '93%', tam: 250, cy: 1480 });
      }
    } },
  { desde: 18, nombre: '7 · El cerebro escucha «porque»', dibuja(t, a) {
      const corte = L(19).ini - 0.06; cola(t, { gira: 1 }); oroPide(0); relleno.intensity = 0.3; ambiente.intensity = 0.45; VIN = 0.85;
      foco.color.set(0xffffff); foco.position.set(XF(0) - 0.4, 5.2, 1.6); foco.target.position.set(XF(0), 1.2, 0); foco.intensity = 60; foco.angle = 0.25; haz.position.set(XF(0), 2.75, 0);
      const k = prog(t, a.ini, a.fin); camara([XF(0) + lerp(0.9, 0.6, k), 1.65, lerp(2.9, 2.5, k)], [XF(0), 1.4, 0], 36);
      if (t < corte) chip(t, a.ini + 0.3, '✕  LA RAZÓN', 1480, { pin: false, tam: 80, color: ROJO });
      else panel(t, corte + 0.3, { etiqueta: 'ESCUCHA LA PALABRA', valor: 'PORQUE', tam: 170, ancho: 860, cy: 1460 });
    } },
  { desde: 20, nombre: '8 · Solo favores pequeños', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); cola(t); oro.position.copy(PB); haz.position.set(PB.x, 2.75, 0); foco.target.position.set(PB.x, 1, 0); flash(t, a.ini);
      camara([lerp(1.2, 1.7, k), 2.2, lerp(4.6, 4.1, k)], [2.5, 0.9, 0], 42);
      chip(t, L(20).ini + 0.05, 'OJO', 1300, { pin: false, tam: 84, color: ROJO, hasta: L(20).ini + 0.75 });
      chip(t, L(20).ini + 0.75, '5 HOJAS  ✓', 1400, { pin: false, tam: 66, color: ORO }); chip(t, L(20).ini + 1.45, '20 HOJAS  ✕', 1560, { pin: false, tam: 66, color: ROJO });
    } },
  { desde: 21, nombre: '9 · Pide y agrega un porque', dibuja(t, a) {
      const corte = L(22).ini - 0.06;
      if (t < corte) {                                  // 9A: a secas → no
        const k = prog(t, a.ini, corte); cola(t, { gira: 1, no: t > a.ini + 0.7 ? 1 : 0 }); oroPide(0); DOS(k, { x: -1.2, z: -0.8 });
        globo(t, a.ini + 0.8, 'NO', primero, { tam: 64, color: ROJO }); chip(t, a.ini + 0.9, '✕  PEDIR A SECAS', 1480, { pin: false, tam: 70, color: ROJO });
      } else {                                          // 9B: con porque → sí
        const k = prog(t, corte, a.fin), p = L(22).ini + 0.75; cola(t, { gira: 1, si: t > p ? 1 : 0 }); oroPide(prog(t, p + 0.1, p + 0.7)); haloOro(0.2, 1.4); DOS(k, { x: 1.0, z: -0.4 });
        globo(t, p, 'SÍ', primero, { tam: 64, color: ORO }); chip(t, p - 0.15, 'PIDE + PORQUE', 1480, { pin: false, tam: 76 });
      }
    } },
  { desde: 23, nombre: '10 · Día 6', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); cola(t); oro.position.copy(PB); oro.rotation.y = -Math.PI / 2; oro.brazos.forEach(b => b.rotation.set(0, 0, 2.6 + Math.sin(t * 6) * 0.1)); haloOro(0.26, 1.7); foco.target.position.set(PB.x, 1, 0); foco.intensity = 95; haz.position.set(PB.x, 2.75, 0); haz.material.opacity = 0.2;
      camara([PB.x + lerp(-0.6, 0.1, k), lerp(1.2, 1.4, k), lerp(4.4, 3.9, k)], [PB.x, 1.25, 0], 40);
      panel(t, a.ini + 0.18, { etiqueta: 'PSICOLOGÍA DE LA INFLUENCIA', valor: 'DÍA 6', tam: 210, cy: 1480 });
    } },
  { desde: 24, nombre: '11 · Comenta PORQUE', dibuja(t, a) {
      const k = prog(t, a.ini, a.fin); cola(t); oro.position.copy(PB); oro.rotation.y = -Math.PI / 2 - 0.3; oro.brazos[0].rotation.set(0, 0, 2.7 + Math.sin(t * 12) * 0.25); haloOro(0.2, 1.5); foco.target.position.set(PB.x, 1, 0); haz.position.set(PB.x, 2.75, 0); flash(t, a.ini);
      camara([lerp(4.4, 5.0, k), lerp(2.8, 3.2, k), lerp(5.6, 6.2, k)], [1.2, 0.4, 0], 46);
      panel(t, L(24).ini - 0.05, { etiqueta: 'COMENTA', valor: 'PORQUE', tam: 180, ancho: 900, cy: 1310 });
      chip(t, L(25).ini + 0.15, 'SÍGUEME ▸', 1560, { pin: false, tam: 72 });
      chip(t, L(25).ini + 1.3, 'MAÑANA: CÓMO PEDIR UN AUMENTO', 1700, { pin: false, tam: 40 });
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
