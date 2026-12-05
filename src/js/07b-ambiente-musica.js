/* ---------- Sonido: ambiente por zona, pasos y música ----------
   Ambiente: una «cama» continua (ruido filtrado que respira: lluvia, viento, agua, zumbido) y sucesos al azar
   (gotas, grillos, ranas, martillos lejanos, campanitas). Todo sintetizado.
   Música: audio/musica/<pista>.mp3 (generada con ACE-Step, art-lab/workflows/musica.py). Una pista por tema de
   zona y las de jefe; se funden al cambiar y se repiten con un fundido propio (dos reproductores que se pasan
   la posta). El jefe se presenta en silencio; la pausa cierra un pasabajos; los diálogos bajan la música. */

// ---------- ambiente ----------
// cama: [filtro, frecuencia, q, volumen, respiración (0..1), velocidad de la respiración]
const CAMAS = {
  lluvia: ['bandpass', 2800, .5, .09, .15, .2], lluviaSuave: ['bandpass', 3200, .6, .05, .2, .15],
  viento: ['bandpass', 520, 1.2, .1, .7, .07], vientoFuerte: ['bandpass', 700, 1.6, .16, .85, .11], brisa: ['bandpass', 900, .9, .04, .6, .05],
  agua: ['lowpass', 320, 1, .2, .3, .09], hueco: ['lowpass', 180, .8, .16, .25, .04], fragua: ['lowpass', 240, 1.2, .18, .35, .3],
  vacio: ['bandpass', 1400, 6, .03, .9, .03], interior: ['lowpass', 260, .7, .05, .2, .05],
};
// sucesos: nombre → [cada cuántos segundos (mín, máx), receta]
const SUCESOS = {
  brasas: [[.08, .5], (o, t) => ruido(o, t, { filtro: 'highpass', f0: azar(2500, 6000), dur: .015, vol: azar(.04, .12) })],
  gota: [[.15, .9], (o, t) => tono(o, t, { f0: azar(2400, 4200), f1: azar(1200, 2000), dur: .03, vol: azar(.02, .05) })],
  goteo: [[1.2, 4], (o, t) => { const f = azar(900, 1800); tono(o, t, { f0: f, f1: f * 1.6, dur: .07, vol: .09 }); }],
  grillos: [[.4, 1.6], (o, t) => { const f = azar(4200, 5200); for (let i = 0; i < 3; i++) tono(o, t + i * .05, { f0: f, dur: .03, vol: .018 }); }],
  ranas: [[.6, 2.2], (o, t) => { const f = azar(160, 260); for (let i = 0; i < 2; i++) tono(o, t + i * .09, { f0: f, f1: f * 1.3, dur: .07, tipo: 'square', vol: .025 }); }],
  bambu: [[2, 6], (o, t) => { tono(o, t, { f0: azar(500, 800), f1: 300, dur: .06, vol: .05 }); tono(o, t + .08, { f0: azar(500, 800), f1: 300, dur: .05, vol: .03 }); }],
  campanitas: [[3, 9], (o, t) => { for (let i = 0; i < 3; i++) metal(o, t + i * azar(.06, .12), { f: MIYAKO[4 + (Math.random() * 4 | 0)] * 2, dur: 1.2, vol: .025, indice: .5, razon: 2 }); }],
  campana: [[10, 22], (o, t) => metal(o, t, { f: 196, dur: 5, vol: .06, indice: 2, razon: 1.37 })],
  martillo: [[1.4, 3.5], (o, t) => { metal(o, t, { f: azar(380, 520), dur: .5, vol: .06, indice: 3, razon: 1.62 }); ruido(o, t, { filtro: 'lowpass', f0: 700, dur: .08, vol: .1 }); }],
  burbujas: [[.5, 2.5], (o, t) => { for (let i = 0; i < 3; i++) tono(o, t + i * azar(.05, .12), { f0: azar(250, 500), f1: azar(700, 1300), dur: .06, vol: .03 }); }],
  susurro: [[4, 10], (o, t) => ruido(o, t, { f0: azar(1000, 2200), f1: azar(600, 1400), dur: azar(.8, 1.6), vol: .05, q: 8, ataque: .4 })],
  banderas: [[2, 5], (o, t) => { for (let i = 0; i < 6; i++) ruido(o, t + i * .07, { f0: 600, dur: .05, vol: .04, q: 1 }); }],
  cuervo: [[12, 30], (o, t) => { for (let i = 0; i < 2; i++) tono(o, t + i * .3, { f0: 520, f1: 380, dur: .2, tipo: 'sawtooth', vol: .025 }); }],
};
// por tema: [camas], [sucesos], reverb
const AMBIENTE = {
  aldea: [['lluvia'], ['brasas', 'gota', 'cuervo'], 'afuera'],
  arrozal: [['lluvia', 'brisa'], ['ranas', 'gota'], 'afuera'],
  bambu: [['viento'], ['bambu', 'grillos'], 'afuera'],
  ciudad: [['brisa'], ['grillos', 'banderas'], 'afuera'],
  castillo: [['viento'], ['banderas', 'cuervo'], 'afuera'],
  dojo: [['brisa'], ['grillos', 'campana'], 'afuera'],
  templo: [['viento'], ['campana', 'campanitas'], 'afuera'],
  torii: [['brisa'], ['campanitas', 'cuervo'], 'afuera'],
  nieve: [['vientoFuerte'], [], 'afuera'],
  cueva: [['hueco'], ['goteo'], 'cueva'],
  minas: [['fragua'], ['martillo', 'brasas', 'goteo'], 'cueva'],
  sumergida: [['agua'], ['burbujas'], 'agua'],
  tinta: [['vacio', 'hueco'], ['susurro'], 'vacio'],
  casa: [['interior'], ['brasas'], 'interior'],
};
let ambSon = { tema: null, camas: [], prox: {} };
function cama(nombre) {
  const [tipo, f, q, vol, resp, vel] = CAMAS[nombre];
  const s = actx.createBufferSource(), fi = actx.createBiquadFilter(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
  s.buffer = bus.ruido; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = q;
  g.gain.value = 0; g.gain.setTargetAtTime(vol, actx.currentTime, 1.2);
  lfo.frequency.value = vel * azar(.8, 1.2); lg.gain.value = vol * resp; lfo.connect(lg); lg.connect(g.gain);   // respira
  const lf2 = actx.createGain(); lf2.gain.value = f * resp * .4; lfo.connect(lf2); lf2.connect(fi.frequency);
  s.connect(fi); fi.connect(g); g.connect(bus.ambiente); s.start(); lfo.start();
  return { s, g, lfo };
}
function ponerAmbiente(tema) {
  if (!bus || ambSon.tema === tema) return;
  const t = actx.currentTime;
  for (const c of ambSon.camas) { c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, .6); c.s.stop(t + 3); c.lfo.stop(t + 3); }
  const A = AMBIENTE[tema] || AMBIENTE.aldea;
  ambSon = { tema, camas: A[0].map(cama), prox: {} };
  for (const n of A[1]) ambSon.prox[n] = azar(...SUCESOS[n][0]);
  ponerReverb(A[2]);
}
function tickAmbiente(dt) {
  for (const n in ambSon.prox) {
    if ((ambSon.prox[n] -= dt) > 0) continue;
    ambSon.prox[n] = azar(...SUCESOS[n][0]);
    try { SUCESOS[n][1](bus.ambiente, actx.currentTime + .01); } catch (e) {}
  }
}

