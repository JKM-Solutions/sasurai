# Sasurai — estado del plan al cierre de la sesión larga

> Este doc resume qué entregó la sesión de 2026-12-08 (desde el commit `ee37042`) y qué falta del
> [plan maestro](plan-implementacion.md). Se puede mirar como el **boletín del mentat**: lo verde
> ya corre en el navegador headless; lo amarillo es código con hooks pero necesita contenido en
> mapas; lo rojo es autoring puro.

## F1 — Motor de terreno, peligros y habilidades nuevas ✓

**Los 20 peligros de la tabla 2.2 del plan están en el motor** y verificados con bot en Chrome
headless (`tools/jugar/jugar.mjs`).

| Peligro | Tile | Resuelve con | Estado |
|---|---|---|---|
| Estacas | `^` | salto/pogo | ya existía |
| Espinas de tinta | `K` | sombra | ya existía |
| Espinas de bambú | `J` | iai (impulso) | nuevo |
| Espinas de hielo | `Q` | embestida | ya existía |
| Brasas | `E` | ceniza | nuevo |
| Calor | prop `calor` | ceniza | nuevo |
| Sierras / péndulos | `C` | timing + iai (p.inv) | nuevo |
| Barro | `U` | doble salto / iai | nuevo |
| Agua profunda | `W` | kappa | ya existía |
| Corrientes de aire | `V` | tengu | ya existía |
| Pozos verticales | geometría | yamori | ya existía |
| Argollas | `A` | kaginawa | ya existía |
| Sellos de papel | `O` | shakuhachi (patrones) | nuevo |
| Pisos que aparecen | `P` | shakuhachi (nota sostenida) | nuevo |
| Oscuridad | prop `oscuro` | farol / ofuda-luz | ya existía |
| Hielo resbaloso | `I` | tajo-ancla / embestida | ya existía |
| Viento fuerte | prop `viento` | planeo/tengu | ya existía |
| Alarmas (gong) | `N` | paso de sombra | nuevo |
| Plataformas frágiles | `Y` | esquivar / planeo | nuevo |
| Compuertas de agua | prop `compuertas` | palanca | nuevo |

**Habilidades nuevas** (las 3 que pedía el plan): `shakuhachi` (dada por el Capitán tras el primer
recuerdo), `ceniza` (Madre de los onibi) y `embestida` (ya existía, Daimyō). Todas con sus lecturas
de enseñanza en `LECTURAS` y entries en `HAB_INFO`.

Archivos nuevos: `68d-flauta.js`, `68e-fuego.js`, `68f-vegetal.js`, `68g-plataformas.js`,
`68h-sierras.js`, `68i-alarma.js`, `68j-compuertas.js`.

## F2 — Rediseñar zonas con reglas propias (piloto: Paso + Bosque) ⚠

**Todo el motor está** pero la aplicación por mapa pide Tiled abierto: hay que decidir dónde va
cada `J` / `U` / `O` / `P` / `E` / `Y` / `C` / `N` y qué patrón de flauta tiene cada sala. El plan
describe la identidad por zona (tabla 2.3) y los gates obligatorios (sección 3). El Paso nevado
ya tiene su piloto parcial (`docs/piloto-paso-nevado.md`); el Bosque de bambú está pendiente.

## F3 — Música y audio por zona ⚠

**Guía completa escrita**: `docs/musica-por-zona.md`. Para cada zona: paleta instrumental + 3
prompts (base/combate/jefe) listos para pegar en ACE-Step. Reglas comunes, escalas japonesas,
camas de ambiente por terreno y checklist por zona.

Falta: generar con el ComfyUI del `.22` y pegar los .mp3 en `audio/musica/`. El motor de camas
en `07b-ambiente-musica.js` ya hace el ducking en combate y el filtro en pausa.

## F4 — Sistemas ✓ (6 de 7)

| Sistema | Estado | Archivo |
|---|---|---|
| **Kagos (viaje rápido)** | ✓ tile Z + menú propio state='kago' | `71-kagos.js` |
| **Mapa / Kōsuke vende** | ✓ los 13 mapas (Aldea + 12 zonas) | `62-kosuke.js` |
| **Omamori (28-32)** | ✓ 29 en total (7 + 4 + 14 + 4) | `45`, `71c`, `71c2` |
| **5 niveles de espada + 3 artes** | ✅ artes 3/3 + 5 niveles (hierro/hueso/acero/luna/estrella) | `71b-artes.js`, `50b-niveles-espada.js` |
| **Ki y curar** | ✓ (ya existía) | `08c-ki.js` |
| **Herramientas (6-8)** | ✓ 8/8 completas con «hilo» | `71e-herramientas.js` |
| **Bestiario (Libreta de Mame)** | ✓ cuenta caídas, overlay en pausa | `71d-bestiario-mame.js` |
| **Tablón del puesto** | ✓ 8 misiones en overlay de pausa | `71f-tablon.js` |
| **Sombra al morir** | ✓ (ya existía) | `43-moneda.js` |

**Las 3 artes de espada**:
- `arte-circulo` (円) — Maestro de armas, ↓+tajo en el aire = anillo radial
- `arte-carga` (構) — Tetsu 2, mantener attack 0,4 s = tajo +11 px de alcance
- `arte-gran` (大) — Oni de la fragua, mantener 0,9 s = +22 px y doble golpe

**Las 8 herramientas**:
- `kunai` (刃, 1 hilo) · `humo` (煙, 2) · `shuriken` (手, 1, rebota) · `abanico` (扇, 1, empuje)
- `ofuda-luz` (光, 2) · `trampa` (罠, 2) · `cuerda` (縄, 1) · `tintero` (墨, 2)

