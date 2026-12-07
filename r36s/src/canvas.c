// Canvas 2D sobre Cairo para QuickJS: lo mínimo que usa Sasurai (ver tools/r36s-bench y docs/r36s-viabilidad.md).
#include "quickjs.h"
#include <cairo.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <time.h>
#include "canvas.h"

static JSClassID cv_cid, ctx_cid, grad_cid;
typedef struct Ctx Ctx;
struct Cv { cairo_surface_t *surf; int w, h; Ctx *ctx; };
typedef struct { double fill[4], stroke[4]; cairo_pattern_t *fillP, *strokeP; double alpha, lw; int comp, cap, join, smooth, talign, tbase, bold, italic, serif; double fsize; char compS[24], fontS[96], fillS[64], strokeS[64], filterS[48]; } St;
struct Ctx { cairo_t *cr; Cv *cv; St st; St stack[64]; int sp; JSValue canvas; };

// ---------- colores CSS ----------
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
    double h = fmod(v[0], 360) / 360, s = v[1], l = v[2], q = l < .5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
    o[0] = hue2(pp, q, h + 1. / 3); o[1] = hue2(pp, q, h); o[2] = hue2(pp, q, h - 1. / 3); o[3] = v[3]; return; }
  if (!strcmp(c, "transparent")) { o[3] = 0; return; }
  for (const Named *n = NAMES; n->n; n++) if (!strcasecmp(c, n->n)) { o[0] = ((n->v >> 16) & 255) / 255.; o[1] = ((n->v >> 8) & 255) / 255.; o[2] = (n->v & 255) / 255.; return; }
}
static int opcode(const char *s) {   // devuelve operador cairo + 1
  static const struct { const char *n; int op; } T[] = { {"source-over",CAIRO_OPERATOR_OVER},{"lighter",CAIRO_OPERATOR_ADD},{"destination-out",CAIRO_OPERATOR_DEST_OUT},{"multiply",CAIRO_OPERATOR_MULTIPLY},{"overlay",CAIRO_OPERATOR_OVERLAY},{"soft-light",CAIRO_OPERATOR_SOFT_LIGHT},{"hard-light",CAIRO_OPERATOR_HARD_LIGHT},{"copy",CAIRO_OPERATOR_SOURCE},{"source-atop",CAIRO_OPERATOR_ATOP},{"screen",CAIRO_OPERATOR_SCREEN},{"destination-over",CAIRO_OPERATOR_DEST_OVER},{"destination-in",CAIRO_OPERATOR_DEST_IN},{"source-in",CAIRO_OPERATOR_IN},{"source-out",CAIRO_OPERATOR_OUT},{"destination-atop",CAIRO_OPERATOR_DEST_ATOP},{"xor",CAIRO_OPERATOR_XOR},{"darken",CAIRO_OPERATOR_DARKEN},{"lighten",CAIRO_OPERATOR_LIGHTEN},{"color-dodge",CAIRO_OPERATOR_COLOR_DODGE},{"color-burn",CAIRO_OPERATOR_COLOR_BURN},{"difference",CAIRO_OPERATOR_DIFFERENCE},{"exclusion",CAIRO_OPERATOR_EXCLUSION},{"hue",CAIRO_OPERATOR_HSL_HUE},{"saturation",CAIRO_OPERATOR_HSL_SATURATION},{"color",CAIRO_OPERATOR_HSL_COLOR},{"luminosity",CAIRO_OPERATOR_HSL_LUMINOSITY},{0,0} };
  for (int i = 0; T[i].n; i++) if (!strcmp(s, T[i].n)) return T[i].op + 1; return CAIRO_OPERATOR_OVER + 1; }

// ---------- Cv ----------
static void cv_make_ctx(Cv *cv);
static void cv_free(JSRuntime *rt, JSValue v) { Cv *cv = JS_GetOpaque(v, cv_cid); if (!cv) return; if (cv->ctx) { Ctx *c = cv->ctx; if (c->cr) cairo_destroy(c->cr); c->cr = NULL; c->cv = NULL; } if (cv->surf) cairo_surface_destroy(cv->surf); free(cv); }
static JSClassDef cv_def = { "Cv", .finalizer = cv_free };
Cv *cv_from_js(JSContext *c, JSValueConst v) { return JS_GetOpaque(v, cv_cid); }
cairo_surface_t *cv_surface(Cv *cv) { return cv ? cv->surf : NULL; }
int cv_width(Cv *cv) { return cv ? cv->w : 0; } int cv_height(Cv *cv) { return cv ? cv->h : 0; }
static Cv *cv_alloc(int w, int h) { if (w < 1) w = 1; if (h < 1) h = 1; if ((long)w * h > 40000000) return NULL; Cv *cv = calloc(1, sizeof *cv); cv->w = w; cv->h = h; cv->surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, w, h); return cv; }
static JSValue cv_wrap(JSContext *c, Cv *cv) { JSValue o = JS_NewObjectClass(c, cv_cid); JS_SetOpaque(o, cv); return o; }
static JSValue js_cv_new(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { int w = 300, h = 150; if (argc > 0) JS_ToInt32(c, &w, argv[0]); if (argc > 1) JS_ToInt32(c, &h, argv[1]); Cv *cv = cv_alloc(w, h); if (!cv) return JS_NULL; return cv_wrap(c, cv); }
static void st_reset(St *s) { memset(s, 0, sizeof *s); s->fill[3] = s->stroke[3] = 1; s->alpha = 1; s->lw = 1; s->smooth = 1; s->fsize = 10; s->comp = 0; strcpy(s->compS, "source-over"); strcpy(s->fontS, "10px sans-serif"); strcpy(s->fillS, "#000000"); strcpy(s->strokeS, "#000000"); strcpy(s->filterS, "none"); s->serif = 0; }
static void st_unref(St *s) { if (s->fillP) cairo_pattern_destroy(s->fillP); if (s->strokeP) cairo_pattern_destroy(s->strokeP); s->fillP = s->strokeP = NULL; }
static void st_ref(St *s) { if (s->fillP) cairo_pattern_reference(s->fillP); if (s->strokeP) cairo_pattern_reference(s->strokeP); }
static JSValue js_cv_resize(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  Cv *cv = JS_GetOpaque(argv[0], cv_cid); if (!cv) return JS_UNDEFINED; int w, h; JS_ToInt32(c, &w, argv[1]); JS_ToInt32(c, &h, argv[2]); if (w < 1) w = 1; if (h < 1) h = 1; if ((long)w * h > 40000000) return JS_UNDEFINED;
  if (cv->ctx && cv->ctx->cr) { cairo_destroy(cv->ctx->cr); cv->ctx->cr = NULL; }
  cairo_surface_destroy(cv->surf); cv->w = w; cv->h = h; cv->surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, w, h);
  if (cv->ctx) { Ctx *x = cv->ctx; x->cr = cairo_create(cv->surf); while (x->sp > 0) { st_unref(&x->stack[--x->sp]); } st_unref(&x->st); st_reset(&x->st); }   // al redimensionar se reinicia el estado
  return JS_UNDEFINED; }
