function base() {
  scene.background = FONDO_TARDE; scene.fog = null; cielo.intensity = 1.6; sol.intensity = 2.2; cielo.color.set(0xfff0f4); cielo.groundColor.set(0xa0506a); luces(0, 0);
  OBR.forEach(p => { p.visible = false; p.rotation.order = 'XYZ'; }); Object.values(_ltr).forEach(l => (l.visible = false)); CELS.forEach(c => (c.visible = false));
  rp2(PJ, 0, 2); LLAVE.visible = false; LLAVE_M.visible = false; PACIENTE.visible = false;
  cara(caraCer, 0, { boca: 'feliz' }); cara(caraVej, 0, { boca: 'feliz' }); freno(0); vejiga(0.5, 0, 0); CEREBRO.position.x = CX - 1.2;
  PERRO.rotation.set(0, 0, 0); CAB_P.rotation.set(0, 0, 0); COLA.rotation.set(0, 0, 0); BADAJO.rotation.set(0, 0, 0); PLATO.visible = true; BOCA_P.scale.set(1.2, 0.5, 1);
}
function rp2(p, x, z, ry = 0, y = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); p.scale.setScalar(p.escala); p.cab.rotation.set(0, 0, 0); p.brazos.forEach(b => b.rotation.set(0, 0, 0)); p.piernas.forEach(b => b.rotation.set(0, 0, 0)); }
function enSala(cx, t) { luces(cx, 0); celulas(t, cx); scene.background = FONDO_ESTUDIO; }
// baile de «me hago»: piernas cruzadas, rebote, manos abajo
function aguanta(p, t, f = 1) { const s = Math.sin(t * 13); p.piernas[0].rotation.z = 0.22 * f; p.piernas[1].rotation.z = -0.22 * f; p.position.y += Math.abs(s) * 0.07 * f; p.rotation.z = s * 0.05 * f;
  brazo(p, 0, 0.25, -0.55 * f); p.cab.rotation.z = Math.sin(t * 6.5) * 0.1 * f; }
function urgencia(t, v, { x = 960, y0 = 1180, alto = 470, a = 1 } = {}) {
  if (a <= 0) return; v = clamp(v); ui.save(); ui.globalAlpha = a;
  ui.shadowColor = 'rgba(0,0,0,0.45)'; ui.shadowBlur = 20; rect(x - 40, y0 - alto - 10, 80, alto + 20, 40); ui.fillStyle = 'rgba(32,26,46,0.9)'; ui.fill(); ui.shadowColor = 'transparent';
  const col = v < 0.5 ? `rgb(${lerp(110, 255, v * 2)},220,90)` : `rgb(255,${lerp(220, 70, (v - 0.5) * 2)},70)`;
  const h = Math.max(24, (alto - 8) * v); rect(x - 28, y0 - h + 2, 56, h - 4, 28); ui.fillStyle = col; ui.shadowColor = col; ui.shadowBlur = v > 0.85 ? 30 + 20 * Math.sin(t * 16) : 10; ui.fill(); ui.shadowBlur = 0;
  ui.font = '800 30px Poppins'; ui.fillStyle = '#ffffff'; ui.textAlign = 'center'; ui.letterSpacing = '3px'; ui.fillText('URGENCIA', x - 8, y0 + 50); ui.letterSpacing = '0px'; ui.restore();
}
function globoP(t, t0, texto, P, { hasta = 1e9, color = '#2a2438', tam = 64 } = {}) {
  if (t < t0 || t > hasta) return; let [x, y] = pantalla(P); const k = prog(t, t0, t0 + 0.25), esc = lerp(0.5, 1, rebote(k));
  ui.font = `800 ${tam}px Poppins`; const w = ui.measureText(texto).width + 70, h = tam * 1.6; x = clamp(x, w / 2 + 24, W - w / 2 - 24); y = clamp(y, 700, 1250);
  ui.save(); ui.translate(x, y - h / 2 - 20); ui.scale(esc, esc); ui.globalAlpha = clamp(k * 3); ui.shadowColor = 'rgba(30,10,40,0.4)'; ui.shadowBlur = 24; ui.shadowOffsetY = 8; ui.fillStyle = '#ffffff';
  rect(-w / 2, -h / 2, w, h, h / 2.4); ui.fill(); ui.beginPath(); ui.moveTo(-18, h / 2 - 4); ui.lineTo(0, h / 2 + 26); ui.lineTo(18, h / 2 - 4); ui.fill();
  ui.shadowColor = 'transparent'; ui.fillStyle = color; ui.textAlign = 'center'; ui.textBaseline = 'middle'; ui.fillText(texto, 0, 4); ui.restore();
}
function babas(t, t0, P) { if (t < t0) return; const [x, y] = pantalla(P); for (let i = 0; i < 4; i++) { const u = ((t - t0) * 1.1 + i / 4) % 1; ui.save(); ui.globalAlpha = Math.sin(u * PI); ui.fillStyle = '#9fe0ff'; ui.beginPath(); ui.ellipse(x + (i - 1.5) * 14, y + u * 140, 9, 14, 0, 0, 7); ui.fill(); ui.restore(); } }
function ondasCampana(t, t0, P) { if (t < t0) return; const [x, y] = pantalla(P); for (let i = 0; i < 3; i++) { const u = ((t - t0) * 1.6 + i / 3) % 1; ui.save(); ui.globalAlpha = 1 - u; ui.strokeStyle = AMA; ui.lineWidth = 10; ui.lineCap = 'round';
  [-1, 1].forEach(s => { ui.beginPath(); ui.arc(x, y, 60 + u * 140, s > 0 ? -0.6 : PI - 0.6 + 0.0, s > 0 ? 0.6 : PI + 0.6); ui.stroke(); }); ui.restore(); } }
