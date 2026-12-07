# Verificación zona «Bosque de bambú» (2026-12-07)

## Resumen
26 salas (bosque-00..25), 3 secretas, 2 jefes (Gran tanuki en bosque-06, Tetsu 2 en bosque-19). Barrido automático de las 26 salas sin excepciones de consola. Las transiciones laterales entre salas funcionan (38 cruces probados con entrada real). Ambos jefes son vencibles con el bot (~22 s por vuelta). El arte se ve casi final y coherente. La zona es un RAMAL sin salida a otras zonas (sólo se vuelve por bosque-00), con poca variedad (6 tipos de enemigo), 37 enemigos, 1 amuleto y 2 fragmentos. No se probó el cruce completo con mi piloto automático: llegó de bosque-00 a bosque-06 y se trabó en la subida vertical de bosque-07 (límite de mi piloto, no evidencia de bloqueo del mapa).

## Errores (con gravedad)
- BAJA: el pergamino iai (casilla 22,31 de bosque-06) está fuera de la zona del disparador de escena (x 208-272 px). Entrando por la derecha (desde bosque-07) se levanta sin pelear con el tanuki. Hoy sólo se llega a bosque-07 pasando por 06, así que no es explotable. Verificado: con irt a esa casilla dash=true sin jefe.
- BAJA: bosque-19 (Tetsu 2, 90x17) es un corredor sin decoración propia; el cierre de arena y el portón al ganar NO se verificaron ahí (sí en bosque-06).
- BAJA (dato): bosque-19 sólo se conecta con bosque-18; no hay salida a la Ciudad aunque en el mapa del mundo toque a ciudad-02/04/05 (las bocas no coinciden).
- Barrido: 0 enemigos dentro de roca, 0 fuera de sala, 0 excepciones, 0 salas oscuras. (Mi primer chequeo de «jugador en roca» fue artefacto del teletransporte ir(40,40); lo repetí con salidas reales y quedó limpio.)

## Arte
Fotos: bosque-00, 01, 06, 14, 19, 22, 25 (vi 5). Estado: casi final. Parallax de bambú en capas, niebla, luciérnagas, hojas, pasto, jizō, estacas de bambú, ronin con bufanda roja. Mismo tema «bambu», misma pista y ambiente en toda la zona (sin música propia de jefe ni de secretas). Salas de 90x17 se ven repetitivas; bosque-19 se ve vacía para un duelo. Contraste PJ/fondo aceptable (bufanda roja), el cuerpo azul se funde algo en el fondo oscuro de 06 y 14.

## Jefes
- Gran tanuki (bosque-06, minijefe, 20 hp): bot 2 vueltas, 23,1 s y 22,1 s; 18 golpes dados; recibidos 5 y 6 (embestida, ondas de estatua, teleporte). Vencible. Al ganar (forzado hp=0 en mi pestaña): los 7 portones G de la arena se abren (7 a 0) y se marca jefe:gran-tanuki. La habilidad iai no la da la victoria sino el pergamino H de la sala (confirmado dash:true al recogerlo). La escena se saltea con 'attack' mantenido.
- Tetsu 2 (bosque-19, 26 hp): bot 2 vueltas, 23,8 s y 20,4 s; 23-24 golpes dados; recibidos 1 y 2. Vencible, parece fácil para el bot. No otorga habilidad. Portón al ganar: no verificado.
- Ambos jefes muy cortos frente a HK; no probado con un humano.

## Progresión
- Entrada: aldea-quemada -> bosque-00 (izquierda). Salida: la misma; bosque-00 tiene además una boca arriba a arrozales-01. Ramal: sin conexión a Ciudad.
- Camino: 00 a 05 en línea, 06 (arena tanuki, se cierra y abre), 07, 08, 09, 10, 11, 13/14, 15, 18, 19. Alternativas: 08-12-13, 15-16-25 (amuleto), 15-17-23 (secreta), 18-20-21/22, 18-24.
- Compuertas: sólo una pared agrietada X (bosque-17, col 59) y el portón de arena de 06. Probado: sin tajo bloquea (jugador frenado en x=934), con tajo se rompe (X 3 a 0) y se pasa a bosque-23. No hay B, K, W, argollas, viento ni bambú cortable como mecánica en los mapas de la zona (el contexto «viento y bambú cortable» no aparece en los mapas).
- iai no se necesita dentro de la zona; sí es requisito de Cuevas del pozo (según el modelo estático).
- Trampas: ninguna hallada. Transiciones U/D no probadas.
- Piloto: 00 a 06 completo (2223 cuadros); se trabó en bosque-07.

## Contenido
- Enemigos 37 en 6 tipos: avispa 10, serpiente 8, kodama 6, saru 6, shinobi 4, tanuki 3 (1,4 por sala) + 2 jefes.
- NPC 3 (kosuke, leñador, mame), lecturas 3, vasijas 17, omamori 1 (orizuru, bosque-25), fragmentos de máscara 2 (22 y 23, secretas), linternas 3 (01, 07, 18), pergamino iai 1, palancas 0, hierro 0, secretas 3 (22, 23, 24).
- Falta: variedad, élites, segundo minijefe, coleccionables, mecánica propia, historia.

## Duración
Medido: bosque-00 a bosque-06 = 2223 cuadros = 37 s corriendo (6,75 t/s). Resto por el modelo (bosque-06 a bosque-19 ~420 tiles, ~62 s).
- Cruce directo (bosque-00 a Tetsu 2 sin pelear): ~1,8 min; ida y vuelta con el tanuki: ~4-5 min.
- Primera vez (explorando, peleando, muriendo): ~25-35 min.
- 100 %: ~40-50 min.
Supuestos: 1,5 min por sala explorada, ~5 min por jefe la primera vez; sin humano real.

## Qué falta para vender
Identidad de zona (viento/bambú cortable que hoy no está), más tipos de enemigo y élites, música propia y de jefe, arena diseñada para Tetsu 2, un segundo minijefe, más coleccionables, razón narrativa o conexión real del ramal, y una pasada humana de dificultad.
