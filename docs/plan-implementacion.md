# Sasurai — plan de implementación (hacia un metroidvania de venta)

> Propuesta del 2026-12-07 para que el usuario la corrija. Parte de lo que ya existe (ver `verificacion-zonas.md`, `verificacion-contenido-y-duracion.md`, `historia-v2.md`) y toma de **Hollow Knight (HK)** y **Hollow Knight: Silksong (SS)** lo que sirve, adaptado a nuestro mundo (Japón feudal, un rōnin sin nombre, la Nada que se come los nombres).
> Las cifras de HK/SS son de memoria y sirven de referencia de diseño, no de especificación.

## 0. Resumen en 10 líneas
1. **Hoy:** 231 salas, 14 zonas, 21 jefes, 7 habilidades por jefe. Buena base técnica y la Aldea llegó a ~8,1/10; el resto es «primer armado». Historia principal real: ~4-6 h, 100 %: ~9-13 h.
2. **Problema 1 — el terreno es casi el mismo en todo el mundo.** Hay pinchos, agua, tinta, corrientes y argollas, pero **ningún peligro exige una habilidad concreta** y las zonas no cambian cómo se juega. Por eso la ruta mínima al final son 69 salas y 3 habilidades no gatean nada.
3. **Problema 2 — la música y la identidad por zona** son de «color», no de **reglas**: HK cambia qué pisás, qué te mata, cómo te movés y cómo suena. Sasurai todavía no.
4. **Problema 3 — falta de sistemas de profundidad** (mapa/atajos, amuletos en cantidad, mejoras, bestiario, misiones, herramientas).
5. **Problema 4 — la historia** acaba de rehacerse (v2) pero no está escrita en las zonas; ya hay el motor (nombres, decisiones con efectos, crónica, tres finales).
6. **Plan:** 8 fases (F0-F7). El corazón es **F1 (motor de terreno/peligros + habilidades nuevas)** y **F2 (rediseñar cada zona con reglas propias)**.
7. **Palanca más barata para alargar el juego:** hacer que **cada habilidad sea obligatoria** (peligros gateados). Con eso la ruta principal pasa de 69 a ~140-170 salas **sin agregar una sola sala**: ~6-8 h de historia.
8. Para **12-15 h de historia** hace falta sumar ~60-100 salas, ~8 jefes y las misiones/atajos de F4-F5.
9. Un sistema nuevo une todo: **el shakuhachi** (la flauta, nuestro «Needolin»): el protagonista no habla, toca.
10. Decisiones tuyas al final (horas objetivo, nuevas habilidades, qué de SS entra).

## 1. Qué tienen HK y SS que Sasurai todavía no (y qué haremos con cada cosa)

