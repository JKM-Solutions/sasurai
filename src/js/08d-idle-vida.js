/* ---------- Idle vivo del ronin (game feel) ----------
   En reposo el ronin RESPIRA (sube 1 px y baja, período 1,4 s arriba + 1,4 s abajo, con un segundo armónico que lo
   vuelve irregular, como un perlin suave), el borde del kimono ondula 2 px con una fase que avanza y parpadea cada 3-5 s.
   Envuelve playerPose y drawPlayer (23-entities-art.js) sin tocar 08-player.js. Sólo actúa quieto, en el suelo y sin atacar. */
window.__feel = window.__feel || {};
const IDLE = { respira: 2.8, amp: 1, parpadeo: .13 };
let idleBlinkT = 3 + Math.random() * 2, idleBlinkFin = 0, idleQuietoT = 0;
function idleActivo() { return p.onGround && Math.abs(p.vx) < 15 && p.atkT <= 0 && !(p.dashT > 0) && !(p.knockT > 0) && !(p.cura > 0) && p.kiaiT <= 0 && !escena; }
// respiración en px: -amp..0 (negativo = sube). Suma de dos senos de períodos inconmensurables → nunca se repite igual
function idleRespira(t) {
  const a = .5 + .5 * Math.sin(t * TAU / IDLE.respira), b = .5 + .5 * Math.sin(t * 1.93 + 1.3);
  return -IDLE.amp * Math.min(1, a * .82 + b * .18);
}
{
  const _pose = playerPose;
  playerPose = function (t) {
    const o = _pose.apply(this, arguments);
    // squash/stretch de ±2 px (la receta del motor llegaba a ±5): agacha 2 px al despegar, estira 2 px subiendo y cayendo, aplasta 2 px al caer
    const sq = p.squash || 0, base = 1 + .22 * sq, k = 1 / 12;   // 24 px de alto → 2 px = 1/12
    let ky = 0;
    if (sq < -.85) ky = -k;                         // instante del despegue: agacha
    else if (sq < 0) ky = k * Math.min(1, -sq / .85);   // sube estirándose
    else if (sq > .05) ky = -k * Math.min(1, sq);       // aterriza aplastándose
    else if (!p.onGround && p.vy > 250) ky = k;       // cae estirado
    else if (!p.onGround && p.vy < -120) ky = k * .7;
    if (base > .2) { o.sy = o.sy / (1 - .22 * sq) * (1 + ky); o.sx = o.sx / base * (1 - ky * .6); }
    const quieto = idleActivo();
    idleQuietoT = quieto ? idleQuietoT + 1 / 60 : 0;
    window.__feel.idle = { quieto, bob: 0, parpadeo: false };
    if (!quieto) return o;
    o.bob += idleRespira(t);
    // parpadeo cada 3-5 s (el sprite de 18×24 no tiene ojos: lo dibuja drawPlayer abajo; el flag sirve también al dibujo vectorial)
    if (idleBlinkFin > 0 && t >= idleBlinkFin) { idleBlinkFin = 0; idleBlinkT = t + 3 + Math.random() * 2; }
    else if (idleBlinkFin === 0 && t >= idleBlinkT) idleBlinkFin = t + IDLE.parpadeo;
    o.blink = idleBlinkFin > 0;
    window.__feel.idle = { quieto, bob: o.bob, parpadeo: o.blink };
    return o;
  };
  // kimono: dos hilos de la orilla inferior ondulan ±2 px (fase que avanza) encima del sprite, en el color de la ropa
  const _draw = drawPlayer;
  drawPlayer = function (g, t) {
    const r = _draw.apply(this, arguments);
    if (!idleActivo() || (respawnT > 0 && respawnKind === 'shrine') || prefs.sprite === false) return r;
    const fx = p.x + p.w / 2, fy = p.y + p.h + idleRespira(t) * 0;   // pies fijos: el cuerpo respira, el borde se queda en el suelo
    const brisa = Math.sin(clock * .7) * .5 + Math.sin(clock * 1.9) * .25;   // el mismo viento que mueve el pasto (updateWorld)
    g.save(); g.translate(fx, fy); g.scale(p.face, 1);
    for (let i = 0; i < 6; i++) {
      const x = -4.5 + i * 1.8, onda = Math.sin(t * 2.6 - i * .9) * 1 + brisa * .8;   // ±2 px
      g.fillStyle = i % 2 ? 'rgba(46,52,92,.6)' : 'rgba(34,38,72,.65)';
      g.fillRect(x, -1.2 + Math.abs(onda) * .0, 1.7, 1.2 + Math.max(0, onda) * .9);   // la orilla baja y sube
    }
    // parpadeo: una línea oscura de 1 px sobre la franja de los ojos mientras dura
    if (window.__feel.idle && window.__feel.idle.parpadeo) { g.fillStyle = 'rgba(12,8,16,.9)'; g.fillRect(1.2, -19.4 + idleRespira(t), 3, .8); }
    g.restore();
    return r;
  };
}
