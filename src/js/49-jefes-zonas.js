/* ---------- Minijefes y jefes de las zonas (jefe genérico por datos) ----------
   jefeG(id, d) registra JEFES[id] y la escena «jefe-<id>» (objeto escena en la sala del jefe; mundo.py lo pone).
   d = { nombre, kanji, sub, hp, w, h, mueve: 'suelo'|'vuela'|'fijo', vel, dist, altura, saltoV, luz,
         golpes: [movimientos], golpes2: [los que suma en la fase 2], f2 (más rápido en fase 2),
         frase, adios (diálogo), quien (NPC que habla), dibujar(g, e, t, pose) }
   La arena se cierra en todas las bocas de la sala. Fase 2 a media vida: grita, va más rápido y suma golpes.
   Movimientos (M): tajo, barrido, embestida, salto (ondas al caer), onda (golpe al piso), disparo (abanico o
   ráfaga), lluvia (cae del techo), circulo (anillo), invocar (bestias del bestiario), picada, teleporte (humo +
   tajo por la espalda), chorro (fuego o agua al frente). Los proyectiles son los del bestiario: se cortan.
   Al ganar: la habilidad de la sala (propiedad «habilidad», salvo iai/grulla que son pergaminos), se abren los
   portones del borde (p. ej. el de la Muralla) y mon. Dibujos PROVISORIOS (procedurales). */
const HAB_INFO = {
  yamori: ['壁', 'Paso de yamori', 'Contra una pared en el aire: ↑ trepa, saltar se impulsa al otro lado.'],
  kappa: ['河', 'Aliento de kappa', 'El agua honda ya no te arrastra; adentro, saltar te hace nadar hacia arriba.'],
  kaginawa: ['鉤', 'Kaginawa', 'F cerca de una argolla: el garfio te tira hacia ella y te lanza.'],
  tengu: ['扇', 'Abanico del tengu', 'Mantené saltar en el aire para planear; en las corrientes, subís.'],
  sombra: ['影', 'Paso de sombra', 'El impulso atraviesa la tinta negra.'],
  embestida: ['鉄', 'Embestida de hierro', 'Impulso apretando ↓: una carga larga que rompe el cristal de hielo y los muros frágiles.'],
  shakuhachi: ['尺', 'Flauta del maestro', 'Mantené la tecla de flauta y tocá con las flechas: ← 商 ↑ 角 → 徵 ↓ 羽. Los sellos de papel escuchan.'],
  ceniza: ['灰', 'Cuerpo de ceniza', 'Las brasas no te queman y el calor no te drena.'],
};

function jefeG(id, d) {
  d = Object.assign({ w: 18, h: 22, hp: 20, mueve: 'suelo', vel: 50, dist: 50, altura: 60, saltoV: 460, f2: 1.35, golpes: [], golpes2: [], ondaRgb: '255,140,60' }, d);
  if (!d.quien && d.frase) { NPCS[id] = { nombre: d.nombre, kanji: d.kanji, color: d.color || C.shu, alto: 22, soloDialogo: true }; d.quien = id; }
  JEFES[id] = { nombre: d.nombre, kanji: d.kanji, sub: d.sub, color: d.color, disparador: 'jefe-' + id, arena: [], g: d,
    crear(x, y) {
      return { kind: 'jefe', id, x: x - d.w / 2, y: y - d.h, w: d.w, h: d.h, vx: 0, vy: 0, dir: -1, hp: d.hp, max: d.hp, hurt: 0, alive: true,
        anim: 0, st: 'cae', stT: 0, cd: 1, fase: 1, onGround: false, golpe: null, ondas: [], mov: null, enAire: false };
    },
    update(e, dt, activo) { actualizarJefeG(e, d, dt, activo); },
    draw(g, e, t, mono) { dibujarJefeG(g, e, d, t, mono); },
    *victoria(E, j) { yield* victoriaJefeG(E, j, d); },
  };
  ESCENAS['jefe-' + id] = function* (E) { yield* escenaJefeG(E, id, d); };
}

// ---------------- arena y portones ----------------
// el piso más bajo de la sala bajo x (los pies), con aire libre encima para caer 2 tiles a la vista (no sobre una isla)
function pisoBajo(x, w = 16) {
  const c0 = Math.floor((x - w / 2) / TILE), c1 = Math.floor((x + w / 2 - 1) / TILE);
  const libre = ty => { for (let c = c0; c <= c1; c++) if (isSolid(c, ty)) return false; return true; };
  for (let ty = ROWS - 2; ty > 2; ty--) if (libre(ty) && !libre(ty + 1) && libre(ty - 1) && libre(ty - 2)) return (ty + 1) * TILE;
  return H - TILE;
}
function arenaDeSala() {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (const x of [0, COLS - 1]) if (/[.W]/.test(cur.grid[y][x])) out.push([x, y, y]);
  for (let x = 1; x < COLS - 1; x++) for (const y of [0, ROWS - 1]) if (/[.W]/.test(cur.grid[y][x])) out.push([x, y, y]);
  return out;
}
function abrirBordeG(room) {
  let n = 0;
  for (let y = 0; y < room.nr; y++) for (let x = 0; x < room.nc; x++) {
    if ((x === 0 || y === 0 || x === room.nc - 1 || y === room.nr - 1) && room.grid[y][x] === 'G') {
      const c = jefe && jefe.celdas.find(q => q[0] === x && q[1] === y);   // devolver el agua donde había agua
      room.grid[y][x] = c && c[2] || '.'; n++;
    }
  }
  if (n && room.art) room.art.terrain = null;
  return n;
}
function prepararSalaJefe(room) {
  const z = (room.objs || []).find(o => o.t === 'escena' && o.id.startsWith('jefe-'));
  if (z && save.flags['jefe:' + z.id.slice(5)]) abrirBordeG(room);
}

// ---------------- escena de presentación y victoria ----------------
function* escenaJefeG(E, id, d) {
  if (typeof TEXTOS_JEFE !== 'undefined' && TEXTOS_JEFE[id]) d = Object.assign({}, d, TEXTOS_JEFE[id]);
  if (save.flags['jefe:' + id]) return;
  JEFES[id].arena = arenaDeSala();
  // a media pantalla tuya, hacia el centro de la sala: los dos en cuadro desde el primer momento
  const lado = p.x < W / 2 ? 1 : -1, x = Math.max(TILE * 2, Math.min(W - TILE * 2 - d.w, p.x + p.w / 2 + lado * Math.min(W * .4, VW * .5))), y = d.mueve === 'suelo' ? pisoBajo(x, d.w) - TILE * 2 : d.mueve === 'fijo' ? H - TILE * 2 : Math.max(TILE * 2, p.y + p.h - (d.altura || 60) - d.h);   // los que vuelan, a su altura sobre vos (no al 40 % de la sala: en las salas altas eso es roca)
  const e = empezarJefe(id, x, y);
  if (d.mueve !== 'suelo') e.y = Math.min(e.y, H - 5 * TILE - e.h);
  e.dir = p.x < e.x ? -1 : 1;
  if (save.flags['intento:' + id]) {   // reintento: sólo el nombre, sin cortar el control
    showBanner(d.kanji, d.nombre, d.sub || '', 1.4);
    jefe.activo = true; e.cd = 1; e.st = 'base';
    if (d.alEmpezar) d.alEmpezar(e);
    return;
  }
  save.flags['intento:' + id] = true;
  yield E.franjas(true);
  // entre los dos, con el piso del jefe al ~72 % del alto: las franjas no le tapan los pies ni al ronin
  { const mx = (e.x + e.w / 2 + p.x + p.w / 2) / 2, pie = d.mueve === 'suelo' ? pisoBajo(e.x + e.w / 2, e.w) : e.y + e.h;
    yield E.camara({ x: mx, y: Math.min(H - VH / 2, Math.max(VH / 2, pie - VH * .22)) }, 1.1); }
  yield E.esperar(d.mueve === 'suelo' ? 1.1 : .6);
  e.dir = p.x < e.x ? -1 : 1;
  if (d.frase) yield E.decir(d.quien, d.frase);
  yield E.cartel(d.kanji, d.nombre, d.sub || '');
  yield E.camara(null, .6);
  yield E.franjas(false);
  jefe.activo = true; e.cd = .8; e.st = 'base';
  if (d.alEmpezar) d.alEmpezar(e);
}
function* victoriaJefeG(E, j, d) {
  if (typeof TEXTOS_JEFE !== 'undefined' && TEXTOS_JEFE[j.id]) d = Object.assign({}, d, TEXTOS_JEFE[j.id]);   // textos reescritos por la historia (7x-historia-*.js)
  for (const o of enemies) if (o.invocado && o.alive) { o.alive = false; humoNinja(o.x + o.w / 2, o.y + o.h / 2); }
  balas = [];
  if (d.adios) yield E.decir(d.adiosQuien === undefined ? d.quien : d.adiosQuien, d.adios);
  const hab = cur.ficha && cur.ficha.habilidad;
  if (hab && HAB_INFO[hab] && !save.abilities[hab]) {
    save.abilities[hab] = true; const [k, n, txt] = HAB_INFO[hab];
    yield E.aviso(k, n, txt, 4.4);
  }
  if (abrirBordeG(cur)) yield E.aviso('開', 'Se abrió el portón', 'El camino sigue.', 2.8);
  if (d.alGanar) yield* d.alGanar(E);
}

