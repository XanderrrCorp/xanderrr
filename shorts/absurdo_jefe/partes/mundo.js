await document.fonts.load('800 64px Poppins');
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const texto = (w, h, f) => new THREE.MeshStandardMaterial({ map: lienzo(w, h, f), roughness: 0.6 });
const FONDO_OF = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f4b37a'); gr.addColorStop(1, '#f7d7a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- oficina (x = 0) ----------
const OF = new THREE.Group(); scene.add(OF);
{ const tex = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#8f9fb8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7d8ca5'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 6); const p = plano(30, 16, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); p.rotation.x = -PI / 2; p.position.z = 5;
  const pared = caja(30, 7, 0.3, '#dfe9f3'); pared.position.set(0, 3.5, -1.6); const z = caja(30, 0.3, 0.32, '#b9c7d8'); z.position.set(0, 0.15, -1.6);
  const vent = caja(2.6, 1.8, 0.1, '#ffb877', { emissive: '#ff9a50', emissiveIntensity: 0.5 }); vent.position.set(-2.2, 3.1, -1.44);
  const marco = caja(2.8, 2.0, 0.06, '#ffffff'); marco.position.set(-2.2, 3.1, -1.47);
  const edif = lienzo(256, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(1, '#ffd08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = azar(4); for (let i = 0; i < 9; i++) { const x = i * 30, hh = 50 + r() * 100; g.fillStyle = '#5a4a7a'; g.fillRect(x, h - hh, 26, hh); g.fillStyle = '#ffe08a'; for (let y = h - hh + 8; y < h - 6; y += 14) g.fillRect(x + 6, y, 5, 6); } });
  const city = plano(2.5, 1.7, new THREE.MeshBasicMaterial({ map: edif })); city.position.set(-2.2, 3.1, -1.38);
  OF.add(p, pared, z, marco, vent, city); }
// escritorio, monitor, impresora y silla del jefe
const ESC = new THREE.Group(); scene.add(ESC); ESC.position.set(0.9, 0, -0.6);
{ const tab = caja(2.2, 0.1, 1.0, '#c98a52'); tab.position.y = 1.05; ESC.add(tab); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([x, z]) => { const pa = caja(0.08, 1.05, 0.08, '#8a5a32'); pa.position.set(x, 0.52, z); ESC.add(pa); });
  const mon = caja(0.9, 0.6, 0.06, '#22252e'); mon.position.set(0.1, 1.6, -0.2); const pan = plano(0.8, 0.5, mat('#7fd0ff', { emissive: '#4fb0ff', emissiveIntensity: 0.7 })); pan.position.set(0.1, 1.6, -0.165);
  const pie = caja(0.08, 0.3, 0.08, '#22252e'); pie.position.set(0.1, 1.22, -0.2); const imp = caja(0.6, 0.32, 0.45, '#e9ecf2'); imp.position.set(-0.7, 1.26, 0); const hoja = caja(0.36, 0.01, 0.3, '#ffffff'); hoja.position.set(-0.7, 1.43, 0.05);
  const taza = cilindro(0.08, 0.07, 0.16, '#ff5b4f'); taza.position.set(0.75, 1.18, 0.2); ESC.add(mon, pan, pie, imp, hoja, taza); }
const SILLA = new THREE.Group(); scene.add(SILLA); SILLA.position.set(-1.9, 0, -0.4);
{ const as = caja(0.8, 0.12, 0.8, '#2f3442'); as.position.y = 0.75; const resp = caja(0.8, 1.0, 0.12, '#2f3442'); resp.position.set(0, 1.3, -0.36); const pa = cilindro(0.05, 0.05, 0.7, '#9aa3b2'); pa.position.y = 0.36; const b = cilindro(0.35, 0.35, 0.05, '#9aa3b2'); b.position.y = 0.03;
  const placa = plano(0.6, 0.18, texto(256, 80, (g, w, h) => { g.fillStyle = '#ffd02e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2438'; g.font = '800 52px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JEFE', w / 2, h / 2 + 4); })); placa.position.set(0, 1.6, -0.29);
  SILLA.add(as, resp, pa, b, placa); }
// reloj de pared y calendario (viernes / lunes)
const RELOJ = new THREE.Group(); scene.add(RELOJ); RELOJ.position.set(1.2, 3.55, -1.42);
{ const cara = cilindro(0.42, 0.42, 0.06, '#ffffff'); cara.rotation.x = PI / 2; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 32), mat('#2f3442')); RELOJ.add(cara, aro);
  const h = caja(0.05, 0.24, 0.02, '#2a2438'); h.position.set(0, -0.12, 0.05); const m = caja(0.035, 0.34, 0.02, '#2a2438'); m.position.set(0, 0.17, 0.06); RELOJ.add(h, m); }
