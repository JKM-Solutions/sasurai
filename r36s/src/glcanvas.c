// Canvas 2D sobre NanoVG (GLES2): misma API de JS que canvas.c pero rasterizando en la GPU.
#include <SDL.h>
#include <GLES2/gl2.h>
#include <GLES2/gl2ext.h>
#define NANOVG_GLES2_IMPLEMENTATION
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <ctype.h>
#include <time.h>
#include "quickjs.h"
#include "nanovg.h"
#include "nanovg_gl.h"
#include "nanovg_gl_utils.h"
#include "canvas.h"

static NVGcontext *vg = NULL;
static JSClassID cv_cid, ctx_cid, grad_cid;
typedef struct Ctx Ctx;
typedef struct { int radial, n, ref; double x0, y0, x1, y1, r0, r1, off[24]; float c[24][4]; } Grad;
struct Cv { int w, h; NVGLUframebuffer *fb; int img_lin, img_near, iw, ih; unsigned char *raw; size_t rawn; Ctx *ctx; };
typedef struct { double fill[4], stroke[4]; Grad *fillG, *strokeG; double alpha, lw, m[6], fsize; int comp, cap, join, smooth, talign, tbase, bold, italic, serif; int hasClip; double clip[4], cm[6]; char compS[24], fontS[96], fillS[64], strokeS[64], filterS[48]; } St;
struct Ctx { Cv *cv; St st; St stack[64]; int sp; int sync; };
static int PROF = 0; static double t_paint, t_end, t_img, t_apply, t_misc; static long n_paint, n_end, n_img, n_apply, n_ops;
static double gnow(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static void end_frame(void);
static Cv *cur = NULL; static Ctx *curctx = NULL; static int in_frame = 0;
static int pend_img[512], npend = 0; static NVGLUframebuffer *pend_fb[256]; static int npfb = 0;

// ---------- colores CSS (igual que canvas.c) ----------
typedef struct { const char *n; unsigned v; } Named;
static const Named NAMES[] = { {"white",0xffffff},{"black",0x000000},{"red",0xff0000},{"green",0x008000},{"blue",0x0000ff},{"yellow",0xffff00},{"gray",0x808080},{"grey",0x808080},{"orange",0xffa500},{"gold",0xffd700},{"silver",0xc0c0c0},{"cyan",0x00ffff},{"magenta",0xff00ff},{"purple",0x800080},{"pink",0xffc0cb},{"brown",0xa52a2a},{"lime",0x00ff00},{"navy",0x000080},{"crimson",0xdc143c},{"tomato",0xff6347},{"maroon",0x800000},{"teal",0x008080},{"ivory",0xfffff0},{"beige",0xf5f5dc},{0,0} };
static double hue2(double p, double q, double t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1. / 6) return p + (q - p) * 6 * t; if (t < .5) return q; if (t < 2. / 3) return p + (q - p) * (2. / 3 - t) * 6; return p; }
static void color(const char *c, double *o) {
  o[0] = o[1] = o[2] = 0; o[3] = 1; while (*c == ' ') c++;
  if (c[0] == '#') { unsigned v = 0; size_t n = strlen(c) - 1; sscanf(c + 1, "%x", &v);
    if (n == 3) { o[0] = ((v >> 8) & 15) * 17 / 255.; o[1] = ((v >> 4) & 15) * 17 / 255.; o[2] = (v & 15) * 17 / 255.; }
    else if (n == 4) { o[0] = ((v >> 12) & 15) * 17 / 255.; o[1] = ((v >> 8) & 15) * 17 / 255.; o[2] = ((v >> 4) & 15) * 17 / 255.; o[3] = (v & 15) * 17 / 255.; }
    else if (n == 6) { o[0] = ((v >> 16) & 255) / 255.; o[1] = ((v >> 8) & 255) / 255.; o[2] = (v & 255) / 255.; }
    else if (n == 8) { o[0] = ((v >> 24) & 255) / 255.; o[1] = ((v >> 16) & 255) / 255.; o[2] = ((v >> 8) & 255) / 255.; o[3] = (v & 255) / 255.; } return; }
  if (!strncmp(c, "rgb", 3)) { const char *p = strchr(c, '('); if (!p) return; double v[4] = { 0, 0, 0, 1 }; int i = 0; p++;
    while (*p && *p != ')' && i < 4) { char *e; double x = strtod(p, &e); if (e == p) { p++; continue; } if (*e == '%') { x = i < 3 ? x * 2.55 : x / 100; e++; } v[i++] = x; p = e; while (*p == ',' || *p == ' ' || *p == '/') p++; }
    o[0] = v[0] / 255; o[1] = v[1] / 255; o[2] = v[2] / 255; o[3] = v[3]; return; }
  if (!strncmp(c, "hsl", 3)) { const char *p = strchr(c, '('); if (!p) return; double v[4] = { 0, 0, 0, 1 }; int i = 0; p++;
    while (*p && *p != ')' && i < 4) { char *e; double x = strtod(p, &e); if (e == p) { p++; continue; } if (*e == '%') { x /= 100; e++; } v[i++] = x; p = e; while (*p == ',' || *p == ' ' || *p == '/') p++; }
    double h = fmod(v[0], 360) / 360, s = v[1], l = v[2], q = l < .5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q; o[0] = hue2(pp, q, h + 1. / 3); o[1] = hue2(pp, q, h); o[2] = hue2(pp, q, h - 1. / 3); o[3] = v[3]; return; }
  if (!strcmp(c, "transparent")) { o[3] = 0; return; }
  for (const Named *n = NAMES; n->n; n++) if (!strcasecmp(c, n->n)) { o[0] = ((n->v >> 16) & 255) / 255.; o[1] = ((n->v >> 8) & 255) / 255.; o[2] = (n->v & 255) / 255.; return; }
}
// composición → factores de mezcla (premultiplicado). comp: 0 = source-over. skip=1 si no se puede expresar con mezcla fija.
enum { C_OVER = 0, C_ADD, C_DOUT, C_MUL, C_SCREEN, C_COPY, C_ATOP, C_DOVER, C_DIN, C_SIN, C_SKIP };
static int compcode(const char *s) {
  static const struct { const char *n; int c; } T[] = { {"source-over",C_OVER},{"lighter",C_ADD},{"destination-out",C_DOUT},{"multiply",C_MUL},{"screen",C_SCREEN},{"copy",C_COPY},{"source-atop",C_ATOP},{"destination-over",C_DOVER},{"destination-in",C_DIN},{"source-in",C_SIN},{0,0} };
  for (int i = 0; T[i].n; i++) if (!strcmp(s, T[i].n)) return T[i].c; return C_SKIP; }

// ---------- Cv ----------
static void defer_img(int id) { if (id > 0 && npend < 512) pend_img[npend++] = id; }
static void flush_all(void);
static void cv_make_fb(Cv *cv) { flush_all(); cv->fb = nvgluCreateFramebuffer(vg, cv->w, cv->h, NVG_IMAGE_NEAREST * 0); if (cv->fb) { nvgluBindFramebuffer(cv->fb); glViewport(0, 0, cv->w, cv->h); glClearColor(0, 0, 0, 0); glClear(GL_COLOR_BUFFER_BIT | GL_STENCIL_BUFFER_BIT); nvgluBindFramebuffer(NULL); } }
static void flush_all(void) { if (in_frame) { end_frame(); in_frame = 0; cur = NULL; curctx = NULL; } }
static void cv_flush_if(Cv *cv) { if (in_frame && cur == cv) { end_frame(); in_frame = 0; cur = NULL; curctx = NULL; } }
static void cv_free(JSRuntime *rt, JSValue v) { Cv *cv = JS_GetOpaque(v, cv_cid); if (!cv) return; if (cv->ctx) { cv->ctx->cv = NULL; } if (cur == cv) { end_frame(); in_frame = 0; cur = NULL; curctx = NULL; }
  if (cv->fb) { if (npfb < 256) pend_fb[npfb++] = cv->fb; } defer_img(cv->img_lin); defer_img(cv->img_near); free(cv->raw); free(cv); }
