# Piloto: Paso nevado (2026-12-07)

Objetivo: validar el método (terreno con reglas + habilidad obligatoria + decisiones con consecuencias + audio) en UNA zona antes de repetirlo en las otras doce.

## Hecho
**Terreno y habilidad** (`src/js/68-terreno.js`, tiles `I` y `Q` en `tools/build.mjs` y `maps/tiles.tsj`)
- Hielo (`I`): sólido y resbaloso (arranque y frenado lentos). Probado: se desliza 24 px al soltar la dirección contra 0 en suelo normal.
- Cristal de hielo (`Q`): sólido; sólo lo rompe la **Embestida de hierro** (Impulso apretando ↓, 0,5 s a 560 px/s, ~280 px). Probado: el impulso común no lo rompe y la embestida sí.
- Viento por sala (propiedad `viento`) con ráfagas; el sonido del viento sigue la ráfaga.
- La embestida la da el **Daimyō** (`muralla-12`, propiedad `habilidad=embestida`; texto en `HAB_INFO`).
- Amuleto «Escarcha de la montaña» (anula el resbalón), en la sala secreta `paso-14` cerrada con cristal.

**Salas** (`maps/paso-*.tmj`): hielo en paso-01/04/05 y la arena de Yuki-onna (paso-06); viento en paso-02/03/05; **muro de cristal en paso-04** que bloquea el camino principal; carteles de enseñanza (`hielo-paso`, `cristal-paso`).

**Historia** (`src/js/70-historia-paso.js`): 4 nombres (Gen, Sōgen, Ume, Tarō) en lápidas; 3 decisiones con efecto real:
| Decisión | Bien | Mal |
|---|---|---|
| Yuki-onna | Devolverle el nombre «Gen»: calma del paso (−enemigos), viento ×0,6, huella +3 | Acabarla: amenaza (+enemigos), viento ×1,35, huella −3, +40 mon |
| Gran tengu | Aceptar la pluma: viento ×0,5 pero los karasu vigilan | Rechazarla: ofendés a la bandada (amenaza) |
| Pastor Tarō | Darle 60 mon: nombre, pista del copo que no se derrite, huella +2 | Negarte: muere en el invierno (su tumba aparece y te da el nombre), huella −1 |
Todas aparecen en la Crónica del menú de pausa. Probadas con `devMundo.probar` (todas las ramas, sin errores) y medido el efecto en enemigos (base 16 → amenaza 21).

**Audio:** ambiente de nieve con viento fuerte + brisa + crujidos + campanitas, paso de hielo propio. **Música propia: NO generada** (el ComfyUI del .22 no responde); el nuevo prompt (coro, vidrio, silencio) quedó en `art-lab/workflows/musica.py`.

## Verificado con la simulación (tools/progresion.py)
Con las 7 habilidades por jefe PERO SIN la embestida: paso-05, paso-06 y santuario-14 son inalcanzables (170 de 231 salas). Con la embestida: las 228 salas alcanzables. O sea, el Daimyō (muralla-12) es obligatorio para llegar al final.
(El modelo se corrigió tres veces en el camino: caché que mezclaba habilidades, saltos que atravesaban muros altos y paredes trepables que incluían el cristal.)

## Falta del piloto
- Generar la música del Paso y mezclarla.
- Una ronda de evaluación (6 roles) de la zona y balance de la arena de hielo contra Yuki-onna con un humano.
- Avalanchas y ventisca (reducción de visibilidad), previstas en el plan.

## Reparto de mecánicas (ronda de evaluación, ítem 9; 2026-12-07)
- **Hielo:** paso-08 (piso hasta el foso de pinchos), paso-09 (piso), paso-13 (entre los dos fosos) y paso-03 (zigzag de 6 plataformas de hielo hasta una vasija de 50 mon: sólo se llega con la grulla; secreto opcional).
- **Viento:** paso-08 (−35), paso-09 (−40), paso-12 (50), paso-13 (45), paso-16 (−40).
- **Ventisca:** paso-08 (0,5), paso-09 (0,6).
- Sigue pendiente: segundo muro de cristal en un atajo, salas de combinación explícitas antes del tengu, avalancha de paso-07, y densificar las salas 12–19 con criaturas propias.
- Nota del mando de pruebas: `irt` ya cuenta el hielo y el cristal como sólidos (antes te dejaba incrustado).

