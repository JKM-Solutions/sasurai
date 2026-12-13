# Ronda r3 de todas las zonas — resumen integrador (2026-12-13)

Tercera ronda 6-roles + **vara feel A-F**, ejecutada por el agente `critico2` después de las tandas 2 (limpieza, motor, vacías, recompensa, variedad, jefes2). Sólo mediciones y documentos: no se tocó `src/js`, `maps` ni `tools` (scripts propios en `scratchpad/critico-*`, datos crudos en `scratchpad/r3/`).

## Veredicto

- **6-roles: NO cumple.** Media **5,99** (r1 5,59 → r2 5,79 → r3 5,99, +0,20 sobre r2). La vara era ≥ 8 por zona: la mejor zona (Bosque) está en 6,38. Distancia a la meta: ~2,01 puntos.
- **Feel A-F: cumple en forma, con reservas.** Global **28/30** (vara mínima 22, HK 28); por zona entre 26,5 y 29,0. Pero es una vara de **presencia** (existe la capa, la partícula, el hit-stop), no de calidad percibida: el usuario sigue sintiendo «cutre» y el 28/30 no lo explica. Los roles Sonido (5,6) y Crítico (5,3) son donde se queda el desfase.
- **Conclusión:** no se cierra. Tanda 3 con la lista priorizada de abajo.

## Tabla r1 → r2 → r3 y feel por zona

| Zona | r1 | r2 | r3 | Δ r2→r3 | Jug | Com | Arte | Niv | Son | Crít | Feel /30 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Bosque | 6,10 | 6,22 | **6,38** | +0,16 | 6,4 | 6,7 | 7,0 | 6,5 | 5,8 | 5,9 | 29,0 |
| Paso | 6,00 | 6,12 | **6,27** | +0,15 | 6,1 | 6,5 | 6,8 | 6,8 | 6,2 | 5,2 | 29,0 |
| Cuevas | 5,92 | 6,08 | **6,20** | +0,12 | 5,8 | 6,4 | 7,5 | 5,9 | 6,0 | 5,6 | 28,0 |
| Torii | 5,25 | 5,65 | **6,12** | +0,47 | 6,2 | 6,6 | 6,3 | 6,6 | 5,3 | 5,7 | 28,5 |
| Ciudad | 5,78 | 5,95 | **6,08** | +0,13 | 5,7 | 6,3 | 7,2 | 6,2 | 5,6 | 5,5 | 27,0 |
| Sumergida | 5,92 | 5,85 | **5,97** | +0,12 | 5,6 | 6,3 | 6,8 | 5,9 | 6,2 | 5,0 | 29,0 |
| Santuario | 5,83 | 5,95 | **5,95** | +0,00 | 5,9 | 6,2 | 7,1 | 6,0 | 5,5 | 5,0 | 28,5 |
| Muralla | 5,58 | 5,73 | **5,88** | +0,15 | 5,6 | 6,3 | 6,6 | 6,2 | 5,5 | 5,1 | 29,0 |
| Forja | 5,42 | 5,67 | **5,80** | +0,13 | 5,5 | 6,3 | 6,5 | 6,1 | 5,0 | 5,4 | 26,5 |
| Abismo | 5,33 | 5,53 | **5,80** | +0,27 | 5,9 | 5,9 | 6,6 | 5,8 | 5,6 | 5,0 | 29,0 |
| Arrozales | 4,83 | 5,37 | **5,75** | +0,38 | 5,9 | 6,4 | 6,1 | 5,6 | 5,3 | 5,2 | 29,0 |
| Arena | 5,08 | 5,33 | **5,70** | +0,37 | 6,1 | 6,5 | 5,5 | 5,6 | 5,0 | 5,5 | 29,0 |
| **Media** | **5,59** | **5,79** | **5,99** | +0,20 | 5,9 | 6,4 | 6,7 | 6,1 | 5,6 | 5,3 | **28,5** |

Aldea (r11, referencia, no se midió en r3): 8,10.

Por rol (r2 → r3): Jugador 5,63 → 5,9 · Combate 6,05 → 6,4 · Arte 6,64 → 6,7 · Niveles 5,69 → 6,1 · Sonido 5,58 → 5,6 · Crítico 5,12 → 5,3.

