# Verificación jugada por zona (2026-12-07)

Fuentes: 12 informes `docs/pruebas/zonas/v-*.md` (bots de equilibrio, barridos de salas, pruebas de compuertas con `dev.*`) y `verificacion-contenido-y-duracion.md` (simulación estática `progresion.py`).
Límite honesto: **nadie caminó el juego de punta a punta con las manos**. Los cruces completos se estimaron o se probaron por tramos; los bots pierden en salas verticales (paso-02, bosque-07, muralla-16).

## 1. VEREDICTO

**No se puede afirmar que sea 100 % jugable y terminable hoy.** Es terminable según el modelo estático y casi todo está probado en vivo, pero hay UN hueco que impide declarar el cierre:

- **muralla-16 (ALTA, posible bloqueante total):** es la única salida de la Muralla hacia el Paso nevado, y de ahí al Santuario y al final (EL MAESTRO llama a `win()`, verificado). El pozo de 34 filas no tiene plataformas; con yamori el ronin llega a fila 8 y la salida a paso-00 (col 0, filas 4-6) queda bajo un saliente de roca (fila 7, cols 0-2). Cuatro combinaciones de habilidades probadas, ninguna pasa. Si no existe otra ruta, **el final principal es inalcanzable**. El modelo estático lo da por alcanzable (es generoso con el trepado).
- El resto: 12 zonas, 231 de 231 salas barridas sin excepciones de consola, sin enemigos en roca, sin jugador atrapado. 18 compuertas B/X/W/K/G probadas (bloquean sin la habilidad y pasan con ella). 16 jefes vencidos por bot (ver tabla).
- Sin probar en vivo: salida tras vencer al Capitán de la Aldea; cruces a pie completos; W de arrozales (7 de 8); arrozales-17 y ciudad-26 (piden habilidades de salto según el modelo); transición real cuevas-04 a forja-00; música de la mayoría de zonas.
- Ninguna prueba humana de dificultad.

## 2. Tabla por zona

Puntajes (0-10): arte / niveles / combate / pulido / contenido / audio. Duración en minutos: cruce / primera vez / completa.

| Zona | Salas | Progresión | Puntajes | Arte | Bloq./Altos | Jefes vencibles (bot) | Duración |
|---|---|---|---|---|---|---|---|
| Aldea quemada + Camino | 27 | completable | 8/8/7,5/7,5/5,5/- | casi final | 0 / 0 | Sargento (34 s, 3,5 gp), Capitán (103 s, 12,5 gp), salida tras Capitán sin probar | 2 / 42 / 105 |
| Bosque de bambú | 26 | completable con dudas (piloto se trabó en bosque-07; ramal sin salida) | 7,5/6/6/6,5/4/4 | casi final | 0 / 0 | Gran tanuki (23 s), Tetsu 2 (22 s) | 1,8 / 30 / 45 |
| Cuevas del pozo | 20 | completable con dudas (iai y kappa obligatorias) | 7,5/6,5/6/6/4/3 | casi final | 0 / 0 (media: Madre onibi sin premio) | Tsuchigumo (96 s, 23 gp, da yamori), Madre onibi (55 s) | 2,5 / 30 / 45 |
| Arrozales anegados | 18 | completable con dudas (1 de 8 W, salida a ciudad y sala 17 sin probar) | 6,5/6/6/5,5/4/0 | casi final | 0 / 0 (media: rebote 01 a bosque-00) | Kappa del dique (26 s, da kappa) | 2 / 30 / 48 |
| Ciudad + Arena kenshi | 32 | completable | 7/7/6,5/6/5/6 | casi final | 0 / 0 | Hermanos ninja (44 s), Capitán arcabuces (15 s; 1 de 2, estacas), Maestro de armas (22 s) | 3 / 50 / 85 |
| Muralla y torre | 20 | **completable con dudas: muralla-16** | 7/6/6/6/3/0 | casi final | **0 / 1 ALTA** | Halconero (17 s, da kaginawa), Daimyo (36 s, sin premio) | 3 / 30 / 50 |
| Paso nevado | 22 | completable con dudas (cruce físico no probado) | 7,5/6,5/6/6,5/4/- | casi final | 0 / 0 | Yuki-onna (24 s), Gran tengu (56 s, da tengu) | 2 / 30 / 55 |
| Santuario del maestro | 16 | completable (win() verificado) | 7,5/7/6,5/6,5/4/5 | casi final | 0 / 0 | Tetsu 3 (42 s), EL MAESTRO (92 s, 18 gp) | 2,5 / 27 / 38 |
| Mil torii (opcional) | 12 | completable | 6/4/5/5/2/5 | casi final (bestias provisorias) | 0 / 0 (media: fosos de 3 tiles con ventana ~4 px) | Kitsune (90 s, 10 gp) | 2,3 / 10 / 15 |
| Forja de Kanemori | 16 | completable | 7/6,5/6/6/3,5/- | casi final, muy oscuro | 0 / 0 | Oni de la fragua (39 s, sin premio) | 1 / 30 / 40 |
| Aldea sumergida (opcional) | 14 | completable | 7/5/6/5/3/5 | casi final (oscura sin farol) | 0 / **1 ALTA** (secreta vacía) | Umibozu (132 s, 14 gp, da sombra) | 1 / 20 / 25 |
| Del otro lado (final oculto) | 8 | completable | 7/5/6/6/2/6 | casi final | 0 / 0 (media: final oculto sin cierre) | Jefe sellado (95 s) | 1 / 9 / 13 |

