/* ---------- Nombres recordables + herramientas comunes de la historia por zona (F5) ----------
   Se carga DESPUÉS de 67-mundo.js, así que acá viven:
     · NOMBRES_LISTA — los nombres que el rōnin puede recuperar (uno por acto bueno). Extensible: agregá una fila y listo.
     · plantar(sala, obj, pref)        — pone un objeto (lectura, npc, escena) en una sala SIN tocar el .tmj: busca un tramo de piso
                                         plano cerca de la columna pedida (pref 0..1) y lejos de lo que ya hay.
     · decisionNPC / perdon / recuerdoZona — moldes de las piezas que repite cada zona.
     · y corre las funciones que cada 60x-historia-*.js dejó en HISTORIA_ZONAS (40b-finales.js) y engancha los tres finales.
   Cada nombre dice en «acto» qué hay que hacer para ganarlo: es lo que se lee en docs/historia-notas.md. */
const NOMBRES_LISTA = [
  // --- recuerdos de zona (la escena de tinta sobre washi suma el nombre) ---
  { id: 'tetsu',    zona: 'bosque',    nombre: 'Tetsu',     acto: 'ver el recuerdo de la cena',          texto: 'El otro discípulo. Llegó a la montaña sin familia; el maestro le dio un techo y una escoba. Se sentaba siempre frente a vos para robarte la ciruela.' },
  { id: 'sayo',     zona: 'cuevas',    nombre: 'Sayo',      acto: 'ver el recuerdo de la canción',       texto: 'Tu madre. Encendía las linternas del patio y a cada una le decía un nombre en voz baja.' },
  { id: 'hana',     zona: 'arrozales', nombre: 'Hana',      acto: 'ver el recuerdo de la fiebre',        texto: 'Tu hermana menor. Se reía con la boca llena de arroz. Murió de fiebre en la época de las lluvias.' },
  { id: 'kanzo',    zona: 'ciudad',    nombre: 'Kanzō',     acto: 'ver el recuerdo de la flauta',        texto: 'Un flautero callejero. Le vendió al maestro un shakuhachi y no quiso cobrarle el agujero que faltaba: «ése lo hace el que toca».' },
  { id: 'ren',      zona: 'muralla',   nombre: 'Ren',       acto: 'ver el recuerdo de la cometa',        texto: 'El hijo de Kuroda. Voló una cometa con vos la noche de las linternas. No volvió a casa.' },
  { id: 'kogetsu',  zona: 'santuario', nombre: 'Kōgetsu',   acto: 'ver el recuerdo del voto',            texto: 'El maestro. Guardó el pozo cuarenta años y nunca dijo qué había abajo.' },
  { id: 'kanemori', zona: 'forja',     nombre: 'Kanemori',  acto: 'ver el recuerdo del martillo',        texto: 'El herrero. Forjó una espada con un nombre adentro y no se lo perdonó.' },
  { id: 'otama',    zona: 'torii',     nombre: 'Otama',     acto: 'ver el recuerdo de las piedras',      texto: 'Una mujer del camino que te enseñó a contar con piedras: una piedra, un nombre. Nadie sabe adónde fue.' },
  { id: 'daigo',    zona: 'sumergida', nombre: 'Daigo',     acto: 'ver el recuerdo de la cuerda',        texto: 'El primer monje del sello. Bajó solo, hace cien años, y entregó su nombre porque quiso.' },
  { id: 'mumei',    zona: 'abismo',    nombre: 'Mumei',     acto: 'ver el recuerdo de la noche',         texto: '«Sin nombre». Así le dijeron los primeros a lo que duerme abajo. Anotarlo es darle un nombre. No se sabe si es bueno.' },
  { id: 'juzo',     zona: 'arena',     nombre: 'Jūzō',      acto: 'ver el recuerdo del dōjō',            texto: 'El Maestro de armas, el mejor alumno de Sōzen. Vio a Kōgetsu perder un duelo a propósito y nunca se lo agradeció.' },
  // --- lápidas y cartas (leerlas devuelve el nombre) ---
  { id: 'takeo',    zona: 'bosque',    nombre: 'Takeo',     acto: 'leer su lápida entre los bambúes',    texto: 'Aprendiz de shinobi. Cayó entre las cañas sin que nadie lo viera caer. Así lo quiso.' },
  { id: 'genta',    zona: 'cuevas',    nombre: 'Genta',     acto: 'leer su lápida en la galería',        texto: 'Picador del turno de noche. Dejó el pico clavado en la roca y el farol encendido.' },
  { id: 'osei',     zona: 'arrozales', nombre: 'Osei',      acto: 'leer su lápida junto al canal',       texto: 'Campesina. Esperó tres veranos la lluvia con la compuerta cerrada. Se la llevó la sequía, no el agua.' },
  { id: 'hisa',     zona: 'ciudad',    nombre: 'Hisa',      acto: 'leer su lápida en el teatro',         texto: 'Cantora del barrio. Su canción todavía se oye en las casas de té, sin que nadie sepa de quién es.' },
  { id: 'heiji',    zona: 'muralla',   nombre: 'Heiji',     acto: 'leer su lápida en la muralla',        texto: 'Centinela. Hizo guardia hasta que el fuego se le apagó en las manos. Nunca preguntó por qué.' },
  { id: 'shinobu',  zona: 'santuario', nombre: 'Shinobu',   acto: 'leer su lápida junto a la campana',   texto: 'Sacerdotisa. Tocaba la campana la noche del fuego. Cuando la cuerda se cortó, siguió con las manos.' },
  { id: 'tokuji',   zona: 'forja',     nombre: 'Tokuji',    acto: 'leer su lápida junto al yunque',      texto: 'Aprendiz de Kanemori. Usaba el fuelle a escondidas. Murió de pie, soplando.' },
  { id: 'koharu',   zona: 'torii',     nombre: 'Koharu',    acto: 'leer su lápida al pie del torii',     texto: 'Una niña que contaba torii de a uno. Llegó al ochocientos cuarenta. Nadie le dijo que no había final.' },
  { id: 'seibei',   zona: 'sumergida', nombre: 'Seibei',    acto: 'leer su lápida en el mercado ahogado', texto: 'Molinero de la aldea de antes. Abrió la compuerta para salvar a los demás. Los salvó. A él no.' },
  { id: 'kiyo',     zona: 'abismo',    nombre: 'Kiyo',      acto: 'leer su lápida en el borde',          texto: 'Alguien que llegó hasta acá y volvió sabiendo su nombre. Es todo lo que se sabe de ella.' },
  { id: 'ryota',    zona: 'arena',     nombre: 'Ryōta',     acto: 'leer su lápida en las gradas',        texto: 'Kenshi joven. Perdió el cuarto golpe. Quedó anotado como el que más cerca estuvo.' },
  // --- nombres que ya nombran las decisiones de 67b-decisiones-zonas.js (ahora con texto) ---
  { id: 'sora',     zona: 'ciudad',    nombre: 'Sora',      acto: 'guardar el abanico de la geisha',     texto: 'Hermana de una geisha del callejón. Desapareció una noche sin luna. El abanico es lo único que quedó.' },
  { id: 'sogen',    zona: 'santuario', nombre: 'Sōgen',     acto: 'dejar la ofrenda en el jizō',         texto: 'Un monje que rezaba por la aldea. El jizō del santuario todavía lleva su babero.' },
  { id: 'ume',      zona: 'sumergida', nombre: 'Ume',       acto: 'avisar de su padre ahogado',          texto: 'Una niña que espera arriba a un padre que está abajo. Quien le avisa, le quita la espera.' },
];
for (const n of NOMBRES_LISTA) registrarNombre(n.id, n.zona, n.nombre, n.texto);

