var __print = (typeof print !== "undefined") ? print : function (s) { process.stdout.write(s + "\n"); };
var globalThis_ = (typeof globalThis !== 'undefined') ? globalThis : this;
var window = globalThis_; window.window = window;
var __cnt = { calls: 0 };
function mkCtx(canvas) {
  var base = { canvas: canvas, measureText: function () { return { width: 8 }; },
    createLinearGradient: function () { return { addColorStop: function () {} }; }, createRadialGradient: function () { return { addColorStop: function () {} }; },
    createPattern: function () { return {}; }, getImageData: function () { return { data: new Uint8ClampedArray(4), width: 1, height: 1 }; }, putImageData: function () {} };
  return new Proxy(base, { get: function (t, k) { if (k in t) return t[k]; if (typeof k === 'symbol') return undefined; return function () { __cnt.calls++; }; }, set: function () { __cnt.calls++; return true; } });
}
function mk(name) {
  var t = function () {}; var store = { _n: name };
  return new Proxy(t, {
    get: function (_, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return function () { return 0; };
      if (typeof k === 'symbol') return undefined;
      if (k === 'width' || k === 'height' || k === 'clientWidth' || k === 'clientHeight' || k === 'naturalWidth' || k === 'naturalHeight' || k === 'offsetWidth' || k === 'offsetHeight' || k === 'length') return store[k] !== undefined ? store[k] : 100;
      if (k === 'getContext') return function () { if (!store.ctx) store.ctx = mkCtx(this); return store.ctx; };
      if (k === 'style' || k === 'classList' || k === 'dataset') { if (!store[k]) store[k] = mk(k); return store[k]; }
      if (k === 'complete') return true;
      if (k === 'getBoundingClientRect') return function () { return { left: 0, top: 0, width: 960, height: 540 }; };
      if (k === 'addEventListener') return function (ev, fn) { (store.h = store.h || {})[ev] = fn; };
      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return function () { return []; };
      if (k === 'children' || k === 'childNodes') return [];
      if (k === 'forEach' || k === 'map') return function () {};
      return function () { return mk(k); };
    },
    set: function (_, k, v) { store[k] = v; return true; },
    apply: function () { return mk('ret'); }, construct: function () { return mk('new'); } });
}
var __elements = {};
var document = mk('document');
document.getElementById = function (id) { return __elements[id] || (__elements[id] = mk(id)); };
var __created = [];
document.createElement = function (tag) { var e = mk(tag); __created.push(e); if (tag === 'canvas') { e.width = 300; e.height = 150; } return e; };
document.querySelector = function () { return mk('q'); }; document.querySelectorAll = function () { return []; };
document.documentElement = mk('html'); document.body = mk('body'); document.fonts = { load: function () { return Promise.resolve(); }, ready: Promise.resolve(), check: function () { return true; } }; document.hidden = false;
var localStorage = { _d: {}, getItem: function (k) { return this._d[k] === undefined ? null : this._d[k]; }, setItem: function (k, v) { this._d[k] = String(v); }, removeItem: function (k) { delete this._d[k]; }, clear: function () { this._d = {}; } };
var navigator = { getGamepads: function () { return []; }, userAgent: 'harness', maxTouchPoints: 0, language: 'es' };
var location = { search: '?dev', href: 'http://x/?dev' }; var history = { replaceState: function () {} };
var __t = 0; var performance = { now: function () { return __t; } };
var __raf = null; function requestAnimationFrame(f) { __raf = f; return 1; } function cancelAnimationFrame() {}
window.addEventListener = function () {}; window.removeEventListener = function () {}; window.matchMedia = function () { return { matches: false, addEventListener: function () {}, addListener: function () {} }; };
window.innerWidth = 960; window.innerHeight = 540; window.devicePixelRatio = 1; window.getComputedStyle = function () { return mk('cs'); };
function Image() { var self = this; self.complete = true; self.naturalWidth = 64; self.naturalHeight = 64; self.width = 64; self.height = 64; Object.defineProperty(self, 'src', { set: function (v) { self._src = v; if (self.onload) setTimeout(function () { self.onload(); }, 0); }, get: function () { return self._src; } }); }
function setTimeout(f) { (window.__timers = window.__timers || []).push(f); return 1; } function clearTimeout() {} function setInterval() { return 1; } function clearInterval() {}
var Audio = function () { return mk('audio'); }; var AudioContext = undefined; var webkitAudioContext = undefined;
var ResizeObserver = function () { return { observe: function () {}, disconnect: function () {} }; }; var MutationObserver = ResizeObserver; var Path2D = function () {};
if (typeof OffscreenCanvas === 'undefined') var OffscreenCanvas = undefined;
var __now = (typeof process !== 'undefined' && process.hrtime) ? function () { var h = process.hrtime(); return h[0] * 1e3 + h[1] / 1e6; } : function () { return Date.now(); };
if (typeof URLSearchParams === 'undefined') var URLSearchParams = function (s) { this.get = function () { return null; }; this.has = function () { return false; }; };
if (typeof structuredClone === 'undefined') var structuredClone = function (o) { return JSON.parse(JSON.stringify(o)); };
if (typeof TextEncoder === 'undefined') var TextEncoder = function () { this.encode = function (s) { return []; }; };
