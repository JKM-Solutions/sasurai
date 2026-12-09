/* ---------- Sonido: motor y efectos ----------
   Todo se sintetiza con WebAudio (no hay archivos de efectos): tonos, ruido filtrado y un «metal» por FM para
   el acero y las campanas. Tres canales con volumen propio (efectos, ambiente, música; prefs.volEfectos/…)
   y una reverberación que cambia con el lugar (cueva larga, exterior corta). El ambiente y la música están en
   07b-ambiente-musica.js. */
let actx = null, bus = null;
const VOL = k => (prefs.sound === false ? 0 : (prefs[k] ?? { volEfectos: .9, volAmbiente: .8, volMusica: .7 }[k]));
function ensureAudio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const master = actx.createGain(); master.gain.value = .9;
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(actx.destination);
    const mk = () => { const g = actx.createGain(); g.connect(master); return g; };
    bus = { master, efectos: mk(), ambiente: mk(), musica: mk() };
    // reverberación compartida (efectos y ambiente le mandan una parte)
    bus.rev = actx.createConvolver(); bus.revOut = actx.createGain(); bus.rev.connect(bus.revOut); bus.revOut.connect(master);
    bus.envio = actx.createGain(); bus.envio.connect(bus.rev);
    bus.efectos.connect(bus.envio); bus.ambiente.connect(bus.envio);
    // ducking (los avisos bajan 3 dB música y ambiente) y el ambiente de pelea (×0,4)
    bus.duck = actx.createGain(); bus.duck.connect(master);
    bus.ambMezcla = actx.createGain(); bus.ambMezcla.connect(bus.duck);
    bus.musica.disconnect(); bus.musica.connect(bus.duck);
    bus.ambiente.disconnect(); bus.ambiente.connect(bus.ambMezcla); bus.ambMezcla.connect(bus.envio);   // la reverb del ambiente también baja en pelea
    // la música pasa por un pasabajos (se cierra en la pausa)
    bus.musFiltro = actx.createBiquadFilter(); bus.musFiltro.type = 'lowpass'; bus.musFiltro.frequency.value = 20000;
    // graves de la música (lowshelf 160 Hz): bajan en pelea y en los avisos graves, para que el tambor y las cargas se oigan encima
    bus.musGraves = actx.createBiquadFilter(); bus.musGraves.type = 'lowshelf'; bus.musGraves.frequency.value = 160; bus.musGraves.gain.value = 0;
    bus.musEntrada = actx.createGain(); bus.musEntrada.connect(bus.musFiltro); bus.musFiltro.connect(bus.musGraves); bus.musGraves.connect(bus.musica);
    bus.ruido = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
    const d = bus.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // buffer propio para las camas (lluvia, viento…): 6 s con las puntas fundidas en potencia igual, así el lazo no tiene salto (antes: 2 s crudos → un «clac» cada 2 s)
    { const sr = actx.sampleRate, N = Math.floor(sr * 6), X = Math.floor(sr * .4), raw = new Float32Array(N + X);
      for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
      bus.ruidoCama = actx.createBuffer(1, N, sr); const o = bus.ruidoCama.getChannelData(0);
      for (let i = 0; i < N; i++) o[i] = raw[i];
      for (let i = 0; i < X; i++) { const k = i / X; o[i] = raw[i] * Math.sqrt(k) + raw[N + i] * Math.sqrt(1 - k); } }
    bus.salaRev = null; ponerReverb('afuera');
    aplicarVolumenes();
  }
  if (actx.state === 'suspended') actx.resume();
}
function aplicarVolumenes() {
  if (!bus) return;
  const t = actx.currentTime;
  bus.efectos.gain.setTargetAtTime(VOL('volEfectos'), t, .05);
  bus.ambiente.gain.setTargetAtTime(VOL('volAmbiente') * .8, t, .05);
  bus.musica.gain.setTargetAtTime(VOL('volMusica') * .55, t, .05);
}
// reverberación por lugar: [duración, cantidad, brillo]
const REVERB = { afuera: [.9, .12, 1], interior: [.7, .16, .7], cueva: [2.6, .38, .55], agua: [2.2, .3, .25], vacio: [3.5, .45, .8] };
function ponerReverb(tipo) {
  if (!bus || bus.salaRev === tipo) return;
  bus.salaRev = tipo;
  const [dur, cant, brillo] = REVERB[tipo] || REVERB.afuera, n = Math.floor(actx.sampleRate * dur), b = actx.createBuffer(2, n, actx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let lp = 0;
    for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; lp += (r - lp) * brillo; d[i] = lp * Math.pow(1 - i / n, 2.6); }
  }
  bus.rev.buffer = b;
  bus.envio.gain.setTargetAtTime(cant, actx.currentTime, .3);
}

