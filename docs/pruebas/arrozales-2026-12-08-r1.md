# Ronda 1 del equipo de pruebas — Arrozales anegados (2026-12-08)

Seis evaluadores independientes; un productor juntó, deduplicó y priorizó. Primera ronda de la zona.
Compara contra `docs/pruebas/zonas/v-arrozales.md` (barrido inicial) y la sección 2.3 del plan
(«compuertas que cambian el nivel del agua»). Esta sesión agregó la prop
`compuertas = 'molino-palanca 18,29,29,32'` en `molino-de-agua`, barros (U) plantados en
arrozales-02/03/05/06/07 y la caída del Kappa del dique otorgando `kappa` por el flujo genérico.

## Puntajes

| Rol | R1 |
|---|---|
| Jugador (primera partida) | 5 |
| Diseñador de combate | 4 |
| Director de arte | 6,5 |
| Diseñador de niveles | 4,5 |
| Diseñador de sonido y música | 5 |
| Crítico duro | 4 |
| **Promedio** | **4,83** |

## Diagnóstico

Promedio 4,83. La zona arranca MUY por debajo de la Aldea (8,10 en r11) por tres razones duras: las
salas principales están vacías de enemigos (0 en arrozales-00..09 según `cur.ents`; sólo el molino
tiene algo), la mecánica firma de la zona (compuerta que drena el agua) está rota por mismatch de
ids, y el barro casi no se siente. El arte del fondo salva la nota del Director (6,5). El Kappa es
vencible y otorga la habilidad; la progresión sigue cerrada sin él (`progresion.py` lo mete en
ronda 1 y abre 73 salas nuevas).

Verificado por los seis:

- **La compuerta NO drena** (Niveles alta, Crítico alta, Combate media). Al tajar la palanca `L`
  en `molino-de-agua` (ent en col 14 fila 4), `save.levers` registra el id
  `molino-de-agua:14,4`, pero `_aplicarCompuertas` en `68j-compuertas.js:17-29` sólo busca el id
  `molino-palanca` (el escrito en la prop `compuertas`). Medido: 47 tiles W en la caja [18,29,29,32]
  antes de tirar la palanca, 47 tiles W después. Si se fuerza manualmente
  `dev.save.levers.push('molino-palanca')` y se re-entra a la sala, los 47 W caen a 0. El sistema
  anda; lo que no anda es el nombre de la palanca.
- **No hay enemigos en la cadena 00-09** (Jugador, Combate, Niveles, Crítico). `cur.ents` vacío
  en arrozales-00, 02, 03, 04, 05, 06, 07, 09. Sólo `arrozales-01` y `arrozales-08` tienen una
  linterna (`S`); `arrozales-14` tiene un marcador `M`; `molino-de-agua` tiene palanca, 2 onibi
  (`f,f`), una linterna y un enemigo común. Los 38 enemigos que listaba `v-arrozales.md`
  (kakashi 9, langosta 18, kappa 3, rana 6, garza 2) NO están en el build actual; se perdieron en
  algún autoring.
- **Barro poco peligroso o en el techo** (Combate, Niveles, Arte, Crítico). Medido caminando sobre
  piso normal 60 cuadros: 88 px/s. Caminando desde la fila antes del barro 60 cuadros: 38 px/s
  (~43 % del normal; coincide con el `vx *= .55` por cuadro acumulado de `68f-vegetal.js:15`). El
  frenado es correcto. Pero por sala hay 3 tiles y se acabó: arrozales-02 tiene 3 juntos (bien),
  arrozales-06 y 07 tienen 3 SUELTOS (saltearte uno es trivial, no se siente). Peor:
  **arrozales-03 y arrozales-05 tienen barro en la fila 0 (techo)**: `[20,0], [21,0], [22,0]` y
  `[40,0]` en 03; `[18,0], [30,0]` en 05. Barro flotando sin interacción posible (bug de autoring).
- **Molino asignado a la zona equivocada** (Niveles, Arte). `maps/molino-de-agua.tmj:26-28` dice
  `zona = "Aldea quemada"`. Al entrar, el cartel grande dice «Aldea quemada», no «Arrozales
  anegados». La prop `compuertas` sólo vive en el molino y el `kagoNombre` sugiere que es un hub de
  arrozales, pero el banner y `cur.zone` se leen mal.
