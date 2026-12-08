#!/bin/bash
# Launcher de EmulationStation para ArkOS/JELOS en el R36S.  Copiar ESTE archivo a /roms/ports/
# y la carpeta `sasurai/` a /roms/ports/sasurai/ (al lado).
DIR="$(dirname "$0")/sasurai"
cd "$DIR" || exit 1
mkdir -p save fcache
LOG="$DIR/sasurai.log"
echo "----- $(date) -----" >> "$LOG"
FONTCONFIG_FILE="$DIR/fonts.conf" FC_CACHEDIR="$DIR/fcache" \
  LD_LIBRARY_PATH="$DIR/lib:${LD_LIBRARY_PATH}" \
  ./r36s --root game --save ./save --lite --size 640 480 >> "$LOG" 2>&1