| Arista | HK / SS | Sasurai hoy | Adaptación propuesta | Fase | Tamaño |
|---|---|---|---|---|---|
| Peligros gateados por poder | Espinas/ácido/sierras que exigen Isma's Tear, Shade Cloak, Crystal Heart, etc. | Pinchos y agua sin requisito | **Tabla de peligros por zona (sección 2)** con 12 habilidades que resuelven cada uno | F1-F2 | L |
| Zonas con reglas propias | Cada bioma cambia la física, la visibilidad, los enemigos | Sólo cambia el color/fondo | Hielo, viento, calor, barro, aguas, sellos, oscuridad, sin piso | F1-F2 | L |
| Música por zona y jefe | Tema por zona, capas de combate, jefes con leitmotiv | 21 pistas, varias parecidas | Paleta instrumental por zona + capas + leitmotiv de cada jefe | F3 | M |
| Atajos y viaje rápido | Estaciones de Stag; Bellways en SS; atajos que se abren desde un lado | Algunos portones G | **Kagos** (palanquines): estaciones de viaje; atajos con palanca en todas las zonas | F4 | M |
| Mapa y marcadores | Cornifer vende mapa; Iselda pins; brújula | **HECHO (2026-12-07):** el mapa se revela caminando, se recorre/zoom/centra, 5 tipos de marcador, flechas en salidas sin visitar, % explorado. Falta: mapas de zona de Kōsuke con arte propio y brújula | Falta sólo la compra por zona y la brújula (omamori) | F4 | S |
| Amuletos | 40 charms con muescas | 8 omamori | 28-32 omamori con muescas y combos | F4 | M |
| Mejoras de arma | Nail 5 niveles + Nail Arts | 4 hierros = 1 mejora | 5 niveles de espada + 3 **artes** (círculo, carga, gran tajo) | F4 | M |
| Curar y recursos | Soul/Focus; en SS Silk/Bind | Ki: curar con Q | Mantener ki/curar + «hilo» como recurso de herramientas | F4 | S |
| Herramientas | SS: tools rojas/azules/amarillas (trampas, arrojadizas) | No hay | 6-8 **herramientas**: kunai, shuriken, bomba de humo, ofuda, trampa, farol, cuerda… consumibles | F4 | M |
| Estilos de combate | SS: crests (cambian movimientos) | Un solo estilo | 3 **escuelas** (iai, naginata, doble hoja) que cambian tajo y artes | F6 | L |
| Bestiario | Diario del cazador | No hay | **Libreta de Mame**: bestiario con lore y progreso (enemigo × veces vencido) | F4 | S |
| Misiones | SS: Tablón de deseos (wishes); HK: NPC con arcos | Pocas escenas de NPC | **Tablón del puesto** + arcos de NPC con decisiones (ver historia v2) | F5 | L |
| Mundo que reacciona | HK: NPC mueren o se van; SS: pueblos cambian | Fijo | **Mundo vivo** (ya hay motor): decisiones con efectos buenos y malos | F5 | L |
| Jefes en densidad | ~35 jefes en HK; SS aún más | 21 | +8 jefes (opcionales y variantes), **Panteón** | F6 | L |
| Coliseo/desafíos | Colosseum of Fools; Godhome | Arena (4 salas) | Arena con 3 pruebas + Panteón de jefes + modo «sin retorno» | F6 | M |
| Pérdida al morir | Sombra con tus geos; SS: cápsula de rosarios | Bolsa/ki que se pierden | Mantener y pulir: **tu sombra** guarda lo perdido | F4 | S |
| Accesibilidad | Asistencia limitada | Ninguna | Daño reducido, remapeo (ya hay), subtítulos, contraste, sin parpadeos | F7 | S |
| Nueva partida+ | Modos (Steel Soul) | No | NG+ y «Rōnin sin retorno» (una vida) | F7 | S |

## 2. Terreno y peligros: cada zona con **reglas propias** y **habilidades que se vuelven obligatorias**

### 2.1 Habilidades (9 actuales + 3 nuevas propuestas)
Actuales: tajo/pogo, impulso (iai), doble salto (grulla), trepar paredes (yamori), aliento de kappa (nadar), kaginawa (garfio), abanico del tengu (planear/corrientes), paso de sombra, farol.
**Nuevas (a decidir):**
- **Shakuhachi (尺八) — la flauta.** Se consigue en la Aldea tras el primer recuerdo. Es el «Needolin» de SS y el «Dream Nail» de HK: **tocar** despierta ecos (escenas de memoria y nombres), calma criaturas (sube la «calma» de la zona), abre **portones de sonido** y pone a punto a Mame. Une la jugabilidad con la historia (el protagonista no habla, toca).
- **Cuerpo de ceniza (灰).** Inmune a brasas y calor. Lo da la **Madre de los onibi** (hoy sin premio) o el **Oni de la fragua**. Resuelve: brasas de la Aldea, pisos de la Forja.
- **Embestida de hierro (鉄).** Carga larga que atraviesa huecos grandes y rompe muros frágiles/hielo/sellos; es el «Crystal Heart». La da el **Daimyō** (hoy sin premio).

