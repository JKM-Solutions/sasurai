/* ---------- Emboscadas: arenas chicas como las de Hollow Knight ----------
   Al cruzar la zona, portones (G) cierran la sala y entran oleadas cortas; al limpiar la última se abren
   y queda ganada (save.flags['embo:<sala>']). Si morís o salís, se deshace y vuelve a empezar.
   Coordenadas en tiles: zona [x0, x1] (columnas que disparan), cierre [[x, y0, y1], …] columnas que se cierran,
   oleadas: listas de { t: 'ashi' | id de BESTIAS, x, y } con y = fila del piso que pisan. */
const EMBOSCADAS = {
  // el último tramo del mercado antes del puesto del Sargento
  'aldea-mercado': {
    zona: [45, 56],
    cierre: [[38, 1, 14], [42, 0, 0], [43, 0, 0], [44, 0, 0], [59, 11, 14], [40, 15, 15], [41, 15, 15], [42, 15, 15]],   // fila 15: el hueco al molino
    oleadas: [
      [{ t: 'ashi', x: 55, y: 15 }, { t: 'perro', x: 48, y: 15 }],
      [{ t: 'aldeano', x: 50, y: 15 }, { t: 'aldeano', x: 56, y: 15 }, { t: 'cuervo', x: 52, y: 10 }, { t: 'arquero', x: 47, y: 14 }],
    ],
  },
};
let embo = null;   // { key, def, ola, vivos, celdas, espera }

function cerrarEmbo(def) {
  const celdas = [];
  for (const [cx, y0, y1] of def.cierre) for (let ty = y0; ty <= y1; ty++) {
    const c0 = cur.grid[ty] && cur.grid[ty][cx];
    if (c0 === '.' || c0 === 'W') { cur.grid[ty][cx] = 'G'; celdas.push([cx, ty, c0]); }
  }
  if (cur.art) cur.art.terrain = null;
  return celdas;
}
function abrirEmbo(e) {
  const r = rooms[e.key];
  for (const [x, y, c0] of e.celdas) if (r && r.grid[y] && r.grid[y][x] === 'G') r.grid[y][x] = c0 || '.';
  e.celdas = [];
  if (cur && cur.key === e.key && cur.art) cur.art.terrain = null;
}
// nadie aparece encima tuyo: si el lugar de la oleada te queda a menos de 4 tiles, se busca otro piso libre de la arena
function lejosDe(s, fy) {
  const pcx = (p.x + p.w / 2) / TILE, ty = s.y - 1;
  if (Math.abs(s.x + .5 - pcx) >= 4 || s.y < 12) return s.x;
  const [x0, x1] = embo ? [Math.min(...embo.def.cierre.map(c => c[0])) + 1, Math.max(...embo.def.cierre.map(c => c[0])) - 1] : [s.x, s.x];
  let mejor = s.x, md = Math.abs(s.x + .5 - pcx);
  const xs = []; for (let x = x0; x <= x1; x++) xs.push(x);
  xs.sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x));   // el más cercano al lugar original que quede lejos tuyo
  for (const x of xs) {
    if (isSolid(x, ty) || !isSolid(x, s.y)) continue;
    const d = Math.abs(x + .5 - pcx); if (d >= 4) return x; if (d > md) { md = d; mejor = x; }
  }
  return mejor;
}
function soltarOla(o) {
  const vivos = [];
  for (const s of o) {
    const fy = s.y * TILE, fx = lejosDe(s, fy) * TILE + 8;
    let e;
    if (s.t === 'ashi') {
      e = { kind: 'ashi', x: fx - 6, y: fy - 14, w: 12, h: 14, vx: 0, vy: 0, dir: fx < p.x ? 1 : -1, speed: 22, hp: 4, hurt: 0, kbT: 0, kb: 0, alive: true, onGround: false, anim: Math.random() * 3, st: 'walk', stT: 0, cd: .8 };
      enemies.push(e);
    } else if (BESTIAS[s.t]) { e = crearBestia(s.t, fx, fy, true); e.invocado = false; e.dir = fx < p.x ? 1 : -1; e.cd = Math.max(e.cd || 0, .8); }
    if (!e) continue;
    vivos.push(e);
    inkSpray(e.x + e.w / 2, e.y + e.h / 2, 14, 0, 140, true); burst(e.x + e.w / 2, e.y + e.h, 8, [C.washi, C.shu], 90, -40);
  }
  sfx('taiko'); shake = Math.max(shake, .18);
  return vivos;
}
function reiniciarEmboscada() {
  if (embo) { abrirEmbo(embo); embo = null; }
}
function pasoEmboscada(dt) {
  if (escena || respawnT > 0) return;
  if (!embo) {
    const def = EMBOSCADAS[cur.key];
    if (!def || save.flags['embo:' + cur.key]) return;
    const tx = Math.floor((p.x + p.w / 2) / TILE);
    if (tx < def.zona[0] || tx > def.zona[1]) return;
    embo = { key: cur.key, def, ola: 0, vivos: [], celdas: cerrarEmbo(def), espera: .5 };
    sfx('lever'); sfx('aviso:ashi'); shake = Math.max(shake, .3);
    return;
  }
  if (embo.key !== cur.key) { reiniciarEmboscada(); return; }
  if (embo.espera > 0) {
    if ((embo.espera -= dt) <= 0) embo.vivos = soltarOla(embo.def.oleadas[embo.ola]);
    return;
  }
  if (embo.vivos.some(e => e.alive)) return;
  embo.ola++;
  if (embo.ola < embo.def.oleadas.length) { embo.espera = .9; return; }
  save.flags['embo:' + embo.key] = true; writeSave();
  abrirEmbo(embo); embo = null;
  sfx('campana'); shake = Math.max(shake, .2);
}
{
  const prepOriginal = prepararObjetos;
  prepararObjetos = function (room) { reiniciarEmboscada(); return prepOriginal(room); };
  const jefeOriginal = updateJefe;
  updateJefe = function (dt) { jefeOriginal(dt); pasoEmboscada(dt); };
}
