await document.fonts.load('800 64px Poppins');
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const texto = (w, h, f) => new THREE.MeshStandardMaterial({ map: lienzo(w, h, f), roughness: 0.6 });
const rotulo = (w, h, txt, fondo, tinta, tam) => plano(w, h, texto(512, Math.round(512 * h / w), (g, W2, H2) => { g.fillStyle = fondo; g.fillRect(0, 0, W2, H2); g.fillStyle = tinta; g.font = `800 ${tam}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W2 / 2, H2 / 2 + 4); }));
const FONDO_NOCHE = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b1f4a'); gr.addColorStop(1, '#3a3266'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- pasillo del edificio, 3 de la mañana (x = 0) ----------
const PA = new THREE.Group(); scene.add(PA);
{ const tab = lienzo(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#a8714a' : '#b98058'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(70,40,20,0.35)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 97) % w, i * 64, 3, 64); } });
  tab.wrapS = tab.wrapT = THREE.RepeatWrapping; tab.repeat.set(8, 4); const p = plano(30, 16, new THREE.MeshStandardMaterial({ map: tab, roughness: 0.7 })); p.rotation.x = -PI / 2; p.position.z = 5;
  const pap = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#e9d9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#dcc790'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 12, h); g.fillStyle = 'rgba(160,110,60,0.35)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 6, 0, 7); g.fill(); } });
  pap.wrapS = pap.wrapT = THREE.RepeatWrapping; pap.repeat.set(12, 3); const pared = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 0.3), new THREE.MeshStandardMaterial({ map: pap, roughness: 0.8 })); pared.position.set(0, 3.5, -1.6); pared.receiveShadow = true;
  const zocalo = caja(30, 0.9, 0.34, '#7a4a3a'); zocalo.position.set(0, 0.45, -1.6);
  PA.add(p, pared, zocalo); }
const puerta = (x, num, colorP) => { const g = new THREE.Group(); g.position.set(x, 0, -1.42); const marco = caja(1.35, 2.55, 0.08, '#f4ead8'); marco.position.y = 1.27; const h = caja(1.15, 2.4, 0.1, colorP); h.position.set(0, 1.2, 0.04);
  [0.6, 1.6].forEach(y => { const pn = caja(0.85, 0.7, 0.03, colorP, { roughness: 0.4 }); pn.position.set(0, y + 0.1, 0.1); g.add(pn); });
  const pomo = esfera(0.06, '#e8c46a', { metalness: 0.7, roughness: 0.3 }); pomo.position.set(0.43, 1.15, 0.14); const pl = rotulo(0.36, 0.2, num, '#e8c46a', '#3a2a1a', 120); pl.position.set(0, 2.05, 0.11);
  const ojo = cilindro(0.03, 0.03, 0.04, '#3a3a3a'); ojo.rotation.x = PI / 2; ojo.position.set(0, 1.62, 0.12); g.add(marco, h, pomo, pl, ojo); scene.add(g); g.hoja = h; return g; };
const PUERTA_YO = puerta(-2.3, '3A', '#4f7fc9'), PUERTA_VE = puerta(1.0, '3B', '#c9504f');
// luz de fiesta que se escapa por debajo de la puerta del vecino
const RENDIJA = caja(1.1, 0.04, 0.05, '#ff5bd8', { emissive: '#ff5bd8', emissiveIntensity: 2 }); RENDIJA.position.set(1.0, 0.03, -1.32); scene.add(RENDIJA);
const LUZ_FIESTA = new THREE.PointLight('#ff5bd8', 0, 5, 1.6); LUZ_FIESTA.position.set(1.0, 0.25, -1.0); scene.add(LUZ_FIESTA);
// lámpara de techo y reloj a las 3:00
const LAMPARA = new THREE.Group(); scene.add(LAMPARA); { const c = cilindro(0.02, 0.02, 0.8, '#333'); c.position.y = 6.2; const pan = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 24, 1, true), mat('#f4d27a', { side: THREE.DoubleSide })); pan.position.y = 5.7;
  const b = esfera(0.14, '#fff6d0', { emissive: '#ffe9a0', emissiveIntensity: 2 }); b.position.y = 5.6; const pl = new THREE.PointLight('#ffd9a0', 12, 12, 1.4); pl.position.y = 5.3; LAMPARA.add(c, pan, b, pl); LAMPARA.position.set(-0.6, -1.2, 0.6); }
const RELOJ = new THREE.Group(); scene.add(RELOJ); RELOJ.position.set(-0.65, 3.1, -1.42);
{ const cf = cilindro(0.36, 0.36, 0.06, '#ffffff'); cf.rotation.x = PI / 2; const aro = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 10, 32), mat('#2f3442')); RELOJ.add(cf, aro);
  for (let i = 0; i < 12; i++) { const m = caja(0.025, 0.06, 0.01, '#2a2438'); m.position.set(Math.sin(i * PI / 6) * 0.29, Math.cos(i * PI / 6) * 0.29, 0.04); m.rotation.z = -i * PI / 6; RELOJ.add(m); }
  const h = caja(0.2, 0.045, 0.02, '#2a2438'); h.position.set(0.1, 0, 0.05); const m = caja(0.035, 0.28, 0.02, '#2a2438'); m.position.set(0, 0.14, 0.06); RELOJ.add(h, m); }
// personajes
const YO = persona({ camisa: '#a9d4ff', pantalon: '#a9d4ff' }); scene.add(YO);
{ const g = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 24), mat('#5a7fe0')); g.position.set(0, 0.42, -0.05); g.rotation.x = -0.35; const pom = esfera(0.08, '#ffffff'); pom.position.set(0, 0.7, -0.17); YO.cab.add(g, pom);
  [[-0.1, 0.9], [0.12, 1.1], [-0.05, 1.3]].forEach(([x, y]) => { const r = caja(0.5, 0.03, 0.01, '#ffffff'); r.position.set(0, y, 0.29); YO.add(r); }); }
const gafas = p => { const g = new THREE.Group(); [-1, 1].forEach(s => { const l = caja(0.15, 0.09, 0.03, '#141414', { roughness: 0.15 }); l.position.set(s * 0.1, 0.05, 0.29); g.add(l); }); const pu = caja(0.08, 0.02, 0.02, '#141414'); pu.position.set(0, 0.07, 0.3); g.add(pu); p.cab.add(g); return g; };
const VEC = persona({ camisa: '#ff5bb0', pantalon: '#2a2a3a', pelo: '#1a1a1a' }); scene.add(VEC); gafas(VEC);
{ const cad = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), mat('#ffd02e', { metalness: 0.7, roughness: 0.3 })); cad.position.set(0, 1.3, 0.2); cad.rotation.x = 1.2; VEC.add(cad); }
const NIEVE_CAB = esfera(0.3, '#ffffff', { roughness: 1 }); NIEVE_CAB.scale.set(1.08, 0.45, 1.08); NIEVE_CAB.position.y = 0.2; VEC.cab.add(NIEVE_CAB);
// parlante (bocinas que laten con la música)
const parlante = () => { const g = new THREE.Group(); const b = caja(0.7, 1.1, 0.55, '#24232c'); b.position.y = 0.55; g.add(b); const conos = [];
  [[0.75, 0.22], [0.27, 0.13]].forEach(([y, r]) => { const aro = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 24), mat('#9aa3b2', { metalness: 0.6 })); aro.position.set(0, y - 0.1 + 0.1, 0.28); const c = cilindro(r * 0.9, r * 0.4, 0.06, '#3a3a46'); c.rotation.x = PI / 2; c.position.set(0, y, 0.28);
    const tapa = esfera(r * 0.3, '#ff5bd8', { emissive: '#ff5bd8', emissiveIntensity: 1.2 }); tapa.position.set(0, y, 0.31); g.add(aro, c, tapa); conos.push(c, tapa); });
  const led = caja(0.5, 0.04, 0.01, '#59d2ff', { emissive: '#59d2ff', emissiveIntensity: 2 }); led.position.set(0, 0.06, 0.28); g.add(led); g.conos = conos; scene.add(g); return g; };
const PARL = parlante();
function late(p, t) { const k = 1 + 0.12 * Math.max(0, Math.sin(t * 13)); p.conos.forEach(c => c.scale.set(k, k, k)); }
// notas musicales
const NOTAS = ['#ff5bd8', '#ffe14a', '#59d2ff', '#8be36b', '#ff8a2a', '#ffffff', '#ff5bd8', '#ffe14a'].map((c, i) => { const g = new THREE.Group(); const m = mat(c, { emissive: c, emissiveIntensity: 0.6 });
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), m); cab.scale.set(1.3, 1, 0.8); const palo = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.025), m); palo.position.set(0.1, 0.15, 0);
  g.add(cab, palo); if (i % 2) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.025), m); b.position.set(0.2, 0.29, 0); const c2 = cab.clone(); c2.position.x = 0.3; const p2 = palo.clone(); p2.position.x = 0.4; g.add(b, c2, p2); b.position.x = 0.25; }
  else { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.025), m); f.position.set(0.15, 0.27, 0); f.rotation.z = -0.5; g.add(f); } scene.add(g); return g; });
function notas(t, cx, cy, cz, radio = 1.2, alto = 2.2) { NOTAS.forEach((n, i) => { const r = azar(70 + i), u = (t * (0.35 + r() * 0.25) + r()) % 1; n.visible = true;
  n.position.set(cx + (r() - 0.5) * radio * 2 + Math.sin(t * 2 + i) * 0.15, cy + u * alto, cz + (r() - 0.5) * 0.8); n.rotation.set(0, 0, Math.sin(t * 3 + i) * 0.3); n.scale.setScalar(Math.sin(u * PI) * 1.1); }); }
// ---------- trineo de juguete ----------
const TRI = new THREE.Group(); scene.add(TRI);
{ [-0.42, 0.42].forEach(z => { const pat = caja(2.0, 0.06, 0.07, '#d8343b', { metalness: 0.3 }); pat.position.set(0, 0.06, z); const pu = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 20, PI), mat('#d8343b', { metalness: 0.3 })); pu.position.set(1.0, 0.31, z); pu.rotation.z = -PI / 2;
    [-0.6, 0, 0.6].forEach(x => { const pa = caja(0.06, 0.24, 0.06, '#d8343b'); pa.position.set(x, 0.2, z); TRI.add(pa); }); TRI.add(pat, pu); });
  for (let i = 0; i < 6; i++) { const ta = caja(0.24, 0.06, 1.0, i % 2 ? '#c98a52' : '#b5773f'); ta.position.set(-0.75 + i * 0.29, 0.34, 0); TRI.add(ta); }
  const cu = cilindro(0.02, 0.02, 1.2, '#f4ead8'); cu.rotation.z = PI / 2.4; cu.position.set(1.35, 0.55, 0); TRI.add(cu); }
const MINIV = persona({ camisa: '#ff5bb0', pantalon: '#2a2a3a', pelo: '#1a1a1a', escala: 0.8 }); TRI.add(MINIV); gafas(MINIV); MINIV.position.set(-0.2, -0.1, 0); MINIV.rotation.y = PI / 2;
MINIV.piernas.forEach(p => p.rotation.x = -1.5);
const PARL_MINI = parlante(); TRI.add(PARL_MINI); PARL_MINI.scale.setScalar(0.45); PARL_MINI.position.set(0.45, 0.37, 0.15); PARL_MINI.rotation.y = PI / 2;
const HIELO_CUBO = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 1.2), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1, depthWrite: false })); TRI.add(HIELO_CUBO); HIELO_CUBO.position.set(-0.1, 1.35, 0);
// ---------- Antártida (x = 200) ----------
const AX = 200;
const FONDO_HIELO = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f8fd0'); gr.addColorStop(0.6, '#bcd8f2'); gr.addColorStop(1, '#eef6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const NIEVE_T = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, w, h); const r = azar(31); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(150,180,215,${0.2 + r() * 0.3})`; g.lineWidth = 2 + r() * 5; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 8 + r() * 16, x + 60 + r() * 60, y + (r() - 0.5) * 10); g.stroke(); } });
NIEVE_T.wrapS = NIEVE_T.wrapT = THREE.RepeatWrapping; NIEVE_T.repeat.set(6, 6);
const SUELO_A = plano(120, 120, new THREE.MeshStandardMaterial({ map: NIEVE_T, roughness: 0.9 })); SUELO_A.rotation.x = -PI / 2; SUELO_A.position.set(AX, 0, -20); scene.add(SUELO_A);
const LOMAS = [[-6, -9, 2.2], [5, -12, 3], [-12, -18, 3.5], [11, -20, 4], [0, -26, 5], [-20, -30, 6], [22, -28, 5]].map(([x, z, s], i) => { const r = racimo(5, 1.6, 0.5, 1.0, 0.4, 0.7, '#e8f1fb', 110 + i); r.scale.setScalar(s); r.position.set(AX + x, 0, z); scene.add(r); return r; });
const ESTACION = new THREE.Group(); scene.add(ESTACION); ESTACION.position.set(AX + 2.6, 0, -3.2);
{ [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].forEach(([x, z]) => { const p = cilindro(0.06, 0.06, 0.8, '#5a5a66'); p.position.set(x * 1.2, 0.4, z * 0.8); ESTACION.add(p); });
  const cuerpo = caja(2.8, 1.3, 1.9, '#e8502a'); cuerpo.position.y = 1.45; const techo = caja(2.95, 0.12, 2.05, '#f4f4f4'); techo.position.y = 2.16; const tn = caja(2.95, 0.12, 0.3, '#ffffff'); tn.position.set(0, 2.25, 0.85);
  [-0.8, 0.2].forEach(x => { const v = caja(0.5, 0.4, 0.04, '#bfe8ff', { emissive: '#ffd890', emissiveIntensity: 0.6 }); v.position.set(x, 1.55, 0.96); ESTACION.add(v); });
  const pu = caja(0.55, 0.95, 0.05, '#8a3a1e'); pu.position.set(0.95, 1.3, 0.96); const ant = cilindro(0.03, 0.03, 1.6, '#cfcfcf'); ant.position.set(-1.1, 2.9, -0.4); const ant2 = esfera(0.18, '#ffffff'); ant2.position.set(-0.6, 2.5, -0.3); ant2.scale.set(1, 0.5, 1);
  const cart = rotulo(1.6, 0.4, 'VOSTOK', '#ffffff', '#c9302a', 150); cart.position.set(-0.2, 2.0, 0.97); ESTACION.add(cuerpo, techo, tn, pu, ant, ant2, cart);
  const nieveT = esfera(1, '#ffffff', { roughness: 1 }); nieveT.scale.set(1.5, 0.12, 1.05); nieveT.position.y = 2.28; ESTACION.add(nieveT); }