function fotoPuerta(t, t0, cx, cy, s = 1) { if (t < t0) return; const k = prog(t, t0, t0 + 0.3), e = lerp(0.5, 1, rebote(k)) * s; ui.save(); ui.translate(cx, cy); ui.rotate(-0.06); ui.scale(e, e); ui.globalAlpha = clamp(k * 3);
  ui.shadowColor = 'rgba(0,0,0,0.5)'; ui.shadowBlur = 30; ui.fillStyle = '#ffffff'; ui.fillRect(-170, -210, 340, 400); ui.shadowColor = 'transparent'; ui.fillStyle = '#e8a07a'; ui.fillRect(-150, -190, 300, 300);
  ui.fillStyle = '#6b3f22'; ui.fillRect(-62, -120, 124, 230); ui.fillStyle = '#a8673a'; ui.fillRect(-52, -110, 104, 220); ui.fillStyle = '#ffd35a'; ui.beginPath(); ui.arc(30, 0, 9, 0, 7); ui.fill();
  ui.fillStyle = '#2a2438'; ui.font = '800 34px Poppins'; ui.textAlign = 'center'; ui.fillText('TU PUERTA', 0, 160); ui.restore(); }
// toma del primer y último cuadro: el protagonista en su puerta, aguantando
const P0 = [[1.3, 1.75, 8.8], [0.5, 1.2, 0.3], 40];
function enPuerta(t, fase, k = 0) { PJ.position.set(0.95, 0, 0.75); PJ.rotation.set(0, -0.28, 0); aguanta(PJ, fase, 1); C(PJ, { boca: 'recta', cejas: 1, ojos: 1.15 }); brazo(PJ, 1, 0.35, -0.9); LLAVE.visible = true;
  camara([lerp(P0[0][0], 1.0, k), lerp(P0[0][1], 1.65, k), lerp(P0[0][2], 7.8, k)], P0[1], P0[2]); }
