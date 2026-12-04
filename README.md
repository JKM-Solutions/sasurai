# Sasurai 浪人

Metroidvania plataformero de un ronin en el Japón feudal, jugable en el navegador. Un samurái sin señor busca la espada de su maestro, escondida en un santuario bajo la montaña.

Estilo visual inspirado en Hollow Knight / Silksong con identidad propia de tinta sumi-e: contornos a pincel, salpicaduras que manchan el escenario, enemigos que se disuelven en tinta, textura de papel washi, fondos en capas con parallax, iluminación dinámica, bloom, etalonaje por zona y escenarios vivos (pasto que se mueve y se corta, faroles que se balancean, estandartes, lluvia, goteras y luciérnagas).

## Cómo jugarlo

- En GitHub Pages: https://jkm-solutions.github.io/sasurai/
- O abriendo `index.html` en cualquier navegador moderno (es el juego ya compilado, no necesita nada más).

## Controles

| Acción | Teclado | Táctil |
|---|---|---|
| Moverse | Flechas o A/D | ◀ ▶ |
| Saltar (mantené para saltar más alto) | Z o espacio | Saltar |
| Tajo de katana | X o J | Tajo |
| Tajo hacia arriba | ↑ o W + tajo | ▲ + Tajo |
| Tajo hacia abajo en el aire (rebota sobre enemigos y estacas) | ↓ o S + tajo | ▼ + Tajo |
| Impulso iai | C, Shift o K | Impulso |
| Mapa | M o Tab | Botón Mapa |
| Pausa | Esc o P | Botón Pausa |

La aventura empieza en la Aldea quemada, una zona de 10 salas con un secreto detrás de una pared agrietada, un pozo sin vuelta, un atajo con palanca y lugares a los que solo se llega más adelante con el doble salto. Hay 3 ranuras de partida en la pantalla de inicio. Cada linterna de piedra guarda en la ranura elegida.

## Estructura del proyecto

```
index.html            el juego compilado (lo que se publica)
src/index.html        HTML y CSS, con el lugar donde se inserta el código
src/js/               el código, dividido por tema; se une en orden numérico
  00-config.js          constantes, física y paletas de cada zona
  01-world.js           formato de las salas
  02-core.js            utilidades, guardado por ranuras y carga de salas
  03-rooms.js           entrar a una sala, aparecer en linternas
  04-physics.js … 10-loop.js     física, partículas, entrada, sonido, jugador, enemigos y bucle
  20-camera.js … 28-map.js       cámara, fondos, terreno, personajes, luz, interfaz, render y mapa
  30-screens.js … 99-init.js     pantallas, tamaño de pantalla e inicio
maps/                 las salas, en formato Tiled
  sasurai.world         dónde está cada sala en el mundo
  tiles.tsj, tiles.png  el tileset (terreno y entidades)
  *.tmj                 una sala por archivo
tools/build.mjs       compila todo en index.html
```

## Compilar

