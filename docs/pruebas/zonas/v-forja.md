# Verificación de zona: Forja de Kanemori (2026-12-07)

## Resumen
- 16 salas (forja-00 a forja-15), todas oscuras (farol), tema «minas». Barridas las 16 en el juego real: 0 excepciones, 0 enemigos dentro de roca o fuera de sala, el jugador siempre aterrizó en suelo (sin pinchos).
- La zona es un ramal sin salida: una sola conexión con el resto del mundo (cuevas-04 <-> forja-00, borde este). Se entra y se sale por el mismo lugar. No pide ninguna habilidad: con salto normal (sin dash ni doble salto) un modelo de tiles alcanza el 92-100 % de los tiles pisables, salvo la sala secreta (se abre rompiendo una pared).
- El jefe (Oni de la fragua, forja-09) es vencible por el bot (2/2), se sella la arena, al ganar se abre el portón; no da habilidad (no corresponde) y no es obligatorio (hay otra ruta forja-14 -> forja-12).
- Probado jugando: pared agrietada (2 tajos, sin habilidad), hierro de estrella (3 tajos), omamori «toge», y Kanemori forja la espada con 4 hierros (flag espada:estrella).
- Contenido flaco: 24 enemigos de 4 tipos, 1 NPC, 3 lecturas, 6 vasijas, 1 omamori, 4 hierros. Sin minijefe ni historia propia más allá de Kanemori.

## Errores (con gravedad)
- [baja] El encargo dice «4 mejoras de espada»: en el código son 4 hierros para UNA sola mejora (espada:estrella, +1 de daño a todo). El contenido real es menor de lo prometido. (src/js/63-personajes-zonas.js)
- [baja] El Oni de la fragua no da ninguna recompensa propia (ni habilidad, ni amuleto, ni mejora): sólo abre un portón que no bloquea nada (forja-09 se puede rodear). Victoria sin premio.
- [baja] En forja-15, el nicho del hierro-1 queda detrás de un escalón de 1 tile (hay que saltar); no es un error, pero la pared agrietada y la sala secreta no tienen más pista que el aspecto de la roca.
- [media, no resuelto por mí] No probé en vivo: entrar desde cuevas-04 con transición real, pinchos (forja-02, 05, 06, 08, 13), efecto del farol encendido/apagado, ni los golpes y muertes contra los enemigos comunes. El pasaje cuevas-04 -> forja-00 sólo está verificado por geometría (3 tiles de abertura en filas 12-14).
- Sin excepciones de consola en ningún momento (window.onerror vacío, el arnés no imprimió ERRORES).
- Nota de método: mi primer barrido puso al jugador dentro de roca porque dev.ir(sala,40,40) no busca suelo; no es un bug del juego.

## Arte
- Fotos: forja-00, 02, 09, 15 (leídas), más 01 y 10 sacadas pero no leídas. Juicio: casi final. Hay fondos con varias capas de parallax (vigas, andamios, un horno que brilla), brasas flotantes, luz propia del jugador y de enemigos, pinchos blancos, vagonetas, linternas; coherente con la Aldea y las Cuevas.
- Puntos débiles: muy oscuro (forja-09, la arena del jefe, casi todo en negro con el ronin apenas iluminado: contraste ronin/fondo justo, depende del círculo de luz); columnas negras verticales muy anchas en primer plano que parecen bandas rotas más que arte; en forja-09 el jefe no se ve hasta la escena. Sin choques de estilo. No medí música ni pista propia de la zona (no escuché audio).

## Jefes
| Jefe | Sala | Resultado |
|---|---|---|
| Oni de la fragua (oni-fragua) | forja-09 | VENCIBLE por el bot: vuelta 1 = 46,5 s, 34 golpes dados, 4 recibidos; vuelta 2 = 32,1 s, 34 dados, 6 recibidos (hp del jefe 36, 2 fases, ataques: salto, tajo, chorro, lluvia de fuego, embestida, onda, invoca chispas/salamandras). Corrió en mi propio Chrome (puerto 9647, ya cerrado). |
- Verificado en el juego: al cruzar x=448-512 se sella la arena (6 celdas G), el jefe queda activo con 36 hp; al matarlo (le dejé 1 hp y lo golpeé) flag jefe:oni-fragua = true, las G pasan a 0 (portón abierto), no se otorga habilidad (ninguna esperada).
- Es un jefe de fase 2 razonable; el bot no esquiva todo, por lo que no mide dificultad para un humano.

