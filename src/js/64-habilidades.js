/* ---------- Habilidades de la segunda mitad del juego ----------
   Envuelven updatePlayer (08-player.js no se toca): antes, el garfio; después, los ajustes de cada una.
   - Paso de yamori (壁): en el aire contra una pared, ↑ trepa, ↓ baja; saltar se impulsa al lado contrario.
   - Kaginawa (鉤): F cerca de una argolla (tile «A», hasta ~8 tiles): te tira hacia ella y te lanza arriba.
   - Abanico del tengu (扇): mantener saltar en el aire planea; en las corrientes (tile «V») subís.
   - Paso de sombra (影): el impulso atraviesa la tinta (tile «K»; ver isSolid en 02-core.js).
   - Aliento de kappa (河): el agua honda no arrastra (09-enemies.js) y adentro se nada: saltar sube.
   - Farol de alma (灯): lo da O-Tsuya cuando volvés con el paso de yamori (orden del boceto). */
const HAB = () => save.abilities || {};
const tileEn = (x, y) => tileAt(Math.floor(x / TILE), Math.floor(y / TILE));
function tocaTile(ch) {
  for (const [x, y] of [[p.x + 1, p.y + 2], [p.x + p.w - 1, p.y + 2], [p.x + 1, p.y + p.h - 2], [p.x + p.w - 1, p.y + p.h - 2], [p.x + p.w / 2, p.y + p.h / 2]]) if (tileEn(x, y) === ch) return true;
  return false;
}
function paredAl(lado) {   // ¿hay pared pegada a ese lado, a la altura del cuerpo?
  const x = lado > 0 ? p.x + p.w + 1 : p.x - 1;
  const tx = Math.floor(x / TILE), ya = Math.floor((p.y + 3) / TILE), yb = Math.floor((p.y + p.h - 3) / TILE);
  if ('IQ'.includes(tileAt(tx, ya)) || 'IQ'.includes(tileAt(tx, yb))) return false;   // el hielo y el cristal son resbalosos: no se trepan (los pasos del Paso exigen grulla y tengu)
  return isSolid(tx, ya) && isSolid(tx, yb);
}
let gancho = null;   // { x, y, t }
p.trepa = 0; p.paredLock = 0;

function buscarArgolla() {
  let mejor = null, md = 200;
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    if (cur.grid[ty][tx] !== 'A') continue;
    const x = tx * TILE + 8, y = ty * TILE + 9, d = Math.hypot(x - (p.x + p.w / 2), y - (p.y + p.h / 2));
    if (d < md && y < p.y + p.h + 24) { md = d; mejor = { x, y }; }
  }
  return mejor;
}