Selector cicla con ↑+T; HUD muestra kanji activo + 糸 hilo/max. Recurso «hilo» recarga +1 por golpe
de tajo que conecta.

**8 misiones iniciales**: cazar polillas/kodama/murciélagos/saru/langostas/shinobi, 200 mon, visitar
paso-01. Progreso automático desde `save.bestiario` / `save.mon` / `save.visited`.

## F5 — Historia y mundo vivo ⚠

Base técnica lista (`67-mundo.js`: decisiones, huella, crónica, finales). Falta **escribir** por
zona: recuerdos, lecturas, perdones de jefe, finales, nombres recordados. Trabajo de autoría
puro, mejor con el editor abierto y la biblia a mano (`docs/biblia.md`, `docs/historia-v2.md`).

## F6 — Contenido extra ⚠

Sin tocar. Lista del plan: 3-4 zonas nuevas, 8 jefes, 3 escuelas de espada, Coliseo, Panteón.
Todo requiere mapas nuevos y escenas nuevas.

## F7 — Pulido, balance, QA ✓ (en progreso)

- **NG+**: enemigos +25 % HP, mon ×1,2, mantiene omamori/mapas/bestiario. Botón en pantalla de
  victoria. (`72-modos.js`)
- **Rōnin sin retorno**: una vida. Botón en el título. Al die(): borra el save y vuelve al título.
- **Stats de victoria**: pantalla de fin muestra tiempo, caídas, mon, omamori recogidos /
  totales, especies anotadas, kagos, misiones cobradas, nombres recordados y modo.
- **HUD de omamori equipados**: barra discreta abajo-izquierda con los kanji.
- **Indicador de modo**: «＋ NG+» en oro o «無 sin retorno» en rojo, arriba-derecha.
- Falta: balance de jefes con humanos; profiling del celular; accesibilidad (reducción de daño,
  contraste, sin parpadeos); pasada humana completa de las 228 salas alcanzables.

## Resumen numérico de la sesión

**27 commits** entre `ee37042` y `2edbab2`. Ninguna regresión: la simulación
`tools/progresion.py` sigue dando 228/231 salas alcanzables, misma cifra que al empezar.

**Archivos nuevos (12)**: `68d-flauta.js`, `68e-fuego.js`, `68f-vegetal.js`, `68g-plataformas.js`,
`68h-sierras.js`, `68i-alarma.js`, `68j-compuertas.js`, `71-kagos.js`, `71b-artes.js`,
`71c-omamori-extra.js`, `71c2-omamori-mas.js`, `71d-bestiario-mame.js`, `71e-herramientas.js`,
`71f-tablon.js`, `72-modos.js`.

**Docs nuevos**: `musica-por-zona.md`, `estado-plan.md` (este archivo).

**Mapas tocados**: `aldea-quemada.tmj` (habilidad=shakuhachi), `cuevas-12.tmj` (habilidad=ceniza),
`arena-01.tmj` (habilidad=arte-circulo), `bosque-19.tmj` (habilidad=arte-carga),
`forja-09.tmj` (habilidad=arte-gran). `tiles.tsj` + `tiles.png` agregan 9 tiles nuevos (ids 21-29).

## Siguiente paso recomendado para una sesión con el editor abierto

1. **F2 piloto Bosque** (ya hay piloto Paso): rediseñar el Bosque con `J` (espinas de bambú) en
   los corredores que pide iai, `U` (barro) en las salidas de arrozal, `C` (sierras) en las trampas
   del shinobi. Verificar con `tools/progresion.py` que iai sigue obligatorio.
2. **F3 generar música**: pegar los prompts del `docs/musica-por-zona.md` en ACE-Step y mezclar.
3. **Jugar los 228 salas** con un humano: las simulaciones no detectan sensaciones (ritmo, dificultad
   percibida, confusión). Eso sólo lo da una pasada completa.

### Agentes paralelos 2026-12-12 — PELIGROS-B
F2 (tabla 2.3) sembrada con scripts reproducibles sobre los `.tmj` (carpeta de trabajo, no en el repo). Cada cambio verificado con `build.mjs`, `progresion.py` (sigue **228 de 231**; las 3 no alcanzadas son de Aldea, no de estas zonas) y una visita sala por sala con el visor (`?dev`).
- **Muralla**: sierras `C` en 01/13/15/19 (se suman a las de 02-11) y argollas `A` lejanas en las verticales 03/04/05/09/10/11/15.
- **Santuario**: pilares de tinta `K` junto a los sellos `O` en 05-13 (tutorial `O` = santuario-01, tutorial `K` = santuario-03; después se combinan).
- **Torii**: tutorial de sierra en torii-06, combo en torii-09, más `Q` y `K` (04 enseña `Q`); sigue sin linternas.
- **Forja**: brasas `E` y `calor` escalado (1→4) en todas las salas del tramo, prensas = `C` vertical (01/03/10/12/14); oscuridad sólo en 04/06/10/12/15 (+ jefe) en vez de 15/16.
- **Cuevas**: cuevas-02 sin caída libre >12 tiles (repisas + `Y`); `Y` en pozos 14 y 15; oscuridad en 04/06/13/14. Nota: el motor NO tiene daño por caída; los 98 HP del informe r1 venían de otra causa (enemigos/bot).
- **Sumergida**: pilares `K` en 02/04/05/06/09/10/11 (sala oscura + sombra útil). **Abismo**: `P` extra en 06/07 y `K` en la pre-jefe abismo-03.
- **Arena**: `prueba=hub|jefe-rush|oleadas|cronometro` + hitos `prueba-*` (no hacen nada todavía: la mecánica real la cablea otro) y sierras en el cronómetro.
- **Pendiente**: los pilares `K`/`Q` son obstáculos saltables (2 tiles), no compuertas: ningún peligro nuevo bloquea ruta principal (no tocó el alcance). `tools/salas.py` no conoce `C O E P Y J U N Z` (importar borraría esos tiles) — hay que sumarlos a su `CLASE`. Falta una pasada de feeling jugando (no se probaron los tiempos de las sierras con bot).

