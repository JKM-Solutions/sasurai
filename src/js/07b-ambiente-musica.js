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
  rio: ['bandpass', 850, .6, .14, .25, .13], cascada: ['lowpass', 520, .8, .18, .2, .17], lluviaTecho: ['lowpass', 1100, .7, .07, .2, .12],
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
  cruje: [[1.1, 2.2], (o, t) => { tono(o, t, { f0: azar(90, 130), f1: azar(60, 80), dur: azar(.18, .3), tipo: 'sawtooth', vol: .035 }); ruido(o, t, { f0: azar(400, 700), dur: .2, vol: .05, q: 6 }); }],
  tejas: [[1.5, 4], (o, t) => { for (let i = 0; i < 2; i++) ruido(o, t + i * azar(.04, .09), { f0: azar(2600, 3600), dur: .03, vol: .06, q: 5 }); }],
  barril: [[5, 12], (o, t) => { tono(o, t, { f0: azar(70, 95), f1: 55, dur: .5, vol: .06, ataque: .05 }); ruido(o, t, { filtro: 'lowpass', f0: 300, dur: .4, vol: .05 }); }],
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
  nieve: [['vientoFuerte', 'brisa'], ['cruje', 'campanitas'], 'afuera'],   // el viento fuerte sigue las ráfagas de 68-terreno.js; cruje = el hielo; campanitas = algo lejos
  cueva: [['hueco'], ['goteo'], 'cueva'],
  minas: [['fragua'], ['martillo', 'brasas', 'goteo'], 'cueva'],
  sumergida: [['agua'], ['burbujas'], 'agua'],
  tinta: [['vacio', 'hueco'], ['susurro'], 'vacio'],
  casa: [['interior'], ['brasas'], 'interior'],
  // salas de la aldea con sonido propio (SALA_AMB)
  pozo: [['hueco'], ['goteo', 'gota'], 'cueva'],
  bodega: [['hueco', 'lluviaTecho'], ['goteo', 'barril'], 'cueva'],
  molino: [['lluvia', 'cascada'], ['gota', 'brasas'], 'afuera'],
  campanario: [['viento', 'lluviaSuave'], ['campana', 'cuervo', 'banderas'], 'afuera'],
  tejados: [['vientoFuerte', 'lluvia'], ['tejas', 'cuervo'], 'afuera'],
  cementerio: [['brisa', 'lluviaSuave'], ['cuervo', 'campanitas', 'susurro'], 'afuera'],
  mercado: [['lluvia'], ['brasas', 'banderas', 'gota'], 'afuera'],
  armeria: [['lluvia'], ['brasas', 'martillo'], 'afuera'],
  camino: [['viento', 'lluviaSuave'], ['cuervo'], 'afuera'],
};
const SALA_AMB = {
  'camino-del-exilio': 'camino', 'aldea-torii-caido': 'camino', 'aldea-cementerio': 'cementerio', 'aldea-cem-templo': 'cementerio',
  'aldea-templo': 'templo', 'pozo-seco': 'pozo', 'bodegas-de-sake': 'bodega', 'molino-de-agua': 'molino', 'aldea-rueda': 'molino',
  campanario: 'campanario', tejados: 'tejados', 'plaza-del-mercado': 'mercado', 'aldea-mercado': 'mercado', 'calle-de-los-artesanos': 'mercado',
  'aldea-armeria': 'armeria', 'aldea-barracas': 'armeria', 'aldea-guardia': 'armeria', 'desvan-oculto': 'bodega', 'aldea-huerto': 'arrozal', 'aldea-arrozal': 'arrozal',
};
const ambienteDeSala = r => r.interior ? 'casa' : SALA_AMB[r.key] || (r.fondo === 'cueva' ? 'cueva' : r.theme);

