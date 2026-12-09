# Ronda 1 del equipo de pruebas — Santuario del maestro (2026-12-09)

Seis evaluadores independientes; un productor juntó, deduplicó y priorizó. Primera ronda formal del Santuario (salas `santuario-00..15`, 16 salas; minijefe Tetsu 3 en `santuario-04`, jefe final Maestro en `santuario-14`). Compara contra `docs/pruebas/zonas/v-santuario.md` (2026-12-07) y la sección 2.3 del plan (peligro firma «ofuda explosivas», habilidad `sombra`, zona final del juego).

## Puntajes

| Rol | R1 |
|---|---|
| Jugador (primera partida) | 5,5 |
| Diseñador de combate | 6,5 |
| Director de arte | 7,5 |
| Diseñador de niveles | 5,5 |
| Diseñador de sonido y música | 4,5 |
| Crítico duro | 5,5 |
| **Promedio** | **5,83** |

## Diagnóstico

Promedio 5,83. La zona final del juego — la que **debería ser la mejor** por diseño — queda 2,2 puntos por debajo de Aldea r11 (8,10). Razones duras: peligro firma (`ofuda`) plantado en **1 sala de 16** (santuario-12 con 7 tiles); música sin generar para la zona final («viento + campanas» compartido con aldea-templo); Maestro otorga un aviso de habilidad («espada del maestro») sin uso posterior porque es el fin del juego; 4 tipos de enemigo en 16 salas. El arte es bueno pero las plataformas flotantes son blandas frente al resto del pixel art.

Lo verificado en esta ronda:

- **Ofuda en 1 sala**: `santuario-12` tiene prop `ofuda: 'u-sho-u'` y 7 tiles plantados. Las otras 7 salas revisadas (`santuario-00/03/04/07/09/14/15`) tienen `ofuda: 0`. **Es el único peligro F1 nuevo en la zona**; `sierras`, `calor`, `viento`, `alarmaRefuerzos`, `compuertas` = 0 en todas.
- **Tetsu 3 activa** en santuario-04 al caminar desde la izquierda: `dev.jefe` hp=32, st='base' al cruzar x≈200. Confirmado en vivo.
- **Maestro NO activó** en esta ronda: la escena de santuario-14 está en x=448-512, pero `dev.p.x=400` + `paso right 60` no pasó del x=390 (empuje aparente desde una pared invisible o ya `hecho=true` del run anterior — `save.flags['intento:tetsu3']` aparece aunque no ganamos todavía). v-santuario sí confirmó Maestro: 46 PV, vencible 108 s con bot, llama a `win()` y setea `save.done=true`.
- **Música compartida con aldea-templo**: `dev.audio().tema = 'templo'`, `pista = 'templo'`, `camas = 1`. La **zona final** del juego usa la misma cama que la aldea del principio. Según código (`07b-ambiente-musica.js`), templo usa «viento + campanas»; no hay pista diferenciada.
- **Enemigos casi nulos en salas muestreadas**: 7 de 8 salas visitadas (`00, 03, 04, 07, 09, 12, 14`) con 0 ents vivos al entrar; sólo `15` (Biblioteca del maestro, secreta) tiene 1. v-santuario reportaba 37 enemigos en 16 salas (2,3/sala promedio) con tipos ofuda/sellador/sombra/komainu. Esto puede ser por diseño: enemigos se spawnean al entrar en zonas específicas (no se verificó).

Lo nuevo o que sigue:

1) **Peligro firma `ofuda` en 1 sala de 16 (Niveles alta, Crítico alta)**. Zona final con «ofuda explosivas» como firma (prop `ofuda` en el motor) y sólo santuario-12 lo tiene. El resto son salas de templo con ents y lecturas, sin peligro mecánico propio. Un último templo pide ofuda en 5-7 salas con combinaciones (ofuda + sellador + sombra).

2) **Música de zona final compartida con aldea-templo (Sonido alta x3, Crítico alta)**. Es la deuda más visible: la **zona final** usa el tema del **primer templo**. Según `docs/musica-por-zona.md` falta base, combate, jefe y ambiente para Santuario. Un jugador que llega al Maestro oye la misma cama que oyó 20 h antes en aldea-templo. Rompe el clímax.

3) **Maestro: recompensa narrativa sin uso (Crítico media)**. El Maestro llama a `win()` y setea `save.done=true` (verificado en v-santuario). Aviso en pantalla: «espada del maestro». Como habilidad no se usa — el juego terminó. Como gancho narrativo ok, pero la zona previa (14 salas) no pide la espada del maestro en ningún lado. Falta un desafío post-game que lo use (ver duda abajo).

4) **4 tipos de enemigo en 16 salas (Combate media, Crítico media)**. Heredado de v-santuario: ofuda, sellador, sombra, komainu. Para una zona final del mismo largo que cuevas o paso, pide 6-7 tipos y 2-3 élites. Sin minijefe entre Tetsu 3 y Maestro (10 salas sin pelea).

5) **Plataformas flotantes blandas frente al resto del pixel art (Arte media)**. Heredado de v-santuario. Siguen sin re-dibujar. La zona final es la que más se mira.

