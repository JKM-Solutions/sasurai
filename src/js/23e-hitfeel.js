/* ---------- Game feel pack: hitstop, camera kick, flash, speed lines (F7 pulido) ----------
   El user pidió que «los golpes se sientan más». Este módulo potencia TODO el feedback
   del golpe sin cambiar la cantidad de daño. Cambios:
   - hitstop ampliado en golpes conectados (del ronin a enemigo).
   - camera kick direccional: la cam se empuja un instante en la dirección del golpe.
   - flash rojo breve en la pantalla al rematar.
   - speed lines radiales al conectar.
   - color de flash del enemigo propio por tipo (rim coloreado).
   Se hookea damageEnemy y combat para no tocar los archivos originales. */

window._camKick = { x: 0, y: 0, t: 0 };
window._flashRojo = 0;
window._speedLines = [];

const _dmgHitfeel = damageEnemy;
damageEnemy = function (e, dir, aim) {
  const hpAntes = e ? e.hp : 0, aliveAntes = e ? e.alive : false;
  _dmgHitfeel(e, dir, aim);
  if (!e || e.hp >= hpAntes || e.bloqueo) return;
  // conectó: amplificar feedback
  const mortal = aliveAntes && e.hp <= 0;
  hitstop = Math.max(hitstop, mortal ? .14 : .085);   // más pausado al pegar
  shake = Math.max(shake, mortal ? .3 : .18);
  // sub-bass épico en mortal o remate: suena en el pecho (RECETAS['impacto:epico'] en 07-audio)
  if (mortal || e.remateHecho) { if (typeof sfx === 'function') sfx('impacto:epico'); }
  // camera kick: push la cámara en la dirección del golpe
  const kx = (aim === 'side' ? (dir || p.face) * (mortal ? 7 : 4) : 0);
  const ky = (aim === 'up' ? -5 : aim === 'down' ? 5 : 0);
  window._camKick.x = kx; window._camKick.y = ky; window._camKick.t = .11;
  // flash rojo breve si remate o muerte
  if (mortal || e.remateHecho) window._flashRojo = Math.max(window._flashRojo, .18);
  // speed lines en el punto de golpe
  const hx = e.x + e.w / 2, hy = e.y + e.h / 2;
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6 + Math.random() * .3;
    window._speedLines.push({ x: hx, y: hy, a, len: 8 + Math.random() * 10, life: .22, max: .22 });
  }
  // partículas de impacto (más cantidad y tamaño)
  for (let k = 0; k < (mortal ? 10 : 6); k++) {
    particles.push({ x: hx + (Math.random() - .5) * 8, y: hy + (Math.random() - .5) * 8,
      vx: (dir || p.face) * (40 + Math.random() * 120), vy: (Math.random() - .5) * 180,
      life: .35, max: .35, c: mortal ? C.shu : '#efe6d2', s: 1.2 + Math.random() * .6, g: 220, a: 1 });
  }
};

/* Aplicar kick a la cámara después de updateCam */
const _updCam = typeof updateCam === 'function' ? updateCam : null;
if (_updCam) {
  updateCam = function (dt) {
    _updCam(dt);
    if (window._camKick.t > 0) {
      const k = window._camKick.t / .11;
      cam.x += window._camKick.x * k;
      cam.y += window._camKick.y * k;
      window._camKick.t -= dt;
    }
    if (window._flashRojo > 0) window._flashRojo -= dt;
    // speed lines decay
    for (const s of window._speedLines) s.life -= dt;
    while (window._speedLines.length && window._speedLines[0].life <= 0) window._speedLines.shift();
    for (let i = window._speedLines.length - 1; i >= 0; i--) if (window._speedLines[i].life <= 0) window._speedLines.splice(i, 1);
  };
}

/* Swell dramático al activarse un jefe: crescendo + taikos al final (RECETAS['boss:swell']). */
let _jefeActivoAntes = false;
const _updateJefeSwell = typeof updateJefe === 'function' ? updateJefe : null;
if (_updateJefeSwell) {
  updateJefe = function (dt) {
    _updateJefeSwell(dt);
    const activo = !!(typeof jefe !== 'undefined' && jefe && jefe.activo && !jefe.fin);
    if (activo && !_jefeActivoAntes) {
      if (typeof sfx === 'function') sfx('boss:swell');
      shake = Math.max(shake, .2);
    }
    _jefeActivoAntes = activo;
  };
}

/* Render del flash rojo + speed lines, debe correr después del mundo */
function drawHitfeelOverlay(g) {
  // speed lines
  if (window._speedLines.length) {
    g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
    g.globalCompositeOperation = 'lighter';
    for (const s of window._speedLines) {
      const a = s.life / s.max;
      g.strokeStyle = `rgba(255,240,210,${a * .9})`; g.lineWidth = .8 + a;
      g.beginPath();
      const x1 = s.x + Math.cos(s.a) * s.len * (1 - a) * .5;
      const y1 = s.y + Math.sin(s.a) * s.len * (1 - a) * .5;
      const x2 = s.x + Math.cos(s.a) * s.len;
      const y2 = s.y + Math.sin(s.a) * s.len;
      g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    g.restore();
  }
  // flash rojo pantalla completa
  if (window._flashRojo > 0) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = `rgba(200,56,42,${window._flashRojo * 1.5})`;
    g.fillRect(0, 0, cv.width, cv.height);
    g.restore();
  }
}
