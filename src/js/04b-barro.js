/* ---------- Barro (U) como «sólido blando» + columnas K/Q de 4 tiles ----------
   Sin tocar 04-physics.js: se envuelve moveX.
   · U no es sólido (se camina), pero 08-player recalcula p.vx cada cuadro, así que frenar p.vx después del
     movimiento (68f-vegetal) no hacía nada. Acá se escala el desplazamiento mismo: sobre barro el avance cuesta
     (×0,6). No frena el impulso (dashT) ni al aire.
   · K (tinta) y Q (cristal) plantados con 2-3 tiles de alto se saltan (el salto llega a ~54 px ≈ 3,4 tiles). Al
     entrar a la sala se alza cada columna hasta 4 tiles hacia arriba por celdas libres (si hay techo, se frena en él)
     y se fuerza reconstruir el arte para que se vea igual que lo que choca. Ver tools/verificar-tiles.py. */
const BARRO_K = .6;
const _moveXBarro = moveX;
moveX = function (o, dx, canBreak) {
  if (o === p && dx && o.onGround && !(p.dashT > 0) && typeof tileAt === 'function') {
    const ty = Math.floor((o.y + o.h + 1) / TILE);
    if (tileAt(Math.floor((o.x + 2) / TILE), ty) === 'U' || tileAt(Math.floor((o.x + o.w - 2) / TILE), ty) === 'U') dx *= BARRO_K;
  }
  return _moveXBarro(o, dx, canBreak);
};

const COL_ALTO_MIN = 4;
const _enterRoomKQ = enterRoom;
enterRoom = function (k) {
  _enterRoomKQ(k);
  const r = cur;
  if (!r || r._kqAlzado) return;
  r._kqAlzado = true;
  let cambio = false;
  for (let x = 0; x < r.nc; x++) for (const ch of 'KQ') {
    let y = 0;
    while (y < r.nr) {
      if (r.grid[y][x] !== ch) { y++; continue; }
      const top = y; while (y < r.nr && r.grid[y][x] === ch) y++;
      for (let h = y - top, yy = top - 1; h < COL_ALTO_MIN && yy >= 0 && r.grid[yy][x] === '.'; h++, yy--) { r.grid[yy][x] = ch; cambio = true; }
    }
  }
  if (cambio) r.art = null;
};
