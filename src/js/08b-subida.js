/* ---------- Subida entre salas (como Hollow Knight) ----------
   Al entrar a una sala por el agujero del piso, el ronin recibe un empujón que siempre alcanza para
   pararse en la orilla del agujero: hacia el lado que se aprieta (o hacia donde mira, si no se aprieta nada).
   Mientras dura el empujón, la dirección la maneja el juego. Se llama desde step() (10-loop.js) después de checkTransition(). */
let subida = null;   // { dir, t }
function orillaSubida(dir) {
  // la primera columna sólida al costado del agujero, del lado elegido: su piso más alto pegado al borde de abajo
  const c0 = Math.floor((p.x + p.w / 2) / TILE);
  for (let k = 0; k < 7; k++) {
    const cx = c0 + dir * k;
    if (cx < 0 || cx >= COLS) break;
    let y = ROWS - 1;
    if (!isSolid(cx, y)) continue;
    while (y > 0 && isSolid(cx, y - 1)) y--;
    if (ROWS - y > 6) continue;   // es pared, no la orilla del agujero
    return { cx, y };
  }
  return null;
}
function empezarSubida() {
  if (p.vy >= 0 || p.y + p.h < H - TILE * 2) return;   // sólo si se entra subiendo por el borde de abajo
  const apretado = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let dir = apretado || p.face || 1;
  let o = orillaSubida(dir);
  if (!o) { const otro = orillaSubida(-dir); if (otro) { dir = -dir; o = otro; } }   // de ese lado hay pared: a la otra orilla
  const pieDestino = o ? o.y * TILE : H - TILE * 3;
  const alto = Math.max(TILE * 2.5, p.y + p.h - pieDestino + 16);   // hasta un poco por encima de la orilla
  p.vy = Math.min(p.vy, -Math.sqrt(2 * GRAV * alto));
  p.jumpHeld = false;   // que soltar saltar no corte el empujón
  const t = -p.vy / GRAV;
  subida = { dir, t: t + .12, sin: !o };
  p.face = dir;
}
// en cada paso, antes de updatePlayer: la dirección la pone la subida. Devuelve las teclas reales para
// devolverlas después de updatePlayer (así no queda una tecla «apretada» de mentira)
function pasoSubida(dt) {
  if (!subida) return null;
  if ((subida.t -= dt) <= 0 || p.onGround || respawnT > 0 || escena) { subida = null; return null; }
  if (subida.sin) return null;
  const real = { left: keys.left, right: keys.right };
  keys.left = subida.dir < 0; keys.right = subida.dir > 0;
  return real;
}
