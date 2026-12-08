// r36s: corre el bundle de Sasurai con QuickJS + Cairo + SDL2 (prueba de concepto del port al R36S).
#include <SDL.h>
#include <SDL_mixer.h>
#if !SDL_MIXER_VERSION_ATLEAST(2,6,0)
// SDL2_mixer < 2.6 (Debian Buster, el firmware del R36S) no expone pos/duration de la música.
// Las stubeamos: el shim lo acepta y la música suena, sólo no sabemos en qué segundo va.
static inline double Mix_GetMusicPosition(Mix_Music *m) { (void)m; return 0.0; }
static inline double Mix_MusicDuration(Mix_Music *m) { (void)m; return 0.0; }
#endif
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <sys/stat.h>
#include "quickjs.h"
#include "canvas.h"
#ifdef GPU
#include <GLES2/gl2.h>
#include "nanovg.h"
#define NANOVG_GLES2 1
NVGcontext *nvgCreateGLES2(int flags); 
#define NVG_ANTIALIAS_F 1
#endif

static JSContext *ctx; static JSRuntime *rt; static Cv *main_cv = NULL; static char root[512] = ".", savedir[512] = ".";
static double now_ms(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static JSValue j_now(JSContext *c, JSValueConst t, int n, JSValueConst *a) { return JS_NewFloat64(c, now_ms()); }
static JSValue j_print(JSContext *c, JSValueConst t, int n, JSValueConst *a) { const char *s = n ? JS_ToCString(c, a[0]) : ""; fprintf(stderr, "%s\n", s); if (n) JS_FreeCString(c, s); return JS_UNDEFINED; }
static JSValue j_set_main(JSContext *c, JSValueConst t, int n, JSValueConst *a) { main_cv = cv_from_js(c, a[0]); return JS_UNDEFINED; }
static JSValue j_root(JSContext *c, JSValueConst t, int n, JSValueConst *a) { return JS_NewString(c, root); }
static int quit_req = 0;
static JSValue j_quit(JSContext *c, JSValueConst t, int n, JSValueConst *a) { quit_req = 1; return JS_UNDEFINED; }
static JSValue j_gc(JSContext *c, JSValueConst t, int n, JSValueConst *a) { JS_RunGC(rt); return JS_UNDEFINED; }
static JSValue j_savedir(JSContext *c, JSValueConst t, int n, JSValueConst *a) { return JS_NewString(c, savedir); }
static JSValue j_mkdir(JSContext *c, JSValueConst t, int n, JSValueConst *a) { const char *p = JS_ToCString(c, a[0]); mkdir(p, 0755); JS_FreeCString(c, p); return JS_UNDEFINED; }
static JSValue j_aread(JSContext *c, JSValueConst t, int n, JSValueConst *a) { const char *nm = JS_ToCString(c, a[0]); char p[1024]; snprintf(p, sizeof p, "%s/%s", root, nm); JS_FreeCString(c, nm); FILE *f = fopen(p, "rb"); if (!f) return JS_NULL; fseek(f, 0, SEEK_END); long sz = ftell(f); fseek(f, 0, SEEK_SET); char *b = malloc(sz + 1); size_t r = fread(b, 1, sz, f); fclose(f); JSValue v = JS_NewStringLen(c, b, r); free(b); return v; }
static JSValue j_fread(JSContext *c, JSValueConst t, int n, JSValueConst *a) { const char *nm = JS_ToCString(c, a[0]); char p[1024]; snprintf(p, sizeof p, "%s/%s", savedir, nm); JS_FreeCString(c, nm); FILE *f = fopen(p, "rb"); if (!f) return JS_NULL; fseek(f, 0, SEEK_END); long sz = ftell(f); fseek(f, 0, SEEK_SET); char *b = malloc(sz + 1); size_t r = fread(b, 1, sz, f); fclose(f); JSValue v = JS_NewStringLen(c, b, r); free(b); return v; }
static JSValue j_fwrite(JSContext *c, JSValueConst t, int n, JSValueConst *a) { const char *nm = JS_ToCString(c, a[0]); size_t len; const char *d = JS_ToCStringLen(c, &len, a[1]); char p[1024], tmp[1030]; snprintf(p, sizeof p, "%s/%s", savedir, nm); snprintf(tmp, sizeof tmp, "%s.tmp", p); FILE *f = fopen(tmp, "wb"); if (f) { fwrite(d, 1, len, f); fclose(f); rename(tmp, p); } JS_FreeCString(c, nm); JS_FreeCString(c, d); return JS_UNDEFINED; }
// --- audio (sólo música, con SDL2_mixer).  El SFX procedural del juego es Web Audio puro: no se puede portar sin reescribir
// el motor, así que lo dejamos silenciado en el shim.  Cada pista de audio/musica/*.mp3 ocupa un slot en `musics[]`.
static Mix_Music *musics[32]; static int audio_ok = 0;
static JSValue j_audio_init(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (audio_ok) return JS_NewInt32(c, 1);
  if (SDL_InitSubSystem(SDL_INIT_AUDIO) < 0) { fprintf(stderr, "audio: %s\n", SDL_GetError()); return JS_NewInt32(c, 0); }
  int flags = MIX_INIT_MP3 | MIX_INIT_OGG; if ((Mix_Init(flags) & flags) != flags) fprintf(stderr, "Mix_Init parcial: %s\n", Mix_GetError());
  if (Mix_OpenAudio(44100, MIX_DEFAULT_FORMAT, 2, 1024) < 0) { fprintf(stderr, "Mix_OpenAudio: %s\n", Mix_GetError()); return JS_NewInt32(c, 0); }
  audio_ok = 1;
  extern void sfx_hook_up(void);   // definida después junto al synth: prende ns_buf y engancha Mix_RegisterEffect sobre POST
  sfx_hook_up();
  return JS_NewInt32(c, 1);
}
static JSValue j_mus_load(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!audio_ok) return JS_NewInt32(c, -1);
  const char *rel = JS_ToCString(c, a[0]); char p[1024]; snprintf(p, sizeof p, "%s/%s", root, rel); JS_FreeCString(c, rel);
  Mix_Music *m = Mix_LoadMUS(p); if (!m) { fprintf(stderr, "LoadMUS %s: %s\n", p, Mix_GetError()); return JS_NewInt32(c, -1); }
  for (int i = 0; i < 32; i++) if (!musics[i]) { musics[i] = m; return JS_NewInt32(c, i); }
  Mix_FreeMusic(m); return JS_NewInt32(c, -1);
}
static JSValue j_mus_play(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!audio_ok) return JS_NewInt32(c, -1);
  int idx = -1, loops = -1, fade_ms = 0; double from = 0;
  if (n >= 1) JS_ToInt32(c, &idx, a[0]); if (n >= 2) JS_ToInt32(c, &loops, a[1]); if (n >= 3) JS_ToInt32(c, &fade_ms, a[2]); if (n >= 4) JS_ToFloat64(c, &from, a[3]);
  if (idx < 0 || idx >= 32 || !musics[idx]) return JS_NewInt32(c, -1);
  int r = fade_ms > 0 ? Mix_FadeInMusicPos(musics[idx], loops, fade_ms, from) : Mix_PlayMusic(musics[idx], loops);
  if (r == 0 && from > 0 && fade_ms == 0) Mix_SetMusicPosition(from);
  return JS_NewInt32(c, r);
}
static JSValue j_mus_stop(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (!audio_ok) return JS_UNDEFINED; int fade_ms = 0; if (n >= 1) JS_ToInt32(c, &fade_ms, a[0]); if (fade_ms > 0) Mix_FadeOutMusic(fade_ms); else Mix_HaltMusic(); return JS_UNDEFINED; }
static JSValue j_mus_pause(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (audio_ok) Mix_PauseMusic(); return JS_UNDEFINED; }
static JSValue j_mus_resume(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (audio_ok) Mix_ResumeMusic(); return JS_UNDEFINED; }
static JSValue j_mus_volume(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (!audio_ok) return JS_UNDEFINED; double v; JS_ToFloat64(c, &v, a[0]); int v128 = (int)(v * 128.0); if (v128 < 0) v128 = 0; if (v128 > 128) v128 = 128; Mix_VolumeMusic(v128); return JS_UNDEFINED; }
static JSValue j_mus_pos(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (!audio_ok) return JS_NewFloat64(c, 0); return JS_NewFloat64(c, Mix_GetMusicPosition(NULL)); }
static JSValue j_mus_dur(JSContext *c, JSValueConst t, int n, JSValueConst *a) { int idx; JS_ToInt32(c, &idx, a[0]); if (!audio_ok || idx < 0 || idx >= 32 || !musics[idx]) return JS_NewFloat64(c, 0); return JS_NewFloat64(c, Mix_MusicDuration(musics[idx])); }
static JSValue j_mus_playing(JSContext *c, JSValueConst t, int n, JSValueConst *a) { return JS_NewInt32(c, audio_ok ? Mix_PlayingMusic() : 0); }
// --- SFX: segundo SDL_AudioDevice en modo cola.  Paralelo a SDL_mixer (que se queda con la música).
//     JS genera PCM estéreo F32 cada tick con el motor de WebAudio (shim.js) y se lo pasa acá.
#define PCM_RATE 44100
#define PCM_CH 2
static SDL_AudioDeviceID pcm_dev = 0;
static JSValue j_pcm_init(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (pcm_dev) return JS_NewInt32(c, 1);
  if (!getenv("R36_SFX")) return JS_NewInt32(c, 0);   // SFX procedural desactivado por defecto: el motor en JS es lento (QuickJS sin JIT) y choca con Mix_OpenAudio
  if (SDL_WasInit(SDL_INIT_AUDIO) == 0) if (SDL_InitSubSystem(SDL_INIT_AUDIO) < 0) { fprintf(stderr, "pcm init: %s\n", SDL_GetError()); return JS_NewInt32(c, 0); }
  SDL_AudioSpec want = {0}, have = {0};
  want.freq = PCM_RATE; want.format = AUDIO_F32SYS; want.channels = PCM_CH; want.samples = 1024;
  pcm_dev = SDL_OpenAudioDevice(NULL, 0, &want, &have, 0);
  if (!pcm_dev) { fprintf(stderr, "pcm open: %s\n", SDL_GetError()); return JS_NewInt32(c, 0); }
  SDL_PauseAudioDevice(pcm_dev, 0);
  return JS_NewInt32(c, 1);
}
static JSValue j_pcm_queue(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!pcm_dev) return JS_UNDEFINED;
  size_t off, len; JSValue buf = JS_GetTypedArrayBuffer(c, a[0], &off, &len, NULL);
  if (JS_IsException(buf)) { return JS_UNDEFINED; }
  size_t bsz; uint8_t *bytes = JS_GetArrayBuffer(c, &bsz, buf);
  if (bytes) SDL_QueueAudio(pcm_dev, bytes + off, len);
  JS_FreeValue(c, buf);
  return JS_UNDEFINED;
}
static JSValue j_pcm_queued(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!pcm_dev) return JS_NewInt32(c, 0);
  return JS_NewInt32(c, SDL_GetQueuedAudioSize(pcm_dev) / (sizeof(float) * PCM_CH));   // frames
}
static JSValue j_pcm_rate(JSContext *c, JSValueConst t, int n, JSValueConst *a) { return JS_NewInt32(c, PCM_RATE); }
// --- Synth propio de SFX: tono/ruido/metal hechos en C y sumados a la salida del mixer (Mix_RegisterEffect sobre MIX_CHANNEL_POST).
//     El bundle del juego llama a window.tono/ruido/metal (sedeado en pack.sh) que redirige a __sfx_tono/ruido/metal cuando __lite.
#include <math.h>
#define SR 44100
#define VOICES 48
#define NOISE_N 88200
typedef struct { int act, type; double t0, t1, f0, f1, vol, atk, pan, ph, ph2; int ftype; double ff0, ff1, fq, zL1, zL2, zR1, zR2, nidx, nrate; int metal; double razon, idx0, idx1; } Vc;
static Vc vc[VOICES]; static double synth_clk = 0; static float ns_buf[NOISE_N]; static int synth_on = 0;
static void synth_mix(int chan, void *stream, int len, void *udata);   // fwd
static double env_at(Vc *v, double t) { double s = t - v->t0, d = v->t1 - v->t0; if (s < 0) return 0; if (s < v->atk) return (s / v->atk) * v->vol; double k = (s - v->atk) / (d - v->atk); if (k >= 1) return 0; double a = v->vol > 0 ? v->vol : 0.0001; return a * pow(0.0001 / a, k); }
static double freq_at(Vc *v, double t) { if (v->f1 == v->f0) return v->f0; double d = v->t1 - v->t0, s = t - v->t0, k = s / d; if (k < 0) k = 0; if (k > 1) k = 1; double a = v->f0 > 0 ? v->f0 : 0.00001, b = v->f1 > 0 ? v->f1 : 0.00001; return a * pow(b / a, k); }
static int alloc_vc() { for (int i = 0; i < VOICES; i++) if (!vc[i].act) return i; int ol = 0; double ot = vc[0].t1; for (int i = 1; i < VOICES; i++) if (vc[i].t1 < ot) { ol = i; ot = vc[i].t1; } return ol; }
static int type_of(const char *s) { if (!s) return 0; if (!strcmp(s, "square")) return 1; if (!strcmp(s, "sawtooth")) return 2; if (!strcmp(s, "triangle")) return 3; return 0; }
static int ft_of(const char *s) { if (!s) return 1; if (!strcmp(s, "lowpass")) return 1; if (!strcmp(s, "highpass")) return 2; if (!strcmp(s, "bandpass")) return 3; return 1; }
static JSValue j_sfx_init(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (!synth_on) { for (int i = 0; i < NOISE_N; i++) ns_buf[i] = (rand() / (float)RAND_MAX) * 2 - 1; synth_on = 1; } return JS_NewInt32(c, 1); }
static JSValue j_sfx_tono(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!synth_on) return JS_UNDEFINED; double f0, f1, dur, vol, atk, pan; const char *tp = NULL;
  JS_ToFloat64(c, &f0, a[0]); JS_ToFloat64(c, &f1, a[1]); JS_ToFloat64(c, &dur, a[2]); tp = JS_ToCString(c, a[3]); JS_ToFloat64(c, &vol, a[4]); JS_ToFloat64(c, &atk, a[5]); JS_ToFloat64(c, &pan, a[6]);
  int vi = alloc_vc(); Vc *v = &vc[vi]; memset(v, 0, sizeof *v); v->act = 1; v->type = type_of(tp); v->t0 = synth_clk + 0.005; v->t1 = v->t0 + dur; v->f0 = f0; v->f1 = f1; v->vol = vol; v->atk = atk > 0 ? atk : 0.004; v->pan = pan; v->metal = 0;
  if (tp) JS_FreeCString(c, tp); return JS_UNDEFINED;
}
static JSValue j_sfx_ruido(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!synth_on) return JS_UNDEFINED; double f0, f1, dur, vol, q, atk, pan; const char *flt = NULL;
  JS_ToFloat64(c, &f0, a[0]); JS_ToFloat64(c, &f1, a[1]); JS_ToFloat64(c, &dur, a[2]); JS_ToFloat64(c, &vol, a[3]); flt = JS_ToCString(c, a[4]); JS_ToFloat64(c, &q, a[5]); JS_ToFloat64(c, &atk, a[6]); JS_ToFloat64(c, &pan, a[7]);
  int vi = alloc_vc(); Vc *v = &vc[vi]; memset(v, 0, sizeof *v); v->act = 1; v->type = 4; v->t0 = synth_clk + 0.005; v->t1 = v->t0 + dur; v->vol = vol; v->atk = atk > 0 ? atk : 0.003; v->pan = pan;
  v->ftype = ft_of(flt); v->ff0 = f0; v->ff1 = f1; v->fq = q > 0.1 ? q : 1; v->nrate = 0.9 + (rand() / (double)RAND_MAX) * 0.2; v->nidx = (rand() / (double)RAND_MAX) * (NOISE_N - 1000);
  if (flt) JS_FreeCString(c, flt); return JS_UNDEFINED;
}
static JSValue j_sfx_metal(JSContext *c, JSValueConst t, int n, JSValueConst *a) {
  if (!synth_on) return JS_UNDEFINED; double f, dur, vol, razon, indice, pan;
  JS_ToFloat64(c, &f, a[0]); JS_ToFloat64(c, &dur, a[1]); JS_ToFloat64(c, &vol, a[2]); JS_ToFloat64(c, &razon, a[3]); JS_ToFloat64(c, &indice, a[4]); JS_ToFloat64(c, &pan, a[5]);
  int vi = alloc_vc(); Vc *v = &vc[vi]; memset(v, 0, sizeof *v); v->act = 1; v->type = 0; v->t0 = synth_clk + 0.005; v->t1 = v->t0 + dur; v->f0 = f; v->f1 = f; v->vol = vol; v->atk = 0.002; v->pan = pan;
  v->metal = 1; v->razon = razon; v->idx0 = f * indice; v->idx1 = f * 0.05; return JS_UNDEFINED;
}
static void biq_coefs(int ft, double f, double q, double sr, double *b0, double *b1, double *b2, double *a1, double *a2) {
  if (f < 10) f = 10; if (f > sr * 0.49) f = sr * 0.49;
  double w = 2 * M_PI * f / sr, cw = cos(w), sw = sin(w), al = sw / (2 * q), a0;
  switch (ft) { case 1: *b0 = (1 - cw) / 2; *b1 = 1 - cw; *b2 = (1 - cw) / 2; a0 = 1 + al; *a1 = -2 * cw; *a2 = 1 - al; break;
    case 2: *b0 = (1 + cw) / 2; *b1 = -(1 + cw); *b2 = (1 + cw) / 2; a0 = 1 + al; *a1 = -2 * cw; *a2 = 1 - al; break;
    default: *b0 = al; *b1 = 0; *b2 = -al; a0 = 1 + al; *a1 = -2 * cw; *a2 = 1 - al; break; }
  *b0 /= a0; *b1 /= a0; *b2 /= a0; *a1 /= a0; *a2 /= a0;
}
static void synth_mix(int chan, void *stream, int len, void *udata) {
  (void)chan; (void)udata; if (!synth_on) return;
  int nf = len / (sizeof(short) * 2); short *s = (short *)stream;
  for (int i = 0; i < nf; i++) {
    double t = synth_clk + (double)i / SR, aL = 0, aR = 0;
    for (int k = 0; k < VOICES; k++) {
      Vc *v = &vc[k]; if (!v->act) continue; if (t >= v->t1 + 0.03) { v->act = 0; continue; } if (t < v->t0) continue;
      double samp = 0; double e = env_at(v, t);
      if (v->type == 4) {   // ruido filtrado
        int ni = (int)v->nidx; if (ni >= NOISE_N) { v->nidx -= NOISE_N; ni = (int)v->nidx; } samp = ns_buf[ni]; v->nidx += v->nrate;
        if (v->ftype) { double ff = v->ff1 == v->ff0 ? v->ff0 : v->ff0 * pow((v->ff1 > 0 ? v->ff1 : 0.00001) / (v->ff0 > 0 ? v->ff0 : 0.00001), (t - v->t0) / (v->t1 - v->t0));
          double b0, b1, b2, a1, a2; biq_coefs(v->ftype, ff, v->fq, SR, &b0, &b1, &b2, &a1, &a2);
          double y = b0 * samp + v->zL1; v->zL1 = b1 * samp + v->zL2 - a1 * y; v->zL2 = b2 * samp - a2 * y; samp = y; }
      } else if (v->metal) {
        double fc = v->f0, k = (t - v->t0) / (v->t1 - v->t0); if (k < 0) k = 0; if (k > 1) k = 1;
        double idx = v->idx0 * pow((v->idx1 > 0 ? v->idx1 : 0.00001) / (v->idx0 > 0 ? v->idx0 : 0.00001), k);
        double mod_s = sin(v->ph2 * 2 * M_PI) * idx;
        v->ph2 += (fc * v->razon) / SR; if (v->ph2 >= 1) v->ph2 -= 1;
        v->ph += (fc + mod_s) / SR; if (v->ph >= 1) v->ph -= 1; if (v->ph < 0) v->ph += 1;
        samp = sin(v->ph * 2 * M_PI);
      } else {
        double fr = freq_at(v, t); v->ph += fr / SR; if (v->ph >= 1) v->ph -= 1;
        switch (v->type) { case 0: samp = sin(v->ph * 2 * M_PI); break; case 1: samp = v->ph < 0.5 ? 1 : -1; break; case 2: samp = v->ph * 2 - 1; break; case 3: samp = v->ph < 0.5 ? v->ph * 4 - 1 : 3 - v->ph * 4; break; }
      }
      samp *= e; double gL = v->pan < 0 ? 1 : 1 - v->pan, gR = v->pan < 0 ? 1 + v->pan : 1;
      aL += samp * gL; aR += samp * gR;
    }
    int oL = s[i * 2] + (int)(aL * 12000), oR = s[i * 2 + 1] + (int)(aR * 12000);
    if (oL > 32767) oL = 32767; if (oL < -32768) oL = -32768; if (oR > 32767) oR = 32767; if (oR < -32768) oR = -32768;
    s[i * 2] = oL; s[i * 2 + 1] = oR;
  }
  synth_clk += (double)nf / SR;
}
static JSValue j_sfx_attach(JSContext *c, JSValueConst t, int n, JSValueConst *a) { if (!synth_on) return JS_NewInt32(c, 0); return JS_NewInt32(c, Mix_RegisterEffect(MIX_CHANNEL_POST, synth_mix, NULL, NULL) ? 1 : 0); }
void sfx_hook_up(void) { if (!synth_on) { for (int i = 0; i < NOISE_N; i++) ns_buf[i] = (rand() / (float)RAND_MAX) * 2 - 1; synth_on = 1; } if (Mix_RegisterEffect(MIX_CHANNEL_POST, synth_mix, NULL, NULL) == 0) fprintf(stderr, "RegisterEffect: %s\n", Mix_GetError()); }
static void run_jobs(void) { JSContext *c2; int r; while ((r = JS_ExecutePendingJob(rt, &c2)) > 0) {} if (r < 0) { JSValue e = JS_GetException(c2); const char *s = JS_ToCString(c2, e); fprintf(stderr, "job: %s\n", s); JS_FreeCString(c2, s); JS_FreeValue(c2, e); } }
static void dump_exc(JSContext *c) { JSValue e = JS_GetException(c); const char *s = JS_ToCString(c, e); fprintf(stderr, "EXC: %s\n", s ? s : "?"); if (s) JS_FreeCString(c, s); JSValue st = JS_GetPropertyStr(c, e, "stack"); const char *ss = JS_IsUndefined(st) ? NULL : JS_ToCString(c, st); if (ss) { fprintf(stderr, "%s\n", ss); JS_FreeCString(c, ss); } JS_FreeValue(c, st); JS_FreeValue(c, e); }
static char *slurp(const char *p, size_t *n) { FILE *f = fopen(p, "rb"); if (!f) return NULL; fseek(f, 0, SEEK_END); long sz = ftell(f); fseek(f, 0, SEEK_SET); char *b = malloc(sz + 1); *n = fread(b, 1, sz, f); b[*n] = 0; fclose(f); return b; }
static int eval_file(const char *p) { size_t n; char *s = slurp(p, &n); if (!s) { fprintf(stderr, "no puedo leer %s\n", p); return -1; } JSValue v = JS_Eval(ctx, s, n, p, JS_EVAL_TYPE_GLOBAL); free(s); if (JS_IsException(v)) { dump_exc(ctx); return -1; } JS_FreeValue(ctx, v); return 0; }
static void call0(const char *fn, int argc, JSValue *argv) { JSValue g = JS_GetGlobalObject(ctx), f = JS_GetPropertyStr(ctx, g, fn); if (JS_IsFunction(ctx, f)) { JSValue r = JS_Call(ctx, f, g, argc, argv); if (JS_IsException(r)) dump_exc(ctx); JS_FreeValue(ctx, r); } JS_FreeValue(ctx, f); JS_FreeValue(ctx, g); }
static const char *code_of(SDL_Scancode s) {
  switch (s) { case SDL_SCANCODE_LEFT: return "ArrowLeft"; case SDL_SCANCODE_RIGHT: return "ArrowRight"; case SDL_SCANCODE_UP: return "ArrowUp"; case SDL_SCANCODE_DOWN: return "ArrowDown";
    case SDL_SCANCODE_A: return "KeyA"; case SDL_SCANCODE_D: return "KeyD"; case SDL_SCANCODE_W: return "KeyW"; case SDL_SCANCODE_S: return "KeyS"; case SDL_SCANCODE_Z: return "KeyZ"; case SDL_SCANCODE_X: return "KeyX"; case SDL_SCANCODE_C: return "KeyC";
    case SDL_SCANCODE_J: return "KeyJ"; case SDL_SCANCODE_K: return "KeyK"; case SDL_SCANCODE_Q: return "KeyQ"; case SDL_SCANCODE_I: return "KeyI"; case SDL_SCANCODE_F: return "KeyF"; case SDL_SCANCODE_L: return "KeyL"; case SDL_SCANCODE_M: return "KeyM"; case SDL_SCANCODE_B: return "KeyB";
    case SDL_SCANCODE_SPACE: return "Space"; case SDL_SCANCODE_RETURN: return "Enter"; case SDL_SCANCODE_ESCAPE: return "Escape"; case SDL_SCANCODE_TAB: return "Tab"; case SDL_SCANCODE_LSHIFT: return "ShiftLeft"; case SDL_SCANCODE_RSHIFT: return "ShiftRight"; default: return NULL; } }