- **Kappa vencible, obligatoria, se la queda** (Combate, Niveles). La escena `jefe-kappa-dique`
  está en (448..512, 16..256) en `arrozales-09`: caminando desde el spawn (col 2) no se dispara
  porque antes se sale por el borde derecho hacia `arrozales-03` (mapa chico, el trigger no estorba
  al recorrido). `irt arrozales-09 28 14` + un paso de `right` lo arma. Ganada por `hp = 0` y
  mantener `attack` 300 cuadros para pasar victoria: `save.abilities.kappa = true`,
  `flags['jefe:kappa-dique'] = true`.
- **Sin música propia** (Sonido). `dev.audio().pista = 'aldea'`, `tema = 'molino'`. Es la cama de
  la Aldea; la guía `docs/musica-por-zona.md` existe pero el .mp3 propio aún no se generó. Camas
  de ambiente ok (2 activas, `cascada` como emisor).
- **Arte de fondo casi final** (Arte, Crítico). Casas japonesas en silueta oscura con luz cálida
  interior, campos de arroz al fondo, luciérnagas, lluvia tenue. Paleta verde-azul coherente. El
  ronin tiene buen contraste contra el verde. Terreno plano y agua translúcida siguen provisorios
  (sin animación de corriente, sin arte de compuerta cuando drena).

Lo nuevo o que sigue:

1) **Compuerta: id inconsistente**. Es el bug firma de la zona (Niveles alta, Crítico alta,
   Combate media). La palanca se registra con `key:x,y` (código de `03-rooms.js:26`) pero la
   compuerta espera `molino-palanca` (código del plan en la prop). No es un bug de código: es un
   mismatch entre convenciones de nombrado. Confirmado leyendo las dos líneas y midiendo en vivo.
2) **Barros en el techo** (Niveles media, Arte baja, Crítico media). arrozales-03 y 05 tienen
   `U` en fila 0. Problema de autoring (el algoritmo colocó barro donde no toca el piso del
   jugador). No bloquea, pero se ve mal si el arte del tile se dibuja (bastante probable, no
   confirmado por foto cercana al techo).
3) **Salas sin enemigos** (todos los roles). 8 de 10 salas probadas con 0 enemigos.
   `v-arrozales.md` reportaba 38 enemigos y 5 tipos; hoy la cadena 00-09 está vacía. Hace la zona
   corta y aburrida: cruzás 10 salas sin pelear (90 s a pie derecho sin parar).
4) **Barro suelto** (Combate media). 3 tiles separados en arrozales-06 y 07 es un peligro
   decorativo: saltas sobre uno y ya está. Para que se sienta, tiene que ser franja continua con
   un objetivo más allá (enemigo, pickup) que te obligue a cruzarla.
5) **Molino mal zonificado** (Niveles media, Arte baja). Bug fácil: cambiar `zona` en el tmj y
   rebuildear.
6) **Sin música propia** (Sonido media). Suena la cama de Aldea. Pendiente del plan F3.
7) **Agua sin profundidad real** (Combate media, Niveles media). Los 5 W de arrozales-03 están
   todos en fila 15 (piso); no hay un pozo de 3 tiles verticales que exija kappa para subir
   nadando. Sólo bloquean el paso horizontal. Para el gate real de kappa, el único filtro duro
   verificado es el borde 12→16 que describía `v-arrozales.md` (no re-medido esta ronda).
8) **Salas 10..17 no medidas** (Jugador, Niveles). El brief pedía arrozales-00..09 y el molino;
   hay 8 salas más (10..17) y la salida a `ciudad-00/01` que no se tocaron. Se supone que el 12 y
   el 16 forman el gate de kappa y el 15 el de iai.
9) **Herramienta: `nuevo <sala>` deja en pause** (proceso). El `jugar.mjs` abre el juego con
   `dev.state = 'pause'`; cada paso pide `document.getElementById('btnResume').click()` antes.
   Mismo bug reportado en r10 y r11; sin arreglar.
10) **Spawn arrozales-00 vacío** (Jugador baja). En «Terrazas bajas» solo aparece un kakashi a
    dx 336 (lejísimos). La primera sala de la zona no dice «estás en una zona nueva» por falta
    de un enemigo cercano o un peligro aprendible en los primeros metros.

Nota de método: el bot peleó al Kappa pero el remate manual por `jefe.e.hp = 0` + attack sostenido
(no es combate real); r11 dejó precedente para esto. No se midió esquiva humana. No se probaron
las salidas a `bosque` ni a `ciudad`. La pista de audio se leyó de `dev.audio()`; el contexto
sigue `suspended` así que el log de sfx es de otro recorrido.

