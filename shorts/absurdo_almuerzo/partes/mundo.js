await document.fonts.load('800 64px Poppins');
const plano = (w, h, c, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), typeof c === 'string' ? mat(c, o) : c); m.receiveShadow = true; return m; };
const texto = (w, h, f) => new THREE.MeshStandardMaterial({ map: lienzo(w, h, f), roughness: 0.6 });
const FONDO_CO = lienzo(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd8ff'); gr.addColorStop(1, '#fff1c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// ---------- cocina (x = 0) ----------
const CO = new THREE.Group(); scene.add(CO);
{ const tex = lienzo(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#f4ead8' : '#e86a5a'; g.fillRect(i * 64, j * 64, 64, 64); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 6); const p = plano(30, 16, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })); p.rotation.x = -PI / 2; p.position.z = 5;
  const az = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#bfe6e0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a5d2cb'; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  az.wrapS = az.wrapT = THREE.RepeatWrapping; az.repeat.set(10, 2.5); const pared = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 0.3), new THREE.MeshStandardMaterial({ map: az, roughness: 0.6 })); pared.position.set(0, 3.5, -1.6); pared.receiveShadow = true;
  const mueble = caja(6, 1.0, 0.8, '#f6f0e6'); mueble.position.set(-0.5, 0.5, -1.05); const tope = caja(6.1, 0.08, 0.9, '#6b8ad8'); tope.position.set(-0.5, 1.04, -1.05);
  const alto = caja(4.2, 1.1, 0.5, '#f6f0e6'); alto.position.set(-0.8, 3.8, -1.3);
  [-2.4, -1.2, 0, 1.2].forEach(x => { const pu = caja(0.02, 0.6, 0.02, '#c9b89a'); pu.position.set(x + 0.4, 0.55, -0.64); CO.add(pu); });
  const vent = caja(1.8, 1.4, 0.1, '#bfe8ff', { emissive: '#9fd8ff', emissiveIntensity: 0.6 }); vent.position.set(2.2, 2.6, -1.44); const marco = caja(2.0, 1.6, 0.06, '#ffffff'); marco.position.set(2.2, 2.6, -1.47);
  const nev = caja(1.1, 2.5, 0.9, '#e9eef4'); nev.position.set(4.0, 1.25, -1.0); const man = caja(0.06, 0.6, 0.06, '#9aa3b2'); man.position.set(3.6, 1.6, -0.52);
  CO.add(p, pared, mueble, tope, alto, vent, marco, nev, man); }
// frasco de galletas y la galleta
const FRASCO = new THREE.Group(); scene.add(FRASCO); FRASCO.position.set(0.4, 1.08, -0.95);
{ const v = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })); v.position.y = 0.25;
  const t = cilindro(0.28, 0.28, 0.08, '#e86a5a'); t.position.y = 0.54; const et = plano(0.32, 0.14, texto(256, 110, (g, w, h) => { g.fillStyle = '#fff1c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a4a28'; g.font = '800 56px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GALLETAS', w / 2, h / 2 + 4); })); et.position.set(0, 0.25, 0.265);
  const migas = cilindro(0.22, 0.22, 0.02, '#c98a3a'); migas.position.y = 0.02; FRASCO.add(v, t, et, migas); }
const galletaG = () => { const g = new THREE.Group(); const b = cilindro(0.16, 0.16, 0.05, '#d9a05a'); b.rotation.x = PI / 2; g.add(b); for (let i = 0; i < 6; i++) { const ch = esfera(0.028, '#4a2e1a'); ch.position.set(Math.cos(i * 1.7) * 0.09, Math.sin(i * 2.3) * 0.09, 0.03); g.add(ch); } scene.add(g); return g; };
const GALLETA = galletaG(), GALLETA2 = galletaG();
// personajes
const YO = persona({ camisa: '#59b0ff' }); scene.add(YO);
const HNO = persona({ camisa: '#8be36b', pelo: '#2a1a10', escala: 0.82 }); scene.add(HNO);
const MAMA = persona({ camisa: '#ff7aa8', pelo: '#6a3a1a', escala: 1.05 }); scene.add(MAMA);
{ const moño = esfera(0.16, '#6a3a1a'); moño.position.set(0, 0.2, -0.22); MAMA.cab.add(moño); }
const POSTRE = new THREE.Group(); scene.add(POSTRE);
{ const pl = cilindro(0.3, 0.26, 0.04, '#ffffff'); const f = cilindro(0.2, 0.22, 0.2, '#f6d2a8'); f.position.y = 0.12; const c = cilindro(0.21, 0.21, 0.05, '#ff7aa8'); c.position.y = 0.24; const ce = esfera(0.06, '#e8343b'); ce.position.y = 0.32; POSTRE.add(pl, f, c, ce); }
// ---------- cohete de cartón ----------
const COH = new THREE.Group(); scene.add(COH);
const carton = lienzo(256, 256, (g, w, h) => { g.fillStyle = '#c9935a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,80,40,0.35)'; g.lineWidth = 3; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(0, i * 13); g.lineTo(w, i * 13); g.stroke(); }
  g.fillStyle = '#e8d07a'; g.fillRect(0, 110, w, 36); g.fillStyle = '#2a2438'; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.fillText('FRÁGIL · ESTE LADO ARRIBA', w / 2, 138); });
{ const mc = new THREE.MeshStandardMaterial({ map: carton, roughness: 0.9 }); const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.9), mc); cuerpo.position.y = 1.1; cuerpo.castShadow = true;
  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.66, 0.8, 4), mc); nariz.position.y = 2.3; nariz.rotation.y = PI / 4; nariz.castShadow = true;
  [0, 1, 2, 3].forEach(i => { const a = caja(0.06, 0.6, 0.5, '#e8343b'); a.position.set(Math.cos(i * PI / 2) * 0.55, 0.5, Math.sin(i * PI / 2) * 0.55); a.rotation.y = -i * PI / 2; COH.add(a); });
  const ven = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 24), mat('#9aa3b2', { metalness: 0.5 })); ven.position.set(0, 1.35, 0.47); const cinta = caja(0.92, 0.1, 0.92, '#d8c08a'); cinta.position.y = 0.6;
  const tubo = cilindro(0.25, 0.32, 0.3, '#5a5a66'); tubo.position.y = 0.17; COH.add(cuerpo, nariz, ven, cinta, tubo); }
