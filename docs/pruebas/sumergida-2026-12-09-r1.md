# Ronda 1 del equipo de pruebas — Aldea sumergida (2026-12-09)

Seis evaluadores independientes; un productor juntó, deduplicó y priorizó. Primera ronda formal de la Aldea sumergida (salas `sumergida-00..13`, 14 salas; jefe único Umibōzu en `sumergida-12`; ramal opcional sin salida desde cuevas-14, otorga habilidad `sombra`). Compara contra `docs/pruebas/zonas/v-sumergida.md` (2026-12-07) y el fix reciente (pisos fantasma P en sumergida-03/07 que exigen shakuhachi).

## Puntajes

| Rol | R1 |
|---|---|
| Jugador (primera partida) | 5,5 |
| Diseñador de combate | 5 |
| Director de arte | 7,5 |
| Diseñador de niveles | 6 |
| Diseñador de sonido y música | 6,5 |
| Crítico duro | 5 |
| **Promedio** | **5,92** |

## Diagnóstico

Promedio 5,92. Mejor que Mil torii y Forja, apenas por debajo de Santuario. A favor: **música propia `sumergida` ya está en vivo** (`audio().tema='sumergida'`, `pista='sumergida'`); arte casi final con el Farol de alma; los P fantasma sí están plantados en sumergida-03 (4 tiles) y sumergida-07 (3 tiles); el Umibōzu da `sombra` que desbloquea el final oculto. En contra: la sala secreta sigue vacía (heredado de v-sumergida, ALTA), el Umibōzu es la única pelea de la zona, y los P fantasma de sumergida-03/07 siguen sin ofuda (igual que Mil torii: shakuhachi como botón sin patrón).

Lo verificado en esta ronda:

- **Música propia `sumergida`**: `audio().tema = 'sumergida'`, `pista = 'sumergida'`. 1 cama.
- **Pisos fantasma P plantados**: sumergida-03 (4 P en fila 14 sobre pozo de agua, visible en ascii) y sumergida-07 (3 P en fila 13 colgando de plataforma). Ambas sin propiedad `ofuda` → shakuhachi sopla y P se activan; no exige melodía.
- **Umibōzu activa**: trigger a x≈680 en sumergida-12, `dev.jefe.id='umibozu'` hp=32 (confirma v-sumergida). Propiedad `habilidad: 'sombra'` en el .tmj → al ganar entrega sombra (verificado por código: HAB_INFO se chequea tras la pelea).
- **Agua W planteada**: sumergida-00 con 17 W (es la entrada por el agua de cuevas-14), sumergida-04 con 7, sumergida-10 con 6. Sin kappa devuelve a la orilla (v-sumergida ya lo midió). Esta ronda no reprodujo la vuelta sin kappa.
- **sumergida-11 con X agrietada (3 tiles)**: da a sumergida-13 (secreta). Verificado en tile count. La sala secreta sigue sin contenido (v-sumergida: 28 tiles abiertos sin objetos ni enemigos).
- **sumergida-12 arena**: 0 pinchos, 0 P, 0 W, piso plano. La arena del jefe sigue sin plataformas (heredado).

Lo nuevo o que sigue:

1) **Sala secreta sumergida-13 vacía (Niveles alta, Crítico alta, Jugador baja)**. Heredado de v-sumergida: la X agrietada se rompe con 2 tajos y da a un corredor de 3 tiles sin objetos ni enemigos. **La única sala secreta de la zona no paga nada**. Candidato: omamori «sombra del ahogado» (+1 ki al pisar agua), fragmento de máscara, o lectura final («la aldea se hundió porque el maestro…»).

2) **Pisos fantasma P sin patrón de flauta (Niveles alta, Crítico media)**. Igual que en Mil torii: sumergida-03 y sumergida-07 tienen P pero no tienen `ofuda`. Shakuhachi se vuelve botón. Oportunidad: `ofuda: 'u-kaku'` en sumergida-03 (plaza bajo el agua) para que un patrón corto abra una plataforma sobre el pozo; `ofuda: 'sho-u-chi'` en sumergida-07 (templo sumergido) para un patrón medio con eco.

3) **1 solo jefe en 14 salas (Combate alta, Crítico alta)**. Heredado de v-sumergida: Umibōzu es la única pelea. Densidad de enemigos 23 en 14 salas = 1,6/sala, 4 tipos (kappa-viejo, pez, ahogado, anguila). Falta un minijefe (candidato: **Anguila eléctrica** en sumergida-05 Pozo inundado, 18 hp, corriente eléctrica que daña al tocar agua).

4) **sumergida-12 arena plana de 90 tiles (Niveles media, Jugador media)**. Heredado: Umibōzu pelea en piso liso. Candidato: 2-3 plataformas de madera flotante (hoy el agua se parte al pisar W con kappa, pero no hay P en la sala), ondas que inundan sectores.

5) **Sin aviso de que la zona exige kappa (Niveles media, Crítico media)**. Heredado: la entrada son 5 tiles W en cuevas-14 que devuelven al jugador sin pista. No hay NPC ni lectura en sumergida-00 que diga «volvé con el agua». Candidato: cartel en cuevas-14 con lectura «sumergida-aviso» o huella de kappa en el barro.