### 2.2 Peligros y qué habilidad los resuelve
| Peligro | Cómo funciona | Se resuelve con | Zonas donde aparece |
|---|---|---|---|
| Estacas | Daño por contacto | Salto/pogo (básico) | Todas (tutorial en Camino) |
| **Espinas de tinta** | Negras, matan; se atraviesan sólo en la ráfaga del impulso | **Sombra** | Santuario, Abismo, Sumergida |
| **Espinas de bambú** | Crecen y se cortan | **Iai** (corta de una pasada) | Bosque |
| **Espinas de hielo** | Bloquean un pasillo; frágiles | **Embestida** (las rompe) | Paso nevado, Torii |
| **Brasas** | Suelo que quema por contacto | **Ceniza** | Aldea (ramas secretas), Forja |
| **Calor** | Daño por segundo si no estás protegido | **Ceniza** | Forja |
| **Sierras de bambú / péndulos** | Con ritmo | Timing + **iai/planeo** | Mil torii, Muralla |
| **Barro** | Frena y no deja saltar bien | **Doble salto/Iai** | Arrozales |
| **Agua profunda** | Te arrastra o ahoga | **Kappa** | Arrozales, Cuevas, Sumergida |
| **Corrientes de aire** | Suben y empujan | **Tengu** | Paso, Bosque, Torii |
| **Pozos verticales sin plataforma** | Pared a pared | **Yamori** | Cuevas, Muralla |
| **Argollas lejanas / vigas** | Sólo se cruzan colgado | **Kaginawa** | Muralla, Ciudad, Torii |
| **Sellos de papel (ofuda)** | Muros que se abren en orden | **Shakuhachi** (notas) | Santuario |
| **Pisos que aparecen** | Plataformas que sólo existen si tocás | **Shakuhachi** | Abismo |
| **Oscuridad** | No ves enemigos ni piso | **Farol** | Forja, Sumergida, Cuevas hondas |
| **Hielo resbaloso** | Sin fricción | Tajo-ancla / **Embestida** | Paso |
| **Viento fuerte** | Empuja en el aire | **Planeo/tengu** | Bosque, Paso |
| **Alarma (gong)** | Refuerzos si te ven | **Sombra/humo** (herramienta) | Ciudad |

**Regla de diseño:** cada peligro nuevo se introduce en una **sala segura de aprendizaje** (un solo peligro, sin enemigos), se **combina** en la zona y se **cobra** en un desafío opcional (como el Palacio Blanco). Nada obliga sin haber enseñado.