## Criaturas propias del Paso (ítem 23; 2026-12-07)
`src/js/48b-bestias-paso.js` — cuatro bestias que reusan motores del bestiario, dibujo provisorio (procedural):
- **Soplo de ventisca** (copo, 2 de vida, vuela y persigue en zigzag, luz cian) · **Cristal viviente** (gólem de hielo, 6, golpe lento con aviso) · **Cabra de las cumbres** (salta hacia vos, 3) · **Centinela de Kuroda** (samurái congelado con guardia, 5; los tajos de frente rebotan: lore de la guardia de Kuroda que subió al paso).
- Repartidas 3 por sala en paso-12 a 19 (paso-19 estaba vacía). Falta: títeres definitivos (hoy se ven como siluetas simples), el yeti que deja hielo, y medir el daño/ritmo con una persona.

## Lore del Paso (ítem 22; 2026-12-07)
`src/js/70b-lore-paso.js`: 16 lecturas nuevas (con las 8 anteriores, 24 en la zona), en paso-01/02/03/05/09/11/12/13/14/15/16/17/18/19/20/21. Cronología fija: el fuego fue hace diez años; Gen se perdió doce inviernos atrás; Sōgen subió después del fuego; Ume tenía ocho; la guardia de Kuroda cierra el paso desde esa noche.
- Hilos: guardias que ya no saben qué custodian (edicto, bitácora, carta del guardia, ofrendas con huellas de botas), el rebaño de Gen/Tarō (campanillas, cartel del precio del heno con las ovejas tachadas), el maestro y el Gran tengu (nota del maestro en la arena), peregrinos y Sōgen (refugio), el copo que no se derrite (ermitaño tras el cristal).
- **Sōgen y Ume atados a un evento jugable:** en el altar del Campo de nieve (paso-14), si ya recordás los dos nombres, rezar da huella +1, 40 mon y una línea en la Crónica (`decidir('paso-ofrenda')`); sin los nombres el altar sólo insinúa que faltan.
- Falta: títeres/arte de los objetos (hoy formas genéricas jizō/pergamino/cartel) y voz de los NPC.

## Tintes y fondos por tramo (ítem 20; 2026-12-07)
`src/js/21c-tintes-paso.js` (propiedad `tinte` por sala): subida de abajo hacia la cumbre.
- `paso-crepusculo` (paso-00..03, violeta cálido) → `paso-ceniza` (04, 05, 07, 14: gris blanco; la ventisca de paso-05 baja a 0,65) → `paso-glaciar` (08..10, verde-cian) → `paso-cumbre` (11..13, 15..19, azul profundo) → `alba` (paso-20, la cresta con la primera luz) · `paso-hielo` + `fondo=cueva` en paso-06 (arena de Yuki-onna) y paso-21 (bajo el cristal): pintura de cueva con estalactitas y su ambiente de cueva (sin viento).
- Falta: fondos propios pintados por el pipeline (hoy son el cielo nieve + tinte) y los hitos visuales (puente, torii, pagoda) para la sensación de ascenso.

## Muro de cristal en un atajo y salas de combinación (ítems 9 y 27; 2026-12-07)
- **Refugio sellado en paso-13:** un segundo muro de cristal (cols 32, filas 9-11) cierra una cámara tallada en la roca con una **linterna** y una vasija de 60 mon: un banco antes de la subida a paso-14..21, opcional (la progresión sigue en 228 salas). Se llega saltando a una cornisa (fila 12) y embistiendo; un cartel (`refugio-cristal`) insinúa la luz detrás. Probado: la embestida rompe todo el cristal y la cámara queda abierta.
- **Combinaciones:** paso-09 (hielo → foso de pinchos con viento −40 y ventisca 0,6), paso-13 (hielo entre dos fosos con viento 45) y paso-10 (piso de hielo en la entrada, viento 40, ventisca 0,4) preparan la arena del Gran tengu (paso-11).
- Falta: probar con una persona que los saltos con hielo + viento sean justos; la avalancha de paso-07.

