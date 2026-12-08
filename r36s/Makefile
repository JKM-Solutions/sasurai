# uso: make            (x86 en mleis, con los encabezados bajados a /tmp/.../sysroot; en la Pi: make PI=1)
SYS ?= /tmp/claude-1000/s/022387316351/scratchpad/deb/sysroot/usr/include
QJS = third_party/quickjs-ng
CFLAGS = -O2 -std=gnu11 -D_GNU_SOURCE -I$(QJS) -Isrc -I$(SYS) -I$(SYS)/cairo -I$(SYS)/SDL2 -I$(SYS)/x86_64-linux-gnu -DNDEBUG -Wno-unused-result
ifdef PI
CFLAGS = -O2 -std=gnu11 -D_GNU_SOURCE -I$(QJS) -Isrc -I$(SYS) -I$(SYS)/cairo -I$(SYS)/SDL2 -I$(SYS)/aarch64-linux-gnu -I$(SYS)/aarch64-linux-gnu/SDL2 -DNDEBUG -Wno-unused-result
LIBDIR = /usr/lib/aarch64-linux-gnu
else
LIBDIR = /usr/lib/x86_64-linux-gnu
endif
QSRC = $(QJS)/quickjs.c $(QJS)/dtoa.c $(QJS)/libregexp.c $(QJS)/libunicode.c
LIBDIR_MIXER = $(shell ls $(LIBDIR)/libSDL2_mixer-2.0.so.0 2>/dev/null >/dev/null && echo $(LIBDIR) || echo $(dir $(SYS))/lib/$(notdir $(LIBDIR)))
r36s: src/main.c src/canvas.c $(QSRC)
	gcc $(CFLAGS) -o $@ $^ -l:$(shell ls $(LIBDIR) | grep -E '^libSDL2-2.0.so.0$$' | head -1) -l:libcairo.so.2 -L$(LIBDIR_MIXER) -Wl,--allow-shlib-undefined -l:libSDL2_mixer-2.0.so.0 -lm -lpthread

# render por GPU (GLES2 + NanoVG):  make gpu            (en la Pi: make gpu PI=1 SYS=...)
NVG = third_party/nanovg/src
GFLAGS = -DGPU -I$(NVG) -I$(SYS)
r36s-gpu: src/main.c src/glcanvas.c $(NVG)/nanovg.c $(QSRC)
	gcc $(CFLAGS) $(GFLAGS) -o $@ $^ -l:$(shell ls $(LIBDIR) | grep -E '^libSDL2-2.0.so.0$$' | head -1) -l:libGLESv2.so.2 -lm -lpthread
gpu: r36s-gpu
