/* ---------- Mundo vivo: nombres, decisiones, huella, crónica y finales ----------
   La historia (docs/historia-v2.md) gira en torno a los NOMBRES: la Nada se alimenta de ellos. Este archivo es el
   motor común; el contenido de cada zona vive en 7x-historia-<zona>.js y lo registra con estas funciones.

   · NOMBRES   — nombres propios recuperables (lápidas, páginas de Mame, torii de la kitsune…): registrarNombre / ganarNombre.
   · decidir() — registra una decisión del jugador y aplica efectos (huella, mundo, flags, nombres, monedas) para BIEN o para MAL.
   · mundo(k)  — estado persistente del mundo (save.mundo): lo consultan las escenas, las lecturas (lineas puede ser una función),
                 las tiendas (precio), los NPC (esta()) y las zonas (calma:<zona> / amenaza:<zona>).
   · huella    — número: + compasión, − dureza. No bloquea nada; cambia lo que dicen y hacen los demás y el final.
   · crónica   — lista de lo que hiciste y lo que provocó (menú de pausa → Crónica).
   · finales   — finalDelPozo(): tres finales (desenvainar, dejarla, los nombres).
   Todo se guarda en save.* (mundo, nombres, huella, cronica, dec, finales). */
const NOMBRES = {};      // id → { zona, nombre, texto }
const TEXTOS_JEFE = {};  // id de jefe (sin 'jefe-') → { frase, adios, adiosQuien, sub } que pisan los de 49-jefes-zonas.js
const PERDONES = {};     // id de jefe → function*(E, j) que pregunta y aplica la decisión antes de la victoria normal
const ENTRADAS = {};     // sala → [ { si: () => bool, escena: function*(E) } ]: escenas al entrar (la primera que cumple)
const ZONA_ID = { 'Camino del exilio': 'camino', 'Aldea quemada': 'aldea', 'Bosque de bambú': 'bosque', 'Cuevas del pozo': 'cuevas', 'Arrozales anegados': 'arrozales',
  'Ciudad del castillo': 'ciudad', 'Arena de los kenshi': 'arena', 'Muralla y torre del castillo': 'muralla', 'Paso nevado': 'paso', 'Santuario del maestro': 'santuario',
  'Mil torii': 'torii', 'Forja de Kanemori': 'forja', 'Aldea sumergida': 'sumergida', 'Del otro lado': 'abismo' };
const zid = z => ZONA_ID[z] || z;
const NOMBRES_MIN = 12;       // mínimo para el final de los nombres aunque haya pocos registrados
const FRACCION_NOMBRES = .75; // y esta fracción del total registrado

function mundo(k, def = null) { return save.mundo && k in save.mundo ? save.mundo[k] : def; }
function mundoSet(k, v) { (save.mundo ||= {})[k] = v; writeSave(); return v; }
const huella = () => save.huella || 0;
const nombresGanados = () => (save.nombres ||= []).length;
const nombresTotal = () => Object.keys(NOMBRES).length;
const nombresNecesarios = () => Math.max(NOMBRES_MIN, Math.ceil(nombresTotal() * FRACCION_NOMBRES));

function registrarNombre(id, zona, nombre, texto = '') { NOMBRES[id] = { zona, nombre, texto }; }
function ganarNombre(id) {
  const n = NOMBRES[id]; if (!n) { console.warn('Nombre desconocido «' + id + '»'); return false; }
  const g = (save.nombres ||= []); if (g.includes(id)) return false;
  g.push(id); writeSave(); sfx('pick');
  showBanner('名', n.nombre, `Un nombre recordado (${g.length}/${Math.max(nombresTotal(), nombresNecesarios())})`, 3.4);
  return true;
}

/* decidir('id-unico', 'opcion', { huella: ±n, mundo: {k: v}, flags: {k: v}, nombres: [ids], mon: ±n, cronica: 'lo que pasó', zona: 'aldea', fn: () => {} })
   Una decisión se registra una sola vez (si ya existe, no hace nada y devuelve false). */
function decidir(id, opcion, ef = {}) {
  const dec = (save.dec ||= {}); if (id in dec) return false;
  dec[id] = opcion;
  if (ef.huella) save.huella = huella() + ef.huella;
  if (ef.mundo) for (const k in ef.mundo) (save.mundo ||= {})[k] = ef.mundo[k];
  if (ef.flags) for (const k in ef.flags) save.flags[k] = ef.flags[k];
  if (ef.mon) save.mon = Math.max(0, (save.mon || 0) + ef.mon);
  if (ef.nombres) for (const n of ef.nombres) ganarNombre(n);
  if (ef.cronica) (save.cronica ||= []).push({ id, t: ef.cronica, zona: ef.zona || '', h: ef.huella || 0 });
  if (ef.fn) try { ef.fn(); } catch (e) { console.error('decidir', id, e); }
  writeSave(); return true;
}
const decidido = id => (save.dec || {})[id];