static JSClassDef cv_def = { "Cv", .finalizer = cv_free };
Cv *cv_from_js(JSContext *c, JSValueConst v) { return JS_GetOpaque(v, cv_cid); }
int cv_width(Cv *cv) { return cv ? cv->w : 0; } int cv_height(Cv *cv) { return cv ? cv->h : 0; }
static Cv *cv_alloc(int w, int h) { if (w < 1) w = 1; if (h < 1) h = 1; if (w > 4096) w = 4096; if (h > 4096) h = 4096; Cv *cv = calloc(1, sizeof *cv); cv->w = w; cv->h = h; cv_make_fb(cv); return cv; }
static JSValue cv_wrap(JSContext *c, Cv *cv) { JSValue o = JS_NewObjectClass(c, cv_cid); JS_SetOpaque(o, cv); return o; }
static JSValue js_cv_new(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { int w = 300, h = 150; if (argc > 0) JS_ToInt32(c, &w, argv[0]); if (argc > 1) JS_ToInt32(c, &h, argv[1]); return cv_wrap(c, cv_alloc(w, h)); }
static void st_reset(St *s) { memset(s, 0, sizeof *s); s->fill[3] = s->stroke[3] = 1; s->alpha = 1; s->lw = 1; s->smooth = 1; s->fsize = 10; s->m[0] = s->m[3] = 1; strcpy(s->compS, "source-over"); strcpy(s->fontS, "10px sans-serif"); strcpy(s->fillS, "#000000"); strcpy(s->strokeS, "#000000"); strcpy(s->filterS, "none"); }
static void grad_unref(Grad *g) { if (g && --g->ref <= 0) free(g); }
static void st_unref(St *s) { grad_unref(s->fillG); grad_unref(s->strokeG); s->fillG = s->strokeG = NULL; }
static void st_ref(St *s) { if (s->fillG) s->fillG->ref++; if (s->strokeG) s->strokeG->ref++; }
static JSValue js_cv_resize(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  Cv *cv = JS_GetOpaque(argv[0], cv_cid); if (!cv) return JS_UNDEFINED; int w, h; JS_ToInt32(c, &w, argv[1]); JS_ToInt32(c, &h, argv[2]); if (w < 1) w = 1; if (h < 1) h = 1; if (w > 4096) w = 4096; if (h > 4096) h = 4096;
  cv_flush_if(cv); if (cv->fb) { if (npfb < 256) pend_fb[npfb++] = cv->fb; cv->fb = NULL; } cv->w = w; cv->h = h; cv_make_fb(cv);
  if (cv->ctx) { Ctx *x = cv->ctx; while (x->sp > 0) st_unref(&x->stack[--x->sp]); st_unref(&x->st); st_reset(&x->st); x->sync = 0; }
  return JS_UNDEFINED; }
static JSValue js_cv_size(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Cv *cv = JS_GetOpaque(argv[0], cv_cid); JSValue a = JS_NewArray(c); if (cv) { JS_SetPropertyUint32(c, a, 0, JS_NewInt32(c, cv->w)); JS_SetPropertyUint32(c, a, 1, JS_NewInt32(c, cv->h)); } return a; }
static int cv_image(Cv *cv, int smooth) {   // id de imagen NanoVG para usar de fuente
  if (cv->fb) return cv->fb->image;
  int *slot = smooth ? &cv->img_lin : &cv->img_near; if (*slot) return *slot;
  *slot = nvgCreateImageMem(vg, smooth ? 0 : NVG_IMAGE_NEAREST, cv->raw, (int)cv->rawn); return *slot; }

// ---------- gradiente ----------
static void grad_free(JSRuntime *rt, JSValue v) { Grad *g = JS_GetOpaque(v, grad_cid); grad_unref(g); }
static JSClassDef grad_def = { "CanvasGradient", .finalizer = grad_free };
static JSValue js_grad_stop(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  Grad *g = JS_GetOpaque2(c, t, grad_cid); if (!g || argc < 2 || g->n >= 24) return JS_UNDEFINED; double off; JS_ToFloat64(c, &off, argv[0]); const char *s = JS_ToCString(c, argv[1]); double col[4]; color(s ? s : "#000", col); if (s) JS_FreeCString(c, s);
  if (!isfinite(off)) return JS_UNDEFINED; if (off < 0) off = 0; if (off > 1) off = 1; int i = g->n++; while (i > 0 && g->off[i - 1] > off) { g->off[i] = g->off[i - 1]; memcpy(g->c[i], g->c[i - 1], sizeof g->c[0]); i--; } g->off[i] = off; for (int k = 0; k < 4; k++) g->c[i][k] = col[k]; return JS_UNDEFINED; }
static int nums(JSContext *c, int argc, JSValueConst *argv, int n, double *a) { if (argc < n) return 0; for (int i = 0; i < n; i++) { if (JS_ToFloat64(c, &a[i], argv[i])) return 0; if (!isfinite(a[i])) return 0; } return 1; }
static JSValue newgrad(JSContext *c, Grad *g) { g->ref = 1; JSValue o = JS_NewObjectClass(c, grad_cid); JS_SetOpaque(o, g); JS_SetPropertyStr(c, o, "addColorStop", JS_NewCFunction(c, js_grad_stop, "addColorStop", 2)); return o; }
static JSValue js_lin(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { double a[4]; if (!nums(c, argc, argv, 4, a)) return JS_NULL; Grad *g = calloc(1, sizeof *g); g->x0 = a[0]; g->y0 = a[1]; g->x1 = a[2]; g->y1 = a[3]; return newgrad(c, g); }
static JSValue js_rad(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { double a[6]; if (!nums(c, argc, argv, 6, a) || a[2] < 0 || a[5] < 0) return JS_NULL; Grad *g = calloc(1, sizeof *g); g->radial = 1; g->x0 = a[0]; g->y0 = a[1]; g->r0 = a[2]; g->x1 = a[3]; g->y1 = a[4]; g->r1 = a[5]; return newgrad(c, g); }
// LUT de gradientes (textura premultiplicada), cacheada por firma
typedef struct { unsigned long long key; int img; int last; } Lut; static Lut luts[160]; static int nluts = 0, frame_no = 0;
#define MIX(v) h = (h ^ (unsigned long long)(v)) * 1099511628211ULL
static unsigned long long hashgrad(Grad *g, double ratio) { unsigned long long h = 1469598103934665603ULL;
  MIX(g->radial); MIX(g->n); MIX((long long)(ratio * 1000)); for (int i = 0; i < g->n; i++) { MIX((long long)(g->off[i] * 4096)); for (int k = 0; k < 4; k++) MIX((long long)(g->c[i][k] * 255 + .5)); } return h; }
static void lut_color(Grad *g, double t, float *o) { if (g->n == 0) { o[0] = o[1] = o[2] = o[3] = 0; return; } if (t <= g->off[0]) { memcpy(o, g->c[0], 16); return; } if (t >= g->off[g->n - 1]) { memcpy(o, g->c[g->n - 1], 16); return; }
  for (int i = 1; i < g->n; i++) if (t <= g->off[i]) { double d = g->off[i] - g->off[i - 1], u = d > 1e-9 ? (t - g->off[i - 1]) / d : 1; for (int k = 0; k < 4; k++) o[k] = (float)(g->c[i - 1][k] + (g->c[i][k] - g->c[i - 1][k]) * u); return; } memcpy(o, g->c[g->n - 1], 16); }
static int lut_image(Grad *g) {
  double ratio = g->radial && g->r1 > 1e-9 ? g->r0 / g->r1 : 0; unsigned long long key = hashgrad(g, ratio);
  for (int i = 0; i < nluts; i++) if (luts[i].key == key) { luts[i].last = frame_no; return luts[i].img; }
  if (nluts >= 160) { int old = 0; for (int i = 1; i < nluts; i++) if (luts[i].last < luts[old].last) old = i; defer_img(luts[old].img); luts[old] = luts[--nluts]; }
  int W = g->radial ? 64 : 256, H = g->radial ? 64 : 1; unsigned char *px = malloc((size_t)W * H * 4);
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { double t; if (g->radial) { double dx = (x + .5) / W * 2 - 1, dy = (y + .5) / H * 2 - 1, d = sqrt(dx * dx + dy * dy); t = ratio < 1 ? (d - ratio) / (1 - ratio) : (d > 1); if (t < 0) t = 0; if (t > 1) t = 1; } else t = (x + .5) / W;
    float c[4]; lut_color(g, t, c); unsigned char *p = px + ((size_t)y * W + x) * 4; p[0] = (unsigned char)(c[0] * c[3] * 255 + .5); p[1] = (unsigned char)(c[1] * c[3] * 255 + .5); p[2] = (unsigned char)(c[2] * c[3] * 255 + .5); p[3] = (unsigned char)(c[3] * 255 + .5); }
  int img = nvgCreateImageRGBA(vg, W, H, NVG_IMAGE_PREMULTIPLIED, px); free(px); luts[nluts].key = key; luts[nluts].img = img; luts[nluts].last = frame_no; nluts++; return img; }
static NVGpaint grad_paint(Grad *g) {
  int img = lut_image(g);
  if (!g->radial) { double dx = g->x1 - g->x0, dy = g->y1 - g->y0, len = sqrt(dx * dx + dy * dy); if (len < 1e-6) len = 1e-6; return nvgImagePattern(vg, (float)g->x0, (float)g->y0, (float)len, 1000.f, (float)atan2(dy, dx), img, 1.f); }
  double r = g->r1 > 1e-6 ? g->r1 : 1e-6; return nvgImagePattern(vg, (float)(g->x1 - r), (float)(g->y1 - r), (float)(2 * r), (float)(2 * r), 0, img, 1.f); }

// ---------- contexto ----------
static void ctx_free(JSRuntime *rt, JSValue v) { Ctx *x = JS_GetOpaque(v, ctx_cid); if (!x) return; if (x->cv) x->cv->ctx = NULL; if (curctx == x) curctx = NULL; st_unref(&x->st); for (int i = 0; i < x->sp; i++) st_unref(&x->stack[i]); free(x); }
static JSClassDef ctx_def = { "CanvasRenderingContext2D", .finalizer = ctx_free };
static void apply_i(Ctx *x);
static void apply(Ctx *x) { if (!PROF) { apply_i(x); return; } double a = gnow(); apply_i(x); t_apply += gnow() - a; }
static void apply_i(Ctx *x) {
  St *s = &x->st; nvgResetTransform(vg); nvgTransform(vg, (float)s->m[0], (float)s->m[1], (float)s->m[2], (float)s->m[3], (float)s->m[4], (float)s->m[5]);
  nvgGlobalAlpha(vg, (float)s->alpha); nvgStrokeWidth(vg, (float)s->lw); nvgLineCap(vg, s->cap == 1 ? NVG_ROUND : s->cap == 2 ? NVG_SQUARE : NVG_BUTT); nvgLineJoin(vg, s->join == 1 ? NVG_ROUND : s->join == 2 ? NVG_BEVEL : NVG_MITER);
  switch (s->comp) { case C_ADD: nvgGlobalCompositeBlendFunc(vg, NVG_ONE, NVG_ONE); break; case C_DOUT: nvgGlobalCompositeBlendFunc(vg, NVG_ZERO, NVG_ONE_MINUS_SRC_ALPHA); break; case C_MUL: nvgGlobalCompositeBlendFunc(vg, NVG_DST_COLOR, NVG_ONE_MINUS_SRC_ALPHA); break;
    case C_SCREEN: nvgGlobalCompositeBlendFunc(vg, NVG_ONE, NVG_ONE_MINUS_SRC_COLOR); break; case C_COPY: nvgGlobalCompositeBlendFunc(vg, NVG_ONE, NVG_ZERO); break; case C_ATOP: nvgGlobalCompositeBlendFunc(vg, NVG_DST_ALPHA, NVG_ONE_MINUS_SRC_ALPHA); break;
    case C_DOVER: nvgGlobalCompositeBlendFunc(vg, NVG_ONE_MINUS_DST_ALPHA, NVG_ONE); break; case C_DIN: nvgGlobalCompositeBlendFunc(vg, NVG_ZERO, NVG_SRC_ALPHA); break; case C_SIN: nvgGlobalCompositeBlendFunc(vg, NVG_DST_ALPHA, NVG_ZERO); break; default: nvgGlobalCompositeOperation(vg, NVG_SOURCE_OVER); }
  nvgResetScissor(vg);
  if (s->hasClip) { nvgResetTransform(vg); nvgTransform(vg, (float)s->cm[0], (float)s->cm[1], (float)s->cm[2], (float)s->cm[3], (float)s->cm[4], (float)s->cm[5]); nvgScissor(vg, (float)s->clip[0], (float)s->clip[1], (float)s->clip[2], (float)s->clip[3]); nvgResetTransform(vg); nvgTransform(vg, (float)s->m[0], (float)s->m[1], (float)s->m[2], (float)s->m[3], (float)s->m[4], (float)s->m[5]); }
  nvgFontSize(vg, (float)s->fsize); nvgFontFace(vg, s->serif ? (s->bold ? "serifb" : "serif") : (s->bold ? "sansb" : "sans"));
  nvgTextAlign(vg, (s->talign == 1 ? NVG_ALIGN_CENTER : s->talign == 2 ? NVG_ALIGN_RIGHT : NVG_ALIGN_LEFT) | (s->tbase == 1 ? NVG_ALIGN_MIDDLE : s->tbase == 2 ? NVG_ALIGN_TOP : s->tbase == 3 ? NVG_ALIGN_BOTTOM : NVG_ALIGN_BASELINE));
  x->sync = 1; }
static Ctx *ensure(JSContext *c, JSValueConst t) {
  Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x || !x->cv || !x->cv->fb) return NULL; Cv *cv = x->cv;
  if (cur != cv || !in_frame) { if (in_frame) end_frame(); nvgluBindFramebuffer(cv->fb); glViewport(0, 0, cv->w, cv->h); nvgBeginFrame(vg, (float)cv->w, (float)cv->h, 1.f); in_frame = 1; cur = cv; x->sync = 0; }
  else if (curctx != x) x->sync = 0;
  curctx = x; if (!x->sync) apply(x); return x; }
#define CTX Ctx *x = ensure(c, t); if (!x) return JS_UNDEFINED; St *s = &x->st; (void)s
#define N(n) double a[12]; if (!nums(c, argc, argv, n, a)) return JS_UNDEFINED
#define SKIP (s->comp == C_SKIP)
static void end_frame(void) { if (!PROF) { nvgEndFrame(vg); return; } double a = gnow(); nvgEndFrame(vg); t_end += gnow() - a; n_end++; }
static JSValue js_getctx(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  Cv *cv = JS_GetOpaque(argv[0], cv_cid); if (!cv || cv->ctx || !cv->fb) return JS_NULL; Ctx *x = calloc(1, sizeof *x); x->cv = cv; st_reset(&x->st); cv->ctx = x; JSValue o = JS_NewObjectClass(c, ctx_cid); JS_SetOpaque(o, x); return o; }
static JSValue m_save(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; if (x->sp < 63) { x->stack[x->sp] = x->st; st_ref(&x->stack[x->sp]); x->sp++; } return JS_UNDEFINED; }
static JSValue m_restore(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; if (x->sp > 0) { st_unref(&x->st); x->st = x->stack[--x->sp]; x->sync = 0; } return JS_UNDEFINED; }
static int PATH_N = 0, PATH_RECT = 0; static double PR[4];
static JSValue m_begin(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; nvgBeginPath(vg); PATH_N = 0; PATH_RECT = 0; return JS_UNDEFINED; }
static JSValue m_close(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; nvgClosePath(vg); return JS_UNDEFINED; }
static JSValue m_move(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(2); nvgMoveTo(vg, (float)a[0], (float)a[1]); return JS_UNDEFINED; }
static JSValue m_line(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(2); nvgLineTo(vg, (float)a[0], (float)a[1]); return JS_UNDEFINED; }
static JSValue m_quad(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(4); nvgQuadTo(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3]); return JS_UNDEFINED; }
static JSValue m_bez(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(6); nvgBezierTo(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3], (float)a[4], (float)a[5]); return JS_UNDEFINED; }
static JSValue m_arc(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(5); if (a[2] < 0) return JS_UNDEFINED; int acw = argc > 5 && JS_ToBool(c, argv[5]) > 0; nvgArc(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3], (float)a[4], acw ? NVG_CCW : NVG_CW); return JS_UNDEFINED; }
static JSValue m_ellipse(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; PATH_N += 2; N(7); if (a[2] < 0 || a[3] < 0) return JS_UNDEFINED; int acw = argc > 7 && JS_ToBool(c, argv[7]) > 0;
  nvgTranslate(vg, (float)a[0], (float)a[1]); nvgRotate(vg, (float)a[4]); nvgScale(vg, (float)(a[2] ? a[2] : 1e-6), (float)(a[3] ? a[3] : 1e-6)); nvgArc(vg, 0, 0, 1, (float)a[5], (float)a[6], acw ? NVG_CCW : NVG_CW); x->sync = 0; apply(x); return JS_UNDEFINED; }