static JSValue js_cv_size(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Cv *cv = JS_GetOpaque(argv[0], cv_cid); JSValue a = JS_NewArray(c); if (cv) { JS_SetPropertyUint32(c, a, 0, JS_NewInt32(c, cv->w)); JS_SetPropertyUint32(c, a, 1, JS_NewInt32(c, cv->h)); } return a; }

// ---------- gradiente ----------
static void grad_free(JSRuntime *rt, JSValue v) { cairo_pattern_t *p = JS_GetOpaque(v, grad_cid); if (p) cairo_pattern_destroy(p); }
static JSClassDef grad_def = { "CanvasGradient", .finalizer = grad_free };
static JSValue js_grad_stop(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  cairo_pattern_t *p = JS_GetOpaque2(c, t, grad_cid); if (!p || argc < 2) return JS_UNDEFINED; double off; JS_ToFloat64(c, &off, argv[0]); const char *s = JS_ToCString(c, argv[1]); double col[4]; color(s ? s : "#000", col); if (s) JS_FreeCString(c, s);
  if (!isfinite(off)) return JS_UNDEFINED; if (off < 0) off = 0; if (off > 1) off = 1; cairo_pattern_add_color_stop_rgba(p, off, col[0], col[1], col[2], col[3]); return JS_UNDEFINED; }
static int nums(JSContext *c, int argc, JSValueConst *argv, int n, double *a) { if (argc < n) return 0; for (int i = 0; i < n; i++) { if (JS_ToFloat64(c, &a[i], argv[i])) return 0; if (!isfinite(a[i])) return 0; } return 1; }
static JSValue newgrad(JSContext *c, cairo_pattern_t *p) { JSValue o = JS_NewObjectClass(c, grad_cid); JS_SetOpaque(o, p); JS_SetPropertyStr(c, o, "addColorStop", JS_NewCFunction(c, js_grad_stop, "addColorStop", 2)); return o; }
static JSValue js_lin(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { double a[4]; if (!nums(c, argc, argv, 4, a)) return JS_NULL; return newgrad(c, cairo_pattern_create_linear(a[0], a[1], a[2], a[3])); }
static JSValue js_rad(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { double a[6]; if (!nums(c, argc, argv, 6, a) || a[2] < 0 || a[5] < 0) return JS_NULL; return newgrad(c, cairo_pattern_create_radial(a[0], a[1], a[2], a[3], a[4], a[5])); }

// ---------- contexto ----------
static void ctx_free(JSRuntime *rt, JSValue v) { Ctx *x = JS_GetOpaque(v, ctx_cid); if (!x) return; if (x->cv) x->cv->ctx = NULL; if (x->cr) cairo_destroy(x->cr); st_unref(&x->st); for (int i = 0; i < x->sp; i++) st_unref(&x->stack[i]); free(x); }
static JSClassDef ctx_def = { "CanvasRenderingContext2D", .finalizer = ctx_free };
#define CTX Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x || !x->cr) return JS_UNDEFINED; cairo_t *cr = x->cr; St *s = &x->st; (void)cr; (void)s
#define N(n) double a[12]; if (!nums(c, argc, argv, n, a)) return JS_UNDEFINED
static void setcomp(Ctx *x, cairo_t *cr) { cairo_set_operator(cr, x->st.comp ? (cairo_operator_t)(x->st.comp - 1) : CAIRO_OPERATOR_OVER); }
static JSValue js_getctx(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  Cv *cv = JS_GetOpaque(argv[0], cv_cid); if (!cv) return JS_NULL; if (cv->ctx) return JS_NULL;   // la JS cachea el contexto
  Ctx *x = calloc(1, sizeof *x); x->cv = cv; x->cr = cairo_create(cv->surf); st_reset(&x->st); x->canvas = JS_UNDEFINED; cv->ctx = x; JSValue o = JS_NewObjectClass(c, ctx_cid); JS_SetOpaque(o, x); return o; }
static JSValue m_save(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; if (x->sp < 63) { cairo_save(cr); x->stack[x->sp] = *s; st_ref(&x->stack[x->sp]); x->sp++; } return JS_UNDEFINED; }
static JSValue m_restore(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; if (x->sp > 0) { cairo_restore(cr); st_unref(s); *s = x->stack[--x->sp]; } return JS_UNDEFINED; }
static JSValue m_begin(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; cairo_new_path(cr); return JS_UNDEFINED; }
static JSValue m_close(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; cairo_close_path(cr); return JS_UNDEFINED; }
static JSValue m_move(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(2); cairo_move_to(cr, a[0], a[1]); return JS_UNDEFINED; }
static JSValue m_line(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(2); if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0], a[1]); else cairo_line_to(cr, a[0], a[1]); return JS_UNDEFINED; }
static JSValue m_quad(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0], a[1]); double x0, y0; cairo_get_current_point(cr, &x0, &y0); cairo_curve_to(cr, x0 + 2. / 3 * (a[0] - x0), y0 + 2. / 3 * (a[1] - y0), a[2] + 2. / 3 * (a[0] - a[2]), a[3] + 2. / 3 * (a[1] - a[3]), a[2], a[3]); return JS_UNDEFINED; }
static JSValue m_bez(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(6); if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0], a[1]); cairo_curve_to(cr, a[0], a[1], a[2], a[3], a[4], a[5]); return JS_UNDEFINED; }
static JSValue m_arc(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(5); int acw = argc > 5 && JS_ToBool(c, argv[5]) > 0; if (a[2] < 0) return JS_UNDEFINED; if (acw) cairo_arc_negative(cr, a[0], a[1], a[2], a[3], a[4]); else cairo_arc(cr, a[0], a[1], a[2], a[3], a[4]); return JS_UNDEFINED; }
static JSValue m_ellipse(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(7); int acw = argc > 7 && JS_ToBool(c, argv[7]) > 0; if (a[2] < 0 || a[3] < 0) return JS_UNDEFINED; cairo_matrix_t m; cairo_get_matrix(cr, &m); cairo_translate(cr, a[0], a[1]); cairo_rotate(cr, a[4]); cairo_scale(cr, a[2] ? a[2] : 1e-6, a[3] ? a[3] : 1e-6); if (acw) cairo_arc_negative(cr, 0, 0, 1, a[5], a[6]); else cairo_arc(cr, 0, 0, 1, a[5], a[6]); cairo_set_matrix(cr, &m); return JS_UNDEFINED; }
static JSValue m_rect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); cairo_rectangle(cr, a[0], a[1], a[2], a[3]); return JS_UNDEFINED; }
static double comp_ms[64]; static long comp_n[64];
static void paintpath_inner(Ctx *x, int stroke);
static void paintpath(Ctx *x, int stroke) { extern int prof_on_g; if (!prof_on_g) { paintpath_inner(x, stroke); return; } struct timespec t0, t1; clock_gettime(CLOCK_MONOTONIC, &t0); paintpath_inner(x, stroke); clock_gettime(CLOCK_MONOTONIC, &t1); int k = x->st.comp & 63; comp_ms[k] += (t1.tv_sec - t0.tv_sec) * 1e3 + (t1.tv_nsec - t0.tv_nsec) / 1e6; comp_n[k]++; }
static int LITE = 0; void canvas_set_lite(int v) { LITE = v; }
static void paintpath_inner(Ctx *x, int stroke) {
  if (LITE && (x->st.comp - 1 == CAIRO_OPERATOR_OVERLAY || x->st.comp - 1 == CAIRO_OPERATOR_SOFT_LIGHT || x->st.comp - 1 == CAIRO_OPERATOR_HARD_LIGHT)) return;   // etapas de etalonaje a pantalla completa: carísimas en Cairo
  cairo_t *cr = x->cr; St *s = &x->st; double *col = stroke ? s->stroke : s->fill; cairo_pattern_t *p = stroke ? s->strokeP : s->fillP; setcomp(x, cr);
  if (stroke) { cairo_set_line_width(cr, s->lw); cairo_set_line_cap(cr, (cairo_line_cap_t)s->cap); cairo_set_line_join(cr, (cairo_line_join_t)s->join); }
  if (!p) { if (col[3] * s->alpha <= 0 && x->st.comp == 0) return; cairo_set_source_rgba(cr, col[0], col[1], col[2], col[3] * s->alpha); if (stroke) cairo_stroke_preserve(cr); else cairo_fill_preserve(cr); }
  else if (stroke) { cairo_set_source(cr, p); cairo_stroke_preserve(cr); }
  else { cairo_save(cr); cairo_clip_preserve(cr); cairo_set_source(cr, p); cairo_paint_with_alpha(cr, s->alpha); cairo_restore(cr); } }
