function base() {
  scene.background = FONDO_CO; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0x8a7a9a); luces(0, 0); relleno.intensity = 0.6;
  OBR.forEach(p => (p.visible = false)); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(YO, 1.1, 0.3, -0.5); rp2(HNO, -0.4, 0.2, 0.4); MAMA.visible = false; POSTRE.visible = false; COH.visible = false; COH.position.set(0, 0, 0); COH.rotation.set(0, 0, 0); COH.scale.setScalar(1); LLAMA.visible = false;
  HUMO.forEach(h => (h.visible = false)); TIERRA.visible = LUNA.visible = SUELO_L.visible = TIERRA_C.visible = BANDERA.visible = false; GALLETA.visible = true; GALLETA2.visible = false; FRASCO.visible = true; cara(MINIH, 0, { boca: 'recta' });
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 60 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 650, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
// mano del hermano con la galleta a medio comer
function galletaEnMano(p, t) { brazo(p, 1, 0.25, -1.9 - 0.25 * Math.max(0, Math.sin(t * 4))); p.updateMatrixWorld(); const v = p.brazos[1].localToWorld(new THREE.Vector3(0, -0.62, 0.05)); GALLETA.position.copy(v); GALLETA.rotation.set(0, p.rotation.y, 0.3); }
const P0 = [[0.3, 1.9, 7.2], [0.2, 1.3, 0], 40];
function cocinaHook(t, fase, k) { HNO.rotation.y = 0.55; cara(HNO, fase, { boca: (fase % 1.2) < 0.6 ? 'o' : 'feliz', alza: 0.5 }); galletaEnMano(HNO, fase);
  YO.rotation.y = -0.7; cara(YO, fase, { boca: 'o', cejas: 1, alza: 1, ojos: 1.25 }); brazo(YO, 0, 0.5, -0.9);
  camara([lerp(P0[0][0], 0.1, k), lerp(P0[0][1], 1.8, k), lerp(P0[0][2], 6.4, k)], P0[1], P0[2]); }
