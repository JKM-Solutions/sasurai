# Verificación de zona: Arrozales anegados (2026-12-07)

Método: barrido por js en el juego real (dev.ir + 30 pasos por sala, 18 salas), 6 fotos, bot de equilibrio contra el kappa, pruebas de compuertas W y X con y sin habilidad, y una carrera de 00 a 04. Todo lo no listado aquí NO se probó.

## Resumen
- 18 salas, 17 sin excepciones ni errores de consola; 0 enemigos dentro de roca o fuera de sala; ningún jugador atrapado en el barrido.
- Jefe Kappa del dique (arrozales-09): vencible por el bot (2 de 2 vueltas, 28,0 s y 24,8 s, 3 golpes recibidos en cada una, 24 dados con 26 de vida); al caer otorga `kappa`.
- Compuerta W (agua honda) y pared X (tajo) bloquean sin la habilidad y dejan pasar con ella.
- Zona corta y de poca variedad: 5 tipos de enemigo, 38 enemigos, 1 jefe, 1 amuleto, 0 hierro, 0 fragmentos, 0 palancas.
- Arte: fondo pintado coherente (casi final) pero terreno plano y agua como rectángulo translúcido (provisorio).

## Errores
- media: con el avance ciego de la carrera, la sala arrozales-01 (Puente de tablas) tuvo un cambio de sala a bosque-00 y vuelta en el mismo cuadro (23,1 s): hay una caída/boca inferior en el puente. No es bloqueo pero conviene confirmar que sea intencional.
- baja: el agua W sin kappa quita 1 de vida al tocarla (5 a 4 en arrozales-12) y no hay empuje hacia atrás claro; verificar si es el castigo buscado.
- baja: dev.audio().pista no devolvió valor, así que no pude confirmar música propia de la zona.
- Aviso de método (no es del juego): el bot de equilibrio en un Chrome nuevo (9647) siempre terminó con la página recargada sin ?dev («dev is not defined») al pulsar teclas; corrí el bot inyectando bot.js en la pestaña v-arrozales del 9555. Además, copiar equilibrio.mjs a tools/equilibrio/bot.js pisó el bot real; lo restauré con git checkout (sin cambios previos visibles en git status).
- Spawn de prueba en (40,40) cayó dentro de roca en 7 salas (02, 05, 07, 08, 11, 12, 14): es la posición arbitraria del barrido, no un fallo de mapa (los enemigos no están en roca).

## Arte
Fotos: 00, 04, 12, 16 (más 10 y 13 sacadas, no leídas). Fondo pintado/pixelado verde, con casas, espantapájaros, luciérnagas y pasto en primer plano: consistente en la zona y buen contraste con el ronin (sombrero y bufanda roja). Terreno: bloques lisos con pasto, sin variación; agua W es un rectángulo translúcido. No vi placeholders de color ni roturas. Estado: casi final en fondos, provisorio en terreno y agua. Música propia: no verificada.

## Jefes
| id | sala | tiempo | golpes recibidos | dados | vencible | habilidad |
|---|---|---|---|---|---|---|
| kappa-dique | arrozales-09 | 28,0 s / 24,8 s | 3 / 3 (embestida 4, chorro 2) | 24 / 24 | sí (bot) | kappa otorgada al caer (flag jefe:kappa-dique) |
En arrozales-09 no hay portón G (hay 3 tiles W en el piso). La escena de entrada se saltea manteniendo ataque. Una victoria del bot no prueba que sea justo para un humano; no se midió esquiva humana.

## Progresión
- Conexiones reales por adyacencia: 00 con aldea-mirador (izq.), 00/01 con aldea-quemada (abajo), 01-04 con bosque-00..05 (abajo), 04 y 08 con bosque-06/12 (der.), 07 con bosque-07/08, 13 y 17 con ciudad-00/01 (arriba), 14 con bosque-13 (der.) y bosque-25 (arriba; ambos bordes superiores de 14 y 17 son roca sólida, así que esas «uniones» verticales no son pasos reales; revisar la lista de bordes de progresion.py).
- Cadena 00-01-02-03-04 lineal y recorrible: 48 s con salto ciego (murió una vez en 04 por enemigos).
- W: arrozales-12 (borde izq., 5x3) hacia arrozales-16 (Fondo del estanque): sin kappa bloquea (x 78 tras 300 cuadros), con kappa cruza a arrozales-16. OK.
- X: arrozales-13 (borde izq., 3 tiles) hacia arrozales-15 (secreta): sin tajo bloquea, con tajo se rompe (flags broken guarda las 3 celdas) y pasa. OK.
- Simulación estática: todas las salas necesitan nada salvo 16 (kappa) y 17 (yamori, o kaginawa, o tengu, o iai+grulla). Coincide con la prueba de W; lo de 17 no lo probé.
- Trampas/bloqueos no detectados en lo probado; no probé el resto de W (00, 03, 04, 06, 07, 09, 10) ni la salida a ciudad.
- Nota: el kappa se obtiene sin requisitos (el modelo así lo dice), pero hay W en 00 y 03/04 en la cadena de entrada; en 00 se salta el estanque pequeño caminando.

## Contenido
- Enemigos: kakashi 9, langosta 18, kappa 3, rana 6, garza 2 = 38 en 18 salas (2,1 por sala) y 5 tipos; 8 salas con 0-1.
- Jefe: 1 (Kappa del dique). Sin segundo minijefe.
- NPC 2 (kosuke, campesina). Lecturas 3 (arrozales-1, arrozales-2, arrozales-mirador). Vasijas 10. Omamori 1 (kaeru, en el Fondo del estanque). Hierro 0. Fragmentos de máscara 0. Linternas/descansos 2 (marcadores S en 01 y 08) y un marcador M en 14 (sin identificar). Palancas 0. Secretas 2 (14 granero, 15 compuerta vieja). Salas oscuras 0.

## Duración
Supuestos: 6,75 tiles/s; ruta de entrada por aldea-mirador (00) a la salida por 13 hacia ciudad.
- Cruce directo sin pelear: 00 a 04 son 300 tiles = 44 s (medido 48 s con salto); 05, 08, 13 suman ~240 tiles y subidas: ~1,5 a 2 min totales (estimación, no medida entera).
- Primera vez (explorar, pelear, morir, jefe 3-4 intentos): 25 a 35 min (estimación a ~1,5 min por sala + jefe).
- 100 % (secretas, 10 vasijas, omamori, X y W): 40 a 55 min (estimación).

## Qué falta para vender
- Más variedad: 5 tipos de enemigo; sumar 3-4 más (arquero, pez/anguila, fantasma de arrozal) y un segundo minijefe.
- Coleccionables: sólo 1 amuleto, 0 fragmentos, 0 hierro; la zona casi no premia explorar.
- Agua y terreno con arte final y efecto de agua/compuerta a la vista (sin una animación de «compuerta» el W se lee como charco).
- Historia: 2 NPC y 3 lecturas; falta un hilo sobre el dique y el kappa.
- Confirmar música propia, el puente de arrozales-01 y la dificultad humana del kappa; probar los otros W y la salida a ciudad.