/* ---- zonas: calma / amenaza (cambian la cantidad de enemigos comunes al entrar en una sala) ---- */
function ajustarZona(room) {
  if (!room || room.interior) return;
  const z = zid(room.zone), calma = mundo('calma:' + z, 0), amenaza = mundo('amenaza:' + z, 0);
  if (!calma && !amenaza) return;
  const comunes = enemies.filter(e => e.kind !== 'jefe' && !e.invocado && e.alive !== false);
  if (calma > 0) {   // la gente de la zona se defiende: 25 % menos de comunes por nivel de calma (nunca todos)
    let quitar = Math.min(comunes.length - 1, Math.ceil(comunes.length * Math.min(.5, .25 * calma)));
    for (let i = comunes.length - 1; i >= 0 && quitar > 0; i--, quitar--) enemies.splice(enemies.indexOf(comunes[i]), 1);
  }
  if (amenaza > 0) {   // más comunes: duplica uno de cada cuatro por nivel de amenaza (máx. el doble)
    let dup = Math.ceil(comunes.length * Math.min(1, .25 * amenaza));
    for (const e of comunes) {
      if (dup-- <= 0) break;
      const c = Object.assign({}, e, { x: e.x + (Math.random() < .5 ? -22 : 22), hp: e.hp, hurt: 0, golpe: null });
      if (!isSolid(Math.floor((c.x + c.w / 2) / TILE), Math.floor((c.y + c.h / 2) / TILE))) enemies.push(c);
    }
  }
}

/* ---- escenas al entrar a una sala y perdones de jefe: se enganchan sin tocar los archivos del motor ---- */
let _pendienteEntrada = null;
const _enterRoom0 = enterRoom;
enterRoom = function (key) {
  _enterRoom0(key);
  ajustarZona(cur);
  const lista = ENTRADAS[key];
  if (lista) for (const q of lista) { let ok = false; try { ok = q.si(); } catch (e) { console.error(e); } if (ok) { _pendienteEntrada = q.escena; break; } }
};
const _interacciones0 = interaccionesNPC;
interaccionesNPC = function () {
  if (_pendienteEntrada && !escena && state === 'play') { const f = _pendienteEntrada; _pendienteEntrada = null; correrEscena(f); return; }
  _interacciones0();
};
const _victoriaJefeG0 = victoriaJefeG;
victoriaJefeG = function* (E, j, d) {
  const pr = PERDONES[j.id];
  if (pr) { try { yield* pr(E, j); } catch (e) { console.error('perdón', j.id, e); } }
  yield* _victoriaJefeG0(E, j, d);
};
// lecturas: «lineas» puede ser una función que mira el estado del mundo
const _leer0 = leer;
leer = function* (E, d) {
  const L = d.lectura;
  if (typeof L.lineas === 'function') { save.flags['leido:' + d.id] = true; if (L.nombre) ganarNombre(L.nombre); yield E.decir(null, L.lineas()); return; }
  if (L.nombre) ganarNombre(L.nombre);   // una lápida con nombre: leerla lo recupera
  yield* _leer0(E, d);
};

/* ---- crónica (menú de pausa) ---- */
(function () {
  const stage = document.getElementById('stage'), pausaMenu = document.querySelector('#pausaMenu .menu'), btnCtl = document.getElementById('btnControles');
  if (!stage || !pausaMenu) return;
  const caja = document.createElement('div'); caja.className = 'overlay'; caja.id = 'ovCronica'; caja.hidden = true;
  caja.innerHTML = '<div style="max-width:min(640px,92vw);max-height:100%"><h2 class="logo" style="font-size:2rem!important;margin:0">Crónica</h2><div class="flourish" aria-hidden="true"><span></span></div><div id="cronicaCuerpo" style="text-align:left;font-size:.95rem;line-height:1.45"></div><div class="menu" style="margin-top:.6em"><button class="menu-item" id="btnCronicaVolver">Volver</button></div></div>';
  stage.appendChild(caja); ov.cronica = caja;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnCronica'; btn.textContent = 'Crónica';
  pausaMenu.insertBefore(btn, btnCtl || null);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  btn.onclick = () => {
    const h = huella(), crono = save.cronica || [];
    const tono = h >= 4 ? 'compasiva' : h <= -4 ? 'dura' : 'pareja';
    let html = `<p><b>Nombres recordados:</b> ${nombresGanados()} de ${Math.max(nombresTotal(), nombresNecesarios())} (hacen falta ${nombresNecesarios()} para el final de los nombres).</p>`;
    html += `<p><b>Tu huella:</b> ${h > 0 ? '+' : ''}${h} — gente que te recuerda como ${tono}.</p>`;
    html += crono.length ? '<p><b>Lo que hiciste y lo que provocó:</b></p><ul style="padding-left:1.1em;margin:.2em 0">' + crono.map(c => `<li>${esc(c.t)}</li>`).join('') + '</ul>' : '<p style="opacity:.7">Todavía no tomaste decisiones que cambien el mundo.</p>';
    document.getElementById('cronicaCuerpo').innerHTML = html;
    show('cronica'); document.getElementById('btnCronicaVolver').focus();
  };
  document.getElementById('btnCronicaVolver').onclick = () => show('pause');
})();

