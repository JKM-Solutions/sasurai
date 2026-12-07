let fuerzaTajo = 1;   // multiplicador del empuje del tajo en curso (lo fija el golpe; lo leen 09 y 46)
/* ---------- Enemigos ---------- */
function inkSpray(x, y, n, dir, spd, red, mancha) {   // mancha: deja marca en el piso (sólo remate o muerte)
  for (let i = 0; i < n; i++) {
    const a = (dir ? (dir > 0 ? 0 : Math.PI) : -Math.PI / 2) + (Math.random() - .5) * 2.2, v = spd * (.35 + Math.random() * .75);
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: .9, max: .9, c: red && Math.random() < .35 ? '#a8261c' : '#07060c', s: .5 + Math.random() * .9, g: 620, ink: 1, mancha: !!mancha });
  }
}
function addSplat(x, y, c, r) {
  if (splats.length >= 20) splats.shift();
  const n = 7 + Math.floor(Math.random() * 4), pts = [];
  for (let i = 0; i < n; i++) pts.push(r * (.6 + Math.random() * .6));
  splats.push({ x, y, c, r, pts, rot: (Math.random() - .5) * .3, t: 4 + Math.random() });   // 4-5 s, chata y alargada
}
// Paredes agrietadas: dos tajos rompen todo el bloque conectado
function hitWalls(hb) {
  golpearVasijas(hb);   // 43-moneda.js
  if (p.hitSet.has('wall')) return;
  for (let ty = Math.floor(hb.y / TILE); ty <= Math.floor((hb.y + hb.h) / TILE); ty++)
    for (let tx = Math.floor(hb.x / TILE); tx <= Math.floor((hb.x + hb.w) / TILE); tx++) {
      if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || cur.grid[ty][tx] !== 'X') continue;
      p.hitSet.add('wall'); hitstop = 0.05; shake = Math.max(shake, 0.12); sfx('hit');
      for (let i = 0; i < 8; i++) particles.push({ x: tx * TILE + 8, y: ty * TILE + 8, vx: (Math.random() - .5) * 140, vy: -40 - Math.random() * 90, life: .6, max: .6, c: TH[cur.theme].rockHi, s: 1.1, g: 600 });
      cur.cracks = cur.cracks || {};
      const k = tx + ',' + ty; cur.cracks[k] = (cur.cracks[k] || 0) + 1;
      if (cur.cracks[k] >= 2) breakWallGroup(tx, ty);
      return;
    }
  // pegarle a la roca pegada a una grieta suena hueco (y suelta polvo): hay algo detrás
  if (p.hitSet.has('hueco')) return;
  const esX = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && cur.grid[y][x] === 'X';
  for (let ty = Math.floor(hb.y / TILE); ty <= Math.floor((hb.y + hb.h) / TILE); ty++)
    for (let tx = Math.floor(hb.x / TILE); tx <= Math.floor((hb.x + hb.w) / TILE); tx++) {
      if (!isSolid(tx, ty) || !(esX(tx + 1, ty) || esX(tx - 1, ty) || esX(tx, ty + 1) || esX(tx, ty - 1))) continue;
      p.hitSet.add('hueco'); sfx('hueco');
      for (let i = 0; i < 5; i++) particles.push({ x: tx * TILE + 8, y: ty * TILE + 8, vx: (Math.random() - .5) * 60, vy: -20 - Math.random() * 30, life: .7, max: .7, c: '#b8ad94', s: .7, g: 120 });
      return;
    }
}
function breakWallGroup(sx, sy) {
  const todo = [[sx, sy]];
  while (todo.length) {
    const [x, y] = todo.pop();
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || cur.grid[y][x] !== 'X') continue;
    cur.grid[y][x] = '.'; save.broken.push(cur.key + ':' + x + ',' + y); cur.grietas = null;
    for (let i = 0; i < 5; i++) particles.push({ x: x * TILE + Math.random() * 16, y: y * TILE + Math.random() * 16, vx: (Math.random() - .5) * 120, vy: -30 - Math.random() * 80, life: .8, max: .8, c: i % 2 ? TH[cur.theme].rock : TH[cur.theme].edge, s: 1.4, g: 650 });
    todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  if (cur.art) cur.art.terrain = null;
  cur.deco = buildDeco(cur);
  cur.oldPocket = cur.pocket; cur.reveal = 1; computePocket(cur);
  shake = 0.3; sfx('secret'); writeSave();
}
// Palanca: abre los portones que estén cerca en el mundo (también en salas vecinas)
function pullLever(lv) {
  lv.on = true; lv.swing = 1; save.levers.push(lv.id); sfx('lever'); shake = 0.25; hitstop = 0.06;
  const lx = cur.x + lv.x + 5, ly = cur.y + lv.y + 8;
  let opened = 0;
  // los cierres de pelea (jefe o emboscada) son portones temporales: la palanca no los abre
  const temporal = new Set();
  if (jefe && jefe.celdas) for (const [x, y] of jefe.celdas) temporal.add((jefe.sala || cur.key) + ':' + x + ',' + y);
  if (embo && embo.celdas) for (const [x, y] of embo.celdas) temporal.add(embo.key + ':' + x + ',' + y);
  for (const k in rooms) {
    const r = rooms[k];
    for (let y = 0; y < r.nr; y++) for (let x = 0; x < r.nc; x++) {
      if (r.grid[y][x] !== 'G' || temporal.has(k + ':' + x + ',' + y) || Math.hypot(r.x + x * TILE + 8 - lx, r.y + y * TILE + 8 - ly) > 200) continue;
      r.grid[y][x] = '.'; save.broken.push(k + ':' + x + ',' + y); opened++;
      if (r === cur) for (let i = 0; i < 4; i++) particles.push({ x: x * TILE + Math.random() * 16, y: y * TILE + 8, vx: (Math.random() - .5) * 80, vy: -40 - Math.random() * 60, life: .7, max: .7, c: '#6a4a2c', s: 1.2, g: 600 });
    }
    if (r.art) r.art.terrain = null;
  }
  if (opened) showBanner('開', 'Se abrió un portón', 'Quedó libre un atajo.', 2.6);
  writeSave();
}
// estados en los que el enemigo está expuesto: su cuerpo no lastima (es tu momento)
const CASTIGO = ['caido', 'derrapa', 'derrape', 'clavado', 'recover', 'aturdido', 'remonta', 'retrae', 'chispa'];
// estados quietos o de aviso: el cuerpo sólo lastima si viene hacia vos o si te quedás adentro más de 0,15 s
// (en el aviso, saltarle por encima es una esquiva válida; los jefes no te pisan en su pausa ni al gritar)
const PASIVO = ['walk', 'paso', 'amago', 'base', 'retrocede', 'acecho', 'acecha', 'amague', 'flota', 'titila', 'gira', 'wind', 'prepara', 'pausa', 'grito', 'prep', 'guardia', 'alto', 'esconde', 'idle', 'patrulla'];
const HURT_FLASH = .2 - 2 / 60;   // el golpe se ve como 2 cuadros de blanco sólido (e.hurt arranca en 0,2)
// remate: el primer tajo que entra en la ventana de castigo (el enemigo expuesto, o el jefe en su pausa)
// pesa más. Premia leer el error, no pegar rápido; uno por ventana (e.remateHecho se limpia al salir de ella)
const enVentana = e => CASTIGO.includes(e.st) || (e.kind === 'jefe' && e.st === 'pausa');
function damageEnemy(e, dir, aim) {
  const kiai = aim === 'kiai'; if (kiai) aim = 'side';
  // ashigaru: caminando o avisando, la lanza de frente para los tajos (se le entra por la espalda, desde arriba,
  // cuando queda clavado, o con el kiai, que además le rompe la guardia)
  if (e.kind === 'ashi' && (e.st === 'walk' || e.st === 'wind') && aim === 'side' && dir === -e.dir) {
    if (kiai) { e.st = 'aturdido'; e.stT = .6; e.vx = 0; e.golpe = null; }
    else {
      const sx = e.dir > 0 ? e.x + e.w + 4 : e.x - 4, sy = e.y + e.h * .45;
      for (let i = 0; i < 7; i++) particles.push({ x: sx, y: sy, vx: -dir * (40 + Math.random() * 120), vy: (Math.random() - .7) * 140, life: .25, max: .25, c: i % 2 ? C.steel : C.kin, s: .7, g: 300, a: 1 });
      sfx('bloqueo'); p.vx = -dir * 150; p.recoilT = Math.max(p.recoilT || 0, .1); hitstop = Math.max(hitstop, .04);
      if (e.st === 'walk') e.cd = Math.min(e.cd, .2);   // te tiene encima: ataca enseguida
      e.bloqueo = true; return;
    }
  }
  if (e.kind === 'ashi' && e.st === 'alza' && aim === 'down' && e.stT > ASHI_ALZA_GOLPE) {   // rebotar sobre la lanza que sube: chispa y sin rebote
    sfx('bloqueo'); hitstop = Math.max(hitstop, .04); p.pogoDone = true; e.bloqueo = true;
    for (let i = 0; i < 6; i++) particles.push({ x: e.x + e.w / 2, y: e.y - 2, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 80, life: .25, max: .25, c: i % 2 ? C.steel : C.kin, s: .7, g: 300, a: 1 });
    return;
  }
  e.bloqueo = false;
  fuerzaTajo = kiai ? 1.5 : om('hoja') ? 1.25 : 1;   // r6 ítem 5: el empuje depende de con qué pegás (kiai, hoja pesada)
  if (e.kind === 'bestia' && !bestiaRecibe(e, dir, aim)) return;   // guardia o trampa (46-bestiario.js)
  // el kiai (33 de ki) atraviesa guardias y corazas; los jefes que lo leen (parada.kiai) reaccionan a él
  if (e.kind === 'jefe' && e.parada && (!kiai || e.parada.kiai) && e.parada(e, dir, kiai ? 'kiai' : aim) === false) return;   // golpe firma que para (49b-jefes-firmas.js)
  // hoja pesada (45-omamori.js) y espada de hierro de estrella (63-personajes-zonas.js)
  if (e.kind === 'jefe') { if (e.t0 !== undefined && clock - e.t0 < 2.2) e.recientes = (e.recientes || 0) + 1; else { e.t0 = clock; e.recientes = 1; } }   // golpes seguidos (el Capitán los castiga)
  e.hp -= (om('hoja') ? 2 : 1) + (save.flags['espada:estrella'] ? 1 : 0); e.hurt = 0.2;   // hoja pesada: doble (45-omamori.js)
  const remate = !kiai && !e.remateHecho && enVentana(e);
  const coraza = e.sinKi && e.sinKi(e);
  hitstop = Math.max(hitstop, e.hp <= 0 ? .1 : coraza ? .025 : .05);   // r6 ítem 5: 3 cuadros el tajo común, 6 el que mata (antes 2 y 4: recibir daño pesaba 4-5 veces más que pegar)
  // la coraza suena a metal (tink, sin grave); el remate y el que mata tienen su propio sonido (no se apilan con 'hit')
  if (coraza) sfx('hit:coraza'); else if (!remate && e.hp > 0) sfx('hit');
  if (remate) {   // un cuadro más de congelado, empujón largo y un trazo grande: castigaste el error
    e.remateHecho = true; hitstop = Math.max(hitstop, e.hp <= 0 ? .09 : .06); shake = Math.max(shake, .14); sfx('remate');
    strokes.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, ang: dir > 0 ? -.2 : Math.PI + .2, len: 40, t: .3, max: .3, w: 2.6 });
  }
  if (e.kind === 'ashi') {
    if (e.st === 'wind' || e.st === 'barre' || e.st === 'alza') { }   // en el aviso aguanta clavado: pegarle ahí es animarse, y no se lo saca de tu alcance
    else if (remate && e.st === 'recover') { e.kbT = .2; e.kb = dir * 140; e.vy = -70; e.st = 'walk'; e.cd = Math.max(e.cd, .6); e.cortada = false; }   // el remate lo despide: la ventana se cierra con él volando
    else if (e.st === 'recover' || e.st === 'lunge' || e.st === 'aturdido') { }   // clavado o aturdido por el kiai: recibe sin moverse (la ventana de castigo)
    else { e.kbT = remate ? .16 : 0.1; e.kb = dir * (remate ? 140 : 100) * fuerzaTajo; e.vy = aim === 'up' ? -200 : aim === 'down' ? 60 : -90; if (e.st !== 'gira') { e.st = 'walk'; e.cd = Math.max(e.cd, .5); } }
  }
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  burst(cx, cy, 5, [C.washi, e.kind === 'oni' ? C.oni : C.ashiHi], 120);
  inkSpray(cx, cy, 9, aim === 'side' || !aim ? dir : 0, 170, e.kind === 'ashi', remate);
  strokes.push({ x: cx, y: cy, ang: aim === 'up' ? -1.4 : aim === 'down' ? 1.4 : (dir > 0 ? -.35 : Math.PI + .35), len: 26, t: .22, max: .22, w: 1.6 });
  if (remate && e.kind === 'bestia' && !e.def.firme) { e.kbT = .16; e.kb = dir * 140; }
  if (e.kind === 'oni' && e.st !== 'embiste') { e.retT = .25; e.rvx = dir * 160; }   // embistiendo tiene coraza: no se corta ni retrocede   // el tajo lo empuja 40 px (el aviso sigue: embiste desde más lejos)
  if (e.hp <= 0) matarEnemigo(e, dir);
}
const CADAVER_T = 3.2;
function matarEnemigo(e, dir) {
  const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
  if (e.sid && !e.invocado && e.kind !== 'jefe') ((save.muertos ||= {})[cur.key] ||= []).push(e.sid);   // no reaparece hasta descansar o morir
  {
    e.alive = false; sfx('kill'); if (e.kind === 'jefe' || (e.def && e.def.firme)) flashT = 0.1; shake = Math.max(shake, 0.16);   // el destello de pantalla, sólo para los grandes
    const vuela = e.kind === 'oni';
    const dura = vuela ? .6 : e.kind === 'jefe' ? 1.2 : (typeof embo !== 'undefined' && embo) ? 1.2 : CADAVER_T;   // en las oleadas se van rápido   // cae, queda arrodillado y se disuelve en tinta
    corpses.push({ e: Object.assign({}, e), t: dura, max: dura, vx: dir * 70, vy: e.kind === 'jefe' ? 0 : -60, dir, piso: false });
    inkSpray(cx, cy, 26, 0, 230, e.kind === 'ashi', true);
    strokes.push({ x: cx, y: cy, ang: (dir > 0 ? -.55 : Math.PI + .55), len: 48, t: .5, max: .5, w: 3.2, kill: 1 });
    burst(cx, cy, 10, e.kind === 'oni' ? [C.oni, C.oniHi, C.washi] : [C.shu, C.washi], 170);
    if (vuela) for (let i = 0; i < 3; i++) particles.push({ x: cx, y: cy, vx: (i - 1) * 50 + dir * 20, vy: -90 - i * 15, life: 1.1, max: 1.1, c: C.oniHi, s: 1.8, g: 260, a: 1 });   // tres brasas que caen
    const mon = e.def ? e.def.mon : MON_POR[e.kind];
    if (mon && mon[1] > 0) soltarMon(cx, cy, mon, om('gato') ? 1.5 : 1);   // 43-moneda.js
    bajaParaArroz();   // 45-omamori.js
  }
}
// los pinchos (^) también lastiman a los enemigos: 3 de daño por toque, con medio segundo de respiro
function pinchosEnemigo(e, dt) {
  if ((e.pinchoT = (e.pinchoT || 0) - dt) > 0 || e.kind === 'jefe') return;
  const t0 = Math.floor(e.x / TILE), t1 = Math.floor((e.x + e.w - 1) / TILE), y0 = Math.floor(e.y / TILE), y1 = Math.floor((e.y + e.h - 1) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = t0; tx <= t1; tx++) {
    if (tileAt(tx, ty) !== '^' || !overlap(e, { x: tx * TILE + 2, y: ty * TILE + 8, w: 12, h: 8 })) continue;
    e.pinchoT = .5; e.hp -= 3; e.hurt = .2; sfx('e:pincho');
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    burst(cx, cy, 6, [C.shu, C.washi], 120); inkSpray(cx, cy, 10, 0, 160, true);
    if (e.kind === 'ashi') { e.vy = -160; e.kbT = .12; e.kb = -e.dir * 90; }
    else if (e.vy !== undefined && !e.vuela) e.vy = Math.min(e.vy, -140);
    if (e.hp <= 0) matarEnemigo(e, e.dir || 1);
    return;
  }
}
const ASHI_ALZA_AVISO = .3, ASHI_ALZA_GOLPE = .12;
const spearBox = e => ({ x: e.dir > 0 ? e.x + e.w : e.x - 9, y: e.y + 6, w: 9, h: 3 });