// ---------- piezas ----------
function tamborDe(o, t, k) { tono(o, t, { f0: 104 * k, f1: 56 * k, dur: .35, vol: .34 }); ruido(o, t, { filtro: 'lowpass', f0: 600 * k, f1: 140, dur: .2, vol: .42 }); ruido(o, t, { filtro: 'highpass', f0: 3000, dur: .025, vol: .1 }); }
const azar = (a, b) => a + Math.random() * (b - a);
function env(g, t, vol, ataque, dur) {
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function tono(out, t, { f0, f1 = f0, dur = .1, tipo = 'sine', vol = .3, ataque = .004 }) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  env(g, t, vol, ataque, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .03);
}
function ruido(out, t, { dur = .1, vol = .3, filtro = 'bandpass', f0 = 1000, f1 = f0, q = 1, ataque = .003 }) {
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
  s.buffer = bus.ruido; s.playbackRate.value = azar(.9, 1.1);
  f.type = filtro; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  env(g, t, vol, ataque, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + dur + .03);
}
// acero y campanas: FM con índice que cae (el «shing» de la hoja, el gong, las campanitas)
function metal(out, t, { f = 1200, dur = .3, vol = .2, razon = 1.41, indice = 3 }) {
  const c = actx.createOscillator(), m = actx.createOscillator(), mg = actx.createGain(), g = actx.createGain();
  c.frequency.value = f; m.frequency.value = f * razon;
  mg.gain.setValueAtTime(f * indice, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur);
  m.connect(mg); mg.connect(c.frequency); env(g, t, vol, .002, dur); c.connect(g); g.connect(out);
  c.start(t); m.start(t); c.stop(t + dur + .03); m.stop(t + dur + .03);
}
// escala miyako-bushi (la de las campanas y los avisos): mi fa la si do
const MIYAKO = [329.6, 349.2, 440, 493.9, 523.3, 659.3, 698.5, 880];

