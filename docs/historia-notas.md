# Historia por zona — notas de escritura (F5, agente Historia, 2026-12-12)

Contenido escrito sobre el motor de `67-mundo.js` / `40-escenas.js` / `41-personajes.js` sin tocarlos. Lore base: `historia-v2.md` + `biblia.md`.
Cronología fija: el fuego fue hace **diez años**; Hana murió antes; el primer sello (el pueblo hundido) tiene cien años.

## Cómo está armado
- `src/js/60b…60l-historia-<zona>.js`: cada uno se anota con `HISTORIA_ZONAS.push(() => {…})`. `67b-nombres.js` (que carga DESPUÉS de `67-mundo.js`) las corre; así pueden usar `PERDONES`, `TEXTOS_JEFE`, `registrarNombre`, etc. sin problemas de orden.
- `plantar(sala, obj, pref)` (67b-nombres.js) pone lecturas, NPC y disparadores de escena en las salas **sin tocar los .tmj**: busca un tramo de piso plano de 5 tiles (o 3), cerca de la columna `pref` (0..1), lo más abajo posible (el piso que se camina) y lejos de otros objetos. Es idempotente. Si algún día se quiere ubicar a mano, basta con poner el objeto en Tiled con el mismo id y borrar la línea `plantar`.
- Moldes: `recuerdoZona`, `decisionNPC`, `perdon`.
- Finales: `40b-finales.js` define `FINAL_ESC.{desenvainar,dejarla,nombres}` y los textos de pantalla (`FINALES_TEXTO`); `67b-nombres.js` los engancha en `finalDesenvainar/finalDejarla/finalNombres`. El maestro vuelve en `HIST.maestroVuelve` (60g).
- Probar: `?dev` expone `devMundo.{ESCENAS,FINAL_ESC,HIST,PERDONES,NPCS,probar}`. `devMundo.probar(fn)` recorre todas las ramas de una escena.

## Finales (mapeo con la propuesta)
| Final | Nombre en el juego | Cómo se llega | Cierre |
|---|---|---|---|
| Aceptar | `desenvainar` | Sacar la espada | Recupera nombre y voz, baja a ser el sello; nadie lo recuerda. |
| Silencio | `dejarla` | Dejar la espada | Se va; el sello aguanta. Si perdonaste a Tetsu, queda de guardia. |
| Hana | `nombres` | Devolver los nombres (≥ `nombresNecesarios()`) y vencer a la Nada | Única palabra hablada: «Hana.» Las linternas quedan encendidas a la luz del día. |

El rōnin sólo habla en «Hana». En los otros dos finales toca la flauta o calla (regla narrativa).

## Nombres recordables (25 nuevos + 4 del Paso = 29)
Con `FRACCION_NOMBRES = .75` hacen falta **22 de 29** para el final Hana. Es exigente a propósito: obliga a leer lápidas, ver recuerdos y ayudar a la gente. Si se quiere más holgura, bajar la fracción en 67-mundo.js (no es mío). Para sumar un nombre: una fila más en `NOMBRES_LISTA`.

| Nombre | Zona | Acto |
|---|---|---|
| Tetsu | bosque | ver el recuerdo de la cena |
| Sayo | cuevas | ver el recuerdo de la canción |
| Hana | arrozales | ver el recuerdo de la fiebre |
| Kanzō | ciudad | ver el recuerdo de la flauta |
| Ren | muralla | ver el recuerdo de la cometa |
| Kōgetsu | santuario | ver el recuerdo del voto |
| Kanemori | forja | ver el recuerdo del martillo |
| Otama | torii | ver el recuerdo de las piedras |
| Daigo | sumergida | ver el recuerdo de la cuerda |
| Mumei | abismo | ver el recuerdo de la noche |
| Jūzō | arena | ver el recuerdo del dōjō |
| Takeo | bosque | leer su lápida entre los bambúes |
| Genta | cuevas | leer su lápida en la galería |
| Osei | arrozales | leer su lápida junto al canal |
| Hisa | ciudad | leer su lápida en el teatro |
| Heiji | muralla | leer su lápida en la muralla |
| Shinobu | santuario | leer su lápida junto a la campana |
| Tokuji | forja | leer su lápida junto al yunque |
| Koharu | torii | leer su lápida al pie del torii |
| Seibei | sumergida | leer su lápida en el mercado ahogado |
| Kiyo | abismo | leer su lápida en el borde |
| Ryōta | arena | leer su lápida en las gradas |
| Sora | ciudad | guardar el abanico de la geisha |
| Sōgen | santuario | dejar la ofrenda en el jizō |
| Ume | sumergida | avisar de su padre ahogado |

(Más `paso-gen`, `paso-sogen`, `paso-ume`, `paso-taro` del Paso, y `sora`, `sogen`, `ume` que ya ganaban las decisiones de `67b-decisiones-zonas.js` y no tenían texto.)

