// DOM-lite + Canvas + timers para correr Sasurai sin navegador (runtime r36s). Lo nativo (__cv_*, __img_*, __now, __print, __set_main, __file_*) lo da main.c/canvas.c.
var window = globalThis; window.window = window; window.self = window;
var print = __print; var console = { log: function () { __print([].slice.call(arguments).join(' ')); }, error: function () { __print('ERROR ' + [].slice.call(arguments).map(function (a) { return a && a.stack ? a + '\n' + a.stack : String(a); }).join(' ')); }, warn: function () { __print('WARN ' + [].slice.call(arguments).join(' ')); }, info: function () {}, debug: function () {} };
var performance = { now: function () { return __now(); } };
// ---------- timers / rAF ----------
var __timers = [], __tid = 1, __rafs = [], __rafid = 1;
function setTimeout(f, ms) { var id = __tid++; __timers.push({ id: id, f: f, at: __now() + (ms || 0), every: 0 }); return id; }
function setInterval(f, ms) { var id = __tid++; __timers.push({ id: id, f: f, at: __now() + (ms || 0), every: Math.max(1, ms || 1) }); return id; }
function clearTimeout(id) { for (var i = 0; i < __timers.length; i++) if (__timers[i].id === id) { __timers.splice(i, 1); return; } }
var clearInterval = clearTimeout;
function requestAnimationFrame(f) { var id = __rafid++; __rafs.push({ id: id, f: f }); return id; }
function cancelAnimationFrame(id) { for (var i = 0; i < __rafs.length; i++) if (__rafs[i].id === id) { __rafs.splice(i, 1); return; } }
function __tick(now) {
  var due = []; for (var i = 0; i < __timers.length; i++) if (__timers[i].at <= now) due.push(__timers[i]);
  for (var j = 0; j < due.length; j++) { var t = due[j]; if (t.every) t.at = now + t.every; else clearTimeout(t.id); try { t.f(); } catch (e) { console.error('timer', e && e.stack || e); } }
  var rs = __rafs; __rafs = []; for (var k = 0; k < rs.length; k++) { try { rs[k].f(now); } catch (e) { console.error('raf', e && e.stack || e); } }
}
// ---------- eventos ----------
var __handlers = {};
function __on(ev, fn) { (__handlers[ev] = __handlers[ev] || []).push(fn); }
window.addEventListener = function (ev, fn) { __on(ev, fn); }; window.removeEventListener = function (ev, fn) { var l = __handlers[ev]; if (l) { var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); } };
function __key(type, code, key) { var l = __handlers[type]; if (!l) return; var e = { type: type, code: code, key: key || code, repeat: false, preventDefault: function () {}, stopPropagation: function () {}, target: document.body, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false }; for (var i = 0; i < l.length; i++) { try { l[i](e); } catch (err) { console.error('key', err && err.stack || err); } } }
// ---------- canvas / imagen ----------
function HTMLCanvasElement(w, h) { this._cv = __cv_new(w || 300, h || 150); this._ctx = null; this.style = {}; this.className = ''; this.classList = mkClassList(this); }
Object.defineProperty(HTMLCanvasElement.prototype, 'width', { get: function () { return __cv_size(this._cv)[0]; }, set: function (v) { __cv_resize(this._cv, v | 0, __cv_size(this._cv)[1]); } });
Object.defineProperty(HTMLCanvasElement.prototype, 'height', { get: function () { return __cv_size(this._cv)[1]; }, set: function (v) { __cv_resize(this._cv, __cv_size(this._cv)[0], v | 0); } });
HTMLCanvasElement.prototype.getContext = function (kind) { if (kind !== '2d') return null; if (!this._ctx) { this._ctx = __cv_getctx(this._cv); this._ctx.canvas = this; } return this._ctx; };
HTMLCanvasElement.prototype.addEventListener = function () {}; HTMLCanvasElement.prototype.removeEventListener = function () {};
HTMLCanvasElement.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: this.width, height: this.height, right: this.width, bottom: this.height }; };
HTMLCanvasElement.prototype.toDataURL = function () { return 'data:,'; };
HTMLCanvasElement.prototype.setAttribute = function () {}; HTMLCanvasElement.prototype.focus = function () {};
function Image() { var self = this; this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; this.width = 0; this.height = 0; this._cv = null; this.onload = null; this.onerror = null; }
Object.defineProperty(Image.prototype, 'src', { get: function () { return this._src; }, set: function (v) {
  var self = this; this._src = v; var cv = (v.indexOf('data:') === 0) ? __img_dataurl(v) : __img_file(__asset_root() + '/' + v.replace(/^\.?\//, ''));
  setTimeout(function () { if (cv) { self._cv = cv; var s = __cv_size(cv); self.naturalWidth = self.width = s[0]; self.naturalHeight = self.height = s[1]; self.complete = true; if (self.onload) self.onload(); } else { self.complete = true; if (self.onerror) self.onerror(); } }, 0); } });
Image.prototype.decode = function () { return Promise.resolve(); };
// ---------- elementos genéricos ----------
function mkClassList(el) { var set = {}; return { add: function () { for (var i = 0; i < arguments.length; i++) set[arguments[i]] = 1; }, remove: function () { for (var i = 0; i < arguments.length; i++) delete set[arguments[i]]; }, toggle: function (c, f) { if (f === undefined) f = !set[c]; if (f) set[c] = 1; else delete set[c]; return !!f; }, contains: function (c) { return !!set[c]; }, _set: set }; }
function mk(name) {
  var store = { _n: name, style: {}, classList: null, dataset: {}, children: [], childNodes: [], className: '', hidden: false, textContent: '', innerHTML: '', value: '' }; store.classList = mkClassList(store);
  var t = function () {};
  return new Proxy(t, {
    get: function (_, k) {
      if (k in store) return store[k]; if (k === Symbol.toPrimitive) return function () { return 0; }; if (typeof k === 'symbol') return undefined;
      if (k === 'width' || k === 'height' || k === 'clientWidth' || k === 'clientHeight' || k === 'offsetWidth' || k === 'offsetHeight' || k === 'scrollHeight' || k === 'length') return k === 'clientWidth' || k === 'offsetWidth' ? window.innerWidth : k === 'clientHeight' || k === 'offsetHeight' ? window.innerHeight : 100;
      if (k === 'getBoundingClientRect') return function () { return { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }; };
      if (k === 'addEventListener') return function (ev, fn) { (store['_h_' + ev] = store['_h_' + ev] || []).push(fn); };
      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return function () { return []; };
      if (k === 'appendChild' || k === 'insertBefore' || k === 'append' || k === 'prepend') return function (c) { store.children.push(c); return c; };
      if (k === 'parentElement' || k === 'parentNode' || k === 'offsetParent') return mk('parent');
      if (k === 'forEach' || k === 'map') return function () {};
      if (k === 'setAttribute') return function (a, v) { store['_a_' + a] = v; }; if (k === 'getAttribute') return function (a) { return store['_a_' + a] === undefined ? null : store['_a_' + a]; };
      if (k === 'focus' || k === 'blur' || k === 'click' || k === 'remove' || k === 'removeChild') return function () { if (k === 'click' && store.onclick) store.onclick({ preventDefault: function () {}, stopPropagation: function () {} }); };
      return function () { return mk(k); };
    },
    set: function (_, k, v) { store[k] = v; return true; }, has: function (_, k) { return k in store; }, apply: function () { return mk('ret'); }, construct: function () { return mk('new'); } });
}
var __elements = {}, __created = [], __mainEl = null;
var document = mk('document');
document.getElementById = function (id) { if (id === 'game') { if (!__mainEl) { __mainEl = new HTMLCanvasElement(window.innerWidth, window.innerHeight); __set_main(__mainEl._cv); } return __mainEl; } return __elements[id] || (__elements[id] = mk(id)); };
document.createElement = function (tag) { if (tag === 'canvas') return new HTMLCanvasElement(300, 150); var e = mk(tag); __created.push(e); return e; };
document.querySelector = function (s) { return mk('q'); }; document.querySelectorAll = function () { return []; };
document.documentElement = mk('html'); document.documentElement.classList.add('app'); document.body = mk('body'); document.head = mk('head'); document.hidden = false;
document.addEventListener = function (ev, fn) { __on(ev, fn); }; document.removeEventListener = window.removeEventListener; document.activeElement = null;
document.fonts = { load: function () { return Promise.resolve(); }, ready: Promise.resolve(), check: function () { return true; } };
var navigator = { getGamepads: function () { return []; }, userAgent: 'sasurai-r36s', maxTouchPoints: 0, language: 'es', vibrate: function () {}, serviceWorker: undefined };
var location = { search: '', href: 'r36s://game', hash: '', origin: 'r36s://', pathname: '/' }; var history = { replaceState: function () {} };
window.innerWidth = 640; window.innerHeight = 480; window.devicePixelRatio = 1; window.matchMedia = function () { return { matches: false, addEventListener: function () {}, addListener: function () {} }; };
window.getComputedStyle = function () { return { position: 'static', paddingTop: '0', paddingBottom: '0' }; };
var ResizeObserver = function () { return { observe: function () {}, disconnect: function () {} }; }; var MutationObserver = ResizeObserver; var Path2D = function () {};
/* ---------- Audio: música con SDL2_mixer, SFX silenciado (Web Audio no portado) ----------
   El juego trata la música como `new Audio('audio/musica/x.mp3')` + `actx.createMediaElementSource(a).connect(g)`.
   Acá:
     - Audio arranca con `__mus_init` perezoso, carga por path a un slot, y usa Mix_FadeInMusicPos / Mix_FadeOutMusic.
     - AudioContext y sus nodos (Oscillator, Biquad, Gain, Buffer, Convolver, Compressor, MediaElementSource)
       quedan como stubs que no rompen la cadena pero no suenan.  La única señal útil que propagamos es el
       volumen final que llega al MediaElementSource: lo mapeamos a Mix_VolumeMusic. */
function __audioEnsure() { if (!window.__audio_ok) { window.__audio_ok = __audio_init() ? 1 : 0; } return window.__audio_ok; }
function Audio(src) {
  var self = this; self._handle = -1; self._vol = 1; self.paused = true; self.ended = false; self.duration = 0; self._seek = 0; self.preload = 'auto'; self.crossOrigin = '';
  self._loops = -1; self._listeners = {}; self.onerror = null; self.onended = null; self.onplay = null;
  Object.defineProperty(self, 'currentTime', { get: function () { return self === __musActivo ? (__mus_pos() || self._seek) : self._seek; }, set: function (v) { self._seek = +v || 0; } });
  Object.defineProperty(self, 'src', { get: function () { return self._src || ''; }, set: function (v) {
    self._src = v; if (!__audioEnsure()) { if (self.onerror) setTimeout(function () { self.onerror(); }, 0); return; }
    self._handle = __mus_load(v); if (self._handle < 0) { if (self.onerror) setTimeout(function () { self.onerror(); }, 0); }
    else { self.duration = __mus_dur(self._handle); }
  } });
  Object.defineProperty(self, 'volume', { get: function () { return self._vol; }, set: function (v) { self._vol = Math.max(0, Math.min(1, +v || 0)); if (self === __musActivo) __mus_volume(self._vol); } });
  if (src) self.src = src;
}
var __musActivo = null;
Audio.prototype.play = function () {
  var self = this; if (self._handle < 0) return Promise.reject(new Error('audio sin handle'));
  __musActivo = self; __mus_play(self._handle, self._loops, 0, self.currentTime || 0); __mus_volume(self._vol); self.paused = false;
  if (self.onplay) setTimeout(function () { self.onplay && self.onplay(); }, 0); return Promise.resolve();
};
Audio.prototype.pause = function () { if (this === __musActivo) { __mus_stop(0); __musActivo = null; } this.paused = true; };
Audio.prototype.load = function () {};
Audio.prototype.canPlayType = function () { return 'probably'; };
Audio.prototype.cloneNode = function () { return new Audio(this._src); };
Audio.prototype.addEventListener = function (ev, fn) { (this._listeners[ev] = this._listeners[ev] || []).push(fn); };
Audio.prototype.removeEventListener = function (ev, fn) { var l = this._listeners[ev]; if (!l) return; var i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); };
Audio.prototype.removeAttribute = function (a) { if (a === 'src') { this._src = ''; this._handle = -1; } };
Audio.prototype.setAttribute = function () {};
Object.defineProperty(Audio.prototype, 'loop', { get: function () { return this._loops !== 0; }, set: function (v) { this._loops = v ? -1 : 0; } });

// --- AudioContext (stub): el motor de WebAudio no está portado, pero el bundle arma una cadena de nodos
//     para ambiente/sfx.  Les damos objetos que respondan a .connect/.disconnect y AudioParam con los setters
//     que usa el juego.  La única ruta "útil" es createMediaElementSource(audio).connect(gain): el gain fin
//     ajusta __mus_volume en vivo.
function __param(init, onSet) { var p = { value: init, _v: init };
  p.setValueAtTime = function (v) { this.value = this._v = v; onSet && onSet(v); return this; };
  p.linearRampToValueAtTime = function (v) { this.value = this._v = v; onSet && onSet(v); return this; };
  p.exponentialRampToValueAtTime = function (v) { this.value = this._v = v; onSet && onSet(v); return this; };
  p.setTargetAtTime = function (v) { this.value = this._v = v; onSet && onSet(v); return this; };
  p.setValueCurveAtTime = function (curve) { var f = +curve[curve.length - 1] || 0; this.value = this._v = f; onSet && onSet(f); return this; };
  p.cancelScheduledValues = function () { return this; };
  p.cancelAndHoldAtTime = function () { return this; };
  return p;
}
function __mkNode(kind) { var n = { _n: kind, _dst: null, _srcAudio: null };
  n.connect = function (t) { n._dst = t; if (n._srcAudio && t && t._n === 'gain') t._audio = n._srcAudio; return t; };
  n.disconnect = function () { n._dst = null; };
  return n;
}
function AudioContext() {
  var self = this; self.sampleRate = 44100; self.state = 'running';
  var t0 = __now(); Object.defineProperty(self, 'currentTime', { get: function () { return (__now() - t0) / 1000; } });
  self.destination = __mkNode('dest');
  self.resume = function () { self.state = 'running'; return Promise.resolve(); };
  self.suspend = function () { self.state = 'suspended'; return Promise.resolve(); };
  self.close = function () { return Promise.resolve(); };
  self.createGain = function () { var n = __mkNode('gain'); n.gain = __param(1, function (v) { if (n._audio && n._audio === __musActivo) __mus_volume(v * n._audio._vol); }); return n; };
  self.createOscillator = function () { var n = __mkNode('osc'); n.type = 'sine'; n.frequency = __param(440); n.detune = __param(0); n.start = function () {}; n.stop = function () {}; return n; };
  self.createBiquadFilter = function () { var n = __mkNode('biquad'); n.type = 'lowpass'; n.frequency = __param(1000); n.Q = __param(1); n.gain = __param(0); return n; };
  self.createConvolver = function () { var n = __mkNode('conv'); n.buffer = null; return n; };
  self.createDynamicsCompressor = function () { var n = __mkNode('comp'); n.threshold = __param(-24); n.ratio = __param(12); n.attack = __param(.003); n.release = __param(.25); n.knee = __param(30); return n; };
  self.createDelay = function () { var n = __mkNode('delay'); n.delayTime = __param(0); return n; };
  self.createWaveShaper = function () { var n = __mkNode('shaper'); n.curve = null; return n; };
  self.createStereoPanner = function () { var n = __mkNode('pan'); n.pan = __param(0); return n; };
  self.createBufferSource = function () { var n = __mkNode('bs'); n.buffer = null; n.playbackRate = __param(1); n.start = function () {}; n.stop = function () {}; n.loop = false; return n; };
  self.createMediaElementSource = function (audio) { var n = __mkNode('mes'); n._srcAudio = audio; return n; };
  self.createBuffer = function (ch, len, sr) { return { numberOfChannels: ch, length: len, sampleRate: sr, duration: len / sr, getChannelData: function () { return new Float32Array(len); }, copyFromChannel: function () {}, copyToChannel: function () {} }; };
}
var webkitAudioContext = AudioContext;
if (typeof URLSearchParams === 'undefined') var URLSearchParams = function (s) { this.get = function () { return null; }; this.has = function () { return false; }; };
if (typeof structuredClone === 'undefined') var structuredClone = function (o) { return JSON.parse(JSON.stringify(o)); };
if (typeof TextEncoder === 'undefined') var TextEncoder = function () { this.encode = function () { return []; }; };
// ---------- localStorage con archivo ----------
var localStorage = (function () { var d = {}, dirty = 0; try { var raw = __file_read('save.json'); if (raw) d = JSON.parse(raw); } catch (e) {} 
  function flush() { try { __file_write('save.json', JSON.stringify(d)); } catch (e) {} dirty = 0; }
  return { getItem: function (k) { return d[k] === undefined ? null : d[k]; }, setItem: function (k, v) { d[k] = String(v); flush(); }, removeItem: function (k) { delete d[k]; flush(); }, clear: function () { d = {}; flush(); }, key: function (i) { return Object.keys(d)[i] || null; }, get length() { return Object.keys(d).length; } }; })();
function __autostart() { // pulsa la primera ranura de partida (la UI de títulos todavía no existe en este runtime)
  for (var i = 0; i < __created.length; i++) { var e = __created[i]; if (e.className === 'slot-main') { e.onclick({ preventDefault: function () {} }); return true; } } return false; }

// ---------- arte horneado ----------
var __bakeIdx = null;
function __loadPng(rel) { var cv = __img_file(__asset_root() + '/' + rel); if (!cv) return null; var sz = __cv_size(cv); return { _cv: cv, width: sz[0], height: sz[1], style: {}, getContext: function () { return null; } }; }
function __bakeInit() { var raw = __asset_read('art/manifest.json'); if (!raw) return false; try { __bakeIdx = JSON.parse(raw); __print('arte horneado: ' + Object.keys(__bakeIdx.rooms).length + ' salas'); return true; } catch (e) { return false; } }
window.__bakeLoad = function (room, kind, i) {
  if (!__bakeIdx) return null; var e = __bakeIdx.rooms[room.key]; if (!e) return null;
  if (Math.abs(i.VW - __bakeIdx.VW) > 0.05 || Math.abs(i.VH - __bakeIdx.VH) > 0.05 || e.W !== i.W || e.H !== i.H) return null;   // otra relación de aspecto o sala cambiada
  if (kind === 'terreno') { var b = i.broken || []; for (var k = 0; k < b.length; k++) if (String(b[k]).indexOf(room.key + ':') === 0) return null; return __loadPng('art/' + room.key + '-t.png'); }
  var out = {}; var names = ['far', 'back', 'mid', 'fg'];
  for (var n = 0; n < names.length; n++) { var L = e.layers[names[n]]; if (!L) { out[names[n]] = null; continue; } var c = __loadPng('art/' + room.key + '-' + names[n] + '.png'); if (!c) return null; out[names[n]] = { c: c, f: L.f, R: L.R }; }
  return out;
};