const _updatePlayer = updatePlayer;
updatePlayer = function (dt) {
  const ab = HAB();
  if (pressed.dash && !ab.dash && state === 'play' && !escena) sfx('nop');   // todavía no tenés el impulso: que se oiga que no
  // ---- kaginawa: mientras el garfio tira, el resto del movimiento espera ----
  if (ab.kaginawa && pressed.gancho && !gancho) {
    const a = buscarArgolla();
    if (a) { gancho = { x: a.x, y: a.y, t: 0 }; sfx('gancho'); p.dashT = 0; } else sfx('nop');
  }
  if (gancho) {
    gancho.t += dt;
    const dx = gancho.x - (p.x + p.w / 2), dy = gancho.y - (p.y + 2), d = Math.hypot(dx, dy) || 1, vel = 340;
    p.vx = dx / d * vel; p.vy = dy / d * vel;
    const choca = moveX(p, p.vx * dt, false); moveY(p, p.vy * dt);
    p.face = Math.sign(dx) || p.face;
    if (d < 10 || gancho.t > .9 || choca || pressed.jump) {
      gancho = null; p.vy = -JUMP_V * .85; p.vx = Math.sign(dx) * 110; p.airJumps = 1; p.canDash = true; sfx('dbl');
    }
    return;
  }
  const antes = { vy: p.vy, airJumps: p.airJumps, enPiso: p.onGround };
  _updatePlayer(dt);
  // ---- paso de yamori: trepar y saltar de pared ----
  p.paredLock = Math.max(0, p.paredLock - dt);
  if (ab.yamori && !p.onGround && p.dashT <= 0) {
    const lado = keys.right && paredAl(1) ? 1 : keys.left && paredAl(-1) ? -1 : 0;
    if (lado) {
      if (pressed.jump && !antes.enPiso) {   // salto de pared (devuelve el doble salto si se gastó en este cuadro)
        p.vy = -JUMP_V * .95; p.vx = -lado * 190; p.paredLock = .16; p.face = -lado; p.airJumps = antes.airJumps; p.trepa = 0; sfx('pared');
        for (let i = 0; i < 6; i++) particles.push({ x: p.x + (lado > 0 ? p.w : 0), y: p.y + p.h / 2, vx: -lado * 60 * Math.random(), vy: (Math.random() - .5) * 60, life: .3, max: .3, c: '#c8c0b0', s: .8, g: 200, a: 1 });
      } else {
        const quiere = keys.up ? -72 : keys.down ? 120 : 26;   // ↑ trepa · ↓ baja · nada: se desliza despacio
        if (p.vy > quiere) { moveY(p, (quiere - p.vy) * dt); p.vy = quiere; }   // sólo frena o sostiene: el impulso de un salto se respeta
        p.trepa = lado; p.face = lado; p.airJumps = Math.max(p.airJumps, antes.airJumps);
        if (Math.random() < .2) particles.push({ x: p.x + (lado > 0 ? p.w : 0), y: p.y + p.h - 2, vx: 0, vy: 10, life: .3, max: .3, c: '#a8a098', s: .6, g: 50, a: .8 });
      }
    } else {
      p.trepa = 0;
      // subirse al borde: la pared se termina a la altura de la cabeza → un empujoncito arriba y hacia adentro
      const lado2 = keys.right ? 1 : keys.left ? -1 : 0;
      if (lado2) {
        const x = lado2 > 0 ? p.x + p.w + 1 : p.x - 1, abajo = isSolid(Math.floor(x / TILE), Math.floor((p.y + p.h - 2) / TILE)), arriba = isSolid(Math.floor(x / TILE), Math.floor((p.y + 1) / TILE));
        if (abajo && !arriba && p.vy > -150) { p.vy = -175; p.paredLock = 0; }
      }
    }
  } else p.trepa = 0;
  if (p.paredLock > 0) p.vx = Math.sign(p.vx || -p.face) * 190;
  // ---- abanico del tengu: planear y corrientes ----
  p.planea = false;
  if (ab.tengu && !p.onGround && p.dashT <= 0) {
    if (tocaTile('V')) { const v = Math.max(p.vy - 1500 * dt, -260); moveY(p, (v - p.vy) * dt); p.vy = v; p.planea = true; }
    else if (keys.jump && p.vy > 40) { moveY(p, (40 - p.vy) * dt); p.vy = 40; p.planea = true; }
  }
  // ---- aliento de kappa: nadar ----
  p.nada = false;
  if (ab.kappa && tocaTile('W')) {
    p.nada = true;
    if (pressed.jump) p.vy = -210; else if (p.vy > 70) { moveY(p, (70 - p.vy) * dt); p.vy = 70; }
    p.airJumps = 1;
    if (Math.random() < .15) particles.push({ x: p.x + p.w / 2, y: p.y + 2, vx: (Math.random() - .5) * 10, vy: -30, life: .6, max: .6, c: 'rgba(200,240,255,.8)', s: .7, g: -20, a: 1 });
  }
  // ---- paso de sombra: si el impulso termina adentro de la tinta, sigue hasta salir ----
  if (ab.sombra && p.dashT <= 0 && tocaTile('K')) p.dashT = .04;
  if (ab.sombra && p.dashT > 0 && tocaTile('K') && Math.random() < .6) particles.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, vx: -p.face * 40, vy: (Math.random() - .5) * 40, life: .4, max: .4, c: '#0a090c', s: 1.4, g: 0, a: 1 });
};

// el garfio y el abanico se dibujan sobre el personaje (27-render.js)
function drawHabilidades(g, t) {
  if (gancho) {
    const x0 = p.x + p.w / 2, y0 = p.y + 5;
    g.strokeStyle = '#8a7a5a'; g.lineWidth = .8; g.beginPath(); g.moveTo(x0, y0);
    const mx = (x0 + gancho.x) / 2, my = (y0 + gancho.y) / 2 + Math.sin(t * 30) * 1.5; g.quadraticCurveTo(mx, my, gancho.x, gancho.y); g.stroke();
    g.fillStyle = '#c8ccd8'; circle(g, gancho.x, gancho.y, 1.4);
  }
  if (p.planea) {   // el abanico abierto sobre la cabeza
    g.save(); g.translate(p.x + p.w / 2, p.y - 3); g.rotate(Math.sin(t * 8) * .08);
    g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(0, 2); g.arc(0, 2, 9, Math.PI * 1.15, Math.PI * 1.85); g.closePath(); g.fill();
    g.strokeStyle = '#7a5a2a'; g.lineWidth = .4; for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * .14); g.beginPath(); g.moveTo(0, 2); g.lineTo(Math.cos(a) * 9, 2 + Math.sin(a) * 9); g.stroke(); }
    g.restore();
  }
}

// ---- el farol de alma: O-Tsuya lo da cuando volvés con el paso de yamori ----
const _hablarOtsuya = NPCS.otsuya.hablar;
NPCS.otsuya.hablar = function* (E, n, vez) {
  if (save.abilities.yamori && !save.abilities.farol) {
    yield E.decir('otsuya', ['Volviste de las cuevas con polvo de pared en las manos. Ya trepás como las lagartijas.', 'Entonces ya podés ir adonde no llega la luz. Tomá mi farol: el fuego de adentro es de las almas que cuido.', 'Donde todo está oscuro, ellas te alumbran.']);
    save.abilities.farol = true;
    yield E.aviso('灯', 'Farol de alma', 'Las salas oscuras (Forja, Aldea sumergida) ya se ven.', 4);
    return;
  }
  yield* _hablarOtsuya(E, n, vez);
};
