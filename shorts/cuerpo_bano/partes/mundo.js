await document.fonts.load('800 64px Poppins');
const FONDO_TARDE = lienzo(4, 512, pintaCielo);
const FONDO_CASA = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a55'); gr.addColorStop(1, '#8a5a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const mira = (p, x, z) => (p.rotation.y = Math.atan2(x - p.position.x, z - p.position.z));
// ---------- puerta (reutilizable) ----------
const texNum = lienzo(128, 96, (g, w, h) => { g.fillStyle = '#f7ecd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a1a'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12', w / 2, h / 2 + 4); });
function puerta() {
  const g = new THREE.Group(); const marco = caja(1.55, 2.65, 0.16, '#6b3f22'); marco.position.y = 1.32;
  const hoja = caja(1.25, 2.42, 0.12, '#a8673a'); hoja.position.set(0, 1.23, 0.06);
  [[0, 1.75], [0, 0.75]].forEach(([x, y]) => { const pan = caja(0.9, 0.7, 0.04, '#94592f'); pan.position.set(x, y, 0.13); g.add(pan); });
  const pomo = esfera(0.075, '#ffd35a', { metalness: 0.7, roughness: 0.25 }); pomo.position.set(0.45, 1.2, 0.17);
  const cer = caja(0.12, 0.22, 0.04, '#e0b040', { metalness: 0.7, roughness: 0.3 }); cer.position.set(0.45, 1.05, 0.14);
  const num = plano(0.36, 0.27, new THREE.MeshStandardMaterial({ map: texNum, roughness: 0.6 })); num.position.set(0, 2.18, 0.13);
  g.add(marco, hoja, pomo, cer, num); scene.add(g); return g;
}
// ---------- calle (x = 0) ----------
const CALLE = new THREE.Group(); scene.add(CALLE);
{ const p = plano(60, 30, '#d7c2a8'); p.rotation.x = -PI / 2; p.position.z = 6; const v = plano(60, 0.06, '#b59c80'); v.rotation.x = -PI / 2; v.position.set(0, 0.005, 1.6);
  const fach = caja(30, 7, 0.4, '#e8a07a'); fach.position.set(0, 3.5, -0.25);
  const zocalo = caja(30, 0.5, 0.45, '#b86a4e'); zocalo.position.set(0, 0.25, -0.22);
  CALLE.add(p, v, fach, zocalo);
  [-3.4, 3.4, -9, 9].forEach(x => { const vent = caja(1.3, 1.3, 0.1, '#ffe3a0', { emissive: '#ffcf70', emissiveIntensity: 0.55 }); vent.position.set(x, 3.4, 0); const mar = caja(1.5, 1.5, 0.06, '#fff4e2'); mar.position.set(x, 3.4, -0.03); CALLE.add(mar, vent); });
  [-1.35, 1.35].forEach(x => { const m = cilindro(0.26, 0.2, 0.45, '#c8613f'); m.position.set(x, 0.22, 0.5); const b = esfera(0.36, '#4fae5a'); b.position.set(x, 0.72, 0.5); CALLE.add(m, b); });
  const farol = cilindro(0.05, 0.05, 3.2, '#2f3442'); farol.position.set(-5.5, 1.6, 1.2); const luz = esfera(0.2, '#fff2c0', { emissive: '#ffe08a', emissiveIntensity: 1.2 }); luz.position.set(-5.5, 3.3, 1.2); CALLE.add(farol, luz); }
const PUERTA_C = puerta(); PUERTA_C.position.set(0, 0, -0.05);
// ---------- casa por dentro (x = 150): puerta a la izquierda, baño a la derecha ----------
const HX = 150, CASA = new THREE.Group(); scene.add(CASA);
{ const tex = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9bfae'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 6);
  const p = plano(30, 18, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); p.rotation.x = -PI / 2; p.position.set(HX, 0, 4);
  const pared = caja(30, 7, 0.3, '#86b7c9'); pared.position.set(HX, 3.5, -0.2); const pared2 = caja(0.3, 7, 12, '#7aa9bb'); pared2.position.set(HX + 4.2, 3.5, 4);
  const cuadro = caja(1.2, 0.9, 0.05, '#fff7e8'); cuadro.position.set(HX + 0.2, 2.6, 0); const cuadroIn = caja(1.0, 0.7, 0.06, '#f2a65a'); cuadroIn.position.set(HX + 0.2, 2.6, 0.01);
  CASA.add(p, pared, pared2, cuadro, cuadroIn); }
const PUERTA_D = puerta(); PUERTA_D.position.set(HX - 2.4, 0, -0.05);
const INODORO = new THREE.Group(); scene.add(INODORO); INODORO.position.set(HX + 2.6, 0, 0.45);
{ const b = cilindro(0.26, 0.2, 0.42, '#ffffff', { roughness: 0.2 }); b.position.y = 0.21; const taza = cilindro(0.36, 0.28, 0.22, '#ffffff', { roughness: 0.2 }); taza.position.set(0, 0.5, 0.12); taza.scale.z = 1.25;
  const asiento = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 10, 28), mat('#f2f2f2', { roughness: 0.25 })); asiento.rotation.x = -PI / 2; asiento.position.set(0, 0.62, 0.14); asiento.scale.y = 1.25;
  const agua = cilindro(0.24, 0.24, 0.02, '#8fd3ff', { roughness: 0.05, emissive: '#5fc3ff', emissiveIntensity: 0.3 }); agua.position.set(0, 0.58, 0.14); agua.scale.z = 1.2;
  const tanque = caja(0.62, 0.62, 0.26, '#ffffff', { roughness: 0.2 }); tanque.position.set(0, 0.95, -0.2); const tapa = caja(0.68, 0.06, 0.3, '#f2f2f2'); tapa.position.set(0, 1.29, -0.2);
  const boton = cilindro(0.05, 0.05, 0.03, '#c0c6d0', { metalness: 0.6 }); boton.position.set(0, 1.33, -0.2); INODORO.add(b, taza, asiento, agua, tanque, tapa, boton); }