const mundoSuma = (k, n = 1) => mundoSet(k, mundo(k, 0) + n);   // sube (o baja) un contador del mundo: calma:<zona>, amenaza:<zona>, precio…

/* ---------- plantar: objetos sin tocar los mapas ---------- */
const _PLANTAR = [];
function plantar(sala, obj, pref = .5) { _PLANTAR.push({ sala, obj, pref }); }
function _instalarPlantados() {
  if (typeof rooms === 'undefined') return;
  for (const q of _PLANTAR) {
    const r = rooms[q.sala]; if (!r) { console.warn('plantar: no existe la sala ' + q.sala); continue; }
    const o = q.obj, objs = (r.objs ||= []);
    if (objs.some(x => x.t === o.t && x.id === o.id)) continue;   // ya está (buildRooms comparte los objs del mundo)
    const sol = (c, y) => y >= 0 && y < r.nr && c >= 0 && c < r.nc && r.grid[y][c] === '#';
    const aire = (c, y) => y >= 0 && y < r.nr && c >= 0 && c < r.nc && r.grid[y][c] === '.';
    let mejor = null;
    for (const run of [2, 1]) {   // primero tramos planos de 5, si no hay, de 3
      for (let y = 4; y < r.nr; y++) for (let c = 3; c < r.nc - 3; c++) {
        let ok = sol(c, y) && aire(c, y - 1) && aire(c, y - 2) && aire(c, y - 3) && aire(c, y - 4);
        for (let d = -run; ok && d <= run; d++) ok = sol(c + d, y) && aire(c + d, y - 1) && aire(c + d, y - 2);
        if (!ok) continue;
        const cx = c * 16 + 8;
        if (objs.some(x => x.t !== 'escena' && Math.abs(x.x - cx) < 52 && Math.abs(x.y - y * 16) < 40)) continue;   // lejos de otros objetos
        const sc = Math.abs(c / r.nc - q.pref) + .03 * (r.nr - 1 - y);   // cerca de la columna pedida, pero sobre todo en el piso más bajo (el que se camina)
        if (!mejor || sc < mejor.sc) mejor = { c, y, sc };
      }
      if (mejor) break;
    }
    if (!mejor) { console.warn('plantar: sin piso para ' + o.id + ' en ' + q.sala); continue; }
    if (o.t === 'escena') objs.push(Object.assign({}, o, { x: mejor.c * 16 - 4, y: mejor.y * 16 - 56, w: 24, h: 56 }));
    else objs.push(Object.assign({}, o, { x: mejor.c * 16 + 8, y: mejor.y * 16 }));
  }
}
const _buildRoomsHist = buildRooms;
buildRooms = function () { _buildRoomsHist(); _instalarPlantados(); };