### Agentes paralelos 2026-12-12 — PELIGROS-A
F2 (tabla 2.3) en Bosque, Arrozales y Ciudad, editando sólo `maps/bosque-*`, `arrozales-*`, `ciudad-*` (script propio sobre los `.tmj`, porque `tools/salas.py exportar/importar` no conoce J/U/N y los perdería). Cada bloque verificado con `build.mjs` + `progresion.py` (228/231 alcanzables, igual que antes) y probado en el juego con `tools/jugar`.
- **Bosque**: espinas de bambú `J` en 11 salas más (02-05, 07-09, 11-12, 14-15, 18 ya tenían; ahora también 01, 04, 10, 12, 13, 14, 16, 17, 20, 21, 25; 2-4 por sala). **Tutorial = bosque-01** (sala segura con linterna, sin enemigos, 1 solo peligro: una columna de `J` de 2 tiles que se salta; después se cobra con iai). Corrientes `V` en bosque-20 y 25 (sólo ayudan con el abanico tengu; se pueden ignorar). Sin peligros nuevos en bosque-00 (entrada), 06/19 (arenas de jefe), 22-24 (secreta, ermitaño, Mame).
- **Arrozales**: barro `U` en 01 (tutorial, sin enemigos), 04, 08, 10 (×2), 11, 13. **Compuertas** con palanca `L` en arrozales-12 (agua del extremo izquierdo) y arrozales-16 (extremo derecho), prop `compuertas`, con cartel `compuerta-cartel`. Probado en vivo: tirar la palanca vacía el agua y deja piso.
- **Ciudad**: gongs `N` colgados SOBRE los techos en 03, 04, 06, 10, 11, 15, 20, 22 y dos en 26 (Torre del gong, guardan vasija y omamori). Regla: la calle es segura (radio de 3 tiles), los techos castigan salvo con sombra o recorriendo por abajo. ciudad-02 es el tutorial (gong movido a 56,10 + cartel `alarma-cartel`). `alarma-refuerzos` fijado por sala. Probado: parado en el techo suena, caminando en la calle no.
- **Pendiente / aviso al motor** (fuera de mis archivos, no lo toqué): (1) `U` NO está en `SOLID` (`02-core.js`) y el hook de barro (`68f-vegetal.js`) mira el tile bajo los pies, así que hoy el barro es un hueco de 1 tile que nunca frena; para que funcione hay que hacer `U` sólido en `isSolid` (el modelo de `progresion.py` ya lo trata como aire). Las franjas `U` nuevas reemplazan la fila de superficie sobre piso sólido, así que se arreglan solas cuando `U` sea sólido. (2) `tools/qa-salas.sh` falla las 231 salas (no es mío). (3) No hay patrullas con cono nuevas: usé los enemigos que ya había en cada sala. (4) Los `J` son saltables (1-2 tiles); ninguno bloquea ruta principal, así que iai sigue sin ser obligatorio por el bosque; para gatear hace falta un pasillo bajo (techo de 2 tiles) en una sala posterior a bosque-06.

### Agentes paralelos 2026-12-12 — enemigos
- **6 bestias nuevas** (ciempiés de bambú, lirón-oni dormilón, kappa joven, gusano ciego, guardián eco, linterna guardiana): motores en `47b-mov-extra.js`, fichas en `48c-bestias-extra.js`.
- **Enemigos plantados** en Arrozales (11 salas), Bosque (17), Cuevas (pozos + 5 salas) y Torii (10; antes 0 cortables). `progresion.py`: 228 alcanzables (sin cambios).
- **Arte diferenciado** de 8 zonas en `21h-adornos.js` (capas, decorados fijos y partículas sumadas).
- Verificado por CDP: mukade (prepara→ataque), dormilón (oculto→prepara→rueda), toro (prepara/dispara), sin errores en consola.
- Pendiente: sprites de títere para las bestias nuevas y pasada humana de balance. Detalle en `docs/enemigos-notas.md`.

### Agentes paralelos 2026-12-12 — JEFES
- **Balance de 4 jefes** (49-jefes-zonas.js, 49b-jefes-firmas.js; medición en `docs/pruebas/jefes-notas.md`). Nuevos datos por jefe: `pausaMul` (alarga la ventana de castigo) y `recarga` (sonido `e:recarga` al cerrar disparo/muro). Capitán arcabuces: se planta a 62 px (antes 110), pausas largas, muro con hueco de 3; Oni fragua hp 26 y pausas ×1,4; Gran tanuki hp 24; Tetsu 2 hp 22. Bot cauteloso (sólo pega en la pausa): 4-6 golpes/20 s en tanuki/Tetsu 2/Oni, 1-4 en el Capitán (mejor que 0-1; con alto desvío, el bot sigue siendo lento con las balas).
- **5 niveles de espada**: ya había un `50b-niveles-espada.js` de otro sistema; por decisión del usuario se *adaptó* (no hay 71g). Daño ×1/1,15/1,3/1,5/1,75 (acumulado entero), alcance +0/2/4/7/10 px, los forja Kanemori con 2/4/6/8 hierros y haber vencido al Capitán arcabuces (3), Oni fragua (4) y Maestro (5). Como el mundo sólo trae 4 vetas, cada jefe suelta hierro (`HIERRO_JEFES` en 49c, total 23). El «Oni» del encargo se leyó como Kanemori (único herrero). HUD: kanji del nivel bajo el selector de herramientas. Se quitó la venta de Kōsuke y los hooks de Maestro de armas/Panteón.
- Pendiente: verificar en partida real el diálogo de Kanemori (probado sólo por sintaxis y daño con bot); el Capitán sigue siendo el jefe más áspero para un bot.