const MESA = new THREE.Group(); scene.add(MESA); MESA.position.set(HX - 0.4, 0, 0.45);
{ const tab = caja(1.3, 0.08, 0.6, '#a8673a'); tab.position.y = 1.0; MESA.add(tab); [[-0.55, -0.22], [0.55, -0.22], [-0.55, 0.22], [0.55, 0.22]].forEach(([x, z]) => { const pa = caja(0.07, 1.0, 0.07, '#7d4a2a'); pa.position.set(x, 0.5, z); MESA.add(pa); });
  const plant = cilindro(0.12, 0.1, 0.2, '#e06a4a'); plant.position.set(0.4, 1.14, 0); const hoj = esfera(0.17, '#4fae5a'); hoj.position.set(0.4, 1.36, 0); MESA.add(plant, hoj); }
// ---------- protagonista y su llave ----------
const PJ = persona({ camisa: '#ff5b4f' }); scene.add(PJ);
const LLAVE = new THREE.Group(); { const oro = { metalness: 0.75, roughness: 0.25 }; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 10, 24), mat('#ffcc3a', oro)); const vara = caja(0.035, 0.2, 0.025, '#ffcc3a', oro); vara.position.y = -0.17;
  [[0.03, -0.21], [0.03, -0.26]].forEach(([x, y]) => { const d = caja(0.05, 0.025, 0.025, '#ffcc3a', oro); d.position.set(x, y, 0); LLAVE.add(d); }); LLAVE.add(aro, vara); }