/* =====================================================================================================
   EL POZO: tres finales. Se llega desde la victoria sobre el maestro (49-jefes-zonas.js).
   ===================================================================================================== */
function puedeNombres() { return nombresGanados() >= nombresNecesarios() || !!mundo('dev:nombres'); }

function* finalDelPozo(E) {
  const tetsu = decidido('tetsu:3') || 'sin-resolver', kuroda = decidido('kuroda');
  yield E.franjas(true); yield E.camara(null, 1);
  yield E.decir('maestro', [
    'No sé tu nombre. Ya no lo sé. Eso es lo que hace… lo de abajo.',
    'Pero sé quién sos. Eras el chico que bajó al pozo por su hermana.',
    'Te eché para que no volvieras. Y volviste. Hiciste bien: ya casi no quedo yo para sostenerlo.',
    'La espada es tu nombre, hijo. La forjé con Kanemori esa noche. Mientras esté clavada, lo de abajo no sale.',
    'Podés sacarla. Entonces sos vos otra vez… y sale. Podés dejarla y seguir caminando sin nombre.',
  ]);
  if (huella() >= 4) yield E.decir('maestro', 'Mucha gente habla bien de vos por el camino. Eso es raro en un rōnin. Algo de eso pesa.');
  else if (huella() <= -4) yield E.decir('maestro', 'Dejaste un rastro duro por el camino. Lo que se hace con rabia, la Nada lo recuerda.');
  if (tetsu === 'perdonado') yield E.decir('maestro', 'Tetsu te espera afuera. No vino a pelear: vino a quedarse de guardia. Eso también lo hiciste vos.');
  const opciones = ['Sacar la espada', 'Dejar la espada'];
  const nombresOk = puedeNombres();
  if (nombresOk) opciones.push('Devolver los nombres');
  else if (nombresGanados() > 0) yield E.decir(null, `Sentís ${nombresGanados()} nombres recordados. Faltan ${nombresNecesarios() - nombresGanados()} para que alcance.`);
  const i = yield E.elegir(opciones, 'El pozo espera.');
  if (i === 0) yield* finalDesenvainar(E);
  else if (i === 1) yield* finalDejarla(E);
  else yield* iniciarFinalNombres(E);
}

function* finalDesenvainar(E) {
  yield E.velo(1, 1.2);
  yield E.decir(null, ['Tu mano cierra sobre la empuñadura. Está tibia, como una mano.', 'La espada sale del pozo y con ella vuelve todo: tu nombre, tu voz, la noche entera.']);
  yield E.decir('pj', 'Hana…');
  yield E.decir(null, ['Y lo de abajo sube.', 'Sos el único que puede cerrar la puerta ahora. Bajás con la espada en la mano, y esta vez no la soltás.']);
  yield E.velo(1, .5);
  fin('desenvainar');
}
function* finalDejarla(E) {
  yield E.velo(1, 1.2);
  yield E.decir(null, ['Soltás la empuñadura. La espada sigue clavada, fría.', 'Te das vuelta. Atrás queda el santuario, el fuego, un nombre que no recordás.', 'Afuera nieva, o llueve, o las dos cosas. Caminás.']);
  yield E.velo(1, .5);
  fin('dejarla');
}
function* iniciarFinalNombres(E) {
  yield E.decir(null, ['No sacás la espada. Ponés la mano sobre ella y la dejás sentir lo que traés: lápidas leídas, páginas de Mame, torii de la zorra, linternas encendidas.', 'Cada nombre es una luz. El pozo, abajo, se queda inquieto.']);
  yield E.decir('maestro', ['…Así que era posible.', 'Andá. Del otro lado está lo que se come los nombres. Si le quitás el hambre, no hace falta que nadie quede de sello.']);
  yield E.marca('final:nombres');
  yield E.velo(1, 1);
  mundoSet('final:nombres', true);
  enterRoom('abismo-04'); p.x = 40; p.y = 140; p.vx = p.vy = 0; p.lastSafe = { x: p.x, y: p.y };
  yield E.velo(0, 1);
}
// la Nada cae: sólo cuenta como final si se llegó por el camino de los nombres
function* finalNombres(E) {
  yield E.decir(null, ['La Nada se encoge. No grita: se queda sin hambre.', 'Uno por uno, los nombres vuelven a sus dueños: Hana, tu madre, los aldeanos, Tetsu, el hijo de Kuroda, la mujer de la nieve.']);
  yield E.decir('pj', 'Hana.');
  yield E.decir(null, ['Es la primera palabra que decís en doce años. Alcanza.', 'El fuego de la aldea se apaga. Las linternas quedan encendidas, solas, a la luz del día.']);
  yield E.velo(1, 1.2);
  fin('nombres');
}

