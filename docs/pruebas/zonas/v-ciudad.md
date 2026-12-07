# Verificación: Ciudad del castillo + Arena de los kenshi (2026-12-07)

Zona: 28 salas `ciudad-00..27` + 4 salas `arena-00..03` = 32 salas. Probado en el juego real (Chrome 9555, pestaña `v-ciudad`, pasos con `dev.step`), más simulación estática (`tools/progresion.py`).

## Resumen
- Las 32 salas cargan, 30 cuadros de simulación cada una, sin excepciones ni `window.onerror`; ningún enemigo dentro de roca ni fuera de la sala.
- Entrada: arrozales-13 -> ciudad-00 (sin requisitos). Salida: ciudad-21 (Capitán) -> portón G -> muralla-00. Probado: el portón bloquea (x se frena en 934, borde en 944) y abre al caer el Capitán; se pasa a muralla-00.
- Los 3 minijefes son vencibles por el bot (Hermanos 2/2, Maestro 2/2, Capitán 1/2; ver Jefes).
- Arte atmosférico y coherente, aspecto de "casi final" (fondos pintados, farolillos, siluetas), pero todas las salas comparten el mismo cielo/siluetas y el terreno es blando/borroso.
- Contenido flaco: 42 enemigos de 9 tipos, 6 NPC, 4 lecturas, 11 vasijas, 1 omamori, 2 fragmentos de máscara, 4 linternas, 0 hierro, 0 palancas. La Arena es de 4 salas y 2 tipos de enemigo.
- Nada probado de punta a punta a mano: no se corrió la zona entera caminando (los saltos de la ruta no se ejecutaron); la alcanzabilidad sale del modelo estático más pruebas puntuales de compuertas.

## Errores (con gravedad)
- BAJA - Capitán (ciudad-21): el piso de la arena tiene estacas (cols 32-34, fila 32); en la vuelta que el bot perdió murió 6 veces por "pinchos/agua" de 7 golpes. Puede ser límite del bot, pero conviene revisar que no sean un castigo injusto en pelea.
- BAJA - ciudad-27 (Pozo del templo): al entrar con `dev.ir(...,40,40)` ya llegó con 4/5 de vida (daño al aparecer); no se pudo atribuir (agua/ashigaru en 3,14).
- BAJA - Música: no pude confirmar con el audio congelado que arena-* cambie a la pista `dojo` (existen `audio/musica/ciudad.mp3` y `dojo.mp3`, `falta` está vacío; en arena-02 `dev.audio().pista` seguía en `ciudad` tras 120 cuadros).
- BAJA - Diseño de descansos: sólo 4 linternas (ciudad-01, ciudad-12, ciudad-23, arena-02). Ninguna entre ciudad-12 y el Capitán (ciudad-21): ~6 salas de vuelta (~1 min corriendo) tras cada derrota.
- Sin hallazgos bloqueantes. Falsos positivos descartados: "jugador dentro de roca" en el barrido venía de forzar la aparición en (40,40), no del juego.

## Arte
Fotos: ciudad-00, 05, 06, 13, 21, 22, arena-02, ciudad-24.
- Estado: CASI FINAL. Cielo rojizo con pagodas, cables con farolillos, siluetas de casas, hojas, pasto en primer plano, vasijas/cartel/pila de bambú (ciudad-00, -22, -24). Personajes (ronin, samurai, ninja) con sprites ya trabajados; el ronin con bufanda roja se lee bien sobre el fondo oscuro en tejados.
- Contraste: bueno en exteriores; en ciudad-21 (sala del Capitán, muros enormes oscuros) y en el interior de ciudad-06 el ronin se pierde contra el muro negro casi sin detalle (ciudad-21 se ve vacío: gran pared lisa).
- Choques: el terreno son bloques blandos/borrosos de baja resolución frente al fondo pixelado y los sprites nítidos (estilo mezclado); en arena-02 (tema dojo) una barra negra vertical fija cruza la sala (parece columna sin textura = placeholder).
- Repetición: las 28 salas de ciudad usan el mismo cielo y siluetas; faltan variantes por barrio (puerto, cuartel, teatro, baños).
- Música: pistas propias existen para `ciudad` y `dojo`; no se escuchó.

## Jefes
Bot de equilibrio (`__bot`), 2 vueltas, en la pestaña propia (con dash/double/kappa por modo dios).
| Jefe | Sala | Resultado | Tiempo | Golpes dados / recibidos |
|---|---|---|---|---|
| Hermanos ninja (hp 20) | ciudad-05 | 2/2 victorias | 36 s y 52 s | 18 / 4 y 18 / 5 (teleporte x8, un ninja invocado) |
| Capitán de los arcabuces (hp 22) | ciudad-21 | 1 victoria, 1 derrota por tiempo (240 s) | 15 s | 20 / 3; la perdida: 5 / 7 (balas x2, pinchos/agua x6) |
| Maestro de armas (hp 26, opcional) | arena-01 | 2/2 victorias | 21 s y 24 s | 24 / 4 y 24 / 3 |
- Ningún minijefe da habilidad (no tienen `habilidad`); el Capitán abre el portón (verificado: grid G -> ".", flag `jefe:capitan-arcabuces`); el Maestro da por el NPC maestro-dojo un cinturón (+1 ranura de omamori), no probado en juego.
- Hermanos y Maestro parecen fáciles para el bot (menos de 1 min, 3-5 golpes recibidos): posible falta de reto; el Capitán es el más duro por las estacas y balas.
- Nota: el bot oficial en Chrome propio no arrancó por la carga de la máquina (load 55-57) y el juego en tiempo real; corrí el mismo bot (`bot.js`) en la pestaña `v-ciudad` con pasos congelados.

