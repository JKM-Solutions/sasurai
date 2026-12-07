# Verificación de zona: Cuevas del pozo (2026-12-07)

## Resumen
- 20 salas (cuevas-00 a cuevas-19), barridas todas con el juego real: 0 excepciones, 0 enemigos dentro de roca o fuera de sala, ningún jugador atrapado con spawn normal.
- Los dos jefes (Tsuchigumo, Madre de los onibi) los vence el bot de equilibrio. Tsuchigumo da yamori (comprobado); la Madre no da ninguna habilidad.
- Entrada probada: la barricada B de pozo-seco bloquea sin iai y deja pasar con iai+impulso. Las dos paredes X se rompen con 4 tajos y llevan a las salas secretas 17 y 18. El agua honda W de cuevas-14 frena sin kappa y deja pasar con kappa hacia sumergida-00.
- Es la zona mejor armada que se vio en el arte, pero con poca densidad: 30 enemigos en 20 salas (11 de las 20 salas tienen 0 o 1), 5 tipos de bicho comunes, 1 omamori, 2 NPC, 3 lecturas, 0 hierro, 0 fragmentos de máscara.
- Limitación: el 100 % de la zona NO se recorrió a mano; la progresión fina entre salas (saltos reales) sólo se apoya en la simulación estática.

## Errores (con gravedad)
- (media) Madre de los onibi (cuevas-12) no entrega habilidad ni ficha de recompensa: es un jefe de zona cuya victoria sólo abre portón. Según la simulación no hace falta para avanzar, pero el jefe se siente sin premio. Verificado por mapa (propiedades de cuevas-12 sin `habilidad`); la victoria en vivo no se pudo repetir porque mi Chrome propio (9647) se cerró solo.
- (baja) `dev.ir(sala)` sin coordenadas deja al jugador en un bolsillo de 1 tile dentro de roca (ej. cuevas-14 tile 2,2). Es del atajo de prueba, no del juego; `irt` y `ir sala x y` funcionan bien.
- (baja) Tsuchigumo: el bot recibió 16 y 30 golpes en dos vueltas (85 s y 108 s) con muchos choques en pinchos/agua (31 eventos) y péndulo (12): con 5 máscaras es duro o el patrón de péndulo no se lee. Un bot no es un humano; hay que probarlo a mano.
- (baja) Incidente de proceso mío: copié por error equilibrio.mjs sobre tools/equilibrio/bot.js y lo restauré con `git checkout` desde HEAD. Si ese archivo tenía cambios sin commit antes de mi prueba, se perdieron; revisar.
- Sin excepciones de consola en el barrido ni en las pruebas de compuertas.

## Arte
Estado: casi final. Fotos leídas: cuevas-00, 04, 05, 12 (se tomaron 6; no se leyeron 14 ni 17).
- Cuevas pintadas con capas, estalactitas, hongos/agua turquesa, partículas de luciérnagas, viñeta oscura: coherente en las 4 salas vistas, sin rectángulos ni placeholders.
- Contraste ronin/fondo: aceptable (sombrero claro y bufanda roja resaltan), pero las salas 05 y 12 en el punto de aparición son una masa oscura casi sin lectura de plataformas.
- Sala 05 (Telaraña grande) vista desde la entrada: no se distinguen telarañas ni la arena; la sala del jefe no anuncia su presencia en la foto.
- Música propia de zona: no medida (sólo sonó el sfx `aviso:oni`); no lo afirmo.

## Jefes
| Jefe | Sala | Bot | Habilidad | Notas |
|---|---|---|---|---|
| tsuchigumo (minijefe, 22 hp) | cuevas-05 | vencible: 193 s en 2 vueltas (85 s y 108 s) y otra de 40 s; 20 golpes dados por vuelta | yamori, otorgada al ganar (dev.save.abilities.yamori = true) | recibió 16 y 30 golpes; golpes de péndulo/picada/lluvia |
| madre-onibi (28 hp) | cuevas-12 | vencible: 111 s en 2 vueltas (59 s y 52 s), 26 golpes dados, 1 y 3 recibidos | ninguna | fácil para el bot |
Portón al ganar: no verificado en vivo para ninguno.

## Progresión
- Entrada: aldea (pozo-seco) por barricada B, col 0 filas 29-31 de pozo-seco; necesita iai (con dash). Probado: sin iai x=1, B intacta; con iai pasa y cae a cuevas-01.
- Salidas: cuevas-04 oeste a forja-00; cuevas-14 oeste a sumergida-00 por agua honda (kappa). Probado: sin kappa el agua devuelve a la orilla (sfx chapuzón, sin daño); con kappa se llega a sumergida-00.
- Compuertas X: cuevas-06 (oeste, a la 18) y cuevas-16 (este, a la 17) se rompen con 4 tajos sin habilidad. Probado. Ambas llevan a salas secretas.
- cuevas-19 (omamori) y cuevas-12 piden kappa por el agua; según la simulación 19 requiere iai+kappa.
- Simulación estática: con iai se alcanzan 19 de 20 salas; con kappa también la 19. Tsuchigumo requiere {iai}. 0 trampas con todas las habilidades.
- Conexiones: cadena lineal 00-01-02-03-04-05-06, luego ramas 07/11/08/09/10/12/13/14/15/16/18; la 17 y la 18 son secretas.
- Veredicto: completable con dudas (compuertas probadas en vivo; no se recorrió a mano con saltos reales).

## Contenido
- Enemigos colocados en el barrido: 30 de 6 tipos: murciélago 12, minero 5, oni 5, gusano 5, colmena 2, araña 1 (más 2 jefes). Salas sin enemigos: 03, 05, 12, 16, 17, 19.
- NPC 2 (cuevas-03, 17), lecturas 3 (00, 01, 06), vasijas 15, omamori 1 (cuevas-19), escenas de jefe 2, secretas 2, pinchos en 7 salas, aguas hondas en 3.
- Hierro 0, fragmentos de máscara 0, palancas 0, linternas no detectadas en los objetos de la zona. Zona sin oscuridad.

## Duración
- Medición: BFS por tiles abiertos (cota inferior, sin plataformas): de la entrada a cuevas-04 oeste ~223 tiles, hasta la sala del jefe ~255, a cuevas-06 ~315, a la salida de cuevas-14 ~365, a cuevas-12 ~456. A 6,75 tiles/s: 33 s, 38 s, 47 s, 54 s, 68 s.
- Supuestos: camino real ~1,8 veces la cota por saltos y desvíos.
- Cruce directo (entrada a salida, sin pelear): ~2 a 3 min.
- Primera vez (explorando, peleando y muriendo): ~25 a 35 min con los dos jefes (tsuchigumo ~5 min, madre ~3 min).
- 100 % (20 salas, secretas, vasijas, omamori): ~40 a 50 min.

## Qué falta para vender
- Densidad: 1,5 enemigos por sala; faltan al menos 2 o 3 tipos más y arenas con oleadas. La mitad de las salas están vacías.
- Recompensas: la Madre de los onibi sin habilidad, 1 solo omamori, ningún fragmento de máscara ni hierro en 20 salas.
- Probar a mano Tsuchigumo (bot muy golpeado) y los pozos verticales con saltos reales.
- Mejorar la lectura de las salas de jefe (05 y 12 son oscuras en la entrada).
- Verificar música/pista propia de zona y portones al ganar.
