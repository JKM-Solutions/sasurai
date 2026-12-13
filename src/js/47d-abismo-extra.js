/* ---------- Abismo: dos bestias nuevas (agente engordar, 2026-12-13) ----------
   El Abismo tenía 9 enemigos en 10 salas y dos terceras partes eran ecos. Acá se suman dos movimientos propios;
   sus fichas y su dibujo están en 48d-abismo-extra.js.
     · luz ahogada (溺灯): una llama pálida que sube del fondo; persigue, se tira en línea recta y, al primer tajo, SE APAGA:
       se hunde sin dañar y a oscuras (ventana de castigo: el segundo tajo la mata y cuenta como remate). Si la dejás,
       se vuelve a encender entera. Premia pegar y seguir pegando.
     · sumi-kui (墨喰, «comedor de tinta»): una mancha que repta por el piso. Marca el suelo bajo tus pies y a los ~0,85 s
       se traga esos tiles (3 de ancho, hasta 2 de hondo, nunca la última fila de la sala). Después queda empachada
       (ventana). La tinta devuelve la piedra a los ~4,5 s, o al salir de la sala.
   Se respeta lo que el motor ya premia: 'aturdido' y 'recover' son estados de castigo (CASTIGO en 09-enemies.js). */

// ---------------- luz ahogada ----------------
function burbujasLuz(e, n) {
  for (let i = 0; i < n; i++) particles.push({ x: e.x + e.w / 2 + (Math.random() - .5) * 8, y: e.y + e.h / 2 + Math.random() * 4, vx: (Math.random() - .5) * 20, vy: -18 - Math.random() * 26, life: .7, max: .7, c: i % 2 ? '#bfe6ee' : '#7aa8b8', s: .7 + Math.random() * .6, g: -10, a: .9 });
}
MOVS.luzahogada = function (e, d, dt, v) {
  if (e.hp < e.max && !e.apagada) {   // el tajo la apagó: se hunde sin dañar
    e.apagada = true; e.st = 'aturdido'; e.stT = d.apagada; e.golpe = null;
    sfx('bloqueo', (e.x - p.x) / 160); burbujasLuz(e, 9);
  }
  const ve = v.d < d.vista, lim = (x, m) => Math.max(-m, Math.min(m, x));
  if (e.st === 'aturdido') {   // a oscuras: baja despacio, burbujea, no lastima
    e.vx *= Math.max(0, 1 - dt * 4); e.vy += (24 - e.vy) * Math.min(1, dt * 3);
    volar(e, dt); e.stT -= dt;
    if (Math.random() < dt * 8) burbujasLuz(e, 1);
    if (e.stT <= 0) {   // se vuelve a encender entera
      e.apagada = false; e.hp = e.max; e.st = 'base'; e.cd = 1.1; e.remateHecho = false;
      sfx('surge', (e.x - p.x) / 160);
      for (let i = 0; i < 8; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, life: .35, max: .35, c: '#e8fbff', s: .8, g: 0, a: 1 });
    }
    return;
  }
  if (e.st === 'base') {
    if (ve) e.dir = Math.sign(v.dx) || e.dir;
    const tx = ve ? (Math.abs(v.dx) > 10 ? Math.sign(v.dx) * d.vel : 0) : lim((e.x0 - e.x) * .8, d.vel * .4);
    const ty = ve ? lim((v.dy - 4) * 1.4, d.vel) : Math.sin(e.anim * 1.1) * 12 + (e.y0 - e.y) * .9;
    e.vx += (tx - e.vx) * Math.min(1, dt * 2.4); e.vy += (ty - e.vy) * Math.min(1, dt * 2.4);
    volar(e, dt);
    if (e.cd <= 0 && ve && v.d < d.alcance && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; }
  } else if (e.st === 'prepara') {   // se encoge y brilla más: el aviso
    e.vx *= Math.max(0, 1 - dt * 6); e.vy *= Math.max(0, 1 - dt * 6); volar(e, dt); e.stT -= dt;
    if (e.stT <= 0) { const [ax, ay] = apuntar(e, d.velAtq); e.vx = ax; e.vy = ay; e.dir = Math.sign(ax) || e.dir; e.st = 'ataque'; e.stT = .5; sfx('e:embestida', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque') {   // línea recta: no gira
    volar(e, dt); e.golpe = { x: e.x - 1, y: e.y - 1, w: e.w + 2, h: e.h + 2 };
    e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = d.ventana; }
  } else if (e.st === 'recover') {   // se le acabó el aire: ventana
    e.vx *= Math.max(0, 1 - dt * 3); e.vy *= Math.max(0, 1 - dt * 3); volar(e, dt); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  } else e.st = 'base';
};

