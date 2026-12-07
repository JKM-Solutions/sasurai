# Verificación: Paso nevado (22 salas, paso-00 a paso-21) — 2026-12-07

## Resumen
- Barrido automático de las 22 salas: 22/22 cargan, 0 excepciones, 0 enemigos dentro de roca o fuera de la sala, el jugador aparece apoyado en el suelo en todas.
- Los 2 jefes (Yuki-onna, Gran tengu) son vencibles por el bot, abren el arena y dan lo prometido (con la salvedad de la grulla, ver Errores).
- La zona NO tiene compuertas propias: dentro de ella todo es alcanzable sin ninguna habilidad (modelo estático); solo la entrada exige yamori (por la muralla). La corriente de aire V sí exige tengu (probado).
- Contenido flaco: 5 tipos de enemigo, 38 enemigos, 3 NPC, 3 lecturas, 2 fragmentos, 0 omamori. Arte bueno (casi final); falta variedad.
- No recorrí la zona entera con un bot de plataformas (el mío, tosco, se trabó en paso-02): el cruce completo está sin probar jugando.

## Errores
- baja: paso-06. El mapa dice `habilidad: grulla` pero el jefe no la otorga (`HAB_INFO` no tiene grulla). El doble salto es un pickup en el suelo de la arena (tile 45,14), tomado a mano: funciona (dev.save.abilities.double pasa a true) y se puede tomar antes de pelear. `progresion.py` atribuye grulla al jefe: dato impreciso, no bloquea.
- baja: `save.abilities.grulla` no se usa en ningún lado (la clave real es `double`); el modo dios del encargo asigna una clave muerta.
- baja: el barrido estático no ve las puertas G de las arenas (se crean al entrar a la escena del jefe: en paso-06 aparecen 'G' a ambos lados, en paso-11 17 tiles G); se abren al ganar. Funcionó en ambos.
- media (diseño): ninguna sala de la zona tiene barricada, pared agrietada, tinta ni agua: solo estacas, X en paso-14 (agrietadas, 3), y corrientes V en paso-15/19 (42 tiles c/u). Nada impide cruzar con las manos vacías una vez dentro.
- Sin errores de consola ni excepciones capturadas (window.onerror vacío en el barrido de 22 salas y en las peleas).

## Arte
Fotos: paso-00, paso-04, paso-06 (escena del jefe), paso-15.
- Estado: casi final. Fondos con parallax, montañas en niebla, nieve cayendo, rim light de nieve en bordes, plataformas flotantes con volumen, linterna con techito nevado. Coherente en las 4 vistas; ronin (traje oscuro, bufanda roja) se lee bien sobre fondo azul gris; la bufanda es el único acento.
- Defectos: paso-04 queda con cielo casi vacío y una repisa chica (muy plano frente a las otras); en paso-06 la escena usa franjas de cine y el boss no estaba a la vista en la captura (escena en curso). Estacas blancas de nieve en el suelo se confunden con la decoración de pasto helado (se leen como estacas solo si mirás de cerca) — riesgo de legibilidad.
- Música/pista propia de la zona: no la verifiqué (existe el sfx `paso:nieve`).

## Jefes
Bot de equilibrio (Chrome propio en 9647, VUELTAS=2; cerrado al terminar).
| jefe | sala | tiempo | golpes dados | recibidos | resultado |
|---|---|---|---|---|---|
| Yuki-onna (minijefe) | paso-06 | 28,3 s y 18,9 s | 24 y 24 | 1 y 1 | vencible, 26 HP |
| Gran tengu | paso-11 | 60,3 s y 51,7 s | 34 y 34 | 4 y 4 (todos de karasu invocados) | vencible, 36 HP |
- Yuki-onna: disparo, lluvia, teleporte, ventisca; fase 2 círculo y picada. Muy fácil para el bot (1 golpe recibido): minijefe corto.
- Gran tengu: disparo, picada, invocar, tornado; fase 2 lluvia/disparo.
- Verificado a mano con hp del jefe en 1: al ganar se abre el portón (flag `jefe:*` y 0 G restantes) en ambas salas; el tengu otorga `tengu` (false→true). Yuki-onna no otorga nada (ver Errores).
- Interpretación: el bot no esquiva todo; que gane con 1-4 golpes sugiere dificultad baja, pero un humano novato no está medido.