// ---------------- comportamiento ----------------
function actualizarJefeG(e, d, dt, activo) {
  const f = e.fase === 2 ? d.f2 : 1;
  e.hurt -= dt; e.stT -= dt; e.anim += dt; e.golpe = null;
  for (const o of e.ondas) { o.x += o.vx * dt; o.t -= dt; }
  e.ondas = e.ondas.filter(o => o.t > 0 && o.x > 0 && o.x < W && !isSolid(Math.floor((o.x + o.w / 2) / TILE), Math.floor((o.y + o.h / 2) / TILE)));
  const v = verJugador(e);
  if (activo && e.fase === 1 && e.hp <= e.max / 2) {
    e.fase = 2; e.st = 'grito'; e.stT = 1; e.mov = null; sfx('cap:grito'); shake = .5; flashT = .15;
    inkSpray(e.x + e.w / 2, e.y + e.h / 2, 30, 0, 220, true);
    if (d.alFase2) d.alFase2(e);
  }
  const vuela = d.mueve !== 'suelo';
  switch (e.st) {
    case 'cae': if (vuela || e.onGround) { if (!vuela) { shake = .4; sfx('e:salto'); inkSpray(e.x + e.w / 2, e.y + e.h, 20, 0, 180, false); } e.st = 'base'; } break;
    case 'grito': e.vx *= .8; if (vuela) e.vy *= .8; if (e.stT <= 0) { e.st = 'base'; e.cd = .3; } break;
    case 'base': {
      if (!activo) { e.vx = 0; if (vuela) e.vy = 0; break; }
      e.dir = Math.sign(v.dx) || e.dir;
      if (d.mueve === 'suelo') {
        const ad = Math.abs(v.dx);
        e.vx = ad > d.dist + 12 ? e.dir * d.vel * f : ad < d.dist - 22 ? -e.dir * d.vel * .6 : 0;
      } else if (d.mueve === 'vuela') {
        const tx = p.x + p.w / 2 + (e.x + e.w / 2 < p.x ? -1 : 1) * d.dist - e.w / 2, ty = p.y - d.altura - e.h / 2 + Math.sin(e.anim * 1.7) * 10;
        const lim = d.vel * f * 1.6;
        e.vx += (Math.max(-lim, Math.min(lim, (tx - e.x) * 1.4)) - e.vx) * Math.min(1, dt * 2);
        e.vy += (Math.max(-lim, Math.min(lim, (ty - e.y) * 1.4)) - e.vy) * Math.min(1, dt * 2);
      } else { e.vx = 0; e.vy = (e.y0f === undefined ? 0 : (e.y0f + Math.sin(e.anim) * 4 - e.y) * 2); }
      e.cd -= dt;
      if (e.cd <= 0 && (e.yaAtaco || Math.abs(v.dx) < VW / 2 - 16)) { e.yaAtaco = true; elegirGolpe(e, d, f, v); }   // el primer golpe, recién con los dos en cuadro
      break;
    }
    case 'prep':
      e.vx *= .8; if (vuela) e.vy *= .85;
      e.tamborFlash = Math.max(0, (e.tamborFlash || 0) - dt);
      e.tamborT -= dt;
      if (e.tambores > 0 && e.tamborT <= 0) {
        e.tambores--; e.tamborT = e.tamborPaso || TAMBOR_PASO; e.tamborFlash = .12; shake = Math.max(shake, .08);
        sfx('tambor' + Math.min(2, e.tamborN++), (e.x + e.w / 2 - p.x - p.w / 2) / 160);
        if (e.tambores === 0) e.vozPend = true;
      } else if (e.vozPend && e.tambores <= 0 && e.tamborT <= 0) {   // terminados los golpes, la carga con su voz
        e.vozPend = false; const voz = 'aviso:' + e.id + ':' + e.mov.n; if (RECETAS[voz]) sfx(voz, (e.x + e.w / 2 - p.x - p.w / 2) / 160);
      }
      if (e.stT <= 0) { e.st = 'golpe'; e.stT = e.mov.dur; e.acerto = false; if (e.mov.inicio) e.mov.inicio(e, d, f, v); }
      break;
    case 'golpe':
      if (e.mov.tick) e.mov.tick(e, d, dt, f, v);
      if (e.stT <= 0) { e.st = 'pausa'; e.stT = (!e.acerto && d.pausaFallo && d.pausaFallo[e.mov.n] || e.mov.pausa || .6) * (d.pausaMul || 1) / f; if (e.mov.fin) e.mov.fin(e, d, f); if (d.recarga && d.recarga.includes(e.mov.n)) sfx('e:recarga', (e.x + e.w / 2 - p.x - p.w / 2) / 160); }   // d.pausaMul alarga la ventana de castigo; d.recarga: movimientos que cierran con el sonido de recarga   // si falló, más expuesto (d.pausaFallo)
      break;
    case 'pausa':
      e.vx *= .85; if (vuela) e.vy *= .85;
      if (e.stT <= 0) { e.st = 'base'; e.cd = (.3 + Math.random() * .5) / f; }
      break;
  }
  if (!vuela) {
    e.vy = Math.min(e.vy + GRAV_E * dt, MAX_FALL * 1.4);
    moveX(e, e.vx * dt, false); moveY(e, e.vy * dt);
  } else { e.x += e.vx * dt; e.y += e.vy * dt; }
  e.x = Math.max(TILE, Math.min(W - TILE - e.w, e.x));
  if (vuela) e.y = Math.max(TILE, Math.min(H - 2 * TILE - e.h, e.y));
  if (d.mueve === 'fijo' && e.y0f === undefined && e.st === 'base') e.y0f = e.y;
}
function elegirGolpe(e, d, f, v) {
  const todos = d.golpes.concat(e.fase === 2 ? d.golpes2 : []);
  const vale = todos.filter(m => (!m.cerca || Math.abs(v.dx) < m.cerca) && (!m.lejos || v.d > m.lejos) && (!m.cond || m.cond(e)));
  const lista = vale.length ? vale : todos;
  let m = lista[0], tot = lista.reduce((s, q) => s + (q.peso || 1), 0);
  const rec = e.recientes2 || [];   // r9 ítem 5: ningún golpe se repite hasta pasados dos
  for (let i = 0; i < 5; i++) {
    let r = Math.random() * tot;
    for (const q of lista) { r -= q.peso || 1; if (r <= 0) { m = q; break; } }
    if (!rec.includes(m.n) || lista.length <= 2) break;
  }
  e.recientes2 = [m.n, ...rec].slice(0, 2);
  e.mov = m; e.ultimo = m.n; e.st = 'prep'; e.stT = (m.prep || .5) / f; e.dir = Math.sign(v.dx) || e.dir;
  if (d.tamborAviso) {   // cada combinación arranca con 1-3 golpes de tambor (cuántos dice qué viene); la carga empieza después
    e.tambores = d.tamborAviso[m.n] ?? 1; e.tamborPaso = (d.tamborRapido && d.tamborRapido[m.n]) || 0; e.tamborN = 0; e.tamborT = 0; e.vozPend = false;
    if (e.tambores === 0) e.vozPend = true;   // la firma (sin golpes de cuenta) avisa igual con su voz
    e.stT += e.tambores * (e.tamborPaso || TAMBOR_PASO); return;
  }
  { const voz = 'aviso:' + e.id + ':' + m.n; if (RECETAS[voz]) sfx(voz, (e.x + e.w / 2 - p.x - p.w / 2) / 160); }   // la preparación con voz propia (07-audio.js)
}
const clampJ = (x, a, b) => Math.max(a, Math.min(b, x));
const TAMBOR_PASO = .16;
function aterrizar(e, o = {}) {
  const cx = e.x + e.w / 2;
  shake = Math.max(shake, .45); sfx(o.sonido || 'e:pisa'); inkSpray(cx, e.y + e.h, 24, 0, 200, true);
  for (const s of [-1, 1]) e.ondas.push({ x: cx - 4, y: e.y + e.h - 9, w: 8, h: 9, vx: s * (o.velOnda || 170), t: 1.6 });
}
function tirarJ(e, o) {
  const n = o.n || 1, ox = e.x + e.w / 2 + e.dir * e.w * .35, oy = e.y + e.h * (o.y || .4);
  const dx = p.x + p.w / 2 - ox, dy = p.y + p.h / 2 - oy, a0 = o.recto ? (e.dir > 0 ? 0 : Math.PI) : Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const a = a0 + (n > 1 ? (i - (n - 1) / 2) * (o.abanico || .25) : 0), vel = o.vel || 170;
    balas.push({ x: ox, y: oy, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel - (o.arco || 0), g: o.g || 0, r: o.r || 2.6, vida: o.vida || 4, tipo: o.tipo || 'fuego', guiada: o.guiada || 0 });
  }
  sfx('tiro');
}
function techoSobre(x) {
  // sube fila por fila desde arriba del ronin hasta el primer tile macizo y nace justo debajo de él
  // (antes podía nacer adentro del techo o de la primera fila y se rompía al instante)
  const tx = Math.floor(x / TILE);
  let ty = Math.floor(Math.max(TILE, p.y - 60) / TILE);
  while (ty > 1 && !isSolid(tx, ty - 1)) ty--;
  return ty * TILE + 4;
}
const M = {
  tajo: (o = {}) => ({ n: 'tajo', prep: o.prep || .45, dur: o.dur || .26, pausa: o.pausa || .55, cerca: o.cerca || 64, peso: o.peso || 2,
    inicio() { sfx('e:tajo'); },
    tick(e, d) { const w = o.w || 30, h = o.h || 16; e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - w + 4, y: e.y + e.h - h - (o.y || 4), w, h }; if (d.mueve === 'suelo') e.vx = e.dir * (o.avance || 70); } }),
  // r7 ítem 3: tajo doble — el primero sale a los .26 s, el segundo a los .62 s (hay hueco para esquivar el primero y entrar entre los dos)
  doble: (o = {}) => ({ n: 'doble', prep: o.prep || .55, dur: .9, pausa: o.pausa || .9, cerca: o.cerca || 58, peso: o.peso || 1.4,
    inicio(e) { sfx('e:tajo'); e.sub = 0; },
    tick(e, d) {
      const t = .9 - e.stT, w = o.w || 28, h = o.h || 16;
      if (t > .45 && !e.sub) { e.sub = 1; e.dir = Math.sign(p.x + p.w / 2 - (e.x + e.w / 2)) || e.dir; sfx('e:tajo2'); }   // el segundo se da vuelta hacia donde estés
      const act = t < .26 || (t > .62 && t < .88);
      if (act) e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - w + 4, y: e.y + e.h - h - 4, w, h };
      e.vx = act ? e.dir * 60 : 0;
    } }),
  barrido: (o = {}) => ({ n: 'barrido', prep: o.prep || .55, dur: .3, pausa: .65, cerca: o.cerca || 56, peso: o.peso || 1,
    inicio() { sfx('e:barrido'); },
    tick(e) { const w = o.w || 28, h = o.h || 12; e.golpe = { x: e.x - w, y: e.y + e.h - h - 3, w: e.w + w * 2, h }; e.vx = 0; } }),
  embestida: (o = {}) => ({ n: 'embestida', prep: o.prep || .6, dur: o.dur || 1.3, pausa: o.pausa || .75, lejos: o.lejos || 0, peso: o.peso || 1.5,
    inicio() { sfx('e:embestida'); },
    tick(e, d, dt, f) {
      e.vx = e.dir * (o.vel || 230) * f; if (d.mueve !== 'suelo') e.vy = (p.y + p.h - e.h - e.y) * 1.5;
      e.golpe = { x: e.x - 2, y: e.y + 2, w: e.w + 4, h: e.h - 2 };
      const fx = e.dir > 0 ? e.x + e.w + 2 : e.x - 2;
      if (fx <= TILE + 2 || fx >= W - TILE - 2 || isSolid(Math.floor(fx / TILE), Math.floor((e.y + e.h / 2) / TILE))) { e.stT = 0; shake = Math.max(shake, .3); sfx('e:choque'); }
    } }),
  salto: (o = {}) => ({ n: 'salto', prep: o.prep || .4, dur: 2.4, pausa: o.pausa || .7, peso: o.peso || 1.5,
    inicio(e, d, f, v) { e.vy = -(o.v || d.saltoV); e.vx = clampJ(v.dx / .75, -250, 250); e.onGround = false; e.enAire = true; sfx('e:salto'); },
    tick(e) {
      if (e.enAire && e.vy >= 0 && e.onGround) { e.enAire = false; e.vx = 0; aterrizar(e, o); e.stT = 0; }
      else if (e.vy > 0) e.golpe = { x: e.x, y: e.y + e.h - 6, w: e.w, h: 8 };
    } }),
  onda: (o = {}) => ({ n: 'onda', prep: o.prep || .65, dur: .25, pausa: o.pausa || .6, peso: o.peso || 1, inicio(e) { e.vx = 0; aterrizar(e, o); } }),
  disparo: (o = {}) => ({ n: 'disparo', prep: o.prep || .6, dur: (o.rafagas || 1) * (o.cada || .25), pausa: o.pausa || .6, lejos: o.lejos || 0, peso: o.peso || 1.5,
    inicio(e) { e.tiros = 0; e.tT = 0; },
    tick(e, d, dt) { e.tT -= dt; if (e.tT <= 0 && e.tiros < (o.rafagas || 1)) { e.tT = o.cada || .25; e.tiros++; e.dir = Math.sign(p.x - e.x) || e.dir; tirarJ(e, o); } } }),
  lluvia: (o = {}) => ({ n: 'lluvia', prep: o.prep || .75, dur: o.dur || 1.6, pausa: .6, peso: o.peso || 1, cond: o.cond,
    inicio(e) { e.tT = 0; sfx('e:lluvia'); },
    tick(e, d, dt) {
      e.tT -= dt;
      if (e.tT <= 0) {
        e.tT = o.cada || .15; const x = clampJ(p.x + (Math.random() - .5) * (o.ancho || 220), TILE * 2, W - TILE * 2);
        balas.push({ x, y: techoSobre(x), vx: (Math.random() - .5) * 20, vy: o.vel || 40, g: o.g || 320, r: o.r || 2.6, vida: 4, tipo: o.tipo || 'semilla', guiada: 0 });
      }
    } }),
  circulo: (o = {}) => ({ n: 'circulo', prep: o.prep || .7, dur: (o.anillos || 1) * .45, pausa: .7, peso: o.peso || 1,
    inicio(e) { e.tT = 0; e.tiros = 0; },
    tick(e, d, dt) {
      e.tT -= dt;
      if (e.tT <= 0 && e.tiros < (o.anillos || 1)) {
        e.tT = .45; const n = o.n || 10, off = e.tiros * Math.PI / n; e.tiros++; sfx('tiro');
        for (let i = 0; i < n; i++) { const a = off + i * TAU / n; balas.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * (o.vel || 110), vy: Math.sin(a) * (o.vel || 110), g: 0, r: o.r || 2.6, vida: 3.5, tipo: o.tipo || 'fuego', guiada: 0 }); }
      }
    } }),
  invocar: (o = {}) => ({ n: 'invocar', prep: o.prep || .8, dur: .35, pausa: .8, peso: o.peso || 1,
    cond: () => enemies.filter(q => q.invocado && q.alive).length < (o.max || 2),
    inicio(e) {
      for (let k = 0; k < (o.n || 2); k++) {
        const id = o.ids[Math.floor(Math.random() * o.ids.length)], bd = BESTIAS[id];
        const x = clampJ(e.x + e.w / 2 + (k % 2 ? 1 : -1) * (34 + k * 14), TILE * 2, W - TILE * 2);
        const vuela = bd.tipo === 'vuela' || bd.vuela || bd.tipo === 'techo' || bd.vuelaDibujo;
        const b = crearBestia(id, x, vuela ? e.y + e.h * .3 : e.y + e.h, true);
        b.cd = .8; humoNinja(x, b.y + b.h / 2);
      }
      sfx('humo');
    } }),
  picada: (o = {}) => ({ n: 'picada', prep: o.prep || .5, dur: o.dur || 1.1, pausa: .55, peso: o.peso || 1.5,
    inicio(e) { const ox = e.x + e.w / 2, oy = e.y + e.h / 2, dx = p.x + p.w / 2 - ox, dy = p.y + p.h / 2 - oy, n = Math.hypot(dx, dy) || 1; e.vx = dx / n * (o.vel || 270); e.vy = dy / n * (o.vel || 270); sfx('e:picada'); },
    tick(e) { e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; if (e.y + e.h >= H - 2 * TILE - 1) { e.vy = -Math.abs(e.vy) * .3; e.vx *= .5; if (e.stT > .2) { e.stT = .2; shake = .3; if (o.ondas) aterrizar(e, o); } } } }),
  teleporte: (o = {}) => ({ n: 'teleporte', prep: o.prep || .35, dur: .5, pausa: .45, peso: o.peso || 1,
    inicio(e, d) {
      humoNinja(e.x + e.w / 2, e.y + e.h / 2);
      const bx = clampJ(p.x + p.w / 2 - p.face * (e.w / 2 + 22), TILE * 2 + e.w / 2, W - TILE * 2 - e.w / 2);
      e.x = bx - e.w / 2; e.y = d.mueve === 'suelo' ? p.y + p.h - e.h : p.y - e.h - 16; e.vx = e.vy = 0; e.dir = Math.sign(p.x - e.x) || 1;
      humoNinja(e.x + e.w / 2, e.y + e.h / 2);
    },
    tick(e) { if (e.stT < .28) { const w = o.w || 30, h = o.h || 16; e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - w + 4, y: e.y + e.h - h - 4, w, h }; if (!e.sono) { e.sono = 1; sfx('e:tajo'); } } },
    fin(e) { e.sono = 0; } }),
  chorro: (o = {}) => ({ n: 'chorro', prep: o.prep || .75, dur: o.dur || 1, pausa: .6, cerca: o.cerca || 130, peso: o.peso || 1,
    inicio() { sfx('dash'); },
    tick(e, d, dt) {
      const w = o.w || 80, h = o.h || 10, y = e.y + e.h * (o.y || .45) - h / 2;
      e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - w, y, w, h };
      for (let i = 0; i < 3; i++) particles.push({ x: e.x + e.w / 2 + e.dir * (e.w / 2 + Math.random() * w), y: y + Math.random() * h, vx: e.dir * 120, vy: (Math.random() - .5) * 40, life: .25, max: .25, c: o.color || (Math.random() < .5 ? '#ffd080' : '#ff7a3a'), s: 1.4, g: -40, a: 1 });
    } }),
};

