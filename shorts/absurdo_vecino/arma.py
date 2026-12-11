# arma.py <carpeta> : film.js = motor de cuerpo_dia1 + partes propias (mundo.js, subs.js, escenas.js)
import sys, pathlib
src = pathlib.Path('/home/user/xanderrr/shorts/cuerpo_dia1/film.js').read_text().split('\n')
S = lambda a, b: '\n'.join(src[a - 1:b])
d = pathlib.Path(sys.argv[1]); P = lambda n: (d / 'partes' / n).read_text()
out = [P('cabecera.js'), S(4, 103), S(105, 105), S(107, 107), S(108, 129), S(138, 161), S(228, 247),
       P('mundo.js'), S(266, 269), P('subs.js'), S(279, 407), S(410, 412), P('escenas.js'),
       "ESCENAS.forEach(e => { e.ini = e.desde === 0 ? 0 : Math.round((L(e.desde).ini - 0.07) * 30) / 30; });",
       "ESCENAS.forEach((e, i) => { e.fin = ESCENAS[i + 1] ? ESCENAS[i + 1].ini : T.dur; });",
       "window.ESCENAS = ESCENAS.map(e => ({ nombre: e.nombre, ini: e.ini, fin: e.fin }));", S(589, 595), S(597, 601)]
(d / 'film.js').write_text('\n'.join(out) + '\n')