## Progresión
- Entrada: cuevas-04 -> forja-00 (borde este, abertura de 3 tiles). Salida: la misma.
- Orden dentro: forja-00 baja a forja-01 (Kanemori) y a forja-02; el ramal se va hacia el oeste hasta forja-14 y forja-15 (secreta). El jefe (forja-09) está al sur-oeste y el pasillo forja-14 -> forja-12 lo rodea.
- Modelo de tiles (salto de 3, hueco 5, sin dash/doble salto): alcanza 16/16 salas pisables, incluidos Kanemori y los hierros 2, 3 y 4. La sala forja-15 sólo con la pared agrietada.
- Pared agrietada (X) en forja-14: 3 tiles en col 0 filas 12-14. Probado: 2 tajos la rompen sin ninguna habilidad y se pasa a forja-15, donde se tomó hierro-1 (3 tajos) y el omamori toge. Sin trampas: se vuelve saltando el escalón de 1 tile.
- No hay B/K/W/argollas en esta zona. No hay habilidades en la zona. Trampas sin retorno: ninguna encontrada. Con la simulación estática concuerda (jefe-oni-fragua alcanzable en la ronda 1).

## Contenido
- Salas 16: 5 de 30x17, 6 de 60x17 y 5 de 30x34.
- Enemigos colocados: 24 de 4 tipos: chispa 12, salamandra 7, oni herrero 3, gólem de escoria 2. Más el jefe. Densidad 1,5 por sala; 5 salas con 0 enemigos (00, 01, 06, 09, 15).
- NPC 1 (Kanemori). Lecturas 3 (forja-1 lápida, forja-2 pergamino, forja-mirador). Vasijas 6. Omamori 1 (toge, secreta). Hierro de estrella 4 (06, 07, 12, 15). Palancas 0. Linternas/descanso 0 en la zona (las salas 01 y 08 tienen una S cada una: no confirmé qué son). Fragmentos de máscara 0. Salas secretas 1.
- Falta: segundo minijefe, más tipos de enemigo (sólo 4, ninguno aéreo salvo la chispa), un descanso (linterna) propio, coleccionables variados, historia más que el pergamino de Kanemori.

## Duración
Supuestos: 6,75 tiles/s corriendo, modelo de camino sobre los mapas (salto de 3), coste = distancia horizontal + medio tile por desnivel, sin pelear, sin contar la carga de la sala.
- Cruce directo (entrada al jefe y al fondo): ~184 tiles al jefe (~27 s) y ~232 al fondo (~35 s). Con saltos y esquivas, ~45-60 s; con la vuelta, ~2 min.
- Primera vez (explorando, 24 enemigos, 3 intentos al jefe, buscar 3 vetas, hablar con Kanemori): ~25-35 min.
- 100 % (16 salas, 4 hierros, secreta, vasijas, jefe, 3 lecturas): ~35-45 min.
- Valores estimados, no medidos con un humano.

## Qué falta para vender
1. Un premio por vencer al jefe (habilidad, amuleto, mejora o ítem de historia); hoy el Oni sólo abre un portón que no bloquea.
2. Más variedad: 4 tipos de enemigo para 16 salas es poco frente a un metroidvania de venta; un segundo minijefe y una criatura voladora o de techo.
3. Más coleccionables (fragmentos de máscara, linternas, amuletos): la zona da 1 amuleto y 4 hierros para UNA mejora.
4. Mejorar la legibilidad: arena del jefe demasiado oscura, columnas negras de primer plano.
5. Una verificación humana de dificultad, audio y del farol; esta pasada no los midió.
