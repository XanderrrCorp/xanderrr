function base() {
  scene.background = FONDO_OF; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0x8a7a9a); luces(0, 0); relleno.intensity = 0.6;
  OBR.forEach(p => (p.visible = false)); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(EMP, 0.6, 0.3); rp2(JEFE, -0.6, 0.5); SUB.visible = false; SUB.position.set(0, 0, 0); SUB.rotation.set(0, 0, 0); SUB.scale.setScalar(1); CAJA_C.visible = false; CAL_V.visible = true; CAL_L.visible = false;
  PECES.forEach(p => (p.visible = false)); RAPE.visible = false; BURB.forEach(b => (b.visible = false)); LUZ_SUB.intensity = 0; cara(MINI, 0, { boca: 'recta' });
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 64 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 650, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
// la toma del primer y último cuadro: el jefe se acerca al escritorio el viernes a las seis
const P0 = [[0.2, 1.95, 7.8], [0.05, 1.35, 0], 40];
function oficinaViernes(t, fase, k) { EMP.rotation.y = -0.35; C(EMP, { boca: 'feliz' }); JEFE.rotation.y = 0.95; C(JEFE, { boca: 'feliz', habla: (fase % 3) < 1.4 }); brazo(JEFE, 1, 0.3, -0.9 - 0.15 * Math.sin(fase * 3));
  camara([lerp(P0[0][0], 0.0, k), lerp(P0[0][1], 1.85, k), lerp(P0[0][2], 6.9, k)], P0[1], P0[2]); }
