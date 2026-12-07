# Verificación de zona: Mil torii (torii-00 a torii-11)

## Resumen
12 salas, una cadena lineal este a oeste (torii-00 a torii-11) con un solo tramo vertical (torii-07 a torii-08). Es jugable de punta a punta sin ninguna habilidad: un buscador de alcance por simulación (dev.step con saltos) encontró la salida a la sala vecina en las 12 salas con dev.save.abilities vacío. Cero excepciones de consola en el barrido. El jefe opcional (Kitsune) es vencible (bot, 2 de 2). Es una zona corta (cruce ~2 min), casi sin contenido: un solo enemigo (sierra, trampa invulnerable), 7 vasijas, 2 lecturas, 1 jefe. No cubre una zona «de venta» todavía, pero no está rota.
No probado: el tramo de entrada desde Paso nevado (paso-19 / paso-13 / paso-21 tocan la zona) ni qué habilidad exige llegar hasta ahí; las salas de santuario-xx que lindan con torii-05..09 (no se vio que haya paso real).

## Errores
- (media) Fosos de pinchos de 3 tiles con margen de salto mínimo. torii-05, pozo de 3 tiles en x 1280-1328: el salto cubre ~70 px; despegando a más de ~4 px del borde se cae sobre los pinchos (medido: despegue en x 1346, 1342, 1338, 1334 pincha; 1330 y 1326 pasa). Hay fosos igual de anchos (3 '^') en torii-02, 03, 04 y un segundo en 05; no los medí uno por uno. Los de 2 tiles (01, 07, 09, 10) son holgados. Con coyote time se puede, pero para un jugador nuevo es un muro.
- (media) Zona casi vacía: ver Contenido. torii-04, 06 y 11 no tienen enemigos; torii-11 es un piso plano de 90 tiles.
- (baja) Sierras de bambú (patrulla, 14x14) quedan solapadas con tiles sólidos en sus extremos: 1 en torii-05, 2 en torii-08, 1 en torii-10 (a los 30 cuadros). Visual, no bloquea.
- (baja) Artefacto de prueba: el juego se auto-pausa por blur/visibilitychange cuando el Chrome compartido cambia de pestaña (06-input.js:26-27), y la foto sale con el menú Pausa. Se sale con #btnResume. No es bug del juego.
- (baja) No verifiqué en ejecución que al ganar se entregue el omamori 'kitsune' (el código lo hace en alGanar, 49-jefes-zonas.js:613). El bot ganó, pero no leí dev.save después.
- Sin excepciones ni errores de consola en las 12 salas.

## Arte
Casi final en fondos, provisorio en bestias. Fondo propio BIOMA.torii (21d-biomas.js): cielo granate, filas de torii a distintas distancias, pagodas en la niebla, pilares en primer plano, hojas cayendo, kitsunebi y torii chicos como deco. Es coherente en las 12 salas (vi torii-00, 02, 04, 05, 08 y 11; la 04 y la 08 en la foto con pausa) pero las 12 se parecen mucho: mismo piso rojo liso, sin variación de fondo entre salas (torii-11 es solo un piso). El ronin (sombrero amarillo, ropa azul, bufanda roja) se lee bien sobre el rojo oscuro pero el contraste con el piso podría ser mayor. La sierra se ve como rueda dentada simple (el código la marca «dibujos provisorios»). Vasija «ofrenda» y gato/zorro de piedra se ven bien. No vi la Kitsune dibujada. Pista propia: existe audio/musica/torii.mp3 y ambiente 'torii'; no medí con dev.audio().

## Jefes
- Kitsune de nueve colas (torii-11, opcional, 40 de vida, escena a la izquierda, se dispara a los ~6 s caminando desde el borde este): bot de equilibrio VUELTAS=2, vencida las dos veces. Vuelta 1: 112,1 s, 37 golpes dados, 14 recibidos. Vuelta 2: 69,8 s, 38 dados, 5 recibidos. Ataques vistos: embestida (cuerpo y golpe), zorros de fuego, salto con ondas, pausa. Vencible: sí. Recompensa: omamori 'cola de zorro' (25 % más barato), sin habilidad. No hay portón (no hay salida detrás; es callejón). Entrega del omamori: por código, no medida.

## Progresión
- Estructura: torii-00 (este) a torii-11 (oeste) por salidas laterales a ras de piso; torii-07 sube a torii-08 por una abertura de 3 tiles en el techo (cols 12-14) y se baja a 09 por el lado oeste.
- Medido (alcance por salto, sin habilidades): cada sala permite llegar a la salida siguiente y a la anterior (00-01, 01-02, 02-03, 03-04, 04-05, 05-06, 06-07, 07-08, 08-09, 09-10, 10-11, y 00 con paso-19). Sin trampas de las que no se pueda salir: ningún foso sin salida, los pinchos son de 1 tile de profundidad.
- Compuertas B/G/X/K/W: no hay ninguna en la zona, no tuve qué probar.
- Entrada: por torii-00 desde paso-19 (Collado II); paso-13 y paso-21 también lindan. Salida: ninguna; torii-11 es sin salida. El simulador estático la marca alcanzada en la ronda 2 (después de las habilidades de nieve).
- Veredicto: completable. Dudoso: los fosos de 3 tiles, y que la entrada dependa de lo que exija Paso nevado (no probado).

## Contenido
- Enemigos: 1 tipo (sierra de bambú, invulnerable, patrulla) x 29 (00:1, 01:4, 02:5, 03:3, 05:5, 07:3, 08:3, 09:4, 10:1). 
- NPC 0; lecturas 2 (torii-1 «novecientos noventa y nueve torii» en torii-00, torii-mirador en torii-08); vasijas 7 (01, 02, 03, 04, 05, 06, 08); omamori 1 (premio de la Kitsune); hierro 0; fragmentos de máscara 0; linternas 0; palancas 0; secretas 0; jefes 1 (opcional).
- Medido: cada sala responde sin que el jugador quede en el aire o sobre pinchos al aparecer en las posiciones muestreadas.

## Duración
- Cruce directo sin pelear: ~2 min a 108 px/s. Suma de anchos: 660 tiles = 98 s de caminata pura; un bot con saltos tardó 81 s en las primeras 7 salas (torii-00 a 06 y llegó al fondo de la 07). Estimo 130-150 s para las 12 más subir a la 08. 
- Primera vez (explorando, algunas muertes por fosos/sierras, la Kitsune con 2-3 intentos): 8-12 min.
- 100 % de la zona (7 vasijas, 2 lecturas, Kitsune): 12-18 min.
- Supuestos: salida directa de teletransporte del bot, 0 pausas, humano promedio 20-40 % más lento que el bot; Kitsune humana 2-5 min (el bot, 70-112 s).

## Qué falta para vender
- Contenido: variedad de enemigos (hoy una trampa), un segundo minijefe o un reto de plataformas real (no hay una sola plataforma colgada: casi todo es piso plano), secretos, hierro y fragmentos de máscara, un NPC (la zorra de la lectura), una compuerta con habilidad, banco.
- Diseño: más verticalidad (torii-01 a 06, 09-11 son pasillos), foso de 3 tiles con margen más generoso o con pared para rebotar; arena de la Kitsune con alturas.
- Arte: bestias propias (la sierra es provisoria), variación de fondo por sala, silueta de la Kitsune.
- Peso: media hora a lo sumo con la Kitsune; no sostiene la comparación de horas con Hollow Knight por sí sola.