const calendario = dia => { const m = plano(0.8, 0.9, texto(256, 288, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8343b'; g.fillRect(0, 0, w, 80); g.fillStyle = '#fff'; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(dia, w / 2, 44); g.fillStyle = '#2a2438'; g.font = '800 120px Poppins'; g.fillText(dia === 'VIERNES' ? '18:00' : '9:00', w / 2, 180); })); m.position.set(2.5, 3.5, -1.43); scene.add(m); return m; };
const CAL_V = calendario('VIERNES'), CAL_L = calendario('LUNES');
// personajes
const EMP = persona({ camisa: '#59b0ff' }); scene.add(EMP);
const JEFE = persona({ camisa: '#ffffff', calvo: true, pelo: '#e8b08a', bigote: '#4a2e1a', corbata: '#e8343b', escala: 1.1 }); scene.add(JEFE);
const CAJA_C = caja(0.7, 0.45, 0.5, '#c9935a'); scene.add(CAJA_C); { const pl = esfera(0.14, '#4fae5a'); pl.position.set(0.15, 0.3, 0); CAJA_C.add(pl); const tz = cilindro(0.07, 0.06, 0.14, '#ff5b4f'); tz.position.set(-0.18, 0.28, 0); CAJA_C.add(tz); }
// ---------- submarino de juguete ----------
const SUB = new THREE.Group(); scene.add(SUB);
const subMat = mat('#ffd02e', { roughness: 0.35 });
{ const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.4, 12, 28), subMat); c.rotation.z = PI / 2; c.castShadow = true; const torre = caja(0.6, 0.45, 0.5, '#ffd02e'); torre.position.set(0.1, 0.7, 0);
  const peri = cilindro(0.05, 0.05, 0.5, '#9aa3b2'); peri.position.set(0.2, 1.1, 0); const peri2 = cilindro(0.05, 0.05, 0.25, '#9aa3b2'); peri2.rotation.z = PI / 2; peri2.position.set(0.3, 1.33, 0);
  const vent = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 28), mat('#9aa3b2', { metalness: 0.6 })); vent.position.set(-0.1, 0.05, 0.66);
  const vid = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.25, roughness: 0.05 })); vid.position.set(-0.1, 0.05, 0.61);
  const aleta = caja(0.1, 0.6, 0.06, '#e8343b'); aleta.position.set(-1.3, 0.25, 0); SUB.add(c, torre, peri, peri2, vent, aleta); }
const HELICE = new THREE.Group(); HELICE.position.set(-1.42, 0, 0); SUB.add(HELICE); [0, 1, 2].forEach(i => { const p = caja(0.04, 0.4, 0.1, '#e8343b'); p.rotation.x = i * 2.09; HELICE.add(p); });
// la cabeza del jefe asomada en la ventanilla
const MINI = persona({ camisa: '#ffffff', calvo: true, pelo: '#e8b08a', bigote: '#4a2e1a', escala: 0.62 }); SUB.add(MINI); MINI.position.set(-0.1, -1.03, 0.47); MINI.piernas.forEach(p => (p.visible = false)); MINI.brazos.forEach(p => (p.visible = false));
// ---------- mar (x = 100) ----------
const MX = 100;
const ARENA = plano(40, 40, '#3a3550'); ARENA.rotation.x = -PI / 2; ARENA.position.set(MX, -40, 0); scene.add(ARENA);
const ROCAS = [[-2.4, -1], [2.2, -1.6], [-1.2, -3], [3.4, -0.4], [-3.6, -2.5]].map(([x, z], i) => { const r = racimo(5, 0.7, 0.5, 0.6, 0.25, 0.35, '#2a2640', 90 + i); r.position.set(MX + x, -40, z); scene.add(r); return r; });
const PEZ = (c, s) => { const g = new THREE.Group(); const b = esfera(0.35, c); b.scale.set(1.4, 0.8, 0.6); const cola = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 3), mat(c)); cola.rotation.z = PI / 2; cola.position.x = -0.55;
  const o = esfera(0.06, '#1d1b24'); o.position.set(0.3, 0.08, 0.17); g.add(b, cola, o); g.scale.setScalar(s); scene.add(g); return g; };
const PECES = [['#ff8a2a', 0.8], ['#59d2ff', 0.6], ['#ff5bb0', 0.7], ['#8be36b', 0.5]].map(([c, s]) => PEZ(c, s));
const RAPE = new THREE.Group(); scene.add(RAPE);                                       // pez linterna de las profundidades
{ const b = esfera(0.55, '#3b2f4a'); b.scale.set(1.2, 0.9, 0.8); const boca = esfera(0.3, '#120d18'); boca.scale.set(0.5, 0.6, 0.6); boca.position.set(0.55, -0.15, 0);
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), mat('#ffffff')); d.rotation.z = PI; d.position.set(0.58, 0.0, -0.15 + i * 0.075); RAPE.add(d); }
  const o = esfera(0.09, '#fff6c0', { emissive: '#ffe080', emissiveIntensity: 0.3 }); o.position.set(0.35, 0.22, 0.3); const pu = esfera(0.045, '#1d1b24'); pu.position.set(0.39, 0.23, 0.37);
  const ant = cilindro(0.02, 0.02, 0.7, '#3b2f4a'); ant.position.set(0.55, 0.7, 0); ant.rotation.z = -0.7; const luz = esfera(0.11, '#fff2a0', { emissive: '#ffe060', emissiveIntensity: 3 }); luz.position.set(0.85, 0.95, 0);
  const pl = new THREE.PointLight('#ffe080', 4, 6, 1.5); pl.position.copy(luz.position); RAPE.add(b, boca, o, pu, ant, luz, pl); }
const BURB = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false })); scene.add(m); return m; });
const LUZ_SUB = new THREE.SpotLight('#fff4d0', 0, 14, 0.5, 0.6, 1); scene.add(LUZ_SUB, LUZ_SUB.target);