static JSValue m_fill(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; paintpath(x, 0); return JS_UNDEFINED; }
static JSValue m_stroke(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; paintpath(x, 1); return JS_UNDEFINED; }
static JSValue m_clip(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; cairo_clip(cr); return JS_UNDEFINED; }
static JSValue m_fillRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); cairo_path_t *keep = cairo_copy_path(cr); cairo_new_path(cr); cairo_rectangle(cr, a[0], a[1], a[2], a[3]); paintpath(x, 0); cairo_new_path(cr); cairo_append_path(cr, keep); cairo_path_destroy(keep); return JS_UNDEFINED; }
static JSValue m_strokeRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); cairo_path_t *keep = cairo_copy_path(cr); cairo_new_path(cr); cairo_rectangle(cr, a[0], a[1], a[2], a[3]); paintpath(x, 1); cairo_new_path(cr); cairo_append_path(cr, keep); cairo_path_destroy(keep); return JS_UNDEFINED; }
static JSValue m_clearRect(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(4); cairo_save(cr); cairo_set_operator(cr, CAIRO_OPERATOR_CLEAR); cairo_rectangle(cr, a[0], a[1], a[2], a[3]); cairo_fill(cr); cairo_restore(cr); return JS_UNDEFINED; }
static JSValue m_translate(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(2); cairo_translate(cr, a[0], a[1]); return JS_UNDEFINED; }
static JSValue m_rotate(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(1); cairo_rotate(cr, a[0]); return JS_UNDEFINED; }
static JSValue m_scale(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(2); if (a[0] == 0 || a[1] == 0) return JS_UNDEFINED; cairo_scale(cr, a[0], a[1]); return JS_UNDEFINED; }
static JSValue m_transform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; N(6); cairo_matrix_t m; cairo_matrix_init(&m, a[0], a[1], a[2], a[3], a[4], a[5]); if (cairo_matrix_invert(&(cairo_matrix_t){m.xx,m.yx,m.xy,m.yy,m.x0,m.y0})) return JS_UNDEFINED; cairo_transform(cr, &m); return JS_UNDEFINED; }
static JSValue m_getTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; cairo_matrix_t m; cairo_get_matrix(cr, &m); JSValue o = JS_NewObject(c); const char *k[6] = { "a", "b", "c", "d", "e", "f" }; double v[6] = { m.xx, m.yx, m.xy, m.yy, m.x0, m.y0 }; for (int i = 0; i < 6; i++) JS_SetPropertyStr(c, o, k[i], JS_NewFloat64(c, v[i])); return o; }
static JSValue m_setTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; double a[6];
  if (argc == 1 && JS_IsObject(argv[0])) { const char *k[6] = { "a", "b", "c", "d", "e", "f" }; for (int i = 0; i < 6; i++) { JSValue v = JS_GetPropertyStr(c, argv[0], k[i]); int bad = JS_ToFloat64(c, &a[i], v); JS_FreeValue(c, v); if (bad || !isfinite(a[i])) return JS_UNDEFINED; } }
  else if (!nums(c, argc, argv, 6, a)) return JS_UNDEFINED; cairo_matrix_t m, tmp; cairo_matrix_init(&m, a[0], a[1], a[2], a[3], a[4], a[5]); tmp = m; if (cairo_matrix_invert(&tmp)) return JS_UNDEFINED; cairo_set_matrix(cr, &m); return JS_UNDEFINED; }