## Avalancha de paso-07 (2026-12-07)
`src/js/68c-avalancha.js`, propiedad de sala `avalancha` = segundos entre olas (paso-07: 9). Ciclo: aviso de 2,2 s (retumbo, nieve que cae, cámara que tiembla) → ola de 1,7 s de derecha a izquierda a ras de piso (alto ≈ 26 px, 1 vida si te agarra; una vez por ola) → calma. Se esquiva subiéndote a la roca del medio (la de la lápida de Gen y la vasija) o saltando; un cartel lo enseña. Probado con el motor: en el piso 5→4 de vida, sobre la roca 4→4.

## Ronda 2 del equipo (2026-12-07): 6,6 de promedio (r1: 6,4)
Jugador 6,0 · combate 6,9 (r1 7,3) · arte 7,3 (6,8) · niveles 6,6 (6,3) · sonido 5,8 (5,2) · crítico 6,9 (5,4). Plan completo en el journal del workflow wf_561bb2e7-880.
**Hecho tras la ronda:** cayado de Gen y cartel del cristal al piso (y=240: la lectura exige |pies−y|<6; el build ahora avisa de lecturas/vasijas flotantes — quedan 5 vasijas ajenas al Paso: campanario, bosque-07/08, cuevas-09, forja-02); cámara NaN en el perdón de Yuki-onna (en la victoria `j` es el registro del jefe, la criatura es `j.e`) + guardas en `camTarget` y en `frame()`; aviso de 0,45 s en la picada del karasu; cabra con 0,3 s de agachada y salto cada 1,6 s; yeti 12 de vida; Tarō con «Ahora no: volveré» (no decide) y «Decirle que no (definitivo)»; aviso al empujar el cristal sin la embestida; primera ola de avalancha a los 3 s.
**Pendiente (por prioridad):** música propia; ruta obligatoria con hielo+pinchos+viento (08/09/10) y una sala que exija grulla/abanico; rediseño de paso-15..19 (relleno); escarcha del decorado y pinchos con arte propio; barra del jefe sobre el hielo; contragolpe del centinela y tornado del tengu más legibles; ventisca que no palidezca el sprite; sonido de la avalancha (pan, impacto); recetas de aviso por criatura; linternas en paso-02/03 y quitar la de paso-19; títeres definitivos. Yuki-onna no se ve durante su propia escena de perdón (la criatura ya murió): falta dibujar una figura arrodillada.

## Tras la ronda 2, segundo lote (2026-12-07)
- Yuki-onna **se ve arrodillada** durante su escena de perdón (la criatura se "revive" inerte mientras decidís y se apaga al terminar).
- Ruta obligatoria con peligro: paso-08 (hielo con foso de pinchos de 2 tiles en el tramo de entrada desde el este) y paso-10 (foso de 2 tiles sobre el hielo entre la entrada y la subida al tengu; viento 40 en contra).
- Linterna nueva en paso-03 (la de paso-19 queda).
- **HALLAZGO GRANDE (simulación, `tools/progresion.py`):** sin la **grulla** o sin el **tengu** no se pierde NINGUNA sala del juego: ninguna de las dos habilidades es obligatoria en todo el mapa (sí lo son embestida −53, iai −50, kappa −18, sombra −8, yamori −58). El Paso es una malla de salas con varios caminos (paso-09/10/11/12/15/16 se tocan por varios lados), así que un obstáculo local no alcanza: hay que decidir un cuello de botella real (p. ej. la salida de paso-15 a santuario-00 y las de paso-13/14/19/21 a Mil torii) y levantarlo con la grulla/el planeo, o aceptar que sean habilidades de movimiento opcionales. Pendiente de decisión del usuario.