static void send_key(const char *type, const char *code) { JSValue a[3] = { JS_NewString(ctx, type), JS_NewString(ctx, code), JS_NewString(ctx, code) }; call0("__key", 3, a); for (int i = 0; i < 3; i++) JS_FreeValue(ctx, a[i]); }
static const char *btn_code(int b) {   // mando estándar SDL → teclas del juego
  switch (b) { case SDL_CONTROLLER_BUTTON_DPAD_LEFT: return "ArrowLeft"; case SDL_CONTROLLER_BUTTON_DPAD_RIGHT: return "ArrowRight"; case SDL_CONTROLLER_BUTTON_DPAD_UP: return "ArrowUp"; case SDL_CONTROLLER_BUTTON_DPAD_DOWN: return "ArrowDown";
    case SDL_CONTROLLER_BUTTON_A: return "KeyZ"; case SDL_CONTROLLER_BUTTON_B: return "KeyX"; case SDL_CONTROLLER_BUTTON_X: return "KeyC"; case SDL_CONTROLLER_BUTTON_Y: return "KeyQ";
    case SDL_CONTROLLER_BUTTON_LEFTSHOULDER: return "KeyF"; case SDL_CONTROLLER_BUTTON_RIGHTSHOULDER: return "KeyM"; case SDL_CONTROLLER_BUTTON_START: return "Escape"; case SDL_CONTROLLER_BUTTON_BACK: return "Tab"; default: return NULL; } }
