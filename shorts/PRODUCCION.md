# Cómo se produce y programa un short de la página Xanderrr

Videos verticales 1080x1920 a 30 fps para la página de Facebook Xanderrr. Cada video es una carpeta en `shorts/`; se renderiza con three.js / canvas 2D dentro de Chromium (Playwright) y se programa con la API de Facebook.

## Estilo actual (desde el 13 de diciembre de 2026): ilustración pintada con código

Manda sobre las reglas viejas cuando chocan. Referencia y motor: `gato_cola/` (`motor.js` = `window.M`, cargado en index.html antes de film.js).
- Visual: personajes articulados con degradados, pelo/textura en trazos y caras expresivas; fondos acogedores desenfocados; cambio de toma cada 2-3 s; círculo de rayos X, humo/neón, contorno amarillo punteado con flechas; subtítulos karaoke arriba con recuadro amarillo; tarjeta Seguir → Siguiendo con corazones.
- Guion (~110-130 palabras, ~45 s, tono tranquilo y explicativo): gancho "Si [situación visible]… no es [lo obvio]: es [lo sorprendente]" → "Se llama ___" → "Es que…" (mecanismo con detalles dibujables) → algo que te toca a ti → comparación → "¿Cómo sabes que…?" (opcional) → "Así que no es X, es Y" → un solo CTA al final ("Sígueme para…") que empalma con la primera frase (loop).
- "Día 1" solo como texto pequeño en pantalla los primeros segundos, no en la voz. Sin CTA a la mitad.
- Temas siempre distintos entre sí y a lo ya publicado.

## Reglas de contenido (anteriores) (todas obligatorias)

- **Gancho en el primer segundo**: pregunta o situación que la gente reconoce; nada de "hola".
- **"Día 1"**: todos los videos dicen "Día uno …" (nunca otro número) en el CTA de la mitad.
- **CTA de seguir**: uno a la mitad ("Sígueme, que falta lo mejor…") y otro al final ("Comenta … y sígueme"). Si no se pide, la gente no sigue.
- **Loop**: la última frase queda abierta y empalma con la primera ("…y la próxima vez que X, pregúntate:" → vuelve el gancho). El último cuadro debe ser casi igual al primero (diferencia media < 2 en escala de grises).
- **Escenas variadas**: cada video con escenarios propios (no repetir la misma cama, el mismo panel de estrellas ni las mismas tomas). Cámara siempre en movimiento suave; cambiar de lugar cada 3-6 s.
- **Datos verificados**: cada cifra o estudio se comprueba en una fuente (WebSearch/WebFetch) antes de grabar la voz. Si no se puede comprobar, se dice sin cifra o se quita. En salud: nada de consejos médicos más allá de "consulta al veterinario/médico".
- **Título**: una línea, título + emojis + 5-7 hashtags. Se guarda en `out/<Nombre>.txt`.
- Español latino neutro, frases cortas, tú.

## Plantillas (copiar la carpeta entera y reescribir guion/escenas)

| Formato | Plantilla | Motor |
|---|---|---|
| Mascotas 3D cálido (perro) | `perro_bano` (tiene sala con puerta, ventana, sofá) o `perro_solo` | three.js: `perroConMano`, `TOMAS`, `sala()`, `soloPanel`, `tarjeta`, `pildora`, `contador`, `barras`, `huella`, `chispas`, `PLATO` |
| Mascotas 3D cálido (gato) | `gato_dia1` | igual, con modelo de gato (variable `PERRO`) |
| Cuerpo 2D | `cuerpo_almuerzo`, `cuerpo_alarma` | canvas 2D: `camara()`, `ESCENAS[{desde,nombre,dibuja}]`, `SUBS` con `*clave*` |
| Cuerpo 3D juguete | `cuerpo_bano` (con `arma.py` y `partes/`) | motor de `cuerpo_dia1` |
| Humor absurdo 3D | `absurdo_galleta`, `absurdo_jefe` (`arma.py .` arma `film.js` desde `partes/`) | personas de juguete `persona()`, `cara()`, `brazo()`, mundos con `caja/esfera/cilindro` |
| Psicología 2D morada | `mente_perdon`, `mente_descanso` | canvas 2D, `persona()` sin cara (con `paso` para caminar), `globo`, `pildora`, `contador`, `seguir`, `comentario` |

`node_modules` en cada carpeta es un enlace simbólico; `cp -a` lo conserva.

## Pasos

1. `cp -a plantilla nueva && cd nueva && rm -rf out voz && mkdir out voz`.
2. Escribir `guion.txt` (una frase por línea, 15-25 líneas). Duración objetivo: mascotas 70-90 s, cuerpo 60-70 s, psicología 60-70 s, absurdo 30-40 s.
3. Voz: `python3 voz.py 0.95` (mascotas) o `python3 voz.py 1.0`. Ojo: `voz.py` guarda cada línea en `voz/NN_vel.mp3` por número de línea; si cambias el guion, borra los mp3 de las líneas cambiadas (o todo `voz/`). Si MiniMax responde límite por minuto (varios videos a la vez), reintenta con esperas de 20 s. Escribe `out/voz.wav` y `out/tiempos.json` (lee `out/voz.log`). La voz es la voz clonada del usuario en MiniMax (el proxy pone la clave).
4. Fijar `dur` en `out/tiempos.json`: fin de la última línea + ~1 s, con `dur*30` divisible por el número de partes del render.
5. Reescribir las escenas en `film.js` (o `partes/escenas.js` + `python3 arma.py .`), los subtítulos (`SUBS`/`CLAVE`/`NUM`), y el sonido (`CORTES` y `campana` en `sonido.py`, o `sonido.json` `{"cortes":[...],"cta":[...]}`). `node --check film.js`.
6. Revisar cuadros: `./foto.sh /ruta/hoja.jpg t1 t2 t3 …` (hasta 6 tiempos por hoja) y mirarlos con Read. Corregir solapes, textos tapados, personajes fuera de cuadro, cámara dentro de objetos.
7. Sonido: `python3 sonido.py` → `out/mezcla.wav`.
8. Render en 2 partes, con prioridad baja (la máquina tiene 4 núcleos y se comparte):
   `nice -n 10 node render.mjs 0 MITAD out/q0.mp4 > out/q0.log 2>&1 &` y `nice -n 10 node render.mjs MITAD DUR out/q1.mp4 > out/q1.log 2>&1 &`. Esperar con `wait` o vigilando los PID con `kill -0` (no `pgrep` con `\|`).
9. Unir: `./final.sh . Nombre` (desde la carpeta del video) → `out/Nombre.mp4` a -14 LUFS.
10. Comprobar el loop (primer vs último cuadro) y hacer una hoja de contacto del video final; mirarla.
11. Programar: desde `shorts/`, `./publicar.sh carpeta/out/Nombre.mp4 "$(cat carpeta/out/Nombre.txt)" "AAAA-MM-DD HH:MM"` (hora de Bogotá). Guardar el id que devuelve. Nunca publicar un video que no pasó los pasos 6 y 10.

No hacer commits (los hace la sesión principal) y no tocar carpetas de otros videos.
