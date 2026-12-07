#ifndef CANVAS_H
#define CANVAS_H
#include "quickjs.h"
#ifndef GPU
#include <cairo.h>
#endif
typedef struct Cv Cv;
void canvas_init(JSContext *c);
Cv *cv_from_js(JSContext *c, JSValueConst v);
#ifndef GPU
cairo_surface_t *cv_surface(Cv *cv);
#endif
int cv_width(Cv *cv); int cv_height(Cv *cv);
void canvas_set_filter(int mode);
void canvas_set_lite(int v);
void canvas_set_nocv(int v);
void canvas_prof(int on);
void canvas_prof_dump(double frames);
#ifdef GPU
struct NVGcontext; void gpu_init(struct NVGcontext *vg, const char *root); void gpu_present(Cv *main, int ww, int wh); void gpu_shot(Cv *main, const char *path);
#endif
#endif
