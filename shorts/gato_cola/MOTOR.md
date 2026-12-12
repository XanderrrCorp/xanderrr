# motor.js: guía rápida (`window.M`, canvas 2D 1080×1920)

Se carga como script clásico antes de `film.js`. Todo es determinista (sin `Math.random`) y todo lo caro se cachea (`M.cache`, `M.fondo`).
`window.cuadro(t)` en film.js debe ser función pura del tiempo.

## Básico
- `M.camara(ctx, {x,y,z})` / `M.sinCamara(ctx)`: cámara (centro del mundo en pantalla y zoom). `M.plano(t, [[t0,{x,y,z}],[t1,…]])` interpola.
- `M.fondo(clave, w, h, dibuja(c,R), {blur, niebla})`: fondo pintado una vez, desenfocado y cacheado. `M.pintaFondo(ctx, f, cam, paralaje=0.6)`.
- `M.prepararSubs(T, SUBS)` y `M.subtitulos(ctx, trozos, t)`: karaoke con `*clave*`. `M.tarjetaSeguir`, `M.marca`, `M.vineta`, `M.destello`, `M.recuerdo`.
- Efectos: `M.rayosX(ctx, x, y, r, aparicion, (c, r) => …)`, `M.neon`, `M.humo`, `M.huella`, `M.resaltar`, `M.flecha`, `M.ondas`, `M.corazon`.
- Gatos: `M.gato`, `M.gatoFrente`, `M.cabezaFrente/Perfil`, `M.PELAJES`, `M.EXPR` (sin cambios de interfaz).
- Pelo del borde de los pelajes: `M.BORDE = {largo, paso, contraste, reparto, densidad, zonas}`. Hoy el borde es suave, con pocos pelitos finos (como la referencia). Para el look erizado de antes: `{largo:1, paso:1, contraste:1, reparto:[0.72,0.88], densidad:1, zonas:1}` antes del primer dibujo (las piezas se cachean).

## Personas
```js
const ana = M.gente({ tipo: 'mujer',            // 'hombre' | 'mujer' | 'nino' | 'nina'
  piel: 'canela',                                // clara | canela | trigueña | morena | oscura | muy_oscura | '#hex'
  pelo: { tipo: 'largo', color: 'castaño' },     // corto | largo | coleta | rizado | rapado | calvo; negro | castaño | castaño_claro | rubio | pelirrojo | canoso | '#hex'
  ropa: { tipo: 'sueter', color: '#c0564a' },    // camiseta | sueter | camisa | pijama | vestido | tirantes
  pantalon: { tipo: 'largo', color: '#34405e' }, // largo | corto
  zapatos: '#f1f1f4', ojos: '#5b3a22', barba: false, gafas: false });
M.humano(ctx, ana, pose, t)   // devuelve puntos de mundo: {cabeza, manoDer, manoIzq, pieDer, pieIzq, cadera}
```
Unidades: adulto ≈ 1070 u de alto (`q.alto`), niño ≈ 690 u. Origen = suelo entre los pies. Con `s: 1` y cámara z=1, 1 u = 1 px.

`pose`:
| campo | valores |
|---|---|
| `x, y` | posición del suelo (mundo) |
| `s`, `dir` | escala; `dir: -1` voltea (en perfil mira a la izquierda) |
| `vista` | `'frente'` (por defecto), `'perfil'`, `'34'` |
| `expr` | nombre de `M.EXPRH` o objeto: `normal, feliz, sonrisa, sorpresa, asco, dormido, estornudo, escalofrio, triste, enojado, pensativo`. Se mezclan: `M.mezclaExpr(M.EXPRH.normal, M.EXPRH.estornudo, k)`. Parpadeo automático. `escalofrio` tiembla solo; `estornudo` echa la cabeza atrás. |
| `brazos` | `reposo, saludar, señalar, cara (manos a la cara), rascarse, sostener, cruzados, abrazarse, estirar, jarras`. `saludar/señalar/sostener/rascarse` usan el brazo `der` (el otro queda en reposo). Por brazo: `{der: 'saludar', izq: 'jarras'}` o a mano: `{der: {mano: [x, y], codo: [dx, dy], tipo: 'abierta', escorzo: [1, 1]}}` (mano relativa al hombro; en frente x positiva = hacia afuera, en perfil = hacia delante). En perfil `der` es el brazo cercano. |
| `paso, fase` | caminar (perfil o 34): `paso` 0..1 amplitud, `fase` avanza ~TAU por zancada doble. Velocidad que no patina: `x += (fase/TAU) * 0.54*(q.muslo+q.pierna)*s*2*paso` aprox; en la práctica `fase = t*7` con `x = x0 + t*200*s`. Los brazos se balancean solos si `brazos` es `reposo`/vacío. |
| `sentado` | `true`: el asiento queda en `puntos.cadera` (dibuja la silla/sofá antes, a esa altura) |
| `acostado` | `true`: cuerpo girado, cadera en (x,y), cabeza a la izquierda (`dir:-1` a la derecha). Úsalo con `M.cama`. |
| `cabezaRot`, `mira: [mx, my]` | giro de cabeza (rad) y dirección de la mirada (-1..1) |
| `objeto(ctx, q)` | se dibuja en la mano `der` cuando la pose es `sostener` (coordenadas: centro de la mano, sin giro) |

