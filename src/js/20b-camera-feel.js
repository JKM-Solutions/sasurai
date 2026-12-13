/* ---------- Cámara con peso (game feel) ----------
   kick direccional: 2-4 px en la dirección del golpe que decae en ~100 ms. El motor del kick vive en 23e-hitfeel.js
   (window._camKick, aplicado después de updateCam); acá se calibra y se agregan kicks por evento: aterrizajes fuertes
   y golpes recibidos. Shake calibrado por tipo de evento (el valor de shake es segundos: 1 = 250 ms de temblor). */
window.__feel = window.__feel || {};
const FEEL_SHAKE = { golpe: .09, golpeFuerte: .16, remate: .22, jefeMuerte: .34, aterrizaje: .07, dano: .26 };   // tipo de evento → shake
function camKick(kx, ky, dur = .1) {
  const k = window._camKick || (window._camKick = { x: 0, y: 0, t: 0 });
  k.x = kx; k.y = ky; k.t = dur; k.dur = dur;
  window.__feel.kick = { kx, ky, dur, en: clock };
}
function feelShake(tipo) { shake = Math.max(shake, FEEL_SHAKE[tipo] || 0); }
{
  // aterrizaje fuerte y golpe recibido: kick vertical corto (el golpe a un enemigo lo calibra 10b-game-feel.js)
  const _updCam = updateCam; let vyAntes = 0, groundAntes = true, danoAntes = 0;
  updateCam = function (dt) {
    if (!groundAntes && p.onGround && vyAntes > 380) { camKick(0, Math.min(3, vyAntes / 220), .1); feelShake('aterrizaje'); }
    if ((p.danoT || 0) > danoAntes + .2) camKick(-p.face * 3, -1, .12);
    vyAntes = p.vy; groundAntes = p.onGround; danoAntes = p.danoT || 0;
    return _updCam.apply(this, arguments);
  };
}