(gp = golpes recibidos por el bot.) Salas: 231 de 231 barridas.

## 3. Errores priorizados

**BLOQUEANTE (potencial)**
1. **muralla-16**: pozo de 34 filas, salida a paso-00 bajo saliente de roca (fila 7, cols 0-2). Evidencia: 4 combinaciones de habilidades, sin yamori queda en (1,31), con yamori en (1,8). Corta la ruta Muralla a Paso a Santuario. Arreglo: bajar el saliente o abrir la boca, y añadir plataformas/rebotes al pozo. Verificar de nuevo con ruta a mano.

**ALTOS**
2. **sumergida-13**: sala secreta vacía (`dev.cur.objs = []`); romper la X no da premio. Arreglo: colocar un fragmento/omamori.
3. (Riesgo alto sin confirmar, sale de la simulación) arrozales-14 y 17: los bordes verticales hacia bosque-25 y ciudad-01 son roca sólida pero `progresion.py` los toma como conexión; la ruta real Arrozales a Ciudad es arrozales-13 a ciudad-00 (probada por Ciudad desde ciudad-00). Hay que cerrar la sala 17 y quitar o reparar esa conexión del modelo.

**MEDIOS**
4. muralla-12: Daimyo sin portón ni premio, callejón; muralla sin compuertas (nada exige kaginawa).
5. cuevas-12: Madre de los onibi sin habilidad ni premio.
6. abismo-04: final oculto sin créditos ni recompensa (sólo flag `jefe:sellado`); abismo-05/06/07 sin recompensas.
7. arrozales-01: cambio de sala a bosque-00 y vuelta en el mismo cuadro (confirmar boca inferior).
8. sumergida-00: entrada con kappa sin aviso de que falta la habilidad; toda la zona casi negra sin farol.
9. torii-02/03/04/05: fosos de pinchos de 3 tiles con ventana de despegue de ~4 px.
10. paso: la grulla no la da el jefe (pickup en el suelo, 45,14), `abilities.grulla` es clave muerta; la zona no tiene compuertas.
11. forja: «4 mejoras de espada» son 4 hierros para UNA mejora; Oni sin premio.

**BAJOS**: cartel salto-exilio dice pinchos donde no hay; pergamino iai de bosque-06 se recoge sin pelear desde el lado derecho (hoy no explotable); contraste del ronin en roca oscura (aldea, santuario, forja); tsuchigumo duro (16-30 golpes al bot); ciudad-21 estacas mataron al bot 6 veces; sin linternas entre ciudad-12 y el Capitán; arena-02 sin música dojo confirmada; modo app: cartel de lectura tapa Tajo.

Higiene del propio proceso: tres verificadores pisaron `tools/equilibrio/bot.js` con `equilibrio.mjs` (restaurado con git checkout; si había cambios sin commit se perdieron). Revisar `git log` de ese archivo.

## 4. Soft-locks, habilidades y compuertas

