#!/bin/bash
# Copia `dist/` a la SD del R36S.  La SD vive en la Raspberry (per memoria sd-r36s-mleis.md): se enchufa
# ahí como /dev/sdX (en nuestra Pi es /dev/sda3 EASYROMS exfat).  Flujo:
#   1. rsync dist/ → la Pi (vía tailnet).
#   2. En la Pi: sudo mount /dev/sda3 /mnt/roms, rsync a /mnt/roms/ports/, umount.
# Si pasás --local, copia a los puntos locales /mnt/r36s-roms, /media/$USER/... (fallback).
set -e
cd "$(dirname "$0")"
DIST=dist
[ -d "$DIST" ] || { echo "no está armado $DIST/ — corré ./build.sh primero"; exit 1; }

PI_HOST=${PI_HOST:-mini-venezuela@raspberrypi}
PI_DEV=${PI_DEV:-/dev/sda3}
PI_MNT=${PI_MNT:-/mnt/roms}

if [ "$1" = "--local" ]; then
  for M in /mnt/r36s-roms /mnt/rocknix-roms /mnt/arkos-roms /media/$USER/EASYROMS /media/$USER/ROMS; do
    if [ -d "$M" ] && mountpoint -q "$M"; then TARGET=$M; break; fi
  done
  [ -z "$TARGET" ] && { echo "SD no montada localmente (ningún /mnt/*-roms ni /media/\$USER/* activo)"; exit 2; }
  echo "copiando a $TARGET/ports/"
  mkdir -p "$TARGET/ports"
  rsync -a --delete --info=progress2 "$DIST/" "$TARGET/ports/"
  sync; echo listo.
  exit 0
fi

echo ">> 1/3  rsync a la Pi ($PI_HOST:/tmp/sasurai-dist/)"
rsync -a --delete --info=progress2 "$DIST/" "$PI_HOST:/tmp/sasurai-dist/"

echo ">> 2/3  en la Pi: montar $PI_DEV en $PI_MNT (pide sudo) y copiar a ports/"
ssh -t "$PI_HOST" "
  set -e
  mountpoint -q $PI_MNT || sudo mount $PI_DEV $PI_MNT
  sudo mkdir -p $PI_MNT/ports
  sudo rsync -a --delete --info=progress2 /tmp/sasurai-dist/ $PI_MNT/ports/
  sync
  echo instalado en $PI_MNT/ports/
"

echo ">> 3/3  umount (si querés desenchufar)"
echo "    ssh $PI_HOST 'sudo umount $PI_MNT'"
echo "listo. Ahora podés sacar la SD de la Pi y meterla en el R36S."
