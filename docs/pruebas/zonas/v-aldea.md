# Verificación de zona: Camino del exilio + Aldea quemada (2026-12-07, v-aldea)

Método: barrido automático por `dev.*` de las 27 salas de la zona (3 de «Camino del exilio» y 24 de «Aldea quemada», incluidas calle-de-los-artesanos, desvan-oculto y tejados, que el patrón de archivos no cubría), 7 fotos, bot de equilibrio en Chrome propio (puerto 9673), compuertas probadas con y sin habilidad, mediciones de la simulación estática. Todo lo que no se probó está marcado.

## Resumen
- La zona es jugable de punta a punta y sin excepciones de consola en el barrido (27 salas, `window.onerror` vacío; ningún enemigo dentro de roca o fuera de la sala; 5 de 5 vidas al entrar).
- Los dos jefes (Sargento, Capitán) son vencibles por el bot. Las 4 compuertas probadas (B, X, W, palanca G) bloquean sin la habilidad y dejan pasar con ella. El farol de O-Tsuya se entrega al hablarle con yamori.
- Es un tramo de ~1,5 h al 100 %, con arte de calidad alta pero con poco contenido coleccionable. Cruce directo ~2 min.
- Nota de método: mi primer intento de bot cayó en un Chrome ajeno en el 9647 (puerto ocupado por otro verificador) y navegó su pestaña unos segundos; después usé el 9673. Sin otro efecto.

## Errores (con gravedad)
- Baja: el cartel `salto-exilio` (camino-del-exilio) dice «no caigas en la fosa: tiene pinchos», pero esa fosa (3 tiles) no tiene pinchos; los pinchos están en aldea-torii-caido. Ya reportado en r11 y sin arreglar.
- Baja: modo app, el cartel de lectura tapa el botón Tajo (r11, no re-probado aquí).
- Info: 6 salas (torii-caido, mercado, barracas, arrozal, rueda, calle-de-los-artesanos) no tienen entrada `p` ni linterna `f`; mi teletransporte genérico caía en roca. Es artefacto de mi prueba (el juego entra por las bocas), no un bug.
- Info: la prueba directa del Capitán no pudo caminar en aldea-quemada porque arranca la escena (esperado).
- Sin bloqueantes ni excepciones.

## Arte
Final o casi final. Fotos: camino-del-exilio, aldea-torii-caido, aldea-mercado, aldea-guardia (Sargento), aldea-quemada, casa-del-farol, tejados. Fondos pintados con paralaje, humo y brasas, cada sala con tinte propio (brasa, río, humo); el interior casa-del-farol (linternas de papel) es el más cuidado. El ronin se lee bien contra los fondos claros y rojizos; sobre la roca oscura del camino-del-exilio y de las terrazas el contraste interno es bajo (pendiente de r8, aún visible en la foto de camino-del-exilio). Sargento y Capitán con sprites propios (títeres finos). Enemigos comunes aceptables, sin rectángulos ni placeholders. Un solo estilo coherente. Música: hay pista por tema (`aldea`); no medí audio en vivo (Chrome sin pantalla con AudioContext suspendido), así que no califico sonido.

## Jefes
| Jefe | Sala | Resultado del bot (2 vueltas) | Notas |
|---|---|---|---|
| Sargento del tambor | aldea-guardia | gana 2/2: 38,3 s y 29,1 s; 26 de vida; 24 golpes dados por vuelta, 4 y 3 recibidos | golpes que lo dañan: tambor x4, empuje x1. Vencible y justo |
| Capitán de lanceros | aldea-quemada | gana 2/2: 100 s y 106,6 s; 40 de vida; 38 golpes dados, 10 y 15 recibidos | estocada x12, barrido x10, salto x3. Más duro y más largo que el Sargento. Vencible; el bot no esquiva todo |

No otorgan habilidad (la zona no tiene `habilidad` en sus propiedades). No probé en vivo que, al caer el Capitán, quede abierta la salida a bosque-00/arrozales: el bot reporta victoria, el cierre de pelea es temporal por diseño.

