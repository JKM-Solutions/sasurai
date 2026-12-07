# Verificación de la Aldea sumergida (14 salas, sumergida-00 a 13)

Fecha 2026-12-07. Pestaña propia `v-sumergida`, Chrome propio para el bot de jefes (ya cerrado).

## Resumen
- La zona es una rama OPCIONAL y sin salida propia: se entra por el agua de `cuevas-14` (exige el Aliento de kappa) y termina en la Fosa del Umibōzu (`sumergida-12`), que da el Paso de sombra. Es un callejón: todo lo que hay se vuelve por donde se vino.
- Barrido de las 14 salas: sin excepciones de consola, sin enemigos dentro de roca, sin trampas ni pinchos al entrar (42 entradas probadas: izquierda, centro y derecha de cada sala).
- Umibōzu es vencible (bot, 2 de 2), otorga `sombra` y abre el portón (probado).
- Contenido muy escaso: 23 enemigos de 4 tipos, 3 lecturas, 5 vasijas, 3 linternas, 0 NPC, 0 omamori, 0 hierro, 0 fragmentos. La sala secreta (13) está VACÍA.
- Arte: casi final con el Farol de alma; sin él la zona es casi ilegible.

## Errores (con gravedad)
- ALTA (contenido/diseño): `sumergida-13` (secreta, «La aldea de antes del fuego») es un corredor de 3 tiles sin objetos, enemigos ni escena. Se llega rompiendo 3 tiles agrietados (2 tajos hacia abajo, sin habilidad) y no hay premio. La recompensa del secreto no existe. La sala es una cámara de 28 tiles abiertos sobre 510.
- MEDIA (legibilidad): sin el Farol de alma el terreno y las plataformas casi no se ven (sólo un halo alrededor del ronin). La zona es la segunda oscura y el farol viene de otra zona; un jugador que entre sin él (el kappa llega antes) ve mal. Contraste ronin/fondo bueno sólo dentro del halo.
- MEDIA (diseño): la entrada son 5 tiles de agua en `cuevas-14` y 5 en `sumergida-00`; sin kappa, el agua te devuelve a la orilla (probado, no daña, no es trampa). Pero no hay ninguna indicación en 00 de que haya que volver con kappa: el jugador que la alcance por otra vía no la verá, es sólo por esa agua.
- BAJA: `sumergida-06`, `-07` y `-11` casi vacías (0-1 enemigos); `sumergida-07` «Templo sumergido» tiene un solo pez. Sala 12 sin plataformas (arena plana de 90 tiles).
- BAJA: Umibōzu hace 16 de los golpes por ahogados invocados; no es bug, pero el combate es sobre todo contra los adds.
- No hubo excepciones, no se detectó nada roto de progresión. No probado a mano: el regreso hacia arriba por los 5 pozos verticales (sólo la simulación estática dice que no hay trampas; los pozos tienen terrazas que parecen trepables).

## Arte
Fotos vistas: 00 (entrada), 04 (casas), 12 (jefe), 13 (secreta), 08 con farol.
- Con farol: fondo pintado por IA estilo pixel-art (casas ahogadas, siluetas de templo, luces y algas), agua con ondas, terreno con textura. Es coherente con la Aldea y de calidad cercana a final. Estado: casi final.
- Sin farol: casi todo negro y azul, luciérnagas; dramático pero poco jugable. Fondo repetido entre salas.
- Pista musical: hay tema propio `sumergida` en PISTA_TEMA y ambiente de agua/burbujas, y sfx `paso:agua`. No juzgué la calidad del audio.
- Sin choques de estilo vistos. El kanji y el HUD (灯 河 影) conviven bien.

## Jefes
| Jefe | Sala | Resultado |
|---|---|---|
| Umibōzu (`umibozu`) | sumergida-12 | Vencible con el bot (2 de 2): 155 s y 109 s, 30 golpes dados (vida 32), 16 y 11 golpes recibidos (16 de ahogados invocados, 5 de anguilas, 4 ondas, 1 tragar). Con dev: la escena arranca, los 3 tiles G cierran la sala; al caer, `abilities.sombra = true` y G pasa a 0 (portón abierto), flags `jefe:umibozu`. Patrones: lluvia, círculo, invocar, tragar; segunda fase onda, círculo, disparo. |
Interpretación: 30 golpes para 32 de vida es una pelea corta si se ignoran los adds; el bot sufre más por los invocados. Es el único jefe de la zona; no hay minijefe.

