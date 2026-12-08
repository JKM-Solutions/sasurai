# r36s — runtime nativo de Sasurai (QuickJS + Cairo + SDL2)

Corre el MISMO bundle del juego (`../index.html`) sin navegador:
- `src/canvas.c`: Canvas 2D sobre Cairo (rutas, gradientes, patrones, composición, clip, texto, drawImage, getImageData/putImageData…).
- `src/shim.js`: DOM mínimo, timers/rAF, Image (PNG por data-URI o archivo), localStorage → `save.json`, teclas, `__bakeLoad` que trae el arte horneado.
- `src/main.c`: QuickJS + SDL2, bucle, teclado y mando (A→Z salto, B→X tajo, X→C impulso, Y→Q ki, L→F garfio, R→M mapa, Start→Esc, Select→Tab).
- `src/bake.js`: entra a cada sala, guarda a PNG el terreno y las 4 capas de fondo, libera entre salas y arma `art/manifest.json`.
- `arkos/`: launcher y empaquetado para ArkOS/JELOS en el R36S.

## Construir y hornear en mleis
```
./fetch-deps.sh                                     # QuickJS + headers de Cairo/SDL2
cp /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc fonts/sasurai.ttc  # fuente CJK local
make                                                # x86_64
LITE=1 RES=1 ./pack.sh                              # bundle LITE (quality=0, resLevel=1, sin bloom)
./r36s --root game --save bake-out --bake --size 640 480     # ~2.5 min, 228/231 salas (3 interiores sin fondo)
cp -r bake-out/art game/art                         # ~70 MB, arranque sin stalls
FONTCONFIG_FILE=$PWD/fonts/fonts.conf FC_CACHEDIR=$PWD/fonts/fontcache \
  ./r36s --root game --save bake-out --lite --size 640 480 --windowed     # probar
```

## Construir el binario aarch64 en la Raspberry
```
rsync src third_party/quickjs-ng Makefile raspberrypi:/tmp/sasurai-r36s/
ssh raspberrypi
cd /tmp/sasurai-r36s
mkdir -p sysroot && cd sysroot
apt-get download libcairo2-dev libsdl2-dev libpixman-1-dev libpng-dev libfreetype-dev libegl1-mesa-dev libgles2-mesa-dev libglib2.0-dev
for d in *.deb; do dpkg -x "$d" .; done
cd .. && make PI=1 SYS=$PWD/sysroot/usr/include
```
Después, copiar `r36s` de la Pi a `arkos/r36s-aarch64` en mleis.

## Empaquetar para ArkOS
```
./arkos/build.sh         # arma arkos/dist/ con launcher + binario + bundle + fuente CJK
rsync -a arkos/dist/  r36s:/roms/ports/     # Sasurai.sh + sasurai/ en el aparato
```
En el R36S queda `Sasurai` en Ports de EmulationStation y guarda partida en `sasurai/save/save.json`.

## Flags del runtime
`--root <dir>`, `--save <dir>`, `--size W H`, `--windowed`, `--lite`, `--manual`, `--dev`, `--bake`, `--frames N`, `--shot f.png`, `--eval js`.
`R36_PROF=1`, `R36_NOCV=1`, `R36_NOVSYNC=1`, `R36_GC=<MB>`.

## Render por GPU (GLES2 + NanoVG)
`make gpu` → `r36s-gpu`.  El mismo JS, `src/glcanvas.c` en lugar de `canvas.c`.  Medido: NO mejora porque el cuello de botella es la CPU (JS + llamadas de dibujo).  No se empaqueta para el R36S.

## Audio
Música sí (SDL2_mixer: toca los mp3 de `audio/musica/`), SFX no (el bundle sintetiza todos los efectos con Web Audio: osciladores, biquad, buffers, convolver, compressor).  El shim porta la cadena para la música: `new Audio('mp3')` + `actx.createMediaElementSource(a).connect(gain)` → Mix_FadeInMusicPos / Mix_FadeOutMusic con el volumen final del gain.  SFX queda mudo (sus nodos existen pero no suenan).  El dist bundlea `lib/` con `libSDL2_mixer`, `libmpg123` y los decoders por si el firmware no los tiene; el launcher pone `LD_LIBRARY_PATH=lib`.

## Falta / limitaciones del port
- **SFX procedural**: no portado (ver arriba).  Portarlo requiere reescribir el generador Web Audio como un mixer propio, mucho trabajo.
- **Interfaz DOM**: `--lite` dibuja título, pausa y final en el canvas con un overlay de kanji + pistas.  No hay menú de controles ni ajustes de volumen dentro del aparato; se ajustan editando `save/save.json` (claves `prefs.*`).
- **Fuente**: embebe NotoSansCJK-Regular (via `fonts.conf` + `FONTCONFIG_FILE`).  Sin esa fuente el HUD quedaba en tofu.
- **Rendimiento**: en la Pi con arte horneado 28-30 fps estables sin stalls al entrar a salas (antes había picos de 4 s por sala).  En el R36S se estima mitad de eso; alcanza para jugar pero conviene medir en el aparato real.