static JSValue m_rect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); nvgRect(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3]); if (PATH_N == 0) { PATH_RECT = 1; memcpy(PR, a, sizeof PR); } else PATH_RECT = 0; PATH_N++; return JS_UNDEFINED; }
static void paint_path_i(Ctx *x, int stroke);
static void paint_path(Ctx *x, int stroke) { if (!PROF) { paint_path_i(x, stroke); return; } double a = gnow(); paint_path_i(x, stroke); t_paint += gnow() - a; n_paint++; }
static void paint_path_i(Ctx *x, int stroke) {
  St *s = &x->st; if (SKIP) return; Grad *g = stroke ? s->strokeG : s->fillG; double *col = stroke ? s->stroke : s->fill;
  if (g) { NVGpaint p = grad_paint(g); if (stroke) nvgStrokePaint(vg, p); else nvgFillPaint(vg, p); } else { NVGcolor cc = nvgRGBAf((float)col[0], (float)col[1], (float)col[2], (float)col[3]); if (stroke) nvgStrokeColor(vg, cc); else nvgFillColor(vg, cc); }
  if (stroke) nvgStroke(vg); else nvgFill(vg); }
static JSValue m_fill(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; paint_path(x, 0); return JS_UNDEFINED; }
static JSValue m_stroke(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; paint_path(x, 1); return JS_UNDEFINED; }
static int CLIP_IGN = 0;
static JSValue m_clip(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; if (PATH_RECT && PATH_N == 1) { memcpy(s->clip, PR, sizeof PR); memcpy(s->cm, s->m, sizeof s->m); s->hasClip = 1; x->sync = 0; apply(x); } else CLIP_IGN++; return JS_UNDEFINED; }   // sólo recortes rectangulares
static JSValue m_fillRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); nvgBeginPath(vg); nvgRect(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3]); paint_path(x, 0); return JS_UNDEFINED; }
static JSValue m_strokeRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); nvgBeginPath(vg); nvgRect(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3]); paint_path(x, 1); return JS_UNDEFINED; }
static JSValue m_clearRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); nvgGlobalCompositeBlendFunc(vg, NVG_ZERO, NVG_ZERO); nvgBeginPath(vg); nvgRect(vg, (float)a[0], (float)a[1], (float)a[2], (float)a[3]); nvgFillColor(vg, nvgRGBAf(0, 0, 0, 0)); nvgFill(vg); x->sync = 0; apply(x); return JS_UNDEFINED; }
static void setm(St *s, const double *m) { memcpy(s->m, m, sizeof s->m); }
static JSValue m_translate(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double a[2]; if (!nums(c, argc, argv, 2, a)) return JS_UNDEFINED; St *s = &x->st; s->m[4] += s->m[0] * a[0] + s->m[2] * a[1]; s->m[5] += s->m[1] * a[0] + s->m[3] * a[1]; x->sync = 0; return JS_UNDEFINED; }
static JSValue m_rotate(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double a[1]; if (!nums(c, argc, argv, 1, a)) return JS_UNDEFINED; St *s = &x->st; double cs = cos(a[0]), sn = sin(a[0]), m0 = s->m[0], m1 = s->m[1], m2 = s->m[2], m3 = s->m[3];
  s->m[0] = m0 * cs + m2 * sn; s->m[1] = m1 * cs + m3 * sn; s->m[2] = -m0 * sn + m2 * cs; s->m[3] = -m1 * sn + m3 * cs; x->sync = 0; return JS_UNDEFINED; }