// ---------------- dibujo ----------------
function poseJ(e) { return e.st === 'prep' ? 'prep:' + e.mov.n : e.st === 'golpe' ? e.mov.n : e.st; }
function dibujarJefeG(g, e, d, t, mono) {
  const flash = !mono && e.hurt > HURT_FLASH;
  if (!mono) for (const o of e.ondas) {
    const a = Math.min(1, o.t * 2);
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, o.x + 4, o.y + 6, 14, d.ondaRgb, .5 * a); g.restore();
    g.fillStyle = `rgba(${d.ondaRgb},${a})`; g.beginPath(); g.moveTo(o.x - 2, o.y + 9); g.quadraticCurveTo(o.x + 4, o.y - 4 + Math.sin(t * 25) * 2, o.x + 10, o.y + 9); g.fill();
  }
  if (d.luz && !mono) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, e.x + e.w / 2, e.y + e.h / 2, d.luz * .5, d.luzRgb || '255,170,90', .3); g.restore(); }
  g.save();
  if (mono) g.globalAlpha *= .55;
  g.translate(e.x + e.w / 2, e.y + e.h);
  if (d.mueve === 'suelo') { g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, 0, 0, e.w * .6, 1.6); }
  const pose = poseJ(e);
  if (pose.startsWith('prep') && !mono) g.translate(Math.sin(t * 60) * .6, 0);
  if (pose === 'grito' && !mono) g.translate(Math.sin(t * 80) * 1.2, 0);
  g.scale(e.dir || 1, 1);
  const spr = prefs.sprite !== false ? spriteJefe(e, pose, t) : null;   // títere (art-lab/pixelforge/scripts/jefes_puppet.py)
  if (spr) {
    g.imageSmoothingEnabled = false;
    g.drawImage(flash ? tinted(spr, '#ffffff') : spr, -spr.naturalWidth / 2 * .375, -(spr.naturalHeight - 1.5) * .375, spr.naturalWidth * .375, spr.naturalHeight * .375);
    g.imageSmoothingEnabled = true;
  } else d.dibujar(g, e, t, pose);
  g.restore();
  if (flash) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,240,.5)'; ellipse(g, e.x + e.w / 2, e.y + e.h * .55, e.w * .75, e.h * .6); g.restore(); }
  if (e.tamborFlash > 0 && !mono) {   // el golpe de tambor se ve: el parche se enciende y sale un anillo
    const k = e.tamborFlash / .12, tx = e.x + e.w / 2 - (e.dir || 1) * 9, ty = e.y + e.h - 27;
    g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, tx, ty, 16, '255,200,150', .7 * k);
    g.strokeStyle = `rgba(255,230,200,${.8 * k})`; g.lineWidth = 1; g.beginPath(); g.arc(tx, ty, 6 + (1 - k) * 14, 0, TAU); g.stroke(); g.restore();
  }
  if (pose === 'prep:teleporte' && !mono) { g.save(); g.globalAlpha = .5; humoDibujo(g, e, t); g.restore(); }
}
const MAGIA = new Set(['disparo', 'lluvia', 'circulo', 'invocar']);
function spriteJefe(e, pose, t) {
  const S = ENT_SPRITES['j-' + e.id]; if (!S || !S.base) return null;
  if (pose === 'grito' && S.grito) return pickFrame(S.grito, 14, t);
  if (pose.startsWith('prep') && e.tambores > 0 && S.magia) return S.magia[e.tamborFlash > .06 ? 1 : 0];   // toca el tambor de la espalda
  if (pose.startsWith('prep') && S.prepara) return pickFrame(S.prepara, 10, t);
  if (e.mov && pose === e.mov.n && S[pose]) return pickFrame(S[pose], 10, t);   // golpe firma (49b-jefes-firmas.js)
  if (e.mov && pose === e.mov.n) { const set = MAGIA.has(pose) ? S.magia : S.golpe; if (set) return pickByProgress(set, 1 - Math.max(0, e.stT) / Math.max(.2, e.mov.dur || .3)); }
  return pickFrame(S.base, 7, e.anim);
}
function humoDibujo(g, e, t) { g.fillStyle = '#c8c4d0'; for (let i = 0; i < 4; i++) circle(g, e.x + e.w / 2 + Math.sin(t * 9 + i * 2) * 6, e.y + e.h * .5 + Math.cos(t * 7 + i) * 6, 3); }
// ángulo del arma según la pose (arriba al preparar, adelante al golpear)
function angArma(pose, base = -.6) {
  if (pose.startsWith('prep:tajo') || pose.startsWith('prep:salto') || pose === 'prep:teleporte' || pose === 'prep:onda') return -2.3;
  if (pose === 'prep:barrido') return -3.4;
  if (pose === 'tajo' || pose === 'teleporte') return .15;
  if (pose === 'barrido') return 1.1;
  if (pose === 'onda') return 1.3;
  if (pose === 'embestida') return -.05;
  if (pose === 'grito') return -2.8;
  return base;
}
function katana(g, x, y, ang, largo = 13, color = '#e8eef5') {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = '#1a1418'; g.fillRect(-2.5, -.7, 3, 1.4); g.fillStyle = C.kin; g.fillRect(.3, -1.1, .6, 2.2);
  g.fillStyle = color; g.beginPath(); g.moveTo(1, -.55); g.quadraticCurveTo(largo * .55, -1.4, largo, -1.7); g.lineTo(1, .55); g.fill();
  g.restore();
}
function trazoTajo(g, e, pose, r = 22, y = -12) {
  if (pose !== 'tajo' && pose !== 'barrido' && pose !== 'teleporte') return;
  const k = 1 - Math.max(0, e.stT) / (pose === 'barrido' ? .3 : .26);
  g.save(); g.strokeStyle = 'rgba(250,246,232,.75)'; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.arc(2, y, r, -1.4, -1.4 + Math.min(1, k) * (pose === 'barrido' ? 3.8 : 2.4)); g.stroke(); g.restore();
}
function conBestia(g, id, K, e, t, extra) {   // dibuja una bestia del bestiario agrandada (para minijefes que son «la grande»)
  g.save(); g.scale(K, K);
  BESTIAS[id].dibujar(g, Object.assign({ def: BESTIAS[id], x: 0, y: 0, w: BESTIAS[id].w, h: BESTIAS[id].h, dir: 1, anim: e.anim, st: 'base', stT: .2, hurt: 0, aire: false, vx: 0, vy: 0 }, extra), t);
  g.restore();
}
const ASP = {
  tetsu: { alto: 17, ropa: '#2c3448', hakama: '#161a24', faja: '#7f93b8', sombrero: 'vincha' },
  maestro: { alto: 18, ropa: '#e8e0d0', hakama: '#2a2430', faja: '#c8382a', sombrero: 'moño', pelo: '#d8d3cc', piel: '#d0b898' },
  armas: { alto: 18, ropa: '#5a3a22', hakama: '#22180e', faja: '#d8a445', sombrero: 'vincha', pelo: '#1a1410', ancho: 1.15 },
  halconero: { alto: 17, ropa: '#4a5a3a', hakama: '#1e2418', faja: '#a07a3a', sombrero: 'kasa', colorSombrero: '#6a5030' },
  yuki: { alto: 19, ropa: '#e8f0fa', hakama: '#c8d8ec', faja: '#8ab0d8', sombrero: 'moño', pelo: '#101420', piel: '#f0f4fa' },
  capitan2: { alto: 17, ropa: '#3a3a30', hakama: '#1a1a14', faja: '#c8a040', sombrero: 'jingasa' },
};

