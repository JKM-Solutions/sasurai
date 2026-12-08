#!/bin/bash
# Copia `dist/` a la SD del R36S (ArkOS o Rocknix) cuando está enchufada en mleis.
# Detecta /mnt/r36s-roms o /mnt/rocknix-boot (los puntos de montaje ya existen vacíos).
# Si no está montada, avisa y sale.
set -e
cd "$(dirname "$0")"
DIST=dist
[ -d "$DIST" ] || { echo "no está armado $DIST/ — corré ./build.sh primero"; exit 1; }

# Busca el destino: donde /roms/ports existe o donde la SD tiene estructura conocida
TARGET=""
for M in /mnt/r36s-roms /mnt/rocknix-roms /mnt/arkos-roms /media/$USER/EASYROMS /media/$USER/ROMS; do
  if [ -d "$M" ] && mountpoint -q "$M"; then TARGET=$M; break; fi
done
if [ -z "$TARGET" ]; then
  echo "SD del R36S no montada. Puntos preparados: /mnt/r36s-roms, /mnt/rocknix-roms, /mnt/arkos-roms"
  echo "Enchufala, montala con el gestor del escritorio o:  sudo mount /dev/sdX2 /mnt/r36s-roms"
  exit 2
fi

DEST="$TARGET/ports"
mkdir -p "$DEST"
echo "copiando a $DEST/ …"
rsync -a --delete --info=progress2 "$DIST/" "$DEST/"
sync
echo "listo. Expulsá con: udisksctl unmount -b /dev/<disp>"