// fuentes con lugar: suenan más cerca y del lado en que están (hitos de 21f-hitos.js)
const EMISORES = { rueda: { cama: 'cascada', suceso: 'cruje', radio: 230, vol: 1.3 }, rio: { cama: 'rio', radio: 300, vol: 1 }, campana: { suceso: 'campanitas', radio: 160, vol: .8 } };
let emisores = { sala: null, L: [] };
function ponerEmisores() {
  if (emisores.sala === cur.key) return;
  const t = actx.currentTime;
  for (const em of emisores.L) { em.g.gain.setTargetAtTime(0, t, .4); if (em.c) { em.c.s.stop(t + 2); em.c.lfo.stop(t + 2); } }
  emisores = { sala: cur.key, L: [] };
  for (const o of cur.objs || []) {
    const E = o.t === 'hito' && EMISORES[o.id]; if (!E) continue;
    const g = actx.createGain(), pan = actx.createStereoPanner(); g.gain.value = 0; g.connect(pan); pan.connect(bus.ambiente);
    let c = null;
    if (E.cama) { c = cama(E.cama); c.g.disconnect(); c.g.connect(g); }
    emisores.L.push({ E, g, pan, c, x: o.x + (o.w || 0) / 2, y: o.y + (o.h || 0) / 2, prox: E.suceso ? azar(...SUCESOS[E.suceso][0]) : 0 });
  }
}
function tickEmisores(dt) {
  const t = actx.currentTime, px = p.x + p.w / 2, py = p.y + p.h / 2;
  for (const em of emisores.L) {
    const dx = em.x - px, d = Math.hypot(dx, em.y - py), k = Math.max(0, 1 - d / em.E.radio) ** 1.5 * em.E.vol;
    em.g.gain.setTargetAtTime(k, t, .15); em.pan.pan.setTargetAtTime(Math.max(-.85, Math.min(.85, dx / 160)), t, .15);
    if (em.E.suceso && k > .02 && (em.prox -= dt) <= 0) { em.prox = azar(...SUCESOS[em.E.suceso][0]); try { SUCESOS[em.E.suceso][1](em.g, t + .01); } catch (e) {} }
  }
}
let ambSon = { tema: null, camas: [], prox: {} };
function cama(nombre) {
  const [tipo, f, q, vol, resp, vel] = CAMAS[nombre];
  const s = actx.createBufferSource(), fi = actx.createBiquadFilter(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
  s.buffer = bus.ruidoCama || bus.ruido; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = q;
  g.gain.value = 0; g.gain.setTargetAtTime(vol, actx.currentTime, 1.2);
  lfo.frequency.value = vel * azar(.8, 1.2); lg.gain.value = vol * resp; lfo.connect(lg); lg.connect(g.gain);   // respira
  // barrido suave del filtro (±15 % de la respiración): le da vida al viento y al agua. La lluvia va con el filtro quieto: barrerlo la hacía sonar cortada
  // (r11 ítem 1: antes de esto un comentario «//» se comía las dos conexiones y NINGUNA cama barría; ahora es a propósito)
  if (!/^lluvia/.test(nombre)) { const lf2 = actx.createGain(); lf2.gain.value = f * resp * .15; lfo.connect(lf2); lf2.connect(fi.frequency); }
  s.connect(fi); fi.connect(g); g.connect(bus.ambiente); s.start(0, Math.random() * (s.buffer.duration - .5)); lfo.start();
  return { s, g, lfo, nombre };
}
function ponerAmbiente(tema) {
  if (!bus || ambSon.tema === tema) return;
  const t = actx.currentTime;
  const A = AMBIENTE[tema] || AMBIENTE.aldea;
  // una cama que sigue en el tema nuevo (la lluvia de aldea → mercado) NO se corta ni se reinicia: sólo se apagan las que ya no van
  const siguen = new Set(A[0]), reusadas = [];
  for (const c of ambSon.camas) {
    if (siguen.has(c.nombre) && !reusadas.some(r => r.nombre === c.nombre)) { reusadas.push(c); continue; }
    c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, .6); c.s.stop(t + 3); c.lfo.stop(t + 3);
  }
  ambSon = { tema, camas: A[0].map(n => reusadas.find(r => r.nombre === n) || cama(n)), prox: {} };
  for (const n of A[1]) ambSon.prox[n] = azar(...SUCESOS[n][0]);
  ponerReverb(A[2]);
}
function tickAmbiente(dt) {
  for (const n in ambSon.prox) {
    if ((ambSon.prox[n] -= dt) > 0) continue;
    ambSon.prox[n] = azar(...SUCESOS[n][0]);
    if (enCombate()) {   // en pelea: ni martillos ni campanas (se confunden con golpes y avisos), y las brasas apenas
      if (n === 'martillo' || n === 'campana' || n === 'campanitas') continue;
      if (n === 'brasas') { try { ruido(bus.ambiente, actx.currentTime + .01, { filtro: 'bandpass', f0: azar(900, 1900), dur: .015, vol: azar(.02, .05) }); } catch (e) {} continue; }
    }
    try { SUCESOS[n][1](bus.ambiente, actx.currentTime + .01); } catch (e) {}
  }
}

