/* ---------- Motores extra de bestias (agente enemigos, 2026-12-12) ----------
   El motor base está en 46-bestiario.js (MOVS); acá se suman tipos nuevos sin tocarlo. */

// Ciempiés de bambú (竹百足): patrulla por el piso y las ramas; si te ve a tiro se yergue (aviso) y se lanza
// a lo largo; después queda con la cabeza baja (la ventana). No frena si le pegás mientras se lanza.
MOVS.mukade = function (e, d, dt, v) {
  const k = e.alerta ? 1.4 : 1;
  if (e.st === 'base') {
    if (v.d < d.vista && Math.abs(v.dy) < 40 && e.kbT <= 0 && respawnT <= 0) e.dir = Math.sign(v.dx) || e.dir;
    andar(e, dt, e.dir * d.vel * k, true);
    if (e.cd <= 0 && respawnT <= 0 && Math.sign(v.dx) === e.dir && Math.abs(v.dx) < d.alcance && Math.abs(v.dy) < 24) { e.st = 'prepara'; e.stT = d.prep / k; }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'ataque'; e.stT = .34; sfx('e:embestida'); }
  } else if (e.st === 'ataque') {
    if (andar(e, dt, e.dir * d.velAtq, false)) e.stT = 0;
    e.golpe = golpeDe(e, d); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'abierto'; e.stT = .8; e.cd = (d.cdAtq || 1.4) / k; }
  } else if (e.st === 'abierto') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) e.st = 'base';
  }
};

// Lirón-oni dormilón (眠鼠): hecho un ovillo entre las hojas (estado «oculto» del motor); si te acercás despierta,
// se arrolla y rueda dos veces de pared a pared (el cuerpo entero duele), y queda mareado: ahí se lo corta.
MOVS.dormilon = function (e, d, dt, v) {
  if (e.st === 'base') {
    andar(e, dt, e.dir * d.vel, true);
    if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 40 && respawnT <= 0) { e.dir = Math.sign(v.dx) || e.dir; e.st = 'prepara'; e.stT = d.prep; }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'rueda'; e.stT = 1.5; e.reb = 0; sfx('e:embestida'); }
  } else if (e.st === 'rueda') {
    const pared = andar(e, dt, e.dir * d.velAtq, false);
    e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; e.stT -= dt;
    if (pared && e.onGround) { e.dir *= -1; e.reb++; shake = Math.max(shake, .08); dust(e.x + e.w / 2, e.y + e.h, 3); if (e.reb >= 2) e.stT = 0; }
    if (e.stT <= 0) { e.st = 'mareado'; e.stT = 1.1; e.golpe = null; }
  } else if (e.st === 'mareado') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 2; }
  }
};