static JSValue m_resetTransform(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { CTX; cairo_identity_matrix(cr); return JS_UNDEFINED; }
static JSValue m_setLineDash(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { return JS_UNDEFINED; }
static cairo_filter_t FILTER_MODE = CAIRO_FILTER_BILINEAR;
void canvas_set_filter(int mode) { FILTER_MODE = mode == 0 ? CAIRO_FILTER_FAST : mode == 1 ? CAIRO_FILTER_BILINEAR : CAIRO_FILTER_GOOD; }
static JSValue m_drawImage(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3) return JS_UNDEFINED; JSValue sv = JS_GetPropertyStr(c, argv[0], "_cv"); Cv *src = JS_GetOpaque(sv, cv_cid); JS_FreeValue(c, sv); if (!src || !src->surf) return JS_UNDEFINED;
  double sw = src->w, sh = src->h, sx = 0, sy = 0, dx, dy, dw, dh, a[8];
  if (argc >= 9) { if (!nums(c, argc - 1, argv + 1, 8, a)) return JS_UNDEFINED; sx = a[0]; sy = a[1]; sw = a[2]; sh = a[3]; dx = a[4]; dy = a[5]; dw = a[6]; dh = a[7]; }
  else if (argc >= 5) { if (!nums(c, argc - 1, argv + 1, 4, a)) return JS_UNDEFINED; dx = a[0]; dy = a[1]; dw = a[2]; dh = a[3]; }
  else { if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; dx = a[0]; dy = a[1]; dw = sw; dh = sh; }
  if (sw <= 0 || sh <= 0 || dw == 0 || dh == 0) return JS_UNDEFINED;
  cairo_surface_t *ss = src->surf; if (src->ctx && src->ctx->cr) cairo_surface_flush(ss);
  cairo_save(cr); setcomp(x, cr); cairo_translate(cr, dx, dy); cairo_scale(cr, dw / sw, dh / sh);
  cairo_set_source_surface(cr, ss, -sx, -sy); cairo_pattern_set_filter(cairo_get_source(cr), s->smooth ? FILTER_MODE : CAIRO_FILTER_NEAREST);
  cairo_rectangle(cr, 0, 0, sw, sh); cairo_clip(cr); cairo_paint_with_alpha(cr, s->alpha); cairo_restore(cr); return JS_UNDEFINED; }
static void font_apply(Ctx *x, cairo_t *cr) { St *s = &x->st; cairo_select_font_face(cr, s->serif ? "serif" : "sans", s->italic ? CAIRO_FONT_SLANT_ITALIC : CAIRO_FONT_SLANT_NORMAL, s->bold ? CAIRO_FONT_WEIGHT_BOLD : CAIRO_FONT_WEIGHT_NORMAL); cairo_set_font_size(cr, s->fsize); }
static JSValue m_fillText(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3) return JS_UNDEFINED; double a[2]; if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; const char *tx = JS_ToCString(c, argv[0]); if (!tx) return JS_UNDEFINED;
  cairo_save(cr); setcomp(x, cr); font_apply(x, cr); cairo_text_extents_t e; cairo_text_extents(cr, tx, &e); cairo_font_extents_t fe; cairo_font_extents(cr, &fe); double px = a[0], py = a[1];
  if (s->talign == 1) px -= e.x_advance / 2; else if (s->talign == 2) px -= e.x_advance;
  if (s->tbase == 1) py += fe.ascent * .35; else if (s->tbase == 2) py += fe.ascent * .8; else if (s->tbase == 3) py -= fe.descent;
  cairo_move_to(cr, px, py); cairo_new_path(cr); cairo_move_to(cr, px, py);
  if (s->fillP) { cairo_set_source(cr, s->fillP); } else cairo_set_source_rgba(cr, s->fill[0], s->fill[1], s->fill[2], s->fill[3] * s->alpha);
  cairo_show_text(cr, tx); cairo_restore(cr); JS_FreeCString(c, tx); return JS_UNDEFINED; }
static JSValue m_measureText(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; const char *tx = argc ? JS_ToCString(c, argv[0]) : NULL; double w = 0; if (tx) { cairo_save(cr); font_apply(x, cr); cairo_text_extents_t e; cairo_text_extents(cr, tx, &e); w = e.x_advance; cairo_restore(cr); JS_FreeCString(c, tx); }
  JSValue o = JS_NewObject(c); JS_SetPropertyStr(c, o, "width", JS_NewFloat64(c, w)); return o; }
static JSValue m_createPattern(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  if (argc < 1) return JS_NULL; JSValue sv = JS_GetPropertyStr(c, argv[0], "_cv"); Cv *src = JS_GetOpaque(sv, cv_cid); JS_FreeValue(c, sv); if (!src) return JS_NULL;
  cairo_pattern_t *p = cairo_pattern_create_for_surface(src->surf); cairo_pattern_set_extend(p, CAIRO_EXTEND_REPEAT); return newgrad(c, p); }
