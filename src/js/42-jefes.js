/* ---------- Jefes y minijefes ----------
   Marco común para todos los jefes (decenas, a la escala de Hollow Knight):
     JEFES[id] = {
       nombre, kanji, sub, color,         // cartel de presentación y barra de vida
       disparador,                         // id de la escena (objeto «escena» de Tiled) que lo despierta
       arena: [[x, y0, y1], …],            // columnas de tiles que se cierran con portón durante la pelea
       crear(x, y) → enemigo { kind: 'jefe', id, x, y, w, h, hp, max, … },
       update(e, dt, activo),              // activo=false: sólo física (p. ej. cae durante la presentación)
       draw(g, e, t, mono),
       *victoria(E, j),                    // escena al ganar (opcional)
     }
   El enemigo vive en enemies[] (así el combate de siempre le pega). Para pegarle al PJ usa e.golpe
   (caja del ataque, o null) y e.ondas (cajas que se mueven: ondas de choque, proyectiles).
   Si el PJ muere, la arena se abre y la escena del jefe vuelve a estar disponible. */
const JEFES = {};
let jefe = null;   // { id, def, e, activo, celdas, fin, ganado }

function empezarJefe(id, x, y) {
  const def = JEFES[id], e = def.crear(x, y);
  enemies.push(e);
  jefe = { id, def, e, activo: false, celdas: [], fin: false, ganado: false, rastro: e.hp, sala: cur.key };
  for (const [cx, y0, y1] of def.arena || []) for (let ty = y0; ty <= y1; ty++) {
    const c0 = cur.grid[ty] && cur.grid[ty][cx];   // también el agua del borde: si no, te ibas nadando
    if (c0 === '.' || c0 === 'W') { cur.grid[ty][cx] = 'G'; jefe.celdas.push([cx, ty, c0]); }
  }
  if (cur.art) cur.art.terrain = null;
  shake = Math.max(shake, .3); sfx('porton');
  return e;
}
function abrirArena() {
  if (!jefe) return;
  for (const [x, y, c0] of jefe.celdas) if (cur.grid[y][x] === 'G') cur.grid[y][x] = c0 || '.';
  jefe.celdas = [];
  if (cur.art) cur.art.terrain = null;
}
// al entrar a una sala (también al reaparecer tras morir): una pelea sin terminar se deshace
function jefeReset() {
  if (!jefe) return;
  const j = jefe;
  for (const [x, y, c0] of j.celdas) { const r = rooms[j.sala || cur.key]; if (r && r.grid[y] && r.grid[y][x] === 'G') r.grid[y][x] = c0 || '.'; }   // la sala del jefe, no a la que entrás
  if (!j.ganado && j.def.disparador) delete save.flags['vista:' + j.def.disparador];
  jefe = null;
}
function updateJefe(dt) {
  if (!jefe) return;
  const e = jefe.e;
  jefe.rastro = Math.max(e.hp, jefe.rastro - dt * 3);
  if (e.alive) jefe.def.update(e, dt * RITMO.jefe, jefe.activo && !escena);   // 66-ritmo.js
  else if (!jefe.fin) { jefe.fin = true; e.golpe = null; e.ondas = []; correrEscena(victoriaJefe); }
}
function* victoriaJefe(E) {
  const j = jefe;
  hitstop = .35; flashT = .2;
  yield E.esperar(.9);
  yield E.franjas(true);
  if (j.def.victoria) yield* j.def.victoria(E, j);
  j.ganado = true; save.flags['jefe:' + j.id] = true;
  abrirArena(); writeSave();
  yield E.franjas(false);
  jefe = null;
}
// barra de vida abajo, con el nombre (sólo en la pelea)
function drawBarraJefe(g, sw, sh) {
  if (!jefe || !jefe.activo || !jefe.e.alive || escena) return;
  const e = jefe.e, d = jefe.def, bw = Math.min(sw - 60, 420), x0 = (sw - bw) / 2, y = sh - 26;
  // si el jefe o vos quedan detrás de la barra (sus pies, el barrido), la barra se vuelve casi transparente
  const tapa = o => { const sx = (o.x + o.w / 2 - cam.x) * S / ui, sy = (o.y + o.h - cam.y) * S / ui;
    return sx > x0 - 20 && sx < x0 + bw + 20 && sy > y - 24 && sy < y + 14; };
  const a = jefe.alfa = approach(jefe.alfa ?? 1, tapa(e) || tapa(p) ? .35 : 1, .08);
  g.save(); g.globalAlpha = a;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(239,230,210,.9)'; g.font = `700 12px ${SERIF}`; g.fillText(d.nombre, sw / 2, y - 7);
  g.fillStyle = 'rgba(4,4,10,.7)'; g.fillRect(x0 - 2, y - 2, bw + 4, 8);
  g.fillStyle = 'rgba(239,230,210,.55)'; g.fillRect(x0, y, bw * jefe.rastro / e.max, 4);
  g.fillStyle = C.shu; g.fillRect(x0, y, bw * Math.max(0, e.hp) / e.max, 4);
  g.restore();
}