## Progresión
- Entrada sin requisitos desde arrozales-13 (por Aldea -> Bosque -> Arrozales).
- Ruta crítica en zona: 00-01-02-03-04-05(Hermanos)-06-07-08-09-12-13-14-15-16-17-18-21(Capitán)-muralla-00. Simulación: sin habilidades se llega a ciudad-21 y a la Arena.
- Probado en el juego:
  - G (portón del Capitán, ciudad-21 col 59 filas 12-14): bloqueado antes (x frena en 934); abierto tras vencer al Capitán; pasa a muralla-00.
  - W agua honda (ciudad-22, filas 12-14 borde oeste, a ciudad-27): sin kappa frena en x=76 (borde); con kappa cruza a ciudad-27.
  - X pared agrietada (ciudad-23 borde este, a ciudad-24 secreta): bloquea (x 454) y se abre con tajos; llega a ciudad-24 (casa de té).
- Sólo por simulación: ciudad-26 (omamori `kame`) exige yamori/kaginawa/tengu (subida de ~10 tiles con argollas `A` en ciudad-20); ciudad-27 requiere pasar W (kappa) y no se alcanza sin él; arena-00..03 se alcanzan sin habilidades por ciudad-22.
- Trampas: ninguna según el modelo (0 salas sin retorno). Salas de dificultad desigual: nada marcado como imposible; los saltos no se ejecutaron.
- Veredicto: completable (con la salvedad de que no se caminó la ruta entera a mano).

## Contenido
- Salas 32 (2 secretas: ciudad-24 casa de té, ciudad-25 alcantarillas).
- Enemigos 42 colocados, 9 tipos: sohei 7, samurai 6, arcabucero 6, perro-guardia 5, ninja 5, ashigaru 4, avispa 3, langosta 3, farolero 3 (1,3 por sala).
- Jefes: 3 minijefes (Hermanos, Capitán, Maestro de armas opcional).
- NPC 6: kosuke (tienda), cartógrafo, gonbei-ciudad, geisha, mame, maestro-dojo. Lecturas 4. Vasijas 11. Omamori 1 (kame, ciudad-26). Fragmentos de máscara 2 (ciudad-24, -25). Linternas 4. Hierro 0. Palancas 0.
- Escenas: las 3 de jefe.

## Duración
Supuestos: 6,75 tiles/s (no medido en el juego: mis pruebas de carrera se atascaron en escalones, sin salto); distancias del modelo (Dijkstra de `progresion.py`, factor 1,35 de rodeos); ~1,5 min por sala la primera vez; 6 min por jefe en la primera vez.
- Cruce directo (ciudad-00 a la salida, corriendo sin pelear): ~650 tiles = ~1,6 min (2,2 min con el factor de rodeos); más el Capitán (la salida lo exige): +0,5 a 4 min. Total ~2-6 min.
- Primera vez (explorando, peleando, muriendo): 18 salas de ruta x 1,5 min + 2 jefes x 6 min + 20 % de muertes = ~45-55 min.
- 100 % de la zona (32 salas, 42 enemigos, secretas, omamori que exige habilidades de más adelante, Maestro, 2 fragmentos): ~75-95 min.

## Qué falta para vender
- Variedad: 9 tipos en 32 salas; sólo 3 minijefes y 6 NPC. Un metroidvania de venta necesita 2x en tipos y mini-jefes con ataques distintos; la "Arena de los kenshi" (4 salas, avispas y langostas) no cumple su promesa de arena: faltan combates en oleadas/cierre de salas, ranking, y enemigos de espada.
- Coleccionables: 1 omamori, 2 fragmentos, 0 mejoras en 32 salas; poca razón para explorar.
- Descansos: sólo 4 linternas; agregar una antes del Capitán y otra en la Arena.
- Arte: variar fondos por barrio, texturas de terreno más nítidas, resolver contraste en salas de muro oscuro (ciudad-21), reemplazar la columna negra de arena-02.
- Historia: 4 lecturas y 6 NPC; la ciudad (ciudad de un castillo con un capitán que cierra el paso) tiene buenas líneas (geisha, Kuroda) pero poco peso narrativo por sala.
- Pruebas: falta correr la ruta completa con el jugador real (saltos) y medir el tiempo humano; falta pasar el bot de jefes en tiempo real sin carga.