const LLAMA = new THREE.Group(); COH.add(LLAMA); LLAMA.position.y = -0.15;
{ const l1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 16), new THREE.MeshBasicMaterial({ color: '#ffb03a' })); l1.rotation.x = PI; l1.position.y = -0.5; const l2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.7, 16), new THREE.MeshBasicMaterial({ color: '#fff4b0' })); l2.rotation.x = PI; l2.position.y = -0.3;
  const pl = new THREE.PointLight('#ffb03a', 8, 6, 1.5); pl.position.y = -0.6; LLAMA.add(l1, l2, pl); }
const MINIH = persona({ camisa: '#8be36b', pelo: '#2a1a10', escala: 0.5 }); COH.add(MINIH); MINIH.position.set(0, 0.42, 0.3); MINIH.piernas.forEach(p => (p.visible = false)); MINIH.brazos.forEach(p => (p.visible = false));
const HUMO = Array.from({ length: 14 }, () => { const m = esfera(1, '#f2f2f2', { roughness: 1 }); m.castShadow = false; scene.add(m); return m; });
// ---------- espacio (x = 200) y Luna (x = 300) ----------
const SX = 200, LX = 300;
const FONDO_ES = lienzo(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05061a'); gr.addColorStop(1, '#1a1040'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = azar(7); for (let i = 0; i < 380; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.beginPath(); g.arc(r() * w, r() * h, r() * 1.6, 0, 7); g.fill(); } });
const texTierra = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#2f7fd8'; g.fillRect(0, 0, w, h); const r = azar(11); g.fillStyle = '#4fae5a'; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(r() * w, 40 + r() * (h - 80), 20 + r() * 50, 12 + r() * 30, r() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, 18 + r() * 40, 5 + r() * 8, 0, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14); });
const TIERRA = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshStandardMaterial({ map: texTierra, roughness: 0.7 })); scene.add(TIERRA);
const texLuna = lienzo(512, 256, (g, w, h) => { g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, h); const r = azar(19); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, R = 3 + r() * 18; g.fillStyle = 'rgba(120,115,110,0.45)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = 'rgba(240,238,232,0.4)'; g.beginPath(); g.arc(x - R * 0.2, y - R * 0.2, R * 0.7, 0, 7); g.fill(); } });
const LUNA = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshStandardMaterial({ map: texLuna, roughness: 0.95 })); scene.add(LUNA);
const SUELO_L = plano(60, 60, new THREE.MeshStandardMaterial({ map: (() => { const t = lienzo(512, 512, (g, w, h) => { g.fillStyle = '#b9b5ae'; g.fillRect(0, 0, w, h); const r = azar(23); for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, R = 4 + r() * 26; g.fillStyle = 'rgba(110,105,100,0.4)'; g.beginPath(); g.ellipse(x, y, R, R * 0.6, 0, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })(), roughness: 1 }));
SUELO_L.rotation.x = -PI / 2; SUELO_L.position.set(LX, 0, 0); scene.add(SUELO_L);
const TIERRA_C = new THREE.Mesh(new THREE.SphereGeometry(1.2, 40, 28), new THREE.MeshStandardMaterial({ map: texTierra, roughness: 0.7, emissive: '#1a3a6a', emissiveIntensity: 0.3 })); scene.add(TIERRA_C);
const BANDERA = new THREE.Group(); scene.add(BANDERA); { const m = cilindro(0.03, 0.03, 1.6, '#d8d8d8'); m.position.y = 0.8; const b = plano(0.7, 0.45, texto(256, 160, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a05a'; g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.fill(); g.fillStyle = '#4a2e1a'; [[-20, -15], [25, 5], [-5, 25], [15, -25]].forEach(([a, c]) => { g.beginPath(); g.arc(w / 2 + a, h / 2 + c, 9, 0, 7); g.fill(); }); })); b.position.set(0.37, 1.35, 0); BANDERA.add(m, b); }