int main(int argc, char **argv) {
  int W = 640, H = 480, windowed = 0, frames_max = -1, shot = 0; const char *shotf = NULL; int autostart = 1, filter = 0, devmode = 0, lite_flag = 0, bake = 0; const char *evalf = NULL;
  for (int i = 1; i < argc; i++) { if (!strcmp(argv[i], "--root") && i + 1 < argc) strncpy(root, argv[++i], 511); else if (!strcmp(argv[i], "--save") && i + 1 < argc) strncpy(savedir, argv[++i], 511); else if (!strcmp(argv[i], "--size") && i + 2 < argc) { W = atoi(argv[++i]); H = atoi(argv[++i]); }
    else if (!strcmp(argv[i], "--windowed")) windowed = 1; else if (!strcmp(argv[i], "--frames") && i + 1 < argc) frames_max = atoi(argv[++i]); else if (!strcmp(argv[i], "--shot") && i + 1 < argc) shotf = argv[++i]; else if (!strcmp(argv[i], "--filter") && i + 1 < argc) filter = atoi(argv[++i]); else if (!strcmp(argv[i], "--lite")) { canvas_set_lite(1); lite_flag = 1; } else if (!strcmp(argv[i], "--dev")) devmode = 1; else if (!strcmp(argv[i], "--bake")) { bake = 1; devmode = 1; } else if (!strcmp(argv[i], "--eval") && i + 1 < argc) evalf = argv[++i]; else if (!strcmp(argv[i], "--notitle")) autostart = 1; else if (!strcmp(argv[i], "--manual")) autostart = 0; }
  (void)shot; canvas_set_filter(filter); if (getenv("R36_PROF")) canvas_prof(1); if (getenv("R36_NOCV")) canvas_set_nocv(1);
  if (SDL_Init(SDL_INIT_VIDEO | SDL_INIT_GAMECONTROLLER | SDL_INIT_TIMER) < 0) { fprintf(stderr, "SDL: %s\n", SDL_GetError()); return 1; }
  #ifdef GPU
  SDL_GL_SetAttribute(SDL_GL_CONTEXT_PROFILE_MASK, SDL_GL_CONTEXT_PROFILE_ES); SDL_GL_SetAttribute(SDL_GL_CONTEXT_MAJOR_VERSION, 2); SDL_GL_SetAttribute(SDL_GL_CONTEXT_MINOR_VERSION, 0); SDL_GL_SetAttribute(SDL_GL_STENCIL_SIZE, 8);
  SDL_Window *win = SDL_CreateWindow("Sasurai", SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED, windowed ? W * 2 : W, windowed ? H * 2 : H, SDL_WINDOW_OPENGL | (windowed ? SDL_WINDOW_RESIZABLE : SDL_WINDOW_FULLSCREEN_DESKTOP));
  if (!win) { fprintf(stderr, "ventana GL: %s\n", SDL_GetError()); return 1; }
  SDL_GLContext glc = SDL_GL_CreateContext(win); if (!glc) { fprintf(stderr, "contexto GLES2: %s\n", SDL_GetError()); return 1; } SDL_GL_SetSwapInterval(getenv("R36_NOVSYNC") ? 0 : 1); SDL_ShowCursor(0);
  fprintf(stderr, "GL: %s | %s\n", glGetString(GL_RENDERER), glGetString(GL_VERSION));
  NVGcontext *vgc = nvgCreateGLES2(1 | 2); if (!vgc) { fprintf(stderr, "NanoVG no arranca\n"); return 1; } gpu_init(vgc, root);
#else
  SDL_Window *win = SDL_CreateWindow("Sasurai", SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED, windowed ? W * 2 : W, windowed ? H * 2 : H, windowed ? SDL_WINDOW_RESIZABLE : SDL_WINDOW_FULLSCREEN_DESKTOP);
  SDL_Renderer *rend = SDL_CreateRenderer(win, -1, SDL_RENDERER_ACCELERATED | SDL_RENDERER_PRESENTVSYNC); if (!rend) rend = SDL_CreateRenderer(win, -1, SDL_RENDERER_SOFTWARE);
  SDL_RenderSetLogicalSize(rend, W, H); SDL_ShowCursor(0);
#endif
  for (int i = 0; i < SDL_NumJoysticks(); i++) if (SDL_IsGameController(i)) SDL_GameControllerOpen(i);
  rt = JS_NewRuntime(); JS_SetMemoryLimit(rt, 600u << 20); JS_SetGCThreshold(rt, (size_t)getenv("R36_GC") ? (size_t)atoi(getenv("R36_GC")) * 1024 * 1024 : (size_t)96 << 20); JS_SetMaxStackSize(rt, 4u << 20); ctx = JS_NewContext(rt); canvas_init(ctx);
  { JSValue g = JS_GetGlobalObject(ctx); JS_SetPropertyStr(ctx, g, "__now", JS_NewCFunction(ctx, j_now, "__now", 0)); JS_SetPropertyStr(ctx, g, "__print", JS_NewCFunction(ctx, j_print, "__print", 1)); JS_SetPropertyStr(ctx, g, "__set_main", JS_NewCFunction(ctx, j_set_main, "__set_main", 1));
    JS_SetPropertyStr(ctx, g, "__quit", JS_NewCFunction(ctx, j_quit, "__quit", 0)); JS_SetPropertyStr(ctx, g, "__gc", JS_NewCFunction(ctx, j_gc, "__gc", 0));
    JS_SetPropertyStr(ctx, g, "__audio_init", JS_NewCFunction(ctx, j_audio_init, "__audio_init", 0));
    JS_SetPropertyStr(ctx, g, "__mus_load", JS_NewCFunction(ctx, j_mus_load, "__mus_load", 1));
    JS_SetPropertyStr(ctx, g, "__mus_play", JS_NewCFunction(ctx, j_mus_play, "__mus_play", 4));
    JS_SetPropertyStr(ctx, g, "__mus_stop", JS_NewCFunction(ctx, j_mus_stop, "__mus_stop", 1));
    JS_SetPropertyStr(ctx, g, "__mus_pause", JS_NewCFunction(ctx, j_mus_pause, "__mus_pause", 0));
    JS_SetPropertyStr(ctx, g, "__mus_resume", JS_NewCFunction(ctx, j_mus_resume, "__mus_resume", 0));
    JS_SetPropertyStr(ctx, g, "__mus_volume", JS_NewCFunction(ctx, j_mus_volume, "__mus_volume", 1));
    JS_SetPropertyStr(ctx, g, "__mus_pos", JS_NewCFunction(ctx, j_mus_pos, "__mus_pos", 0));
    JS_SetPropertyStr(ctx, g, "__mus_dur", JS_NewCFunction(ctx, j_mus_dur, "__mus_dur", 1));
    JS_SetPropertyStr(ctx, g, "__mus_playing", JS_NewCFunction(ctx, j_mus_playing, "__mus_playing", 0));
    JS_SetPropertyStr(ctx, g, "__pcm_init", JS_NewCFunction(ctx, j_pcm_init, "__pcm_init", 0));
    JS_SetPropertyStr(ctx, g, "__pcm_queue", JS_NewCFunction(ctx, j_pcm_queue, "__pcm_queue", 1));
    JS_SetPropertyStr(ctx, g, "__pcm_queued", JS_NewCFunction(ctx, j_pcm_queued, "__pcm_queued", 0));
    JS_SetPropertyStr(ctx, g, "__pcm_rate", JS_NewCFunction(ctx, j_pcm_rate, "__pcm_rate", 0));
    JS_SetPropertyStr(ctx, g, "__sfx_init", JS_NewCFunction(ctx, j_sfx_init, "__sfx_init", 0));
    JS_SetPropertyStr(ctx, g, "__sfx_tono", JS_NewCFunction(ctx, j_sfx_tono, "__sfx_tono", 7));
    JS_SetPropertyStr(ctx, g, "__sfx_ruido", JS_NewCFunction(ctx, j_sfx_ruido, "__sfx_ruido", 8));
    JS_SetPropertyStr(ctx, g, "__sfx_metal", JS_NewCFunction(ctx, j_sfx_metal, "__sfx_metal", 6));
    JS_SetPropertyStr(ctx, g, "__sfx_attach", JS_NewCFunction(ctx, j_sfx_attach, "__sfx_attach", 0)); JS_SetPropertyStr(ctx, g, "__save_dir", JS_NewCFunction(ctx, j_savedir, "__save_dir", 0)); JS_SetPropertyStr(ctx, g, "__mkdir", JS_NewCFunction(ctx, j_mkdir, "__mkdir", 1)); JS_SetPropertyStr(ctx, g, "__asset_read", JS_NewCFunction(ctx, j_aread, "__asset_read", 1)); JS_SetPropertyStr(ctx, g, "__asset_root", JS_NewCFunction(ctx, j_root, "__asset_root", 0)); JS_SetPropertyStr(ctx, g, "__file_read", JS_NewCFunction(ctx, j_fread, "__file_read", 1)); JS_SetPropertyStr(ctx, g, "__file_write", JS_NewCFunction(ctx, j_fwrite, "__file_write", 2)); JS_FreeValue(ctx, g); }
  char p[1024]; snprintf(p, sizeof p, "%s/shim.js", root); if (eval_file(p)) return 2;
  snprintf(p, sizeof p, "%s/audio.js", root); eval_file(p);   // motor Web Audio (si falta, el juego juega mudo)
  { char js[200]; snprintf(js, sizeof js, "window.innerWidth=%d;window.innerHeight=%d;%s", W, H, devmode ? "location.search='?dev';" : "");
    if (lite_flag) strcat(js, "window.__lite=1;"); if (getenv("R36_PROF")) strcat(js, "window.__prof=1;"); JS_FreeValue(ctx, JS_Eval(ctx, js, strlen(js), "<size>", 0)); }
  double t0 = now_ms(); snprintf(p, sizeof p, "%s/bundle.js", root); if (eval_file(p)) return 3; run_jobs(); fprintf(stderr, "bundle cargado en %.0f ms\n", now_ms() - t0);
  if (autostart) { call0("__autostart", 0, NULL); }
  { char bp[1024]; snprintf(bp, sizeof bp, "%s/shim.js", root); call0("__bakeInit", 0, NULL); }
#ifdef GPU
  int tw = 0, th = 0;
#else
  SDL_Texture *tex = NULL; int tw = 0, th = 0;
#endif
  int running = 1, nf = 0; double tf = now_ms(), tlast = tf, js_acc = 0, pr_acc = 0; int fcount = 0;
  while (running) {
    SDL_Event e; while (SDL_PollEvent(&e)) { switch (e.type) { case SDL_QUIT: running = 0; break;
      case SDL_KEYDOWN: case SDL_KEYUP: if (e.key.repeat) break; { const char *cd = code_of(e.key.keysym.scancode); if (cd) send_key(e.type == SDL_KEYDOWN ? "keydown" : "keyup", cd); if (e.type == SDL_KEYDOWN && e.key.keysym.sym == SDLK_F10) running = 0; } break;
      case SDL_CONTROLLERBUTTONDOWN: case SDL_CONTROLLERBUTTONUP: { const char *cd = btn_code(e.cbutton.button); if (cd) send_key(e.type == SDL_CONTROLLERBUTTONDOWN ? "keydown" : "keyup", cd); if (e.type == SDL_CONTROLLERBUTTONDOWN && e.cbutton.button == SDL_CONTROLLER_BUTTON_GUIDE) running = 0; } break;
      case SDL_CONTROLLERDEVICEADDED: SDL_GameControllerOpen(e.cdevice.which); break; } }
    double a = now_ms(); JSValue arg = JS_NewFloat64(ctx, a); call0("__tick", 1, &arg); run_jobs(); double b = now_ms(); js_acc += b - a;
#ifdef GPU
    if (main_cv) { tw = cv_width(main_cv); th = cv_height(main_cv); int dw, dh; SDL_GL_GetDrawableSize(win, &dw, &dh); gpu_present(main_cv, dw, dh); SDL_GL_SwapWindow(win); }
#else
    if (main_cv) { int w = cv_width(main_cv), h = cv_height(main_cv); if (!tex || w != tw || h != th) { if (tex) SDL_DestroyTexture(tex); tex = SDL_CreateTexture(rend, SDL_PIXELFORMAT_ARGB8888, SDL_TEXTUREACCESS_STREAMING, w, h); tw = w; th = h; }
      cairo_surface_t *sf = cv_surface(main_cv); cairo_surface_flush(sf); void *px; int pitch; if (!SDL_LockTexture(tex, NULL, &px, &pitch)) { unsigned char *src = cairo_image_surface_get_data(sf); int st = cairo_image_surface_get_stride(sf); for (int y = 0; y < h; y++) memcpy((char *)px + y * pitch, src + y * st, w * 4); SDL_UnlockTexture(tex); }
      SDL_RenderClear(rend); SDL_RenderCopy(rend, tex, NULL, NULL); SDL_RenderPresent(rend); }
#endif
    double c = now_ms(); pr_acc += c - b; fcount++; nf++;
    if (c - tlast > 2000) { fprintf(stderr, "[%d fps] js=%.1f ms/cuadro  presentar=%.1f ms  canvas=%dx%d\n", (int)(fcount * 1000 / (c - tlast)), js_acc / fcount, pr_acc / fcount, tw, th); canvas_prof_dump(fcount); tlast = c; js_acc = pr_acc = 0; fcount = 0; }
    if (evalf && nf == 60) { eval_file(evalf); }
    if (bake && nf == 60) { char bp[1024]; snprintf(bp, sizeof bp, "%s/bake.js", root); eval_file(bp); }
    if (quit_req) running = 0;
    #ifdef GPU
    if (shotf && nf == 90) { gpu_shot(main_cv, shotf); fprintf(stderr, "captura %s\n", shotf); }
#else
    if (shotf && nf == 90) { cairo_surface_write_to_png(cv_surface(main_cv), shotf); fprintf(stderr, "captura %s\n", shotf); }
#endif
    if (frames_max > 0 && nf >= frames_max) running = 0;
  }
  return 0;
}
