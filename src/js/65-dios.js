/* ---------- Modo dios (para probar el juego sin trabarse) ----------
   En la pausa → «Modo dios». Interruptores que quedan guardados (prefs.dios):
     inv    invencible: ni golpes ni pinchos ni agua honda
     vuelo  saltos infinitos en el aire
     mapa   el mapa muestra todas las salas
     tp     en el mapa, tocar una sala te lleva ahí
   Y acciones de una vez: todas las habilidades, vida llena, una máscara más, monedas, ganar la pelea
   del jefe, volver a la linterna e ir a cualquier sala de la lista. */
const dios = Object.assign({ inv: false, vuelo: false, mapa: false, tp: false }, prefs.dios || {});
const HABILIDADES = ['double', 'dash', 'kaginawa', 'yamori', 'tengu', 'kappa', 'sombra', 'farol', 'embestida'];

// el daño pasa por hurtPlayer (08-player.js): con invencible no hace nada
{
  const hurtOriginal = hurtPlayer;
  hurtPlayer = function (fromX) { if (dios.inv) return; return hurtOriginal(fromX); };
}
// en cada paso (10-loop.js): saltos infinitos = en el aire, saltar vale como si estuvieras en el piso
function pasoDios() {
  if (dios.vuelo && pressed.jump && !p.onGround) p.coyote = .05;
  if (dios.inv && p.hp < 1) p.hp = 1;
}

// un lugar donde pararse en la sala: la linterna, el inicio o el piso libre más cercano al centro
function lugarEnSala(r, cerca) {
  const s = r.ents.find(e => e.t === 'S') || r.ents.find(e => e.t === 'p');
  if (s && !cerca) return { x: s.x * TILE + 3, y: (s.y + 1) * TILE - p.h };
  const libre = (x, y) => r.grid[y] && r.grid[y][x] === '.';
  const piso = (x, y) => r.grid[y + 1] && '#BXG'.includes(r.grid[y + 1][x]);
  const cx = cerca ? cerca.tx : r.nc / 2, cy = cerca ? cerca.ty : r.nr / 2;
  let mejor = null, md = Infinity;
  for (let y = 1; y < r.nr - 1; y++) for (let x = 1; x < r.nc - 1; x++) {
    if (!libre(x, y) || !libre(x, y - 1) || !piso(x, y)) continue;
    const d = (x - cx) ** 2 + (y - cy) ** 2;
    if (d < md) { md = d; mejor = { x: x * TILE + 3, y: (y + 1) * TILE - p.h }; }
  }
  return mejor;
}
function irASala(key, cerca) {
  const r = rooms[key]; if (!r) return false;
  const l = lugarEnSala(r, cerca); if (!l) return false;
  if (escena) terminarEscena();
  enterRoom(key); p.x = l.x; p.y = l.y; p.vx = p.vy = 0; p.dashT = 0; p.knockT = 0;
  p.lastSafe = { x: p.x, y: p.y }; snapScarf(); snapCam(); fade = 1;
  return true;
}

/* ----- panel en la pausa ----- */
const panelDios = document.getElementById('dios');
const diosAbierto = () => panelDios && !panelDios.hidden;
function avisoDios(t) { const e = document.getElementById('diosEstado'); if (e) e.textContent = t; }
function abrirDios() {
  panelDios.hidden = false; document.getElementById('pausaMenu').hidden = true;
  llenarSalas(); refrescarDios(); avisoDios('');
  panelDios.querySelector('button').focus();
}
function cerrarDios() {
  panelDios.hidden = true; document.getElementById('pausaMenu').hidden = false;
  document.getElementById('btnDios').focus();
}
function refrescarDios() {
  for (const b of panelDios.querySelectorAll('[data-dios]')) {
    const on = !!dios[b.dataset.dios]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
  }
}
function llenarSalas() {
  const sel = document.getElementById('diosSala'); if (sel.options.length) { sel.value = cur ? cur.key : sel.value; return; }
  const zonas = {};
  for (const r of Object.values(rooms)) (zonas[r.zone] = zonas[r.zone] || []).push(r);
  for (const [z, lista] of Object.entries(zonas)) {
    const og = document.createElement('optgroup'); og.label = z;
    for (const r of lista) { const o = document.createElement('option'); o.value = r.key; o.textContent = r.name + (r.interior ? ' (interior)' : '') + (r.ents.some(e => e.t === 'S') ? ' · linterna' : ''); og.append(o); }
    sel.append(og);
  }
  if (cur) sel.value = cur.key;
}
const ACCIONES_DIOS = {
  habilidades() { for (const h of HABILIDADES) save.abilities[h] = true; updatePadLocks(); writeSave(); return 'Tenés todas las habilidades.'; },
  vida() { p.hp = p.maxHp; return 'Vida llena.'; },
  mascara() { save.frags = (save.frags || 0) + 4; p.maxHp = maxHpFor(save); p.hp = p.maxHp; writeSave(); return 'Una máscara más (' + p.maxHp + ').'; },
  mon() { save.mon = (save.mon || 0) + 500; writeSave(); return '+500 monedas (' + save.mon + ').'; },
  jefe() {
    if (!jefe || !jefe.e.alive) return 'No hay pelea de jefe en curso.';
    jefe.e.hp = 0; jefe.e.alive = false; togglePause(); return '';
  },
  linterna() { if (!save.shrine) return 'Todavía no hay linterna.'; spawnAtShrine(); fade = 1; togglePause(); return ''; },
};
if (panelDios) {
  document.getElementById('btnDios').onclick = abrirDios;
  document.getElementById('btnDiosVolver').onclick = cerrarDios;
  for (const b of panelDios.querySelectorAll('[data-dios]')) b.onclick = () => {
    const k = b.dataset.dios; dios[k] = !dios[k]; prefs.dios = { ...dios }; savePrefs(); refrescarDios(); sfx('ui');
    avisoDios(k === 'tp' && dios.tp ? 'Abrí el mapa y tocá una sala para ir.' : '');
  };
  for (const b of panelDios.querySelectorAll('[data-accion]')) b.onclick = () => { const t = ACCIONES_DIOS[b.dataset.accion](); sfx('ui'); if (t) avisoDios(t); };
  document.getElementById('btnDiosIr').onclick = () => {
    const k = document.getElementById('diosSala').value;
    if (irASala(k)) { cerrarDios(); togglePause(); } else avisoDios('No encontré dónde pararse en esa sala.');
  };
}

// mapa: con «ir tocando el mapa», un clic (o toque) sobre una sala te lleva ahí, cerca del punto tocado
cv.addEventListener('pointerdown', e => {
  if (state !== 'map' || !dios.tp || !mapaGeo) return;
  const rc = cv.getBoundingClientRect();
  const X = (e.clientX - rc.left) * cv.width / rc.width / mapaGeo.u, Y = (e.clientY - rc.top) * cv.height / rc.height / mapaGeo.u;
  const wx = (X - mapaGeo.ox) / mapaGeo.k, wy = (Y - mapaGeo.oy) / mapaGeo.k;
  const r = mapaGeo.vis.find(r => wx >= r.x && wx < r.x + r.w && wy >= r.y && wy < r.y + r.h);
  if (!r) return;
  e.preventDefault();
  if (irASala(r.key, { tx: (wx - r.x) / TILE, ty: (wy - r.y) / TILE })) { toggleMap(); sfx('save'); }
});