**Honestidad del puntaje:** los Δ por rol son criterio del crítico anclado en recuentos medidos (duplicados, salas sin bichos, secretas, omamori, vasijas, jefes); un bot no mide ritmo, dificultad ni oído. Sonido queda en 0 de cambio porque nadie tocó música ni sfx en tanda 2. Lo que más subió fue **Arena** (pruebas con lógica), **Torii**, **Arrozales** y **Abismo**: justo las zonas con más arreglos concretos en tanda 2. Las pruebas de Arena y los 5 salas secretas nuevas **no las probé jugando** (sólo carga y recuentos).

## Vara feel A-F — medición global

| Bloque | Pts | Evidencia |
|---|---|---|
| A Parallax | **5,5/6** | 14 de 14 salas representativas dibujan far-3, far-2, far-1, near-1 y near-2 (`__feel.capas`). Se resta 0,5: los motivos se repiten (far-1 `casas` en Aldea y Ciudad, `torii` en Santuario y Torii; near-1 `cuerda` en 4 temas; near-2 `polvo` en 4). near-2 son blobs a alfa 0,16-0,2: apenas se ven. |
| B Ambient | **9,5/10** | 14 de 14 temas con partículas vivas (3 a 30 simultáneas). Bosque, Aldea, Paso (copos+vaho), Arrozales, Santuario (ofudas), Sumergida, Torii y Cuevas cumplen. Ciudad: el humo depende de chimeneas (ciudad-02 sólo ceniza). Forja: chispas sólo en forja-03; en la sala de entrada sólo vapor. |
| C Tajo | **5/5** | Tajo real contra `kappa-joven`: hit-stop **70 ms**, kick **2.4 px**, flash (`hurt` 0,2 → blanco + destello aditivo), sub-bass **50 Hz × 60 ms** (`__feel.sub`, audio activo en el contexto propio), chispas por clase (hueso blanco, ninja rojo, aldeano ceniza, onibi ámbar, resto tinta). Reserva: casi todo el bestiario cae en la clase por defecto `tinta` (el kappa lo hace). |
| D Idle | **3/3** | 10 s quieto: respiración −0,98…0 px (período 2,8 s), orilla del kimono ±2 px y parpadeo; son **overlays** sobre el sprite, no animación propia. |
| E Transiciones | **2/3** | Reveal al entrar: `fade` arranca en 0,6 y baja a 3/s (≈ 200 ms) ✓ medido (cambio bosque-00→arrozales-01). Oscurecimiento al salir: zona de 22 px (≈ 150 ms corriendo) hasta 0,72 de opacidad — **no es negro** y no pude observarlo en vivo (el teletransporte de prueba cruzó sin pasar por la zona) → 0,5. Crossfade de música: existe (07b) pero dura **2,5 s**, no 300 ms (los jefes entran a 0,25 s) → 0,5. |
| F Micro-feel | **3/3** | Polvo de carrera 1 cada ~8 cuadros (29 puffs en 236 cuadros corriendo); squash/stretch ±2 px; en hielo (paso-01) 35 destellos en 120 cuadros. |
| **Total** | **28/30** | = vara HK en el papel |

### Qué no mide la vara feel (y por qué no explica el «cutre»)

- No hay ítems de **calidad de animación**: el ronin sólo tiene overlays de idle; los enemigos de tanda 2 se dibujan por código (sin sprites de títere).
- **Sonido**: música compartida en Muralla (`castillo`), Santuario (`templo`) y Forja (`minas`); el crossfade de 2,5 s es lento para el cambio de sala; pistas `null` a los 40 cuadros en forja-10, abismo-01, ciudad-05/06/10, bosque-09/20, torii-12, muralla-13 (probable lag, sin confirmar con oído).
- near-2 casi invisible; Sumergida 14/14 salas oscuras (en la captura sólo se lee el círculo de luz del ronin).
- El banner «鉄 剣 1/5» seguía visible en las capturas tras ≥ 5 s de simulación (puede ser artefacto del teletransporte de `dev.ir`; verificar a mano).
- Propuesta de vara 2.0 para tanda 3: añadir G) animaciones propias (idle/correr/tajo del ronin con frames), H) música propia por zona, I) telegrafía y muerte animadas de enemigos.