// ---------- recetas ----------
const RECETAS = {
  // avisos de ataque enemigo (como en HK: el ataque se oye antes de verse). 09-enemies.js los dispara al entrar en «prepara»
  aviso: (o, t) => { ruido(o, t, { f0: 500, f1: 1600, dur: .22, vol: .14, q: 2 }); metal(o, t + .12, { f: 2100, dur: .18, vol: .025, indice: 1 }); },
  // el barrido bajo del ashigaru: raspón grave que sube (saltar), distinto del silbido agudo de la estocada (retroceder)
  'aviso:ashi:barre': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 260, f1: 900, dur: .32, vol: .3 }); tono(o, t, { f0: 85, f1: 60, dur: .3, tipo: 'triangle', vol: .1 }); },
  // Sargento: cada preparación con su voz (taiko y metal grave, nada del ronin)
  'aviso:sargento:tajo': (o, t) => { RECETAS.taiko(o, t); metal(o, t + .08, { f: 330, dur: .45, vol: .06, indice: 3, razon: 1.41 }); },
  'aviso:sargento:barrido': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 150, f1: 700, dur: .5, vol: .34 }); tono(o, t, { f0: 60, f1: 95, dur: .5, vol: .16 }); },
  'aviso:sargento:embestida': (o, t) => { RECETAS.taiko(o, t); RECETAS.taiko(o, t + .14); tono(o, t + .1, { f0: 120, f1: 70, dur: .4, tipo: 'sawtooth', vol: .05, ataque: .03 }); },
  'aviso:sargento:invocar': (o, t) => { tono(o, t, { f0: 98, f1: 104, dur: .7, tipo: 'sawtooth', vol: .07, ataque: .08 }); tono(o, t, { f0: 147, dur: .7, tipo: 'triangle', vol: .05, ataque: .1 }); },
  'aviso:sargento:salto': (o, t) => { tono(o, t, { f0: 110, f1: 260, dur: .4, tipo: 'triangle', vol: .08 }); ruido(o, t, { f0: 300, f1: 1200, dur: .4, vol: .14, q: 2 }); },
  // golpes de enemigo (familia «e:»): más graves y pesados que los del ronin
  'e:tajo': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 1800, f1: 600, dur: .14, vol: .3 }); tono(o, t, { f0: 150, f1: 70, dur: .12, vol: .12 }); },
  'e:barrido': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1300, f1: 220, dur: .28, vol: .38 }); tono(o, t, { f0: 90, f1: 45, dur: .2, vol: .14 }); },
  'e:embestida': (o, t) => { ruido(o, t, { f0: 280, f1: 900, dur: .32, vol: .32, q: 1 }); tono(o, t, { f0: 70, f1: 55, dur: .3, vol: .16 }); },
  'e:salto': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 380, f1: 900, dur: .14, vol: .28 }); tono(o, t, { f0: 110, f1: 170, dur: .1, tipo: 'triangle', vol: .08 }); },
  // el tambor del Sargento: golpes cortos (0,35 s) que suben de tono, no tres gongs de 3 s
  tambor0: (o, t) => tamborDe(o, t, 1), tambor1: (o, t) => tamborDe(o, t, 1.12), tambor2: (o, t) => tamborDe(o, t, 1.26),
  // el portón de la emboscada: madera pesada que cae y traba
  hueco: (o, t) => { tono(o, t, { f0: 190, f1: 150, dur: .2, tipo: 'triangle', vol: .14 }); ruido(o, t, { f0: 420, dur: .16, vol: .22, q: 6 }); ruido(o, t + .05, { filtro: 'lowpass', f0: 300, dur: .2, vol: .12 }); },
  'tambor:onda': (o, t) => { tono(o, t, { f0: 72, f1: 34, dur: .5, vol: .4 }); ruido(o, t, { filtro: 'lowpass', f0: 380, f1: 90, dur: .35, vol: .5 }); },   // el tambor de la firma: más grave que los de aviso
  'e:pisa': (o, t) => { tono(o, t, { f0: 80, f1: 40, dur: .3, vol: .3 }); ruido(o, t, { filtro: 'lowpass', f0: 500, f1: 120, dur: .2, vol: .4 }); },
  'aviso:sargento:empuje': (o, t) => { tono(o, t, { f0: 190, f1: 130, dur: .28, tipo: 'sawtooth', vol: .08, ataque: .02 }); ruido(o, t, { f0: 800, f1: 400, dur: .25, vol: .16, q: 2 }); },
  chapuzon: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1800, f1: 300, dur: .35, vol: .35 }); ruido(o, t + .05, { filtro: 'bandpass', f0: 900, f1: 500, dur: .3, vol: .2, q: 3 }); tono(o, t + .02, { f0: 220, f1: 90, dur: .25, vol: .08 }); },
  'hit:coraza': (o, t) => { metal(o, t, { f: azar(760, 880), dur: .16, vol: .09, indice: 1.5, razon: 2.4 }); ruido(o, t, { filtro: 'highpass', f0: 3500, dur: .03, vol: .14 }); },   // tink: la coraza, sin el grave del golpe limpio
  'aviso:ashi:alza': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 600, f1: 2400, dur: .26, vol: .2, q: 3 }); tono(o, t, { f0: 260, f1: 620, dur: .26, tipo: 'triangle', vol: .07 }); },   // sube: la lanza va al cielo
  'cap:alzada-carga': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 500, f1: 2600, dur: .28, vol: .24, q: 3 }); tono(o, t, { f0: 200, f1: 560, dur: .28, tipo: 'sawtooth', vol: .06 }); },
  'cap:replica-carga': (o, t) => { metal(o, t, { f: 1250, dur: .25, vol: .08, indice: 2, razon: 1.5 }); ruido(o, t, { filtro: 'highpass', f0: 3000, f1: 5000, dur: .18, vol: .12 }); },
  'cap:empujon-carga': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 700, f1: 300, dur: .18, vol: .3 }); tono(o, t, { f0: 140, f1: 95, dur: .16, vol: .12 }); },
  'aviso:arquero:patada': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 500, f1: 900, dur: .2, vol: .2 }); tono(o, t, { f0: 160, f1: 120, dur: .18, tipo: 'square', vol: .05 }); },
  surge: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 180, f1: 700, dur: .7, vol: .28, ataque: .2 }); ruido(o, t + .3, { filtro: 'highpass', f0: 2500, dur: .4, vol: .05 }); },   // la ceniza que se levanta
  amague: (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 400, dur: .08, vol: .2, q: 4 }); },
  'e:lluvia': (o, t) => { metal(o, t, { f: 330, dur: .8, vol: .1, indice: 2, razon: 1.41 }); ruido(o, t, { filtro: 'highpass', f0: 2000, dur: .6, vol: .06, ataque: .2 }); },
  'e:ola': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 300, f1: 1400, dur: .8, vol: .4, ataque: .25 }); tono(o, t, { f0: 60, f1: 45, dur: .8, vol: .15 }); },
  porton: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 260, f1: 70, dur: .42, vol: .5 }); tono(o, t, { f0: 62, f1: 38, dur: .45, vol: .26 }); ruido(o, t + .3, { f0: 900, dur: .05, vol: .3, q: 4 }); ruido(o, t + .38, { f0: 700, dur: .05, vol: .2, q: 4 }); },
  'aviso:ashi': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2600, f1: 5200, dur: .28, vol: .12 }); metal(o, t, { f: 640, dur: .35, vol: .05, indice: 4, razon: 2.7 }); },
  'aviso:cazador': (o, t) => { tono(o, t, { f0: 95, f1: 72, dur: .34, tipo: 'sawtooth', vol: .16 }); ruido(o, t, { filtro: 'lowpass', f0: 500, f1: 300, dur: .3, vol: .28 }); },
  // el Capitán: un aviso propio por ataque, para leerlo de oído (61-jefe-capitan.js, al entrar a cada estado)
  'cap:suelta': (o, t) => { metal(o, t, { f: 2400, dur: .18, vol: .08, indice: 2, razon: 1.5 }); ruido(o, t, { filtro: 'highpass', f0: 5000, dur: .05, vol: .18 }); },   // el destello de la punta: ¡saltá!
  'cap:estocada-carga': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2800, f1: 7000, dur: .5, vol: .1 }); metal(o, t + .05, { f: 880, dur: .6, vol: .05, indice: 2, razon: 2.1 }); tono(o, t, { f0: 200, f1: 330, dur: .45, tipo: 'triangle', vol: .05 }); },
  'cap:barrido-carga': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 200, f1: 1100, dur: .42, vol: .32 }); tono(o, t, { f0: 70, f1: 120, dur: .4, tipo: 'sine', vol: .16 }); },
  'cap:barrido': (o, t) => { ruido(o, t, { f0: 1800, f1: 200, dur: .3, vol: .42, q: 1.1 }); tono(o, t, { f0: 95, f1: 45, dur: .22, tipo: 'sine', vol: .18 }); },
  'cap:salto-carga': (o, t) => { RECETAS.taiko(o, t); ruido(o, t + .05, { f0: 320, f1: 150, dur: .3, vol: .22, q: 3 }); },
  'cap:garrocha-carga': (o, t) => { for (const d of [0, .12]) ruido(o, t + d, { f0: 950, dur: .05, vol: .4, q: 8 }); tono(o, t + .1, { f0: 180, f1: 380, dur: .35, tipo: 'triangle', vol: .06 }); },
  'cap:grito': (o, t) => { tono(o, t, { f0: 160, f1: 105, dur: .9, tipo: 'sawtooth', vol: .11, ataque: .03 }); ruido(o, t, { f0: 700, f1: 380, dur: .9, vol: .24, q: 2 }); RECETAS.taiko(o, t); RECETAS.taiko(o, t + .3); },
  // morir, renacer en la linterna y curarse
  muerte: (o, t) => { metal(o, t, { f: 900, dur: .5, vol: .12, indice: 6, razon: 2.31 }); ruido(o, t, { filtro: 'highpass', f0: 1800, f1: 600, dur: .3, vol: .3 }); tono(o, t + .05, { f0: 220, f1: 50, dur: 1.4, tipo: 'sine', vol: .2 }); ruido(o, t + .1, { filtro: 'lowpass', f0: 600, f1: 80, dur: 1.6, vol: .25 }); },
  renace: (o, t) => { tono(o, t, { f0: 110, f1: 220, dur: 1.2, tipo: 'sine', vol: .08, ataque: .4 }); [4, 2, 0].forEach((k, i) => metal(o, t + .35 + i * .22, { f: MIYAKO[k] * 2, dur: 1.2, vol: .035, indice: .5, razon: 2 })); ruido(o, t, { filtro: 'bandpass', f0: 400, f1: 1600, dur: .9, vol: .06, q: 2, ataque: .3 }); },
  cura: (o, t) => { metal(o, t, { f: MIYAKO[2] * 2, dur: 1.1, vol: .06, indice: .6, razon: 2 }); metal(o, t + .09, { f: MIYAKO[4] * 2, dur: 1.2, vol: .05, indice: .6, razon: 2 }); tono(o, t, { f0: 165, f1: 330, dur: .5, tipo: 'sine', vol: .1, ataque: .02 }); ruido(o, t, { filtro: 'highpass', f0: 4000, dur: .4, vol: .04 }); },
  remate: (o, t) => { metal(o, t, { f: 1500, dur: .35, vol: .07, indice: 3, razon: 2.4 }); ruido(o, t, { f0: 3000, f1: 500, dur: .2, vol: .3, q: 1.3 }); tono(o, t, { f0: 120, f1: 50, dur: .25, vol: .2 }); },
  'aviso:oni': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 300, f1: 1400, dur: .5, vol: .09, q: 3 }); tono(o, t, { f0: 330, f1: 520, dur: .5, tipo: 'sine', vol: .035 }); },
  'oni:lanza': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1800, f1: 400, dur: .35, vol: .12 }); tono(o, t, { f0: 520, f1: 260, dur: .3, tipo: 'triangle', vol: .04 }); },
  'aviso:cuervo': (o, t) => { tono(o, t, { f0: 760, f1: 520, dur: .11, tipo: 'square', vol: .09 }); tono(o, t + .15, { f0: 720, f1: 480, dur: .13, tipo: 'square', vol: .09 }); },
  'aviso:arquero': (o, t) => { tono(o, t, { f0: 190, f1: 270, dur: .45, tipo: 'triangle', vol: .14 }); ruido(o, t, { f0: 1800, f1: 2600, dur: .4, vol: .1, q: 6 }); },
  'aviso:ceniza': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 3000, f1: 1800, dur: .35, vol: .1 }); tono(o, t, { f0: 150, f1: 110, dur: .3, tipo: 'sawtooth', vol: .05 }); },
  kiai: (o, t) => { tono(o, t, { f0: 230, f1: 170, dur: .2, tipo: 'sawtooth', vol: .12 }); ruido(o, t, { f0: 900, f1: 700, dur: .18, vol: .2, q: 3 }); ruido(o, t + .03, { f0: 2400, f1: 600, dur: .3, vol: .22, q: 1 }); },
  concentra: (o, t) => { tono(o, t, { f0: 110, f1: 220, dur: .9, tipo: 'sine', vol: .07, ataque: .2 }); metal(o, t + .3, { f: 1320, dur: .7, vol: .02, indice: .6 }); },
  jump: (o, t) => { ruido(o, t, { f0: 700, f1: 1800, dur: .1, vol: .16, q: .8 }); tono(o, t, { f0: 260, f1: 380, dur: .07, tipo: 'triangle', vol: .06 }); },
  dbl: (o, t) => { ruido(o, t, { f0: 1200, f1: 3000, dur: .14, vol: .16, q: .8 }); metal(o, t + .02, { f: 1760, dur: .25, vol: .05, indice: 1 }); },
  dash: (o, t) => { ruido(o, t, { f0: 2600, f1: 420, dur: .18, vol: .34, q: 1.4 }); tono(o, t, { f0: 140, f1: 70, dur: .12, tipo: 'sine', vol: .12 }); },
  slash: (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 3200, f1: 1400, dur: .09, vol: .26 }); metal(o, t + .01, { f: azar(2300, 2700), dur: .14, vol: .035, indice: 2 }); },
  hit: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1400, f1: 200, dur: .09, vol: .5 }); tono(o, t, { f0: 160, f1: 55, dur: .12, tipo: 'square', vol: .12 }); metal(o, t, { f: azar(800, 1000), dur: .12, vol: .06 }); },
  kill: (o, t) => { if (!(ultimoSfx.remate && t - ultimoSfx.remate < .05)) RECETAS.hit(o, t); ruido(o, t + .04, { filtro: 'lowpass', f0: 900, f1: 150, dur: .4, vol: .3 }); tono(o, t + .03, { f0: 90, f1: 40, dur: .3, vol: .2 }); },
  'impacto:epico': (o, t) => { RECETAS.taiko(o, t); tono(o, t, { f0: 70, f1: 32, dur: .6, tipo: 'sawtooth', vol: .35 }); ruido(o, t, { filtro: 'lowpass', f0: 500, f1: 60, dur: .55, vol: .45 }); metal(o, t + .02, { f: 900, dur: .3, vol: .12, indice: 4, razon: 2.4 }); },   // golpe mortal/remate: sub-bass + taiko para que se sienta en el pecho
  'boss:swell':    (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 80, f1: 1200, dur: 1.2, vol: .22 }); tono(o, t, { f0: 60, f1: 180, dur: 1.2, tipo: 'sawtooth', vol: .1 }); RECETAS.taiko(o, t + 1.0); RECETAS.taiko(o, t + 1.15); },   // crescendo de 1.2s con dos taikos al final: anuncia al jefe
  hurt: (o, t) => { metal(o, t, { f: 1800, dur: .25, vol: .1, indice: 5, razon: 2.31 }); ruido(o, t, { filtro: 'highpass', f0: 2000, f1: 1200, dur: .16, vol: .35 }); for (let i = 0; i < 3; i++) ruido(o, t + .01 + i * .018, { f0: azar(3000, 5000), dur: .025, vol: .22, q: 8 }); tono(o, t, { f0: 90, f1: 45, dur: .16, vol: .18 }); },   // máscara que se quiebra: agudo, cerámico
  pogo: (o, t) => { metal(o, t, { f: 1500, dur: .2, vol: .08, indice: 1.5 }); tono(o, t, { f0: 300, f1: 720, dur: .1, tipo: 'triangle', vol: .08 }); },
  'e:zarpazo': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 900, f1: 400, dur: .18, vol: .3, q: 2 }); tono(o, t, { f0: 140, f1: 90, dur: .14, tipo: 'sawtooth', vol: .06 }); },   // el aldeano se tira encima: ceniza y garras
  'e:mordida': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2200, dur: .04, vol: .3 }); ruido(o, t + .05, { filtro: 'highpass', f0: 1800, dur: .04, vol: .26 }); tono(o, t, { f0: 220, f1: 120, dur: .12, tipo: 'square', vol: .05 }); },   // dos chasquidos de dientes
  'e:picada': (o, t) => { ruido(o, t, { f0: 2400, f1: 900, dur: .3, vol: .22, q: 1.5 }); tono(o, t, { f0: 900, f1: 420, dur: .25, tipo: 'square', vol: .04 }); },   // el cuervo cae silbando
  'cap:estocada': (o, t) => { ruido(o, t, { f0: 900, f1: 3200, dur: .2, vol: .34, q: 1.4 }); metal(o, t + .02, { f: 1300, dur: .25, vol: .04, indice: 2, razon: 2.2 }); },
  'cap:empujon': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 700, f1: 200, dur: .14, vol: .38 }); tono(o, t, { f0: 120, f1: 70, dur: .12, vol: .14 }); },   // el asta de costado: golpe sordo
  'cap:contra': (o, t) => { ruido(o, t, { f0: 1200, f1: 2600, dur: .16, vol: .32, q: 1.3 }); tono(o, t, { f0: 90, f1: 60, dur: .14, vol: .14 }); },
  'aviso:sargento:tambor': (o, t) => { [0, .1].forEach(d => tono(o, t + d, { f0: 90, f1: 60, dur: .12, vol: .22 })); ruido(o, t, { filtro: 'lowpass', f0: 300, f1: 120, dur: .25, vol: .3 }); },   // redoble seco antes de las ondas
  lunge: (o, t) => { ruido(o, t, { f0: 600, f1: 1900, dur: .22, vol: .28, q: 1.2 }); },
  // r6 ítem 3: cada ataque con su voz (antes casi todos eran «lunge»)
  'e:estocada': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2600, f1: 5200, dur: .12, vol: .26 }); tono(o, t, { f0: 420, f1: 780, dur: .1, tipo: 'triangle', vol: .05 }); },
  'e:siseo': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 5200, f1: 3000, dur: .3, vol: .2 }); tono(o, t + .05, { f0: 1800, f1: 900, dur: .2, tipo: 'sawtooth', vol: .02 }); },
  gancho: (o, t) => { metal(o, t, { f: 640, dur: .14, vol: .06, indice: 2, razon: 2.4 }); ruido(o, t + .02, { filtro: 'bandpass', f0: 1200, f1: 3400, dur: .22, vol: .18, q: 2 }); },
  pared: (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 700, f1: 1500, dur: .12, vol: .22, q: 1.4 }); tono(o, t, { f0: 150, f1: 260, dur: .1, tipo: 'triangle', vol: .08 }); },
  tiro: (o, t) => { tono(o, t, { f0: azar(650, 800), f1: 260, dur: .13, tipo: 'sine', vol: .1 }); ruido(o, t, { f0: 2000, f1: 800, dur: .06, vol: .1 }); },
  voz: (o, t) => { tono(o, t, { f0: azar(330, 480), f1: azar(300, 420), dur: .05, tipo: 'triangle', vol: .07, ataque: .006 }); },
  pick: (o, t) => { [0, 2, 4].forEach((k, i) => metal(o, t + i * .07, { f: MIYAKO[k + 2] * 2, dur: .5, vol: .06, indice: .8, razon: 2 })); },
  campana: (o, t) => { metal(o, t, { f: 196, dur: 4, vol: .22, indice: 2.5, razon: 1.41 }); metal(o, t, { f: 392.4, dur: 2.5, vol: .06, indice: 1, razon: 2.76 }); tono(o, t, { f0: 98, dur: 3.5, vol: .14, ataque: .01 }); },
  // r8 ítem 2: voces propias del tajo doble del Sargento y del escudero de la guardia
  'aviso:sargento:doble': (o, t) => { RECETAS.taiko(o, t); },   // un solo parche en el aviso; el seco queda para e:tajo2 (r9 ítem 6)
  'e:choque': (o, t) => { tono(o, t, { f0: 160, f1: 70, dur: .2, tipo: 'triangle', vol: .24 }); ruido(o, t, { filtro: 'bandpass', f0: azar(450, 850), f1: 300, dur: .22, vol: .36, q: 1.4 }); ruido(o, t + .04, { filtro: 'lowpass', f0: 700, f1: 120, dur: .16, vol: .2 }); },   // el cuerpo contra la pared o el piso: no es el tajo del jugador
  'e:pincho': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2600, f1: 1200, dur: .1, vol: .26 }); tono(o, t, { f0: 420, f1: 180, dur: .09, tipo: 'sawtooth', vol: .09 }); },   // un enemigo que se clava en los pinchos
  'e:clava': (o, t) => { tono(o, t, { f0: 240, f1: 90, dur: .14, tipo: 'triangle', vol: .16 }); ruido(o, t, { filtro: 'bandpass', f0: 1800, f1: 500, dur: .12, vol: .26, q: 2 }); },   // dos golpes de parche: el segundo, más seco
  'aviso:sargento:lluvia': (o, t) => { tono(o, t, { f0: 70, f1: 52, dur: .5, vol: .22 }); for (let k = 0; k < 6; k++) ruido(o, t + .1 + k * .07, { filtro: 'bandpass', f0: azar(2200, 3800), dur: .05, vol: .09, q: 3 }); },   // el tambor sacude la guardia: tejas que tintinean
  'e:tajo2': (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 2400, f1: 900, dur: .12, vol: .3 }); tono(o, t, { f0: 190, f1: 90, dur: .1, vol: .14 }); },   // el segundo del doble: más agudo que e:tajo
  'tate:prepara': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 380, f1: 620, dur: .3, vol: .16, q: 3 }); tono(o, t, { f0: 150, f1: 210, dur: .28, tipo: 'triangle', vol: .05 }); },   // la madera cruje al apoyar el escudo
  'e:empuje': (o, t) => { tono(o, t, { f0: 130, f1: 60, dur: .16, vol: .26 }); ruido(o, t, { filtro: 'lowpass', f0: 900, f1: 200, dur: .14, vol: .34 }); },   // el empujón del escudo: golpe sordo de madera
  'tate:para': (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 700, f1: 500, dur: .07, vol: .3, q: 4 }); tono(o, t, { f0: 330, f1: 220, dur: .09, tipo: 'triangle', vol: .12 }); },   // madera seca, no metal
  'tate:abre': (o, t) => { tono(o, t, { f0: 240, f1: 120, dur: .12, tipo: 'triangle', vol: .08 }); ruido(o, t, { filtro: 'lowpass', f0: 600, f1: 250, dur: .1, vol: .16 }); },   // baja el escudo: la ventana
  taiko: (o, t) => { tono(o, t, { f0: 92, f1: 48, dur: .35, vol: .32 }); ruido(o, t, { filtro: 'lowpass', f0: 520, f1: 120, dur: .22, vol: .4 }); ruido(o, t, { filtro: 'highpass', f0: 2500, dur: .03, vol: .12 }); },
  gong: (o, t) => { metal(o, t, { f: 110, dur: 3, vol: .3, indice: 4, razon: 1.37 }); tono(o, t, { f0: 55, dur: 2.5, vol: .2, ataque: .01 }); ruido(o, t, { filtro: 'lowpass', f0: 400, dur: .3, vol: .2 }); },
  brinco: (o, t) => { tono(o, t, { f0: 220, f1: 380, dur: .08, tipo: 'triangle', vol: .05 }); },
  bloqueo: (o, t) => { metal(o, t, { f: azar(1700, 2000), dur: .35, vol: .14, indice: 2.5, razon: 1.53 }); ruido(o, t, { filtro: 'highpass', f0: 4000, dur: .04, vol: .25 }); },
  ui: (o, t) => { metal(o, t, { f: 1320, dur: .12, vol: .04, indice: .6, razon: 2 }); },
  bolsa: (o, t) => { for (let i = 0; i < 6; i++) metal(o, t + i * .045 + azar(0, .02), { f: azar(2000, 3200), dur: .12, vol: .035, indice: 1 }); ruido(o, t, { f0: 3000, dur: .2, vol: .06 }); },
  tinta: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 700, f1: 180, dur: .45, vol: .3, q: 4 }); tono(o, t, { f0: 130, f1: 70, dur: .4, vol: .12 }); },
  nop: (o, t) => { tono(o, t, { f0: 200, f1: 170, dur: .12, tipo: 'square', vol: .05 }); },
  humo: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1800, f1: 250, dur: .5, vol: .3, ataque: .02 }); },
  vasija: (o, t) => { ruido(o, t, { f0: 2400, dur: .12, vol: .3, q: 2 }); for (let i = 0; i < 4; i++) ruido(o, t + .03 + i * azar(.025, .05), { f0: azar(3000, 5000), dur: .03, vol: .14, q: 6 }); },
  save: (o, t) => { [0, 2, 4, 7].forEach((k, i) => metal(o, t + i * .16, { f: MIYAKO[k], dur: 1.4, vol: .07, indice: .7, razon: 2 })); tono(o, t, { f0: 110, dur: 1.6, vol: .06, ataque: .2 }); },
  mon: (o, t) => { metal(o, t, { f: azar(2000, 2200), dur: .16, vol: .06, indice: 1 }); metal(o, t + .05, { f: 2637, dur: .2, vol: .05, indice: 1 }); },
  lever: (o, t) => { tono(o, t, { f0: 140, f1: 70, dur: .22, tipo: 'square', vol: .08 }); ruido(o, t, { f0: 900, dur: .06, vol: .3, q: 3 }); ruido(o, t + .18, { filtro: 'lowpass', f0: 500, dur: .2, vol: .25 }); },
  secret: (o, t) => { [0, 1, 2, 4, 5].forEach((k, i) => metal(o, t + i * .12, { f: MIYAKO[k] * 2, dur: 1, vol: .06, indice: .6, razon: 2 })); },
  rompe: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1000, f1: 90, dur: .5, vol: .45 }); tono(o, t, { f0: 80, f1: 35, dur: .35, vol: .25 }); for (let i = 0; i < 5; i++) ruido(o, t + .05 + i * .06, { f0: azar(600, 1600), dur: .05, vol: .12, q: 4 }); },
  // hyōshigi (las tablitas del sereno): la alarma
  alarma: (o, t) => { for (let i = 0; i < 3; i++) { ruido(o, t + i * .22, { f0: 1900, dur: .05, vol: .45, q: 12 }); tono(o, t + i * .22, { f0: 950, dur: .06, vol: .1 }); } },
  // pasos y caídas según el piso
  'paso:pasto': (o, t) => ruido(o, t, { filtro: 'highpass', f0: 2500, dur: .05, vol: .05 }),
  'paso:madera': (o, t) => { tono(o, t, { f0: azar(180, 220), f1: 120, dur: .05, vol: .07 }); ruido(o, t, { f0: 900, dur: .03, vol: .05, q: 3 }); },
  'paso:piedra': (o, t) => ruido(o, t, { f0: azar(1400, 1900), dur: .035, vol: .07, q: 2 }),
  'paso:hielo': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 3200, f1: 1800, dur: .05, vol: .12 }); tono(o, t + .01, { f0: 2100, f1: 1300, dur: .06, tipo: 'triangle', vol: .04 }); },   // piso de hielo: un chasquido agudo
  'paso:nieve': (o, t) => ruido(o, t, { filtro: 'lowpass', f0: 2200, f1: 900, dur: .09, vol: .1 }),
  'paso:agua': (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 1200, f1: 400, dur: .12, vol: .09 }); tono(o, t, { f0: 400, f1: 900, dur: .05, vol: .03 }); },
  aterriza: (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 600, f1: 120, dur: .12, vol: .22 }); tono(o, t, { f0: 90, f1: 45, dur: .1, vol: .12 }); },
};
RECETAS.break = RECETAS.rompe;
// avisos del Paso: el tornado del Gran tengu (silbido que sube), la ventisca de Yuki-onna (aliento largo) y la guardia de las criaturas
RECETAS['aviso:gran-tengu:tornado'] = (o, t) => { ruido(o, t, { filtro: 'bandpass', f0: 300, f1: 1800, dur: .6, vol: .3, q: 2 }); tono(o, t, { f0: 180, f1: 520, dur: .6, tipo: 'triangle', vol: .08 }); };
RECETAS['aviso:yuki-onna:ventisca'] = (o, t) => { ruido(o, t, { filtro: 'highpass', f0: 1200, f1: 3800, dur: .8, vol: .22 }); tono(o, t, { f0: 880, f1: 700, dur: .8, tipo: 'sine', vol: .05 }); };
// avalancha: aviso (retumbo bajo que crece) y la ola (rugido ancho)
RECETAS['avalancha:aviso'] = (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 160, f1: 70, dur: 2.2, vol: .28 }); tono(o, t, { f0: 48, f1: 34, dur: 2.2, tipo: 'sine', vol: .2 }); };
RECETAS['avalancha:ola'] = (o, t) => { ruido(o, t, { filtro: 'lowpass', f0: 900, f1: 120, dur: 1.9, vol: .5 }); ruido(o, t + .1, { filtro: 'bandpass', f0: 500, f1: 180, dur: 1.6, vol: .25, q: .8 }); tono(o, t, { f0: 60, f1: 30, dur: 1.9, tipo: 'sawtooth', vol: .12 }); };
// cristal de hielo que cede a la embestida: golpe seco + campanillas que caen + esquirlas
RECETAS['break:cristal'] = (o, t) => {
  ruido(o, t, { f0: 900, f1: 200, dur: .18, vol: .3, q: 1 }); tono(o, t, { f0: 160, f1: 60, dur: .2, tipo: 'sine', vol: .22 });
  [2637, 3322, 3951, 4699].forEach((f, i) => tono(o, t + .04 + i * .055, { f0: f, f1: f * .985, dur: .5, tipo: 'sine', vol: .07 }));
  for (let i = 0; i < 5; i++) ruido(o, t + .05 + i * .04, { filtro: 'highpass', f0: azar(5000, 8000), dur: .03, vol: .08 });
};
// carga de hierro (embestida): impulso grave y metálico, distinto al impulso común
RECETAS['dash:embestida'] = (o, t) => { ruido(o, t, { f0: 1800, f1: 250, dur: .26, vol: .3, q: 1.2 }); tono(o, t, { f0: 110, f1: 45, dur: .3, tipo: 'sawtooth', vol: .14 }); tono(o, t, { f0: 520, f1: 260, dur: .2, tipo: 'square', vol: .04 }); };
// resbalón sobre hielo: siseo corto
RECETAS.resbala = (o, t) => ruido(o, t, { filtro: 'bandpass', f0: 3800, f1: 2400, dur: .22, vol: .07, q: 3 });
const ultimoSfx = {};
const sfxLog = []; let ducComun = -9, gravCaz = -9;
function sfx(name, pan) {   // pan opcional (-1 izquierda … 1 derecha): de qué lado viene el aviso
  if (prefs.sound === false || !actx || !bus) return;
  const r = RECETAS[name] || (name.startsWith('aviso:') ? RECETAS.aviso : null); if (!r) return;
  const t = actx.currentTime;
  if (ultimoSfx[name] && t - ultimoSfx[name] < .035) return;   // una lluvia de balas no satura
  ultimoSfx[name] = t;
  sfxLog.push({ t: +t.toFixed(3), n: name, pan: pan ? +pan.toFixed(2) : 0, g: typeof clock !== 'undefined' ? Math.round(clock * 60) : 0 }); if (sfxLog.length > 50) sfxLog.shift();   // r9 ítem 11: los últimos 50 con su tiempo (dev.audio().log)
  if (/^(tambor|aviso:sargento|cap:barrido|cap:empujon|cap:salto|aviso:cazador|aviso:ashi:barre|e:(embestida|empuje|pisa|choque|barrido))/.test(name) && bus.musGraves && (!/^aviso:cazador/.test(name) || t - gravCaz > 1.5)) {
    if (/^aviso:cazador/.test(name)) gravCaz = t;   // aviso grave: la música cede sus graves (-9 dB) 0,4 s
    bus.musGraves.gain.cancelScheduledValues(t); bus.musGraves.gain.setTargetAtTime(-9, t, .02); bus.musGraves.gain.setTargetAtTime(bus.gravesBase || 0, t + .4, .15);
  }
  if (/^aviso:(ceniza|cazador|arquero|cuervo|oni|ashi)/.test(name) && bus.duck) {   // los comunes, en medio de la emboscada: la música cede 0,35 s
    // r10 ítem 4: a lo sumo uno cada 1,5 s (con ~16 avisos en 35 s de pelea la música quedaba aplastada) y más suave si hay un jefe activo
    if (t - ducComun > 1.5) { ducComun = t; const nivel = (typeof jefe !== 'undefined' && jefe && jefe.activo) ? .7 : .5; bus.duck.gain.cancelScheduledValues(t); bus.duck.gain.setTargetAtTime(nivel, t, .02); bus.duck.gain.setTargetAtTime(1, t + .35, .12); }
  } else if (/^(aviso:|cap:|e:(embestida|empuje|picada|estocada|tajo2|barrido|pisa|choque))/.test(name) && bus.duck) {   // el aviso se oye: música y ambiente se corren 3 dB por 0,3 s
    bus.duck.gain.cancelScheduledValues(t); bus.duck.gain.setTargetAtTime(.708, t, .02); bus.duck.gain.setTargetAtTime(1, t + .3, .12);
  }
  let o = bus.efectos;
  if (pan && actx.createStereoPanner) { const pn = actx.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, pan)); pn.connect(bus.efectos); o = pn; }
  try { r(o, t + .005); } catch (e) { /* un efecto nunca corta el juego */ }
}
