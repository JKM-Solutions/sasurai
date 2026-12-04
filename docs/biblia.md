# Sasurai — biblia del juego (BORRADOR v0.1, 2026-12-04)

> Borrador para que el usuario lo corrija. Nada de esto está decidido hasta que lo apruebe.
> Se apoya en lo que el juego ya tiene: la aldea quemada, el «Camino del exilio», la Montaña del
> maestro, la espada que termina el juego, los fragmentos de máscara, las linternas y los onibi.

## 1. La historia en una frase

Un rōnin exiliado vuelve a su aldea quemada a buscar la espada de su maestro, y descubre que el
fuego lo prendió el propio maestro para sellar algo, y que ese algo tiene que ver con él.

## 2. Arco principal y giros

1. **La vuelta.** El protagonista entra por el Camino del exilio: lo echaron de la aldea hace años y
   no recuerda bien por qué. Encuentra la aldea ardida y piensa que la quemaron los soldados del
   señor del castillo, porque hay ashigaru por todos lados. Objetivo: llegar a la Montaña del
   maestro y recuperar su espada.
2. **Primer giro: los soldados no la quemaron.** Los ashigaru no saquean: hacen guardia. Los onibi
   no son monstruos: son las almas de los aldeanos, atadas al lugar. El fuego fue un **sello**.
3. **Las máscaras son recuerdos.** Cada máscara completa (4 fragmentos, como ahora) devuelve un
   recuerdo del protagonista en una escena corta. Juntas cuentan por qué lo exiliaron: rompió el
   voto del maestro y abrió lo que había bajo la montaña.
4. **Segundo giro: el maestro no está muerto.** La espada no «descansa»: está **clavada** y sostiene
   el sello. El maestro se quedó adentro, del otro lado, y se está convirtiendo en lo que sellaba.
5. **Final (varios, como en HK):**
   - *Desenvainar*: se libera al maestro y lo sellado; jefe final contra el maestro corrompido.
     El protagonista vence y ocupa su lugar como nuevo sello (final triste, el «canónico»).
   - *Dejarla*: el protagonista se va y la aldea sigue ardiendo para siempre (final corto).
   - *Final oculto*: con todas las máscaras y las misiones de los personajes, el protagonista
     termina el ritual bien y libera las almas sin quedar atrapado.

## 3. Personajes que vuelven (cada uno con su propio arco)

Se los encuentra varias veces en lugares distintos y cada vez avanzan.

| Personaje | Quién es | Dónde aparece | Arco / misión |
|---|---|---|---|
| **O-Tsuya, la del farol** | anciana que cuida las linternas de piedra | junto a linternas | Pide encender todas las linternas. Al final se revela que es la esposa del maestro y que sabe del sello. |
| **Gonbei** | ashigaru desertor, miedoso, borracho | Bodegas de sake → Muralla → Torre | Busca a su hermano, que quedó de guardia adentro del castillo. Si lo ayudás, abre un atajo y cuenta la verdad sobre la guardia. |
| **Tetsu** | el otro discípulo, rival | 3 duelos (aldea, bambú, santuario) | Quiere la espada para él. Mini-jefe 3 veces; según lo que hagas, muere o te ayuda en el final. |
| **Kōsuke el buhonero** | vendedor ambulante con un baúl enorme | cerca de cada zona nueva | Vende el mapa de la zona y los omamori (amuletos). Comentarios graciosos, pista de secretos. |
| **Mame** | tanuki que se esconde | áreas ocultas | Escondidas: encontrarlo en cada zona. Recompensa: un omamori único y la entrada al área oculta grande. |
| **El señor del castillo** | daimyō que mandó la guardia | Torre del vigía / castillo | Jefe. Parece el villano, pero solo quería que nadie llegara a la montaña. |

## 4. Zonas (biomas que ya existen)

| Zona | Bioma | Qué pasa | Jefe |
|---|---|---|---|
| Aldea quemada | aldea | inicio, primer duelo con Tetsu, O-Tsuya | **El Capitán de lanceros** (ashigaru grande) |
| Bosque de bambú | bambu | salto de grulla, Mame aparece por primera vez | **Tetsu** (segundo duelo, verdadero) |
| Pozo y bodegas | cueva | Gonbei, memorias bajo tierra | **La madre de los onibi** (fuego que se divide) |
| Muralla y torre | castillo | la guardia, el hermano de Gonbei | **El señor del castillo** |
| Santuario del maestro | templo | la verdad y los finales | **El maestro** |
| *Aldea sumergida* (oculta) | cueva | área opcional bajo el molino | jefe opcional |

## 5. Secretos y diseño de niveles

Regla del usuario: **nada que no lleve a ningún lado**. Cada plataforma, rama o rincón lleva a algo:

- un fragmento de máscara o un recuerdo;
- un personaje o una escena;
- un atajo (portón, pared agrietada);
- un pergamino de historia (texto corto de los aldeanos);
- un mirador (una vista armada a propósito de la montaña, el castillo o el fuego).

Por zona: al menos 2 secretos, 1 atajo y 1 lugar de Mame. Las notas que el usuario deja en el
visor (`docs/notas-mapa.json`) se revisan con esta lista.

## 6. Presentación

- **Cinemáticas en el motor**: franjas negras, cámara guiada, diálogos con retrato y kanji, y textos
  en tinta sobre washi para los recuerdos.
- **Entrada de jefe**: la cámara se mueve al jefe, aparece su nombre en tinta (cartel grande, como
  el cartel de zona de ahora), suena su música y el combate arranca con un golpe de sonido. Cuando
  cambia de fase hay un destello y el fondo cambia. Al morir: cámara lenta, trazo de tinta y fundido.
- **Transiciones entre zonas**: el cartel de zona que ya hay, más un fundido con pincel.

## 7. Orden de trabajo propuesto

1. **Aprobar esta biblia** (corregir nombres, giros, finales).
2. **Sistemas**: diálogo con personajes y un pequeño motor de escenas (cámara, franjas, texto,
   esperar), que sirve para los personajes, los recuerdos y las entradas de jefe.
3. **Aldea completa**: rehacer las salas con la regla de la sección 5, poner a O-Tsuya y a Tetsu,
   y el primer jefe con su entrada. Es la porción vertical: lo que se mostraría primero en Steam.
4. **Siguientes zonas**, una a la vez, cada una con su arte de bioma rediseñado (como la Aldea).
