const { W, H, clamp, lerp, prog, suave, rebote } = M, PI = Math.PI, TAU = PI * 2;
const T = await (await fetch('/out/tiempos.json')).json();
const L = i => T.lineas[i], DUR = T.dur;
const cv = document.getElementById('ui'), ui = cv.getContext('2d'); document.getElementById('gl').style.display = 'none';
const LU = M.gente({ tipo: 'hombre', piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'pijama', color: '#4f6fb0' }, pantalon: { tipo: 'largo', color: '#3b4f86' } });
window.cuadro = t => {
  M.sinCamara(ui); ui.clearRect(0, 0, W, H);
  const f = M.ESC.dormitorio(), cam = t < 1 ? { x: 800, y: 1300, z: 1 } : t < 2 ? { x: 800, y: 1350, z: 1.6 } : { x: 700, y: 1250, z: 2.4 };
  M.pintaFondo(ui, f, cam); M.camara(ui, cam);
  M.cama(ui, 800, 1480, { cubre: 0.62, manta: '#c9774f' }, () => M.humano(ui, LU, { x: 850, y: 1420, s: 0.8, acostado: true, vista: t<1?'perfil':'34', expr: t < 2 ? 'dormido' : 'sorpresa' }, t));
  M.sinCamara(ui);
};
await document.fonts.load('700 62px Poppins');
window.listo = true;