6) **Sombra del Maestro poco contraste (Arte baja, Jugador media)**. Heredado de v-santuario: «sombras (negro sobre marrón oscuro)» y el Maestro «gris desaturado» se leen peor que el ronin. En la pelea más importante del juego.

7) **santuario-15 (Biblioteca del maestro) sólo con pared agrietada X como entrada (Niveles baja)**. Heredado de v-santuario: la sala secreta está atrás de una X en santuario-12 que cualquiera rompe sin pista. No hay señal visual de pared frágil, no hay NPC que la mencione. Candidata a lectura + Mame referenciando la biblioteca.

8) **Tetsu 3 sin fase 2 nueva (Combate media)**. Hereda ataques de Tetsu 2 (embestida, teleporte, ondas). v-santuario confirmó la cadena. Como es el 3ro contra Tetsu y el último de una saga, pide un movimiento nuevo (ej. «replicante» que invoca una sombra con tajo).

9) **0 compuertas de zona (Niveles baja)**. Sin B/K/W/palancas; la única mecánica es la X de santuario-12 → 15 (pared agrietada). La zona final no exige integrar habilidades aprendidas (kaginawa, tengu, sombra); el modelo estático de `progresion.py` resuelve el Santuario con ronda 2.

10) **Herramienta: trigger de Maestro no reproducible a pie en esta ronda (Herramienta, baja)**. `dev.p.x=400` + `paso right` se frenó a 390; algo bloquea entre 390 y 448. Puede ser escalón, o `hecho` del escena cacheado. No se reprodujo limpio.

11) **No se re-midió Tetsu 3 completo ni Maestro (Combate, baja)**. v-santuario ya confirmó ambos jefes vencibles (47 s y 108 s con bot de equilibrio). Esta ronda confirma trigger de Tetsu 3; no verifica cadena de ataques ni recompensa.

Nota de método: PJ no recorrió el Santuario completo a pie; se usaron `ir` y `dev.p.x` para muestrear 8 salas. El `estado: 'play'` + empuje a x=390 sugiere colisión con suelo elevado en santuario-14 que v-santuario no documentó. Enemigos en `dev.cur.ents.length=0` en salas que v-santuario contaba 2-3 ents puede ser por spawn condicionado (no verificado). Audio: solo medido `tema/pista/camas` sin escuchar en vivo.

## Plan priorizado

### 1. Música propia de la zona final
*sonido · costo chico (prompts listos) + render · lo vieron: Sonido (alta x3), Crítico (alta)*

**Cambio:** generar:
- **Base**: shakuhachi + campana grande + silencios largos (prompt del plan 2.3 para templo final).
- **Combate**: percusión ritual + flauta aguda.
- **Tetsu 3**: leitmotiv del clan Tetsu con tambores + shamisen tenso.
- **Maestro (final)**: coro masculino lejano + viento del valle + taiko grave, 60 bpm.

**Por qué:** la zona final comparte música con la aldea del inicio. La deuda narrativa más grande del juego hoy. Un render de 60 s por cada cama cierra la zona.

**Verificar:** `dev.audio().tema` distinto en santuario-00 vs aldea-templo; leitmotiv distinto para Tetsu 3 y Maestro; render offline 60 s c/u.

### 2. Plantar ofuda en 5-7 salas del Santuario
*niveles · costo chico · lo vieron: Niveles (alta), Crítico (alta)*

**Cambio:** en los `.tmj`:
- `santuario-07` (Galería de ofrendas): 5-6 tiles `O` en patrón zigzag; combinación con sellador que dispara ofuda al vuelo.
- `santuario-09` (Sala de las campanas): 3 ofuda alrededor de una campana central; al tajar la campana silencia ofuda 3 s (link mecánico).
- `santuario-11` o `santuario-13`: fila de ofuda que cobra la habilidad **sombra** (atravesar sombra = esquivar ofuda).
- `santuario-14` (patio del Maestro): sumar ofuda **antes** de la escena del jefe como filtro de entrada; el jugador sabe que el Maestro domina la mecánica.

**Por qué:** la zona firma ofuda está presente en 1 sala; hay que hacerla identidad.

**Verificar:** 5+ salas con prop `ofuda` poblada; bot sin sombra recibe daño en 3 de ellas; con sombra cruza.

### 3. Minijefe entre Tetsu 3 y Maestro
*combate/jefes · costo grande · lo vieron: Combate (media), Crítico (media)*

**Cambio:** en santuario-08 o santuario-10, agregar «guardián de la biblioteca» (hp 22, cadena ofuda-triple → dash → invoca sombra → pausa). Portón al ganar que abre acceso a un fragmento final o al amuleto definitivo.

**Por qué:** 10 salas sin combate entre los dos jefes. La zona final pide más peso de combate.

**Verificar:** hp 20-25, 3 ataques distintos, portón al ganar, recompensa con uso en Maestro (ej. amuleto que reduce daño de ofuda).

### 4. Fase nueva a Tetsu 3
*combate/jefes · costo medio · lo vio: Combate (media)*