const ESCENAS = [
  { desde: 0, nombre: '1 · En la puerta, a punto', dibuja(t, a) { enPuerta(t, t, suave(prog(t, 0, a.fin)));
      pildora(t, 0.35, [['¿POR QUÉ', BLANCO, 62], ['JUSTO AL LLEGAR?', AMA, 62]], { cy: 400 }); urgencia(t, 0.86 + 0.05 * Math.sin(t * 9)); } },
  { desde: 1, nombre: '2 · Una hora aguantando', dibuja(t, a) { const k = prog(t, a.ini, a.fin), x = lerp(-6.5, -2.2, k); PJ.position.set(x, 0, 1.0); PJ.rotation.y = PI / 2; camina(PJ, t, 0.8); C(PJ, { boca: 'feliz' });
      camara([x + 0.4, 1.7, 8.4], [x + 0.6, 1.15, 0.4], 40); contador(t, L(1).ini + 0.1, { a: '1 HORA', etiqueta: 'AGUANTANDO', color: VERDE, cy: 430 }); urgencia(t, 0.3 + 0.03 * Math.sin(t * 3)); } },
  { desde: 2, nombre: '3 · Saca la llave y explota', dibuja(t, a) { const k = prog(t, a.ini, a.fin), sube = suave(prog(t, L(2).ini + 1.4, L(2).ini + 1.9));
      PJ.position.set(0.95, 0, 0.75); PJ.rotation.y = -0.28; LLAVE.visible = t > L(2).ini + 0.5; brazo(PJ, 1, 0.35, -0.9 * suave(prog(t, L(2).ini + 0.2, L(2).ini + 0.7)));
      if (sube > 0.3) { aguanta(PJ, t, sube); C(PJ, { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 }); } else C(PJ, { boca: 'feliz' });
      camara([lerp(1.4, 1.0, k), 1.7, lerp(8.4, 7.4, k)], [0.6, 1.2, 0.3], 40); urgencia(t, lerp(0.3, 0.97, sube) + 0.02 * Math.sin(t * 12));
      if (sube > 0.5) pildora(t, L(2).ini + 1.6, [['¡YA NO', BLANCO, 84], ['PUEDO MÁS!', ROJO, 84]], { cy: 420 }); } },
  { desde: 3, nombre: '4 · Tiene nombre', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); enPuerta(t, t); camara([lerp(2.4, 2.0, k), lerp(1.6, 1.45, k), lerp(4.4, 3.8, k)], [0.55, 1.2, 0.2], 40);
      pildora(t, L(3).ini + 0.2, [['NO ES', BLANCO, 70], ['CASUALIDAD', AMA, 70]], { cy: 400, hasta: L(4).ini - 0.05 });
      pildora(t, L(4).ini, [['SÍNDROME DE LA', BLANCO, 66]], { cy: 360 }); pildora(t, L(4).ini + 0.35, [['LLAVE EN LA PUERTA', AMA, 70]], { cy: 480 }); urgencia(t, 0.9); } },
  { desde: 5, nombre: '5 · Dentro de tu cabeza (zoom)', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); enPuerta(t, t); const cab = cabeza3D(PJ, -0.3);
      camara([lerp(1.3, cab.x + 0.05, k), lerp(1.7, cab.y + 0.02, k), lerp(7.0, cab.z + 0.45, k)], [cab.x, cab.y, cab.z], lerp(40, 30, k));
      pildora(t, L(5).ini + 0.25, [['DENTRO DE', BLANCO, 70], ['TU CABEZA', AMA, 70]], { cy: 400 }); } },
  { desde: 6, nombre: '6 · La vejiga pide permiso', dibuja(t, a) { enSala(VX, t); const k = prog(t, a.ini, a.fin); vejiga(0.55, 0, t);
      C(caraVej, t > L(7).ini ? { boca: 'o', alza: 1 } : { boca: 'feliz' }); const p = OBR[1]; rp(p, VX + 1.25, 1.35, -0.6); C(p, { boca: 'feliz' }); brazo(p, 0, 0.3, -1.0);
      camara([VX + lerp(0.6, 0.3, k), 2.6, lerp(10.2, 9.4, k)], [VX + 0.3, 1.7, 0.3], 44);
      pildora(t, L(6).ini + 0.1, [['TU', BLANCO, 72], ['VEJIGA', AMA, 72]], { cy: 400, hasta: L(7).ini - 0.05 });
      pildora(t, L(7).ini, [['PIDE', BLANCO, 72], ['PERMISO', AMA, 72]], { cy: 400 }); globoP(t, L(7).ini + 0.4, '¿PUEDO?', new THREE.Vector3(VX, 3.7, 0.5)); } },
  { desde: 8, nombre: '7 · El freno puesto', dibuja(t, a) { enSala(CX, t); const k = prog(t, a.ini, a.fin); freno(0); C(caraCer, { boca: 'recta', cejas: -0.6 });
      const p = OBR[0]; rp(p, CX + 1.6, 1.85, PI); brazo(p, 0, 0.2, -2.3); brazo(p, 1, 0.2, -2.3); p.rotation.x = -0.12; C(p, { boca: 'recta', cejas: -1 });
      camara([CX + lerp(0.9, 0.5, k), 2.9, lerp(11.2, 10.4, k)], [CX + 0.2, 2.0, 0.6], 44); pildora(t, L(8).ini + 0.2, [['FRENO', ROJO, 80], ['PUESTO', BLANCO, 80]], { cy: 400 });
      globoP(t, L(8).ini + 0.5, '¡TODAVÍA NO!', new THREE.Vector3(CX - 1.2, 4.1, 0.4), { tam: 56 }); } },
  { desde: 9, nombre: '8 · CTA sígueme', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(-2.6, 0, 1.2); PJ.rotation.y = 0.1; saluda(PJ, t); C(PJ, { boca: 'feliz', habla: t < L(9).fin - 0.2 });
      camara([-2.6 + lerp(-0.3, 0.2, k), 1.8, lerp(7.8, 7.0, k)], [-2.6, 1.3, 0.4], 40);
      pildora(t, L(9).ini + 0.05, [['SÍGUEME', AMA, 110]], { cy: 380 }); pildora(t, L(9).ini + 1.6, [['LO QUE VIENE', BLANCO, 62], ['ES MEJOR', VERDE, 62]], { cy: 1240 }); } },
  { desde: 10, nombre: '9 · Pavlov', dibuja(t, a) { luces(PVX, 0); scene.background = FONDO_ESTUDIO; const k = prog(t, a.ini, a.fin); COLA.rotation.z = 0.6 + Math.sin(t * 14) * 0.35;
      const suena = t > L(11).ini && (t < L(11).ini + 1.2 || t > L(12).ini + 0.2); if (suena) BADAJO.rotation.z = Math.sin(t * 22) * 0.35;
      PLATO.visible = t > L(11).ini + 1.0 && t < L(12).ini; if (PLATO.visible) { CAB_P.rotation.z = -0.35; }
      if (t > L(12).ini + 0.6) { CAB_P.rotation.z = 0.15 * Math.sin(t * 2); BOCA_P.scale.set(1.2, 1.2, 1); }
      camara([PVX + lerp(0.8, 0.5, k), 2.3, lerp(10.0, 9.2, k)], [PVX + 0.5, 1.2, 0], 42);
      pildora(t, L(10).ini + 0.1, [['EL PERRO DE', BLANCO, 66], ['PAVLOV', AMA, 66]], { cy: 400, hasta: L(12).ini + 0.5 });
      if (suena) ondasCampana(t, L(11).ini, new THREE.Vector3(PVX + 0.9, 2.3, -0.3)); babas(t, L(12).ini + 0.8, new THREE.Vector3(PVX + 0.78, 0.95, 0.35));
      pildora(t, L(12).ini + 0.6, [['REFLEJO', AMA, 70], ['CONDICIONADO', BLANCO, 70]], { cy: 400 }); } },
  { desde: 13, nombre: '10 · Puerta, baño, años', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA;
      const per = 2.4, u = ((t - a.ini) % per) / per, x = lerp(HX - 2.3, HX + 2.0, suave(clamp(u * 1.4))); PJ.position.set(x, 0, 0.9); PJ.rotation.y = PI / 2; if (u < 0.72) { camina(PJ, t, 1.2); aguanta(PJ, t, 0.4); C(PJ, { boca: 'o', cejas: 1 }); } else C(PJ, { boca: 'feliz', alza: 0.5 });
      camara([lerp(HX - 0.6, x, 0.6), 2.0, 8.6], [lerp(HX - 0.6, x, 0.6), 1.2, 0.4], 42); const anios = Math.min(10, 1 + Math.floor((t - L(14).ini) / per * 1.6));
      if (t < L(14).ini) pildora(t, L(13).ini + 0.1, [['A TI', BLANCO, 80], ['TAMBIÉN', AMA, 80]], { cy: 400 });
      else if (t < L(16).ini) contador(t, L(14).ini, { a: anios + (anios > 1 ? ' AÑOS' : ' AÑO'), etiqueta: 'PUERTA → BAÑO', color: AMA, cy: 430 });
      else pildora(t, L(16).ini + 0.3, [['PUERTA', BLANCO, 90], ['=', AMA, 90], ['BAÑO', AMA, 90]], { cy: 430 });
      if (t > L(15).ini && t < L(16).ini) pildora(t, L(15).ini, [[u < 0.5 ? 'PUERTA' : 'BAÑO', u < 0.5 ? BLANCO : AMA, 64]], { cy: 640 }); } },
  { desde: 17, nombre: '11 · Ve la puerta: suelta el freno', dibuja(t, a) {
      if (t < L(19).ini - 0.06) { enSala(CX, t); const k = prog(t, a.ini, L(19).ini), suelta = suave(prog(t, L(18).ini + 0.1, L(18).ini + 0.6)); freno(suelta);
        const p = OBR[0]; rp(p, CX + 1.6, 1.95, PI); brazo(p, 0, 0.2, -2.3 + suelta * 0.9); brazo(p, 1, 0.2, -2.3 + suelta * 0.9); C(p, suelta > 0.5 ? { boca: 'o', alza: 1 } : { boca: 'recta' });
        C(caraCer, suelta > 0.5 ? { boca: 'o', alza: 1, ojos: 1.2 } : { boca: 'feliz', alza: 0.5 }); camara([CX + lerp(0.9, 0.5, k), 2.9, lerp(11.0, 10.2, k)], [CX + 0.2, 2.0, 0.6], 44);
        fotoPuerta(t, L(17).ini + 0.2, 300, 560, 0.75); if (suelta > 0.3) pildora(t, L(18).ini + 0.3, [['FRENO', BLANCO, 76], ['SUELTO', ROJO, 76]], { cy: 400 }); }
      else { enSala(VX, t); const k = prog(t, L(19).ini, a.fin), ap = suave(prog(t, L(19).ini, L(19).ini + 0.5)); vejiga(0.75, ap, t); C(caraVej, { boca: 'o', cejas: 1, alza: 1, ojos: 1.3 }); VEJIGA.position.x = VX + Math.sin(t * 40) * 0.03 * ap;
        camara([VX + lerp(0.3, 0.1, k), 2.5, lerp(9.6, 8.8, k)], [VX + 0.2, 1.8, 0.3], 44); alarmaUI(t, 0.7 * ap); pildora(t, L(19).ini + 0.3, [['SE', BLANCO, 80], ['APRIETA', ROJO, 80]], { cy: 400 }); urgencia(t, 0.97); } } },
  { desde: 20, nombre: '12 · Escáner en Pittsburgh', dibuja(t, a) { luces(EX, 0); scene.background = FONDO_ESTUDIO; const k = suave(prog(t, a.ini, a.fin)), entra = suave(prog(t, a.ini, a.ini + 1.6));
      const p = PACIENTE; p.visible = true; p.rotation.set(-PI / 2, 0, 0); p.position.set(EX, 1.3, lerp(3.4, 1.5, entra)); cara(p, t, { boca: 'recta' });
      camara([EX + lerp(4.0, 3.2, k), lerp(3.0, 2.7, k), lerp(8.6, 7.8, k)], [EX, 1.3, 0.6], 42);
      pildora(t, L(20).ini + 0.1, [['U. DE', BLANCO, 62], ['PITTSBURGH', AMA, 62]], { cy: 360 }); fotoPuerta(t, L(21).ini + 1.0, W / 2, 760);
      if (t > L(22).ini + 0.3) { destellos(t, L(22).ini + 0.3, new THREE.Vector3(EX, 1.3, -0.3), 12, 220); pildora(t, L(22).ini + 0.3, [['SE ACTIVA', BLANCO, 64], ['DISTINTO', AMA, 64]], { cy: 1240 }); } } },
  { desde: 23, nombre: '13 · El truco', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA; const k = suave(prog(t, a.ini, a.fin));
      PJ.position.set(HX - 0.9, 0, 1.0); PJ.rotation.y = 0.35; C(PJ, { boca: 'feliz', ojos: t > L(25).ini && t < L(25).ini + 1.0 ? 0.15 : 1 });
      if (t > L(25).ini + 0.8) { LLAVE_M.visible = true; LLAVE_M.position.set(HX - 0.6, 1.07, 0.5); LLAVE_M.rotation.set(-PI / 2, 0, 0.4); LLAVE_M.scale.setScalar(1.6); } else { LLAVE.visible = t > L(24).ini; brazo(PJ, 1, 0.2, -0.6); }
      const resp = t > L(25).ini && t < L(25).ini + 1.0; if (resp) { PJ.scale.set(1.04, 1.04, 1.04); brazo(PJ, 0, 0.5); brazo(PJ, 1, 0.5); }
      camara([HX + lerp(0.4, 0.0, k), 2.0, lerp(8.0, 7.2, k)], [HX - 0.5, 1.2, 0.5], 42);
      if (t < L(24).ini) pildora(t, L(23).ini + 0.1, [['ROMPE LA', BLANCO, 76], ['COSTUMBRE', AMA, 76]], { cy: 400 });
      else if (t < L(26).ini) lista(t, [[L(24).ini + 0.1, 'NO CORRAS AL BAÑO'], [L(25).ini + 0.1, 'RESPIRA'], [L(25).ini + 0.8, 'DEJA LAS LLAVES'], [L(25).ini + 1.6, 'GUARDA TUS COSAS']]);
      else pildora(t, L(26).ini + 0.2, [['PUERTA', BLANCO, 86], ['≠', ROJO, 86], ['BAÑO', AMA, 86]], { cy: 430 }); } },
  { desde: 27, nombre: '14 · Médico', dibuja(t, a) { luces(HX, 0); scene.background = FONDO_CASA; const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(HX - 0.9, 0, 1.0); PJ.rotation.y = 0.35; C(PJ, { boca: 'feliz' }); piensa(PJ, 0);
      camara([HX + lerp(0.0, -0.3, k), 2.0, lerp(7.2, 6.6, k)], [HX - 0.6, 1.3, 0.5], 42);
      pildora(t, L(27).ini + 0.1, [['¿TE PASA', BLANCO, 66], ['MUY SEGUIDO?', AMA, 66]], { cy: 380 }); pildora(t, L(27).ini + 1.1, [['CONSULTA', BLANCO, 66], ['A TU MÉDICO', VERDE, 66]], { cy: 510 }); } },
  { desde: 28, nombre: '15 · Día 1', dibuja(t, a) { const k = suave(prog(t, a.ini, a.fin)); PJ.position.set(-2.6, 0, 1.2); PJ.rotation.y = 0.1; celebra(PJ, t); C(PJ, { boca: 'o', alza: 1 });
      camara([-2.6 + lerp(0.3, -0.2, k), 1.8, lerp(7.8, 7.0, k)], [-2.6, 1.35, 0.4], 40);
      contador(t, a.ini + 0.1, { a: 'DÍA 1', etiqueta: 'DENTRO DE TU CUERPO', color: AMA, cy: 430 }); confeti(t, a.ini + 0.15); } },
  { desde: 29, nombre: '16 · Sígueme y vuelve a la puerta (loop)', dibuja(t, a) { const fase = t - DUR, k = 1 - suave(prog(t, a.ini, DUR - 0.25)); enPuerta(t, fase, k);
      const fuera = 1 - prog(t, L(29).fin - 0.2, L(29).fin + 0.25); if (fuera > 0) { ui.save(); ui.globalAlpha = fuera; pildora(t, L(29).ini + 0.05, [['SÍGUEME', AMA, 100]], { cy: 400 }); ui.restore(); }
      urgencia(fase, 0.86 + 0.05 * Math.sin(fase * 9), { a: prog(t, a.ini, a.ini + 0.6) }); } },
];