6) **sumergida-06, 07, 11 casi vacías (Niveles media, Jugador baja)**. Heredado: 0-1 enemigos cada una. sumergida-07 (Templo sumergido) tiene 3 P pero sólo 1 pez; podría tener campanas (como los santuarios) + 3-4 peces + 1 anguila eléctrica.

7) **0 omamori, 0 hierro, 0 fragmentos en toda la zona (Niveles media, Crítico media)**. Heredado: la única recompensa es la habilidad sombra. Es rama OPCIONAL de 14 salas y 25 min; necesita coleccionables para justificar la ida.

8) **0 NPC (Niveles baja, Crítico baja)**. Heredado. Un personaje «niña ahogada» o «viuda del jizō» da gancho emocional; la lectura 1 («la aldea ya había ardido y se había hundido») ya lo pide.

9) **Sin farol la zona es ilegible (Jugador media, Arte baja)**. Heredado: el ronin apenas se ve con halo propio. Kappa llega antes que farol → entrar sin farol es común. Candidato: aumentar radio del halo propio en 30 % cuando `theme = 'sumergida'`.

10) **Regreso vertical no probado a mano (Herramienta baja)**. Heredado: v-sumergida sólo lo verificó en simulación estática. Esta ronda tampoco.

Nota de método: muestreó sumergida-00, 03, 07, 12. Forzó Umibōzu con `dev.p.x=400 + right 400`. No peleó al jefe (v-sumergida ya lo validó: 109-155 s, 30 golpes). No midió farol encendido/apagado ni sin kappa esta ronda.

## Plan priorizado

### 1. Llenar sumergida-13 (sala secreta)
*niveles/recompensa · costo chico · lo vieron: Niveles (alta), Crítico (alta), Jugador (baja)*

**Cambio:** en `sumergida-13.tmj` sumar:
- 1 omamori único «sombra del ahogado» (+1 ki al pisar agua) — nuevo en `50-objetos.js`.
- 1 fragmento de máscara (de un set de 4-6 a definir).
- 1 lectura «sumergida-3» con la historia final: «la aldea ardió, se hundió, el maestro la selló».
- NPC fantasma (niña ahogada) con 2 líneas cortas.

**Por qué:** la única sala secreta de la zona es un corredor de 3 tiles sin paga. Ridículo frente al esfuerzo de llegar.

**Verificar:** `cur.items.length ≥ 2` en sumergida-13; nueva lectura en el registro; omamori aparece en la tienda del hub.

### 2. Minijefe en sumergida-05 (Anguila eléctrica)
*combate/jefes · costo medio · lo vieron: Combate (alta), Crítico (alta)*

**Cambio:** en `49-jefes-zonas.js` sumar `jefeG('anguila-electrica', { minijefe: true, hp: 18, mueve: 'vuela', ... })` con patrones: embestida eléctrica, chispa en agua (daña si estás en W), descarga circular. Plantar escena en `sumergida-05.tmj`. Recompensa: hierro-de-estrella 1/4 (que quede inútil hasta forja) o fragmento.

**Por qué:** la zona tiene 1 jefe en 14 salas. Un minijefe acuático con mecánica propia (electricidad+agua) eleva el combate.

**Verificar:** escena en sumergida-05; hp 18, 3 ataques; portón al ganar.

### 3. Patrones de flauta en sumergida-03 y 07
*niveles/habilidad · costo chico · lo vieron: Niveles (alta), Crítico (media)*

**Cambio:** en los .tmj:
- sumergida-03: `ofuda: 'u-kaku'` (2 notas, patrón corto; plaza bajo el agua).
- sumergida-07: `ofuda: 'sho-u-chi'` (3 notas, templo sumergido).
Sumar tiles `O` cerrados por el patrón; los P ya existentes se activan al soplar la nota correcta.

**Por qué:** mismo problema que torii: shakuhachi sin patrón. La mecánica queda trivializada. El templo sumergido (nombre sugiere ritual) pide ritual.

**Verificar:** sin patrón, bot no cruza; con el correcto, P se iluminan 1,5 s por nota.

### 4. Plataformas en la arena del Umibōzu
*niveles/jefes · costo chico · lo vieron: Niveles (media), Jugador (media)*

**Cambio:** en `sumergida-12.tmj` sumar:
- 2 plataformas P (4 tiles cada una) activadas por shakuhachi.
- 2 charcos W de 3 tiles en los extremos (el jefe los convierte en «tragadero»).
- 1 cordel kaginawa `B` en el techo para dar vuelta la arena.

**Por qué:** Umibōzu invoca ahogados y hace ondas; en arena plana el combate es «correr a la derecha, tajar, repetir». Verticalidad obliga a leer el patrón.

**Verificar:** 2 P + 2 W en sumergida-12.tmj; bot con shakuhachi esquiva ondas por arriba.