### 2.3 Identidad de cada zona (terreno + movimiento + sonido + enemigos + objetos)
| Zona | Regla de terreno | Peligro firma | Música (paleta) | Enemigos | Objetos clave |
|---|---|---|---|---|---|
| Camino del exilio | Prólogo, sin trucos | Estacas, bloque de 2 tiles | Shakuhachi solo + viento | Ashigaru, onibi | Cartel de salto, primera lápida |
| Aldea quemada | Hub con techos que caen y brasas | Brasas (ramas con ceniza) | Taiko lento + koto roto + brasas | Lanceros, arqueros, aldeanos de ceniza | Shakuhachi, linternas de O-Tsuya, nombres |
| Bosque de bambú | Viento y bambú que crece | Espinas de bambú (iai) | Flauta de bambú + maderas | Kodama, saru, tanuki | Iai, Mame, Tetsu 2 |
| Cuevas del pozo | Pozos verticales, derrumbes, oscuridad parcial | Pozos sin plataforma (yamori) | Drone grave + goteo + biwa | Murciélagos, tsuchigumo, onibi | Yamori, Madre de los onibi |
| Arrozales anegados | Compuertas que cambian el nivel del agua | Agua profunda + barro | Koto arpegiado + ranas | Kakashi, langostas, garzas | Kappa, compuertas |
| Ciudad del castillo | Patrullas y alarma; techos | Alarma, llaves | Shamisen + tambores de fiesta | Samuráis, ninjas | Llaves, atajos, banco de mon |
| Muralla y torre | Subida vertical, troneras, elevadores | Troneras + argollas | Tambores de guerra + cuernos | Arqueros, acorazados, halcones | Kaginawa, Daimyō |
| Paso nevado | Hielo, avalanchas, ventisca | Hielo + espinas de hielo | Coro + silencio + viento | Lobos, karasu-tengu, monjes | Grulla, tengu |
| Santuario del maestro | Sellos y campanas que cambian la sala | Espinas de tinta + ofuda | Gagaku (sho, hichiriki) | Komainu, ofuda, discípulos sombra | Tetsu 3, maestro, pozo |
| Mil torii (opc.) | Precisión pura, sin linternas | Sierras + hielo + tinta | Percusión mínima, tensión | Casi ninguno | Kitsune, nombres |
| Forja de Kanemori (opc.) | Calor, prensas, vagonetas | Calor + brasas | Yunque + taiko industrial | Salamandras, gólems | Ceniza, 5.º nivel de espada |
| Aldea sumergida (opc.) | Corrientes y presión; oscura | Agua + tinta | Drones submarinos + vidrio | Anguilas, kappa anciano | Sombra |
| Del otro lado (opc.) | Sin piso: las plataformas aparecen | Pisos que aparecen + tinta | Silencio + fragmentos | Ecos, la Nada | Final de los nombres |
| Arena de los kenshi (opc.) | Oleadas | — | Taiko de dojo | Todos mezclados | Coliseo/Panteón |

## 3. Cómo se vuelve cada habilidad **obligatoria** (alarga la ruta principal sin agregar salas)
Hoy la simulación muestra que sólo *yamori* hace falta para llegar al final. Se corrige con **gates deliberados**:
1. Entrada a cada zona: **una habilidad concreta** (ej.: Cuevas ← iai; Arrozales ← kappa; Muralla ← embestida; Paso ← kaginawa **y** grulla; Santuario ← tengu **y** sombra para el último tramo).
2. **Una rama de cada zona** exige la habilidad «de la zona siguiente» (te manda de vuelta, como HK con la mantis/doble salto).
3. Las rutas alternativas se **cierran** (los modelos de `tools/progresion.py` verifican que ninguna habilidad quede sin gatear ni haya atajos que la salteen).
Efecto estimado: ruta mínima **de ~69 a ~140-170 salas** y ~6-8 h de historia principal sin salas nuevas.

## 4. Música y audio
- **Una paleta instrumental por zona** (tabla 2.3) y **capas**: base de exploración + percusión que entra en combate + capa extra en peleas largas.
- **Tema + variación** por sala especial (santuarios, miradores).
- **Leitmotiv por jefe** (21) con fase 2 que reharmoniza el mismo tema.
- **Ambiente por terreno:** viento, hielo que cruje, goteo, crepitar de brasas, agua profunda (filtrado). Ya existe un motor de camas (`07b-ambiente-musica.js`).
- **Silencio como herramienta** (Torii, Abismo).
- Tareas: reescribir prompts de ACE-Step por zona, generar 3 tomas, elegir con `musica.py --elegir`, mezclar con ducking (ya hay).