## Plan priorizado

### 1. Compuerta del molino: igualar el id de la palanca
*niveles · costo chico · lo vieron: Niveles (alta), Crítico (alta), Combate (media)*

**Cambio:** O (a) cambiar la prop `compuertas` en `maps/molino-de-agua.tmj` para que use el id
real que genera `03-rooms.js:26`, que es `molino-de-agua:14,4` (resultado: `compuertas =
"molino-de-agua:14,4 18,29,29,32"`); o (b), si se quiere mantener nombres legibles como
`molino-palanca`, agregar una prop `id` al object L del Tiled y hacer que `03-rooms.js:26` lo
respete cuando exista. La (a) es un cambio de 1 línea en el .tmj; la (b) es la vía correcta.

**Por qué:** Es el peligro firma de la zona según el plan. Hoy la palanca tira y no pasa nada;
el jugador no ve el drenaje, no entiende la mecánica.

**Verificar:** Tirar la palanca y ver que los 47 tiles W del área definida bajan a 0; el banner
«水 Compuerta» aparece; `sfx('compuerta:abre')` suena.

### 2. Poblar arrozales-00..09 con los enemigos de la zona
*combate/niveles · costo medio · lo vieron: Jugador, Combate, Niveles, Crítico*

**Cambio:** Replantar kakashi, langostas, ranas, garzas y el común kappa en las salas vacías
(arrozales-00, 02..07, 09). El autoring de r anterior puso 38; hoy quedan 0 en la cadena. Mirar
de qué commit volaron (probable `autoring-f2.py` o `salas.py`) y rehacer. Repartir 3-4 enemigos
por sala; 1-2 en salas con lectura o pickup.

**Por qué:** Caminás 10 salas sin pelear. No hay sensación de zona nueva, no se usa el gate del
kappa en combate (nadar bajo agua con enemigos) ni el barro como terreno táctico.

**Verificar:** Recorrido 00→09 sin skip: al menos 20 enemigos encontrados en 3 min de juego a
pie; 2-3 muertes del Jugador novato.

### 3. Molino: cambiar la zona a «Arrozales anegados»
*niveles · costo chico · lo vieron: Niveles (media), Arte (baja)*

**Cambio:** En `maps/molino-de-agua.tmj:28` cambiar `"Aldea quemada"` por `"Arrozales anegados"`.
Confirmar que `63-personajes-zonas.js` no tenga alguna rama que dependa de la zona vieja.

**Por qué:** El molino es parte del rulebook de arrozales (tiene la compuerta); el cartel al
entrar dice «Aldea quemada» y confunde al jugador.

**Verificar:** Entrar al molino: banner «Arrozales anegados»; `dev.cur.zone === 'Arrozales
anegados'`.

### 4. Barro con intención: franjas continuas o con objetivo detrás
*niveles · costo chico · lo vieron: Combate (media), Niveles (media), Arte (baja)*

**Cambio:** Quitar los `U` de la fila 0 en arrozales-03 (col 20, 21, 22, 40) y arrozales-05
(col 18, 30) — son barro en el techo. En arrozales-06 y 07, juntar los 3 tiles sueltos en una
franja de 3-4 tiles continuos, con un pickup/enemigo del otro lado para forzar cruzarla. Sumar
una franja de 5-6 tiles antes del jefe en arrozales-09, para que el Kappa se sienta como el que
vive en el barro.

**Por qué:** El motor del barro frena a 43 % y se siente, pero no hay dónde se cobra. El peligro
firma «agua + barro» del plan no entra en la ruta.

**Verificar:** Cruzar la franja del arrozales-06 corregido tarda >1,5 s a pie; saltarla no es
trivial (pickup detrás). No quedan `U` en fila 0 en ninguna sala.

### 5. Música propia de arrozales
*sonido · costo chico · lo vio: Sonido (media)*

**Cambio:** Ejecutar la receta de `docs/musica-por-zona.md` para arrozales en el ComfyUI del `.22`
(prompts base/combate/jefe ya escritos) y pegar los .mp3 en `audio/musica/`. Enganchar la pista
`arrozales` en `07-audio.js` para que entre al cambiar de zona.

**Por qué:** Hoy suena la cama de Aldea; el único indicio de que la zona cambió es el cartel
amarillento. Música propia es el 50 % de la identidad de zona del plan.