### 5. Aviso de que la zona exige kappa
*niveles · costo chico · lo vieron: Niveles (media), Crítico (media)*

**Cambio:** en `cuevas-14.tmj` sumar lectura «cartel-sumergida»: «El agua honda sólo se cruza con el respiro del kappa. Vení cuando lo tengas.» Y en sumergida-00 sumar NPC «pescador ahogado» con una línea.

**Por qué:** el jugador que ve 5 W en cuevas-14 sin kappa no sabe si es trampa o puerta.

**Verificar:** lectura nueva en cuevas-14; NPC aparece en sumergida-00.

### 6. Rellenar sumergida-06, 07, 11
*niveles · costo chico · lo vieron: Niveles (media), Jugador (baja)*

**Cambio:** en los .tmj:
- sumergida-06 (Mercado ahogado): 3 peces + 1 anguila + 2 vasijas rotas con monedas.
- sumergida-07 (Templo sumergido): sumar 3 peces + 1 ahogado + campana central (lectura «templo-eco»). Ya tiene P, falta vida.
- sumergida-11 (Canal oscuro II): 2 anguilas + 3 vasijas; junto a la X agrietada.

**Por qué:** 3 salas de 14 con ≤ 1 enemigo bajan la densidad a 1,6; el QA se nota.

**Verificar:** `cur.enemies.filter(e => e.alive).length ≥ 3` en las 3 salas.

### 7. Coleccionables en la zona
*niveles · costo chico · lo vieron: Niveles (media), Crítico (media)*

**Cambio:** sumar en los .tmj:
- 2 omamori nuevos repartidos (ya cubre #1 con sumergida-13).
- 1 hierro-de-estrella como premio del minijefe anguila (#2 arriba).
- 2 fragmentos de máscara (1 en sumergida-09 Fondo, 1 en sumergida-13 secreta).

**Por qué:** 0 coleccionables en una zona que exige kappa + sombra para completar. El jugador vuelve a la Aldea sin nada en el bolsillo.

**Verificar:** cuenta de save: `save.omamori ≥ 1`, `save.hierros ≥ 1`, `save.fragmentos ≥ 2` tras recorrer todo.

### 8. NPC fantasma y lecturas
*niveles · costo chico · lo vieron: Niveles (baja), Crítico (baja)*

**Cambio:** sumar en los .tmj:
- sumergida-04 NPC «viuda del jizō» con 3 líneas (habla del incendio).
- sumergida-08 lectura nueva «corriente».
- sumergida-09 lectura nueva «fondo».

**Por qué:** 3 lecturas en 14 salas con una buena idea pide 6-7 y al menos 1 NPC.

**Verificar:** 3 lecturas nuevas; NPC aparece y habla; aparecen en registro.

### 9. Halo del farol más grande o pista de necesitarlo
*arte/jugador · costo chico · lo vieron: Jugador (media), Arte (baja)*

**Cambio:** en el código de ambiente (21d-biomas.js o `theme: sumergida`), aumentar radio del halo propio del ronin un 30 %. O sumar lectura en sumergida-00 pidiendo el farol.

**Por qué:** heredado de v-sumergida: el kappa llega antes que el farol; entrar sin farol es lo normal y la zona es ilegible.

**Verificar:** captura `sumergida-04-sin-farol.png` con bordes visibles.

## Errores

1. Sala secreta sumergida-13 vacía (28 tiles abiertos, 0 objetos) (Niveles, Crítico, Jugador; heredado).
2. Pisos fantasma P sin patrón de flauta en sumergida-03 y 07 (Niveles, Crítico; nuevo tras fix).
3. 1 solo jefe en 14 salas; densidad de combate baja (1,6/sala) (Combate, Crítico; heredado).
4. sumergida-12 arena plana de 90 tiles; Umibōzu pelea sin verticalidad (Niveles, Jugador; heredado).
5. Sin aviso de que la entrada exige kappa (Niveles, Crítico; heredado).
6. sumergida-06, 07, 11 casi vacías (Niveles, Jugador; heredado).
7. 0 omamori, 0 hierro, 0 fragmentos en 14 salas (Niveles, Crítico; heredado).
8. 0 NPC (Niveles, Crítico; heredado).
9. Zona ilegible sin farol (Jugador, Arte; heredado).
10. Regreso vertical no probado en vivo (Herramienta; heredado).

## Dudas

- ¿La sombra debería darla el Umibōzu o un subjefe? Hoy es la única habilidad de la zona; si se agrega un minijefe «anguila eléctrica», la recompensa del anguila (hierro) y la del Umibōzu (sombra) quedan bien.
- ¿Los P en sumergida-03 y 07 son zonas de puzzle con flauta o sólo plataformas bonitas? Hoy son botón.
- ¿La zona debe tener una salida nueva (ej. a arena-00) o queda como callejón? Hoy sólo da sombra y vuelve. Si se queda callejón, los coleccionables tienen que compensar.
- ¿El farol se podría «conseguir» en sumergida-00 a modo de prueba, o requiere que el jugador haga aldea-quemada antes? Hoy no está claro.
