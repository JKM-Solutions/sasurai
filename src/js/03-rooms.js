/* ---------- Sala y entidades ---------- */
// salas con linterna: sin enemigos comunes (como los bancos de Hollow Knight), así no se farmea curándose al lado
const salaSegura = r => r.segura !== undefined ? r.segura : (r.segura = r.ents.some(e => e.t === 'S'));
// ¿(px, py) cae a menos de 8 tiles de una linterna (S)? Sólo ahí la sala es segura: más lejos puede haber enemigos (r6, ítem 2).
const cercaDeLinterna = (r, px, py) => r.ents.some(e => e.t === 'S' && Math.hypot(e.x * TILE + TILE / 2 - px, e.y * TILE + TILE / 2 - py) <= 8 * TILE);
// Enemigos que mataste: no reaparecen al salir y volver a la sala (como en Hollow Knight). Vuelven todos al descansar en una linterna o al morir.
const yaMurio = (key, sid) => !!(save.muertos && save.muertos[key] && save.muertos[key].includes(sid));
function enemigosVuelven() {
  const hubo = save.muertos && Object.keys(save.muertos).length > 0; save.muertos = {};
  return hubo;
}
function enterRoom(key) {
  if (cur && cur.key !== key) cur.art = null;   // liberar memoria del arte de la sala anterior
  cur = rooms[key];
  setRoomDims(cur); computeScale();
  enemies = []; pickups = []; shrines = []; levers = []; amb = []; splats = []; corpses = []; strokes = []; rain = [];
  if (!cur.deco) cur.deco = buildDeco(cur);
  for (const tf of cur.deco.tufts) { tf.cut = false; tf.b = 0; }
  for (const hg of cur.deco.hangs) { hg.ang = (Math.random() - .5) * .2; hg.angV = 0; }
  for (const e of cur.ents) {
    const id = key + ':' + e.x + ',' + e.y;
    const nAntes = enemies.length;
    if (e.t === 'e' && !yaMurio(key, id) && !cercaDeLinterna(cur, e.x * TILE + 8, e.y * TILE + 8)) enemies.push({ kind: 'ashi', x: e.x * TILE + 2, y: e.y * TILE + 2, w: 12, h: 14, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1, speed: 22, hp: 4, hurt: 0, kbT: 0, kb: 0, alive: true, onGround: false, anim: Math.random() * 3, st: 'walk', stT: 0, cd: 0 });
    else if (e.t === 'f' && !yaMurio(key, id) && !cercaDeLinterna(cur, e.x * TILE + 8, e.y * TILE + 8)) enemies.push({ kind: 'oni', x: e.x * TILE + 3, y: e.y * TILE + 3, baseY: e.y * TILE + 3, w: 10, h: 10, dir: Math.random() < 0.5 ? -1 : 1, speed: 34, hp: 4, hurt: 0, alive: true, anim: Math.random() * 6 });
    else if (e.t === 'S') shrines.push({ tx: e.x, ty: e.y, box: { x: e.x * TILE + 1, y: e.y * TILE - 2, w: 14, h: 18 } });
    else if (e.t === 'L') levers.push({ id, x: e.x * TILE + 3, y: e.y * TILE, w: 10, h: 16, on: save.levers.includes(id), swing: 0 });
    else if ('DHRM'.includes(e.t) && !save.got.includes(id)) pickups.push({ t: e.t, id, x: e.x * TILE + 2, y: e.y * TILE + 1, w: 12, h: 12, bob: Math.random() * 6 });
    if (enemies.length > nAntes) enemies[nAntes].sid = id;   // para que, si lo matás, no vuelva hasta que descanses en una linterna o mueras
  }
  if (!save.visited.includes(key)) save.visited.push(key);
  if (!cur.interior && cur.zone !== lastZone && !window.__sinCartel) { lastZone = cur.zone; roomLabel = { text: cur.zone, theme: cur.theme, t: 3.4, max: 3.4 }; }
  amb = []; ambSeeded = false;
  p.lastSafe = { x: p.x, y: p.y };
  prepararObjetos(cur);   // NPCs y disparadores de escena (41-personajes.js)
}

function spawnAtShrine() {
  const sh = save.shrine;
  if (!rooms[sh.room]) { save.shrine = null; return setupStart(); }
  enterRoom(sh.room);
  p.x = sh.tx * TILE + 3; p.y = (sh.ty + 1) * TILE - p.h;
  p.vx = p.vy = 0; p.hp = p.maxHp; p.inv = 0; p.dashT = 0; p.knockT = 0; p.atShrine = true;
  p.lastSafe = { x: p.x, y: p.y }; snapScarf(); snapCam();
}

function setupWorld(fresh) {
  if (escena) terminarEscena();
  save = Object.assign(defaultSave(), fresh ? {} : (readSave() || {}));
  buildRooms(); lastZone = null; p.maxHp = maxHpFor(save);
  if (!save.shrine) setupStart(); else spawnAtShrine();
  particles = []; banner = null; fade = 1;
  updatePadLocks();
}
function setupStart() {
  if (inicioPedido()) return;
  const a = Object.values(rooms).find(r => r.ents.some(e => e.t === 'p'));
  const sp = a.ents.find(e => e.t === 'p'), sh = a.ents.find(e => e.t === 'S') || sp;
  save.shrine = { room: a.key, tx: sh.x, ty: sh.y };
  enterRoom(a.key);
  p.x = sp.x * TILE + 3; p.y = (sp.y + 1) * TILE - p.h; p.face = 1;
  p.vx = p.vy = 0; p.hp = p.maxHp; p.lastSafe = { x: p.x, y: p.y }; snapScarf(); snapCam();
}

// ?sala=<id>[&tx=N&ty=N]: la partida nueva arranca en esa sala (para probar; el visor lo usa en «jugar acá»).
// Sin tx/ty, en el primer piso libre desde la izquierda.
function inicioPedido() {
  const q = new URLSearchParams(location.search), r = rooms[q.get('sala')];
  if (!r) return false;
  let tx = parseInt(q.get('tx')), ty = parseInt(q.get('ty'));
  const libre = (x, y) => r.grid[y] && r.grid[y][x] === '.', piso = (x, y) => r.grid[y + 1] && r.grid[y + 1][x] !== '.';
  if (!(libre(tx, ty))) {
    tx = ty = NaN;
    for (let x = 1; x < r.nc - 1 && isNaN(tx); x++) for (let y = r.nr - 2; y > 0; y--) if (libre(x, y) && libre(x, y - 1) && piso(x, y)) { tx = x; ty = y; break; }
    if (isNaN(tx)) return false;
  }
  save.shrine = { room: r.key, tx, ty };   // si muere, reaparece acá
  enterRoom(r.key);
  p.x = tx * TILE + 3; p.y = (ty + 1) * TILE - p.h; p.face = 1;
  p.vx = p.vy = 0; p.hp = p.maxHp; p.lastSafe = { x: p.x, y: p.y }; snapScarf(); snapCam();
  return true;
}