- **Soft-locks:** ninguno encontrado en 231 salas. Los callejones (torii-11, sumergida, abismo, forja, bosque-19) se vuelven por la entrada. Falta probar a mano el retorno desde arrozales-17 y ciudad-26.
- **Habilidades (cómo se obtienen):** iai = pergamino H en bosque-06 (Gran tanuki, no por victoria); yamori = Tsuchigumo; kappa = Kappa del dique; kaginawa = Halconero; tengu = Gran tengu; sombra = Umibozu; grulla (doble salto) = pickup en paso-06. **Gating real probado:** iai (barricada B pozo-seco), yamori (trepar pozos), kappa (W cuevas-14, sumergida-00, aldea-rueda, arrozales-12), sombra+impulso (tinta K a abismo).
- **Compuertas probadas:** B pozo-seco, X (aldea-templo, cuevas-06/16, bosque-17, arrozales-13, ciudad-23, forja-14, santuario-12, sumergida-11), W (4), G (ciudad-21, bosque-06, paso-06/11, forja-09, sumergida-12), K (santuario-03).
- **Diseño:** grulla, kaginawa y tengu no son obligatorias (sólo las corrientes V piden tengu): 3 de 7 habilidades no gatean nada. Paso nevado, Muralla y Torii no tienen compuertas propias. Los puzzles de movimiento son pobres.

## 5. Duración total estimada

Suma de zonas (minutos):

| | Cruce directo | Primera vez | Completa |
|---|---|---|---|
| Suma de las 12 zonas | 24 | 338 (5,6 h) | 564 (9,4 h) |

- **Historia principal (jugador nuevo): ~4 h (3,5-4,5 h).** Ruta: Aldea (42) + Bosque parcial por iai (12) + Cuevas parcial por yamori (15) + Arrozales por kappa y paso (30) + Ciudad (50) + Muralla (30) + Paso (30) + Santuario (27) = ~236 min. Sin incluir sombra/abismo, torii ni forja.
- **Con extras (Forja, Torii, Bosque completo, Sumergida, Abismo): ~6 h** (primera vez, 338 min).
- **100 % (secretas, vasijas, lecturas, jefes opcionales, backtracking): ~9,4 h** con los números de las zonas (la estática daba 10-13 h; la cota baja de zona es más creíble por zona, pero la Aldea (105 min) está inflada respecto a las demás: 27 salas a 3,9 min por sala vs ~2,5 min en el resto).
- Cotejo con simulación de ruta: la estática dio 4-6 h historia y 10-13 h al 100 %; las verificaciones por zona caen en el extremo bajo (4 h y 9,4 h). Coherentes; el rango bajo es el más probable.
- Supuestos: 6,75 tiles/s, ~1,5 min por sala, 3-4 intentos por jefe, +20 % de muertes, sin humano real. Todo es estimación salvo los cruces medidos en bosque (37 s) y arrozales (48 s). Un humano no experto tarda 20-40 % más que el bot.
- **Hollow Knight:** 27-28 h historia, 43 h con extras, 65-70 h al 100 %. Sasurai hoy es ~14-15 % en historia (4 h), ~14 % con extras (6 h) y ~14 % al 100 % (9,4 h). Para igualar historia faltan ~23 h; es un juego de otra escala y conviene apuntar a un metroidvania corto (8-12 h) de precio medio-bajo salvo que se agregue mucho contenido.

## 6. Brecha de contenido y pulido para vender

Estado general: arte «casi final» (7-8/10) en todas, pero niveles 4-7, combate 5-7, **contenido 2-5,5/10**, audio 0-6 (varias zonas sin pista propia o sin medir). Casi ninguna zona tuvo una pasada humana. Total: 380 enemigos de ~52 tipos pero concentrados; 8 omamori; 13 fragmentos.

