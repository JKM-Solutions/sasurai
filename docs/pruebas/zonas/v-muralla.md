# Verificación: Muralla y torre del castillo (muralla-00 a muralla-19, 20 salas) — 2026-12-07

## Resumen
- Zona chica y corta: 20 salas (2 secretas), 27 enemigos colocados, 2 jefes, 2 NPC, 3 lecturas, 9 vasijas. Sin omamori, sin hierro, sin fragmentos de máscara, sin palancas.
- Barrido automático de las 20 salas con todas las habilidades: 0 excepciones, 0 errores de consola, ningún enemigo dentro de roca ni fuera de sala, ninguna sala atrapa al jugador.
- Los dos jefes son vencibles con el bot (Halconero 24 hp en ~17 s; Daimyo 38 hp en ~35 s). Halconero otorga kaginawa (comprobado); el Daimyo no otorga nada.
- No cerré a mano la salida de la zona (muralla-16, pozo, hacia paso-00). Con yamori se sube pegado a la pared izquierda hasta la fila 8, pero un saliente de roca (fila 7, cols 0-2) queda justo bajo el hueco de salida; el camino que queda es la pared derecha (col 17) y no lo logré con inputs. Veredicto: completable con dudas.

## Errores (con gravedad)
- ALTA (duda, no confirmada como bug): muralla-16, pozo de 34 filas sin plataformas. Salida a paso-00 arriba a la izquierda (col 0, filas 4-6), con roca en fila 7 cols 0-2 debajo. Prueba: sin yamori no sale de la fila 31 (ni con doble salto + dash + kaginawa + tengu: sigue en 1,31); con yamori llegó a 1,8 y quedó bajo el saliente. Las 2 argollas (A) están en filas 2-3, fuera de alcance desde el suelo. Falta playtest humano de la ruta por la pared derecha.
- MEDIA: la zona no tiene compuertas B, G, K ni W; sólo X (tablones, en 14 y 15), V (corrientes, en 14) y A (argollas, en 16). Nada obliga a tener kaginawa; confirma el hallazgo de la simulación.
- MEDIA: muralla-12 (Daimyo) es un callejón sin salida propia y sin recompensa verificada (sin habilidad, sin portón: 0 objetos puerta).
- MEDIA: salas sin enemigos: 04, 07, 12, 13, 16, 17, 18. muralla-09 tiene un enemigo (samurai) en el mapa que no aparece vivo tras 30 cuadros; probable activación por escena, no verificado.
- BAJA (harness): el Chrome 9555 es compartido y los bots de otros verificadores navegan la primera pestaña; mi pestaña se recargó varias veces. El bot de equilibrio sólo anda con Chrome propio.
- Excepciones en el barrido: ninguna (window.onerror vacío).

## Arte
Estado: casi final. En 8 fotos (00, 05, 07, 11, 12, 14, 16, 17): parallax de torres y pinos en silueta, almenas con borde claro, estandartes rojos, linternas con kanji, pétalos, hierba delantera; el ronin (sombrero, bufanda roja) se lee bien contra el fondo violeta. Sin rectángulos ni placeholders. Críticas: muy repetitivo entre salas (mismo muro liso, misma pagoda); el pozo de 16 no se lee como pozo; la roca de 07 y 14 es un bloque liso; enemigos pequeños con poco contraste contra el muro. Audio/pista propia de la zona: no medido, no afirmo nada.

## Jefes
| Jefe | Sala | HP | Tiempo bot (2 vueltas) | Golpes dados / recibidos | Resultado |
|---|---|---|---|---|---|
| Halconero | muralla-07 | 24 | 17,9 s y 16,7 s | 22 / 3 y 22 / 1 | vencible; al caer, kaginawa = true |
| Daimyo | muralla-12 | 38 | 34,5 s y 38 s | 36 / 2 y 36 / 6 | vencible; sin habilidad ni portón |
Bot de tools/equilibrio, VUELTAS=2, Chrome propio. Daimyo: golpes iai x6 y embestida x2. Dificultad para un humano no medida.

## Progresión
- Entrada: desde ciudad-21 (izquierda) a muralla-00, tras el Capitán de arcabuces. Salida: muralla-16 (izquierda, arriba) a paso-00.
- Camino principal por huecos reales: 00, 02, 01, 03, 04, 05, 06, 07 (Halconero), 08, 16. 09-10-11 y 13-15-17-18-19 son torre alta y salas opcionales; 12 (Daimyo) cuelga de 09/10.
- Compuertas probadas: Halconero concede kaginawa (verificado); pozo 16 gatea con yamori (probado en 4 combinaciones). No hay B/G/K/W. X y V no probadas.
- Trampas: ninguna detectada.

## Contenido
- Enemigos (27, 6 tipos): ninja, samurai, halcón, tronera, acorazado, arcabucero.
- NPC 2 (Heisuke en 04, Mame en la secreta 17), lecturas 3, vasijas 9, secretas 2, jefes 2.
- Faltan: amuletos, mejoras, máscara, linterna propia, palancas.

## Duración
Supuestos: 108 px/s (6,75 tiles/s) sin pelear; trepada ~4 tiles/s; estimado por el mapa, no cronometrado.
- Cruce directo: ~2,5-3 min (≈280 columnas y ≈200 filas).
- Primera vez (explorando, peleando, muriendo): ~25-35 min.
- 100 % de la zona: ~45-60 min. Aporta ~0,5-1 h frente a 27-65 h de Hollow Knight.

## Qué falta para vender
1. Recompensa: el Daimyo no da nada; amuleto, mejora, linterna, máscara.
2. Variedad: 6 tipos de enemigo, 1,35 por sala; segundo minijefe.
3. Compuertas con sentido: que la zona exija kaginawa/grulla/tengu.
4. Arte: más variación entre salas; un pozo con lectura de pozo.
5. Playtest humano del pozo 16 y salida a paso-00, y de X y V.
