#!/bin/sh
# baja QuickJS-ng y, si no hay encabezados de desarrollo, los de Cairo y SDL2 (sin root: apt-get download + dpkg -x)
cd "$(dirname "$0")"; mkdir -p third_party
[ -d third_party/quickjs-ng ] || git clone -q --depth 1 https://github.com/quickjs-ng/quickjs third_party/quickjs-ng
echo "para los encabezados: apt-get download libcairo2-dev libsdl2-dev && dpkg -x *.deb <sysroot>  ; luego make SYS=<sysroot>/usr/include  (en aarch64: make PI=1 ...)"