// ================= Aldea: Sargento del tambor (Puesto de guardia) =================
jefeG('sargento', { nombre: 'Sargento del tambor', kanji: '太鼓', sub: 'Puesto de guardia', minijefe: true, hp: 26, w: 20, h: 30, vel: 34, dist: 50,
  // golpes de tambor antes de cada combinación: tajo 1, embestida 2, salto 3, invocar redoble de 4; el tambor (firma) ninguno
  tamborAviso: { tajo: 1, doble: 1, embestida: 2, salto: 3, invocar: 4, tambor: 0, lluvia: 2, barrido: 2 }, tamborRapido: { invocar: .08 }, pausaFallo: { tajo: 1.0, doble: 1.1, embestida: 1.1 },   // golpes de tambor antes de cada combinación (títere: sargento_puppet.py)
  frase: ['¡Un ronin! ¡A las armas!', 'El tambor llama, y la aldea entera contesta.'], adios: 'El tambor se rompe con el último golpe. Nadie más viene.',
  golpes: [M.tajo({ w: 28, cerca: 58, peso: 1.4 }), M.doble({ cerca: 58 }), M.embestida({ vel: 200, lejos: 60 }), M.invocar({ ids: ['arquero', 'perro'], n: 2, max: 2, peso: 1.2 }),
    // subido a un andamio: el tambor sacude la guardia y caen tejas sobre vos (los andamios dejan de ser refugio)
    M.lluvia({ tipo: 'teja', cada: .13, dur: 1.3, ancho: 40, peso: 6, cond: e => p.y + p.h < e.y + e.h - 36 })],
  golpes2: [M.salto({ velOnda: 160 }), M.barrido({ cerca: 62, prep: .5 }), M.invocar({ ids: ['arquero', 'perro', 'aldeano'], n: 2, max: 2, peso: 1.2 })],
  dibujar(g, e, t, pose) {
    // tambor en la espalda
    g.fillStyle = '#6a2a1a'; ellipse(g, -6, -15, 5.5, 6.5); g.fillStyle = '#e8dcc0'; ellipse(g, -6, -15, 3.8, 4.8);
    g.fillStyle = '#1a1414'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('太', -6, -15);
    g.strokeStyle = '#3a2a1a'; g.lineWidth = .8; g.beginPath(); g.moveTo(-3, -22); g.lineTo(-8.5, -24 - (pose === 'prep:invocar' ? Math.abs(Math.sin(t * 20)) * 4 : 0)); g.stroke();
    g.save(); g.scale(1.45, 1.45);
    drawAshigaru(g, { x: -6, y: -14, w: 12, h: 14, dir: 1, alive: true, kbT: pose === 'grito' ? 1 : 0, anim: e.anim, st: pose.startsWith('prep') ? 'wind' : pose === 'tajo' || pose === 'embestida' ? 'lunge' : 'walk', stT: .2, hurt: 0 }, t);
    g.restore();
  } });