/* ---------- moldes ---------- */
// recuerdo de zona: escena de tinta sobre washi + el nombre al libro. Se dispara al pisar el rectángulo (una vez).
function recuerdoZona(id, sala, pref, cfg) {
  ESCENAS['recuerdo-' + id] = function* (E) {
    yield E.esperar(.5);
    yield E.recuerdo(cfg.lineas, cfg.titulo);
    if (cfg.nombre) ganarNombre(cfg.nombre);
    yield E.esperar(.3);
  };
  plantar(sala, { t: 'escena', id: 'recuerdo-' + id }, pref);
}
const recuerdoVisto = id => !!save.flags['vista:recuerdo-' + id];

// decisión con un NPC: pregunta, dos opciones con su efecto bueno y malo; después recuerda lo que elegiste.
// cfg = { id, sala, pref, nombre, kanji, color, aspecto, pregunta: [..], opciones: [{ t, resp: [..], ef: {...}, recuerda: '..' }, ...], si?: () => bool }
function decisionNPC(cfg) {
  const nid = 'h-' + cfg.id;
  NPCS[nid] = {
    nombre: cfg.nombre, kanji: cfg.kanji, color: cfg.color || '#a89060', alto: 15, aspecto: cfg.aspecto,
    esta: cfg.si,
    *hablar(E) {
      const previa = decidido(cfg.id);
      if (previa) { const op = cfg.opciones.find(o => o.t === previa) || cfg.opciones[0]; yield E.decir(nid, op.recuerda); return; }
      yield E.decir(nid, cfg.pregunta);
      const i = yield E.elegir(cfg.opciones.map(o => o.t), cfg.nombre + ' espera.');
      const op = cfg.opciones[i] || cfg.opciones[0];
      decidir(cfg.id, op.t, Object.assign({ zona: cfg.zona }, op.ef));
      yield E.decir(nid, op.resp);
      if (op.ef.cronica) yield E.aviso('縁', 'Lo que provocaste', op.ef.cronica, 4.2);
    },
  };
  plantar(cfg.sala, { t: 'npc', id: nid }, cfg.pref);
}

// perdón de jefe: cae de rodillas y la cámara va a él; el jugador elige. cfg = { si?, quien, intro: [..], pregunta, opciones: [{ t, ef, dice: [..] }] }
function* arrodillarJefe(E, j) {
  const e = (j && j.e) || j;
  if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.y)) return;
  try { e.vx = e.vy = 0; const pie = pisoBajo(e.x + e.w / 2, e.w); if (Number.isFinite(pie)) e.y = Math.max(TILE, pie - e.h - 34); } catch (err) { console.error(err); }
  yield E.camara({ x: e.x + e.w / 2, y: Math.max(VH / 2, Math.min(H - VH / 2, e.y + e.h - VH * .14)) }, 1.5);
  yield E.esperar(.5);
}
function perdon(jefeId, cfg) {
  const f = PERDONES[jefeId] = function* (E, j) {
    if (cfg.si && !cfg.si()) return;
    if (decidido('perdon:' + jefeId)) return;
    const e = (j && j.e) || j;
    yield* arrodillarJefe(E, j);
    if (e && Number.isFinite(e.x)) { e.alive = true; e.golpe = null; e.st = 'base'; e.vx = e.vy = 0; }   // se lo ve arrodillado mientras decidís
    try {
      yield E.decir(null, cfg.intro);
      const i = yield E.elegir(cfg.opciones.map(o => o.t), cfg.pregunta || 'Ya no ataca.');
      const op = cfg.opciones[i] || cfg.opciones[0];
      decidir('perdon:' + jefeId, op.t, Object.assign({ zona: cfg.zona }, op.ef));
      yield E.decir(op.quien === undefined ? cfg.quien : op.quien, typeof op.dice === 'function' ? op.dice() : op.dice);
    } finally { if (e) { e.alive = false; e.golpe = null; } }
  };
  return f;
}

/* ---------- correr lo que dejó cada zona + enganchar los finales ---------- */
for (const f of HISTORIA_ZONAS) { try { f(); } catch (err) { console.error('historia de zona', err); } }

finalDesenvainar = function* (E) { yield* FINAL_ESC.desenvainar(E); fin('desenvainar'); };
finalDejarla = function* (E) { yield* FINAL_ESC.dejarla(E); fin('dejarla'); };
finalNombres = function* (E) { yield* FINAL_ESC.nombres(E); fin('nombres'); };
Object.assign(FINALES, FINALES_TEXTO);
if (typeof devMundo !== 'undefined') Object.assign(devMundo, { FINAL_ESC, HIST, ESCENAS, NOMBRES_LISTA, plantar, fin: devMundo.fin });   // sólo ?dev: para probar las escenas de la historia
