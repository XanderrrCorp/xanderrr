"""Arma film.js: piezas comunes de la plantilla 2D (comun.js) + partes/subs.js + partes/escenas.js.  Uso: python3 arma.py"""
import pathlib
A = pathlib.Path(__file__).parent
c = (A / "partes/comun.js").read_text()
c = c.replace("//@SUBS@", (A / "partes/subs.js").read_text().strip())
c = c.replace("//@ESCENAS@", (A / "partes/escenas.js").read_text().strip())
(A / "film.js").write_text(c)
print("film.js", len(c))