## Grulla y tengu obligatorias (paso aparte; 2026-12-07)
**Qué pasaba:** el simulador (`tools/progresion.py`) daba a yamori/kaginawa/tengu un salto genérico de 14 tiles y tomaba las corrientes `V` desde cualquier piso y las salidas laterales sin mirar paredes: así se "llegaba a todo" sin grulla ni tengu. **Se corrigió el modelo:** sin salto genérico; la corriente se toma desde su base; las salidas laterales exigen línea de visión libre; hielo (`I`) y cristal (`Q`) no se trepan (también **en el juego**: `paredAl` en 64-habilidades.js — la escarcha es resbalosa).
**Las dos salidas del Paso quedaron como puertas en serie (cada una pide grulla Y tengu):**
- **paso-15 → santuario-00:** cámara de salida sellada con hielo; se entra por un pozo con un **escalón de 5 tiles** (sólo la grulla lo sube: el salto simple llega a ~3,6 y no hay pared que trepar) y, desde el escalón, una **corriente** de 7 tiles hasta el suelo de la cámara (sólo el abanico del tengu). Probado con el motor: con tengu se llega a la cámara.
- **paso-19 → torii-00:** misma estructura (escalón de 5 + corriente de 7 hasta una cámara con suelo en la fila 3).
**Resultado en el simulador:** sin grulla se pierden 36 salas (santuario, abismo —incluido el Sellado—, el Maestro, Tetsu 3, Kitsune); sin tengu se pierden las 12 de Mil torii (Kitsune). El simulador SIGUE sin exigir el tengu para llegar a santuario-00 por una aproximación de yamori (une pisos cerca de una pared de ≥3 tiles aunque haya un techo en medio); endurecerla rompió otros tramos legítimos (paso-00 quedaba inalcanzable), así que se dejó como estaba. En el juego real la geometría sí exige las dos.
**Pendiente:** medir el doble salto de la grulla con una persona (no pude reproducir el segundo salto con pulsaciones simuladas); decidir el modelo de yamori más fiel; revisar que ninguna otra zona dependiera del salto genérico.

## Legibilidad de combate (2026-12-07, tras la ronda 2)
- **Centinela de Kuroda:** el contragolpe ya no es instantáneo: 0,16 s de aviso (hoja arriba + destello + `aviso:cazador`) y recién ahí el tajo (0,22 s). Probado con el motor: ciclo de base → contra ≈ 0,45 s sin errores.
- **Avisos con voz propia:** `aviso:gran-tengu:tornado` (silbido que sube) y `aviso:yuki-onna:ventisca` (aliento largo) — la preparación de esos golpes ya no es muda.
- Sigue pendiente: barra del jefe sobre el hielo, pan/impacto de la avalancha, escarcha y pinchos con arte propio, recetas de aviso por criatura nueva (cristal, soplo, cabra), y el rediseño de paso-16/17/18 (paso-15 y paso-19 ya son las puertas de grulla+tengu).

## Rediseño de paso-16, 17 y 18 (2026-12-07)
Cada una tiene ahora un hito visual y un problema propio (la ronda 2 las marcó como relleno):
- **paso-16 · Altar del caminante II:** un **torii** de laca sobre el montículo (viga + dos pilares; el jizō del altar queda arriba de la viga), cornisas de hielo, viento −40 y ventisca 0,3.
- **paso-17 · Paso estrecho II:** un **puente colgante** (hito `puente`, 14 tiles) sobre un foso de estacas de hielo, con viento 55; del otro lado, un rincón con una vasija de 80 mon. Cabras y cristal vivo guardan el tramo.
- **paso-18 · Sendero helado II:** una **torre de vigía** de Kuroda (hito `torre`, con su luz que parpadea), plataformas de hielo, viento 35 y ventisca 0,35, con el centinela y la cabra.
Simulación de progresión: sigue 228 de 231. Falta: probar con una persona los saltos sobre el puente con viento 55, y que el tramo 15–19 tenga música propia.