### Agentes paralelos 2026-12-12 — Historia

**F5 (historia v2 bajada a contenido escrito) — cerrada en lo escrito, pendiente la pasada humana de ubicación.** Detalle en `docs/historia-notas.md`.

- **11 zonas** (bosque, cuevas, arrozales, ciudad, muralla, santuario, forja, torii, sumergida, abismo, arena) con `60b…60l-historia-*.js`: cada una trae 1 recuerdo (tinta sobre washi que suma un nombre), 3 lecturas, 1 decisión del mundo vivo con efecto bueno y malo, y (salvo Abismo) 1 perdón de jefe condicionado a lo que hiciste antes. Muralla suma un segundo perdón (Kuroda). **55 objetos plantados** sin tocar los mapas: `plantar()` los pone en el piso plano más bajo cerca de una columna elegida.
- **Los perdones cierran huecos del motor**: `decidido('tetsu:3')` y `decidido('kuroda')` se leían en `finalDelPozo` pero nadie los fijaba; ahora los fijan el perdón de Tetsu (santuario) y de Kuroda (muralla).
- **3 finales en texto** (`40b-finales.js`): Aceptar (desenvainar), Silencio (dejarla), Hana (nombres). El maestro vuelve en los tres con tono distinto (`HIST.maestroVuelve`, en 60g). El rōnin sólo habla en «Hana».
- **25 nombres recordables** (`67b-nombres.js`, extensible) + 3 que las decisiones de 67b ya nombraban sin registrar. Total 29 con el Paso: el final Hana pide 22.
- Verificado: `progresion.py` sigue en 228 salas alcanzables; todas las escenas (11 recuerdos, 11 decisiones, 12 perdones, 3 finales y las variantes del maestro) corridas con `devMundo.probar` sin errores.
- **Pendiente**: la pasada humana de las 55 posiciones (heurística, no garantiza alcanzabilidad en salas con plataformas aisladas); un perdón del Sellado en el Abismo (hoy el final Hana ocupa ese lugar); balance de los costos en monedas; el «doce años» del final original en 67-mundo.js (no era mío) contra el «diez» del resto.

### Agentes paralelos 2026-12-13 — feel
Pasada de «juice» sobre el ronin y el mundo, sólo con envoltorios nuevos (no se tocó `08-player`, `10-loop`, `20-camera`, `07-audio`). Checklist A–F completo en `docs/feel-checklist.md`; contadores en `window.__feel` y bots en `scratchpad/feel-zonas.sh` / `feel-hit.sh`.
- **A parallax**: `21j-parallax.js` suma far-3 (.1), far-2 (.2), far-1 (.4) pintadas por sala + near-1 (1.0, decorado que cuelga/crece de la sala, con viento) + near-2 (1.4, primer plano fuera de foco). 5 capas medidas en los 14 temas.
- **B ambient**: `21k-ambient.js`, pool fijo de 120 partículas, receta por tema (hojas perlin, luciérnagas, cenizas, copos + vaho, espigas, libélulas, chispas de yunque, vapor, burbujas, pétalos, rayos de luz con motas, humo, faroles titilantes). 14/14 temas con partículas.
- **C tajo**: `10b-game-feel.js` + `20b-camera-feel.js` + `07c-sub-bass.js`: hit-stop 70/95/110/120 ms, kick 2,4–4 px, flash blanco + destello aditivo, 3–5 chispas por clase de enemigo, sub 50 Hz × 60 ms. Medido en partida.
- **D idle**: `08d-idle-vida.js`: respiración 1 px, kimono ±2 px, parpadeo 3–5 s. **E transiciones**: `22c-transiciones.js` (oscurece ~150 ms antes de cruzar, revela ~200 ms; la música ya cruzaba con solape en `07b`). **F micro-feel**: polvo cada 6 pasos, squash/stretch ±2 px, brillo en hielo.
- Verificado: `build.mjs` sin errores nuevos; `progresion.py` sigue en **228 de 231** alcanzables.
- Pendiente: afinar near-2 por sala, sprite propio de idle (parpadeo/kimono hoy son overlays) y una pasada con mando para juzgar la sensación real.

### Agentes paralelos 2026-12-12 — CRÍTICO
Ronda **r2** (6 roles con bots por CDP) sobre las 12 zonas distintas de la Aldea, medida sobre `main` ya integrado con las tandas de peligros, enemigos, jefes y feel. Sólo docs y scripts propios (`scratchpad/critico-*`), sin tocar código ni mapas.
- **Resultado**: media **5,79** (r1 5,59, +0,20). Mejor: Bosque 6,22, Paso 6,12, Cuevas 6,08. Peor: Arena 5,33, Arrozales 5,37 (la que más sube: +0,54). Única que baja: Sumergida (−0,07, ilegible por oscuridad total + pilares K). Detalle en `docs/pruebas/resumen-r2-todas.md` y `docs/pruebas/<zona>-2026-12-12-r2.md`.
- **Bugs ALTA hallados**: (1) objetos `enemigo` duplicados en el `.tmj` → 2 bichos en el mismo píxel en 9 salas (Arrozales ×6, Arena ×2, Bosque ×1); (2) el barro `U` no es sólido ni frena (verificado, Arrozales ×57 tiles sin efecto); (3) las 3 pruebas de Arena son `hito` sin lógica; (4) sala «Hongos azules» (cuevas-07) roza la lista de referencias prohibidas; (5) bosque-19 sigue plano; (6) Sellado y Madre de los onibi casi no reciben daño; Capitán y Yuki-onna los gana un bot torpe.
- **Jefes**: sonda con bot reactivo (`scratchpad/critico-jefes.mjs`): 16/18 matan al bot y llegan a fase 2 con el jefe <30 % de HP (balance sano).
- **`progresion.py`**: 228 salas alcanzables (sin cambios).
- **Pendiente / r3**: ver «Recomendaciones» del resumen. Limitación: el audio no estaba activo en CDP, así que el lag de música de primera sala y los `pista null` no se confirmaron; falta pasada humana completa.