function updateEnemies(dt) {
  for (const e of enemies) {
    if (!e.alive) continue;
    if (e.remateHecho && !enVentana(e)) e.remateHecho = false;
    if (e.kind === 'jefe') continue;   // los jefes se mueven en 42-jefes.js
    e.hurt -= dt; e.anim += dt;
    if (e.kind === 'bestia') { const st0 = e.st; actualizarBestia(e, dt * ritmoBestia(e)); if (e.st === 'prepara' && st0 !== 'prepara' && !e.def.sfxPrep) sfx('aviso:' + e.def.tipo, (e.x + e.w / 2 - p.x - p.w / 2) / 160); if (e.alive) pinchosEnemigo(e, dt); continue; }   // 46-bestiario.js · ritmo: 66-ritmo.js
    if (e.kind === 'oni') {
      // onibi: flota → titila 0,5 s (aviso) → embiste recto 60 px (sólo ahí lastima) → chisporrotea 0,6 s (la ventana)
      const ox = p.x + p.w / 2 - (e.x + e.w / 2), oy = p.y + p.h / 2 - (e.y + e.h / 2), od = Math.hypot(ox, oy) || 1;
      const libre = (x, y) => !isSolid(Math.floor(x / TILE), Math.floor(y / TILE));
      e.st = e.st || 'flota'; e.cd = (e.cd || 0) - dt; e.stT = (e.stT || 0) - dt;
      if (e.retT > 0) {   // le pegaste: retrocede 40 px
        e.retT -= dt; const nx = e.x + e.rvx * dt;
        if (libre(nx + e.w / 2 + Math.sign(e.rvx) * 6, e.y + e.h / 2)) e.x = nx;
        e.baseY = e.y;
      } else if (e.st === 'titila') {
        if (Math.random() < .7) particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, life: .2, max: .2, c: '#fff4d0', s: .9, g: 0, a: 1 });
        if (e.stT <= 0 && !e.fintaOni && Math.random() < .3 && respawnT <= 0) { e.fintaOni = true; e.stT = .4; e.y -= 3; sfx('aviso:oni'); }   // r9 ítem 12: a veces titila dos veces (el segundo, más corto: no embiste al primer destello)
        else if (e.stT <= 0) {   // se lanza a donde vas a estar (te anticipa 0,25 s) y sigue hasta pasarte
          e.fintaOni = false;
          const tx = p.x + p.w / 2 + p.vx * .25 - (e.x + e.w / 2), ty = p.y + p.h / 2 - (e.y + e.h / 2), td = Math.hypot(tx, ty) || 1;
          e.ex = tx / td; e.ey = ty / td; e.dir = Math.sign(tx) || e.dir;
          e.st = 'embiste'; e.stT = Math.min(1, (td + 22) / 120); sfx('oni:lanza');
        }
      } else if (e.st === 'embiste') {
        const vx = e.ex * 120, vy = e.ey * 120, cx = e.x + e.w / 2, cy = e.y + e.h / 2;
        if (!libre(cx + vx * dt + Math.sign(vx) * 6, cy) || !libre(cx, cy + vy * dt + Math.sign(vy) * 6)) e.stT = 0;
        else { e.x += vx * dt; e.y += vy * dt; }
        if (Math.random() < .8) particles.push({ x: e.x + 3 + Math.random() * 4, y: e.y + e.h / 2, vx: -vx * .3, vy: -vy * .3 - 10, life: .35, max: .35, c: C.oni, s: 1.1, g: -10, a: 1 });
        if (e.stT <= 0) { e.st = 'chispa'; e.stT = .6; e.baseY = e.y; }
      } else if (e.st === 'chispa') {   // se apagó de golpe: chisporrotea quieto, es tu momento
        if (Math.random() < .35) particles.push({ x: e.x + e.w / 2 + (Math.random() - .5) * 8, y: e.y + e.h / 2, vx: (Math.random() - .5) * 50, vy: -30 - Math.random() * 40, life: .3, max: .3, c: C.oniHi, s: .7, g: 160, a: 1 });
        if (e.stT <= 0) { e.st = 'flota'; e.cd = 1; e.baseY = e.y; e.anim = 0; }
      } else {
        if (respawnT <= 0 && e.cd <= 0 && od < 80) {   // te vio: se aviva y apunta a donde estás
          e.st = 'titila'; e.stT = .5; e.ex = ox / od; e.ey = oy / od; e.dir = Math.sign(ox) || e.dir; sfx('aviso:oni');
        } else {
          const nx = e.x + e.dir * e.speed * dt;
          const fx = e.dir > 0 ? nx + e.w : nx;
          if (fx < 2 || fx > W - 2 || isSolid(Math.floor(fx / TILE), Math.floor((e.y + e.h / 2) / TILE))) e.dir *= -1; else e.x = nx;
          const ny = e.baseY + Math.sin(e.anim * 2.4) * 12;
          if (!isSolid(Math.floor((e.x + e.w / 2) / TILE), Math.floor((ny + (ny > e.y ? e.h : 0)) / TILE))) e.y = ny;
        }
        if (Math.random() < 0.3) particles.push({ x: e.x + 3 + Math.random() * 4, y: e.y + e.h - 2, vx: 0, vy: -20, life: 0.45, max: 0.45, c: C.oni, s: 0.9, g: -20, a: 1 });
      }
      continue;
    }
    e.cd -= dt; e.noViene = Math.max(0, (e.noViene || 0) - dt);
    const dx = (p.x + p.w / 2) - (e.x + e.w / 2), dy = (p.y + p.h / 2) - (e.y + e.h / 2);
    // contra el que rebota encima (caminando, clavado o estirado): si estás sobre él 0,2 s, se agacha y alza la lanza
    if (e.kbT <= 0) e.encima = (e.st === 'walk' || e.st === 'recover' || e.st === 'lunge') && Math.abs(dx) < 16 && dy < -14 && dy > -70 && techoLibre(e, p.y + p.h) ? (e.encima || 0) + dt : 0;
    if (e.kbT > 0) { e.kbT -= dt; e.vx = e.kb; }
    else if (e.st === 'recover' && e.encima > .2 && respawnT <= 0) { e.encima = 0; e.st = 'alza'; e.stT = .2 + ASHI_ALZA_GOLPE; e.vx = 0; e.cortada = false; sfx('aviso:ashi:alza', dx / -160); }   // desde la ventana, aviso más corto
    else if (e.st === 'walk') {
      e.vx = e.dir * e.speed;
      if (e.encima > .2 && respawnT <= 0) { e.encima = 0; e.st = 'alza'; e.stT = ASHI_ALZA_AVISO + ASHI_ALZA_GOLPE; e.vx = 0; sfx('aviso:ashi:alza', dx / -160); }
      e.ultGira = Math.max(0, (e.ultGira || 0) - dt);   // r10 ítem 3: tras girar, 1 s sin girar de nuevo (antes giraba cada 16 cuadros y parecía un fallo)
      const brincable = Math.abs(dx) >= 52 && Math.abs(dx) < 100 && !e.brincoAntes;
      if (!brincable) e.rollB = undefined; else if (e.rollB === undefined) e.rollB = Math.random() < .28;   // 28 % de las veces que lo ve a 52-100 px, brinca (sin esperar 1,2 s)
      const atras = Math.sign(dx) === -e.dir && Math.abs(dx) < 24 && Math.abs(dy) < 18 && e.cd < .8 && e.ultGira <= 0;   // (no gira dos veces seguidas)
      // te quedaste atrás suyo más lejos: lo nota a los 0,7 s y se da vuelta igual (no se va caminando para siempre)
      e.detras = Math.sign(dx) === -e.dir && Math.abs(dx) < 110 && Math.abs(dy) < 40 ? (e.detras || 0) + dt : 0;
      if ((atras || e.detras > .7) && respawnT <= 0 && e.ultGira <= 0) { e.detras = 0; e.ultGira = 1; e.st = 'gira'; e.stT = .22; e.vx = 0; }   // te siente atrás: se da vuelta con la lanza en alto
      else if (e.cd <= 0 && respawnT <= 0 && Math.sign(dx) === e.dir && Math.abs(dy) < 18) {
        if (Math.abs(dx) < 20) { e.st = 'barre'; e.stT = .45; sfx('aviso:ashi:barre', dx / -160); }   // pegado: barrido bajo (se esquiva saltando)
        else if (Math.abs(dx) < 50 || e.lejos > 1.2 || (brincable && e.rollB)) { e.largo = Math.abs(dx) >= 50; e.lejos = 0; e.brinca = brincable && (e.rollB || Math.random() < .4); e.rollB = undefined; e.brincoAntes = e.brinca; e.st = 'wind'; e.stT = Math.abs(dx) > 40 ? .75 : .6;   // de lejos, aviso más largo: saltarlo llega a cortarlo
        e.objX = p.x + p.w / 2; e.ladoW = Math.sign(dx); sfx('aviso:ashi', dx / -160); }
      }
      // te quedás a media distancia mirándolo: después de 1,2 s ataca igual (estocada larga)
      e.lejos = Math.sign(dx) === e.dir && Math.abs(dx) >= 40 && Math.abs(dx) < 90 && Math.abs(dy) < 18 ? (e.lejos || 0) + dt : 0;
    } else if (e.st === 'gira') {
      e.vx = 0; e.stT -= dt; if (e.stT <= 0) { e.dir *= -1; e.st = 'walk'; e.cd = .35; }
    } else if (e.st === 'barre') {   // se agacha (aviso) y barre a ras del piso
      e.vx = 0; e.stT -= dt;
      if (e.stT < .15 && e.stT > 0) e.golpe = { x: e.dir > 0 ? e.x + 4 : e.x - 16, y: e.y + e.h - 5, w: e.w + 12, h: 5 };
      if (e.stT <= 0) { e.golpe = null; e.st = 'recover'; e.stT = .4; }
    } else if (e.st === 'paso') {   // sale de su ventana con un paso atrás: no te arrolla
      e.vx = -e.dir * 60; e.stT -= dt; if (e.stT <= 0) { e.st = 'walk'; e.vx = 0; }
    } else if (e.st === 'wind') {   // echa la lanza atrás: el aviso (largo, para leerlo); no se lo interrumpe
      e.vx = 0; e.stT -= dt;
      if (Math.sign(dx) === -e.ladoW && Math.abs(dx) > 4) { e.dir *= -1; e.st = 'recover'; e.stT = .85; e.vx = 0; e.cortada = true; }   // lo saltaste en el aviso: se le corta la estocada, gira y queda expuesto
      else if (e.stT <= 0 && !e.demora && Math.random() < .25 && respawnT <= 0) { e.demora = true; e.stT = .4; }   // r6 ítem 7: a veces retiene la estocada .4 s más (no siempre sale a tiempo: leer, no contar)
      else if (e.stT <= 0 && e.brinca) {   // r9 ítem 12: tercer patrón — brinca y clava la lanza hacia abajo al caer (se lo esquiva quedándose quieto o pasando por debajo)
        e.demora = false; e.brinca = false; e.salto = true; e.st = 'lunge'; e.stT = .6; e.x0 = e.x; e.vy = -250; e.vx = e.dir * Math.max(80, Math.min(170, Math.abs(dx) / .36)); e.onGround = false; sfx('e:salto');
      }
      else if (e.stT <= 0) { e.demora = false; e.st = 'lunge'; e.stT = e.largo ? .5 : .26; e.x0 = e.x; sfx('e:estocada'); }
    } else if (e.st === 'lunge' && e.salto) {   // el brinco: la punta golpea sólo bajando
      e.stT -= dt;
      e.golpe = e.vy > 30 ? { x: e.dir > 0 ? e.x + e.w - 3 : e.x - 9, y: e.y + e.h - 6, w: 12, h: 12 } : null;
      if ((e.onGround && e.vy >= 0 && e.stT < .5) || e.stT <= 0) { e.salto = false; e.golpe = null; e.st = 'recover'; e.stT = 1.0; e.vx = 0; if (e.onGround) { sfx('e:pisa'); dust(e.x + e.w / 2, e.y + e.h, 4); } }
    } else if (e.st === 'lunge') {   // estocada que llega (≈ 2,7 tiles)
      e.vx = e.dir * 170; e.stT -= dt;
      // estocada con destino: la punta llega a 6 px de donde estabas al avisar (como mucho 44 px; 80 la larga)
      const punta = e.dir > 0 ? e.x + e.w + 9 : e.x - 9, recorrido = Math.abs(e.x - e.x0);
      if (e.stT <= 0 || (punta - (e.objX + e.dir * 6)) * e.dir >= 0 || recorrido >= (e.largo ? 80 : 44)) {
        // retrocediste: la punta no te encontró y vas más de 30 px adelante → se pasa de largo derrapando y queda expuesto
        if (dx * e.dir > 30) { e.st = 'derrape'; e.vx = e.dir * 170; }   // también la larga: de lejos la ventana existe (hasta ~100 px)
        else { e.st = 'recover'; e.stT = 0.9; e.vx = 0; }
      }
    } else if (e.st === 'derrape') {
      e.vx = approach(e.vx, 0, 300 * dt);
      if (Math.abs(e.x - e.x0) >= (e.largo ? 100 : 70) || Math.abs(e.vx) < 10) { e.st = 'recover'; e.stT = 1.1; e.vx = 0; }
    } else if (e.st === 'alza') {
      e.vx = 0; e.stT -= dt;
      if (e.stT <= ASHI_ALZA_GOLPE && e.stT > 0) { if (!e.alzo) { e.alzo = true; sfx('e:salto'); } const alto = alzaAlto(e); e.golpe = { x: e.x - 2, y: e.y - alto, w: e.w + 4, h: alto }; }
      if (e.stT <= 0) { e.golpe = null; e.alzo = false; e.st = 'recover'; e.stT = .6; }   // queda estirado: la ventana
    } else if (e.st === 'aturdido') {   // el kiai le rompió la guardia
      e.vx = 0; e.stT -= dt; if (e.stT <= 0) { e.st = 'walk'; e.cd = .6; }
    } else if (e.st === 'recover') {   // queda clavado con la lanza estirada: la ventana para castigarlo
      e.vx = approach(e.vx, 0, 600 * dt); e.stT -= dt; if (e.stT <= 0) { e.cd = 1.2; e.cortada = false; e.noViene = .3; if (Math.abs(dx) < 14) { e.st = 'paso'; e.stT = .15; } else e.st = 'walk'; }
    }
    e.vy = Math.min(e.vy + GRAV_E * dt, MAX_FALL);
    const hitWall = moveX(e, e.vx * dt, false);
    if (hitWall && (e.st === 'walk' || e.st === 'lunge') && e.kbT <= 0 && Math.abs(dx) < 160) saltaEscalon(e, Math.sign(e.vx));
    moveY(e, e.vy * dt);
    e.x = Math.max(0, Math.min(W - e.w, e.x));
    pinchosEnemigo(e, dt); if (!e.alive) continue;
    if (e.kbT <= 0 && e.onGround && e.st !== 'wind' && e.st !== 'recover') {
      const fx = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
      if (hitWall || fx < 0 || fx > W || !isSolid(Math.floor(fx / TILE), Math.floor((e.y + e.h + 2) / TILE))) {
        if (e.st === 'lunge' || e.st === 'derrape') { e.st = 'recover'; e.stT = .6; e.vx = 0; }   // la estocada termina al borde: queda expuesto, no se da vuelta
        else if (Math.sign(dx) === e.dir && Math.abs(dx) < 90 && Math.abs(dy) < 30) e.vx = 0;   // estás adelante: se planta en el borde, en guardia
        else e.dir *= -1;
      }
    }
  }
  actualizarBalas(dt * RITMO.balas);
}