static JSValue m_scale(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double a[2]; if (!nums(c, argc, argv, 2, a)) return JS_UNDEFINED; St *s = &x->st; s->m[0] *= a[0]; s->m[1] *= a[0]; s->m[2] *= a[1]; s->m[3] *= a[1]; x->sync = 0; return JS_UNDEFINED; }
static JSValue m_transform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double a[6]; if (!nums(c, argc, argv, 6, a)) return JS_UNDEFINED; St *s = &x->st; double *m = s->m, n[6];
  n[0] = m[0] * a[0] + m[2] * a[1]; n[1] = m[1] * a[0] + m[3] * a[1]; n[2] = m[0] * a[2] + m[2] * a[3]; n[3] = m[1] * a[2] + m[3] * a[3]; n[4] = m[0] * a[4] + m[2] * a[5] + m[4]; n[5] = m[1] * a[4] + m[3] * a[5] + m[5]; setm(s, n); x->sync = 0; return JS_UNDEFINED; }
static JSValue m_setTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double a[6];
  if (argc == 1 && JS_IsObject(argv[0])) { const char *k[6] = { "a", "b", "c", "d", "e", "f" }; for (int i = 0; i < 6; i++) { JSValue v = JS_GetPropertyStr(c, argv[0], k[i]); int bad = JS_ToFloat64(c, &a[i], v); JS_FreeValue(c, v); if (bad || !isfinite(a[i])) return JS_UNDEFINED; } }
  else if (!nums(c, argc, argv, 6, a)) return JS_UNDEFINED; setm(&x->st, a); x->sync = 0; return JS_UNDEFINED; }