## Progresión
- Entrada: `cuevas-14` (borde izquierdo, agua en cols 0-4 filas 29-31) → `sumergida-00` (agua en cols 25-29). Requiere kappa (arrozales-09, jefe-kappa-dique).
  - Probado: sin kappa, caminar 240 cuadros a la izquierda desde la orilla deja al ronin en la orilla (el agua lo devuelve); con kappa cruza y aparece en `sumergida-00`.
- Ruta: 00 → 01 → 02 → 04 → 05 → 08 → 10 → 11 → 12 (jefe). Ramas ciegas: 03 (desde 02), 06 → 07 (desde 05, con linterna), 09 (desde 08), 13 secreta (desde 11).
- Salida: no hay. La zona no abre nada más; sólo da `sombra`, que según la simulación necesita {iai, kappa} y abre «Del otro lado».
- Compuertas probadas: agua honda W (sin/con kappa), pared agrietada X en 11 (se rompe con 2 tajos hacia abajo, NO exige habilidad; da a la sala 13 vacía), portón G del jefe (cierra al empezar y abre al vencerlo). La salida de 13 hacia arriba se puede hacer con salto simple (probado sin doble salto ni impulso).
- Sin trampas ni bloqueos hallados; con pozos de W en el piso (2 a 7 tiles) que sólo devuelven.
- Veredicto: completable.

## Contenido
- Enemigos colocados 23, 4 tipos: kappa-viejo 8, pez 6, ahogado 5, anguila 4. Más 2 tipos invocados por el jefe (ahogado y anguila).
- NPC 0 · lecturas 3 (lápida «sumergida-1», jizō «sumergida-2», mirador) · vasijas 5 · omamori 0 · hierro 0 · fragmentos de máscara 0 · linternas 3 (01, 07, 11) · palancas 0 · secretas 1 (vacía) · jefes 1 · habilidad 1 (sombra).
- Texto de historia: tres líneas de lectura con una buena idea («la aldea ya había ardido una vez y se había hundido»), pero sin personajes ni escena.
- Falta frente a un metroidvania de venta: variedad (sólo 4 enemigos, ninguno exclusivo del agua con mecánica propia salvo la corriente), un minijefe, coleccionables (ningún omamori ni fragmento), NPC, premio en la secreta, y algo que justifique la ida y vuelta de una rama opcional.

## Duración
Supuestos: 6,75 tiles/s, caminos medidos sobre los mapas reales (camino de tiles abiertos de la entrada al jefe: 210 tiles ponderados / 261 pasos de 4 vecinos), sin pelear; la medición dentro del juego de un tramo no salió limpia (el bot de saltos se atascó en un escalón), así que es estimación.
- Cruce directo entrada a jefe: unos 40-60 s (30-40 s de carrera + pozos y saltos). Ida y vuelta: 1,5-2 min.
- Primera vez (explorando, 23 enemigos, linternas, probar el secreto, muertes, jefe en 3-4 intentos de 2-3 min): 15-25 min.
- 100 % (todo + secreta vacía): 20-30 min. La zona aporta unos 20-30 min a una partida de venta; no pesa frente a HK.

## Qué falta para vender
1. Llenar la sala secreta (omamori, fragmento o lectura de lore) y las salas vacías (06, 07, 11).
2. Al menos un enemigo y un minijefe propios del agua (corrientes, anguila eléctrica, etc.) y duplicar la densidad (1,6 por sala hoy, 1,64 de la media).
3. Coleccionables: ningún omamori ni fragmento aquí.
4. Aviso/legibilidad de la oscuridad: pista de que se necesita el farol, o un halo mayor.
5. Dar al jefe plataformas y variedad (hoy arena plana), y equilibrar los adds.
6. Probar a mano el regreso vertical y una partida real con muertes.