static JSValue m_getImageData(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; double a[4]; if (!nums(c, argc, argv, 4, a)) return JS_NULL; int sx = (int)a[0], sy = (int)a[1], w = (int)a[2], h = (int)a[3]; if (w < 1 || h < 1) return JS_NULL;
  cairo_surface_flush(x->cv->surf); unsigned char *d = cairo_image_surface_get_data(x->cv->surf); int st = cairo_image_surface_get_stride(x->cv->surf); uint8_t *buf = calloc((size_t)w * h, 4);
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { int X = sx + i, Y = sy + j; if (X < 0 || Y < 0 || X >= x->cv->w || Y >= x->cv->h) continue; unsigned p = *(unsigned *)(d + Y * st + X * 4); int A = p >> 24, R = (p >> 16) & 255, G = (p >> 8) & 255, B = p & 255; if (A && A < 255) { R = R * 255 / A; G = G * 255 / A; B = B * 255 / A; if (R > 255) R = 255; if (G > 255) G = 255; if (B > 255) B = 255; } uint8_t *o = buf + ((size_t)j * w + i) * 4; o[0] = R; o[1] = G; o[2] = B; o[3] = A; }
  JSValue ab = JS_NewArrayBufferCopy(c, buf, (size_t)w * h * 4); free(buf);
  JSValue g = JS_GetGlobalObject(c), U = JS_GetPropertyStr(c, g, "Uint8ClampedArray"); JSValue arr = JS_CallConstructor(c, U, 1, &ab); JS_FreeValue(c, U); JS_FreeValue(c, g); JS_FreeValue(c, ab);
  JSValue o = JS_NewObject(c); JS_SetPropertyStr(c, o, "width", JS_NewInt32(c, w)); JS_SetPropertyStr(c, o, "height", JS_NewInt32(c, h)); JS_SetPropertyStr(c, o, "data", arr); return o; }
static JSValue m_putImageData(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  CTX; if (argc < 3) return JS_UNDEFINED; double a[2]; if (!nums(c, argc - 1, argv + 1, 2, a)) return JS_UNDEFINED; int dx = (int)a[0], dy = (int)a[1];
  JSValue wv = JS_GetPropertyStr(c, argv[0], "width"), hv = JS_GetPropertyStr(c, argv[0], "height"), dv = JS_GetPropertyStr(c, argv[0], "data"); int w, h; JS_ToInt32(c, &w, wv); JS_ToInt32(c, &h, hv); JS_FreeValue(c, wv); JS_FreeValue(c, hv);
  JSValue bv = JS_GetPropertyStr(c, dv, "buffer"); size_t sz; uint8_t *buf = JS_GetArrayBuffer(c, &sz, bv); JS_FreeValue(c, bv); JS_FreeValue(c, dv);
  if (buf && sz >= (size_t)w * h * 4) { cairo_surface_flush(x->cv->surf); unsigned char *d = cairo_image_surface_get_data(x->cv->surf); int st = cairo_image_surface_get_stride(x->cv->surf);
    for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { int X = dx + i, Y = dy + j; if (X < 0 || Y < 0 || X >= x->cv->w || Y >= x->cv->h) continue; uint8_t *p = buf + ((size_t)j * w + i) * 4; unsigned A = p[3]; *(unsigned *)(d + Y * st + X * 4) = (A << 24) | ((p[0] * A / 255) << 16) | ((p[1] * A / 255) << 8) | (p[2] * A / 255); }
    cairo_surface_mark_dirty(x->cv->surf); }
  return JS_UNDEFINED; }
static void setstr(char *dst, size_t n, const char *v) { strncpy(dst, v, n - 1); dst[n - 1] = 0; }
static JSValue prop_get(JSContext *c, JSValueConst t, int magic) {
  Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; St *s = &x->st;
  switch (magic) { case 0: return s->fillP ? JS_NULL : JS_NewString(c, s->fillS); case 1: return s->strokeP ? JS_NULL : JS_NewString(c, s->strokeS); case 2: return JS_NewFloat64(c, s->alpha); case 3: return JS_NewString(c, s->compS); case 4: return JS_NewFloat64(c, s->lw);
    case 5: return JS_NewString(c, s->cap == 1 ? "round" : s->cap == 2 ? "square" : "butt"); case 6: return JS_NewString(c, s->join == 1 ? "round" : s->join == 2 ? "bevel" : "miter"); case 7: return JS_NewString(c, s->fontS);
    case 8: return JS_NewString(c, s->talign == 1 ? "center" : s->talign == 2 ? "right" : "left"); case 9: return JS_NewString(c, s->tbase == 1 ? "middle" : s->tbase == 2 ? "top" : s->tbase == 3 ? "bottom" : "alphabetic");
    case 10: return JS_NewBool(c, s->smooth); case 13: return JS_NewString(c, s->filterS); default: return JS_NewFloat64(c, 0); } }