// ================= Bosque de bambú =================
jefeG('gran-tanuki', { nombre: 'Gran tanuki', kanji: '大狸', sub: 'El que guarda el impulso', minijefe: true, hp: 24, w: 26, h: 24, vel: 40, dist: 40, saltoV: 500, pausaMul: 1.25,
  frase: '…¿Una estatua que respira? No: una estatua no se ríe.', adiosQuien: null, adios: 'El tanuki se hace humo y deja una hoja seca. Detrás había un pergamino.',
  golpes: [M.salto({ velOnda: 170, prep: .6 }), M.embestida({ vel: 240, prep: .5 }), M.lluvia({ tipo: 'semilla', cada: .16, dur: 1.4 })],
  golpes2: [M.teleporte({ w: 34, h: 20 }), M.salto({ velOnda: 200, peso: 2, prep: .55 })],
  dibujar(g, e, t, pose) {
    if (pose === 'embestida') { g.translate(0, -12); g.rotate(e.anim * 14); g.fillStyle = '#6a4a30'; circle(g, 0, 0, 12); g.fillStyle = '#c8b08a'; circle(g, 3, 2, 6); g.fillStyle = '#4a3020'; g.fillRect(-12, -1, 24, 2); return; }
    conBestia(g, 'tanuki', 2.2, e, t, { st: pose.startsWith('prep') ? 'base' : 'base', aire: e.enAire });
    g.fillStyle = '#c8b070'; g.save(); g.translate(5, -31); g.rotate(-.3 + Math.sin(t * 2) * .1); ellipse(g, 0, 0, 5, 1.6); g.restore();   // la hoja mágica
    if (pose.startsWith('prep')) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 8, -26, 10, '255,230,150', .6); g.restore(); }
  } });

function dibujarDuelista(asp, color, fantasma) {
  return function (g, e, t, pose) {
    g.save(); g.scale(1.35, 1.35);
    if (fantasma) g.globalAlpha = .9;
    figura(g, 0, 0, 1, t, asp);
    katana(g, 2.5, -10.5, angArma(pose), 14, color);
    trazoTajo(g, e, pose, 17, -10);
    if (pose.startsWith('prep')) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 10, -14, 8, '200,220,255', .5 + Math.sin(t * 40) * .2); g.restore(); }
    g.restore();
  };
}
jefeG('tetsu2', { nombre: 'Tetsu', kanji: '鉄', sub: 'El otro discípulo · duelo 2', hp: 22, w: 12, h: 22, vel: 70, dist: 44, saltoV: 470, quien: 'tetsu',
  frase: ['Esta vez no me contengo.', 'Si el maestro te echó, por algo fue. Demostrame que se equivocó.'],
  adios: ['…Mejoraste. O yo empeoré.', 'Andá. Pero en la montaña no voy a perder.'],
  golpes: [M.tajo({ cerca: 56, prep: .35, w: 26 }), M.embestida({ vel: 300, prep: .45, dur: .55 }), M.salto({ velOnda: 150, prep: .3 }), M.disparo({ tipo: 'viento', recto: true, vel: 230, r: 3.5, lejos: 70 })],
  golpes2: [M.teleporte({ w: 28 }), M.disparo({ tipo: 'viento', recto: true, vel: 260, rafagas: 3, cada: .28, r: 3.5 })],
  dibujar: dibujarDuelista(ASP.tetsu, '#c8d8f0') });

// ================= Cuevas del pozo =================
jefeG('tsuchigumo', { nombre: 'Tsuchigumo', kanji: '土蜘蛛', sub: 'La araña de la tierra', minijefe: true, hp: 22, w: 30, h: 16, mueve: 'vuela', vel: 60, dist: 10, altura: 70,
  adios: 'La araña se enrosca y se queda quieta. En su nido brilla algo.',
  golpes: [M.picada({ vel: 240, prep: .75, ondas: true, velOnda: 150 }), M.disparo({ tipo: 'ofuda', vel: 90, guiada: 1.2, n: 3, abanico: .5, r: 3, vida: 4 }), M.invocar({ ids: ['arana'], n: 2, max: 3 })],
  golpes2: [M.lluvia({ tipo: 'semilla', cada: .12, dur: 1.4, r: 3 }), M.picada({ vel: 340, ondas: true, peso: 2 })],
  dibujar(g, e, t, pose) {
    g.strokeStyle = 'rgba(220,220,230,.5)'; g.lineWidth = .4; g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -120); g.stroke();   // el hilo
    conBestia(g, 'arana', 2.6, e, t, { st: 'base', anim: e.anim * (pose === 'picada' ? 3 : 1) });
    g.fillStyle = '#e8dcc0'; for (let i = 0; i < 3; i++) circle(g, -8 + i * 4, -15, .8);   // calaveras pegadas
  } });

