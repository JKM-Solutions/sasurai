/* ---------- Transiciones entre salas (game feel) ----------
   Entrar en una salida: se oscurece en ~150 ms antes de cruzar (la sala no cambia hasta que el ronin pasa el borde,
   como en Hollow Knight: no hay corte), y al llegar la sala nueva se revela en ~200 ms (fade 0,6 → 0 a 3/s).
   La música ya cruza con solape: 07b-ambiente-musica.js entra la pista nueva mientras la anterior sale (FUNDIDO 2,5 s,
   mucho más largo que 300 ms para que no se note el empalme; los jefes entran de golpe a 0,25 s). Envuelve checkTransition y render. */
window.__feel = window.__feel || {};
window.__feel.trans = { aprox: 0, cambios: 0, revela: 0 };
const TRANS = { zona: 22, oscuro: .72, revela: .6 };   // px antes del borde (≈150 ms corriendo) · opacidad máxima · fade inicial al llegar
let transK = 0;
function transAcercando() {   // 0..1: cuánto falta para cruzar una salida que existe, yendo hacia ella
  if (!cur || escena || respawnT > 0 || state !== 'play') return 0;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  let d = 1e9, dx = 0, dy = 0;
  if (p.vx > 20 && W - cx < d) { d = W - cx; dx = 1; }
  if (p.vx < -20 && cx < d) { d = cx; dx = -1; }
  if (p.vy < -20 && cy < d) { d = cy; dx = 0; dy = -1; }
  if (p.vy > 60 && H - cy < d) { d = H - cy; dx = 0; dy = 1; }
  if (d > TRANS.zona) return 0;
  const n = roomAt(cur.x + cx + dx * (d + 6), cur.y + cy + dy * (d + 6));
  return n && n !== cur ? 1 - Math.max(0, d) / TRANS.zona : 0;
}
{
  const _ct = checkTransition;
  checkTransition = function () {
    const antes = cur;
    transK = transAcercando();
    const r = _ct.apply(this, arguments);
    if (cur !== antes) { fade = Math.max(fade, TRANS.revela); transK = 0; window.__feel.trans.cambios++; window.__feel.trans.revela = fade; }
    window.__feel.trans.aprox = transK;
    return r;
  };
  const _render = render;
  render = function (t) {
    _render.apply(this, arguments);
    if (transK > .01 && state === 'play') {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(2,2,8,${(transK * transK * TRANS.oscuro).toFixed(3)})`; ctx.fillRect(0, 0, cv.width, cv.height);
    }
  };
}
