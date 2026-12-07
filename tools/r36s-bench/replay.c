// Reproduce un cuadro grabado de canvas del juego con Cairo y mide los ms por cuadro.
// uso: replay <dir> <escala_main> <iteraciones> [nolighter]
#include <cairo.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#include <ctype.h>
typedef struct { char t; double n; char *s; int id; } Arg;
typedef struct { int ctx; char op[40]; int argc; Arg a[12]; } Op;
typedef struct { double fill[4], stroke[4]; int fillG, strokeG; double alpha; int comp; double lw; int cap, join, smooth, talign; double fsize; int bold; } St;
typedef struct { int id; cairo_surface_t *surf; cairo_t *cr; cairo_matrix_t base; St st, stack[32]; int sp; } Tgt;
#define MAXT 16
static Tgt T[MAXT]; static int nT = 0;
static cairo_surface_t *SRC[4096]; static int srcw[4096], srch[4096];
static cairo_pattern_t *GR[4096];
static Op *ops; static int nops = 0, mainid = 0;
static double now(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static char *unq(const char *s) { char *o = malloc(strlen(s) + 1), *p = o; while (*s) { if (*s == '%' && s[1] && s[2]) { char h[3] = { s[1], s[2], 0 }; *p++ = (char)strtol(h, 0, 16); s += 3; } else *p++ = *s++; } *p = 0; return o; }
static void color(const char *c, double *o) {
  o[0] = o[1] = o[2] = 0; o[3] = 1;
  if (c[0] == '#') { unsigned v = 0; size_t n = strlen(c) - 1; sscanf(c + 1, "%x", &v);
    if (n == 3) { o[0] = ((v >> 8) & 15) * 17 / 255.; o[1] = ((v >> 4) & 15) * 17 / 255.; o[2] = (v & 15) * 17 / 255.; }
    else if (n == 6) { o[0] = ((v >> 16) & 255) / 255.; o[1] = ((v >> 8) & 255) / 255.; o[2] = (v & 255) / 255.; }
    else if (n == 8) { o[0] = ((v >> 24) & 255) / 255.; o[1] = ((v >> 16) & 255) / 255.; o[2] = ((v >> 8) & 255) / 255.; o[3] = (v & 255) / 255.; } }
  else if (!strncmp(c, "rgb", 3)) { double r, g, b, a = 1; const char *p = strchr(c, '('); if (p && sscanf(p + 1, "%lf, %lf, %lf, %lf", &r, &g, &b, &a) >= 3) { o[0] = r / 255; o[1] = g / 255; o[2] = b / 255; o[3] = a; } }
  else if (!strcmp(c, "white")) { o[0] = o[1] = o[2] = 1; }
  else if (!strcmp(c, "transparent")) o[3] = 0;
}
static cairo_operator_t opmap(const char *s) {
  if (!strcmp(s, "lighter")) return CAIRO_OPERATOR_ADD; if (!strcmp(s, "destination-out")) return CAIRO_OPERATOR_DEST_OUT;
  if (!strcmp(s, "multiply")) return CAIRO_OPERATOR_MULTIPLY; if (!strcmp(s, "overlay")) return CAIRO_OPERATOR_OVERLAY;
  if (!strcmp(s, "soft-light")) return CAIRO_OPERATOR_SOFT_LIGHT; if (!strcmp(s, "copy")) return CAIRO_OPERATOR_SOURCE;
  if (!strcmp(s, "source-atop")) return CAIRO_OPERATOR_ATOP; if (!strcmp(s, "screen")) return CAIRO_OPERATOR_SCREEN;
  if (!strcmp(s, "destination-over")) return CAIRO_OPERATOR_DEST_OVER; return CAIRO_OPERATOR_OVER; }
static Tgt *tg(int id) { for (int i = 0; i < nT; i++) if (T[i].id == id) return &T[i]; return NULL; }
static int tokparse(char *tok, Arg *a) { a->s = NULL; a->id = 0; a->n = 0; a->t = tok[0];
  switch (tok[0]) { case 'n': a->n = atof(tok + 1); break; case 'b': a->n = tok[1] == '1'; break; case 's': a->s = unq(tok + 1); break; case 'g': case 'i': a->id = atoi(tok + 1); break; } return 1; }
static void load(const char *dir) {
  char path[512]; snprintf(path, sizeof path, "%s/trace.txt", dir); FILE *f = fopen(path, "r"); if (!f) { perror(path); exit(1); }
  ops = calloc(20000, sizeof(Op)); char line[16384];
  while (fgets(line, sizeof line, f)) { line[strcspn(line, "\n")] = 0; char *tk[40]; int n = 0; for (char *p = strtok(line, " "); p && n < 40; p = strtok(NULL, " ")) tk[n++] = p;
    if (!n) continue;
    if (!strcmp(tk[0], "H")) mainid = atoi(tk[1]);
    else if (!strcmp(tk[0], "C")) { Tgt *t = &T[nT++]; t->id = atoi(tk[1]); int w = atoi(tk[2]), h = atoi(tk[3]); t->surf = (void *)(long)0; t->sp = 0; srcw[nT] = w; srch[nT] = h; t->base.xx = w; t->base.yy = h; }
    else if (!strcmp(tk[0], "S")) { int id = atoi(tk[1]); snprintf(path, sizeof path, "%s/s%d.png", dir, id); SRC[id] = cairo_image_surface_create_from_png(path); if (cairo_surface_status(SRC[id])) fprintf(stderr, "png %s: %s\n", path, cairo_status_to_string(cairo_surface_status(SRC[id]))); }
    else { Op *o = &ops[nops++]; memset(o, 0, sizeof *o);
      if (!strcmp(tk[0], "O")) { o->ctx = atoi(tk[1]); strncpy(o->op, tk[2], 39); for (int i = 3; i < n; i++) tokparse(tk[i], &o->a[o->argc++]); }
      else if (!strcmp(tk[0], "G")) { o->ctx = -1; strcpy(o->op, tk[2][0] == 'L' ? "gL" : "gR"); o->a[0].id = atoi(tk[1]); o->argc = 1; for (int i = 3; i < n; i++) tokparse(tk[i], &o->a[o->argc++]); }
      else if (!strcmp(tk[0], "GS")) { o->ctx = -1; strcpy(o->op, "gs"); for (int i = 1; i < n; i++) tokparse(tk[i], &o->a[o->argc++]); } } }
  fclose(f);
}
static void init_targets(double sc) {
  for (int i = 0; i < nT; i++) { Tgt *t = &T[i]; int w = (int)t->base.xx, h = (int)t->base.yy; double s = (t->id == mainid) ? sc : 1;
    t->surf = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, (int)ceil(w * s), (int)ceil(h * s)); t->cr = cairo_create(t->surf);
    cairo_matrix_init_scale(&t->base, s, s); cairo_set_matrix(t->cr, &t->base);
    St *s0 = &t->st; memset(s0, 0, sizeof *s0); s0->fill[3] = s0->stroke[3] = 1; s0->alpha = 1; s0->lw = 1; s0->smooth = 1; s0->fsize = 10; s0->fillG = s0->strokeG = 0;
    SRC[t->id] = t->surf; }
}
static void setcomp(Tgt *t, cairo_t *cr) { cairo_set_operator(cr, t->st.comp == 0 ? CAIRO_OPERATOR_OVER : (cairo_operator_t)(t->st.comp - 1)); }
static int skiplighter = 0;
static void do_paint_path(Tgt *t, int stroke) {
  cairo_t *cr = t->cr; St *s = &t->st; double *c = stroke ? s->stroke : s->fill; int g = stroke ? s->strokeG : s->fillG;
  if (skiplighter && s->comp - 1 == CAIRO_OPERATOR_ADD) return;
  setcomp(t, cr);
  if (!g) { cairo_set_source_rgba(cr, c[0], c[1], c[2], c[3] * s->alpha); if (stroke) { cairo_set_line_width(cr, s->lw); cairo_set_line_cap(cr, (cairo_line_cap_t)s->cap); cairo_set_line_join(cr, (cairo_line_join_t)s->join); cairo_stroke_preserve(cr); } else cairo_fill_preserve(cr); }
  else if (GR[g]) { if (stroke) { cairo_set_source(cr, GR[g]); cairo_set_line_width(cr, s->lw); cairo_stroke_preserve(cr); } else { cairo_save(cr); cairo_clip_preserve(cr); cairo_set_source(cr, GR[g]); cairo_paint_with_alpha(cr, s->alpha); cairo_restore(cr); } }
}
static int skipbloom = 0;
static int is_bloom_surf(cairo_surface_t *sf) { if (!sf) return 0; int w = cairo_image_surface_get_width(sf), h = cairo_image_surface_get_height(sf); return (w == 254 && h == 121) || (w == 85 && h == 41); }
static void run_op(Op *o) {
  if (o->ctx == -1) {
    if (!strcmp(o->op, "gL")) { int id = o->a[0].id; if (GR[id]) cairo_pattern_destroy(GR[id]); GR[id] = cairo_pattern_create_linear(o->a[1].n, o->a[2].n, o->a[3].n, o->a[4].n); }
    else if (!strcmp(o->op, "gR")) { int id = o->a[0].id; if (GR[id]) cairo_pattern_destroy(GR[id]); GR[id] = cairo_pattern_create_radial(o->a[1].n, o->a[2].n, o->a[3].n, o->a[4].n, o->a[5].n, o->a[6].n); }
    else { int id = o->a[0].id; if (!GR[id]) return; double c[4]; color(o->a[2].s, c); cairo_pattern_add_color_stop_rgba(GR[id], o->a[1].n, c[0], c[1], c[2], c[3]); }
    return; }
  Tgt *t = tg(o->ctx); if (!t) return; cairo_t *cr = t->cr;
  if (skipbloom && (is_bloom_surf(t->surf) || (!strcmp(o->op, "drawImage") && o->a[0].t == 'i' && is_bloom_surf(SRC[o->a[0].id])))) return; St *s = &t->st; Arg *a = o->a; const char *op = o->op;
  if (op[0] == '=') { const char *p = op + 1;
    if (!strcmp(p, "fillStyle") || !strcmp(p, "strokeStyle")) { int st = p[0] == 's'; double *c = st ? s->stroke : s->fill; if (a[0].t == 'g') { if (st) s->strokeG = a[0].id; else s->fillG = a[0].id; } else if (a[0].t == 's') { color(a[0].s, c); if (st) s->strokeG = 0; else s->fillG = 0; } }
    else if (!strcmp(p, "globalAlpha")) s->alpha = a[0].n;
    else if (!strcmp(p, "globalCompositeOperation")) s->comp = (int)opmap(a[0].s) + 1;
    else if (!strcmp(p, "lineWidth")) s->lw = a[0].n;
    else if (!strcmp(p, "lineCap")) s->cap = !strcmp(a[0].s, "round") ? 1 : !strcmp(a[0].s, "square") ? 2 : 0;
    else if (!strcmp(p, "lineJoin")) s->join = !strcmp(a[0].s, "round") ? 1 : !strcmp(a[0].s, "bevel") ? 2 : 0;
    else if (!strcmp(p, "imageSmoothingEnabled")) s->smooth = (int)a[0].n;
    else if (!strcmp(p, "font")) { const char *q = strstr(a[0].s, "px"); if (q) { const char *r = q; while (r > a[0].s && (isdigit((unsigned char)r[-1]) || r[-1] == '.')) r--; s->fsize = atof(r); } s->bold = strstr(a[0].s, "700") || strstr(a[0].s, "bold"); }
    else if (!strcmp(p, "textAlign")) s->talign = !strcmp(a[0].s, "center") ? 1 : (!strcmp(a[0].s, "right") || !strcmp(a[0].s, "end")) ? 2 : 0;
    return; }
  if (!strcmp(op, "beginPath")) cairo_new_path(cr);
  else if (!strcmp(op, "moveTo")) cairo_move_to(cr, a[0].n, a[1].n);
  else if (!strcmp(op, "lineTo")) { if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0].n, a[1].n); else cairo_line_to(cr, a[0].n, a[1].n); }
  else if (!strcmp(op, "closePath")) cairo_close_path(cr);
  else if (!strcmp(op, "quadraticCurveTo")) { double x0, y0; if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0].n, a[1].n); cairo_get_current_point(cr, &x0, &y0); double cx = a[0].n, cy = a[1].n, x = a[2].n, y = a[3].n; cairo_curve_to(cr, x0 + 2. / 3 * (cx - x0), y0 + 2. / 3 * (cy - y0), x + 2. / 3 * (cx - x), y + 2. / 3 * (cy - y), x, y); }
  else if (!strcmp(op, "bezierCurveTo")) { if (!cairo_has_current_point(cr)) cairo_move_to(cr, a[0].n, a[1].n); cairo_curve_to(cr, a[0].n, a[1].n, a[2].n, a[3].n, a[4].n, a[5].n); }
  else if (!strcmp(op, "arc")) { if (a[5].n > 0) cairo_arc_negative(cr, a[0].n, a[1].n, a[2].n, a[3].n, a[4].n); else cairo_arc(cr, a[0].n, a[1].n, a[2].n, a[3].n, a[4].n); }
  else if (!strcmp(op, "ellipse")) { cairo_matrix_t m; cairo_get_matrix(cr, &m); cairo_translate(cr, a[0].n, a[1].n); cairo_rotate(cr, a[4].n); cairo_scale(cr, a[2].n, a[3].n); if (a[7].n > 0) cairo_arc_negative(cr, 0, 0, 1, a[5].n, a[6].n); else cairo_arc(cr, 0, 0, 1, a[5].n, a[6].n); cairo_set_matrix(cr, &m); }
  else if (!strcmp(op, "rect")) cairo_rectangle(cr, a[0].n, a[1].n, a[2].n, a[3].n);
  else if (!strcmp(op, "fill")) do_paint_path(t, 0);
  else if (!strcmp(op, "stroke")) do_paint_path(t, 1);
  else if (!strcmp(op, "fillRect")) { cairo_path_t *keep = cairo_copy_path(cr); cairo_new_path(cr); cairo_rectangle(cr, a[0].n, a[1].n, a[2].n, a[3].n); do_paint_path(t, 0); cairo_new_path(cr); cairo_append_path(cr, keep); cairo_path_destroy(keep); }
  else if (!strcmp(op, "strokeRect")) { cairo_new_path(cr); cairo_rectangle(cr, a[0].n, a[1].n, a[2].n, a[3].n); do_paint_path(t, 1); cairo_new_path(cr); }
  else if (!strcmp(op, "clearRect")) { cairo_save(cr); cairo_set_operator(cr, CAIRO_OPERATOR_CLEAR); cairo_rectangle(cr, a[0].n, a[1].n, a[2].n, a[3].n); cairo_fill(cr); cairo_restore(cr); }
  else if (!strcmp(op, "clip")) cairo_clip(cr);
  else if (!strcmp(op, "save")) { cairo_save(cr); if (t->sp < 31) t->stack[t->sp++] = *s; }
  else if (!strcmp(op, "restore")) { cairo_restore(cr); if (t->sp > 0) *s = t->stack[--t->sp]; }
  else if (!strcmp(op, "translate")) cairo_translate(cr, a[0].n, a[1].n);
  else if (!strcmp(op, "rotate")) cairo_rotate(cr, a[0].n);
  else if (!strcmp(op, "scale")) cairo_scale(cr, a[0].n, a[1].n);
  else if (!strcmp(op, "transform")) { cairo_matrix_t m; cairo_matrix_init(&m, a[0].n, a[1].n, a[2].n, a[3].n, a[4].n, a[5].n); cairo_transform(cr, &m); }
  else if (!strcmp(op, "setTransform")) { cairo_matrix_t m, r; cairo_matrix_init(&m, a[0].n, a[1].n, a[2].n, a[3].n, a[4].n, a[5].n); cairo_matrix_multiply(&r, &m, &t->base); cairo_set_matrix(cr, &r); }
  else if (!strcmp(op, "drawImage")) {
    if (a[0].t != 'i' || !SRC[a[0].id]) return; cairo_surface_t *sf = SRC[a[0].id];
    if (skiplighter && s->comp - 1 == CAIRO_OPERATOR_ADD) return;
    double sw = cairo_image_surface_get_width(sf), sh = cairo_image_surface_get_height(sf), sx = 0, sy = 0, dx, dy, dw, dh;
    if (o->argc == 3) { dx = a[1].n; dy = a[2].n; dw = sw; dh = sh; } else if (o->argc == 5) { dx = a[1].n; dy = a[2].n; dw = a[3].n; dh = a[4].n; }
    else { sx = a[1].n; sy = a[2].n; sw = a[3].n; sh = a[4].n; dx = a[5].n; dy = a[6].n; dw = a[7].n; dh = a[8].n; }
    if (sw <= 0 || sh <= 0) return;
    cairo_save(cr); setcomp(t, cr); cairo_translate(cr, dx, dy); cairo_scale(cr, dw / sw, dh / sh);
    cairo_set_source_surface(cr, sf, -sx, -sy); { static int ff = -1; if (ff < 0) { const char *e = getenv("FILTER"); ff = !e ? 0 : !strcmp(e, "fast") ? 1 : !strcmp(e, "bilinear") ? 2 : !strcmp(e, "nearest") ? 3 : 0; } cairo_pattern_set_filter(cairo_get_source(cr), (!s->smooth || ff == 3) ? CAIRO_FILTER_NEAREST : ff == 1 ? CAIRO_FILTER_FAST : ff == 2 ? CAIRO_FILTER_BILINEAR : CAIRO_FILTER_GOOD); }
    cairo_rectangle(cr, 0, 0, sw, sh); cairo_clip(cr); cairo_paint_with_alpha(cr, s->alpha); cairo_restore(cr); }
  else if (!strcmp(op, "fillText")) { cairo_save(cr); setcomp(t, cr); cairo_select_font_face(cr, "sans", CAIRO_FONT_SLANT_NORMAL, s->bold ? CAIRO_FONT_WEIGHT_BOLD : CAIRO_FONT_WEIGHT_NORMAL); cairo_set_font_size(cr, s->fsize); cairo_set_source_rgba(cr, s->fill[0], s->fill[1], s->fill[2], s->fill[3] * s->alpha); double x = a[1].n; if (s->talign) { cairo_text_extents_t e; cairo_text_extents(cr, a[0].s, &e); x -= s->talign == 1 ? e.x_advance / 2 : e.x_advance; } cairo_move_to(cr, x, a[2].n); cairo_show_text(cr, a[0].s); cairo_restore(cr); }
}
int main(int argc, char **argv) {
  if (argc < 4) { fprintf(stderr, "uso: replay dir escala iter [nolighter]\n"); return 1; }
  double sc = atof(argv[2]); int iters = atoi(argv[3]); skiplighter = argc > 4 && !strcmp(argv[4], "nolighter"); skipbloom = getenv("SKIPBLOOM") != NULL;
  load(argv[1]); init_targets(sc);
  static double dtm[4096]; static double tms[2000]; static struct { char n[40]; double ms; int c; } cls[64]; int ncls = 0;
  for (int it = 0; it < iters + 5; it++) { double t0 = now();
    for (int i = 0; i < nops; i++) { double a0 = (it >= 5) ? now() : 0; run_op(&ops[i]);
      if (it >= 5) { double d = now() - a0; const char *k = ops[i].ctx == -1 ? "gradientes" : (!strcmp(ops[i].op, "fill") || !strcmp(ops[i].op, "stroke") || !strcmp(ops[i].op, "fillRect") || !strcmp(ops[i].op, "drawImage") || !strcmp(ops[i].op, "fillText")) ? ops[i].op : "otras";
        int j; for (j = 0; j < ncls; j++) if (!strcmp(cls[j].n, k)) break; if (j == ncls) { strcpy(cls[ncls].n, k); ncls++; } cls[j].ms += d; cls[j].c++; if (!strcmp(ops[i].op, "drawImage")) dtm[i] += d; } }
    cairo_surface_flush(T[0].surf); if (it >= 5) tms[it - 5] = now() - t0; }
  double sum = 0, mx = 0; for (int i = 0; i < iters; i++) { sum += tms[i]; if (tms[i] > mx) mx = tms[i]; }
  // mediana
  for (int i = 0; i < iters; i++) for (int j = i + 1; j < iters; j++) if (tms[j] < tms[i]) { double x = tms[i]; tms[i] = tms[j]; tms[j] = x; }
  printf("%s escala=%.2f main=%dx%d ops=%d%s  prom=%.2f ms  mediana=%.2f ms  p95=%.2f ms  max=%.2f ms  (%.0f fps)\n", argv[1], sc, cairo_image_surface_get_width(T[0].surf), cairo_image_surface_get_height(T[0].surf), nops, skiplighter ? " sin-lighter" : (skipbloom ? " sin-bloom" : ""), sum / iters, tms[iters / 2], tms[(int)(iters * .95)], mx, 1000 / (sum / iters));
  if (getenv("TOP")) for (int k = 0; k < 6; k++) { int b = -1; double bm = 0; for (int i = 0; i < nops; i++) if (dtm[i] > bm) { bm = dtm[i]; b = i; } if (b < 0) break; Op *o = &ops[b]; cairo_surface_t *sf = SRC[o->a[0].id]; printf("   drawImage #%d ctx=%d src=%dx%d args=%d dest=(%.0f,%.0f,%.0f,%.0f) %.2f ms/cuadro\n", b, o->ctx, sf ? cairo_image_surface_get_width(sf) : 0, sf ? cairo_image_surface_get_height(sf) : 0, o->argc, o->argc >= 5 ? o->a[o->argc == 5 ? 1 : 5].n : o->a[1].n, o->argc >= 5 ? o->a[o->argc == 5 ? 2 : 6].n : o->a[2].n, o->argc >= 5 ? o->a[o->argc == 5 ? 3 : 7].n : 0, o->argc >= 5 ? o->a[o->argc == 5 ? 4 : 8].n : 0, bm / iters); dtm[b] = 0; }
  for (int j = 0; j < ncls; j++) printf("   %-11s %7.2f ms/cuadro  (%d llamadas)\n", cls[j].n, cls[j].ms / iters, cls[j].c / iters);
  return 0; }