## Jefes (bot reactivo, 5 HP, 18 peleas sobre el build final)

| Jefe (sala) | HP | HP quitados | s | Resultado | r2 |
|---|---|---|---|---|---|
| maestro-armas (arena-01) | 26 | 17 | 24 | muere, fase 2 | muere f2 (15) |
| sellado (abismo-04) | 36 | 8 | 16 | muere, fase 1 | muere f1 (4) |
| oni-fragua (forja-09) | 26 | 18 | 25 | muere, fase 2 | muere f2 (20) |
| halconero (muralla-07) | 24 | 18 | 32 | muere, fase 2 | muere f2 (20) |
| daimyo (muralla-12) | 38 | 32 | 34 | muere, fase 2 | muere f2 (31) |
| hermanos-ninja (ciudad-05) | 20 | 16 | 31 | muere, fase 2 | muere f2 (15) |
| capitan-arcabuces (ciudad-21) | 26 | 10 | 18 | muere, fase 1 | GANA |
| tsuchigumo (cuevas-05) | 22 | 9 | 25 | muere, fase 1 | muere f2 (20) |
| madre-onibi (cuevas-12) | 22 | 21 | 24 | muere, fase 2 | muere f1 (8) |
| umibozu (sumergida-12) | 32 | 24 | 27 | muere, fase 2 | muere f1 (14) |
| yuki-onna (paso-06) | 34 | 34 | 37 | **GANA** | GANA |
| gran-tengu (paso-11) | 36 | 10 | 24 | muere, fase 1 | muere f1 (16) |
| gran-tanuki (bosque-06) | 24 | 24 | 26 | **GANA** | muere f2 (16) |
| tetsu2 (bosque-19) | 22 | 16 | 23 | muere, fase 2 | muere f2 (18) |
| kitsune (torii-11) | 40 | 10 | 22 | muere, fase 1 | muere f1 (17) |
| tetsu3 (santuario-04) | 32 | 0 | 90 | muere, fase 1 | muere f1 (10) |
| maestro (santuario-14) | 46 | 22 | 25 | muere, fase 1 | muere f1 (18) |
| kappa-dique (arrozales-09) | 26 | 25 | 31 | muere, fase 2 | muere f2 (19) |

Lectura: **2 de 18** el bot gana (r2: 2 de 18, pero otros): ahora el Capitán de arcabuces ya no, y sí el Gran tanuki (que en r2 moría). **Yuki-onna** sigue cayendo ante un bot torpe (37 s). **Sellado** sigue casi inmune (8 HP en 16 s). **Tetsu 3 (santuario-04) no recibió ni 1 de daño en 90 s**: regresión o jefe fuera de alcance del bot — ALTA, a investigar con un jugador. Los balances de Madre de los onibi, Kappa del dique y Kitsune son disputados (jefe a 1-30 HP al morir el bot).

## Bugs y hallazgos nuevos (r3)

1. **ALTA — Tetsu 3 (santuario-04) intocable**: 32/32 HP tras 90 s de bot (r2: 10 HP quitados). Repro: `node scratchpad/critico-jefes.mjs santuario-04`.
2. **ALTA — Sumergida ilegible**: 14/14 salas con `oscuro`; sin cambio desde r2.
3. **MEDIA — Abismo y Arena delgadas**: Abismo 9 enemigos en 10 salas (`eco` 67 %), Arena 5 salas / 5 enemigos.
4. **MEDIA — Forja mata al bot ingenuo en 12 de 16 salas** (71 tiles de peligro `E`): revisar si es dureza intencional.
5. **MEDIA — Zonas sin premio**: Ciudad 0 secretas y 0 omamori; Muralla, Paso, Santuario 0 omamori; Paso 0 secretas y 6 vasijas; Santuario 3 vasijas.
6. **BAJA — pistas `null`/lag de primera sala** (lista arriba): sin audio humano no se confirma.
7. **BAJA — `dev.ir(sala, 40, 40)` no deja al ronin sobre suelo en varias salas** (el bot ingenuo «avanza» a otra sala sin caminar); afecta a las mediciones de bot de las 12 zonas por igual.