**Abismo — el niño sin cara** presta un nombre de lápida: el nombre queda en blanco en el libro hasta releer la lápida (cada lectura vuelve a llamar a `ganarNombre`). Es la única decisión que *quita* un nombre.

## Por zona
| Zona | Recuerdo | Lecturas (↑) | Perdón (condición) | Decisión del mundo vivo (bueno / malo) |
|---|---|---|---|---|
| Bosque | la cena de los jueves → Tetsu | poste del leñador · lápida de Takeo · dibujo a carbón | Gran tanuki (le prometiste la piedra al leñador) | Carbonero: apagar = calma:bosque, precios +10 % / dejarlo = +35 mon, amenaza:bosque |
| Cuevas | la canción de cuna → Sayo | turnos · lápida de Genta · versos de la pared | Madre de los onibi (viste el recuerdo): tocarle la canción | Isuke y la lámpara: calma:cuevas, −30 mon, amenaza:aldea / no colgarla: calma:aldea |
| Arrozales | la fiebre → Hana | reglas del riego · lápida de Osei · cuaderno | Kappa del dique (prometiste no abrir la compuerta): reverencia | Hachirō: vender (+40 mon, langostas) / repartir (calma, amenaza:ciudad) |
| Ciudad | la flauta bajo el alero → Kanzō | lápida de Hisa · edicto · carta de los hermanos | Hermanos ninja (leíste la carta) | Hospedera: ayudar (calma:ciudad, amenaza:muralla) / denunciar (+50 mon, amenaza:ciudad) |
| Muralla | la cometa de Ren → Ren | lápida de Heiji · bitácora · hilo de cometa | Halconero (alimentaste al halcón) y Kuroda (viste el recuerdo): le mostrás el hilo. Fija `decidido('kuroda')` | Aprendiz de cetrero: darle de comer (halcón amigo, amenaza:muralla) |
| Santuario | el voto de los guardianes → Kōgetsu | lápida de Shinobu · el voto («ni por amor, tampoco») · escoba | Tetsu duelo 3: tender la mano / dejarlo. Fija `decidido('tetsu:3')` | Monje barrendero: tocar la campana (calma:santuario, amenaza:ciudad) |
| Forja | el martillo → Kanemori | lápida de Tokuji · libro de encargos · temple | Oni de la fragua (leíste el libro) | Fundidor: fundir (+40 mon, amenaza:forja, calma:aldea) / respetar (calma:forja, amenaza:aldea) |
| Mil torii | las piedras → Otama | lápida de Koharu · tablilla de cuenta · aviso de la zorra | Kitsune (≥ 8 nombres): te deja contar (50 mon) | Peregrina: llevar la ofrenda (−20 mon, calma) / quedarse el arroz (+25, amenaza) |
| Sumergida | la cuerda → Daigo | lápida de Seibei · soga hundida · tablilla del agua | Umibōzu (viste el recuerdo): tocarle su nombre | Barquero: pagar pasaje (−40 mon, calma) / que esperen (amenaza) |
| Abismo | la noche del pozo → Mumei | lápida de Kiyo · eco · tinta del hambre | — (el «perdón» es el final Hana) | Niño sin cara: prestar un nombre (calma:abismo) / seguir (amenaza:abismo) |
| Arena | el duelo de práctica → Jūzō | lápida de Ryōta · registro de duelos · armas de los vencidos | Maestro de armas (viste el recuerdo): bajar la espada | Cobrador: apostar 25 mon (cobra 75 si ganás) / no apostar |

Notas de lore que se ensanchan: el voto exige un nombre dado **sin engaño** (el protagonista dio el suyo por amor y por eso la Nada comió); Daigo, el primer sello, lo dio a propósito; el pueblo hundido fue un sello (Seibei abrió la compuerta); los kenshi vencidos «se quedan» en el registro; la kitsune sólo cuenta los nombres «recordados dos veces».

## Pendientes y avisos
- **Ubicación automática**: `plantar` elige el piso por heurística, no hay garantía de alcanzabilidad en salas con plataformas aisladas. Revisar a mano en la pasada humana (las lecturas están siempre sobre un piso de 5 tiles y en el piso más bajo). Si alguna queda en un lugar absurdo, mover la columna `pref` de su línea `plantar`.
- **Abismo** no tiene perdón de jefe: el final Hana es la versión completa; un perdón extra del Sellado pisaría a `finalNombres`.
- **Nombre del maestro**: se usó *Kōgetsu* para el maestro (como en `historia-v2.md`). La espada no lleva nombre propio: «es tu nombre».
- **Cronología**: `67-mundo.js` dice «doce años» en el final Hana original; el resto del juego dice diez. Los textos nuevos usan diez.
- **Mundo vivo**: las decisiones usan `calma:<zona>` / `amenaza:<zona>` (que ya lee `ajustarZona`) y `precio`. No hay efectos nuevos de motor.
- Textos del Aldea y del Paso no se tocaron.