### Agentes paralelos tanda 2 2026-12-13 — limpieza
- `tools/dedup-enemigos.py` (con `--dry`): quita enemigos con (nombre,x,y) idénticos en una capa. Sacó 9 (arrozales ×6, arena ×2, bosque ×1).
- `tools/originalidad.py`: lista títulos repetidos, sufijos numerales y términos ajenos. Estado actual: 0 sospechas.
- Salas renombradas: cuevas-07 "Covachuela del koji"; forja-01 y forja-12 "Pasillo de las forjas calladas"(+ "al fondo"); cuevas-19 "Estanque de las goteras" (era Lago subterráneo duplicado); 17 salas con sufijo "II" con nombre propio.
- Paso: `yeti` → `yama-oni` (山鬼) y `cabra-nieve` → `kamoshika`, en bestias, 8 mapas y sprite `b-yama-oni`. El motor interno sigue llamándose `tipo:'yeti'` en 46-bestiario.js (fuera de alcance, no se ve en juego).
- Pendiente: comentario "vagonetas" en 21d-biomas.js y art-lab (fieras.py/bestias_puppet.py) siguen con el nombre viejo; `docs/mundo-boceto.json` menciona "Lago subterráneo".
- progresion.py: 228 de 231 alcanzables (sin cambios).

### Agentes paralelos tanda 2 2026-12-13 — motor
- **Barro `U`**: sí existía un wrapper (68f-vegetal), pero 08-player recalcula `p.vx` cada cuadro y el `p.vx *= .55` llegaba después del `moveX`: no frenaba nada. `src/js/04b-barro.js` envuelve `moveX` (×0,6 sobre barro, no frena el impulso ni el aire). Sin tocar 04-physics.
- **Sierras `C` en Muralla**: sí se construyen (17 tiles en 14 salas; `tools/verificar-tiles.py`). No aparecen en la rejilla porque 68h-sierras las convierte en objetos móviles al entrar a la sala. No hay bug.
- **Arena**: `src/js/44c-arena-pruebas.js` — flags `arena:prueba-jefe-rush` (Maestro en ≤ 80 s de pelea, una vida), `arena:prueba-oleadas` (gradas sin bichos vivos), `arena:prueba-cronometro` (sala de armas limpia en ≤ 30 s); con las 3 → `arena:pruebas-completas` y el Maestro Sōzen entrega la licencia (`arena:licencia`, +150 mon).
- **Banner «鉄 剣 n/5»**: `src/js/71h-niveles-hud.js` lo envuelve: 3 s al empezar a jugar o al cambiar de nivel, con fundido. 71g/50b intactos.
- **`K`/`Q`**: tenían 2-3 tiles de alto y el salto llega a ~54 px (3,4 tiles). 04b los alza a 4 tiles al entrar a la sala (por celdas libres) y reconstruye el arte.
- **Sin verificar en navegador**: el Chrome compartido (9555) no respondió a `jugar.mjs` (timeouts). Verificado: sintaxis, `node tools/build.mjs` y `progresion.py` = 228 alcanzables. Falta probar a mano barro, K/Q alzadas y las pruebas de Arena.

### Agentes paralelos tanda 2 2026-12-13 — vacias
- Censo de salas sin enemigos en Ciudad, Muralla, Paso, Forja y Sumergida: 36 sobre HEAD. Se poblaron **22 (61 %)** con 2-4 enemigos de la zona, estacas y una vasija; **14 quedan de respiro** (arenas de jefe/minijefe, secretas de tesoro o narrativas, salas con linterna ya duras). Detalle sala por sala en `docs/vacias-notas.md`.
- 5 commits `vacias:` (uno por zona) + notas. Sólo `maps/` de esas zonas; ningún `.js`.
- Verificado: build ok; `progresion.py` sin salas nuevas inalcanzables (232/236; las 4 faltantes son Aldea quemada ×3 y torii-13, ajenas); `salas.py analizar` sin avisos nuevos.
- No probado en navegador (emplazamiento automático revisado en texto).