static JSValue m_getTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; JSValue o = JS_NewObject(c); const char *k[6] = { "a", "b", "c", "d", "e", "f" }; for (int i = 0; i < 6; i++) JS_SetPropertyStr(c, o, k[i], JS_NewFloat64(c, x->st.m[i])); return o; }
static JSValue m_resetTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; double m[6] = { 1, 0, 0, 1, 0, 0 }; setm(&x->st, m); x->sync = 0; return JS_UNDEFINED; }
static JSValue m_nop(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { return JS_UNDEFINED; }
static JSValue m_drawImage(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3 || SKIP) return JS_UNDEFINED; JSValue sv = JS_GetPropertyStr(c, argv[0], "_cv"); Cv *src = JS_GetOpaque(sv, cv_cid); JS_FreeValue(c, sv); if (!src) return JS_UNDEFINED;
  int iw = src->fb ? src->w : src->iw, ih = src->fb ? src->h : src->ih; double sw = iw, sh = ih, sx = 0, sy = 0, dx, dy, dw, dh, a[8]; if (iw < 1 || ih < 1) return JS_UNDEFINED;
  if (argc >= 9) { if (!nums(c, argc - 1, argv + 1, 8, a)) return JS_UNDEFINED; sx = a[0]; sy = a[1]; sw = a[2]; sh = a[3]; dx = a[4]; dy = a[5]; dw = a[6]; dh = a[7]; }
  else if (argc >= 5) { if (!nums(c, argc - 1, argv + 1, 4, a)) return JS_UNDEFINED; dx = a[0]; dy = a[1]; dw = a[2]; dh = a[3]; } else { if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; dx = a[0]; dy = a[1]; dw = sw; dh = sh; }
  if (sw <= 0 || sh <= 0 || dw == 0 || dh == 0) return JS_UNDEFINED;
  if (src == x->cv) return JS_UNDEFINED;   // dibujar un canvas sobre sí mismo (no se puede leer y escribir la misma textura en GLES2)
  int img = cv_image(src, s->smooth); if (!img) return JS_UNDEFINED; double kx = dw / sw, ky = dh / sh;
  NVGpaint p = nvgImagePattern(vg, (float)(dx - sx * kx), (float)(dy - sy * ky), (float)(iw * kx), (float)(ih * ky), 0, img, 1.f);
  double _a = PROF ? gnow() : 0; nvgBeginPath(vg); nvgRect(vg, (float)dx, (float)dy, (float)dw, (float)dh); nvgFillPaint(vg, p); nvgFill(vg); if (PROF) { t_img += gnow() - _a; n_img++; } return JS_UNDEFINED; }
static JSValue m_fillText(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3 || SKIP) return JS_UNDEFINED; double a[2]; if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; const char *tx = JS_ToCString(c, argv[0]); if (!tx) return JS_UNDEFINED;
  if (s->fillG) { double mid = 0; for (int i = 0; i < s->fillG->n; i++) mid += s->fillG->c[i][3]; (void)mid; } nvgFillColor(vg, nvgRGBAf((float)s->fill[0], (float)s->fill[1], (float)s->fill[2], (float)s->fill[3])); nvgText(vg, (float)a[0], (float)a[1], tx, NULL); JS_FreeCString(c, tx); return JS_UNDEFINED; }
static JSValue m_measureText(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; const char *tx = argc ? JS_ToCString(c, argv[0]) : NULL; double w = 0; if (tx) { float b[4]; w = nvgTextBounds(vg, 0, 0, tx, NULL, b); JS_FreeCString(c, tx); } JSValue o = JS_NewObject(c); JS_SetPropertyStr(c, o, "width", JS_NewFloat64(c, w)); return o; }
static JSValue m_createPattern(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { return JS_NULL; }
static JSValue m_getImageData(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; double a[4]; if (!nums(c, argc, argv, 4, a)) return JS_NULL; int sx = (int)a[0], sy = (int)a[1], w = (int)a[2], h = (int)a[3]; if (w < 1 || h < 1) return JS_NULL;
  end_frame(); in_frame = 0; cur = NULL; curctx = NULL; Cv *cv = x->cv; nvgluBindFramebuffer(cv->fb); unsigned char *full = malloc((size_t)cv->w * cv->h * 4); glReadPixels(0, 0, cv->w, cv->h, GL_RGBA, GL_UNSIGNED_BYTE, full);
  uint8_t *buf = calloc((size_t)w * h, 4);
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { int X = sx + i, Y = sy + j; if (X < 0 || Y < 0 || X >= cv->w || Y >= cv->h) continue; unsigned char *p = full + ((size_t)(cv->h - 1 - Y) * cv->w + X) * 4; int A = p[3], R = p[0], G = p[1], B = p[2]; if (A && A < 255) { R = R * 255 / A; G = G * 255 / A; B = B * 255 / A; if (R > 255) R = 255; if (G > 255) G = 255; if (B > 255) B = 255; } uint8_t *o = buf + ((size_t)j * w + i) * 4; o[0] = R; o[1] = G; o[2] = B; o[3] = A; }
  free(full); nvgluBindFramebuffer(NULL);
  JSValue ab = JS_NewArrayBufferCopy(c, buf, (size_t)w * h * 4); free(buf); JSValue g = JS_GetGlobalObject(c), U = JS_GetPropertyStr(c, g, "Uint8ClampedArray"); JSValue arr = JS_CallConstructor(c, U, 1, &ab); JS_FreeValue(c, U); JS_FreeValue(c, g); JS_FreeValue(c, ab);
  JSValue o = JS_NewObject(c); JS_SetPropertyStr(c, o, "width", JS_NewInt32(c, w)); JS_SetPropertyStr(c, o, "height", JS_NewInt32(c, h)); JS_SetPropertyStr(c, o, "data", arr); return o; }
static JSValue m_putImageData(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3) return JS_UNDEFINED; double a[2]; if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; int dx = (int)a[0], dy = (int)a[1];
  JSValue wv = JS_GetPropertyStr(c, argv[0], "width"), hv = JS_GetPropertyStr(c, argv[0], "height"), dv = JS_GetPropertyStr(c, argv[0], "data"); int w, h; JS_ToInt32(c, &w, wv); JS_ToInt32(c, &h, hv); JS_FreeValue(c, wv); JS_FreeValue(c, hv);
  JSValue bv = JS_GetPropertyStr(c, dv, "buffer"); size_t sz; uint8_t *buf = JS_GetArrayBuffer(c, &sz, bv); JS_FreeValue(c, bv); JS_FreeValue(c, dv);
  if (buf && sz >= (size_t)w * h * 4) { Cv *cv = x->cv; end_frame(); in_frame = 0; cur = NULL; curctx = NULL; GLuint tex = cv->fb->texture; glBindTexture(GL_TEXTURE_2D, tex); unsigned char *rows = malloc((size_t)w * 4);
    for (int j = 0; j < h; j++) { int Y = cv->h - 1 - (dy + j); if (Y < 0 || Y >= cv->h || dx < 0 || dx + w > cv->w) continue; for (int i = 0; i < w; i++) { unsigned A = buf[((size_t)j * w + i) * 4 + 3]; rows[i * 4] = buf[((size_t)j * w + i) * 4] * A / 255; rows[i * 4 + 1] = buf[((size_t)j * w + i) * 4 + 1] * A / 255; rows[i * 4 + 2] = buf[((size_t)j * w + i) * 4 + 2] * A / 255; rows[i * 4 + 3] = A; } glTexSubImage2D(GL_TEXTURE_2D, 0, dx, Y, w, 1, GL_RGBA, GL_UNSIGNED_BYTE, rows); }
    free(rows); glBindTexture(GL_TEXTURE_2D, 0); }
  return JS_UNDEFINED; }
static void setstr(char *dst, size_t n, const char *v) { strncpy(dst, v, n - 1); dst[n - 1] = 0; }
static JSValue prop_get(JSContext *c, JSValueConst t, int magic) {
  Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; St *s = &x->st;
  switch (magic) { case 0: return s->fillG ? JS_NULL : JS_NewString(c, s->fillS); case 1: return s->strokeG ? JS_NULL : JS_NewString(c, s->strokeS); case 2: return JS_NewFloat64(c, s->alpha); case 3: return JS_NewString(c, s->compS); case 4: return JS_NewFloat64(c, s->lw);
    case 5: return JS_NewString(c, s->cap == 1 ? "round" : s->cap == 2 ? "square" : "butt"); case 6: return JS_NewString(c, s->join == 1 ? "round" : s->join == 2 ? "bevel" : "miter"); case 7: return JS_NewString(c, s->fontS);
    case 8: return JS_NewString(c, s->talign == 1 ? "center" : s->talign == 2 ? "right" : "left"); case 9: return JS_NewString(c, s->tbase == 1 ? "middle" : s->tbase == 2 ? "top" : s->tbase == 3 ? "bottom" : "alphabetic");
    case 10: return JS_NewBool(c, s->smooth); case 13: return JS_NewString(c, s->filterS); default: return JS_NewFloat64(c, 0); } }