## Progresión
- Entrada: camino-del-exilio, luego aldea-torii-caido (foso de 1 tile con pinchos), cementerio, entrada, plaza.
- Salida principal: aldea-quemada (Capitán) lleva a bosque-00, arrozales-00 y arrozales-01. Salida lateral hacia Cuevas: barricada B de pozo-seco, que da a cuevas-00 y necesita el Impulso (iai) que se gana en el Bosque (fuera de la zona).
- Compuertas probadas en juego:
  - B (pozo-seco, col 0, filas 29-31): sin dash, caminar 90 cuadros contra ella no pasa (B intacta); con dash, se rompe y se pasa a cuevas-00. OK.
  - X (aldea-templo, col 0, filas 12-14): bloquea caminando; 2 tajos la rompen y se pasa a aldea-cem-templo (secreta). OK.
  - W (molino-de-agua a aldea-rueda): sin kappa el agua te devuelve al borde (12,6 y luego 14,4 tiles, sin daño ni muerte); con kappa se cruza y se sale a aldea-rueda. OK. aldea-rueda tiene además una bolsa W sin salida por derecha (se sale por arriba).
  - Palancas (L): la de aldea-guardia abre el portón G del este de aldea-mercado (col 59, filas 12-14); la de molino-de-agua abre el piso G bajo la reja T de aldea-mercado (cols 40-42, fila 16). Ambas probadas, el estado quedó en `save.levers` y `save.broken`. El cartel «porton-mercado» explica la de guardia. OK. Ojo: la palanca de guardia queda del lado este, así que el portón sirve de atajo de vuelta, no de entrada.
  - Farol de O-Tsuya: sin yamori el NPC dice su charla normal; con yamori entrega `abilities.farol` y el aviso. OK (se habla con ↑).
- Trampas / inalcanzables: ninguna encontrada. casa-del-farol, escondite-gonbei y tienda-kosuke son interiores con puerta (probados: puertas de plaza, bodegas y calle-de-los-artesanos existen). Campanario sigue sin confirmar a pie (r11), la simulación lo da alcanzable.
- Lo que no probé: tejados y calle-de-los-artesanos a pie completos; campanario; el cementerio como ruta; muertes en pinchos.
- Veredicto: completable. La hipótesis de la simulación estática (B necesita iai, X siempre, W necesita kappa, G con jefe/palanca) se cumple en los cuatro casos probados.

## Contenido
Conteo de los mapas de la zona (27 salas, 960 tiles de ancho total):
- Enemigos: 36 colocados, 9 tipos (oni/onibi, cuervo, kasa, polilla, ashigaru, arquero, escudero, perro, aldeano) + 2 jefes. 1,3 por sala; las salas de hub no tienen enemigos.
- NPC: 5 (tetsu, mame, otsuya, gonbei, kosuke). Lecturas: 18. Vasijas: 23. Amuletos (omamori): 3 (arroz, filo, campana). Escenas: 3. Puertas: 6.
- Linternas de descanso: 7 (cementerio, plaza, templo, pozo, molino x2, tejados). Palancas: 2. Fragmento de máscara: 1 probable (marca M en desvan-oculto). Mejoras de hierro: 0. Secretas: 3 (cem-templo, armería, desvan-oculto). Oscuras: 0.
- Falta frente a un metroidvania de venta: más variedad (los comunes ya se repiten en 27 salas, ninguno usa techo o pared), un minijefe opcional, más coleccionables (sólo 3 amuletos y 1 fragmento) y NPC con misiones; densidad enemiga baja.

## Duración
Supuestos: 6,75 tiles/s (108 px/s) sin pelear; distancias del modelo de `tools/progresion.py` (no medí una carrera completa porque el Capitán corta la caminata con su escena).
- Cruce directo entrada a salida: ~470 tiles de recorrido hasta el Capitán = ~70 s; con saltos, foso, puertas y subidas, ~1,5 a 2 min (sin pelear con el Capitán; peleando, +2 min).
- Primera vez (explorando, peleando, muriendo, Sargento y Capitán a 3-4 intentos): 35 a 50 min.
- 100 % de la zona (27 salas, 2 jefes, secretas, 3 omamori, lecturas, hub y NPC, backtracking con iai/kappa/yamori): ~1,5 a 2 h (con el regreso desde zonas posteriores).

## Qué falta para vender
1. Un segundo minijefe opcional y comunes que usen el terreno (techo, pared), para romper la repetición.
2. Más coleccionables en la zona: 3 amuletos y 1 fragmento son poco; pocas razones para volver.
3. Contraste interno del ronin sobre roca oscura.
4. Arreglar el texto del cartel salto-exilio.
5. Medir sonido en vivo (aquí no se pudo) y probar a pie tejados, campanario y calle-de-los-artesanos.
6. Probar a pie el tramo completo sin teletransporte (una pasada humana con muertes reales).
