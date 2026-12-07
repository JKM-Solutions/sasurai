# Verificación de zona: Santuario del maestro (2026-12-07)

Método: barrido con dev.ir/dev.step en las 16 salas (santuario-00 a 15), 7 fotos (leí 5), bot de equilibrio en un Chrome propio (puerto 9637), pruebas de compuertas en el juego y un cálculo de ruta sobre las grillas reales. Lo no probado está marcado.

## Resumen
- La zona tiene 16 salas (no 15). Es jugable de punta a punta: se entra desde paso-15 por santuario-00, se cruza hasta santuario-14 y ganarle a EL MAESTRO llama a win() (verificado: state pasa a 'win', save.done = true).
- Barrido: 0 excepciones de consola, 0 enemigos dentro de roca o fuera de sala, 0 colocaciones del jugador en el aire o sobre pinchos.
- Zona corta y de poca variedad: 4 tipos de enemigo (37 en total), 2 jefes, 3 lecturas, 3 NPC, 3 vasijas, 0 amuletos, 0 hierro, 0 fragmentos de máscara.
- Arte coherente, casi final; algunos sprites (sombra, maestro) contrastan poco con el fondo.

## Errores (con gravedad)
- Ninguno bloqueante ni alto encontrado.
- Baja: santuario-15 (Biblioteca del maestro, secreta) sólo se entra rompiendo una pared agrietada X en santuario-12 (3 tajos, sin habilidad). El modelo estático la marca inalcanzable porque no contempla esa X.
- Baja: el cálculo de ruta no trata la tinta K como obstáculo; no afecta, K sólo bloquea la salida opcional a abismo-00.
- Nota de herramienta (no del juego): dev.ir(sala, 40, 40) deja al jugador dentro de la roca en varias salas; irt coloca bien. tabs.json compartido hizo que mi pestaña quedara en about:blank una vez.
- No probado: no recorrí las 16 salas jugando a mano; los jefes los peleó el bot.

## Arte
Estado: casi final (fotos de santuario-00, 03, 04, 09 y 14; el resto comparte el tema 'templo').
- Fondo pintado con siluetas de pagoda, árboles secos y pilares, grano de píxel, hojas y pétalos que caen, velas y farolillos como luz. Coherente entre salas.
- Plataformas flotantes con bordes redondeados y algo borrosos, más blandas que el resto del pixel art; no son rectángulos provisorios.
- Contraste: el ronin (sombrero claro, bufanda roja) se lee bien. Las sombras enemigas (negro sobre marrón oscuro) y EL MAESTRO (gris desaturado, aspecto de fantasma) se leen peor.
- Música: según el código el tema 'templo' usa viento y campanas (compartido con aldea-templo), pista 'minijefe' para Tetsu y 'final' para el maestro. No escuché audio.

## Jefes
Bot de equilibrio, VUELTAS=2, ambas vueltas ganadas; el bot se cura si baja de 3 de vida, por eso los golpes recibidos son aproximados.
- tetsu3 (santuario-04, minijefe, 32 PV): vencible. 47,4 s y 36,8 s; golpes dados 30/30, recibidos 7 y 2. Ataques: embestida, teleporte, ondas de salto. No otorga habilidad. No hay portón G: la escena arranca al entrar a la sala (comprobado, escena=true).
- maestro (santuario-14, final, 46 PV): vencible. 108,4 s y 76,1 s; golpes dados 44/44, recibidos 19 y 16 (con curación del bot). Ataques: golpe de vacío, sombras invocadas, círculos de ofudas. Al ganar da el aviso «La espada del maestro» y llama a win(): verificado.
- Un bot con curación gratuita no mide la dificultad humana.

## Progresión
- Entrada: paso-15 (Bosque de pinos, con corrientes de viento V) por su borde izquierdo hacia santuario-00. No hay salida obligatoria a otra zona: el final es santuario-14. Hay conexiones laterales a Mil torii (torii-05 a 09) y a abismo-00.
- Ruta calculada (saltos de 3 o 5 tiles): 00, 01, 02, 03, 04 (Tetsu), 06, 07, 09, 13, 14.
- Compuertas probadas:
  - K (tinta, santuario-03, col 0 filas 29-31): sin sombra y dash el jugador queda en x=16 (bloquea); con ambos pasa a abismo-00. Acceso opcional.
  - X (santuario-12 col 0): se rompe con tajos sin ninguna habilidad y abre santuario-15; se vuelve por el mismo hueco.
  - Escena de Tetsu en 04: se dispara al cruzar, no se puede evitar.
  - No probé las corrientes V de paso-15 ni el requisito yamori para llegar a la zona.
- Trampas: ninguna encontrada. Las bocas abiertas al fondo de 08 y 13 conectan con salas de abajo.
- Veredicto: completable (la duda restante es el acceso desde otras zonas, no reverificado).

## Contenido
- Enemigos: 4 tipos (ofuda 15, sellador 10, sombra 8, komainu 4) = 37 en 16 salas (2,3 por sala). Sin enemigos: 04, 13, 14, 15.
- Jefes: Tetsu (minijefe) y EL MAESTRO (final).
- NPC 3 (Tetsu en 04, Otsuya en 13, Mame en 15). Lecturas 3. Vasijas 3 (salas 11, 12, 15). Linternas de descanso 2 (entidad S en 01 y 13).
- Amuletos 0, hierro 0, fragmentos de máscara 0, palancas 0, salas oscuras 0, secretas 1.

## Duración
Cálculo sobre grillas: ruta 00 a 14 de ~625 unidades de tile, a 6,75 tiles/s ≈ 93 s corriendo.
- Cruce directo (sin pelear): ~2-3 min, contando saltos y la escena de Tetsu.
- Primera vez: ~25-30 min. Supuestos: 37 enemigos a ~15 s, exploración ~8 min, Tetsu 3-4 intentos de ~1 min, maestro 4-5 intentos de 1,5-2 min.
- 100 % de la zona: ~35-40 min (sala secreta, vasijas, lecturas, NPC, vuelta).
No se midió una partida humana.

## Qué falta para vender
- Variedad: 4 tipos de enemigo en 16 salas se repiten rápido; faltan 3-4 tipos más y algún encuentro de arena.
- Coleccionables: la zona final no tiene amuletos, hierro ni fragmentos.
- Contraste de las sombras y del maestro frente al fondo oscuro.
- Pista musical propia de la zona final.
- Una pasada con jugadores humanos para la dificultad de Tetsu y el maestro.
