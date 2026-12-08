// Motor de Web Audio sobre PCM queue de SDL.  Reemplaza el stub del shim: genera samples en JS cada tick,
// los interleva estéreo y los pasa a __pcm_queue (SDL_AudioDevice en cola).  La música sigue por SDL2_mixer
// (createMediaElementSource(a).connect(gain): cuando el gain cambia, actualizamos Mix_VolumeMusic).
(function () {
  var RATE = typeof __pcm_rate === 'function' ? __pcm_rate() : 44100;
  var CHUNK = 1024, STEREO = 2, CHUNK_SEC = CHUNK / RATE, TARGET_FRAMES = CHUNK * 4;   // mantener ~4 chunks en cola (~93 ms)
  var pcmOk = typeof __pcm_init === 'function' && __pcm_init() === 1;
  if (!pcmOk) __print('audio: PCM device no disponible (SFX en silencio)');

  // Tabla de seno para evitar Math.sin en el bucle (QuickJS no JITea)
  var SIN_N = 4096, SIN_MASK = SIN_N - 1, sinTab = new Float32Array(SIN_N);
  for (var i = 0; i < SIN_N; i++) sinTab[i] = Math.sin(i / SIN_N * 2 * Math.PI);
  function sinPh(p) { var i = (p * SIN_N) | 0; return sinTab[i & SIN_MASK]; }

  // --- AudioParam con cola de eventos (automation chunk-accurate: se calcula al inicio de cada chunk) ---
  function Param(def) { this.value = def; this._sched = []; this._cur = def; this._lastT = 0; }
  Param.prototype._sort = function () { this._sched.sort(function (a, b) { return a.t - b.t; }); };
  Param.prototype.setValueAtTime = function (v, t) { this._sched.push({ t: t, op: 'set', v: +v }); this._sort(); return this; };
  Param.prototype.linearRampToValueAtTime = function (v, t) { this._sched.push({ t: t, op: 'lin', v: +v }); this._sort(); return this; };
  Param.prototype.exponentialRampToValueAtTime = function (v, t) { this._sched.push({ t: t, op: 'exp', v: Math.max(0.00001, +v) }); this._sort(); return this; };
  Param.prototype.setTargetAtTime = function (v, t, tc) { this._sched.push({ t: t, op: 'tgt', v: +v, tc: Math.max(0.0001, +tc) }); this._sort(); return this; };
  Param.prototype.setValueCurveAtTime = function (curve, t, dur) { this._sched.push({ t: t, op: 'curve', curve: curve, dur: +dur, v: +curve[curve.length - 1] }); this._sort(); return this; };
  Param.prototype.cancelScheduledValues = function (t) { this._sched = this._sched.filter(function (e) { return e.t < t; }); return this; };
  Param.prototype.cancelAndHoldAtTime = function (t) { this._sched = this._sched.filter(function (e) { return e.t < t; }); return this; };
  Param.prototype._valueAt = function (t) {
    var s = this._sched, cur = this._cur, lastT = this._lastT;
    while (s.length && s[0].t <= t) { var e = s.shift(); if (e.op === 'set' || e.op === 'lin' || e.op === 'exp' || e.op === 'curve') cur = e.v; else if (e.op === 'tgt') cur = e.v; lastT = e.t; }
    if (s.length) {
      var nxt = s[0], dt = nxt.t - lastT, k = dt > 0 ? (t - lastT) / dt : 1; if (k < 0) k = 0; if (k > 1) k = 1;
      if (nxt.op === 'lin') cur = cur + (nxt.v - cur) * k;
      else if (nxt.op === 'exp') { var a = cur || 0.00001; cur = a * Math.pow(Math.max(0.00001, nxt.v) / a, k); }
      else if (nxt.op === 'tgt') { cur = cur + (nxt.v - cur) * (1 - Math.exp(-(t - lastT) / nxt.tc)); }
      else if (nxt.op === 'curve') { var ci = (k * (nxt.curve.length - 1)) | 0; cur = +nxt.curve[ci]; }
    }
    this._cur = cur; this._lastT = lastT; this.value = cur; return cur;
  };

  // --- Nodo base ---
  function mkBuf() { return new Float32Array(CHUNK); }
  function Node(ctx, kind) { this._ctx = ctx; this._kind = kind || 'n'; this._in = []; this._out = null; this._outL = mkBuf(); this._outR = mkBuf(); this._lastT = -1; this._live = true; }
  Node.prototype.connect = function (t) { if (!t || !t._in) return t; this._out = t; t._in.push(this); return t; };
  Node.prototype.disconnect = function () {
    if (!this._out) return;
    var out = this._out, i = out._in.indexOf(this); if (i >= 0) out._in.splice(i, 1);
    this._out = null;
    // cascada: si el padre es un Gain cuyo gain.value ≈ 0 y se quedó sin inputs, es una envolvente agotada → limpiar
    // (los buses del juego tienen gain.value > 0, así que no se tocan.)
    if (out._kind === 'gain' && out._in.length === 0 && Math.abs(out.gain.value) < 0.001 && out._out) {
      setTimeout(function () { out.disconnect(); }, 0);
    }
  };
  Node.prototype._clearOut = function () { var oL = this._outL, oR = this._outR; for (var i = 0; i < CHUNK; i++) { oL[i] = 0; oR[i] = 0; } };
  Node.prototype._mixInputs = function (t0) { this._clearOut(); var oL = this._outL, oR = this._outR, ins = this._in; for (var k = 0; k < ins.length; k++) { var s = ins[k]; s.render(t0); var sL = s._outL, sR = s._outR; for (var i = 0; i < CHUNK; i++) { oL[i] += sL[i]; oR[i] += sR[i]; } } };
  Node.prototype.render = function (t0) { if (this._lastT === t0) return; this._lastT = t0; this._mixInputs(t0); if (this._process) this._process(t0); };

  // --- Destination: el único nodo que termina en el device.  Pump interleaves + queue. ---
  function Dest(ctx) { Node.call(this, ctx, 'dest'); this._il = new Float32Array(CHUNK * STEREO); }
  Dest.prototype = Object.create(Node.prototype);
  Dest.prototype.pump = function (t0) { this.render(t0); var il = this._il, L = this._outL, R = this._outR; for (var i = 0; i < CHUNK; i++) { il[i * 2] = L[i]; il[i * 2 + 1] = R[i]; } if (pcmOk) __pcm_queue(il); };

  // --- Oscillator ---
  function Osc(ctx) { Node.call(this, ctx, 'osc'); this.type = 'sine'; this.frequency = new Param(440); this.detune = new Param(0); this._phase = 0; this._start = null; this._stop = null; this._dead = false; }
  Osc.prototype = Object.create(Node.prototype);
  Osc.prototype.start = function (t) { this._start = (t == null ? this._ctx.currentTime : +t); };
  Osc.prototype.stop = function (t) { this._stop = (t == null ? this._ctx.currentTime : +t); };
  Osc.prototype._process = function (t0) {
    if (this._dead) { this._clearOut(); return; }
    var tEnd = t0 + CHUNK_SEC;
    if (this._start == null || this._start >= tEnd) { this._clearOut(); return; }
    if (this._stop != null && this._stop <= t0) { this._clearOut(); this._dead = true; var that = this; setTimeout(function () { that.disconnect(); }, 0); return; }
    var freq = this.frequency._valueAt(t0), det = this.detune._valueAt(t0), f = freq * Math.pow(2, det / 1200);
    var inc = f / RATE, L = this._outL, R = this._outR, ph = this._phase, type = this.type;
    var si = this._start > t0 ? ((this._start - t0) * RATE) | 0 : 0;
    var so = this._stop != null && this._stop < tEnd ? Math.ceil((this._stop - t0) * RATE) : CHUNK;
    for (var i = 0; i < CHUNK; i++) {
      if (i < si || i >= so) { L[i] = 0; R[i] = 0; continue; }
      var s;
      if (type === 'sine') s = sinPh(ph);
      else if (type === 'square') s = ph < .5 ? 1 : -1;
      else if (type === 'sawtooth') s = ph * 2 - 1;
      else s = ph < .5 ? ph * 4 - 1 : 3 - ph * 4;   // triangle
      L[i] = s; R[i] = s;
      ph += inc; if (ph >= 1) ph -= 1;
    }
    this._phase = ph;
    if (this._stop != null && this._stop <= tEnd) { this._dead = true; var that = this; setTimeout(function () { that.disconnect(); }, 0); }
  };

  // --- Gain ---
  function Gain(ctx) { Node.call(this, ctx, 'gain'); this.gain = new Param(1); this._musicLink = null; }
  Gain.prototype = Object.create(Node.prototype);
  Gain.prototype._process = function (t0) {
    var g = this.gain._valueAt(t0);
    if (this._musicLink && typeof __mus_volume === 'function') { var finalV = g * (this._musicLink._vol || 1); __mus_volume(finalV); }
    if (g !== 1) { var L = this._outL, R = this._outR; for (var i = 0; i < CHUNK; i++) { L[i] *= g; R[i] *= g; } }
  };

  // --- Biquad (direct form II transposed) ---
  function Biquad(ctx) { Node.call(this, ctx, 'biq'); this.type = 'lowpass'; this.frequency = new Param(350); this.Q = new Param(1); this.gain = new Param(0); this.detune = new Param(0); this._z1L = this._z2L = this._z1R = this._z2R = 0; }
  Biquad.prototype = Object.create(Node.prototype);
  Biquad.prototype._coeffs = function (t0) {
    var f = this.frequency._valueAt(t0), Q = this.Q._valueAt(t0), dG = this.gain._valueAt(t0);
    if (f < 10) f = 10; if (f > RATE * .49) f = RATE * .49;
    var w0 = 2 * Math.PI * f / RATE, cw = Math.cos(w0), sw = Math.sin(w0), al = sw / (2 * Q), A = Math.pow(10, dG / 40), SA = Math.sqrt(A);
    var b0, b1, b2, a0, a1, a2;
    switch (this.type) {
      case 'lowpass': b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'highpass': b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'bandpass': b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'lowshelf': b0 = A * ((A + 1) - (A - 1) * cw + 2 * SA * al); b1 = 2 * A * ((A - 1) - (A + 1) * cw); b2 = A * ((A + 1) - (A - 1) * cw - 2 * SA * al); a0 = (A + 1) + (A - 1) * cw + 2 * SA * al; a1 = -2 * ((A - 1) + (A + 1) * cw); a2 = (A + 1) + (A - 1) * cw - 2 * SA * al; break;
      case 'highshelf': b0 = A * ((A + 1) + (A - 1) * cw + 2 * SA * al); b1 = -2 * A * ((A - 1) + (A + 1) * cw); b2 = A * ((A + 1) + (A - 1) * cw - 2 * SA * al); a0 = (A + 1) - (A - 1) * cw + 2 * SA * al; a1 = 2 * ((A - 1) - (A + 1) * cw); a2 = (A + 1) - (A - 1) * cw - 2 * SA * al; break;
      case 'peaking': b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; break;
      case 'notch': b0 = 1; b1 = -2 * cw; b2 = 1; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'allpass': b0 = 1 - al; b1 = -2 * cw; b2 = 1 + al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      default: b0 = 1; b1 = b2 = a1 = a2 = 0; a0 = 1;
    }
    this._b0 = b0 / a0; this._b1 = b1 / a0; this._b2 = b2 / a0; this._a1 = a1 / a0; this._a2 = a2 / a0;
  };
  Biquad.prototype._process = function (t0) {
    this._coeffs(t0);
    var b0 = this._b0, b1 = this._b1, b2 = this._b2, a1 = this._a1, a2 = this._a2;
    var zL1 = this._z1L, zL2 = this._z2L, zR1 = this._z1R, zR2 = this._z2R, L = this._outL, R = this._outR;
    for (var i = 0; i < CHUNK; i++) {
      var xL = L[i], xR = R[i];
      var yL = b0 * xL + zL1; zL1 = b1 * xL + zL2 - a1 * yL; zL2 = b2 * xL - a2 * yL;
      var yR = b0 * xR + zR1; zR1 = b1 * xR + zR2 - a1 * yR; zR2 = b2 * xR - a2 * yR;
      L[i] = yL; R[i] = yR;
    }
    this._z1L = zL1; this._z2L = zL2; this._z1R = zR1; this._z2R = zR2;
  };

  // --- AudioBuffer + BufferSource ---
  function AudioBuffer(ch, len, sr) { this.numberOfChannels = ch; this.length = len; this.sampleRate = sr; this.duration = len / sr; this._data = []; for (var i = 0; i < ch; i++) this._data.push(new Float32Array(len)); }
  AudioBuffer.prototype.getChannelData = function (i) { return this._data[i]; };
  AudioBuffer.prototype.copyToChannel = function () {}; AudioBuffer.prototype.copyFromChannel = function () {};
  function BufferSource(ctx) { Node.call(this, ctx, 'bs'); this.buffer = null; this.playbackRate = new Param(1); this.loop = false; this.loopStart = 0; this.loopEnd = 0; this._start = null; this._offset = 0; this._stop = null; this._pos = 0; this._dead = false; }
  BufferSource.prototype = Object.create(Node.prototype);
  BufferSource.prototype.start = function (t, offset) { this._start = (t == null ? this._ctx.currentTime : +t); this._offset = +offset || 0; };
  BufferSource.prototype.stop = function (t) { this._stop = (t == null ? this._ctx.currentTime : +t); };
  BufferSource.prototype._process = function (t0) {
    if (this._dead || !this.buffer) { this._clearOut(); return; }
    var tEnd = t0 + CHUNK_SEC;
    if (this._start == null || this._start >= tEnd) { this._clearOut(); return; }
    if (this._stop != null && this._stop <= t0) { this._clearOut(); this._dead = true; var that = this; setTimeout(function () { that.disconnect(); }, 0); return; }
    if (this._pos === 0) this._pos = this._offset * this.buffer.sampleRate;
    var rate = this.playbackRate._valueAt(t0), step = rate * this.buffer.sampleRate / RATE;
    var src = this.buffer._data[0], srcN = this.buffer.length, pos = this._pos, loop = this.loop;
    var si = this._start > t0 ? ((this._start - t0) * RATE) | 0 : 0;
    var so = this._stop != null && this._stop < tEnd ? Math.ceil((this._stop - t0) * RATE) : CHUNK;
    var L = this._outL, R = this._outR;
    for (var i = 0; i < CHUNK; i++) {
      if (i < si || i >= so) { L[i] = 0; R[i] = 0; continue; }
      var ii = pos | 0;
      if (ii >= srcN) { if (loop) { pos = pos - srcN; ii = pos | 0; } else { L[i] = 0; R[i] = 0; continue; } }
      var frac = pos - ii, s0 = src[ii], s1 = src[ii + 1] || src[0] || 0, s = s0 + (s1 - s0) * frac;
      L[i] = s; R[i] = s; pos += step;
    }
    this._pos = pos;
    if (!loop && pos >= srcN) { this._dead = true; var that = this; setTimeout(function () { that.disconnect(); }, 0); }
    else if (this._stop != null && this._stop <= tEnd) { this._dead = true; var that = this; setTimeout(function () { that.disconnect(); }, 0); }
  };

  // --- StereoPanner (lineal) ---
  function Panner(ctx) { Node.call(this, ctx, 'pan'); this.pan = new Param(0); }
  Panner.prototype = Object.create(Node.prototype);
  Panner.prototype._process = function (t0) { var p = this.pan._valueAt(t0); if (p === 0) return; var gL = p < 0 ? 1 : 1 - p, gR = p < 0 ? 1 + p : 1, L = this._outL, R = this._outR; for (var i = 0; i < CHUNK; i++) { L[i] *= gL; R[i] *= gR; } };

  // --- Delay ---
  function Delay(ctx, maxDelay) { Node.call(this, ctx, 'dly'); this.delayTime = new Param(0); this._bufN = Math.max(1, (maxDelay || 1) * RATE | 0); this._bufL = new Float32Array(this._bufN); this._bufR = new Float32Array(this._bufN); this._w = 0; }
  Delay.prototype = Object.create(Node.prototype);
  Delay.prototype._process = function (t0) {
    var d = this.delayTime._valueAt(t0) * RATE | 0; if (d < 1) return;
    var bL = this._bufL, bR = this._bufR, N = this._bufN, w = this._w, L = this._outL, R = this._outR;
    for (var i = 0; i < CHUNK; i++) {
      var r = (w - d + N) % N;
      var iL = L[i], iR = R[i];
      bL[w] = iL; bR[w] = iR;
      L[i] = bL[r]; R[i] = bR[r];
      w = (w + 1) % N;
    }
    this._w = w;
  };

  // --- Convolver y Compressor: passthrough (reverb y dinámica cuestan mucho en JS).  El sonido pierde
  //     la cola de reverb y el compresor, pero el tono y la envolvente del efecto quedan intactos. ---
  function Passthrough(ctx, kind) { Node.call(this, ctx, kind || 'pt'); this.buffer = null; this.threshold = new Param(-24); this.ratio = new Param(12); this.attack = new Param(.003); this.release = new Param(.25); this.knee = new Param(30); this.reduction = 0; this.curve = null; this.oversample = 'none'; this.normalize = true; }
  Passthrough.prototype = Object.create(Node.prototype);

  // --- MediaElementSource: no emite PCM (la música va por SDL2_mixer), pero propaga el enlace al gain
  //     siguiente para que, al cambiar su gain, actualicemos Mix_VolumeMusic. ---
  function MES(ctx, a) { Node.call(this, ctx, 'mes'); this._audio = a; }
  MES.prototype = Object.create(Node.prototype);
  MES.prototype.connect = function (t) { if (t && t._musicLink !== undefined) t._musicLink = this._audio; Node.prototype.connect.call(this, t); return t; };

  // --- AudioContext ---
  function AudioContext() {
    var self = this; self.sampleRate = RATE; self.state = pcmOk ? 'running' : 'suspended';
    self._t0 = __now(); Object.defineProperty(self, 'currentTime', { get: function () { return (__now() - self._t0) / 1000; } });
    self.destination = new Dest(self);
    self.resume = function () { return Promise.resolve(); }; self.suspend = function () { return Promise.resolve(); }; self.close = function () { return Promise.resolve(); };
    self.createGain = function () { return new Gain(self); };
    self.createOscillator = function () { return new Osc(self); };
    self.createBiquadFilter = function () { return new Biquad(self); };
    self.createBufferSource = function () { return new BufferSource(self); };
    self.createBuffer = function (ch, len, sr) { return new AudioBuffer(ch, len, sr || RATE); };
    self.createConvolver = function () { return new Passthrough(self, 'conv'); };
    self.createDynamicsCompressor = function () { return new Passthrough(self, 'comp'); };
    self.createStereoPanner = function () { return new Panner(self); };
    self.createDelay = function (maxDelay) { return new Delay(self, maxDelay); };
    self.createWaveShaper = function () { return new Passthrough(self, 'shp'); };
    self.createMediaElementSource = function (a) { return new MES(self, a); };
    __audioCtxActive = self;
  }
  var webkitAudioContext = AudioContext;

  // --- Pump: desde __tick llamamos pcmPump hasta tener TARGET_FRAMES en la cola ---
  var __audioCtxActive = null;
  function pcmPump() {
    if (!pcmOk || !__audioCtxActive) return;
    var queued = __pcm_queued();
    var guard = 8;   // tope de chunks por tick para no bloquear
    while (queued < TARGET_FRAMES && guard-- > 0) {
      __audioCtxActive.destination.pump(__audioCtxActive.currentTime);
      queued += CHUNK;
    }
  }
  window.AudioContext = AudioContext; window.webkitAudioContext = webkitAudioContext;
  window.__audioPump = pcmPump;
})();