function espacio() { scene.background = FONDO_ES; scene.fog = null; luces(SX, 0); cielo.intensity = 0.35; cielo.color.set(0xbfd0ff); cielo.groundColor.set(0x101030); sol.intensity = 2.8; relleno.intensity = 0.25; YO.visible = HNO.visible = false; FRASCO.visible = false; GALLETA.visible = false; }
function cohete(t, x, y, { escala = 1, llama = 1, incl = 0 } = {}) { COH.visible = true; COH.position.set(x, y, 0); COH.scale.setScalar(escala); COH.rotation.set(0, 0.25 + Math.sin(t * 1.3) * 0.08, incl + Math.sin(t * 7) * 0.015 * llama); LLAMA.visible = llama > 0; LLAMA.scale.set(1, llama * (0.85 + 0.3 * Math.abs(Math.sin(t * 23))), 1); }
const ESCENAS = [
  { desde: 0, nombre: '1 · ¿Mi galleta?', dibuja(t, a) { cocinaHook(t, t, suave(prog(t, 0, a.fin))); globoP(t, 0.6, '¿MI GALLETA?', cabeza3D(YO, 0.5)); pildora(t, 0.3, [['¿SABÍAS', BLANCO, 66], ['QUE…?', AMA, 66]], { cy: 400 }); } },
  { desde: 1, nombre: '2 · Lo recomendable', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); YO.rotation.y = -0.8; cara(YO, t, { boca: 'feliz', habla: t > L(1).ini + 1.9 && t < L(1).fin }); brazo(YO, 1, 0.4, -1.2);
      HNO.rotation.y = 0.6; cara(HNO, t, { boca: 'o', alza: 1, ojos: 1.2 }); galletaEnMano(HNO, 0);
      camara([lerp(1.6, 1.9, k), 1.85, lerp(5.0, 4.5, k)], [0.4, 1.45, 0.2], 40); pildora(t, L(1).ini + 0.2, [['LO', BLANCO, 70], ['RECOMENDABLE', VERDE, 70]], { cy: 400 });
      globoP(t, L(1).ini + 1.9, '¡LA PRÓXIMA ME LA COMPRAS TÚ!', cabeza3D(YO, 0.5), { tam: 46 }); } },
  { desde: 2, nombre: '3 · El cohete de cartón', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), s = rebote(prog(t, L(2).ini + 0.3, L(2).ini + 0.8)); HNO.visible = false; GALLETA.visible = false;
      cohete(t, -0.6, 0, { escala: Math.max(0.01, s) * 0.9, llama: 0 }); cara(MINIH, t, { boca: 'o', alza: 1, ojos: 1.3 });
      YO.rotation.y = -0.5; cara(YO, t, { boca: 'feliz', alza: 0.6 }); brazo(YO, 0, 0.3, -1.3); camara([lerp(0.6, 0.3, k), 2.1, lerp(7.6, 6.8, k)], [-0.2, 1.4, 0.2], 40);
      pildora(t, L(2).ini + 0.35, [['COHETE', AMA, 70], ['DE CARTÓN', BLANCO, 70]], { cy: 400 }); } },
  { desde: 3, nombre: '4 · ¡Despegue!', dibuja(t, a) { const u = prog(t, L(3).ini + 0.2, a.fin), y = 4 * u * u * 3; HNO.visible = false; GALLETA.visible = false;
      cohete(t, -0.6, y, { escala: 0.9, llama: 1 }); cara(MINIH, t, { boca: 'o', cejas: 1, alza: 1, ojos: 1.35 }); YO.rotation.y = -0.3; cara(YO, t, { boca: 'o', alza: 1 }); brazo(YO, 1, 2.6);
      HUMO.forEach((h, i) => { const r = azar(40 + i), v = (t * (0.6 + r() * 0.5) + r()) % 1; h.visible = u > 0; h.position.set(-0.6 + (r() - 0.5) * 2.4 * v, 0.2 + v * 0.6, (r() - 0.5) * 1.2 * v); h.scale.setScalar(0.15 + v * 0.55); });
      camara([0.3, 1.9 + y * 0.55, 7.2], [-0.4, 1.3 + y * 0.8, 0], 42); pildora(t, L(3).ini + 0.1, [['¡A LA', BLANCO, 74], ['LUNA!', AMA, 74]], { cy: 400 }); } },
  { desde: 4, nombre: '5 · 40.000 km/h · la Tierra se aleja', dibuja(t, a) { espacio(); const u = prog(t, a.ini, a.fin); TIERRA.visible = true; TIERRA.position.set(SX + 0.5, -5.5 - 6 * u, -6 - 10 * u); TIERRA.rotation.y = t * 0.1;
      cohete(t, SX, 0.6 + Math.sin(t * 2) * 0.05, { escala: 0.8, llama: 1.2, incl: -0.15 }); cara(MINIH, t, { boca: 'o', alza: 1, ojos: 1.3 });
      camara([SX + 2.4, 1.6, 5.6], [SX, 0.9, 0], 42); contador(t, L(4).ini + 1.4, { de: 0, a: 40000, etiqueta: 'KM POR HORA', color: AMA, cy: 430, dur: 1.4 }); } },
  { desde: 5, nombre: '6 · 3 días de viaje', dibuja(t, a) { espacio(); const u = prog(t, a.ini, L(7).ini); TIERRA.visible = true; TIERRA.position.set(SX - 3, -3, -30 - 40 * u); LUNA.visible = true; LUNA.position.set(SX + 2.5, 1.5, lerp(-60, -14, suave(u))); LUNA.rotation.y = t * 0.05;
      cohete(t, SX, 0.2, { escala: 0.7, llama: 1, incl: -0.5 }); cara(MINIH, t, { boca: t > L(6).ini ? 'triste' : 'recta', cejas: 1 });
      camara([SX - 1.6, 1.0, 5.2], [SX + 0.4, 0.5, -4], 44);
      if (t < L(6).ini) contador(t, L(5).ini + 0.8, { a: '3 DÍAS', etiqueta: 'DE VIAJE', color: '#9fd8ff', cy: 430 }); else contador(t, L(6).ini + 0.2, { de: 0, a: 384400, etiqueta: 'KM DE SU GALLETA', color: AMA, cy: 430, dur: 1.4 }); } },
  { desde: 7, nombre: '7 · En la Luna: 6 veces menos', dibuja(t, a) { scene.background = FONDO_ES; luces(LX, 0); cielo.intensity = 0.5; sol.intensity = 3.0; relleno.intensity = 0.3; FRASCO.visible = false; GALLETA.visible = false; YO.visible = false;
      SUELO_L.visible = true; TIERRA_C.visible = true; TIERRA_C.position.set(LX - 2.8, 4.6, -9); TIERRA_C.rotation.y = t * 0.1; BANDERA.visible = true; BANDERA.position.set(LX + 1.6, 0, -0.8);
      COH.visible = true; COH.position.set(LX - 1.8, 0, -0.6); COH.rotation.set(0, 0.4, 0.12); COH.scale.setScalar(0.85); MINIH.visible = false;
      const salto = t < L(8).ini ? Math.abs(Math.sin((t - a.ini) * 1.6)) * 0.55 : 0; rp2(HNO, LX, 0.3, 0.2, salto); HNO.brazos.forEach((b, i) => b.rotation.set(0, 0, (i ? 1 : -1) * (salto > 0.2 ? 1.6 : 0.2)));
      if (t < L(8).ini) cara(HNO, t, { boca: 'feliz', alza: 0.8 }); else { cara(HNO, t, { boca: 'triste', cejas: 1 }); encoge(HNO); }
      camara([LX + 0.6, 1.9, 6.2], [LX, 1.4, 0], 40); MINIH.visible = true;
      if (t < L(8).ini) contador(t, L(7).ini + 0.3, { a: '÷ 6', etiqueta: 'SU PESO EN LA LUNA', color: '#c9c6c0', cy: 430 });
      else { pildora(t, L(8).ini + 0.2, [['SIN', BLANCO, 80], ['GALLETAS', ROJO, 80]], { cy: 400 }); globoP(t, L(8).ini + 0.4, '…¿Y MI GALLETA?', cabeza3D(HNO, 0.5), { tam: 48 }); } } },
  { desde: 9, nombre: '8 · Mamá: sin postre', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); HNO.visible = false; GALLETA.visible = false; rp2(MAMA, -0.4, 0.1, 0.5); rp2(YO, 1.0, 0.4, -0.6);
      cara(MAMA, t, { boca: t > L(10).ini ? 'recta' : 'feliz', cejas: t > L(10).ini ? -1 : 0, habla: t > L(10).ini && t < L(10).fin }); brazo(MAMA, 1, 0.2, -1.6);
      POSTRE.visible = true; MAMA.updateMatrixWorld(); POSTRE.position.copy(MAMA.brazos[1].localToWorld(new THREE.Vector3(0, -0.66, 0.05))); POSTRE.position.y += 0.05;
      cara(YO, t, t > L(10).ini ? { boca: 'triste', cejas: 1 } : { boca: 'feliz', alza: 0.5 }); if (t > L(10).ini) encoge(YO);
      camara([lerp(0.2, 0.4, k), 1.9, lerp(6.4, 5.8, k)], [0.3, 1.4, 0.2], 40);
      if (t < L(10).ini) pildora(t, L(9).ini + 0.2, [['MAMÁ', AMA, 80], ['…', BLANCO, 80]], { cy: 400 }); else { pildora(t, L(10).ini + 0.1, [['SIN POSTRE', ROJO, 76]], { cy: 360 }); pildora(t, L(10).ini + 0.6, [['A TI', AMA, 76]], { cy: 490 }); } } },
  { desde: 11, nombre: '9 · Día 1 · sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); HNO.visible = false; GALLETA.visible = false; YO.position.set(0.2, 0, 1.0); YO.rotation.y = 0.05; saluda(YO, t); cara(YO, t, { boca: 'feliz', habla: Math.sin(t * 2) > 0 });
      camara([lerp(0.4, 0.2, k), 1.85, lerp(6.2, 5.6, k)], [0.2, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DATOS QUE NADIE TE PIDIÓ', color: AMA, cy: 430 }); pildora(t, L(11).ini + 1.6, [['SÍGUEME', AMA, 100]], { cy: 1250 }); } },
  { desde: 12, nombre: '10 · Vuelve a la galleta (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.2)); cocinaHook(t, fase, k);
      const fuera = 1 - prog(t, L(12).fin - 0.25, L(12).fin + 0.15); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(12).ini + 0.2, [['LA PRÓXIMA', BLANCO, 66], ['GALLETA…', AMA, 66]], { cy: 400 }); ui.restore(); } } },
];