// ---------- pasos y caídas ----------
const PISO_HITO = { tablado: 'madera', puente: 'madera', tejas: 'madera', baranda: 'madera', torre: 'madera', barriles: 'madera', puesto: 'madera', lapida: 'piedra', pozo: 'piedra', jizo: 'piedra', torii: 'piedra', 'torii-pata': 'piedra', 'torii-parado': 'piedra' };
function pisoBajoPies() {   // lo que pisa: un hito (tablado, puente, lápida…) o el agua
  const fx = p.x + p.w / 2, fy = p.y + p.h + 2;
  if (tileAt(Math.floor(fx / TILE), Math.floor((p.y + p.h - 2) / TILE)) === 'W') return 'agua';
  if (tileAt(Math.floor(fx / TILE), Math.floor((p.y + p.h + 2) / TILE)) === 'I') return 'hielo';
  for (const o of cur.objs || []) if (o.t === 'hito' && PISO_HITO[o.id] && fx >= o.x && fx <= o.x + (o.w || 0) && fy >= o.y - 4 && fy <= o.y + (o.h || 0) + 4) return PISO_HITO[o.id];
  return null;
}
let pasoAcum = 0, enSueloAntes = true, vyAntes = 0;
const PISO = { nieve: 'nieve', cueva: 'piedra', minas: 'piedra', tinta: 'piedra', templo: 'piedra', torii: 'piedra', ciudad: 'madera', castillo: 'piedra', dojo: 'madera', casa: 'madera', sumergida: 'agua' };
function tickPasos(dt) {
  if (p.onGround && !enSueloAntes && vyAntes > 220) sfx('aterriza');
  if (p.onGround && Math.abs(p.vx) > 30 && p.dashT <= 0) {
    pasoAcum += Math.abs(p.vx) * dt;
    if (pasoAcum > 15) { pasoAcum = 0; sfx('paso:' + (pisoBajoPies() || PISO[cur.interior ? 'casa' : cur.theme] || (cur.fondo === 'cueva' ? 'piedra' : 'pasto'))); }
  } else pasoAcum = 12;
  enSueloAntes = p.onGround; vyAntes = p.vy;
}

// ---------- música ----------
// tema de zona → pista; jefes: «minijefe», «jefe», «final»
const PISTA_TEMA = { aldea: 'aldea', arrozal: 'arrozal', bambu: 'bambu', ciudad: 'ciudad', castillo: 'castillo', dojo: 'dojo', templo: 'templo', torii: 'torii',
  nieve: 'nieve', cueva: 'cueva', minas: 'minas', sumergida: 'sumergida', tinta: 'tinta', casa: null };