PJ.brazos[1].add(LLAVE); LLAVE.position.set(0, -0.68, 0.04); LLAVE.scale.setScalar(1.6);
const LLAVE_M = LLAVE.clone(); scene.add(LLAVE_M);
// ---------- salas del cuerpo ----------
const CX = 0 + 50, VX = 100;                // cerebro · vejiga
sala(CX, ['#2a0b33', '#7a2457', '#d8698f', 3], ['#c2557a', '#8f2f57', 4]); sala(VX, ['#33260a', '#8a6a20', '#e7c35d', 5], ['#d6a855', '#a8782f', 6]);
const CEREBRO = new THREE.Group(); scene.add(CEREBRO); CEREBRO.position.set(CX - 1.2, 0, 0);
[-1, 1].forEach(s => { const h = racimo(34, 0.95, 1.0, 1.4, 0.3, 0.42, '#f6a0bd', 20 + s); h.position.set(s * 0.58, 2.35, 0); CEREBRO.add(h); });
{ const tallo = cilindro(0.38, 0.5, 1.5, '#e47f9f'); tallo.position.y = 0.75; CEREBRO.add(tallo); }
const caraCer = carita(CEREBRO, 0, 2.15, 1.62, 3.0);
// palanca de freno: 0 = freno puesto (palanca atrás), 1 = suelto
const FRENO = new THREE.Group(); scene.add(FRENO); FRENO.position.set(CX + 1.6, 0, 1.2);
{ const base = caja(0.9, 0.3, 0.6, '#4c5263'); base.position.y = 0.15; const placa = caja(0.6, 0.05, 0.45, '#ffd02e'); placa.position.y = 0.32; FRENO.add(base, placa); }
const BRAZO_F = new THREE.Group(); BRAZO_F.position.y = 0.32; FRENO.add(BRAZO_F);
{ const v = cilindro(0.05, 0.05, 1.3, '#c0c6d0', { metalness: 0.6, roughness: 0.3 }); v.position.y = 0.65; const bola = esfera(0.16, '#e8343b', { roughness: 0.3 }); bola.position.y = 1.32; BRAZO_F.add(v, bola); }
const texFreno = lienzo(256, 96, (g, w, h) => { g.fillStyle = '#d9332f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRENO', w / 2, h / 2 + 4); });
{ const cartel = plano(0.8, 0.3, new THREE.MeshStandardMaterial({ map: texFreno })); cartel.position.set(0, 0.15, 0.31); FRENO.add(cartel); }
function freno(k) { BRAZO_F.rotation.x = lerp(-0.55, 0.75, k); }
// vejiga con cara y su válvula
const VEJIGA = new THREE.Group(); scene.add(VEJIGA); VEJIGA.position.set(VX, 0, 0);
const vejMat = new THREE.MeshStandardMaterial({ color: '#f6c34a', roughness: 0.35, emissive: '#ff2020', emissiveIntensity: 0 });
const VEJ = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), vejMat); VEJ.castShadow = true; VEJ.position.y = 2.0; VEJIGA.add(VEJ);
{ const t = cilindro(0.18, 0.18, 0.9, '#e7a83a'); t.position.y = 0.6; const valv = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 12, 28), mat('#d9332f')); valv.rotation.x = PI / 2; valv.position.y = 0.55; VEJIGA.add(t, valv); }
const caraVej = carita(VEJIGA, 0, 2.05, 1.12, 2.6);
function vejiga(lleno, apriete, t) { const p = apriete * (0.5 + 0.5 * Math.sin(t * 18)); const s = lerp(0.85, 1.2, lleno); VEJ.scale.set(s * (1 - 0.08 * p), s * (1.05 + 0.1 * p), s * (1 - 0.08 * p)); caraVej.cab.position.y = 2.0 + (s - 1) * 0.9; caraVej.cab.position.z = 0.25 + s * 0.88; vejMat.emissiveIntensity = apriete * 0.35 * (0.6 + 0.4 * Math.sin(t * 14)); }
// ---------- perro de Pavlov (x = 200) ----------
const PVX = 200; { const p = plano(40, 40, '#1e2a66'); p.rotation.x = -PI / 2; p.position.x = PVX; scene.add(p); const aro = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.25, 64), new THREE.MeshBasicMaterial({ color: '#59d2ff' })); aro.rotation.x = -PI / 2; aro.position.set(PVX, 0.01, 0); scene.add(aro); }
const PERRO = new THREE.Group(); scene.add(PERRO); PERRO.position.set(PVX - 0.4, 0, 0.3);
const COLA = new THREE.Group(), CAB_P = new THREE.Group();
{ const pel = '#d9a066', cuerpo = esfera(0.5, pel); cuerpo.scale.set(1.5, 0.85, 0.85); cuerpo.position.y = 0.8; PERRO.add(cuerpo);
  [[-0.5, 0.25], [-0.5, -0.25], [0.5, 0.25], [0.5, -0.25]].forEach(([x, z]) => { const pa = cilindro(0.1, 0.09, 0.55, pel); pa.position.set(x, 0.3, z); PERRO.add(pa); });
  CAB_P.position.set(0.78, 1.25, 0); PERRO.add(CAB_P); const cab = esfera(0.36, pel); CAB_P.add(cab); const hoc = esfera(0.2, '#f0c690'); hoc.scale.set(1.3, 0.85, 0.9); hoc.position.set(0.3, -0.1, 0); CAB_P.add(hoc);
  const nar = esfera(0.07, '#2a1a12'); nar.position.set(0.55, -0.04, 0); CAB_P.add(nar);
  [-1, 1].forEach(s => { const o = esfera(0.045, '#1d1b24', { roughness: 0.2 }); o.position.set(0.24, 0.1, s * 0.17); CAB_P.add(o); const or = esfera(0.17, '#94582c'); or.scale.set(0.5, 1.2, 0.5); or.position.set(-0.05, 0.05, s * 0.33); or.rotation.x = s * 0.3; CAB_P.add(or); });
  COLA.position.set(-0.72, 1.0, 0); const c = cilindro(0.05, 0.03, 0.45, pel); c.position.y = 0.2; COLA.add(c); PERRO.add(COLA); }