static JSValue prop_set(JSContext *c, JSValueConst t, JSValueConst v, int magic) {
  Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; St *s = &x->st; double d; const char *str;
  switch (magic) {
    case 0: case 1: { int st = magic == 1; Grad **pp = st ? &s->strokeG : &s->fillG; double *col = st ? s->stroke : s->fill; Grad *g = JS_GetOpaque(v, grad_cid);
      if (g) { grad_unref(*pp); *pp = g; g->ref++; return JS_UNDEFINED; } str = JS_ToCString(c, v); if (!str) return JS_UNDEFINED; if (*pp) { grad_unref(*pp); *pp = NULL; } color(str, col); setstr(st ? s->strokeS : s->fillS, 64, str); JS_FreeCString(c, str); return JS_UNDEFINED; }
    case 2: if (!JS_ToFloat64(c, &d, v) && isfinite(d)) { s->alpha = d < 0 ? 0 : d > 1 ? 1 : d; x->sync = 0; } return JS_UNDEFINED;
    case 3: str = JS_ToCString(c, v); if (str) { s->comp = compcode(str); setstr(s->compS, 24, str); x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 4: if (!JS_ToFloat64(c, &d, v) && isfinite(d) && d > 0) { s->lw = d; x->sync = 0; } return JS_UNDEFINED;
    case 5: str = JS_ToCString(c, v); if (str) { s->cap = !strcmp(str, "round") ? 1 : !strcmp(str, "square") ? 2 : 0; x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 6: str = JS_ToCString(c, v); if (str) { s->join = !strcmp(str, "round") ? 1 : !strcmp(str, "bevel") ? 2 : 0; x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 7: str = JS_ToCString(c, v); if (str) { setstr(s->fontS, 96, str); const char *q = strstr(str, "px"); if (q) { const char *r = q; while (r > str && (isdigit((unsigned char)r[-1]) || r[-1] == '.')) r--; s->fsize = atof(r); } s->bold = strstr(str, "700") || strstr(str, "bold") || strstr(str, "800") || strstr(str, "600"); s->italic = strstr(str, "italic") != NULL; s->serif = (strstr(str, "serif") && !strstr(str, "sans-serif")) || strstr(str, "Serif") || strstr(str, "Georgia") || strstr(str, "Times"); x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 8: str = JS_ToCString(c, v); if (str) { s->talign = !strcmp(str, "center") ? 1 : (!strcmp(str, "right") || !strcmp(str, "end")) ? 2 : 0; x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 9: str = JS_ToCString(c, v); if (str) { s->tbase = !strcmp(str, "middle") ? 1 : !strcmp(str, "top") ? 2 : (!strcmp(str, "bottom") || !strcmp(str, "ideographic")) ? 3 : 0; x->sync = 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 10: s->smooth = JS_ToBool(c, v) > 0; return JS_UNDEFINED;
    case 13: str = JS_ToCString(c, v); if (str) { setstr(s->filterS, 48, str); JS_FreeCString(c, str); } return JS_UNDEFINED;
    default: return JS_UNDEFINED; } }

// ---------- imágenes ----------
static int b64v(int ch) { if (ch >= 'A' && ch <= 'Z') return ch - 'A'; if (ch >= 'a' && ch <= 'z') return ch - 'a' + 26; if (ch >= '0' && ch <= '9') return ch - '0' + 52; if (ch == '+') return 62; if (ch == '/') return 63; return -1; }
static JSValue wrap_raw(JSContext *c, unsigned char *raw, size_t n) {
  int img = nvgCreateImageMem(vg, 0, raw, (int)n); if (!img) { free(raw); return JS_NULL; } Cv *cv = calloc(1, sizeof *cv); cv->raw = raw; cv->rawn = n; cv->img_lin = img; nvgImageSize(vg, img, &cv->iw, &cv->ih); cv->w = cv->iw; cv->h = cv->ih; return cv_wrap(c, cv); }
static JSValue js_img_dataurl(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  size_t len; const char *s = JS_ToCStringLen(c, &len, argv[0]); if (!s) return JS_NULL; const char *comma = memchr(s, ',', len); if (!comma) { JS_FreeCString(c, s); return JS_NULL; }
  size_t bl = len - (comma + 1 - s); unsigned char *out = malloc(bl * 3 / 4 + 4); size_t o = 0; unsigned acc = 0; int bits = 0;
  for (const char *p = comma + 1; p < s + len; p++) { int v = b64v(*p); if (v < 0) continue; acc = (acc << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out[o++] = (acc >> bits) & 255; } } JS_FreeCString(c, s); return wrap_raw(c, out, o); }
static JSValue js_img_file(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { const char *p = JS_ToCString(c, argv[0]); if (!p) return JS_NULL; FILE *f = fopen(p, "rb"); JS_FreeCString(c, p); if (!f) return JS_NULL; fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET); unsigned char *b = malloc(n); size_t r = fread(b, 1, n, f); fclose(f); return wrap_raw(c, b, r); }
void gpu_shot(Cv *main, const char *path);
static JSValue js_cv_png(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Cv *cv = JS_GetOpaque(argv[0], cv_cid); const char *p = JS_ToCString(c, argv[1]); if (cv && p) gpu_shot(cv, p); if (p) JS_FreeCString(c, p); return JS_UNDEFINED; }

static double pt_ms[64]; static long pt_n[64]; static const char *pt_name[64];
static JSValue m_save_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_save(c, t, ac, av); double a = gnow(); JSValue r = m_save(c, t, ac, av); pt_ms[0] += gnow() - a; pt_n[0]++; pt_name[0] = "m_save"; return r; }
static JSValue m_restore_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_restore(c, t, ac, av); double a = gnow(); JSValue r = m_restore(c, t, ac, av); pt_ms[1] += gnow() - a; pt_n[1]++; pt_name[1] = "m_restore"; return r; }
static JSValue m_begin_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_begin(c, t, ac, av); double a = gnow(); JSValue r = m_begin(c, t, ac, av); pt_ms[2] += gnow() - a; pt_n[2]++; pt_name[2] = "m_begin"; return r; }
static JSValue m_close_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_close(c, t, ac, av); double a = gnow(); JSValue r = m_close(c, t, ac, av); pt_ms[3] += gnow() - a; pt_n[3]++; pt_name[3] = "m_close"; return r; }
static JSValue m_move_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_move(c, t, ac, av); double a = gnow(); JSValue r = m_move(c, t, ac, av); pt_ms[4] += gnow() - a; pt_n[4]++; pt_name[4] = "m_move"; return r; }
static JSValue m_line_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_line(c, t, ac, av); double a = gnow(); JSValue r = m_line(c, t, ac, av); pt_ms[5] += gnow() - a; pt_n[5]++; pt_name[5] = "m_line"; return r; }
static JSValue m_quad_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_quad(c, t, ac, av); double a = gnow(); JSValue r = m_quad(c, t, ac, av); pt_ms[6] += gnow() - a; pt_n[6]++; pt_name[6] = "m_quad"; return r; }
static JSValue m_bez_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_bez(c, t, ac, av); double a = gnow(); JSValue r = m_bez(c, t, ac, av); pt_ms[7] += gnow() - a; pt_n[7]++; pt_name[7] = "m_bez"; return r; }
static JSValue m_arc_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_arc(c, t, ac, av); double a = gnow(); JSValue r = m_arc(c, t, ac, av); pt_ms[8] += gnow() - a; pt_n[8]++; pt_name[8] = "m_arc"; return r; }
static JSValue m_ellipse_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_ellipse(c, t, ac, av); double a = gnow(); JSValue r = m_ellipse(c, t, ac, av); pt_ms[9] += gnow() - a; pt_n[9]++; pt_name[9] = "m_ellipse"; return r; }
static JSValue m_rect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_rect(c, t, ac, av); double a = gnow(); JSValue r = m_rect(c, t, ac, av); pt_ms[10] += gnow() - a; pt_n[10]++; pt_name[10] = "m_rect"; return r; }
static JSValue m_fill_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_fill(c, t, ac, av); double a = gnow(); JSValue r = m_fill(c, t, ac, av); pt_ms[11] += gnow() - a; pt_n[11]++; pt_name[11] = "m_fill"; return r; }
static JSValue m_stroke_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_stroke(c, t, ac, av); double a = gnow(); JSValue r = m_stroke(c, t, ac, av); pt_ms[12] += gnow() - a; pt_n[12]++; pt_name[12] = "m_stroke"; return r; }
static JSValue m_clip_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_clip(c, t, ac, av); double a = gnow(); JSValue r = m_clip(c, t, ac, av); pt_ms[13] += gnow() - a; pt_n[13]++; pt_name[13] = "m_clip"; return r; }
static JSValue m_fillRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_fillRect(c, t, ac, av); double a = gnow(); JSValue r = m_fillRect(c, t, ac, av); pt_ms[14] += gnow() - a; pt_n[14]++; pt_name[14] = "m_fillRect"; return r; }
static JSValue m_strokeRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_strokeRect(c, t, ac, av); double a = gnow(); JSValue r = m_strokeRect(c, t, ac, av); pt_ms[15] += gnow() - a; pt_n[15]++; pt_name[15] = "m_strokeRect"; return r; }
static JSValue m_clearRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_clearRect(c, t, ac, av); double a = gnow(); JSValue r = m_clearRect(c, t, ac, av); pt_ms[16] += gnow() - a; pt_n[16]++; pt_name[16] = "m_clearRect"; return r; }
static JSValue m_translate_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_translate(c, t, ac, av); double a = gnow(); JSValue r = m_translate(c, t, ac, av); pt_ms[17] += gnow() - a; pt_n[17]++; pt_name[17] = "m_translate"; return r; }
static JSValue m_rotate_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_rotate(c, t, ac, av); double a = gnow(); JSValue r = m_rotate(c, t, ac, av); pt_ms[18] += gnow() - a; pt_n[18]++; pt_name[18] = "m_rotate"; return r; }
static JSValue m_scale_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_scale(c, t, ac, av); double a = gnow(); JSValue r = m_scale(c, t, ac, av); pt_ms[19] += gnow() - a; pt_n[19]++; pt_name[19] = "m_scale"; return r; }
static JSValue m_transform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_transform(c, t, ac, av); double a = gnow(); JSValue r = m_transform(c, t, ac, av); pt_ms[20] += gnow() - a; pt_n[20]++; pt_name[20] = "m_transform"; return r; }
static JSValue m_setTransform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_setTransform(c, t, ac, av); double a = gnow(); JSValue r = m_setTransform(c, t, ac, av); pt_ms[21] += gnow() - a; pt_n[21]++; pt_name[21] = "m_setTransform"; return r; }
static JSValue m_resetTransform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_resetTransform(c, t, ac, av); double a = gnow(); JSValue r = m_resetTransform(c, t, ac, av); pt_ms[22] += gnow() - a; pt_n[22]++; pt_name[22] = "m_resetTransform"; return r; }
static JSValue m_drawImage_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_drawImage(c, t, ac, av); double a = gnow(); JSValue r = m_drawImage(c, t, ac, av); pt_ms[23] += gnow() - a; pt_n[23]++; pt_name[23] = "m_drawImage"; return r; }
static JSValue m_fillText_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_fillText(c, t, ac, av); double a = gnow(); JSValue r = m_fillText(c, t, ac, av); pt_ms[24] += gnow() - a; pt_n[24]++; pt_name[24] = "m_fillText"; return r; }
static JSValue m_measureText_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return m_measureText(c, t, ac, av); double a = gnow(); JSValue r = m_measureText(c, t, ac, av); pt_ms[25] += gnow() - a; pt_n[25]++; pt_name[25] = "m_measureText"; return r; }
static JSValue js_lin_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return js_lin(c, t, ac, av); double a = gnow(); JSValue r = js_lin(c, t, ac, av); pt_ms[26] += gnow() - a; pt_n[26]++; pt_name[26] = "js_lin"; return r; }
static JSValue js_rad_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!PROF) return js_rad(c, t, ac, av); double a = gnow(); JSValue r = js_rad(c, t, ac, av); pt_ms[27] += gnow() - a; pt_n[27]++; pt_name[27] = "js_rad"; return r; }
static JSValue pg_P(JSContext *c, JSValueConst t, int m) { if (!PROF) return prop_get(c, t, m); double a = gnow(); JSValue r = prop_get(c, t, m); pt_ms[60] += gnow() - a; pt_n[60]++; pt_name[60] = "getter"; return r; }
static JSValue ps_P(JSContext *c, JSValueConst t, JSValueConst v, int m) { if (!PROF) return prop_set(c, t, v, m); double a = gnow(); JSValue r = prop_set(c, t, v, m); pt_ms[61] += gnow() - a; pt_n[61]++; pt_name[61] = "setter"; return r; }
static void prof_methods_dump(double f) { for (int i = 0; i < 64; i++) if (pt_n[i] && pt_ms[i] / f > 0.1) fprintf(stderr, "      nativo %-14s %6.2f ms/cuadro (%ld llamadas)\n", pt_name[i], pt_ms[i] / f, (long)(pt_n[i] / f)); memset(pt_ms, 0, sizeof pt_ms); memset(pt_n, 0, sizeof pt_n); }
static const JSCFunctionListEntry ctx_methods[] = {
  JS_CFUNC_DEF("save", 0, m_save_P), JS_CFUNC_DEF("restore", 0, m_restore_P), JS_CFUNC_DEF("beginPath", 0, m_begin_P), JS_CFUNC_DEF("closePath", 0, m_close_P), JS_CFUNC_DEF("moveTo", 2, m_move_P), JS_CFUNC_DEF("lineTo", 2, m_line_P),
  JS_CFUNC_DEF("quadraticCurveTo", 4, m_quad_P), JS_CFUNC_DEF("bezierCurveTo", 6, m_bez_P), JS_CFUNC_DEF("arc", 5, m_arc_P), JS_CFUNC_DEF("ellipse", 7, m_ellipse_P), JS_CFUNC_DEF("rect", 4, m_rect_P), JS_CFUNC_DEF("fill", 0, m_fill_P), JS_CFUNC_DEF("stroke", 0, m_stroke_P),
  JS_CFUNC_DEF("clip", 0, m_clip_P), JS_CFUNC_DEF("fillRect", 4, m_fillRect_P), JS_CFUNC_DEF("strokeRect", 4, m_strokeRect_P), JS_CFUNC_DEF("clearRect", 4, m_clearRect_P), JS_CFUNC_DEF("translate", 2, m_translate_P), JS_CFUNC_DEF("rotate", 1, m_rotate_P),
  JS_CFUNC_DEF("scale", 2, m_scale_P), JS_CFUNC_DEF("transform", 6, m_transform_P), JS_CFUNC_DEF("setTransform", 6, m_setTransform_P), JS_CFUNC_DEF("getTransform", 0, m_getTransform), JS_CFUNC_DEF("resetTransform", 0, m_resetTransform_P), JS_CFUNC_DEF("setLineDash", 1, m_nop),
  JS_CFUNC_DEF("drawImage", 3, m_drawImage_P), JS_CFUNC_DEF("fillText", 3, m_fillText_P), JS_CFUNC_DEF("strokeText", 3, m_nop), JS_CFUNC_DEF("measureText", 1, m_measureText_P), JS_CFUNC_DEF("createLinearGradient", 4, js_lin_P), JS_CFUNC_DEF("createRadialGradient", 6, js_rad_P),
  JS_CFUNC_DEF("createPattern", 2, m_createPattern), JS_CFUNC_DEF("getImageData", 4, m_getImageData), JS_CFUNC_DEF("putImageData", 3, m_putImageData),
  JS_CGETSET_MAGIC_DEF("fillStyle", pg_P, ps_P, 0), JS_CGETSET_MAGIC_DEF("strokeStyle", pg_P, ps_P, 1), JS_CGETSET_MAGIC_DEF("globalAlpha", pg_P, ps_P, 2), JS_CGETSET_MAGIC_DEF("globalCompositeOperation", pg_P, ps_P, 3),
  JS_CGETSET_MAGIC_DEF("lineWidth", pg_P, ps_P, 4), JS_CGETSET_MAGIC_DEF("lineCap", pg_P, ps_P, 5), JS_CGETSET_MAGIC_DEF("lineJoin", pg_P, ps_P, 6), JS_CGETSET_MAGIC_DEF("font", pg_P, ps_P, 7),
  JS_CGETSET_MAGIC_DEF("textAlign", pg_P, ps_P, 8), JS_CGETSET_MAGIC_DEF("textBaseline", pg_P, ps_P, 9), JS_CGETSET_MAGIC_DEF("imageSmoothingEnabled", pg_P, ps_P, 10), JS_CGETSET_MAGIC_DEF("filter", pg_P, ps_P, 13),
  JS_CGETSET_MAGIC_DEF("shadowBlur", pg_P, ps_P, 11), JS_CGETSET_MAGIC_DEF("shadowColor", pg_P, ps_P, 12), JS_CGETSET_MAGIC_DEF("miterLimit", pg_P, ps_P, 14),
};
static const char *font_paths[][2] = { {"sans", "DejaVuSans.ttf"}, {"sansb", "DejaVuSans-Bold.ttf"}, {"serif", "DejaVuSerif.ttf"}, {"serifb", "DejaVuSerif-Bold.ttf"}, {0, 0} };
void gpu_init(NVGcontext *ctxvg, const char *root) {
  vg = ctxvg; static const char *dirs[] = { "/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/dejavu/", "/usr/share/fonts/TTF/", NULL }; char p[600];
  for (int i = 0; font_paths[i][0]; i++) { int ok = 0; snprintf(p, sizeof p, "%s/fonts/%s", root, font_paths[i][1]); if (nvgCreateFont(vg, font_paths[i][0], p) >= 0) ok = 1; for (int d = 0; !ok && dirs[d]; d++) { snprintf(p, sizeof p, "%s%s", dirs[d], font_paths[i][1]); if (nvgCreateFont(vg, font_paths[i][0], p) >= 0) ok = 1; } if (!ok) fprintf(stderr, "sin fuente %s\n", font_paths[i][1]); }
}
void canvas_init(JSContext *c) {
  JSRuntime *rt = JS_GetRuntime(c);
  JS_NewClassID(rt, &cv_cid); JS_NewClass(rt, cv_cid, &cv_def); JS_NewClassID(rt, &ctx_cid); JS_NewClass(rt, ctx_cid, &ctx_def); JS_NewClassID(rt, &grad_cid); JS_NewClass(rt, grad_cid, &grad_def);
  JSValue proto = JS_NewObject(c); JS_SetPropertyFunctionList(c, proto, ctx_methods, sizeof ctx_methods / sizeof *ctx_methods); JS_SetClassProto(c, ctx_cid, proto);
  JSValue g = JS_GetGlobalObject(c);
  JS_SetPropertyStr(c, g, "__cv_new", JS_NewCFunction(c, js_cv_new, "__cv_new", 2)); JS_SetPropertyStr(c, g, "__cv_resize", JS_NewCFunction(c, js_cv_resize, "__cv_resize", 3)); JS_SetPropertyStr(c, g, "__cv_size", JS_NewCFunction(c, js_cv_size, "__cv_size", 1));
  JS_SetPropertyStr(c, g, "__cv_getctx", JS_NewCFunction(c, js_getctx, "__cv_getctx", 1)); JS_SetPropertyStr(c, g, "__img_dataurl", JS_NewCFunction(c, js_img_dataurl, "__img_dataurl", 1)); JS_SetPropertyStr(c, g, "__cv_png", JS_NewCFunction(c, js_cv_png, "__cv_png", 2)); JS_SetPropertyStr(c, g, "__img_file", JS_NewCFunction(c, js_img_file, "__img_file", 1));
  JS_FreeValue(c, g); }