Necesitás [Node.js](https://nodejs.org) 18 o más nuevo. No hay dependencias que instalar.

```
node tools/build.mjs
```

Genera `index.html` y avisa si alguna salida de una sala no lleva a ningún lado.

## Cómo editar y crear salas con Tiled

1. Instalá [Tiled](https://www.mapeditor.org) (gratis).
2. Abrí `maps/sasurai.world` desde *Archivo → Abrir archivo o proyecto*. Vas a ver todas las salas en su lugar del mundo.
3. Cada sala tiene dos capas de tiles:
   - **terreno**: terreno, estacas y barricadas.
   - **entidades**: inicio, linternas, habilidades, la espada y enemigos.
4. Cada sala tiene tres propiedades personalizadas: `nombre` (el de la sala, se ve en el mapa), `zona` (el título grande que aparece al entrar a una zona nueva) y `tema` (`aldea`, `bambu`, `castillo`, `cueva` o `templo`).
5. Para una sala nueva: *Archivo → Nuevo mapa* con tiles de 16 × 16 y el tamaño que quieras (una pantalla son unas 22 × 13 tiles; las salas pueden ser mucho más grandes). Usá el tileset `tiles.tsj`, creá las dos capas y las tres propiedades, guardala en `maps/` y arrastrala al mundo.
6. Las salidas se conectan solas: si el borde de una sala toca a otra en el mundo y hay espacio libre en los dos lados, se puede pasar. Las colisiones son continuas entre salas, así que también funcionan las conexiones verticales.
   Un salto normal sube 3 tiles; con el doble salto, unos 6.
7. Corré `node tools/build.mjs` y abrí `index.html`.

| Tile | Qué es |
|---|---|
| terreno | Suelo y paredes |
| estacas | Estacas de bambú (lastiman) |
| barricada | Barricada de bambú (se corta con el impulso) |
| inicio | Dónde empieza la partida (uno solo en todo el mundo) |
| linterna | Linterna de piedra: guarda la partida y restaura la vida |
| grulla / iai | Habilidades: doble salto e impulso |
| espada | La espada del maestro (termina el juego) |
| ashigaru / onibi | Enemigos |
| agrietada | Pared que se rompe con dos tajos. Lo que queda detrás aparece tapado hasta romperla |
| porton | Portón cerrado: lo abre una palanca que esté cerca (también desde la sala vecina) |
| palanca | Se acciona con un tajo y abre los portones cercanos |
| fragmento | Fragmento de máscara: cuatro dan una máscara de vida más |

## Roadmap

El plan completo (progresión, mapas, secretos, habilidades, zonas, enemigos, jefes, omamori, historia, audio y lanzamiento) está en el documento de roadmap del proyecto. Fase actual: **1 · Cimientos** (hito cumplido: la Aldea quemada tiene 10 salas).

## Escenas, diálogos y personajes

- **Motor** (`src/js/40-escenas.js`): una escena es una función generadora con pasos (`E.franjas`,
  `E.camara`, `E.decir`, `E.elegir`, `E.caminar`, `E.cartel` para presentar jefes, `E.recuerdo`,
  `E.velo`, `E.marca`, `E.npcIrse`…). Mientras corre, el PJ no recibe controles y el mundo se queda quieto.
- **Personajes** (`src/js/41-personajes.js`): registro `NPCS` con nombre, kanji, color, figura y
  `*hablar(E, n, vez)`. Se habla con ↑ al lado. Las marcas de la historia van en `save.flags`
  y las veces que se habló con cada uno en `save.charlas`.
- **Contenido** por zona en `src/js/6x-historia-*.js` (personajes, escenas `ESCENAS[id]`, recuerdos).
- **En Tiled**: capa de objetos `objetos`; un punto de clase `npc` (nombre = id del personaje) o un
  rectángulo de clase `escena` (nombre = id de la escena, corre una vez al entrar el PJ).
- **Probar**: `index.html?sala=<id>&tx=N&ty=N` arranca una partida nueva en esa sala; con `&dev`
  expone `window.dev` (jefe, enemigos, save, sala, PJ, puertas, monedas, `ir(sala, x, y)`…) para pruebas automáticas.
- **Puertas e interiores**: un punto de clase `puerta` en Tiled; dos puertas con el mismo nombre quedan
  unidas (con ↑ se entra y se sale). Las salas con la propiedad `interior` (casas, tiendas, escondites)
  no salen en el mapa ni en el visor del mundo; `tema=casa` y `estilo` (`farol`, `bodega`) les dan el
  fondo. Ahí viven los personajes, como en Hollow Knight.
- **Lecturas**: punto de clase `lectura` (nombre = id en `LECTURAS`): lápidas y carteles que se leen
  con ↑ y cuentan la historia de a pedacitos.
- **Jefes** (`src/js/42-jefes.js`): registro `JEFES` con arena (columnas que se cierran), `update`,
  `draw` y escena de victoria. Si el PJ muere, la arena se abre y la presentación vuelve a correr.
  El primero es el Capitán de lanceros (`src/js/61-jefe-capitan.js`), en el Puente del río.
- **Diseño de salas**: `tools/salas.py analizar [salas]` calcula a dónde se llega desde cada entrada
  (a pie, con grulla, con grulla+iai y «todas», que aproxima yamori, kaginawa, abanico y kappa) y avisa
  coleccionables inalcanzables y plataformas que no llevan a nada (medido entrada por entrada, y
  también para VOLVER: una escalera que es la única salida de una sala sí lleva a algo).
- **El mundo entero** sale de `art-lab/diseno/mundo.py` a partir de `docs/mundo-boceto.json`
  (`boceto.html` lo muestra): 14 zonas y ~230 salas en una cuadrícula de celdas de 30×17 tiles. La
  Aldea es la del boceto sala por sala, con su diseño a mano (Pozo, Bodegas, Molino, Tejados, Puente) y
  sus objetos; las demás zonas crecen hacia su región del boceto con arquetipos (pasillos, pozos,
  salones) y escaleras de repisas validadas con el modelo de salto (subir ≤3, hueco ≤4), y después se
  podan las repisas que sobran. Correrlo REESCRIBE `maps/` (menos los interiores). Portones por
  habilidad del lado conocido: barricada `B` (iai), portón `G` (jefe/minijefe), grieta `X` (secreto),
  tinta `K` (sombra), agua honda `W` (kappa: sin él, te arrastra), boca alta (yamori/grulla/kaginawa con
  argolla `A`/abanico con corriente `V`) y salas `oscuro` (farol). Las propiedades `jefe`, `minijefe` y
  `habilidad` de cada sala las muestra el visor.

## Forma orgánica (como Hollow Knight)

- `mundo.py` → `Construccion.organico()`, por bioma (`PERFIL`): techo que baja ondulado o en cúpula, paredes de
  espesor irregular, piso en lomas, pasillos que son túneles, salientes de roca pegadas a la pared, repisas que
  son rocas (más gruesas al medio, con punta), estalactitas y columnas colgantes; después alisa muescas y
  dientes y sella el aire encerrado. Cada cambio se valida con el modelo de salto: si corta un camino, se deshace.
  En los biomas abiertos (bosque, arrozales, paso, torii, ciudad) las bocas entre salas son altas: el paisaje sigue.
- `22-terrain.js` → `suavizarTerreno()`: máscara de lo sólido desenfocada y cortada al 50 %: esquinas redondas y
  rincones con curva sin mover lo que se pisa (la piedra tallada del castillo queda recta).
- El mapa (`28-map.js`) dibuja el contorno del espacio libre de cada sala con el color de su zona, sin cajas.
- Analizador: una «plataforma» es un bloque sólido suelto; lo que sale de la pared o del piso es terreno.
- Salas en L y en T (`formas_de_sala`: las celdas sin bocas se vuelven roca), pozos angostos y «la roca abraza el
  camino» (`abrazar_camino`: el aire lejos de lo pisable se vuelve roca; distancia `abrazo` por bioma).
- `21d-biomas.js`: fondos propios (lejos, medio, primer plano) de arrozales, ciudad, dōjō, forja, paso, sumergida,
  tinta y torii, y sus decorados con luz (gavillas, andon, yunques y carbón, linternas yukimi, corales y algas,
  charcos de tinta, zorros de piedra…) que dibuja `drawStatic`.

## Enemigos (bestiario)

- `src/js/46-bestiario.js`: el motor. `BESTIAS[id]` son datos (zona, tamaño, vida, mon, tipo y parámetros) más un
  `dibujar(g, e, t)` propio. Tipos de movimiento combinables: patrulla (embiste o golpe, persigue), salta, vuela
  (persigue o picada), tirador (de pie, caminando o volando; flechas, semillas, balas, kunai, ofuda que te
  sigue, viento), techo (se suelta al pasar), oculto (disfrazado o enterrado), ninja (humo detrás tuyo),
  gira, alarma (apura a los demás), rueda, trampa, copia y nada. `guardia`: los tajos de frente rebotan
  (por la espalda, con pogo o cuando queda abierto sí). `firme`: no retrocede. Los proyectiles se cortan
  con un tajo.
- `src/js/47-bestias-valle.js` (Aldea, Bosque, Cuevas, Arrozales) y `48-bestias-montana.js` (Ciudad,
  Muralla, Forja, Paso, Santuario, Sumergida, Del otro lado, Mil torii): 49 bestias con dibujo PROVISORIO
  procedural; con títere (abajo) se usa el sprite y el dibujo por código queda de respaldo (tecla G).
- Títeres: `art-lab/pixelforge/scripts/bestias_puppet.py [ids…] [--sheet hoja.png]` — arquetipos (humanoide,
  cuadrúpedo, ave, segmentos, araña, bicho, llama y especiales) y una ficha por bestia; escribe
  `src/sprites/b-<id>/<estado>/frame_N.png` (base, prepara, ataque y, según la bestia, oculto/colgado/aire).
  Mismo método que el ronin: supersample y mayoría de color, sin contorno, 0.375 unidades por píxel, pies
  abajo al centro. `spriteBestia()` (46-bestiario.js) elige el cuadro por estado.
- En Tiled van como objetos de clase `enemigo` (nombre = id; el punto es donde pisa). `mundo.py` los
  reparte con la tabla `ENEMIGOS` por zona (peso y lugar: suelo, aire o techo), lejos de las bocas de
  entrada; en la Aldea, sala por sala (`ENEMIGOS_ALDEA`). Minijefes y jefes van aparte (`42-jefes.js`).

## Minijefes y jefes de las zonas

- `src/js/49-jefes-zonas.js`: jefe genérico por datos sobre el marco de `42-jefes.js`. `jefeG(id, d)` registra
  el jefe y su escena «jefe-<id>»; `d.golpes` (y `d.golpes2`, que suma en la fase 2 a media vida, más rápido)
  salen de una biblioteca `M`: tajo, barrido, embestida, salto con ondas, onda, disparo (abanico o ráfaga),
  lluvia desde el techo, círculo, invocar bestias, picada, teleporte y chorro. La arena se cierra en todas
  las bocas de la sala. Al ganar: la habilidad de la sala (yamori, kappa, kaginawa, abanico, sombra),
  se abren los portones del borde (el de la Muralla) y el maestro entrega la espada (fin de la demo).
- 19 peleas: Sargento del tambor, Gran tanuki, Tetsu (duelos 2 y 3), Tsuchigumo, Madre de los onibi, Kappa
  del dique, Hermanos ninja, Capitán de los arcabuces, Maestro de armas, Halconero, el daimyō, Oni de la
  fragua, Yuki-onna, Gran tengu, el maestro, Umibōzu, lo que sellaba el maestro y la kitsune. El Capitán de
  lanceros sigue en `61-jefe-capitan.js`. `mundo.py` pone el disparador según `JEFE_IDS`.
- Títeres de jefes: `art-lab/pixelforge/scripts/jefes_puppet.py [ids…] [--sheet hoja.png]` (arquetipos de
  bestias_puppet.py a escala, con detalles propios) → `src/sprites/j-<id>/{base,prepara,golpe,magia,grito}/`;
  `spriteJefe()` elige el grupo según el golpe en curso (magia = disparo, lluvia, círculo, invocar).
- Títeres de personajes: `art-lab/pixelforge/scripts/npcs_puppet.py [ids…]` → `src/sprites/n-<id>/base/`
  (quietos, respirando); `spriteNPC()` y `NPC_ALIAS` (41-personajes.js) para las apariciones en otras zonas;
  Kanemori se dibuja translúcido.
- Nada de `ctx.filter` en dibujos que se repiten: es carísimo (el destello de golpe es un brillo sumado).

## Objetos de las zonas

- `src/js/50-objetos.js`: omamori nuevos (grulla de papel, espejo de luna, ranita de la vuelta, tortuga, erizo
  de castaño y cola de zorro, que da la kitsune), uno por zona en sus vueltas y secretos; hierro de estrella
  (objeto `hierro`: cuatro vetas en la Forja, tres tajos cada una); vasijas vestidas según el bioma y cofres
  desde 60 mon; formas nuevas de lectura (jizō, ema, pergamino, mirador 眺) y los textos de cada zona
  (borrador). Los recuerdos 5 a 8 de las máscaras están en `60-historia-aldea.js`.
- `mundo.py` (`asignar_objetos`) reparte: la lectura de la entrada, otra a mitad de zona, el mirador en la sala
  más alta, el omamori en la primera vuelta o secreto, ~1 vasija cada 3 salas y los grandes tesoros.

## Personajes de las zonas

- `src/js/63-personajes-zonas.js` (carga después de 60/62 porque extiende a Kōsuke, Gonbei, O-Tsuya y Tetsu):
  Mame escondido en un secreto de cada zona (9; premios a los 3, 5 y 9; su hoja muestra las salas secretas en
  el mapa), Kōsuke en Bosque, Arrozales, Ciudad y Paso con el mapa de la zona y artículos propios, Ino el
  cartógrafo (mapas de lo que ya pisaste), Kanemori (con 4 hierros de estrella forja la espada: +1 por tajo),
  el arco Gonbei → Heisuke → Gonbei, y las misiones del leñador sin cabeza, O-Haru y el peregrino perdido.
  También Kikuyo (la geisha que sabe del sello), el maestro del dōjō, O-Tsuya y Tetsu en el Santuario.
- `mundo.py` (`NPC_ZONA`) los ubica por tipo de sala (la de la linterna, una normal, un secreto, la antesala
  del jefe); las salas con personajes quedan sin enemigos. Textos en borrador.

## Habilidades de la segunda mitad

- `src/js/64-habilidades.js` envuelve `updatePlayer` (sin tocar `08-player.js`): yamori (contra una pared en el
  aire, ↑ trepa y saltar se impulsa; arriba del todo se sube solo al borde), kaginawa (F o L cerca de una
  argolla: el garfio tira y lanza), abanico (mantener saltar planea; las corrientes «V» suben), sombra (el
  impulso atraviesa la tinta «K»: `isSolid` en `02-core.js`), kappa (nadar: saltar dentro del agua) y el farol,
  que da O-Tsuya cuando volvés con el yamori. Íconos de todas en el HUD.
- Los portones de `mundo.py` están medidos para eso: boca del yamori al ras de la pared lisa, argolla arriba
  de la boca, corriente hasta la boca y la boca de la grulla a 5 de alto. Probado por CDP: cada tipo se pasa
  con su habilidad y no sin ella.

## Moneda y tiendas

- **Mon (文)** (`src/js/43-moneda.js`): los enemigos lo sueltan al morir (`MON_POR`) y se junta pasando
  cerca. Las **vasijas** son objetos de clase `vasija` en Tiled (nombre = cantidad de mon): se rompen en
  tres tajos y quedan rotas para siempre. Van en los rincones ocultos, como premio.
- **Bolsa**: al morir, todo el mon queda donde pisaste firme por última vez (sale en el mapa). Si la
  tocás lo recuperás; si morís antes, se pierde (`PERDER_BOLSA` lo apaga).
- **Tiendas** (`src/js/44-tienda.js`): registro `TIENDAS[id]` con artículos por datos (precio, `hay()`,
  `dar()`, escena `despues` opcional). Desde una charla: `yield* abrirTienda(E, id)`. Una sala con
  `estilo=tienda` lleva decorado de tienda y su puerta, el cartel 商.
- **Kōsuke** (`src/js/62-kosuke.js`) atiende en la Calle de los artesanos: vende el mapa de la zona
  (revela las salas sin pisar salvo las de propiedad `secreta`), rumores con pistas de secretos y un
  fragmento de máscara.

## Omamori (amuletos)

`src/js/45-omamori.js`: registro `OMAMORI[id]` (nombre, kanji, color, ranuras, desc). Se ponen y se sacan
sólo junto a una linterna (↑); cada uno ocupa ranuras (empiezan en 3; Kōsuke vende un cordón que suma
una). El efecto vive donde actúa, preguntando `om(id)`. Se consiguen en Tiled (objeto de clase
`omamori`, nombre = id), en la tienda o como premio de un jefe (`darOmamori(id)`).
Los de la Aldea: gato, iman y nudo (Kōsuke), arroz (ofrenda escondida en el Molino), campana (Campanario),
filo (nicho del Molino) y hoja (el Capitán).

## Boceto del mapa completo

`boceto.html` (sin compilar: lee `docs/mundo-boceto.json`) muestra el plan del mundo entero: zonas con su
complicación, salas, jefes, habilidades que bloquean el paso, la Aldea sala por sala, la ruta de progresión
y los enemigos de cada zona. Es un boceto para discutir; la forma de las salas fuera de la Aldea es indicativa.

## Visor del mapa y notas

`visor.html` (también lo genera el build) muestra **todas las salas enteras**, renderizadas con el
juego y puestas en su lugar del mundo. Se arrastra para moverse, rueda o pellizco para zoom, y se
pueden prender capas: sólidos (colisión), grilla de tiles, zonas ocultas, oscuridad y pixelado.
`visor.html#<sala>` abre directo en una sala.

Con «＋ Nota» (o la tecla `N`) se toca un lugar y se deja una nota (error, idea u otro). Se guardan
en `docs/notas-mapa.json` a través de `tools/servidor.py`, que es el que sirve el juego
(`GET`/`PUT /api/notas`, con copia `.bak`). Abierto como archivo suelto, el visor anda pero no guarda.

## Diccionario visual

`diccionario.html` (lo genera `node tools/build.mjs`) es el mapa de todos los diseños del juego:
animaciones del PJ, enemigos con sus estados, objetos, tiles especiales, interfaz, una captura por
bioma y la paleta. Dibuja con las mismas funciones del juego, así que nunca queda desactualizado.
Para sumar una entidad nueva, agregar una entrada a `DICC` en `src/dicc/diccionario.js`.
`diccionario.html?liso` muestra los escenarios sin pixelar, para comparar.

Los escenarios (fondos con parallax y terreno) se renderizan a la misma densidad de píxel que los
sprites (8/3 px por unidad) y se pixelan con paleta reducida y tramado ordenado, en franjas para no
trabar al entrar a una sala. La tecla `V` alterna con la versión lisa; `G` alterna sprites y código.
`?fps` en la dirección muestra fps, calidad y cuánto tardó en armarse la sala.

Los sprites del PJ salen del títere `art-lab/pixelforge/scripts/ronin_puppet.py`
(`python3 ronin_puppet.py art-lab/outputs/puppet` y copiar a `src/sprites/player/`).