Mejor combinación de vistas: `cara`, `rascarse`, `cruzados`, `abrazarse`, `estirar` se leen mejor de frente; caminar en `perfil` o `34`.

Encuadres: `M.encuadre(q, pose, 'entero' | 'medio' | 'cara', {dx, dy})` → `{x,y,z}` listo para `M.camara`/`M.plano`.
Avatar para la tarjeta: `M.tarjetaSeguir(ctx, t, {…, avatar: M.avatarHumano(ana, 'sonrisa')})`.

## Escenarios y anatomía
- `M.ESC.dormitorio()`, `.bano()`, `.calle()`, `.concierto()`: fondos 1600×2300 desenfocados y cacheados (suelo ≈ y 1650; cámara típica `{x:800, y:1250, z:1}`). `M.ESC.calle({clave:'b'})` da una variante aleatoria distinta.
- `M.cama(ctx, x, y, {ancho, col, manta, sabana, cubre}, () => M.humano(…acostado…))`: cama de lado nítida; la persona va entre colchón y manta.
- `M.ANAT.cerebro | piel | nervio | ojo | nariz | mano (c, r, t, opciones)`: dibujos de neón para dentro de `M.rayosX`. `piel` acepta `{erizado: 0..1}` (vello que se levanta + músculo erector que se contrae).

## Ejemplos
```js
const leo = M.gente({ tipo: 'hombre', piel: 'morena', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'camiseta', color: '#3f7f86' }, barba: true });

// 1) Persona caminando por la calle (perfil), cámara que la sigue
const CALLE = M.ESC.calle();
function tomaCaminar(t, k) {               // k = segundos desde el inicio de la toma
  const pose = { x: 300 + k * 190, y: 1820, s: 0.95, vista: 'perfil', paso: 1, fase: k * 7, expr: 'sonrisa' };
  const cam = M.encuadre(leo, pose, 'entero', { dx: 60 });
  M.pintaFondo(ui, CALLE, cam); M.camara(ui, cam); M.humano(ui, leo, pose, t); M.sinCamara(ui);
}

// 2) Primer plano de cara: de normal a estornudo
function tomaCara(t, k) {
  const pose = { x: 800, y: 1800, expr: M.mezclaExpr(M.EXPRH.normal, M.EXPRH.estornudo, M.suave(M.prog(k, 0.3, 1.4))), brazos: k > 1.2 ? 'cara' : 'reposo' };
  const cam = M.encuadre(leo, pose, 'cara'); cam.z *= 1 + k * 0.02;       // zoom lento
  M.pintaFondo(ui, M.ESC.bano(), cam); M.camara(ui, cam); M.humano(ui, leo, pose, t); M.sinCamara(ui);
}

// 3) Rayos X sobre el brazo: piel de gallina
function tomaRayos(t, k) {
  const pose = { x: 760, y: 1800, brazos: 'abrazarse', expr: 'escalofrio' }, cam = M.encuadre(leo, pose, 'medio');
  M.pintaFondo(ui, M.ESC.dormitorio(), cam); M.camara(ui, cam); M.humano(ui, leo, pose, t); M.sinCamara(ui);
  // el círculo va en coordenadas de pantalla (después de sinCamara) para que no se salga del cuadro con el zoom
  M.rayosX(ui, 720, 1180, 250, M.prog(k, 0.2, 0.6), (c, r) => M.ANAT.piel(c, r, t, { erizado: M.prog(k, 0.8, 1.6) }));
}
```
Revisa siempre con `./foto.sh hoja.jpg t1 t2 …` y mira la hoja con Read.
