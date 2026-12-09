/* ---------- Utilidades ---------- */
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const approach = (v, t, d) => v < t ? Math.min(v + d, t) : Math.max(v - d, t);
function seeded(s) { s = Math.abs(s) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const hash = (x, y) => { let h = x * 374761393 + y * 668265263; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967295; };

/* ---------- Preferencias y guardado ---------- */
let prefs = { sound: true };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) {}
const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} };
const defaultSave = () => ({ abilities: { double: false, dash: false }, got: [], broken: [], visited: [], levers: [], frags: 0, shrine: null, time: 0, deaths: 0, done: false, flags: {}, charlas: {}, mon: 0, bolsa: null, mapas: {}, omamori: [], equipados: [], ranuras: 3, kagos: [], modo: 'normal' });
const maxHpFor = s => 5 + Math.floor((s.frags || 0) / 4);
let slot = 1;
const slotKey = n => SAVE_KEY + '-' + n;
function readSave(n = slot) { try { const s = localStorage.getItem(slotKey(n)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function writeSave() { try { localStorage.setItem(slotKey(slot), JSON.stringify(save)); } catch (e) {} }
function deleteSave(n) { try { localStorage.removeItem(slotKey(n)); } catch (e) {} }
// La partida de la versión anterior pasa a la ranura 1
function migrateOldSave() {
  try {
    const raw = localStorage.getItem(OLD_SAVE_KEY);
    if (!raw || localStorage.getItem(slotKey(1))) return;
    const s = JSON.parse(raw), mk = k => OLD_KEYS[k] || k, mid = id => { const [r, pos] = id.split(':'); return mk(r) + ':' + pos; };
    s.visited = (s.visited || []).map(mk); s.got = (s.got || []).map(mid); s.broken = (s.broken || []).map(mid);
    if (s.shrine) s.shrine.room = mk(s.shrine.room);
    localStorage.setItem(slotKey(1), JSON.stringify(s)); localStorage.removeItem(OLD_SAVE_KEY);
  } catch (e) {}
}

/* ---------- Estado ---------- */
let save = defaultSave();
let rooms = {}, cur = null;
let state = 'title';
let enemies = [], pickups = [], shrines = [], levers = [], particles = [], amb = [], lastZone = null;
let banner = null, roomLabel = null, fade = 0, shake = 0, respawnT = 0, respawnKind = null, hitstop = 0, clock = 0;
const p = { x: 0, y: 0, w: 10, h: 14, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jumpBuf: 0, jumpHeld: false,
  airJumps: 1, canDash: true, dashT: 0, dashCD: 0, dashHit: new Set(), atkT: 0, atkCD: 0, hitSet: new Set(), inv: 0, knockT: 0,
  hp: 5, maxHp: 5, anim: 0, atShrine: false, lastSafe: { x: 0, y: 0 }, squash: 0, flip: 0, wasGround: false, dustT: 0, ghostT: 0,
  turnT: 0, atkDir: 'side', pogoDone: false, atkLight: 0 };
let ghosts = [], splats = [], corpses = [], strokes = [], rain = [], flashT = 0;
const scarf = Array.from({ length: 6 }, () => ({ x: 0, y: 0 }));
const cloth = Array.from({ length: 3 }, () => ({ x: 0, y: 0 }));
function snapScarf() { for (const s of scarf) { s.x = p.x + 5; s.y = p.y + 5; } for (const c of cloth) { c.x = p.x + 5; c.y = p.y + 9; } }

function buildRooms() {
  rooms = {};
  for (const d of WORLD_DATA) {
    const grid = d.rows.map(r => r.split(''));
    const nr = grid.length, nc = grid[0].length, ents = [];
    for (let y = 0; y < nr; y++) for (let x = 0; x < nc; x++) {
      const ch = grid[y][x];
      if ('pSDHRefLM'.includes(ch)) { ents.push({ t: ch, x, y }); grid[y][x] = '.'; }
    }
    rooms[d.key] = { key: d.key, name: d.name, zone: d.zone || d.name, theme: d.theme === 'casa' && TH['casa-' + d.estilo] ? 'casa-' + d.estilo : d.theme,   // cada interior con su paleta (21c-casa.js)
      x: d.x, y: d.y, nc, nr, w: nc * TILE, h: nr * TILE, grid, ents, objs: d.objs || [], secreta: !!d.secreta, oscuro: !!d.oscuro, ficha: { jefe: d.jefe, minijefe: d.minijefe, habilidad: d.habilidad }, viento: d.viento || 0, ventisca: d.ventisca || 0, avalancha: d.avalancha || 0, ofuda: d.ofuda || '', calor: d.calor || 0, sierras: d.sierras || '', alarmaRefuerzos: d.alarmaRefuerzos || '', compuertas: d.compuertas || '', kagoNombre: d.kagoNombre || '', interior: !!d.interior, estilo: d.estilo || '', fondo: d.fondo || '', tinte: d.tinte || '', art: null,
      seed: Math.round(d.x / 480 * 7919 + d.y / 272 * 104729) + 13 };
  }
  for (const b of save.broken) {
    const [rk, pos] = b.split(':'); const [x, y] = pos.split(',').map(Number);
    if (rooms[rk]) rooms[rk].grid[y][x] = '.';
  }
  for (const k in rooms) computePocket(rooms[k]);
}
function invalidateArt() { for (const k in rooms) rooms[k].art = null; }
// Recovecos secretos: celdas libres a las que solo se llega rompiendo una pared agrietada.
// Se dibujan tapadas con roca hasta que se descubren (como en Hollow Knight).
function computePocket(r) {
  r.pocket = null;
  if (!r.grid.some(row => row.includes('X'))) return;
  const free = (x, y) => x >= 0 && y >= 0 && x < r.nc && y < r.nr && !'#BXG'.includes(r.grid[y][x]);
  const seen = new Set(), todo = [];
  const seed = (x, y) => { if (free(x, y) && !seen.has(x + ',' + y)) { seen.add(x + ',' + y); todo.push([x, y]); } };
  for (let x = 0; x < r.nc; x++) { seed(x, 0); seed(x, r.nr - 1); }
  for (let y = 0; y < r.nr; y++) { seed(0, y); seed(r.nc - 1, y); }
  for (const e of r.ents) if (e.t !== 'M') seed(e.x, e.y);
  while (todo.length) { const [x, y] = todo.pop(); seed(x + 1, y); seed(x - 1, y); seed(x, y + 1); seed(x, y - 1); }
  const pocket = new Set();
  for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) if (free(x, y) && !seen.has(x + ',' + y)) pocket.add(x + ',' + y);
  if (pocket.size) r.pocket = pocket;
}
const inPocket = (r, x, y) => r.pocket && r.pocket.has(Math.floor(x / TILE) + ',' + Math.floor(y / TILE));
function setRoomDims(r) { COLS = r.nc; ROWS = r.nr; W = r.w; H = r.h; }
function roomAt(wx, wy) {
  for (const k in rooms) { const r = rooms[k]; if (wx >= r.x && wx < r.x + r.w && wy >= r.y && wy < r.y + r.h) return r; }
  return null;
}

// Fuera de la sala se consulta la sala vecina: las colisiones son continuas entre salas
function tileAt(tx, ty) {
  if (tx >= 0 && tx < COLS && ty >= 0 && ty < ROWS) return cur.grid[ty][tx];
  const wx = cur.x + tx * TILE + 8, wy = cur.y + ty * TILE + 8, r = roomAt(wx, wy);
  return r ? r.grid[Math.floor((wy - r.y) / TILE)][Math.floor((wx - r.x) / TILE)] : '.';
}
const SOLID = '#BJXGKIQOPY';   // I: hielo (resbala) · Q: cristal (sólo lo rompe la embestida) · K: tinta (la atraviesa sombra)   // O: sello de ofuda (abre con la flauta) · P: piso fantasma (sólido sólo mientras suena una nota) · J: espinas de bambú (se cortan con iai, como las barricadas B) · Y: plataforma frágil (se desarma tras ~0,4 s de pie, 68g-plataformas.js)
const _ofudaAbierto = (tx, ty) => save.ofudaOpen && (save.ofudaOpen[(cur && cur.key) + ':' + tx + ',' + ty] || save.ofudaOpen[cur.key + ':' + tx + ',' + ty]);
const isSolid = (tx, ty) => {
  const c = tileAt(tx, ty);
  if (c === 'K') return !(save.abilities.sombra && p.dashT > 0);   // tinta: la atraviesa el paso de sombra
  if (c === 'O') return !_ofudaAbierto(tx, ty);                      // sello: cede si ya fue abierto en esta partida
  if (c === 'P') return !!window.__flautaNota;                       // piso fantasma: sólido sólo mientras suena una nota
  return SOLID.includes(c);
};