jefeG('madre-onibi', { nombre: 'La Madre de los onibi', kanji: '鬼火母', sub: 'Fuego que se divide', hp: 28, w: 26, h: 28, mueve: 'vuela', vel: 45, dist: 70, altura: 50, luz: 140, luzRgb: '110,220,190', ondaRgb: '110,220,190',
  frase: null, adios: 'La llama se apaga de a poco. Los onibi chicos se van con ella.', adiosQuien: null,
  golpes: [M.circulo({ n: 10, vel: 100, tipo: 'fuego' }), M.invocar({ ids: ['colmena'], n: 1, max: 2 }), M.disparo({ tipo: 'fuego', n: 5, abanico: .3, vel: 140 })],
  golpes2: [M.circulo({ n: 14, vel: 120, anillos: 2 }), M.picada({ vel: 240 })],
  dibujar(g, e, t, pose) {
    g.translate(0, -14);
    g.save(); g.globalCompositeOperation = 'lighter';
    const fl = Math.sin(t * 10) * 1.5, k = e.fase === 2 ? 1.15 : 1;
    g.scale(k, k);
    g.fillStyle = 'rgba(127,214,194,.8)'; g.beginPath(); g.moveTo(0, -22 - fl); g.bezierCurveTo(12, -8, 14, 6, 0, 13); g.bezierCurveTo(-14, 6, -12, -8, 0, -22 - fl); g.fill();
    g.fillStyle = 'rgba(228,255,247,.95)'; ellipse(g, 0, 2, 6.5, 8);
    for (let i = 0; i < 5; i++) { const a = t * 2 + i * TAU / 5; g.fillStyle = 'rgba(127,214,194,.7)'; circle(g, Math.cos(a) * 16, Math.sin(a) * 10, 2.2); }
    g.restore();
    g.fillStyle = '#0d2a26'; ellipse(g, -2.5, 1, 1.1, 2); ellipse(g, 3, 1, 1.1, 2);
    if (pose.startsWith('prep')) { g.fillStyle = '#0d2a26'; ellipse(g, .3, 6, 2, 1.4); }
  } });

// ================= Arrozales =================
jefeG('kappa-dique', { nombre: 'El Kappa del dique', kanji: '河童', sub: 'Dueño del agua', minijefe: true, hp: 26, w: 20, h: 26, vel: 45, dist: 40, saltoV: 520, ondaRgb: '120,200,230',
  frase: '¿Me desafiás a una reverencia? …No. A golpes, entonces.', adios: ['El kappa se inclina. El agua del plato se derrama.', 'Sin agua en la cabeza, un kappa no puede pelear. Te enseña a respirar como él.'], adiosQuien: null,
  golpes: [M.salto({ velOnda: 180 }), M.embestida({ vel: 220 }), M.disparo({ tipo: 'nieve', n: 3, abanico: .3, vel: 160, arco: 60, g: 220, r: 3 })],
  golpes2: [M.salto({ velOnda: 210, peso: 2 }), M.chorro({ color: '#a8e0f0', w: 90 })],
  dibujar(g, e, t, pose) { conBestia(g, 'kappa', 1.9, e, t, { st: pose === 'embestida' ? 'ataque' : 'base', aire: e.enAire }); } });

// ================= Ciudad del castillo =================
jefeG('hermanos-ninja', { nombre: 'Hermanos ninja', kanji: '兄弟', sub: 'Uno se ve, el otro no', minijefe: true, hp: 20, w: 12, h: 18, vel: 80, dist: 70,
  frase: ['—Dos contra uno.', '—No es trampa si no nos ves.'], adios: '—Hermano… —El humo se lleva a los dos.',
  alEmpezar() { const b = crearBestia('ninja', p.x < W / 2 ? W * .8 : W * .2, H - 3 * TILE, true); b.hp = b.max = 6; },
  golpes: [M.teleporte({ w: 26 }), M.disparo({ tipo: 'kunai', n: 3, abanico: .25, vel: 230, r: 2 }), M.tajo({ prep: .3, w: 24 })],
  golpes2: [M.disparo({ tipo: 'kunai', n: 5, abanico: .22, vel: 250, rafagas: 2, cada: .35 }), M.invocar({ ids: ['ninja'], n: 1, max: 1 })],
  dibujar(g, e, t, pose) { g.save(); g.scale(1.3, 1.3); BESTIAS.ninja.dibujar(g, { def: BESTIAS.ninja, anim: e.anim, st: pose === 'tajo' || pose === 'teleporte' ? 'ataque' : pose === 'disparo' ? 'lanza' : 'base', stT: .1 }, t); g.restore();
    g.fillStyle = C.shu; g.fillRect(-1, -22, 3, 1); } });

jefeG('capitan-arcabuces', { nombre: 'Capitán de los arcabuces', kanji: '鉄砲頭', sub: 'Guardián del portón de la muralla', minijefe: true, hp: 20, w: 14, h: 22, vel: 38, dist: 62, pausaMul: 1.35, recarga: ['disparo', 'muro', 'lluvia'],
  frase: ['¡Fuego a discreción!', 'El portón no se abre para nadie que no sea del clan.'], adios: 'El capitán suelta las llaves del portón.',
  // jefes: balance 2026-12-12: se queda a media distancia (no a 110 px) y tras cada descarga RECARGA (pausa larga) = ventana de castigo
  golpes: [M.disparo({ tipo: 'bala', recto: true, vel: 340, prep: .9, r: 2, pausa: 1.1 }), M.invocar({ ids: ['arcabucero'], n: 2, max: 2, pausa: 1 }), M.tajo({ w: 30, cerca: 50, pausa: .8 })],
  golpes2: [M.disparo({ tipo: 'bala', n: 3, abanico: .15, vel: 330, rafagas: 2, cada: .5, prep: .8, pausa: 1.1 }), M.lluvia({ tipo: 'bala', vel: 160, g: 200, cada: .2 })],
  dibujar(g, e, t, pose) {
    g.save(); g.scale(1.3, 1.3); figura(g, 0, 0, 1, t, ASP.capitan2);
    g.save(); g.translate(1.5, -9); g.rotate(pose.startsWith('prep:disparo') || pose === 'disparo' ? 0 : .6);
    g.fillStyle = '#4a3020'; g.fillRect(-4, -1, 6, 2); g.fillStyle = '#2a2a30'; g.fillRect(1, -.6, 13, 1.2);
    if (pose === 'prep:disparo') { g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -1.5, 5, '255,140,60', .7 + Math.sin(t * 30) * .3); }
    g.restore(); g.fillStyle = C.kin; g.fillRect(-2, -19, 4, 1.2); g.restore();
  } });

// ================= Arena de los kenshi =================
jefeG('maestro-armas', { nombre: 'Maestro de armas', kanji: '武芸者', sub: 'Tres armas, una sola guardia', minijefe: true, hp: 26, w: 14, h: 24, vel: 55, dist: 50,
  frase: 'Ganaste las tres pruebas. Ahora la cuarta: yo.', adios: 'Bien. Vení cuando quieras: el dōjō es tuyo.',
  golpes: [M.tajo({ w: 34 }), M.barrido({ w: 34 }), M.disparo({ tipo: 'flecha', n: 3, abanico: .12, vel: 260, rafagas: 2, cada: .3 }), M.salto({ velOnda: 170 })],
  golpes2: [M.embestida({ vel: 280 }), M.teleporte({ w: 32 })],
  dibujar(g, e, t, pose) {
    g.save(); g.scale(1.35, 1.35); figura(g, 0, 0, 1, t, ASP.armas);
    if (pose.includes('disparo')) { g.strokeStyle = '#5a3a1c'; g.lineWidth = 1; g.beginPath(); g.arc(4, -10, 6.5, -1.2, 1.2); g.stroke(); }
    else if (pose.includes('barrido')) { g.save(); g.translate(2, -10); g.rotate(angArma(pose)); g.strokeStyle = '#5a3a20'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, 0); g.lineTo(15, 0); g.stroke(); g.fillStyle = '#e8eef5'; g.beginPath(); g.moveTo(15, -1); g.quadraticCurveTo(21, -3, 23, -.5); g.lineTo(15, 1); g.fill(); g.restore(); }
    else katana(g, 2.5, -10.5, angArma(pose), 14);
    trazoTajo(g, e, pose, 18, -10); g.restore();
  } });

// ================= Muralla y torre =================
jefeG('halconero', { nombre: 'El Halconero', kanji: '鷹匠', sub: 'Maestro de cetrería', minijefe: true, hp: 24, w: 12, h: 22, vel: 45, dist: 80,
  frase: ['Mis halcones vieron llegar tu sombra desde el valle.', 'Arriba de esta torre sólo vuelan ellos.'], adios: 'Los halcones se posan en la muralla, quietos. El halconero te tira su garfio: «Subí, si podés».',
  golpes: [M.invocar({ ids: ['halcon'], n: 2, max: 3, peso: 1.5 }), M.disparo({ tipo: 'flecha', n: 2, abanico: .15, vel: 240 }), M.tajo({ w: 26 })],
  golpes2: [M.invocar({ ids: ['halcon'], n: 3, max: 4 }), M.embestida({ vel: 220 })],
  dibujar(g, e, t, pose) {
    g.save(); g.scale(1.3, 1.3); figura(g, 0, 0, 1, t, ASP.halconero);
    g.fillStyle = '#5a3a20'; g.fillRect(2, -11, 4, 2.5);   // guante
    if (!pose.includes('invocar') || pose.startsWith('prep')) { g.save(); g.translate(5, -14); g.scale(.6, .6); dibujarCuervo('#5a4030', '#7a5a40', '255,220,80')(g, { h: 8, st: 'base', anim: t }, t); g.restore(); }
    katana(g, 2.5, -9, angArma(pose, .4), 11); trazoTajo(g, e, pose, 15, -9); g.restore();
  } });