function combat() {
  if (p.atkT > 0) {
    const hb = attackBox();
    if (om('filo')) {   // filo largo: el tajo llega más lejos (45-omamori.js)
      if (p.atkDir === 'up') { hb.y -= 8; hb.h += 8; } else if (p.atkDir === 'down') hb.h += 8; else { hb.w += 9; if (p.face < 0) hb.x -= 9; }
    }
    for (const e of enemies) {
      if (!e.alive || p.hitSet.has(e) || !overlap(hb, e)) continue;
      p.hitSet.add(e); const hpAntes = e.hp, remAntes = e.remateHecho; damageEnemy(e, p.face, p.atkDir);
      const fueRemate = !remAntes && e.remateHecho;
      if (e.hp < hpAntes && !(e.sinKi && e.sinKi(e)) && (!e.invocado || e.kind === 'jefe')) ganarKi(KI_GOLPE + (CASTIGO.includes(e.st) || e.st === 'pausa' ? 5 : 0));   // castigar en la ventana paga más ki   // 08c-ki.js (las criaturas invocadas no dan ki)
      if (p.atkDir === 'down') { if (!p.pogoDone) pogo(); }
      else if (p.atkDir === 'side') {   // retroceso al pegar (como HK): chico, para poder encadenar 2-3 tajos
        if (!p.recoil) { p.recoil = true; p.vx = -p.face * (fueRemate ? 140 : p.onGround ? 110 : 90); p.recoilT = fueRemate ? .08 : .07; }   // el remate te empuja un poco más: se siente el golpe
        if (!p.onGround && !p.saltoTajo) { p.saltoTajo = true; p.vy = Math.min(p.vy, -40); }   // un respiro en el aire, una vez por salto
      }
    }
    if (p.atkDir === 'down' && !p.pogoDone) {   // rebote sobre estacas
      for (let ty = Math.floor(hb.y / TILE); ty <= Math.floor((hb.y + hb.h) / TILE) && !p.pogoDone; ty++)
        for (let tx = Math.floor(hb.x / TILE); tx <= Math.floor((hb.x + hb.w) / TILE); tx++)
          if (tileAt(tx, ty) === '^' && overlap(hb, { x: tx * TILE + 1, y: ty * TILE + 5, w: 14, h: 11 })) {
            pogo(); hitstop = 0.04;
            for (let i = 0; i < 8; i++) particles.push({ x: p.x + 5 + (Math.random() - .5) * 8, y: ty * TILE + 6, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 80, life: .3, max: .3, c: i % 2 ? '#fff4d0' : C.kin, s: .8, g: 400, a: 1 });
            break;
          }
    }
    hitWalls(hb);
    for (const lv of levers) if (!lv.on && !p.hitSet.has(lv) && overlap(hb, lv)) { p.hitSet.add(lv); pullLever(lv); }
    const deco = cur.deco;   // pasto que se corta, faroles que se golpean
    for (const tf of deco.tufts) if (!tf.cut && overlap(hb, { x: tf.x - 3, y: tf.y - 6, w: 6, h: 6 })) {
      tf.cut = true;
      for (let i = 0; i < 5; i++) particles.push({ x: tf.x, y: tf.y - 3, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 70, life: .6, max: .6, c: Math.random() < .5 ? TH[cur.theme].top : TH[cur.theme].topHi, s: .8, g: 350, leaf: 1 });
    }
    tocarHito(hb);   // la campana del campanario suena a tajos (21f-hitos.js)
    for (const hg of deco.hangs) if (overlap(hb, { x: hg.x - 3, y: hg.y + hg.len - 4, w: 6, h: 8 }) && !p.hitSet.has(hg)) { p.hitSet.add(hg); hg.angV += p.face * 3.2; }
  }
  // el impulso ya no corta enemigos ni te hace invulnerable: es para moverse (y cortar barricadas de bambú)
  if (p.inv <= 0) {
    for (const e of enemies) {
      if (!e.alive || e.oculto) continue;
      const castigo = CASTIGO.includes(e.st);
      let cuerpo = false;
      if (e.kind === 'oni') { if (e.st === 'embiste' && overlap(p, e)) { hurtPlayer(e.x + e.w / 2); break; } continue; }   // el onibi sólo lastima embistiendo
      if (castigo && e.kind !== 'jefe' && overlap(p, e)) moveX(e, -(Math.sign((p.x + p.w / 2) - (e.x + e.w / 2)) || 1) * 1.5, false);   // clavado y encimado: se corre 1,5 px por cuadro
      if (!castigo && overlap(p, e)) {
        const lado = Math.sign((p.x + p.w / 2) - (e.x + e.w / 2)) || 1, viene = (e.vx || 0) * lado > (e.st === 'derrape' ? 120 : 15) && !(e.noViene > 0);   // recién salido de su ventana no te arrolla
        e.solape = (e.solape || 0) + 1 / 60;
        const quieto = (PASIVO.includes(e.st) && !(e.def && e.def.contacto)) || (e.kind === 'jefe' && e.mov && (e.mov.magia || ['invocar', 'disparo', 'lluvia', 'circulo'].includes(e.mov.n)))   // invocar o tirar magia no es atacar con el cuerpo
          || (e.st === 'estocada' && p.y + p.h < e.y + e.h - 12);   // le saltaste la estocada: pasa por debajo
        const saltada = e.st === 'estocada' && (e.saltada || p.y + p.h < e.y + e.h - 12);
        const jefeQuieto = e.kind === 'jefe' && ['grito', 'guardia', 'pausa', 'base', 'amago', 'barrido-carga', 'estocada-carga', 'empujon-carga'].includes(e.st);   // un jefe que grita, guarda, descansa o carga clavado nunca lastima por solape (caer encima después de saltarle la estocada no es un golpe)
        if (!saltada && !jefeQuieto && (!quieto || viene || e.solape > .15)) cuerpo = true;
        else { const x0 = p.x; empujarJugador(lado * 180 / 60); if (Math.abs(p.x - x0) < .05) { moveX(e, -lado * 3, false); e.solape = 0; } }   // encajado contra una pared: se corre el enemigo   // te corre sin lastimar: en 0,15 s te saca de encima (los anchos suman ~22 px)
      } else e.solape = 0;
      if (cuerpo || (e.kind === 'ashi' && e.st === 'lunge' && overlap(p, spearBox(e))) || (e.golpe && overlap(p, e.golpe)) || (e.ondas && e.ondas.some(o => overlap(p, o)))) { e.acerto = true; hurtPlayer(e.x + e.w / 2); break; }
    }
  }
}