// termómetro gigante clavado en la nieve
const TERMO = new THREE.Group(); scene.add(TERMO); TERMO.position.set(AX - 1.7, 0, -0.6);
{ const tabla = caja(0.62, 2.6, 0.08, '#ffffff'); tabla.position.y = 1.6; const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.0, 20), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.5, roughness: 0.05 })); tubo.position.set(0, 1.75, 0.1);
  const bulbo = esfera(0.2, '#e8343b'); bulbo.position.set(0, 0.62, 0.1); for (let i = 0; i < 9; i++) { const r = caja(i % 2 ? 0.08 : 0.16, 0.02, 0.01, '#2a2438'); r.position.set(-0.18, 0.95 + i * 0.2, 0.05); TERMO.add(r); }
  const palo = cilindro(0.05, 0.05, 0.4, '#8a5a32'); palo.position.y = 0.2; TERMO.add(tabla, tubo, bulbo, palo); }
const COLUMNA = cilindro(0.065, 0.065, 1, '#e8343b'); TERMO.add(COLUMNA); COLUMNA.position.set(0, 0.75, 0.1);
function columna(nivel) { COLUMNA.scale.y = Math.max(0.02, nivel * 1.9); COLUMNA.position.y = 0.75 + COLUMNA.scale.y / 2; }
const COPOS = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); scene.add(m); return m; });
function nieva(t, cx, cy, cz) { COPOS.forEach((m, i) => { const r = azar(300 + i), u = (t * (0.12 + r() * 0.1) + r()) % 1; m.visible = true; m.position.set(cx + (r() - 0.5) * 12 + Math.sin(t + i) * 0.3, cy + 6 - u * 7, cz + (r() - 0.5) * 6); m.scale.setScalar(0.025 + r() * 0.03); }); }
// ---------- corte del hielo (x = 300): casi 2 km de espesor ----------
const IX = 300;
const CORTE = new THREE.Group(); scene.add(CORTE); CORTE.position.set(IX, 0, 0);
{ const capas = lienzo(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.08, '#cfe9fb'); gr.addColorStop(0.6, '#6fb2e6'); gr.addColorStop(1, '#2a5f9e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = azar(41); for (let i = 0; i < 60; i++) { const y = r() * h; g.strokeStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.7, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 10); g.stroke(); } });
  const blo = new THREE.Mesh(new THREE.BoxGeometry(14, 20, 6), [mat('#cfe9fb'), mat('#cfe9fb'), mat('#ffffff'), mat('#2a5f9e'), new THREE.MeshStandardMaterial({ map: capas, roughness: 0.3 }), mat('#cfe9fb')]); blo.position.set(0, -10, -3); blo.receiveShadow = true;
  const roca = caja(16, 3, 7, '#5a4636'); roca.position.set(0, -21.5, -3); const tope = caja(14.02, 0.2, 6.02, '#ffffff'); tope.position.set(0, 0.0, -3); tope.receiveShadow = true;
  const regla = new THREE.Group(); const barra = caja(0.12, 20, 0.12, '#ffe14a', { emissive: '#ffe14a', emissiveIntensity: 0.4 }); barra.position.y = -10; regla.add(barra);
  for (let i = 0; i <= 10; i++) { const m = caja(i % 5 ? 0.4 : 0.8, 0.08, 0.1, '#ffe14a', { emissive: '#ffe14a', emissiveIntensity: 0.4 }); m.position.set(0.2, -i * 2, 0); regla.add(m); } regla.position.set(-4.5, 0, 0.1);
  CORTE.add(blo, roca, tope, regla); }