// ---------- fin de cuadro y presentación ----------
static void flush_deferred(void) { for (int i = 0; i < npend; i++) nvgDeleteImage(vg, pend_img[i]); npend = 0; for (int i = 0; i < npfb; i++) nvgluDeleteFramebuffer(pend_fb[i]); npfb = 0; }
void gpu_present(Cv *main, int ww, int wh) {
  if (in_frame) { end_frame(); in_frame = 0; cur = NULL; curctx = NULL; }
  nvgluBindFramebuffer(NULL); glViewport(0, 0, ww, wh); glClearColor(0, 0, 0, 1); glClear(GL_COLOR_BUFFER_BIT | GL_STENCIL_BUFFER_BIT);
  if (main && main->fb) { double sc = fmin((double)ww / main->w, (double)wh / main->h), dw = main->w * sc, dh = main->h * sc, dx = (ww - dw) / 2, dy = (wh - dh) / 2;
    nvgBeginFrame(vg, (float)ww, (float)wh, 1.f); NVGpaint p = nvgImagePattern(vg, (float)dx, (float)dy, (float)dw, (float)dh, 0, main->fb->image, 1.f); nvgBeginPath(vg); nvgRect(vg, (float)dx, (float)dy, (float)dw, (float)dh); nvgFillPaint(vg, p); nvgFill(vg); nvgEndFrame(vg); }
  flush_deferred(); frame_no++; }