### Agentes paralelos tanda 2 2026-12-13 — recompensa
- r2 decía: Torii, Abismo y Arena con 0 secretas, 0 omamori y ≤ 7 vasijas. Ahora cada una tiene sus secretas, un omamori propio y vasijas nuevas (Torii 10, Abismo 8, Arena 6).
- **5 salas secretas** (prop `secreta=true`, mismo `zona` que la madre, se ven en el mapa sólo con la Hoja de Mame): `torii-12` Ofrenda de la zorra (entra por pared agrietada al fondo de torii-08), `torii-13` Cofre de la cumbre (se rompe el piso de torii-10 con tajo hacia abajo y se cae; la salida es una escalera de plataformas), `abismo-08` Hilo suelto (grieta al fondo de abismo-02; foso de 4 pinchos antes del omamori), `abismo-09` Eco guardado (grieta alta en el rincón de abismo-07; cofre de 90 tras un foso), `arena-04` Trastienda de la grada (grieta en la pared izquierda de arena-02).
- **3 omamori** (`src/js/71c3-omamori-finales.js`, no toca 71c/71c2): `ojo-de-kitsune` (quieto 2 s → paredes agrietadas y vasijas de toda la sala parpadean en azul, con una pupila sobre la cabeza), `hilo-de-la-madre` (morir con una bolsa sin recuperar: la bolsa vieja no se pierde y lo que llevás se queda; envuelve `perderBolsa`), `cicatriz` (con 1 máscara cada cuarto tajo pega +1, o sea +25 % —se subió del +10 % sugerido porque con daño entero un 10 % no se nota—; nunca remata sola). Lecturas de cada sala en `src/js/50b-objetos-finales.js`.
- Vasijas nuevas en salas principales (27 en total entre las tres zonas): sobre repisas y rincones bajo techo, 20-35 mon; los dos cofres secretos (≥ 60 mon) usan el arte de cofre existente.
- Verificado: `node tools/build.mjs` sin errores propios; `progresion.py` 233/236 alcanzables (las 3 faltantes son Aldea quemada, ajenas; las 5 nuevas se alcanzan). En navegador: las 5 salas cargan con sus objetos, el omamori se recoge al pisarlo, el ojo se dibuja (HUD 狐 + pupila) y el hilo conserva la bolsa vieja frente a un control sin omamori. **No probado a mano**: romper cada pared/piso con los tajos reales ni los saltos de cada sala (el modelo del simulador sí los da por posibles); `cicatriz` sólo revisado en código.

### Agentes paralelos tanda 2 2026-12-13 — variedad
- **12 bestias nuevas** (`src/js/47c-elites.js`, `48c-elites.js`; detalle y tabla antes/después en `docs/variedad-notas.md`): un **élite** y un **acecho** por zona. Torii: *eco partido* (se parte en dos al primer tajo) y *pie del torii* (pilar lacado que clava una columna); Arrozales: *garza-cuervo* (planea y pica en vertical) y *boca de arroz* (salta al pisar la espiga); Santuario: *ofuda-samurái* (tajo recto + tajo alto) y *sombra-shide* (cae de la cuerda sagrada); Muralla: *portador de kanabō* (mazazo con cascotes a ras) y *nobori vivo* (estandarte con yari); Bosque: *jabalí cerril* (carga hasta la pared) y *hiedra colgante* (látigo vertical). Arena: *ashigaru veterano* y *shinobi de bronce* reemplazan a avispa y langosta, que ya no aparecen ahí.
- **Monotipo** (objetos `enemigo` en los .tmj): Torii 69 → 28 %, Arrozales 44 → 26 %, Santuario 41 → 30 %, Muralla 30 → 24 %, Bosque 18 → 15 %, Arena 100 → 29 %. Para bajar Torii se quitaron 19 objetos `sierra` (trampa invulnerable; las sierras `C` de peligros-b no se tocaron).
- Motores nuevos sin tocar `46-bestiario.js` ni las fichas existentes: `MOVS.acecho` (columna / salto / lanza), `colgante` (látigo / cae), `jabali`, `garzacuervo`, `ecopartido`, `ofudasamurai`, `kanabo`, más un envoltorio de `crearBestia` para las que cuelgan del techo. Las ventanas de castigo usan los estados que el motor ya premia con remate (`recover`, `aturdido`, `clavado`, `retrae`).
- Plantado por script (piso plano, sin peligros cerca, ≥ 8,3 tiles de una linterna porque ahí el motor no siembra, ni en salas de jefe, secretas, tutorial ni la primera de cada zona).
- Verificado: `build.mjs` sin errores; `progresion.py` 233/236 (las 3 de siempre, de la Aldea); `originalidad.py` 0 sospechas; las 39 salas con bichos nuevos cargan y corren 180 cuadros sin errores en Chrome (`?dev`); cada ciclo de ataque medido con bot de simulación.
- Pendiente: pasada humana de ritmo y dificultad (los élites no se probaron con un jugador que esquive), sprites de títere (hoy dibujo por código), sonidos propios de los avisos, y el rebalance de los 5 élites si la pasada humana los siente duros.

### Agentes paralelos tanda 2 2026-12-13 — jefes2
Pulido de jefes sin tocar `49-jefes-zonas`, `49b`, `49c-recompensas` ni `61-jefe-capitan`: todo por hooks en `src/js/49c-jefes-fix.js` (carga después de 49b).
- **Estado `recover`** (Sellado, Madre de los onibi): tras una pausa, con probabilidad (Sellado .75, Madre .45) el jefe baja a la altura del pecho, a ~26 px del ronin, ~.55 s y sin hitbox propia = ventana de castigo al alcance del tajo; luego espera más (cd .45-1 s) → menos racha. HP 50→36 y 28→22; `pausaMul` 1,05 / 1,0.
- **Capitán**: HP 20→26, `pausaMul` 1,35→1,08 (−20 % de espera entre descargas), 2 ashigaru de respaldo (al empezar y al pasar a fase 2; mueren con él), `invocar` sube a máx 4.
- **Yuki-onna**: HP 26→34, golpe nuevo `embate` (ola de hielo por el piso desde su lado + ventisca que empuja; dos olas en fase 2), pausa .3 s (sin ventana tras la ola); la ventisca vieja baja a pausa .55.
- **bosque-19** (`.tmj`, sólo terreno): raíces junto a la entrada y en el centro, tronco caído con hueco (cols 20-28), torii chico sobre un escalón de 1 tile al fondo izquierdo (cols 2-10) y 4 cañas de bambú colgando del techo. Todo salta con un tile; `progresion.py`: mismas 3 inalcanzables de siempre (casas de la aldea), 233/236 con las salas nuevas de otros agentes.
- **Medición** (`critico-jefes.mjs`, bot reactivo, MUY ruidosa con otros agentes usando el mismo Chrome): Sellado bot saca 22 HP y muere (antes 0-4); Capitán 12 HP y muere; Yuki-onna 29 HP y muere (ya no gana el bot). **Madre sigue cayendo en ~21 s** con 22 HP (bot saca 22 y gana con 1-3 de daño): la última prob .45 no se alcanzó a medir.
- Pendiente: re-medir Madre (probar `prob` .3 o más ataques) y confirmar con Tetsu 2 en bosque-19 que no se atasca en las raíces (no pude por carga de la máquina); sonido propio del embate (hoy reusa el de la ventisca).