// ---------- pasos y caídas ----------
let pasoAcum = 0, enSueloAntes = true, vyAntes = 0;
const PISO = { nieve: 'nieve', cueva: 'piedra', minas: 'piedra', tinta: 'piedra', templo: 'piedra', torii: 'piedra', ciudad: 'madera', castillo: 'piedra', dojo: 'madera', casa: 'madera', sumergida: 'agua' };
function tickPasos(dt) {
  if (p.onGround && !enSueloAntes && vyAntes > 220) sfx('aterriza');
  if (p.onGround && Math.abs(p.vx) > 30 && p.dashT <= 0) {
    pasoAcum += Math.abs(p.vx) * dt;
    if (pasoAcum > 15) { pasoAcum = 0; sfx('paso:' + (PISO[cur.theme] || 'pasto')); }
  } else pasoAcum = 12;
  enSueloAntes = p.onGround; vyAntes = p.vy;
}

// ---------- música ----------
// tema de zona → pista; jefes: «minijefe», «jefe», «final»
const PISTA_TEMA = { aldea: 'aldea', arrozal: 'arrozal', bambu: 'bambu', ciudad: 'ciudad', castillo: 'castillo', dojo: 'dojo', templo: 'templo', torii: 'torii',
  nieve: 'nieve', cueva: 'cueva', minas: 'minas', sumergida: 'sumergida', tinta: 'tinta', casa: null };
