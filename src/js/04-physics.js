/* ---------- Física ---------- */
function moveX(o, dx, canBreak) {
  if (!dx) return false;
  o.x += dx;
  const y0 = Math.floor(o.y / TILE), y1 = Math.floor((o.y + o.h - 0.01) / TILE);
  const tx = dx > 0 ? Math.floor((o.x + o.w - 0.01) / TILE) : Math.floor(o.x / TILE);
  let hit = false;
  for (let ty = y0; ty <= y1; ty++) {
    if (isSolid(tx, ty)) {
      if (canBreak && 'BJ'.includes(tileAt(tx, ty))) { breakWall(tx, ty); continue; }   // J: espinas de bambú (se cortan con iai como las barricadas)
      hit = true;
    }
  }
  if (hit) o.x = dx > 0 ? tx * TILE - o.w : (tx + 1) * TILE;
  return hit;
}
// persiguiendo, un escalón de un tile se sube de un brinco (antes se trababan contra él: la emboscada del mercado)
function saltaEscalon(e, dir) {
  if (!e.onGround || !dir) return false;
  const tx = Math.floor((dir > 0 ? e.x + e.w + 1 : e.x - 1) / TILE), pie = Math.floor((e.y + e.h - 1) / TILE);
  if (!isSolid(tx, pie)) return false;
  for (let y = e.y - TILE; y < e.y + e.h - TILE; y += 4) if (isSolid(tx, Math.floor(y / TILE))) return false;
  if (isSolid(tx, pie - 1) || isSolid(Math.floor((e.x + e.w / 2) / TILE), Math.floor((e.y - TILE + 2) / TILE))) return false;
  e.vy = -235; e.onGround = false; return true;
}
function moveY(o, dy) {
  o.onGround = false;
  if (!dy) return false;
  o.y += dy;
  const x0 = Math.floor(o.x / TILE), x1 = Math.floor((o.x + o.w - 0.01) / TILE);
  const ty = dy > 0 ? Math.floor((o.y + o.h - 0.01) / TILE) : Math.floor(o.y / TILE);
  let hit = false;
  for (let tx = x0; tx <= x1; tx++) if (isSolid(tx, ty)) hit = true;
  // reja ('T'): se pisa sólo desde arriba; se atraviesa subiendo, y el ronin la cruza hacia abajo apretando abajo
  if (!hit && dy > 0 && o.y + o.h - dy <= ty * TILE + .01 && !(o === p && keys.down))
    for (let tx = x0; tx <= x1; tx++) if (tileAt(tx, ty) === 'T') hit = true;
  if (hit && dy < 0 && o === p && x0 !== x1) {
    const hitL = isSolid(x0, ty), hitR = isSolid(x1, ty);
    if (hitL && !hitR && (x0 + 1) * TILE - o.x <= 6) { o.x = (x0 + 1) * TILE; hit = false; }
    else if (hitR && !hitL && o.x + o.w - x1 * TILE <= 6) { o.x = x1 * TILE - o.w; hit = false; }
  }
  if (hit) { if (dy > 0) { o.y = ty * TILE - o.h; o.onGround = true; } else o.y = (ty + 1) * TILE; o.vy = 0; }
  return hit;
}

function breakWall(tx, ty) {
  const kind = tileAt(tx, ty); if (!'BJ'.includes(kind)) return;
  const stack = [[tx, ty]];
  while (stack.length) {
    const [x, y] = stack.pop();
    if (tileAt(x, y) !== kind) continue;
    cur.grid[y][x] = '.';
    save.broken.push(cur.key + ':' + x + ',' + y);
    burst(x * TILE + 8, y * TILE + 8, 10, kind === 'J' ? ['#8fb04a', '#c8d87a', '#5a6a30'] : [C.take, C.takeHi, '#b89a62'], 170);
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  if (cur.art) cur.art.terrain = null;
  shake = 0.25; hitstop = 0.06; sfx(kind === 'J' ? 'break:bambu' : 'break'); writeSave();
}