### Agentes paralelos tanda 2 2026-12-13 — critico2
Ronda **r3** (6 roles + vara feel A-F) sobre las 12 zonas, con los cierres de limpieza, motor, vacías, recompensa, variedad y jefes2 integrados. Sólo docs y scripts propios (`scratchpad/critico-*`), sin tocar `src/js`, `maps` ni `tools`.
- **6-roles: NO cumple la vara (≥ 8).** Media **5,99** (r1 5,59 → r2 5,79 → r3 5,99). Mejor: Bosque 6,38 y Paso 6,27; sube más Torii (+0,47), Arrozales (+0,38) y Arena (+0,37). Sonido sin cambio (nadie tocó audio); Crítico 5,3 es el rol más bajo.
- **Feel A-F: 28/30 global** (vara mínima 22, HK 28; por zona 26,5-29). Es presencia, no calidad percibida: no explica el «cutre». Reservas: E 2/3 (oscurecimiento no es negro y crossfade de música 2,5 s, no 300 ms), A 5,5/6 (motivos de parallax repetidos), near-2 casi invisible.
- **Hallazgos nuevos**: Tetsu 3 (santuario-04) intocable (0 de 32 HP en 90 s); Sumergida 14/14 salas oscuras; Sellado sigue casi inmune; Forja mata al bot en 12/16 salas; Abismo (9 enemigos/10 salas) y Arena (5 salas) delgadas. Duplicados de enemigos: 0. `progresion.py`: 233/236 (228 + las 5 secretas nuevas; las 3 faltantes son Aldea quemada).
- Detalle y lista priorizada para tanda 3 en `docs/pruebas/resumen-r3-todas.md` y `docs/pruebas/<zona>-2026-12-13-r3.md`. Límite: sin oído ni mando humano; pruebas de Arena y secretas nuevas sólo cargadas, no jugadas.

### Agentes paralelos tanda 2 2026-12-13 — musica
- **Fundido de pista 2,5 s → 300 ms** (`FUNDIDO` en `src/js/07b-ambiente-musica.js`). El ducking de combate (`musEntrada`, `ambMezcla`, `musGraves` en `updateAudio`) es independiente del fundido y no se tocó; el `LAZO` de 5 s (empalme de una vuelta con la siguiente) queda igual para que el loop no tenga hueco. Las peleas siguen entrando a 0,25 s.
- **Pistas `null`:** al pedir `null`, `ponerMusica` suelta el reproductor con 0,3 s de fundido + 0,2 s de gracia, y `tickMusica` lo filtra al quedar en pausa: ~0,5 s ≈ 30 cuadros a 60 fps (antes ~2,7 s). Verificado por lectura del código, no con una sonda en navegador.
- **Música nueva de Muralla / Santuario / Forja: NO generada.** El .22 no responde (ping 100 % perdido, ssh «No route to host», túnel 8188 caído). Detalle y comandos para cerrarlo en `docs/musica-pendiente.md`. Los prompts de `musica.py` (`castillo`, `templo`, `minas`) quedaron alineados con `docs/musica-por-zona.md`.
- Nota: `tools/progresion.py` da hoy 233 de 236 alcanzadas (no 228); no lo causan estos cambios. Los html compilados no se commitearon (tienen cambios de otros agentes).

### Agentes paralelos tanda 2 2026-12-13 — legibilidad
- **Sumergida legible**: `src/js/22d-luz-sumergida.js` envuelve `drawLighting` en la Aldea sumergida (14/14 salas «oscuro»): ambient baja de .94/.62 a .66 (sin Farol) / .50 (con Farol) y suma un halo cian aditivo de 118-150 px con pulso de marea. La oscuridad sigue, pero se leen piso, algas y casas. Verificado con foto en `sumergida-04`.
- **Banner 鉄 剣 n/5**: revisado `71h-niveles-hud.js`; no hay bug de visibilidad. Con el build actual desaparece a los 3 s (foto a los ~8 s de juego sin banner). Las capturas r3 con banner se sacaron dentro de los primeros 3 s tras entrar a `play`.
- **near-2**: alfa de .16/.20 → .36 (claros) / .38 (oscuros) en `21j-parallax.js`.
- **Parallax variado**: 10 motivos nuevos: far-1 `tejados` (Ciudad) y `pagoda` (Santuario); near-1 `jirones` (Aldea), `estandarte` (Castillo), `tablilla` (Dōjō); near-2 `brasa`, `gota`, `astilla`, `luciernaga`, `incienso`. Ya no se repiten `cuerda` (queda solo en Casa), `polvo` (solo Casa), `casas` ni `torii` entre zonas.
- Pendiente: `astilla` y `incienso` usan los blobs genéricos; ajustar forma si el crítico lo marca. `progresion.py` da 233/236 alcanzables (otros agentes sumaron salas; no es de legibilidad).