const _cBur = new THREE.Color(), _cSup = new THREE.Color('#3aa8e0'), _cFon = new THREE.Color('#03051a');
function mar(t, d) {       // d: 0 superficie → 1 fondo
  _cBur.lerpColors(_cSup, _cFon, Math.pow(d, 0.6)); scene.background = _cBur; scene.fog = new THREE.Fog(_cBur, 6, 22); luces(MX, 0);
  cielo.intensity = lerp(1.8, 0.25, d); sol.intensity = lerp(2.0, 0.0, d); relleno.intensity = lerp(0.6, 0.1, d); cielo.color.set(0xbfe8ff); cielo.groundColor.set(0x1a3a6a);
}
const ESCENAS = [
  { desde: 0, nombre: '1 · Viernes 18:00: ¿horas extra?', dibuja(t, a) { oficinaViernes(t, t, suave(prog(t, 0, a.fin)));
      globoP(t, 0.7, '¿HORAS EXTRA?', cabeza3D(JEFE, 0.5)); pildora(t, 0.4, [['VIERNES', BLANCO, 66], ['18:00', AMA, 66]], { cy: 400 }); } },
  { desde: 1, nombre: '2 · «Hoy no puedo»', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); EMP.rotation.y = -0.6; C(EMP, { boca: 'feliz', habla: t > L(1).ini + 1.9 && t < L(1).fin }); JEFE.rotation.y = 0.95; C(JEFE, { boca: 'o', alza: 1 });
      camara([lerp(0.9, 1.3, k), 1.85, lerp(5.6, 5.0, k)], [0.4, 1.45, 0.3], 40); pildora(t, L(1).ini + 0.2, [['LO', BLANCO, 70], ['RECOMENDABLE', VERDE, 70]], { cy: 400 });
      globoP(t, L(1).ini + 2.0, 'HOY NO PUEDO', cabeza3D(EMP, 0.5)); } },
  { desde: 2, nombre: '3 · El submarino de juguete', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)), s = rebote(prog(t, L(2).ini + 0.3, L(2).ini + 0.8)); JEFE.visible = false;
      SUB.visible = true; SUB.position.set(-0.6, 0.75, 0.8); SUB.scale.setScalar(Math.max(0.01, s)); SUB.rotation.y = 0.35 + Math.sin(t * 2) * 0.05; HELICE.rotation.x = t * 12; C(MINI, { boca: 'o', alza: 1, ojos: 1.3 });
      EMP.rotation.y = -0.5; C(EMP, { boca: 'feliz', alza: 0.6 }); brazo(EMP, 0, 0.3, -1.3); camara([lerp(0.4, 0.1, k), 2.0, lerp(7.4, 6.6, k)], [-0.1, 1.2, 0.4], 40);
      pildora(t, L(2).ini + 0.35, [['SUBMARINO', AMA, 70], ['DE JUGUETE', BLANCO, 70]], { cy: 400 }); } },
  { desde: 3, nombre: '4 · Bajando a la Fosa de las Marianas', dibuja(t, a) {
      const d = suave(prog(t, L(3).ini, L(6).ini - 0.3)), y = -0.5 - 38.2 * d, fin = t > L(6).ini - 0.3; mar(t, d);
      SUB.visible = true; SUB.position.set(MX + Math.sin(t * 0.8) * 0.2, fin ? -39.25 : y, 0); SUB.rotation.set(0, 0.3, fin ? 0.06 : -0.35 + 0.05 * Math.sin(t * 3)); HELICE.rotation.x = t * (fin ? 2 : 14);
      const apr = t > L(5).ini && t < L(6).ini ? Math.sin(prog(t, L(5).ini, L(6).ini) * PI) : 0; SUB.scale.set(1 + 0.06 * apr * Math.sin(t * 20), 1 - 0.18 * apr, 1 - 0.1 * apr);
      C(MINI, apr > 0.2 ? { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 } : fin ? { boca: 'triste', cejas: 1 } : { boca: 'o', alza: 1 });
      LUZ_SUB.intensity = d > 0.4 ? 25 * d : 0; LUZ_SUB.position.set(SUB.position.x + 1.2, SUB.position.y + 0.1, 0.3); LUZ_SUB.target.position.set(SUB.position.x + 4, SUB.position.y - 2, 0);
      const cy = fin ? -38.6 : y + 0.4; camara([MX + 0.6, cy + 0.6, 7.4], [MX + 0.2, cy, 0], 42);
      BURB.forEach((b, i) => { const r = azar(30 + i), u = ((t * (0.4 + r() * 0.3) + r()) % 1); b.visible = true; b.position.set(SUB.position.x - 1.3 + (r() - 0.5) * 0.6 + Math.sin(t * 3 + i) * 0.1, SUB.position.y + u * 4, (r() - 0.5) * 0.8); b.scale.setScalar((0.04 + r() * 0.08) * (1 - u * 0.4)); });
      PECES.forEach((p, i) => { if (d > 0.55) return; const r = azar(60 + i), ph = (t * (0.25 + r() * 0.2) + r()) % 1; p.visible = true; p.position.set(MX - 5 + ph * 10, y + (r() - 0.5) * 5, -2 - r() * 2); p.rotation.y = 0; });
      if (fin) { RAPE.visible = true; RAPE.position.set(MX + 2.6 + Math.sin(t * 1.2) * 0.2, -38.3 + Math.sin(t * 1.7) * 0.15, -0.8); RAPE.rotation.y = PI + 0.3; }
      if (t < L(4).ini) pildora(t, L(3).ini + 0.3, [['FOSA DE LAS', BLANCO, 64], ['MARIANAS', AMA, 64]], { cy: 400 });
      else if (t < L(5).ini) contador(t, L(4).ini, { a: miles(10935 * d), etiqueta: 'METROS DE PROFUNDIDAD', color: '#7fd8ff', cy: 430 });
      else if (t < L(6).ini) contador(t, L(5).ini, { de: 1, a: 1000, sufijo: '', etiqueta: 'VECES MÁS PRESIÓN', color: ROJO, cy: 430, dur: 1.2 });
      else contador(t, L(6).ini + 0.2, { a: '0', etiqueta: 'IMPRESORAS ENCONTRADAS', color: AMA, cy: 430 });
      if (t > L(5).ini && t < L(6).ini) { ui.save(); ui.globalAlpha = 0.35 * apr; ui.fillStyle = '#000'; ui.fillRect(0, 0, W, H); ui.restore(); } } },
  { desde: 7, nombre: '5 · El lunes: sin jefe y sin trabajo', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); CAL_V.visible = false; CAL_L.visible = true; JEFE.visible = false;
      EMP.position.set(-0.2, 0, 0.9); EMP.rotation.y = 0.15; C(EMP, t > L(8).ini ? { boca: 'triste', cejas: 1 } : { boca: 'recta', cejas: 0.5 }); brazo(EMP, 0, 0.2, -1.05); brazo(EMP, 1, 0.2, -1.05); EMP.cab.rotation.x = t > L(8).ini ? 0.25 : 0;
      CAJA_C.visible = true; CAJA_C.position.set(-0.2, 1.05, 1.42); CAJA_C.rotation.y = 0.15;
      camara([lerp(-0.6, -0.9, k), 1.9, lerp(7.0, 6.4, k)], [-0.9, 1.3, 0.2], 40);
      if (t < L(8).ini) pildora(t, L(7).ini + 0.2, [['EL', BLANCO, 70], ['LUNES…', AMA, 70]], { cy: 400 });
      else { pildora(t, L(8).ini + 0.3, [['SIN JEFE', AMA, 70]], { cy: 360 }); pildora(t, L(8).ini + 0.9, [['Y SIN TRABAJO', ROJO, 70]], { cy: 490 }); } } },
  { desde: 9, nombre: '6 · Día 1 · sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); JEFE.visible = false; EMP.position.set(-0.6, 0, 1.0); EMP.rotation.y = 0.1; saluda(EMP, t); C(EMP, { boca: 'feliz', habla: Math.sin(t * 2) > 0 });
      camara([lerp(-0.4, -0.6, k), 1.85, lerp(6.4, 5.8, k)], [-0.6, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DATOS QUE NADIE TE PIDIÓ', color: AMA, cy: 430 }); pildora(t, L(9).ini + 1.6, [['SÍGUEME', AMA, 100]], { cy: 1250 }); } },
  { desde: 10, nombre: '7 · Vuelve al viernes (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.2)); oficinaViernes(t, fase, k);
      const fuera = 1 - prog(t, L(10).fin - 0.25, L(10).fin + 0.15); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(10).ini + 0.2, [['EL PRÓXIMO', BLANCO, 66], ['VIERNES', AMA, 66]], { cy: 400 }); ui.restore(); } } },
];