// ---------------- sumi-kui: tinta que se traga el piso ----------------
const _vacioComido = [];   // { r (sala), x, y (tile), ch, t }
const VACIO_SOLIDO = '#';
function vacioTragar(r, x, y, dura) {
  if (!r.grid[y] || r.grid[y][x] !== VACIO_SOLIDO || y >= r.nr - 1) return false;
  r.grid[y][x] = '.'; _vacioComido.push({ r, x, y, ch: VACIO_SOLIDO, t: dura }); if (r.art) r.art.terrain = null;
  for (let i = 0; i < 5; i++) particles.push({ x: x * TILE + Math.random() * TILE, y: y * TILE + 2 + Math.random() * 6, vx: (Math.random() - .5) * 50, vy: -20 - Math.random() * 50, life: .55, max: .55, c: i % 2 ? '#1a1224' : '#5a3a7a', s: 1 + Math.random(), g: 260, a: 1 });
  return true;
}
function vacioDevolver(c, avisar) {
  c.r.grid[c.y][c.x] = c.ch; if (c.r.art) c.r.art.terrain = null;
  if (avisar && c.r === cur) for (let i = 0; i < 4; i++) particles.push({ x: c.x * TILE + Math.random() * TILE, y: c.y * TILE + 3, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, life: .35, max: .35, c: '#8a6aaa', s: .8, g: 100, a: 1 });
}
const _updatePlayerVacio = updatePlayer;
updatePlayer = function (dt) {
  _updatePlayerVacio(dt);
  for (let i = _vacioComido.length - 1; i >= 0; i--) {
    const c = _vacioComido[i];
    c.t -= dt;
    if (c.t < .8 && c.r === cur && Math.random() < dt * 14) particles.push({ x: c.x * TILE + Math.random() * TILE, y: c.y * TILE + 4, vx: 0, vy: -14, life: .3, max: .3, c: '#7a5a9a', s: .7, g: 0, a: .9 });   // la piedra vuelve a asomar
    if (c.t > 0) continue;
    if (c.r === cur && overlap(p, { x: c.x * TILE, y: c.y * TILE, w: TILE, h: TILE })) { c.t = .25; continue; }   // no te aplasta: espera a que salgas
    vacioDevolver(c, true); _vacioComido.splice(i, 1);
  }
};
const _enterRoomVacio = enterRoom;
enterRoom = function (k) {   // la tinta devuelve todo al irte (o al reaparecer)
  while (_vacioComido.length) vacioDevolver(_vacioComido.pop(), false);
  _enterRoomVacio(k);
};

MOVS.sumikui = function (e, d, dt, v) {
  if (e.st === 'base') {
    const ve = v.d < d.vista && Math.abs(v.dy) < 48;
    e.bordeT = Math.max(0, (e.bordeT || 0) - dt);
    if (ve && e.bordeT <= 0) e.dir = Math.sign(v.dx) || e.dir;
    if (andar(e, dt, e.dir * d.vel * (ve ? 1 : .6)) && ve) e.bordeT = .6;   // llegó a un borde o pared: no se tira, espera
    if (e.cd <= 0 && ve && Math.abs(v.dx) < d.alcance && p.onGround && respawnT <= 0) {
      e.st = 'prepara'; e.stT = d.prep;
      e.obj = { c: Math.floor((p.x + p.w / 2) / TILE), r: Math.floor((p.y + p.h + 1) / TILE) };   // el sitio queda marcado: salir de ahí es la esquiva
      sfx('surge', (e.x - p.x) / 160);
    }
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt;
    const o = e.obj;
    for (let c = o.c - 1; c <= o.c + 1; c++) if (cur.grid[o.r] && cur.grid[o.r][c] === VACIO_SOLIDO && Math.random() < dt * 16)   // tinta que sube por las grietas del piso
      particles.push({ x: c * TILE + Math.random() * TILE, y: o.r * TILE + 1, vx: (Math.random() - .5) * 12, vy: -18 - Math.random() * 24, life: .45, max: .45, c: Math.random() < .5 ? '#2a1a3a' : '#7a4aa0', s: 1 + Math.random() * .8, g: 20, a: 1 });
    if (e.stT <= 0) {
      const o2 = e.obj; let n = 0;
      for (let c = o2.c - 1; c <= o2.c + 1; c++) for (let r = o2.r; r <= o2.r + 1; r++) if (r >= 0 && c >= 0 && c < cur.nc && vacioTragar(cur, c, r, d.dura)) n++;
      if (n) { sfx('e:pisa', (e.x - p.x) / 160); shake = Math.max(shake, .1); }
      e.st = 'ataque'; e.stT = .25;
    }
  } else if (e.st === 'ataque') {
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = d.ventana; }
  } else if (e.st === 'recover') {   // empachada
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  } else e.st = 'base';
};