## 5. Sistemas (detalle breve)
- **Shakuhachi:** 4 notas, un mini-patrón de 3-4 notas por puerta/eco (sin ritmo estricto). Efectos: ecos (nombres/lore), sellos, calma, Mame.
- **Kagos (viaje rápido):** 6-8 estaciones; se activan tras llegar y pagar la primera vez; precio bajo.
- **Mapa:** Kōsuke vende cada zona; pins (hasta 5 tipos); brújula como omamori.
- **Omamori (28-32):** distribuidos por zonas, ligados a jefes y misiones; muescas 3 → 11; 8 combos temáticos.
- **Espada:** 5 niveles; 3 artes (círculo, carga, gran tajo) desbloqueadas por maestros (Maestro de armas, Tetsu, Kanemori).
- **Herramientas (6-8):** kunai, shuriken, bomba de humo, trampa, ofuda de luz, cuerda, tintero, abanico. Usan «hilo» que se recarga al golpear. Se mejoran en la Forja.
- **Bestiario:** Libreta de Mame (lore, drops, ubicación). Completar da un amuleto.
- **Tablón del puesto de guardia:** misiones (matar, escoltar, traer, decidir). Premian dinero, amuletos y cambios del mundo.
- **Sombra al morir:** conservar y mostrar; ya hay pérdida de bolsa/ki.
- **Mundo vivo:** motor ya hecho (`src/js/67-mundo.js`): decisiones con efectos de BIEN y de MAL (huella, calma/amenaza por zona, precios, NPC que viven/mueren/se van, lecturas cambiantes, escenas al entrar, perdón de jefes), crónica en la pausa, tres finales.

## 6. Historia y mundo vivo (ya diseñado: `historia-v2.md`)
- Giro aceptado: el protagonista abrió el sello por Hana; la espada guarda su nombre; la Madre de los onibi es su madre.
- Tres finales: **Desenvainar** (triste), **Dejarla** (corto), **Los nombres** (oculto; habla una vez: *«Hana»*).
- Contenido a escribir: 8 recuerdos, 21 jefes (entrada/adiós), ~25 escenas de NPC, 50 lecturas, ~48 nombres, ≥3 decisiones por zona.
- **Contratos entre zonas** (Tetsu ×3, Kuroda, Madre, Gonbei/Heisuke, kappa-dique, Mame, Kanemori, kitsune) para que las decisiones se encadenen sin contradicciones.

## 7. Contenido y duración (modelo)
Supuestos: ~1,5 min por sala en ruta; 2-2,5 min en salas densas; jefes ~6 min la primera vez; +20 % por muertes y vuelta atrás.

| Objetivo de historia | Qué hace falta | Salas totales aprox. | Jefes |
|---|---|---|---|
| ~6-8 h | **Sólo F1-F2** (gates obligatorios + zonas con reglas): ruta de ~150 salas | 231 | 21 |
| ~10-12 h | + historia viva + misiones + atajos + herramientas + densidad de enemigos 2,5/sala | ~270 | 26 |
| ~15-20 h | + 3-4 zonas nuevas (60-100 salas) + 8 jefes + Panteón + 3 escuelas | ~340-380 | 29-30 |
| 25+ h (nivel HK) | Rediseño de escala: salas **más grandes y densas** (no sólo más salas), mucho más backtracking y dificultad | **~300-350 (≈ las ~295-307 de HK en el mapa)**, de 2-3 pantallas en promedio | 35+ |

> Corrección (2026-12-07): el «500+» original era una extrapolación mía mal fundada. HK tiene ~295-307 salas en el mapa (422 archivos de sala en el juego). Lo que alarga el juego no es el número de salas sino el **tiempo por sala** (tamaño, densidad, combate, muertes) y el **backtracking** obligatorio.

## 8. Fases (con entregables y criterio de «hecho»)

**F0 — Cimientos y verificación (EN CURSO/HECHA)**
- Hecho: `tools/progresion.py`, verificación por zona, `muralla-16`, base del mundo vivo, historia v2.
- Falta: pasada humana de punta a punta (la hacés vos o grabamos una ruta con bots).

**F1 — Motor de terreno, peligros y habilidades nuevas** (S/M × 8)
- Nuevos tiles/entidades: espinas de tinta/bambú/hielo, brasas, calor, barro, hielo resbaloso, viento, corrientes mejoradas, sierras y péndulos, prensas, plataformas móviles/frágiles, pisos que aparecen, sellos/ofuda, compuertas de nivel de agua, alarmas.
- Habilidades nuevas: shakuhachi, ceniza, embestida. HUD y desbloqueo.
- Cada peligro con **sala de enseñanza** de ejemplo.
- *Hecho cuando:* un mapa de prueba contiene todos los peligros, `progresion.py` los entiende y un bot pasa cada uno con (y sólo con) su habilidad.

