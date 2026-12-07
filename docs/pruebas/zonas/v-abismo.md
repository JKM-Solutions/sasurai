# Verificación de «Del otro lado» (abismo-00 a abismo-07), 2026-12-07

## Resumen
- 8 salas (3 % del juego), todas barridas con dev.ir + 30-40 cuadros: sin excepciones de consola, nadie atrapado, ningún enemigo en roca ni fuera de sala.
- Zona completable: entrada por la tinta de santuario-03 (sombra + impulso), cadena 00-01-02-03-04 hasta el jefe «Lo que sellaba el maestro» (vencido por el bot 2 de 2). Ramal muerto 05-06-07 (3 salas).
- Es la zona más pequeña y pobre en contenido: 2 tipos de enemigo (eco, nada; 9 en total), 0 NPC, 2 lecturas, 4 vasijas, 0 omamori, 0 hierro, 2 linternas, 1 jefe.
- Arte coherente y casi final (tema «tinta»), pero repetitivo entre salas.
- El jefe no da habilidad y al ganar solo se muestran 2 líneas de diálogo: no encontré pantalla de final/créditos (sí lo esperable de un «final oculto»). Sin pruebas de que exista.

## Errores
- MEDIA: el final oculto (jefe sellado) no tiene cierre propio: al caer solo se dicen 2 líneas y se pone el flag jefe:sellado; no hay créditos ni pantalla de final ni recompensa (dev.save.abilities no cambia). Probé forzando hp=0 (como el bot), no la muerte por daño real.
- MEDIA: ramal 05-06-07 sin recompensa: 05 y 06 no tienen objetos, 07 (callejón sin salida) solo 2 vasijas. 3 de 8 salas sin motivo para ir.
- BAJA: sin omamori, hierro, NPC ni fragmentos en toda la zona; solo 2 lecturas.
- BAJA: el id de lectura «abismo-mirador» (abismo-01) y «abismo-1» (abismo-00) son los únicos textos; la sala 05 se llama «Recuerdo de la aldea» pero visualmente es igual a las otras.
- BAJA: en abismo-06 hay 1 tile libre inalcanzable en BFS sin gravedad (485 de 486): irrelevante.
- Sin bloqueantes. Sin excepciones.

## Arte
Fotos de abismo-00, 02, 05 y 04 (pelea). Arte de aspecto final: fondo de tinta con grano, torii en silueta, luces rojas/verdes, enemigos «eco» en azul (un ronin espejo) que contrasta bien con el ronin. Contraste ronin/fondo correcto en todas. Pista propia: dev.audio().pista = «tinta» (en abismo-00 aún null a los 60 cuadros, en el resto «tinta») y la pelea usa pista «final». Defectos: salas con fondo repetido (todas theme tinta, sin tinte ni estilo propio), pocas variantes de enemigo, pinchos blancos poco legibles contra el fondo. Estado: casi final.

## Jefes
- sellado (abismo-04, 50 hp): bot de equilibrio (Chrome propio 9637, 2 vueltas): vuelta 1 105,6 s, 47 golpes dados, 7 recibidos; vuelta 2 84,7 s, 47 golpes dados, 10 recibidos. Vencible. Daño recibido: nada invocados ×4, eco ×2, picada ×2, tinta ×2, ofuda ×2.
- Escena de entrada: dispara al cruzar la columna x=448-512 px, se saltea con 'attack'; luego jefe.activo = true. Al caer: flag jefe:sellado, sin habilidad.
- Mi forma de matarlo (hp=0) no pasa por daño real. Muerte del jugador: reaparece en la linterna de abismo-03 (la linterna se activa al acercarse; probado).

## Progresión
- Entrada: santuario-03, 3 tiles de tinta K en la pared izquierda (col 0, filas 29-31) hacia abismo-00 (borde derecho). Sin sombra: bloquea (x quedó en 129/16). Con sombra pero sin impulso: bloquea. Con sombra + impulso (C): pasa a abismo-00. Compuerta probada con y sin habilidad.
- Cadena: 00 (abajo, hueco cols 12-14) → 01 → 02 (hueco 41-43) → 03 → 04 (hueco 12-14); 04 izquierda → 05 → 06 → 07 (callejón sin salida). Conectada, BFS libre alcanza todos los tiles abiertos.
- Salida: no hay salida a otra zona; vuelta por la misma tinta (sombra + impulso, que ya se tiene). 04 es el final opcional. Sin trampas (se vuelve con sombra), sin habilidades inalcanzables, sin plataformas imposibles según BFS sin gravedad (no probé saltos reales de todas las salas).
- Coherente con progresion-simulada: sellado alcanzable, 0 habilidades otorgadas.

## Contenido
- Enemigos: eco 6 (02×2, 05, 06×2, 07), nada 3 (01, 03, 05) = 9 en 2 tipos; el jefe invoca eco y nada.
- NPC 0 · lecturas 2 · vasijas 4 (00, 02, 07×2) · omamori 0 · hierro 0 · escenas 1 · linternas 2 (01, 03) · palancas 0 · fragmentos 0 · salas secretas 0 · oscuras 0.
- Falta: segundo minijefe o variante, más tipos de enemigo, NPC de historia, recompensa del final, coleccionables, claridad de la zona (no se anuncia como final oculto).

## Duración
- Tamaño: 3.868 tiles libres en 8 salas; camino directo estimado con BFS: ~139 tiles desde la entrada hasta la escena del jefe (cota mínima), con rutas reales ~1,4× = ~195 tiles = ~30 s a 6,75 tiles/s (no medido corriendo: el bot solo midió el jefe).
- Cruce directo: ~1 min (sin pelear, con saltos). Primera vez: ~8-10 min (explorar 8 salas, 9 enemigos, 3-4 intentos al jefe de ~1,5-2 min cada uno). 100 %: ~12-15 min (ramal 05-07, vasijas, lecturas).
- Supuestos: velocidad de BFS sin gravedad; jefe de 85-105 s como el bot; humano pierde unas 3 veces.

## Qué falta para vender
1. Más contenido: la zona dura minutos; un final oculto necesita cierre (pantalla, créditos, recompensa).
2. Variedad: 2 tipos de enemigo y 0 NPC no sostienen una zona final.
3. Recompensas: ni omamori ni hierro; el ramal 05-07 no paga.
4. Pistas visuales más legibles (pinchos) y fondos con identidad propia por sala.
5. Confirmar la muerte real y la escena de victoria del jefe con daño real, no hp=0.