function hazards() {
  const x0 = Math.floor(p.x / TILE), x1 = Math.floor((p.x + p.w - 0.01) / TILE);
  const y0 = Math.floor(p.y / TILE), y1 = Math.floor((p.y + p.h - 0.01) / TILE);
  let touching = false, agua = false;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (tileAt(tx, ty) === '^' && overlap(p, { x: tx * TILE + 2, y: ty * TILE + 8, w: 12, h: 8 })) touching = true;
    if (tileAt(tx, ty) === 'W' && !save.abilities.kappa && overlap(p, { x: tx * TILE + 3, y: ty * TILE + 5, w: 10, h: 11 })) agua = true;   // agua honda: sin el Aliento de kappa, te arrastra
  }
  if (touching && p.justPogo > 0) touching = false;   // rebote justo a tiempo: no lastima
  if (touching && dios.inv) touching = false;   // modo dios (65-dios.js)
  if (agua && !touching && respawnT <= 0) {   // el agua no lastima: te hunde y la corriente te devuelve a la orilla (sin perder máscara)
    sfx('chapuzon'); p.vx *= .2; p.vy = Math.min(p.vy, 60);
    for (let i = 0; i < 16; i++) particles.push({ x: p.x + p.w / 2 + (Math.random() - .5) * 12, y: p.y + p.h / 2, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 110, life: .6, max: .6, c: i % 3 ? 'rgba(200,235,255,.9)' : '#ffffff', s: 1, g: 320, a: 1 });
    respawnT = 0.45; respawnKind = 'agua';
    return;
  }
  if (touching) {
    p.hp--; shake = 0.3; hitstop = 0.18; p.danoT = .45; sfx('hurt'); burst(p.x + 5, p.y + 10, 10, [C.shu, C.washi], 140);
    if (p.hp <= 0) die(); else { respawnT = 0.45; respawnKind = 'safe'; }
    return;
  }
  if (p.onGround && p.knockT <= 0 && !peligroCerca(p.x + p.w / 2, p.y + p.h)) p.lastSafe = { x: p.x, y: p.y };   // no reaparecer al borde de pinchos
}
// ¿hay roca entre la cabeza del ashigaru y esa altura? (la alza no atraviesa plataformas)
function techoLibre(e, hastaY) {
  const tx = Math.floor((e.x + e.w / 2) / TILE);
  for (let y = e.y - 1; y > hastaY; y -= 4) if (isSolid(tx, Math.floor(y / TILE))) return false;
  return true;
}
// la caja de la alza: 40 px hacia arriba, cortada en el primer tile macizo
function alzaAlto(e) {
  const tx = Math.floor((e.x + e.w / 2) / TILE);
  for (let h = 2; h <= 40; h += 2) if (isSolid(tx, Math.floor((e.y - h) / TILE))) return h - 2;
  return 40;
}
// ¿hay pinchos o agua honda a menos de un tile y medio de este punto de los pies? (para lastSafe y los empujones)
function peligroCerca(x, piesY, margen = 22) {
  // la fila de abajo de los pies y también la de los pies (pinchos apoyados sobre el piso, como en el fondo del pozo seco)
  const ty = Math.floor((piesY + 2) / TILE), tyP = Math.floor((piesY - 2) / TILE);
  for (const dx of [-margen, 0, margen]) for (const fy of [ty, tyP]) { const c = tileAt(Math.floor((x + dx) / TILE), fy); if (c === '^' || (c === 'W' && !save.abilities.kappa && fy === ty)) return true; }
  return false;
}
// empujón de viento o succión: respeta paredes y no te tira a los pinchos
function empujarJugador(dx) {
  if (p.inv > 0 || respawnT > 0) return;
  const nx = p.x + p.w / 2 + dx + Math.sign(dx) * 8;
  if (p.onGround && peligroCerca(nx, p.y + p.h, 0)) return;
  moveX(p, dx, false);
}