**F2 — Zonas con reglas propias** (L × 12; piloto: **Paso nevado** y **Bosque**)
- Rehacer por zona: salas de enseñanza → combinación → desafío; reubicar enemigos/objetos; gates obligatorios (sección 3).
- *Hecho cuando:* la ruta mínima real son ~140-170 salas, ninguna habilidad es opcional, 0 trampas sin retorno y cada zona tiene su regla, su música y su peligro firma.

**F3 — Música y audio por zona** (M)
- Reescribir pistas por paleta, capas de combate, leitmotiv de 21 jefes, ambientes por terreno.
- *Hecho cuando:* cada zona se reconoce con los ojos cerrados y la música no se pisa con los avisos.

**F4 — Sistemas** (M × 8)
- Kagos, mapa/pins, omamori 30, espada 5 niveles + artes, herramientas, bestiario, tablón, sombra al morir.
- *Hecho cuando:* se puede jugar sin tocar el menú más de lo necesario y todos los sistemas tienen su economía balanceada (mon, ki, hilo).

**F5 — Historia y mundo vivo** (L; fan-out de agentes por zona, base ya hecha)
- Escritura por zona con decisiones reales (bien/mal), nombres, recuerdos, lecturas reescritas, perdones de jefe, finales.
- *Hecho cuando:* cada zona tiene ≥3 decisiones con consecuencias visibles, los tres finales se pueden alcanzar y la crónica refleja todo.

**F6 — Contenido extra** (L)
- 3-4 zonas nuevas (o ampliar las actuales), 8 jefes (incluye variantes y Panteón), 3 escuelas de espada, Coliseo, retos opcionales con gates exigentes.
- *Hecho cuando:* se llega al objetivo de horas (parámetro X).

**F7 — Pulido, balance, QA, accesibilidad** (L, continuo)
- Rondas de evaluación por zona (6 roles) hasta ≥ 8,5; balance de jefes con bots + humanos; rendimiento en PC y APK; accesibilidad; NG+ y «sin retorno»; pruebas de punta a punta; preparación para publicar (sólo si lo decidís).

## 9. Cómo lo hacemos (método)
- Cada fase se ejecuta con el ciclo que ya usamos: **implementar → build → verificar con `progresion.py` y bots → ronda de 6 evaluadores → corregir.**
- Trabajo paralelo con agentes **por zona en worktrees aislados** (archivos propios, sin tocar compartidos), y yo integro y valido.
- Cada fase termina con un informe en `docs/pruebas/` y una nota en la memoria del proyecto.
- Nada se da por hecho sin medición; las estimaciones de duración se actualizan con cada fase.

## 10. Riesgos
- **Alcance:** F2 y F6 son las más grandes; sin límite se vuelve infinito. Mitigación: fijar X y recortar opcionales.
- **Calidad del arte/música generados:** hay que seguir eligiendo tomas a mano.
- **Balance:** 21+ jefes con vida y pausas distintas; sin humanos el balance se aproxima.
- **Complejidad de gates:** un error deja el final inalcanzable (por eso `progresion.py` corre en cada cambio de mapa).
- **Rendimiento en celular:** más efectos de terreno cuestan fps (medir en F1).

## 11. Decisiones que necesito de vos
1. **Horas objetivo de historia (X)** y precio objetivo: 6-8, 10-12, 15-20 o 25+.
2. ¿Aprobás las **3 habilidades nuevas** (shakuhachi, ceniza, embestida)?
3. De SS: ¿**herramientas** y **escuelas de espada** entran o se dejan para F6/post?
4. ¿Hacemos **primero un piloto** (Paso nevado completo con terreno, peligro, música, historia) para validar el método antes de las otras 12 zonas?
5. ¿El juego se publica sólo en PC/celular propio o se piensa en tiendas? (Hoy acordamos «nada de Steam por ahora»).