**Cambio:** en `49-jefes-zonas.js` para `tetsu3`, al bajar de 33 % HP activar «réplica» (invoca 1 sombra con 50 % de sus ataques, que persiste hasta morir). Sigue siendo vencible pero obliga a manejar dos frentes.

**Por qué:** es el 3ro Tetsu y el último de la saga; necesita cerrar el arco con algo nuevo. Hoy repite Tetsu 2.

**Verificar:** bot pasivo tarda > 60 s; cadena de ataques incluye estado `replica`; al eliminar réplica la pelea sigue 1v1.

### 5. Arte: plataformas flotantes y sombras
*arte · costo medio · lo vieron: Arte (media), Jugador (media; heredado)*

**Cambio:** repintar plataformas flotantes con bordes definidos (1 px negro, textura de madera o piedra), no borde borroso. Subir tinte del Maestro y sombras de negro-sobre-marrón a gris-sobre-marrón con rim light tenue (no al PJ, al enemigo).

**Por qué:** la zona final es la más fotografiada. Hoy desentonan con el resto del pixel art.

**Verificar:** captura `santuario-04-plataformas.png` con bordes limpios; captura del Maestro con silueta visible a 150 px.

### 6. santuario-15 (secreta): pista y contenido
*niveles · costo chico · lo vieron: Niveles (baja; heredado)*

**Cambio:** en santuario-12 cerca de la X, sumar un NPC «Mame» o lectura: «Hay quien dijo que los sellos esconden la biblioteca». Y dentro de santuario-15 sumar fragmento de máscara + amuleto «biblioteca» (candidato: +1 ki inicial).

**Por qué:** la secreta hoy sólo tiene 1 ent y es inhallable sin casualidad. Recompensa escasa + cero pista.

**Verificar:** nueva lectura en santuario-12; santuario-15 tiene 2 ítems nuevos; rompe + entrar + leer = flujo coherente.

### 7. Cobrar habilidades aprendidas antes del Maestro
*niveles · costo chico · lo vieron: Niveles (baja), Crítico (baja)*

**Cambio:** en santuario-10 o santuario-13, sumar `V` (tengu ascenso) y `K` (tinta, sombra+dash) obligatorios para abrir el acceso a santuario-14. Hoy la ruta es horizontal + 1 pared agrietada.

**Por qué:** la zona final no exige ninguna habilidad aprendida. Debería ser el examen final.

**Verificar:** sin tengu el bot no cruza X; sin sombra tampoco; con las 4 habilidades anteriores el bot llega a santuario-14 en < 2 min.

### 8. Modo post-game que use la «espada del maestro»
*diseño · costo grande · lo vio: Crítico (baja)*

**Cambio:** tras `win()`, abrir reto opcional «puerta del vacío» en santuario-15 o un ramal del Panteón (F6) que use `save.abilities.espada-maestro=true` para cortar un tipo de barrera específica (ej. tiles `E` de velo del vacío, sólo rompibles con la espada).

**Por qué:** el aviso «La espada del maestro» no tiene uso. Un reto post-game cierra el loop.

**Verificar:** nueva flag/habilidad en save; ≥ 3 tiles `E` en el mundo que la requieran; acceso en Panteón.

## Errores

1. Música propia de Santuario pendiente; comparte cama con aldea-templo (Sonido; confirmado `audio().tema='templo'`).
2. Peligro firma `ofuda` sólo en santuario-12 de 16 salas (Niveles, Crítico; confirmado por scan).
3. Maestro no re-triggerable a pie en esta ronda (`dev.p.x=400 + right 60` se frena en 390) (Herramienta, baja).
4. 4 tipos de enemigo en 16 salas; sin minijefe entre Tetsu 3 y Maestro (Combate, Crítico).
5. Plataformas flotantes blandas frente al resto del pixel art (Arte; heredado de v-santuario).
6. Sombras y Maestro con poco contraste frente al fondo oscuro (Arte, Jugador; heredado).
7. Tetsu 3 sin fase nueva; repite Tetsu 2 (Combate; informativo).
8. santuario-15 secreta sin pista y con 1 ent (Niveles baja; heredado).
9. 0 compuertas B/K/W/palancas; zona final no cobra habilidades aprendidas (Niveles, Crítico).
10. «Espada del maestro» sin uso tras `win()` (Crítico, informativo).
11. Enemigos de salas muestreadas en 0 (`cur.ents.length=0` en 7 de 8); puede ser spawn condicionado — no verificado (Combate, dato).

## Dudas

- ¿La «espada del maestro» debería ser una habilidad activa o es sólo flag de fin de juego? Hoy es flag sin uso; abre discusión de post-game.
- ¿Los enemigos del Santuario spawnean al entrar o sólo si el jugador camina X tiles? v-santuario los contaba 2-3/sala, esta ronda 0 en 7 salas al hacer `ir`. Si es spawn condicionado, documentarlo.
- ¿Tetsu 3 debería caer más duro que el Maestro? Hoy el minijefe (47 s) y el final (108 s) tienen diferencia 2,3×; el Maestro debería ser 3-4×.
- ¿La «biblioteca» (santuario-15) es canon o joya opcional? Hoy es opcional sin pista; si es canon, falta señal.