void gpu_shot(Cv *main, const char *path) { if (!main || !main->fb) return; if (in_frame) { end_frame(); in_frame = 0; cur = NULL; curctx = NULL; } nvgluBindFramebuffer(main->fb); unsigned char *px = malloc((size_t)main->w * main->h * 4); glReadPixels(0, 0, main->w, main->h, GL_RGBA, GL_UNSIGNED_BYTE, px); nvgluBindFramebuffer(NULL);
  FILE *f = fopen(path, "wb"); if (f) { fprintf(f, "P6\n%d %d\n255\n", main->w, main->h); for (int y = main->h - 1; y >= 0; y--) for (int x = 0; x < main->w; x++) { unsigned char *p = px + ((size_t)y * main->w + x) * 4; fwrite(p, 1, 3, f); } fclose(f); } free(px); }
void canvas_set_filter(int mode) { (void)mode; } void canvas_set_lite(int v) { (void)v; } void canvas_prof(int on) { PROF = on; } void canvas_set_nocv(int v) { (void)v; } void canvas_prof_dump(double f) { if (!PROF || f < 1) return; fprintf(stderr, "    GPU/NanoVG: formas %.1f ms (%ld/cuadro) · drawImage %.1f ms (%ld) · EndFrame(envío a la GPU) %.1f ms (%ld) · apply %.1f ms\n", t_paint / f, (long)(n_paint / f), t_img / f, (long)(n_img / f), t_end / f, (long)(n_end / f), t_apply / f); prof_methods_dump(f); t_paint = t_end = t_img = t_apply = 0; n_paint = n_end = n_img = n_apply = 0; }