const FUNDIDO = 2.5, LAZO = 5;   // LAZO: fundido largo entre una vuelta y la siguiente (sin hueco)
const curva = (sube, n = 64) => Float32Array.from({ length: n }, (_, i) => { const x = i / (n - 1); return sube ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2); });   // potencia constante
let mus = { pista: undefined, jug: [], falta: {} };
function reproductor(pista) {
  const a = new Audio('audio/musica/' + pista + '.mp3'); a.preload = 'auto'; a.crossOrigin = 'anonymous';
  const g = actx.createGain(); g.gain.value = 0;
  actx.createMediaElementSource(a).connect(g); g.connect(bus.musEntrada);
  a.onerror = () => { mus.falta[pista] = true; };
  return { a, g, pista, sale: false };
}
function soltarPista(r, rapido, dur) {
  r.sale = true; const t = actx.currentTime, d = dur || (rapido ? .4 : FUNDIDO), v = r.g.gain.value;
  try { if (r.g.gain.cancelAndHoldAtTime) r.g.gain.cancelAndHoldAtTime(t); else r.g.gain.cancelScheduledValues(t); r.g.gain.setValueCurveAtTime(curva(false).map(x => x * v), t + .005, d); }
  catch (e) { r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(v, t); r.g.gain.linearRampToValueAtTime(0, t + d); }
  setTimeout(() => { r.a.onerror = null; r.a.pause(); r.a.removeAttribute('src'); r.a.load(); }, (d + .2) * 1000);
}
function entrar(pista, desde = 0, dur = FUNDIDO) {
  const r = reproductor(pista), t = actx.currentTime;
  r.a.currentTime = desde; r.a.play().catch(() => {});
  try { r.g.gain.setValueCurveAtTime(curva(true), t, dur); } catch (e) { r.g.gain.setValueAtTime(0, t); r.g.gain.linearRampToValueAtTime(1, t + dur); }
  mus.jug.push(r); return r;
}
function ponerMusica(pista, rapido) {
  if (mus.pista === pista) return;
  mus.pista = pista;
  for (const r of mus.jug) if (!r.sale) soltarPista(r, rapido);
  if (pista && !mus.falta[pista]) entrar(pista, 0, /jefe|final|capitan/.test(pista) ? .25 : FUNDIDO);   // la pelea entra de golpe
}
function tickMusica() {
  mus.jug = mus.jug.filter(r => !(r.sale && r.a.paused));
  const vivo = mus.jug.filter(r => !r.sale);
  // si el navegador no la dejó arrancar (antes del primer gesto), reintentar cada tanto
  for (const r of vivo) if (r.a.paused && !r.a.ended && actx.state === 'running' && (r.reintento = (r.reintento || 0) + 1) % 30 === 0) r.a.play().catch(() => {});
  // repetición sin corte: cuando falta poco para el final, entra otra copia desde el principio
  if (vivo.length === 1) { const r = vivo[0]; if (r.a.duration && r.a.currentTime > r.a.duration - LAZO - .2) { soltarPista(r, false, LAZO); entrar(r.pista, 0, LAZO); } }
}
function pistaDeseada() {
  if (state === 'title') return 'titulo';
  if (state === 'win') return 'final';
  if (!cur) return null;
  if (jefe) {
    if (jefe.fin) return null;                       // cae el jefe: silencio
    if (!jefe.activo) return null;                   // presentación: silencio, sólo el ambiente
    const g = jefe.def.g;
    if (jefe.id === 'capitan') return 'capitan';   // pista propia: duelo en la aldea quemada
    return jefe.id === 'maestro' || jefe.id === 'sellado' ? 'final' : (g && g.minijefe) ? 'minijefe' : 'jefe';
  }
  return PISTA_TEMA[cur.theme] !== undefined ? PISTA_TEMA[cur.theme] : 'aldea';
}

// ---------- cada cuadro ----------
function updateAudio(dt) {
  if (!actx || !bus) return;
  if (prefs.sound === false) { bus.master.gain.setTargetAtTime(0, actx.currentTime, .1); return; }
  bus.master.gain.setTargetAtTime(.9, actx.currentTime, .1);
  const t = actx.currentTime;
  bus.musFiltro.frequency.setTargetAtTime(state === 'pause' || state === 'map' ? 700 : (typeof p !== 'undefined' && p.danoT > 0) ? 900 : 20000, t, p && p.danoT > 0 ? .03 : .15);
  bus.musEntrada.gain.setTargetAtTime(escena ? .55 : 1, t, .3);
  ponerMusica(pistaDeseada(), jefe && jefe.fin);
  tickMusica();
  if (cur && (state === 'play' || state === 'pause' || state === 'map')) {
    ponerAmbiente(cur.interior ? 'casa' : cur.theme);
    if (state === 'play') { tickAmbiente(dt); tickPasos(dt); }
  }
}
// el navegador sólo deja arrancar el audio después de un gesto: el primero (también en el título) lo enciende
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => ensureAudio(), { passive: true });
