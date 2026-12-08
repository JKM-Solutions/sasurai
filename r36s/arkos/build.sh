#!/bin/bash
# Arma el paquete para el R36S en `arkos/dist/`:
#   dist/Sasurai.sh                 ← launcher que ve EmulationStation
#   dist/sasurai/
#     r36s                          ← binario aarch64 (lo tenés que haber construido en la Pi)
#     game/ shim.js bundle.js art/ fondos/ audio/  ← ya horneado y empaquetado
#     fonts.conf sasurai.ttc        ← fuente CJK local
# El binario aarch64 se construye en la Raspberry (per memoria): `make PI=1 SYS=/tmp/sysroot/usr/include`
# y después se copia como `arkos/r36s-aarch64`; este script busca ese archivo primero.
set -e
cd "$(dirname "$0")"
ROOT=..
DIST=dist
rm -rf $DIST; mkdir -p $DIST/sasurai
cp Sasurai.sh $DIST/

BIN=r36s-aarch64
if [ -f "$BIN" ]; then cp "$BIN" $DIST/sasurai/r36s
elif [ -f "$ROOT/r36s" ]; then echo 'AVISO: usando binario x86 (no corre en R36S).  Construí aarch64 en la Pi y copialo a arkos/r36s-aarch64.'; cp $ROOT/r36s $DIST/sasurai/r36s
else echo 'ERROR: no hay binario (ni arkos/r36s-aarch64 ni r36s/r36s)'; exit 1; fi
chmod +x $DIST/sasurai/r36s $DIST/Sasurai.sh

# .so del audio (SDL2_mixer + decoders): no viene pre-instalado en todos los firmwares, lo bundleamos
if [ -d lib-aarch64 ]; then mkdir -p $DIST/sasurai/lib && cp lib-aarch64/*.so.* $DIST/sasurai/lib/ && echo "  bundled $(ls $DIST/sasurai/lib | wc -l) libs de audio"; else echo "ADVERTENCIA: lib-aarch64/ falta; el R36S tiene que tener SDL2_mixer instalado"; fi

# game/ (shim, bundle, art horneado, fondos, audio) — el pack.sh ya dejó game/ listo
rsync -a --copy-links $ROOT/game/ $DIST/sasurai/game/

# fuente y fontconfig
cp $ROOT/fonts/sasurai.ttc $DIST/sasurai/sasurai.ttc
cp $ROOT/fonts/fonts.conf $DIST/sasurai/fonts.conf
ln -sf sasurai.ttc $DIST/sasurai/NotoSansCJK-Regular.ttc   # ayuda a fc-cache a descubrirla

# tamaños
du -sh $DIST $DIST/sasurai/game $DIST/sasurai/game/art $DIST/sasurai/game/fondos $DIST/sasurai/game/audio $DIST/sasurai/sasurai.ttc 2>/dev/null
echo "listo: $DIST/  — rsync a /roms/ports/ del R36S"