| Zona | Qué falta |
|---|---|
| Aldea | 2.º minijefe opcional, comunes que usen techo/pared, más coleccionables (3 omamori, 1 fragmento), contraste del ronin, verificar salida tras Capitán |
| Bosque | variedad (6 tipos), 2.º minijefe, mecánica propia (viento/bambú cortable), música de zona y de jefe, arena de Tetsu 2, razón narrativa del ramal |
| Cuevas | premio para Madre onibi, más tipos y densidad (11 de 20 salas con 0-1), fragmentos/hierro, música |
| Arrozales | 2.º minijefe, más tipos (5), fragmentos/hierro, NPC/hilo del dique, música (nula), agua con identidad |
| Ciudad/Arena | arena real (oleadas, cierre), más tipos, linterna antes del Capitán, fondos por barrio, más coleccionables y minijefes |
| Muralla | amuletos, mejoras, fragmentos, linterna, palancas, 2.º minijefe, premio y portón del Daimyo, arreglar pozo-16, música (nula) |
| Paso | más tipos (5), 2.º minijefe, omamori, puzzles de hielo/viento, más corrientes V, paso-04 vacío |
| Santuario | zona final con 4 tipos de enemigo y sin amuletos/hierro/fragmentos, 2.º minijefe/arena, música, pasada humana |
| Torii | 1 solo tipo (sierra), sin NPC ni compuertas, sin secretos/fragmentos, arena de Kitsune plana, bestias provisorias |
| Forja | 4 tipos, premio del Oni, linterna, más historia, oscuridad excesiva, 4 hierros para una sola mejora |
| Sumergida | secreta vacía, minijefe y fauna propia, omamori/fragmentos/NPC, aviso de farol y kappa |
| Abismo | cierre del final oculto (créditos), recompensas en el ramal, fondos distintos por sala |

Transversal: sistema de progresión pobre (8 amuletos, 13 fragmentos, 1 mejora de espada); pocas habilidades gatean (3 de 7 son opcionales); música por zona; pasada de dificultad humana en todo; tutorial/avisos de habilidades; QA con humano de punta a punta.

## 7. Plan propuesto

**Parámetro: X = horas objetivo de historia (según el precio).** Referencias: X=8 h (precio bajo, metroidvania corto), X=12 h (precio medio), X=20+ h (competir con HK; no recomendado).

**Fase 0 (obligatoria, antes de cualquier pulido):** arreglar muralla-16 y verificar a mano Muralla, Paso, Santuario y win(); cerrar sumergida-13; verificar la salida tras el Capitán de la Aldea; quitar/reparar la conexión arrozales-14/17. Pasada humana de punta a punta (3-4 h) para fijar la duración real. Estimación: 2-3 rondas.

**Orden de pulido** (camino principal primero, luego lo que más peso da en las reseñas):
1. Muralla (arreglar y rellenar; hoy la peor: contenido 3, audio 0) - 4 rondas.
2. Santuario (final del juego; es lo último que se juega) - 4 rondas.
3. Paso nevado - 3 rondas.
4. Ciudad + Arena - 4 rondas (la zona más grande, cuarto de la historia; hacer que la Arena sea arena).
5. Arrozales - 3 rondas (audio 0, pocos coleccionables).
6. Bosque - 3 rondas.
7. Cuevas - 3 rondas.
8. Forja - 2 rondas.
9. Aldea - 2 rondas (ya 8,1/10).
10. Sumergida, Torii, Abismo (opcionales) - 2 rondas cada una; el cierre del final oculto va antes que el resto del Abismo.
Total: ~35-40 rondas, además de la fase 0.

**Contenido a agregar para llegar a X** (calibrado a lo medido: hoy ~4 h historia, ~9,4 h 100 %):
- **X=8 h:** ~+4 h; 2.º minijefe opcional en cada zona principal (+8-10 jefes, ~+1,5 h), 3-4 tipos de enemigo nuevos por zona principal (~+60 tipos de ruta o variantes), más habilidad-gating real para grulla/kaginawa/tengu (~+1 h de backtracking), 15-20 omamori y 20+ fragmentos, 1-2 zonas nuevas de 15 salas (~+1,5 h).
- **X=12 h:** lo anterior más 3-4 zonas nuevas de 20 salas (+3-4 h), mejoras de espada múltiples (cadena de hierro), misiones secundarias con NPC, 2.º final con cierre, 1-2 jefes por zona con premio propio.
- **X>=20 h:** no cabe sin rediseñar el mundo (cuadruplicar salas). Hollow Knight tiene ~150+ salas por zona-hub y 40+ amuletos.
- Regla práctica: ~35 min por zona nueva de 20 salas y ~15 min por jefe opcional con premio. Precio y X dejados al usuario.

**Riesgo principal:** la duración y el contenido, no el arte, son la brecha. La mitad de las zonas (Torii, Sumergida, Abismo, Muralla, Santuario) son 2-4/10 en contenido y todas dependen de la pasada humana que aún no existe.