jefeG('daimyo', { nombre: 'El señor del castillo', kanji: '殿', sub: 'Kuroda, daimyō de las tres provincias', hp: 38, w: 20, h: 30, vel: 38, dist: 54, saltoV: 480,
  frase: ['Así que vos sos el ronin que cruzó mi puente, mi ciudad y mi muralla.', 'Lo que duerme en la montaña me prometió estas tierras. No te voy a dejar despertarlo… ni matarlo.'],
  adios: ['…Kuroda cae de rodillas. La armadura suena hueca.', '«El maestro… selló algo debajo del santuario. Yo sólo quería que siguiera dormido.»'], adiosQuien: null,
  golpes: [M.tajo({ w: 40, h: 20 }), M.barrido({ w: 36 }), M.onda({ velOnda: 190 }), M.lluvia({ tipo: 'flecha', vel: 120, g: 260, cada: .12, dur: 1.5 })],
  golpes2: [M.embestida({ vel: 260 }), M.salto({ velOnda: 220 }), M.chorro({ w: 90, color: '#ff7a3a' })],
  dibujar(g, e, t, pose) {
    g.save(); g.scale(1.75, 1.75); dibujarSamurai('#1a1420', '#d8a445', true)(g, { anim: e.anim, st: pose.startsWith('prep') ? 'prepara' : pose === 'tajo' || pose === 'barrido' ? 'ataque' : 'base', def: {} }, t);
    g.fillStyle = C.shu; g.beginPath(); g.moveTo(-6, -14); g.lineTo(-12, -16 + Math.sin(t * 3)); g.lineTo(-11, -8); g.lineTo(-6, -9); g.fill();   // jinbaori
    g.fillStyle = C.kin; circle(g, 0, -24, 1.4); trazoTajo(g, e, pose, 16, -10); g.restore();
  } });

// ================= Forja =================
jefeG('oni-fragua', { nombre: 'El Oni de la fragua', kanji: '鍛冶鬼', sub: 'El que robó el fuego de Kanemori', hp: 26, w: 24, h: 30, vel: 34, dist: 46, saltoV: 520, luz: 120, pausaMul: 1.4, luzRgb: '255,130,60',
  frase: '¡HIERRO! ¡Hierro de estrella! ¡El tuyo también lo quiero!', adios: 'El oni se enfría y se vuelve escoria. La fragua de Kanemori vuelve a respirar.',
  golpes: [M.salto({ velOnda: 200 }), M.tajo({ w: 34, h: 22 }), M.chorro({ w: 100 }), M.lluvia({ tipo: 'fuego', vel: 30, g: 280, cada: .14 })],
  golpes2: [M.embestida({ vel: 250 }), M.onda({ velOnda: 230 }), M.invocar({ ids: ['chispa', 'salamandra'], n: 2, max: 3 })],
  dibujar(g, e, t, pose) { conBestia(g, 'oni-herrero', 1.9, e, t, { st: pose.startsWith('prep') ? 'prepara' : pose === 'tajo' || pose === 'onda' ? 'ataque' : 'base' }); } });

// ================= Paso nevado =================
jefeG('yuki-onna', { nombre: 'Yuki-onna', kanji: '雪女', sub: 'La mujer de la nieve', minijefe: true, hp: 26, w: 12, h: 26, mueve: 'vuela', vel: 50, dist: 90, altura: 32, luz: 80, luzRgb: '180,220,255', ondaRgb: '200,230,255',
  frase: ['Hace frío, ¿no? Quedate. Acá arriba nadie te va a echar.', 'Sólo tenés que dormir un poco.'], adios: 'Se deshace en copos. En el aire queda un aliento tibio.',
  golpes: [M.disparo({ tipo: 'nieve', n: 5, abanico: .25, vel: 150, r: 3 }), M.lluvia({ tipo: 'nieve', vel: 40, g: 260, cada: .12, r: 3 }), M.teleporte({ w: 26 })],
  golpes2: [M.circulo({ n: 12, tipo: 'nieve', vel: 100, anillos: 2 }), M.picada({ vel: 260 })],
  dibujar(g, e, t, pose) {
    g.save(); g.scale(1.4, 1.4); g.globalAlpha = .92;
    figura(g, 0, 0, 1, t, ASP.yuki);
    g.fillStyle = '#101420'; g.beginPath(); g.moveTo(-1, -16); g.quadraticCurveTo(-5, -10, -3 + Math.sin(t * 2), -2); g.lineTo(-1, -12); g.fill();   // pelo largo
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(220,240,255,.6)'; for (let i = 0; i < 6; i++) circle(g, Math.sin(t * 2 + i) * 10, -6 - ((t * 10 + i * 7) % 30), .7); g.restore();
  } });

jefeG('gran-tengu', { nombre: 'El Gran tengu del paso', kanji: '大天狗', sub: 'Señor de los vientos', hp: 36, w: 20, h: 28, mueve: 'vuela', vel: 60, dist: 80, altura: 55, ondaRgb: '220,240,255',
  frase: ['Un discípulo de ese viejo testarudo. Tenés su misma cara de terco.', 'Si querés mi abanico, quitámelo.'], adios: '«Bien. Tomá: con esto el viento te va a llevar donde el maestro no quiso que fueras.»',
  golpes: [M.disparo({ tipo: 'viento', n: 3, abanico: .35, vel: 200, r: 4 }), M.picada({ vel: 250, prep: .8 }), M.invocar({ ids: ['karasu'], n: 2, max: 2 })],
  golpes2: [M.lluvia({ tipo: 'viento', vel: 120, g: 120, cada: .1, r: 3.5 }), M.disparo({ tipo: 'viento', n: 5, abanico: .3, vel: 220, rafagas: 2, cada: .4, r: 4 })],
  dibujar(g, e, t, pose) {
    const a = Math.sin(e.anim * 5) * .5;
    for (const s of [-1, 1]) { g.save(); g.translate(-2, -20); g.scale(-1, s); g.rotate(a * s * .4 - .2); g.fillStyle = '#2a2430'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -18, 22, -14); g.quadraticCurveTo(12, -6, 10, 3); g.fill(); g.restore(); }
    g.save(); g.scale(1.5, 1.5);
    figura(g, 0, 0, 1, t, { alto: 18, ropa: '#6a2a2a', hakama: '#2a1a1a', faja: '#e8dcc0', sombrero: 'moño', pelo: '#e8e0d8', piel: '#c84a3a' });
    g.fillStyle = '#c84a3a'; g.beginPath(); g.moveTo(2.5, -16.8); g.lineTo(8, -15.6); g.lineTo(2.5, -15.2); g.fill();   // la nariz
    g.fillStyle = '#1a1414'; g.fillRect(-.8, -21.5, 2.6, 1.4);
    g.save(); g.translate(3, -10); g.rotate(pose.startsWith('prep') ? -1.8 : pose === 'disparo' ? .3 : -.4);
    g.fillStyle = '#5a3a20'; g.fillRect(0, -.4, 3, .8); g.fillStyle = '#c8a050'; g.beginPath(); g.moveTo(3, 0); g.lineTo(11, -5); g.lineTo(11, 5); g.fill(); g.restore();
    g.restore();
  } });

// ================= Santuario =================
jefeG('tetsu3', { nombre: 'Tetsu', kanji: '鉄', sub: 'El otro discípulo · duelo 3', minijefe: true, hp: 32, w: 12, h: 22, vel: 80, dist: 44, saltoV: 480, quien: 'tetsu', f2: 1.45,
  frase: ['Llegaste. Claro que llegaste.', 'Una última vez, como en el patio del maestro. Sin que nadie mire.'],
  adios: ['Tetsu baja la espada antes de que la tuya llegue.', '«Ganaste vos. Siempre ibas a ganar vos… Andá. Él te espera.»'], adiosQuien: null,
  golpes: [M.tajo({ cerca: 56, prep: .3, w: 28 }), M.embestida({ vel: 320, prep: .4, dur: .55 }), M.teleporte({ w: 28 }), M.disparo({ tipo: 'viento', recto: true, vel: 260, rafagas: 2, cada: .3, r: 3.5, lejos: 60 })],
  golpes2: [M.barrido({ w: 30 }), M.salto({ velOnda: 190 }), M.disparo({ tipo: 'viento', n: 3, abanico: .2, vel: 260, r: 3.5 })],
  dibujar: dibujarDuelista(ASP.tetsu, '#a8c0f0') });

