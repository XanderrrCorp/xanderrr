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
  m.brazos[0].rotation.z = s * 0.55; m.brazos[1].rotation.z = -s * 0.55;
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
function chip(t, t0, texto, cy = 1420) {
  if (t < t0) return;
  const k = prog(t, t0, t0 + 0.3), esc = lerp(0.6, 1, rebote(k));
  ui.save(); ui.translate(W / 2, cy); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3);
  ui.font = '700 58px Poppins'; ui.letterSpacing = '3px'; const w = ui.measureText(texto).width + 190, h = 124;
  ui.shadowColor = 'rgba(0,0,0,0.7)'; ui.shadowBlur = 40; ui.shadowOffsetY = 14;
  rect(-w / 2, -h / 2, w, h, h / 2); ui.fillStyle = 'rgba(14,9,6,0.93)'; ui.fill();
  ui.shadowColor = 'rgba(255,200,90,0.5)'; ui.shadowBlur = 26; ui.shadowOffsetY = 0; ui.lineWidth = 5; ui.strokeStyle = ORO; ui.stroke(); ui.shadowBlur = 0;
  // pin de ubicación
  const px = -w / 2 + 70; ui.fillStyle = ORO; ui.beginPath(); ui.arc(px, -8, 22, Math.PI, 0); ui.lineTo(px, 34); ui.closePath(); ui.fill();
  ui.fillStyle = '#0e0906'; ui.beginPath(); ui.arc(px, -8, 9, 0, 7); ui.fill();
  ui.fillStyle = '#fff'; ui.textAlign = 'left'; ui.textBaseline = 'middle'; ui.fillText(texto, px + 44, 4);
  ui.restore();
}
function vineta(fuerza = 0.62) {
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
];
ESCENAS.forEach((e, i) => { e.ini = e.desde === 0 ? 0 : L(e.desde).ini - 0.07; });
ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : (L(7) ? L(7).ini - 0.07 : T.dur); });
window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));

window.cuadro = t => {
  const e = ESCENAS.findLast(x => t >= x.ini) || ESCENAS[0];
  base(); e.dibuja(t, e);                     // 1ª pasada: coloca lo 3D (lo 2D que pinte se borra)
  composer.render();
  ui.clearRect(0, 0, W, H); vineta(); subtitulo(t); e.dibuja(t, e);      // 2ª pasada: viñeta → subtítulo → paneles
  const f = prog(t, e.ini, e.ini + 0.1); if (e.ini > 0 && f < 1) { ui.fillStyle = `rgba(255,225,170,${(1 - f) * 0.22})`; ui.fillRect(0, 0, W, H); }
};
await document.fonts.load('700 66px Poppins'); await document.fonts.load('800 66px Poppins');
window.listo = true;