const FINALES = {
  desenvainar: { kicker: '刀 抜', titulo: 'Desenvainar', texto: 'Recuperaste tu nombre y lo diste a cambio de cerrar la puerta. El pozo guarda a un nuevo centinela. En la aldea quemada, nadie recuerda cómo se llamaba.' },
  dejarla: { kicker: '去', titulo: 'Dejarla', texto: 'La espada sigue clavada y el sello aguanta, por ahora. El rōnin sigue vagando sin nombre. Esa es otra historia.' },
  nombres: { kicker: '名', titulo: 'Los nombres', texto: 'Cada alma recuperó su nombre y la Nada se quedó sin hambre. No hizo falta un sello. El maestro descansa, la aldea deja de arder y vos, por fin, volvés a tener voz.' },
};
function fin(id) {
  (save.finales ||= {})[id] = true; save.finalElegido = id; save.done = true; writeSave();
  const F = FINALES[id] || FINALES.desenvainar;
  state = 'win';
  document.getElementById('winKicker').textContent = F.kicker;
  document.getElementById('winTitulo').textContent = F.titulo;
  document.getElementById('winTexto').textContent = F.texto;
  const extra = [];
  extra.push(`Tiempo: ${fmtTime(save.time)}`, `Caídas: ${save.deaths}`, `Nombres: ${nombresGanados()}/${Math.max(nombresTotal(), nombresNecesarios())}`);
  const h = huella(); extra.push(`Huella: ${h > 0 ? '+' : ''}${h}`);
  extra.push(`Finales vistos: ${Object.keys(save.finales).length}/3`);
  document.getElementById('winStats').innerHTML = extra.join('<br>');
  show('win'); document.getElementById('btnAgain').focus();
}

if (/[?&]dev\b/.test(location.search)) window.devMundo = { PERDONES, TEXTOS_JEFE, ENTRADAS, NPCS, LECTURAS, correr: f => correrEscena(f), finalDelPozo, finalNombres, finalDesenvainar, finalDejarla, iniciarFinalNombres, fin, ganarNombre, decidir, mundo, mundoSet, NOMBRES, ajustarZona, huella, nombresNecesarios, get cronica() { return save.cronica; }, get estado() { return state; } };

/* Prueba de escenas (sólo ?dev): corre una escena con TODAS las ramas de sus elecciones y devuelve los errores.
   devMundo.probar(fn)  → { corridas, errores: [...], elecciones } (restaura el guardado entre corridas). */
if (/[?&]dev\b/.test(location.search)) devMundo.probar = function (fn, maxCorridas = 40) {
  const errores = [], vistas = new Set(), cola = [[]]; let corridas = 0, eleccionesMax = 0;
  const err0 = console.error; console.error = (...a) => { errores.push(a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 400)); };
  try {
    while (cola.length && corridas < maxCorridas) {
      const ruta = cola.shift(), clave = ruta.join(','); if (vistas.has(clave)) continue; vistas.add(clave);
      const snap = JSON.stringify(save); corridas++;
      let k = 0, manejada = null; ESC.salta = false; escena = null; correrEscena(fn);
      for (let paso = 0; paso < 6000 && escena; paso++) {
        const c = ESC.caja;
        if (c && c.opciones && c !== manejada && c.chars >= c.lista[c.i || 0].length) {
          manejada = c;
          const n = c.opciones.length; eleccionesMax = Math.max(eleccionesMax, k + 1);
          if (k >= ruta.length) for (let o = 1; o < n; o++) cola.push([...ruta, ...new Array(k - ruta.length).fill(0), o]);
          c.sel = ruta[k] ?? 0; k++; pressed.jump = true;
        } else { pressed.attack = true; pressed.jump = true; }
        updateEscena(1 / 60); clearPressed && clearPressed();
        if (escena === null) break;
      }
      if (escena) { errores.push('la escena no terminó en 6000 pasos'); terminarEscena(); }
      const antes = JSON.parse(snap); for (const q in save) delete save[q]; Object.assign(save, antes); if (state === 'win') { state = 'play'; show(null); }
    }
  } finally { console.error = err0; }
  return { corridas, errores, elecciones: eleccionesMax };
};