jefeG('maestro', { nombre: 'El maestro', kanji: '師', sub: 'Lo que queda de él', hp: 46, w: 12, h: 24, vel: 60, dist: 56, saltoV: 470, f2: 1.4,
  frase: ['Te eché de la montaña para que no vieras esto.', 'Y volviste igual. Siempre fuiste el más terco.'],
  adios: ['La máscara del maestro se parte en dos.', '«…Gracias. Debajo del santuario hay una puerta. No la abras si no estás seguro.»'], adiosQuien: null,
  *alGanar(E) {   // el pozo: tres finales (67-mundo.js). Antes era «la espada del maestro» y se terminaba la demo.
    yield* finalDelPozo(E);
  },
  golpes: [M.tajo({ w: 30, prep: .35 }), M.teleporte({ w: 30 }), M.disparo({ tipo: 'ofuda', n: 3, abanico: .4, vel: 90, guiada: 1.4, r: 3, vida: 5 }), M.barrido({ w: 30 })],
  golpes2: [M.circulo({ n: 12, tipo: 'ofuda', vel: 90, anillos: 2 }), M.invocar({ ids: ['sombra'], n: 2, max: 2 }), M.onda({ velOnda: 200 })],
  dibujar(g, e, t, pose) {
    dibujarDuelista(ASP.maestro, '#f0e8d0')(g, e, t, pose);
    g.save(); g.scale(1.35, 1.35); g.fillStyle = '#f2ead8'; ellipse(g, 1, -15.6, 2.3, 2.6); g.fillStyle = C.shu; g.fillRect(.2, -16.6, 2.2, .4); g.fillStyle = '#16182b'; ellipse(g, 1.8, -15.6, .5, .8); g.restore();   // la máscara
    if (e.fase === 2) { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -16, 26, '200,60,80', .25); g.restore(); }
  } });

// ================= Aldea sumergida =================
jefeG('umibozu', { nombre: 'Umibōzu', kanji: '海坊主', sub: 'El monje del fondo', hp: 32, w: 34, h: 30, mueve: 'fijo', luz: 90, luzRgb: '120,220,230', ondaRgb: '120,200,230',
  frase: null, adios: 'El monje gigante se hunde sin ruido. Del fondo sube una sombra que se te pega a los pies.', adiosQuien: null,
  golpes: [M.lluvia({ tipo: 'nieve', vel: 60, g: 300, cada: .15, r: 2.6 }), M.circulo({ n: 12, tipo: 'semilla', vel: 100 }), M.invocar({ ids: ['anguila', 'ahogado'], n: 2, max: 3 })],
  golpes2: [M.onda({ velOnda: 200 }), M.circulo({ n: 16, tipo: 'semilla', vel: 120, anillos: 2 }), M.disparo({ tipo: 'nieve', n: 5, abanico: .3, vel: 160, r: 3 })],
  dibujar(g, e, t, pose) {
    const sube = pose.startsWith('prep') ? 2 : 0;
    g.fillStyle = '#0a1418'; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-24, -30 - sube, -10, -42 - sube); g.quadraticCurveTo(0, -48 - sube, 10, -42 - sube); g.quadraticCurveTo(24, -30 - sube, 22, 0); g.fill();
    g.fillStyle = 'rgba(120,200,210,.15)'; g.beginPath(); g.ellipse(-6, -34, 6, 9, -.3, 0, TAU); g.fill();
    ojos(g, 7, -32 - sube, '200,255,240', 1.6, 12);
    g.fillStyle = 'rgba(120,200,230,.4)'; for (let i = 0; i < 5; i++) ellipse(g, -18 + i * 9, -1 + Math.sin(t * 3 + i), 5, 1.2);
    if (pose.startsWith('prep')) { g.fillStyle = '#000'; ellipse(g, 1, -22, 6, 3 + Math.sin(t * 20)); }
  } });

// ================= Del otro lado =================
jefeG('sellado', { nombre: 'Lo que sellaba el maestro', kanji: '無', sub: 'Sin nombre', hp: 50, w: 30, h: 30, mueve: 'vuela', vel: 40, dist: 60, altura: 40, ondaRgb: '200,40,50', f2: 1.45,
  frase: null, adios: ['La tinta se derrama sobre la nada y se queda quieta.', 'Por primera vez, el valle duerme sin miedo.'], adiosQuien: null,
  *alGanar(E) { if (mundo('final:nombres')) yield* finalNombres(E); },   // sólo es el final verdadero si se llegó por el camino de los nombres
  golpes: [M.circulo({ n: 14, tipo: 'ofuda', vel: 90 }), M.lluvia({ tipo: 'semilla', vel: 50, cada: .1, r: 3 }), M.invocar({ ids: ['eco', 'nada'], n: 2, max: 3 }), M.teleporte({ w: 40, h: 24 })],
  golpes2: [M.circulo({ n: 18, tipo: 'fuego', vel: 120, anillos: 3 }), M.picada({ vel: 320, ondas: true }), M.disparo({ tipo: 'ofuda', n: 7, abanico: .35, vel: 100, guiada: 1, r: 3 })],
  dibujar(g, e, t, pose) {
    g.translate(0, -15);
    g.fillStyle = '#000'; g.beginPath();
    for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 15 + Math.sin(a * 4 + t * 2) * 2.5 + Math.sin(a * 7 - t * 3) * 1.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.fill(); g.strokeStyle = 'rgba(232,224,208,.6)'; g.lineWidth = .6; g.stroke();
    for (let i = 0; i < 6; i++) { const a = t * .7 + i; g.strokeStyle = '#000'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.quadraticCurveTo(Math.cos(a + .4) * 22, Math.sin(a + .4) * 22, Math.cos(a + .2) * (26 + Math.sin(t * 3 + i) * 3), Math.sin(a + .2) * (26 + Math.sin(t * 3 + i) * 3)); g.stroke(); }
    g.fillStyle = '#f2ead8'; ellipse(g, 0, 0, 5, 6.5);   // la máscara rota del maestro, del otro lado
    g.fillStyle = '#000'; g.fillRect(-.3, -6.5, .8, 13); ellipse(g, -2, -1, .9, 1.4); ellipse(g, 2.2, -1, .9, 1.4);
    ojos(g, 2.6, -1, '200,40,50', .5, 4.6);
  } });

// ================= Mil torii =================
jefeG('kitsune', { nombre: 'Kitsune de nueve colas', kanji: '九尾', sub: 'La que cuenta los torii', hp: 40, w: 26, h: 18, vel: 90, dist: 70, saltoV: 520, luz: 90, luzRgb: '255,190,110', f2: 1.45,
  frase: ['Mil torii, y llegaste hasta el último. Qué paciencia.', 'Juguemos. Si me alcanzás, te digo un secreto.'], adios: '«Ji. Me alcanzaste.» La zorra se sienta. «El secreto: tu maestro me debía una cola.»',
  *alGanar(E) { darOmamori('kitsune', true); yield E.aviso(OMAMORI.kitsune.kanji, OMAMORI.kitsune.nombre, 'Omamori: todo un cuarto más barato en las tiendas.', 3.6); },
  golpes: [M.embestida({ vel: 330, prep: .45 }), M.disparo({ tipo: 'fuego', n: 3, abanico: .3, vel: 120, guiada: 1.2 }), M.salto({ velOnda: 180 }), M.teleporte({ w: 34, h: 16 })],
  golpes2: [M.circulo({ n: 9, tipo: 'fuego', vel: 130, anillos: 3 }), M.disparo({ tipo: 'fuego', n: 9, abanico: .2, vel: 140, guiada: .8 })],
  dibujar(g, e, t, pose) {
    const ph = e.anim * (pose === 'embestida' ? 20 : 8);
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * .14 + Math.sin(t * 2 + i) * .1; g.save(); g.translate(-10, -10); g.rotate(a); g.fillStyle = i % 2 ? '#f0d8a8' : '#e8c890'; ellipse(g, 9, 0, 9, 2.4); g.fillStyle = '#fff8ec'; ellipse(g, 16, 0, 2.6, 1.6); g.restore(); }
    patas(g, [-7, -4, 5, 8], -7, 7, ph, '#c89a60', 2);
    g.fillStyle = '#f0d8a8'; ellipse(g, 0, -10, 11, 5);
    g.fillStyle = '#fff8ec'; ellipse(g, 3, -8, 6, 2.6);
    g.save(); g.translate(11, -14); g.fillStyle = '#f0d8a8'; ellipse(g, 0, 0, 5, 4); g.beginPath(); g.moveTo(3, -1); g.lineTo(10, 1); g.lineTo(3, 3); g.fill();
    g.beginPath(); g.moveTo(-3, -2); g.lineTo(-2, -9); g.lineTo(1, -3); g.fill(); g.beginPath(); g.moveTo(0, -3); g.lineTo(2.5, -9.5); g.lineTo(3.5, -3); g.fill();
    g.fillStyle = C.shu; g.fillRect(1, -1.6, 4, .5); g.restore();
    ojos(g, 13.5, -15, '255,200,90', .6, 2);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) softGlow(g, -14 + Math.sin(t * 2 + i * 2) * 8, -24 + Math.cos(t * 3 + i) * 5, 6, '255,170,80', .5); g.restore();   // kitsunebi
  } });