**Verificar:** Al entrar a `arrozales-00`: `dev.audio().pista === 'arrozales'`.

### 6. Trigger del Kappa accesible a pie
*niveles · costo chico · lo vieron: Niveles (media), Jugador (baja)*

**Cambio:** La escena `jefe-kappa-dique` está entre px 448 y 512; viniendo de `arrozales-03` por
el borde izquierdo (col 0), el jugador aparece cerca del trigger, pero viniendo del spawn (col 2)
el borde derecho (col 59) es el que te lleva a arrozales-03 y nunca pasás por 448. O bien
agrandar el trigger hasta cubrir toda la mitad derecha (x 448..960), o reordenar el borde para que
el flujo natural pase por x 448.

**Por qué:** Un jugador real que llega al 09 por el derecho izquierdo del mapa se cae a 03 sin
ver al jefe. Reproducido 2 veces en esta ronda con `paso right 250`.

**Verificar:** Recorrido natural desde la aldea hasta el dique dispara la escena sin `irt`.

### 7. Cobertura en r2: salas 10..17 y salida a ciudad
*proceso · costo chico · lo vieron: todos*

**Cambio:** No cambia código. Ronda próxima mide arrozales-10..17, la compuerta X del 13 (iai
para romper), la W del 12 hacia el 16, y la salida al 17→ciudad-00/01. Medir también cuántas
salas de la zona quedan tras el fix de compuerta.

**Por qué:** Esta ronda cubrió 8 de 18 salas. La mitad secreta no se tocó.

**Verificar:** Un evaluador recorre a pie 10..17 con kappa, reporta tiempos y bloqueos.

## Errores

1. `molino-de-agua.tmj` prop `compuertas = "molino-palanca 18,29,29,32"` pero `03-rooms.js:26`
   genera el id de la palanca como `"molino-de-agua:14,4"`: los W nunca drenan (Niveles, Crítico;
   confirmado por conteo de W antes/después).
2. 8 de 10 salas probadas (arrozales-00, 02..07, 09) con `cur.ents = []`: sin enemigos (todos
   los roles; confirmado por `dev.rooms[k].ents`).
3. `maps/molino-de-agua.tmj:28` zona = «Aldea quemada» en vez de «Arrozales anegados» (Niveles,
   Arte; confirmado por `dev.cur.zone`).
4. Barro (U) en la fila 0 (techo) de arrozales-03 (cols 20,21,22,40) y arrozales-05 (cols 18,30)
   (Niveles, Arte; confirmado por scan de `r.grid`).
5. Barro suelto de 1 tile en arrozales-06 y arrozales-07 (cols 22,24,26 y 15,20,25): peligro
   decorativo (Combate).
6. Trigger del Kappa (x 448..512) no cubre el recorrido natural desde el borde izquierdo;
   `paso right 250` sin `irt` manda a arrozales-03 sin verlo (Niveles).
7. Sin música propia: `dev.audio().pista === 'aldea'` dentro de arrozales-00 (Sonido).
8. `jugar.mjs` deja `dev.state = 'pause'` tras `nuevo`/`ir`; se arrastra desde r10 (proceso).
9. arrozales-09 no tiene linterna (`S`) ni pickup previo al jefe: morir contra el Kappa te manda
   a `arrozales-01` o más atrás (Jugador, baja).
10. Terreno y agua con arte provisorio: tiles lisos, agua translúcida sin animación de corriente,
    sin arte de la compuerta cuando drena (Arte).

## Dudas

- ¿La convención de ids de palanca debe ser `key:x,y` (hoy) o un id legible por prop del Tiled?
  El código tiene las dos vías pero no las concilia; es decisión de diseño.
- ¿Los barros en techo salen del autoring o están puestos a mano? Si es autoring, hay que buscar
  dónde se descontroló.
- ¿Hay un commit donde los enemigos de arrozales todavía estaban? `v-arrozales.md` es del
  2026-12-07 y los listaba.
- Agua profunda real (pozo vertical que exija nadar hacia arriba): ¿está planeada o se deja para
  la Sumergida? Si se deja fuera, el gate de kappa queda solo lateral.
- La música de la aldea ambienta el molino de forma más o menos coherente por ser la misma
  «atmósfera de pueblo». ¿Vale la pena pisarla con una pista propia o el molino se queda con la
  de aldea y sólo arrozales-* estrena la pista?