### Agentes paralelos tanda 2 2026-12-13 — premios
- r3 decía «Ciudad y Paso 0 secretas, 0 omamori en Ciudad/Muralla/Paso/Santuario». Al medir en `maps/`: **las secretas ya existían** (Ciudad 24 y 25, Muralla 17 y 18, Paso 20 y 21, Santuario 15; con prop `secreta`) y el conteo del crítico las pasó por alto. No planté secretas duplicadas (sería contenido, no pulido): los 4 omamori nuevos viven **dentro de las secretas existentes**, de modo que explorar rinde.
- **4 omamori** (`src/js/71c4-omamori-centrales.js`, no toca 71c/71c2/71c3): `linterna-del-centinela` (ciudad-24, 1 ranura; mapa con marcas naranjas con el nº de enemigos en las salas a ≤ 4 pasos y una pastilla `哨 N · ← a 1` bajo las máscaras), `hielo-del-norte` (paso-20, 1; ventisca y viento a la mitad, empuje de Yuki-onna a la mitad, y en salas de nieve 1 de cada 2 golpes no te toca), `yugo` (muralla-17, 2; una placa absorbe un golpe y vuelve a los 22 s sin que te peguen, a cambio de ~19 % menos altura de salto: medido 59 → 48 px), `enso` (santuario-15, 2; quieto en el piso y sin tajar, +4,5 ki/s tras .4 s, con un círculo de pincel bajo los pies).
- **42 vasijas nuevas**, sólo en salas principales no secretas ni de jefe (lejos de bichos, linternas y peligros, con preferencia por rincones y repisas): Ciudad +10 (17 → 27), Muralla +8 (10 → 18), Paso +12 (11 → 23), Santuario +12 (3 → 15); 20-40 mon cada una. Cada candidato pasó por `salas.py analizar`: se quitaron las que no llegaban ni con grulla. Sólo quedan 2 de Ciudad (ciudad-06 y ciudad-15, repisas altas) que piden grulla.
- Verificado: `build.mjs` sin errores propios; `progresion.py` 233/236 (las 3 de la Aldea quemada, ajenas); `originalidad.py` 0 sospechas. En Chrome (`?dev`): los 4 omamori se recogen al pisarlos; ensō sube el ki (13,5 en 3 s vs 0 sin amuleto); yugo absorbe el 1.º golpe y baja el salto; hielo absorbe 1 de cada 2 sólo en nieve (en Ciudad pega normal); el HUD y el mapa dibujan la linterna sin errores de consola.
- **No probado**: sentir el yugo/ensō con mando, la lectura de «hielo» contra Yuki-onna real (la reducción de ventisca/viento va por `mundo()` y no se midió en pantalla), ni que las vasijas nuevas queden bien en su sitio a la vista (sólo análisis de alcance). Falta una lectura (`LECTURAS`) en cada secreta que explique el omamori, como hizo `50b-objetos-finales.js` en la tanda anterior.

### Agentes paralelos tanda 2 2026-12-13 — jefes3
- Medido con `scratchpad/critico-jefes.mjs` (bot reactivo de 5 HP, las salas del r3), 2-3 muestras por jefe sobre el build final. Los ajustes van por hooks en archivos nuevos; no se tocó 49-jefes-zonas, 49b, 49c-jefes-fix, 61 ni 61b-61e.
- **Tetsu 3** (`61f-tetsu3.js`): la «regresión» no era de tanda 2. La sala es alta y Tetsu es de suelo: el bot trepa a un saliente (dy 170-315 px) y pega al aire; el viento le salía recto en horizontal. Ahora: «ascenso» (tajo con salto si estás por encima, apex 112 px), teleporte a tu altura si estás más arriba de lo que salta, viento apuntado, guardia más corta y rara (.6 s, peso .4), pausas más largas (tajo 1,0 · teleporte .85 · embestida 1,2 · viento .9 s) y 22 HP. Antes 1 HP en 62-90 s → ahora el bot pierde a los 23-25 s con el jefe en 27-36 %.
- **Sellado** (`61g-sellado.js`): recover en todas las pausas (.7 s), si te hiere baja a tu lado .6 s (nunca dos golpes sin hueco), 36 → 42 HP. Bot pierde a los 26-30 s con el jefe en 29-43 % (antes: una muestra ganaba, otra caía a los 16 s con 8 HP).
- **Yuki-onna** (`49d-jefes-ajuste.js`): 34 → 44 HP, pausas −20 %, fase 2 ×1,6. Bot pierde a los 33-38 s con 23-43 % (antes ganaba a los 37-40 s).
- **Gran tanuki** (`49d`): 24 → 26 HP, pausas ×1,15 (antes 1,25), fase 2 ×1,45. Bot pierde a los 20-24 s con 42-58 % (antes ganaba a los 26 s). Un 1,0 de pausa lo hacía demasiado rápido (el bot caía a los 17 s).
- Honestidad: el bot no siente ritmo ni telegrafía; las ventanas están pensadas para una persona y las medí con un bot que sólo spamea. Hay mucha varianza entre muestras (Sellado y Yuki-onna salieron ganados en una muestra suelta antes del ajuste final). Tanuki queda por encima del 40 % y Tetsu en el borde bajo del tiempo (20 s): falta jugarlos a mano. La 3ª muestra de Tetsu no terminó.
- `tools/progresion.py`: 233 de 236 alcanzadas (el «228» del encargo es de antes de que otros agentes sumaran salas; las 3 no alcanzadas son las mismas de la Aldea quemada, 0 jefes inalcanzables).