static JSValue prop_set(JSContext *c, JSValueConst t, JSValueConst v, int magic) {
  Ctx *x = JS_GetOpaque2(c, t, ctx_cid); if (!x) return JS_UNDEFINED; St *s = &x->st; double d; const char *str;
  switch (magic) {
    case 0: case 1: { int st = magic == 1; cairo_pattern_t **pp = st ? &s->strokeP : &s->fillP; double *col = st ? s->stroke : s->fill;
      cairo_pattern_t *p = JS_GetOpaque(v, grad_cid); if (p) { if (*pp) cairo_pattern_destroy(*pp); *pp = cairo_pattern_reference(p); return JS_UNDEFINED; }
      str = JS_ToCString(c, v); if (!str) return JS_UNDEFINED; if (*pp) { cairo_pattern_destroy(*pp); *pp = NULL; } color(str, col); setstr(st ? s->strokeS : s->fillS, 64, str); JS_FreeCString(c, str); return JS_UNDEFINED; }
    case 2: if (!JS_ToFloat64(c, &d, v) && isfinite(d)) s->alpha = d < 0 ? 0 : d > 1 ? 1 : d; return JS_UNDEFINED;
    case 3: str = JS_ToCString(c, v); if (str) { s->comp = opcode(str); setstr(s->compS, 24, str); JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 4: if (!JS_ToFloat64(c, &d, v) && isfinite(d) && d > 0) s->lw = d; return JS_UNDEFINED;
    case 5: str = JS_ToCString(c, v); if (str) { s->cap = !strcmp(str, "round") ? 1 : !strcmp(str, "square") ? 2 : 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 6: str = JS_ToCString(c, v); if (str) { s->join = !strcmp(str, "round") ? 1 : !strcmp(str, "bevel") ? 2 : 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 7: str = JS_ToCString(c, v); if (str) { setstr(s->fontS, 96, str); const char *q = strstr(str, "px"); if (q) { const char *r = q; while (r > str && (isdigit((unsigned char)r[-1]) || r[-1] == '.')) r--; s->fsize = atof(r); } s->bold = strstr(str, "700") || strstr(str, "bold") || strstr(str, "800") || strstr(str, "600"); s->italic = strstr(str, "italic") != NULL; s->serif = strstr(str, "serif") && !strstr(str, "sans-serif") ? 1 : (strstr(str, "Serif") || strstr(str, "Georgia") || strstr(str, "Times")) ? 1 : 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 8: str = JS_ToCString(c, v); if (str) { s->talign = !strcmp(str, "center") ? 1 : (!strcmp(str, "right") || !strcmp(str, "end")) ? 2 : 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 9: str = JS_ToCString(c, v); if (str) { s->tbase = !strcmp(str, "middle") ? 1 : !strcmp(str, "top") ? 2 : (!strcmp(str, "bottom") || !strcmp(str, "ideographic")) ? 3 : 0; JS_FreeCString(c, str); } return JS_UNDEFINED;
    case 10: s->smooth = JS_ToBool(c, v) > 0; return JS_UNDEFINED;
    case 13: str = JS_ToCString(c, v); if (str) { setstr(s->filterS, 48, str); JS_FreeCString(c, str); } return JS_UNDEFINED;
    default: return JS_UNDEFINED; } }

// ---------- imágenes ----------
typedef struct { const unsigned char *d; size_t n, p; } Rd;
static cairo_status_t rd_cb(void *cl, unsigned char *data, unsigned len) { Rd *r = cl; if (r->p + len > r->n) return CAIRO_STATUS_READ_ERROR; memcpy(data, r->d + r->p, len); r->p += len; return CAIRO_STATUS_SUCCESS; }
static int b64v(int ch) { if (ch >= 'A' && ch <= 'Z') return ch - 'A'; if (ch >= 'a' && ch <= 'z') return ch - 'a' + 26; if (ch >= '0' && ch <= '9') return ch - '0' + 52; if (ch == '+') return 62; if (ch == '/') return 63; return -1; }
static JSValue wrap_surface(JSContext *c, cairo_surface_t *sf) {
  if (!sf || cairo_surface_status(sf)) { if (sf) cairo_surface_destroy(sf); return JS_NULL; }
  Cv *cv = calloc(1, sizeof *cv); cv->surf = sf; cv->w = cairo_image_surface_get_width(sf); cv->h = cairo_image_surface_get_height(sf); return cv_wrap(c, cv); }
static JSValue js_img_dataurl(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) {
  size_t len; const char *s = JS_ToCStringLen(c, &len, argv[0]); if (!s) return JS_NULL; const char *comma = memchr(s, ',', len); if (!comma) { JS_FreeCString(c, s); return JS_NULL; }
  size_t bl = len - (comma + 1 - s); unsigned char *out = malloc(bl * 3 / 4 + 4); size_t o = 0; unsigned acc = 0; int bits = 0;
  for (const char *p = comma + 1; p < s + len; p++) { int v = b64v(*p); if (v < 0) continue; acc = (acc << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out[o++] = (acc >> bits) & 255; } }
  Rd r = { out, o, 0 }; cairo_surface_t *sf = cairo_image_surface_create_from_png_stream(rd_cb, &r); free(out); JS_FreeCString(c, s); return wrap_surface(c, sf); }
static JSValue js_cv_png(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { Cv *cv = JS_GetOpaque(argv[0], cv_cid); const char *p = JS_ToCString(c, argv[1]); if (cv && p) cairo_surface_write_to_png(cv->surf, p); if (p) JS_FreeCString(c, p); return JS_UNDEFINED; }
static JSValue js_img_file(JSContext *c, JSValueConst t, int argc, JSValueConst *argv) { const char *p = JS_ToCString(c, argv[0]); if (!p) return JS_NULL; cairo_surface_t *sf = cairo_image_surface_create_from_png(p); JS_FreeCString(c, p); return wrap_surface(c, sf); }

#include <time.h>
int prof_on_g = 0; static int NOCV = 0; void canvas_set_nocv(int v) { NOCV = v; }
static double prof_ms[64]; static long prof_n[64]; static const char *prof_name[64]; static int prof_on = 0;
static double pnow(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static JSValue m_save_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_save(c, t, ac, av); double a = pnow(); JSValue r = m_save(c, t, ac, av); prof_ms[0] += pnow() - a; prof_n[0]++; prof_name[0] = "save"; return r; }
static JSValue m_restore_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_restore(c, t, ac, av); double a = pnow(); JSValue r = m_restore(c, t, ac, av); prof_ms[1] += pnow() - a; prof_n[1]++; prof_name[1] = "restore"; return r; }
static JSValue m_begin_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_begin(c, t, ac, av); double a = pnow(); JSValue r = m_begin(c, t, ac, av); prof_ms[2] += pnow() - a; prof_n[2]++; prof_name[2] = "begin"; return r; }
static JSValue m_close_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_close(c, t, ac, av); double a = pnow(); JSValue r = m_close(c, t, ac, av); prof_ms[3] += pnow() - a; prof_n[3]++; prof_name[3] = "close"; return r; }
static JSValue m_move_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_move(c, t, ac, av); double a = pnow(); JSValue r = m_move(c, t, ac, av); prof_ms[4] += pnow() - a; prof_n[4]++; prof_name[4] = "move"; return r; }
static JSValue m_line_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_line(c, t, ac, av); double a = pnow(); JSValue r = m_line(c, t, ac, av); prof_ms[5] += pnow() - a; prof_n[5]++; prof_name[5] = "line"; return r; }
static JSValue m_quad_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_quad(c, t, ac, av); double a = pnow(); JSValue r = m_quad(c, t, ac, av); prof_ms[6] += pnow() - a; prof_n[6]++; prof_name[6] = "quad"; return r; }
static JSValue m_bez_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_bez(c, t, ac, av); double a = pnow(); JSValue r = m_bez(c, t, ac, av); prof_ms[7] += pnow() - a; prof_n[7]++; prof_name[7] = "bez"; return r; }
static JSValue m_arc_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_arc(c, t, ac, av); double a = pnow(); JSValue r = m_arc(c, t, ac, av); prof_ms[8] += pnow() - a; prof_n[8]++; prof_name[8] = "arc"; return r; }
static JSValue m_ellipse_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_ellipse(c, t, ac, av); double a = pnow(); JSValue r = m_ellipse(c, t, ac, av); prof_ms[9] += pnow() - a; prof_n[9]++; prof_name[9] = "ellipse"; return r; }
static JSValue m_rect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_rect(c, t, ac, av); double a = pnow(); JSValue r = m_rect(c, t, ac, av); prof_ms[10] += pnow() - a; prof_n[10]++; prof_name[10] = "rect"; return r; }
static JSValue m_fill_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_fill(c, t, ac, av); double a = pnow(); JSValue r = m_fill(c, t, ac, av); prof_ms[11] += pnow() - a; prof_n[11]++; prof_name[11] = "fill"; return r; }
static JSValue m_stroke_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_stroke(c, t, ac, av); double a = pnow(); JSValue r = m_stroke(c, t, ac, av); prof_ms[12] += pnow() - a; prof_n[12]++; prof_name[12] = "stroke"; return r; }
static JSValue m_clip_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_clip(c, t, ac, av); double a = pnow(); JSValue r = m_clip(c, t, ac, av); prof_ms[13] += pnow() - a; prof_n[13]++; prof_name[13] = "clip"; return r; }
static JSValue m_fillRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_fillRect(c, t, ac, av); double a = pnow(); JSValue r = m_fillRect(c, t, ac, av); prof_ms[14] += pnow() - a; prof_n[14]++; prof_name[14] = "fillRect"; return r; }
static JSValue m_strokeRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_strokeRect(c, t, ac, av); double a = pnow(); JSValue r = m_strokeRect(c, t, ac, av); prof_ms[15] += pnow() - a; prof_n[15]++; prof_name[15] = "strokeRect"; return r; }
static JSValue m_clearRect_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_clearRect(c, t, ac, av); double a = pnow(); JSValue r = m_clearRect(c, t, ac, av); prof_ms[16] += pnow() - a; prof_n[16]++; prof_name[16] = "clearRect"; return r; }
static JSValue m_translate_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_translate(c, t, ac, av); double a = pnow(); JSValue r = m_translate(c, t, ac, av); prof_ms[17] += pnow() - a; prof_n[17]++; prof_name[17] = "translate"; return r; }
static JSValue m_rotate_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_rotate(c, t, ac, av); double a = pnow(); JSValue r = m_rotate(c, t, ac, av); prof_ms[18] += pnow() - a; prof_n[18]++; prof_name[18] = "rotate"; return r; }
static JSValue m_scale_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_scale(c, t, ac, av); double a = pnow(); JSValue r = m_scale(c, t, ac, av); prof_ms[19] += pnow() - a; prof_n[19]++; prof_name[19] = "scale"; return r; }
static JSValue m_transform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_transform(c, t, ac, av); double a = pnow(); JSValue r = m_transform(c, t, ac, av); prof_ms[20] += pnow() - a; prof_n[20]++; prof_name[20] = "transform"; return r; }
static JSValue m_setTransform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_setTransform(c, t, ac, av); double a = pnow(); JSValue r = m_setTransform(c, t, ac, av); prof_ms[21] += pnow() - a; prof_n[21]++; prof_name[21] = "setTransform"; return r; }
static JSValue m_getTransform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_getTransform(c, t, ac, av); double a = pnow(); JSValue r = m_getTransform(c, t, ac, av); prof_ms[22] += pnow() - a; prof_n[22]++; prof_name[22] = "getTransform"; return r; }
static JSValue m_resetTransform_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_resetTransform(c, t, ac, av); double a = pnow(); JSValue r = m_resetTransform(c, t, ac, av); prof_ms[23] += pnow() - a; prof_n[23]++; prof_name[23] = "resetTransform"; return r; }
static JSValue m_drawImage_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_drawImage(c, t, ac, av); double a = pnow(); JSValue r = m_drawImage(c, t, ac, av); prof_ms[24] += pnow() - a; prof_n[24]++; prof_name[24] = "drawImage"; return r; }
static JSValue m_fillText_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (NOCV) return JS_UNDEFINED; if (!prof_on) return m_fillText(c, t, ac, av); double a = pnow(); JSValue r = m_fillText(c, t, ac, av); prof_ms[25] += pnow() - a; prof_n[25]++; prof_name[25] = "fillText"; return r; }
static JSValue m_measureText_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_measureText(c, t, ac, av); double a = pnow(); JSValue r = m_measureText(c, t, ac, av); prof_ms[26] += pnow() - a; prof_n[26]++; prof_name[26] = "measureText"; return r; }
static JSValue m_createPattern_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_createPattern(c, t, ac, av); double a = pnow(); JSValue r = m_createPattern(c, t, ac, av); prof_ms[27] += pnow() - a; prof_n[27]++; prof_name[27] = "createPattern"; return r; }
static JSValue m_getImageData_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_getImageData(c, t, ac, av); double a = pnow(); JSValue r = m_getImageData(c, t, ac, av); prof_ms[28] += pnow() - a; prof_n[28]++; prof_name[28] = "getImageData"; return r; }
static JSValue m_putImageData_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return m_putImageData(c, t, ac, av); double a = pnow(); JSValue r = m_putImageData(c, t, ac, av); prof_ms[29] += pnow() - a; prof_n[29]++; prof_name[29] = "putImageData"; return r; }
static JSValue js_lin_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return js_lin(c, t, ac, av); double a = pnow(); JSValue r = js_lin(c, t, ac, av); prof_ms[30] += pnow() - a; prof_n[30]++; prof_name[30] = "js_lin"; return r; }
static JSValue js_rad_P(JSContext *c, JSValueConst t, int ac, JSValueConst *av) { if (!prof_on) return js_rad(c, t, ac, av); double a = pnow(); JSValue r = js_rad(c, t, ac, av); prof_ms[31] += pnow() - a; prof_n[31]++; prof_name[31] = "js_rad"; return r; }
void canvas_prof(int on) { prof_on = on; prof_on_g = on; }
void canvas_prof_dump(double frames) { if (!prof_on) return; for (int i = 0; i < 64; i++) if (prof_n[i] && prof_ms[i] / frames > 0.15) fprintf(stderr, "    %-14s %6.2f ms/cuadro  (%ld llamadas/cuadro)\n", prof_name[i], prof_ms[i] / frames, (long)(prof_n[i] / frames)); for (int i = 0; i < 64; i++) if (comp_n[i] && comp_ms[i] / frames > 0.3) fprintf(stderr, "      relleno comp=%d  %6.2f ms/cuadro (%ld/cuadro)\n", i - 1, comp_ms[i] / frames, (long)(comp_n[i] / frames)); memset(comp_ms, 0, sizeof comp_ms); memset(comp_n, 0, sizeof comp_n); memset(prof_ms, 0, sizeof prof_ms); memset(prof_n, 0, sizeof prof_n); }
static const JSCFunctionListEntry ctx_methods[] = {
  JS_CFUNC_DEF("save", 0, m_save_P), JS_CFUNC_DEF("restore", 0, m_restore_P), JS_CFUNC_DEF("beginPath", 0, m_begin_P), JS_CFUNC_DEF("closePath", 0, m_close_P), JS_CFUNC_DEF("moveTo", 2, m_move_P), JS_CFUNC_DEF("lineTo", 2, m_line_P),
  JS_CFUNC_DEF("quadraticCurveTo", 4, m_quad_P), JS_CFUNC_DEF("bezierCurveTo", 6, m_bez_P), JS_CFUNC_DEF("arc", 5, m_arc_P), JS_CFUNC_DEF("ellipse", 7, m_ellipse_P), JS_CFUNC_DEF("rect", 4, m_rect_P), JS_CFUNC_DEF("fill", 0, m_fill_P), JS_CFUNC_DEF("stroke", 0, m_stroke_P),
  JS_CFUNC_DEF("clip", 0, m_clip_P), JS_CFUNC_DEF("fillRect", 4, m_fillRect_P), JS_CFUNC_DEF("strokeRect", 4, m_strokeRect_P), JS_CFUNC_DEF("clearRect", 4, m_clearRect_P), JS_CFUNC_DEF("translate", 2, m_translate_P), JS_CFUNC_DEF("rotate", 1, m_rotate_P),
  JS_CFUNC_DEF("scale", 2, m_scale_P), JS_CFUNC_DEF("transform", 6, m_transform_P), JS_CFUNC_DEF("setTransform", 6, m_setTransform_P), JS_CFUNC_DEF("getTransform", 0, m_getTransform_P), JS_CFUNC_DEF("resetTransform", 0, m_resetTransform_P), JS_CFUNC_DEF("setLineDash", 1, m_setLineDash),
  JS_CFUNC_DEF("drawImage", 3, m_drawImage_P), JS_CFUNC_DEF("fillText", 3, m_fillText_P), JS_CFUNC_DEF("strokeText", 3, m_setLineDash), JS_CFUNC_DEF("measureText", 1, m_measureText_P), JS_CFUNC_DEF("createLinearGradient", 4, js_lin_P), JS_CFUNC_DEF("createRadialGradient", 6, js_rad_P),
  JS_CFUNC_DEF("createPattern", 2, m_createPattern_P), JS_CFUNC_DEF("getImageData", 4, m_getImageData_P), JS_CFUNC_DEF("putImageData", 3, m_putImageData_P),
  JS_CGETSET_MAGIC_DEF("fillStyle", prop_get, prop_set, 0), JS_CGETSET_MAGIC_DEF("strokeStyle", prop_get, prop_set, 1), JS_CGETSET_MAGIC_DEF("globalAlpha", prop_get, prop_set, 2), JS_CGETSET_MAGIC_DEF("globalCompositeOperation", prop_get, prop_set, 3),
  JS_CGETSET_MAGIC_DEF("lineWidth", prop_get, prop_set, 4), JS_CGETSET_MAGIC_DEF("lineCap", prop_get, prop_set, 5), JS_CGETSET_MAGIC_DEF("lineJoin", prop_get, prop_set, 6), JS_CGETSET_MAGIC_DEF("font", prop_get, prop_set, 7),
  JS_CGETSET_MAGIC_DEF("textAlign", prop_get, prop_set, 8), JS_CGETSET_MAGIC_DEF("textBaseline", prop_get, prop_set, 9), JS_CGETSET_MAGIC_DEF("imageSmoothingEnabled", prop_get, prop_set, 10), JS_CGETSET_MAGIC_DEF("filter", prop_get, prop_set, 13),
  JS_CGETSET_MAGIC_DEF("shadowBlur", prop_get, prop_set, 11), JS_CGETSET_MAGIC_DEF("shadowColor", prop_get, prop_set, 12), JS_CGETSET_MAGIC_DEF("miterLimit", prop_get, prop_set, 14),
};
void canvas_init(JSContext *c) {
  JSRuntime *rt = JS_GetRuntime(c);
  JS_NewClassID(rt, &cv_cid); JS_NewClass(rt, cv_cid, &cv_def); JS_NewClassID(rt, &ctx_cid); JS_NewClass(rt, ctx_cid, &ctx_def); JS_NewClassID(rt, &grad_cid); JS_NewClass(rt, grad_cid, &grad_def);
  JSValue proto = JS_NewObject(c); JS_SetPropertyFunctionList(c, proto, ctx_methods, sizeof ctx_methods / sizeof *ctx_methods); JS_SetClassProto(c, ctx_cid, proto);
  JSValue g = JS_GetGlobalObject(c);
  JS_SetPropertyStr(c, g, "__cv_new", JS_NewCFunction(c, js_cv_new, "__cv_new", 2)); JS_SetPropertyStr(c, g, "__cv_resize", JS_NewCFunction(c, js_cv_resize, "__cv_resize", 3)); JS_SetPropertyStr(c, g, "__cv_size", JS_NewCFunction(c, js_cv_size, "__cv_size", 1));
  JS_SetPropertyStr(c, g, "__cv_getctx", JS_NewCFunction(c, js_getctx, "__cv_getctx", 1)); JS_SetPropertyStr(c, g, "__img_dataurl", JS_NewCFunction(c, js_img_dataurl, "__img_dataurl", 1)); JS_SetPropertyStr(c, g, "__cv_png", JS_NewCFunction(c, js_cv_png, "__cv_png", 2)); JS_SetPropertyStr(c, g, "__img_file", JS_NewCFunction(c, js_img_file, "__img_file", 1));
  JS_FreeValue(c, g);
}