## Cierre de tanda 2: lo que sí se verificó

- **Duplicados de enemigos: 0** en las 12 zonas (r2: 9 salas).
- **`progresion.py`: 233 de 236 alcanzables** = las 228 de antes más las 5 salas secretas nuevas de `recompensa`; las 3 no alcanzables son Aldea quemada (ajenas). Sin regresiones.
- `originalidad.py` 0 sospechas (informado por `limpieza`); en esta ronda no apareció ningún nombre de HK/SS en salas, enemigos o jefes.

## Lista priorizada para tanda 3

| # | Qué | Rol que sube | Esfuerzo |
|---|---|---|---|
| 1 | **Música y sonido propios**: pista para Muralla, Santuario y Forja; crossfade 300 ms entre salas; confirmar lag/`null` con una pasada con audio; ambientes de sala | Sonido (5,6 → 7+), Jugador | Alto (generación de audio) |
| 2 | **Arreglar jefes**: Tetsu 3 intocable, Sellado sin ventanas de castigo, Yuki-onna y Gran tanuki blandos | Combate, Crítico | Medio |
| 3 | **Legibilidad de Sumergida**: luz ambiente mínima o halo mayor; 14/14 oscuras | Arte, Jugador | Bajo |
| 4 | **Premios en zonas secas**: omamori y secretas en Ciudad, Muralla, Paso, Santuario (+ vasijas en Paso y Santuario) | Jugador, Niveles | Medio |
| 5 | **Engordar Abismo y Arena**: élites, 2 salas más y peligros de dōjō; Abismo con otro enemigo además del eco | Niveles, Combate | Medio |
| 6 | **Animación propia del ronin** (idle/correr/tajo con frames) y sprites de títere para los 12 bichos nuevos de variedad | Arte, feel | Alto |
| 7 | **Variar motivos del parallax** (4 temas con `cuerda`, 4 con `polvo`, `casas` y `torii` repetidos) y subir alfa de near-2 | Arte | Bajo |
| 8 | **Revisar dureza de Forja** y confirmar con jugador que Torii/Kitsune no sea injusto | Jugador | Bajo |
| 9 | **Pasada humana con mando** (ritmo, dificultad, banner `鉄 剣`, pruebas de Arena, salas secretas) — no se puede sustituir con CDP | todos | — |

Estimación honesta: resolver 1-5 deja la media en ~7,0-7,3. Llegar a 8 exige también 6 y la pasada humana; no se alcanza con más contenido sino con pulido de arte, animación y sonido.

## Método y límites

- Zonas: `critico-medir.mjs` (carga cada sala con `dev.ir`, cuenta tiles/objetos/enemigos reales, duplicados y música; bot ingenuo de 600 cuadros). Jefes: `critico-jefes.mjs` (bot reactivo, 18 peleas, segunda pasada sobre el build final tras los cambios de `jefes2`). Feel: `critico-feel.mjs` + `critico-feel2.mjs` + `critico-feel3.mjs` (render forzado por sala, tajo real, idle 10 s, transición, polvo/hielo).
- Cambios en los scripts r2 (permitidos: `scratchpad/critico-*`): puerto configurable `CDP_PORT` y espera a que `dev` exista, porque la máquina tenía load average > 500 y el Chrome compartido (9555) no respondía; usé un Chrome propio en el 9777.
- La medición de las 9 primeras zonas corrió mientras `jefes2` aún empujaba (build `eec616d`); recuentos de mapa no cambian con eso. Torii, Arrozales y Santuario y los 18 jefes se midieron al final, ya con variedad y jefes2 cerrados.
- Cierres de tanda 2 visibles en `estado-plan.md` al medir: limpieza, motor, vacías, recompensa, variedad, jefes2 (6).
- Limitaciones: sin oído ni mando humano; E-oscurecimiento no observado en vivo; las 3 pruebas de Arena y las 5 secretas sólo cargadas, no jugadas; el bot muere por razones que a veces son del bot.