// subzonas con pista propia: bajo la aldea (pozo, bodegas, desván) suena una cama sin melodía
const PISTA_FONDO = { aldea: { cueva: 'aldea-bajo' } };
// si falta el archivo de una pista nueva, suena la de antes
const PISTA_RESPALDO = { 'aldea-bajo': 'cueva', emboscada: 'minijefe', sargento: 'minijefe' };
const conRespaldo = pista => { let q = pista; while (q && mus.falta[q] && PISTA_RESPALDO[q]) q = PISTA_RESPALDO[q]; return q; };
const FUNDIDO = .3, LAZO = 5;   // FUNDIDO: cambio de pista (300 ms, corte limpio al cruzar zona); LAZO: fundido largo entre una vuelta y la siguiente (sin hueco)
const curva = (sube, n = 64) => Float32Array.from({ length: n }, (_, i) => { const x = i / (n - 1); return sube ? Math.sin(x * Math.PI / 2) : Math.cos(x * Math.PI / 2); });   // potencia constante
let mus = { pista: undefined, jug: [], falta: {}, pos: {} };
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
  for (const r of mus.jug) if (!r.sale) { mus.pos[r.pista] = { t: r.a.currentTime, en: actx.currentTime }; soltarPista(r, rapido); }
  const pelea = /jefe|final|capitan|sargento|emboscada/.test(pista || '');
  // la música de zona sigue donde iba (salir de una casa o reaparecer no la vuelve a empezar), si pasaron menos de 2 min
  const q = mus.pos[pista], desde = !pelea && q && actx.currentTime - q.en < 120 ? q.t : 0;
  if (pista && !mus.falta[pista]) entrar(pista, desde, pelea ? .25 : FUNDIDO);   // la pelea entra de golpe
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
  if (respawnT > 0 && respawnKind === 'shrine') return null;   // moriste: silencio (fundido rápido) hasta renacer (los pinchos no cortan la música)
  if (jefe) {
    if (jefe.fin) return null;                       // cae el jefe: silencio
    if (!jefe.activo) return null;                   // presentación: silencio, sólo el ambiente
    const g = jefe.def.g;
    if (jefe.id === 'capitan') return 'capitan';   // pista propia: duelo en la aldea quemada
    if (jefe.id === 'sargento') return 'sargento';   // pista propia al tempo del tambor (0,16 s por golpe → 94 bpm)
    return jefe.id === 'maestro' || jefe.id === 'sellado' ? 'final' : (g && g.minijefe) ? 'minijefe' : 'jefe';
  }
  if (enEmboscada()) return 'emboscada';   // taiko propio: el minijefe queda para los diez minijefes del mundo
  // interiores: la pista de afuera sigue, ahogada (pasabajos y -6 dB en updateAudio)
  if (enInterior()) return mus.zona || (mus.zona = pistaDeZona(cur.zone));   // arrancar o cargar adentro: la pista de la zona
  const sub = PISTA_FONDO[cur.theme] && PISTA_FONDO[cur.theme][cur.fondo];
  return (mus.zona = sub || (PISTA_TEMA[cur.theme] !== undefined ? PISTA_TEMA[cur.theme] : 'aldea'));
}
// la pista de afuera de una zona (para un interior cuando todavía no sonó nada): la del tema de sus salas exteriores
function pistaDeZona(zona) {
  for (const k in rooms) { const r = rooms[k]; if (r.zone === zona && !r.interior && PISTA_TEMA[r.theme]) return PISTA_TEMA[r.theme]; }
  return null;
}
const enInterior = () => !!(cur && (cur.interior || PISTA_TEMA[cur.theme] === null));
const enEmboscada = () => typeof embo !== 'undefined' && !!embo && embo.key === cur.key;
const enCombate = () => !!(cur && ((jefe && jefe.activo && !jefe.fin) || enEmboscada()));

// ---------- cada cuadro ----------
function updateAudio(dt) {
  if (!actx || !bus) return;
  if (prefs.sound === false) { bus.master.gain.setTargetAtTime(0, actx.currentTime, .1); return; }
  bus.master.gain.setTargetAtTime(.9, actx.currentTime, .1);
  const t = actx.currentTime;
  bus.musFiltro.frequency.setTargetAtTime(state === 'pause' || state === 'map' ? 700 : (typeof p !== 'undefined' && p.danoT > 0) ? 900 : 20000, t, p && p.danoT > 0 ? .03 : .15);
  const adentro = state === 'play' && enInterior();
  if (adentro && !(state === 'pause' || state === 'map')) bus.musFiltro.frequency.setTargetAtTime(600, t, .3);
  bus.musEntrada.gain.setTargetAtTime((escena ? .55 : 1) * (adentro ? .5 : 1) * (enEmboscada() ? .8 : 1), t, .3);   // en la emboscada la música deja lugar a los avisos
  bus.ambMezcla && bus.ambMezcla.gain.setTargetAtTime(enCombate() ? .4 : 1, t, .4);   // en pelea el ambiente se corre
  if (bus.musGraves) {
    // en pelea de jefe los graves SUBEN (+4 dB) para que se sienta en el pecho; en emboscada bajan como antes.
    const esJefe = !!(typeof jefe !== 'undefined' && jefe && jefe.activo && !jefe.fin);
    const gb = esJefe ? 4 : enCombate() ? -6 : 0;
    if (gb !== bus.gravesBase) { bus.gravesBase = gb; bus.musGraves.gain.cancelScheduledValues(t); bus.musGraves.gain.setTargetAtTime(gb, t, .4); }
  }
  ponerMusica(conRespaldo(pistaDeseada()), (jefe && jefe.fin) || (respawnT > 0 && respawnKind === 'shrine'));
  tickMusica();
  if (cur && (state === 'play' || state === 'pause' || state === 'map')) {
    ponerAmbiente(ambienteDeSala(cur)); ponerEmisores();
    if (state === 'play') { tickAmbiente(dt); tickPasos(dt); tickEmisores(dt); }
  }
}
// el navegador sólo deja arrancar el audio después de un gesto: el primero (también en el título) lo enciende
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => ensureAudio(), { passive: true });