function interactions() {
  let atAny = false;
  for (const s of shrines) {
    if (!overlap(p, s.box)) continue;
    atAny = true;
    if (!p.atShrine) {
      save.shrine = { room: cur.key, tx: s.tx, ty: s.ty };
      p.hp = p.maxHp; writeSave(); sfx('save');
      burst(s.tx * TILE + 8, s.ty * TILE + 4, 14, [C.kin, C.washi], 90, -60);
      showBanner('灯', 'Linterna encendida', enemigosVuelven() ? 'Descansaste: vida restaurada y los enemigos vuelven.' : 'Progreso guardado. Vida restaurada.', 2.6);
    }
  }
  p.atShrine = atAny;
  for (const k of pickups) {
    if (k.taken || !overlap(p, k)) continue;
    k.taken = true; save.got.push(k.id);
    burst(k.x + 6, k.y + 6, 22, [C.washi, C.kin, C.shu], 150, 0);
    const touch = document.documentElement.classList.contains('touch');
    if (k.t === 'D') {
      save.abilities.double = true; sfx('pick');
      showBanner('鶴', 'Salto de grulla', touch ? 'Tocá Saltar otra vez en el aire.' : 'Pulsá saltar otra vez en el aire.', 4);
    } else if (k.t === 'H') {
      save.abilities.dash = true; sfx('pick'); updatePadLocks();
      showBanner('居', 'Impulso iai', (touch ? 'Tocá Impulso para desenvainar y lanzarte.' : 'Pulsá ' + tecla('dash') + ' para desenvainar y lanzarte.') + ' Corta barricadas de bambú (a los enemigos no les hace nada: es para moverse y esquivar).', 4.8);
    } else if (k.t === 'M') {
      if (darFragmento()) correrEscena(escenaRecuerdo, save.frags / 4 - 1);
    } else if (k.t === 'R') { sfx('pick'); win(); }
    writeSave();
  }
  pickups = pickups.filter(k => !k.taken);
  interaccionesNPC();   // hablar con NPCs y disparadores de escena (41-personajes.js)
  interaccionLinterna();   // ↑ en la linterna: amuletos (45-omamori.js)
}

// un fragmento de máscara (del mundo o comprado). Devuelve true si completó una máscara (toca recuerdo).
function darFragmento() {
  save.frags = (save.frags || 0) + 1; sfx('pick');
  const n = save.frags % 4;
  if (n === 0) { p.maxHp = maxHpFor(save); p.hp = p.maxHp; showBanner('面', 'Máscara completa', 'Tu vida máxima aumentó en una máscara.', 3.6); return true; }
  showBanner('面', 'Fragmento de máscara', `${n} de 4. Juntá cuatro para tener una máscara más.`, 3.2);
  return false;
}
function showBanner(kanji, title, sub, t) { banner = { kanji, title, sub, t, max: t }; }