const BOCA_P = esfera(0.09, '#8a2a2a'); BOCA_P.scale.set(1.2, 0.5, 1); BOCA_P.position.set(0.38, -0.2, 0); CAB_P.add(BOCA_P);
const CAMPANA = new THREE.Group(); scene.add(CAMPANA); CAMPANA.position.set(PVX + 1.6, 0, -0.3);
{ const poste = cilindro(0.04, 0.04, 2.6, '#6b4a2a'); poste.position.y = 1.3; const brazoC = caja(0.8, 0.06, 0.06, '#6b4a2a'); brazoC.position.set(-0.35, 2.6, 0); CAMPANA.add(poste, brazoC); }
const BADAJO = new THREE.Group(); BADAJO.position.set(-0.7, 2.57, 0); CAMPANA.add(BADAJO);
{ const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 0.42, 28, 1, true), mat('#ffcc3a', { metalness: 0.7, roughness: 0.25, side: THREE.DoubleSide })); cuerpo.position.y = -0.25; const top = esfera(0.1, '#ffcc3a', { metalness: 0.7, roughness: 0.25 }); top.position.y = -0.05; const bol = esfera(0.06, '#a07a20'); bol.position.y = -0.48; BADAJO.add(cuerpo, top, bol); }
const PLATO = new THREE.Group(); scene.add(PLATO); PLATO.position.set(PVX + 0.75, 0, 0.6);
{ const pl = cilindro(0.38, 0.3, 0.14, '#3f8cff'); pl.position.y = 0.07; PLATO.add(pl); const r = azar(4); for (let i = 0; i < 9; i++) { const c = esfera(0.07, '#a0522d'); c.position.set((r() - 0.5) * 0.45, 0.17, (r() - 0.5) * 0.45); PLATO.add(c); } }
// ---------- escáner (x = 250) ----------
const EX = 250; { const p = plano(40, 40, '#dfe6ee'); p.rotation.x = -PI / 2; p.position.x = EX; scene.add(p); const pared = caja(30, 7, 0.3, '#b9cde0'); pared.position.set(EX, 3.5, -3); scene.add(pared); }
const ESCANER = new THREE.Group(); scene.add(ESCANER); ESCANER.position.set(EX, 0, 0);
{ const aro = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.45, 24, 60), mat('#f4f6fa', { roughness: 0.3 })); aro.position.set(0, 1.5, -0.6); aro.castShadow = true;
  const luz = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 60), mat('#59d2ff', { emissive: '#59d2ff', emissiveIntensity: 1.2 })); luz.position.set(0, 1.5, -0.15);
  const camilla = caja(0.9, 0.18, 3.2, '#e9edf3'); camilla.position.set(0, 0.95, 1.2); const pie = caja(0.6, 0.86, 1.2, '#c9d1de'); pie.position.set(0, 0.43, 2.0);
  ESCANER.add(aro, luz, camilla, pie); }
const PACIENTE = persona({ camisa: '#9fdcff', pelo: '#2a1a10' }); scene.add(PACIENTE);