## Progresión
- Entrada: paso-00 por su borde derecho desde muralla-16. Salidas: paso-15 izquierda a santuario-00, paso-19 izquierda a torii-00 (paso-14 a paso-21 es callejón con fragmento; paso-20 y 21 secretas).
- Requisitos (modelo `tools/progresion.py`): llegar a paso-00 exige yamori; desde paso-00 las 22 salas son alcanzables con 0 habilidades, y nada de la zona exige grulla, tengu ni kaginawa. Las salas de salida (santuario-00, torii-00) también.
- Probado en el juego: (a) jefe: la arena se cierra al entrar y abre al ganar; (b) corriente V de paso-15: con tengu subí de y=498 a y=251 (15 tiles), sin tengu sólo el salto normal (59 px); (c) bot crudo caminando a la izquierda sin y con yamori: pasó paso-00 a paso-01 a paso-02 igual en ambos casos (esa parte no usa yamori) y se trabó en paso-02 (sala vertical de 34 filas que pide escalar), no es evidencia de bloqueo.
- Trampas: la simulación no marca ninguna con todas las habilidades. No probado: la subida de paso-02, 09/12/16/17 (salas altas) con un jugador real; paso-20 (secreta, sin camino confirmado salvo "paso-18 U"), y que paso-20 es inalcanzable en la simulación (el modelo dijo paso-20 U inalcanzable desde paso-00; paso-20 sí es alcanzable por paso-18).
- Veredicto: completable según modelo; sólo dos peleas probadas, el cruce físico no.

## Contenido
- Enemigos: 38 colocados en 22 salas (1,7 por sala), 5 tipos: karasu 12, lobo 9, monje-helado 7, bola 4, yeti 2 (más 2 jefes; el tengu invoca karasu). Sin variantes propias de nieve salvo yeti y monje-helado.
- NPC 3 (kosuke, peregrino, mame). Lecturas 3 (paso-1, paso-2, paso-mirador). Vasijas 8. Linternas 3 (paso-01, 10, 19). Fragmentos de máscara 2 (paso-20, 21). Omamori 0, hierro 0, palancas 0. Secretas 2. Pickup de grulla 1.
- Salas con nada que hacer: paso-03 (solo NPC), paso-19 (corrientes y linterna), paso-06/11 (jefes).

## Duración
Medida geométrica + estimación (6,75 tiles/s a 108 px/s; el recorrido más corto del modelo es ~754 tiles-peso, ~560 tiles reales con el factor 1,35 de rodeos).
- Cruce directo corriendo sin pelear: ~1,5 a 2 min (paso-00 a paso-15 por 12 salas; salas altas sumadas). Con los dos jefes: +1 a 2 min si se cruzan las arenas.
- Primera vez (explorando, peleando, muriendo): ~25 a 35 min incluyendo 2 jefes (3-4 intentos, ~4 min cada uno).
- 100 % de la zona (22 salas, 2 secretas, 8 vasijas, 2 fragmentos, 3 NPC, lecturas, 2 jefes): ~45 a 60 min.
- Supuestos: ~1,5 min por sala, +20 % por muertes, boss humano ~3x el tiempo del bot. Son estimaciones, no medí a una persona.

## Qué falta para vender
- Una zona de ~45 min no sostiene 14 zonas: Hollow Knight tiene zonas de varias horas.
- Variedad: 5 tipos de enemigo; sin minijefe nuevo más allá de Yuki-onna; sin omamori ni mejoras.
- Jefes fáciles de testear, necesitan ajuste con humanos; Yuki-onna es breve.
- Zona sin puzzles de movimiento propios (no hay B/K/W/palancas); aprovechar hielo/viento de verdad, cuyo uso tengu con corrientes sólo está en 2 salas.
- Fondos repetidos y salas planas (paso-04); falta música propia verificada.
- Arreglar la inconsistencia grulla (mapa vs pickup) y validar el cruce completo con un jugador real o un bot de plataformas.
