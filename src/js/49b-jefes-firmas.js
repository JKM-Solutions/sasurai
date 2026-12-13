/* ---------- Golpe firma de cada jefe ----------
   Además de la biblioteca común (M, 49-jefes-zonas.js), cada jefe tiene un movimiento que es sólo suyo.
   Se suma a d.golpes (fase 1) o a d.golpes2 (fase 2). El títere fino del jefe (finas/jefes.py) trae un grupo de
   cuadros con el mismo nombre del movimiento, que spriteJefe usa mientras dura. */
const suelo = x => {   // y del piso debajo de x, empezando a la altura del jugador
  let y = p.y + p.h;
  for (let k = 0; k < 8 && !isSolid(Math.floor(x / TILE), Math.floor((y + 2) / TILE)); k++) y += TILE;
  return Math.floor((y + 2) / TILE) * TILE;
};
const lineaAviso = (y, c) => { for (let i = 0; i < 6; i++) particles.push({ x: TILE + Math.random() * (W - 2 * TILE), y: y + (Math.random() - .5) * 2, vx: 0, vy: 0, life: .25, max: .25, c, s: .8, g: 0, a: 1 }); };

// recarga del arcabuz del Capitán: cerrojo metálico + chasquido (la ventana de castigo se anuncia con el oído)
RECETAS['e:recarga'] = (o, t) => { tono(o, t, { f0: 900, f1: 420, dur: .05, tipo: 'square', vol: .07 }); ruido(o, t + .05, { f0: 3200, f1: 1200, dur: .05, vol: .09 }); tono(o, t + .34, { f0: 520, f1: 300, dur: .08, tipo: 'triangle', vol: .08 }); ruido(o, t + .36, { f0: 2400, f1: 900, dur: .04, vol: .08 }); };

const FIRMAS = {
  // Sargento: tres golpes de tambor, cada onda más rápida; la tropa invocada se pone alerta
  sargento: { n: 'tambor', prep: .5, dur: 1.3, pausa: 1.0, peso: 1.1, magia: true,   // r9 ítem 5: de 1,6 a 1,1 (salía 1 de cada 3)
    inicio(e) { e.beat = 0; e.tT = 0; e.anillo = 0; },
    tick(e, d, dt) {
      e.vx = 0; e.tT -= dt; e.anillo -= dt;
      // cada golpe: onda por el piso y un anillo de 26 px alrededor del cuerpo (pegado al tambor no se está a salvo)
      if (e.tT <= 0 && e.beat < 3) { e.tT = .45; e.anillo = .1; aterrizar(e, { velOnda: 130 + e.beat * 50, sonido: 'tambor:onda' }); e.beat++; for (const o of enemies) if (o.invocado) o.alerta = true; }
      if (e.anillo > 0) e.golpe = { x: e.x - 26, y: e.y - 6, w: e.w + 52, h: e.h + 6 };
    } },
  // Gran tanuki: se vuelve una tetera gigante sobre tu cabeza y cae
  'gran-tanuki': { n: 'estatua', prep: .45, dur: 2.2, pausa: .9, peso: 1.5,
    inicio(e) { humoNinja(e.x + e.w / 2, e.y + e.h / 2); e.x = clampJ(p.x + p.w / 2 - e.w / 2, TILE, W - TILE - e.w); e.y = Math.max(TILE, p.y - 70); e.vx = 0; e.vy = 0; e.flota = .45; e.enAire = true; e.onGround = false; humoNinja(e.x + e.w / 2, e.y + e.h / 2); },
    tick(e, d, dt) {
      if (e.flota > 0) { e.flota -= dt; e.vy = -GRAV_E * dt; return; }
      e.vy = Math.max(e.vy, 300); e.golpe = { x: e.x, y: e.y + e.h - 8, w: e.w, h: 10 };
      if (e.onGround) { e.enAire = false; aterrizar(e, { velOnda: 230 }); shake = .6; e.stT = 0; }
    } },
  // Tetsu: guardia; si le pegás mientras la tiene, para y contragolpea con un tajo largo
  tetsu: { n: 'guardia', prep: .15, dur: 1.1, pausa: .4, peso: 1.4,
    inicio(e) {
      e.vx = 0; e.contra = 0;
      e.parada = (j, dir) => {
        if (j.contra || -dir !== j.dir) return true;   // por la espalda sí entra
        j.contra = .28; sfx('bloqueo'); hitstop = .08; p.vx = dir * 200;
        for (let i = 0; i < 8; i++) particles.push({ x: j.x + j.w / 2 + j.dir * 6, y: j.y + j.h * .4, vx: (Math.random() - .5) * 160, vy: (Math.random() - .5) * 160, life: .25, max: .25, c: '#fff4d0', s: .8, g: 0, a: 1 });
        return false;
      };
    },
    tick(e, d, dt) {
      e.vx = 0; e.dir = Math.sign(p.x - e.x) || e.dir;
      if (e.contra > 0) { e.contra -= dt; e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 40 + 4, y: e.y + 2, w: 40, h: e.h - 4 }; if (e.contra <= 0) e.stT = 0; }
    },
    fin(e) { e.parada = null; } },
  // Tsuchigumo: se cuelga del techo y barre la arena como un péndulo
  tsuchigumo: { n: 'pendulo', prep: .5, dur: 1.6, pausa: .6, peso: 1.6,
    inicio(e) { e.ancla = { x: clampJ(p.x + p.w / 2, TILE * 4, W - TILE * 4), y: TILE * 1.5 }; e.radio = Math.max(60, p.y + p.h / 2 - e.ancla.y); e.tT = 0; sfx('e:barrido'); },
    tick(e, d, dt) {
      e.tT += dt; const th = Math.cos(e.tT / 1.6 * Math.PI * 2) * 1.15 * (e.tT < .2 ? e.tT / .2 : 1);
      e.x = clampJ(e.ancla.x + Math.sin(th) * e.radio - e.w / 2, TILE, W - TILE - e.w); e.y = e.ancla.y + Math.cos(th) * e.radio - e.h / 2; e.vx = e.vy = 0;
      e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h };
    } },
  // Madre de los onibi: una bola grande que, si la cortás o pasa un rato, se parte en cuatro
  'madre-onibi': { n: 'divide', prep: .6, dur: .9, pausa: .6, peso: 1.6, magia: true,
    inicio(e) { e.tT = 0; e.tiros = 0; },
    tick(e, d, dt) {
      e.tT -= dt;
      if (e.tT <= 0 && e.tiros < (e.fase === 2 ? 3 : 2)) { e.tT = .35; e.tiros++; tirarJ(e, { tipo: 'grande', vel: 90, r: 4.5 }); balas[balas.length - 1].divide = .8; }
    } },
  // Kappa del dique: levanta una ola alta que cruza toda la arena desde la otra punta
  'kappa-dique': { n: 'ola', prep: .7, dur: .4, pausa: .8, peso: 1.5,
    inicio(e) {
      const desde = e.x + e.w / 2 < W / 2 ? W - TILE * 2 : TILE * 2, vx = desde < W / 2 ? 210 : -210, y = suelo(desde) - 9;
      for (let k = 0; k < 2; k++) e.ondas.push({ x: desde, y: y - k * 9, w: 8, h: 9, vx, t: 3 });
      shake = .3; sfx('e:ola');
    } },
  // Hermanos ninja: desaparece y cruza la arena de punta a punta, ida y vuelta
  'hermanos-ninja': { n: 'cruce', prep: .45, dur: 2.2, pausa: .6, peso: 1.6,
    inicio(e) { humoNinja(e.x + e.w / 2, e.y + e.h / 2); const izq = p.x > W / 2; e.x = izq ? TILE + 2 : W - TILE - e.w - 2; e.y = p.y + p.h - e.h; e.dir = izq ? 1 : -1; e.pasadas = 0; humoNinja(e.x + e.w / 2, e.y + e.h / 2); sfx('dash'); },
    tick(e) {
      e.vx = e.dir * 380; e.golpe = { x: e.x - 4, y: e.y + 2, w: e.w + 8, h: e.h - 4 };
      if ((e.dir > 0 && e.x >= W - TILE - e.w - 4) || (e.dir < 0 && e.x <= TILE + 4)) { if (++e.pasadas >= 2) e.stT = 0; else { e.dir *= -1; sfx('slash'); } }
    } },
  // Capitán: muro de balas en columna con un solo hueco; dos muros seguidos con el hueco en otro lado
  'capitan-arcabuces': { n: 'muro', prep: .8, dur: .8, pausa: 1.1, peso: 1.6, magia: true,
    inicio(e) { e.tiros = 0; e.tT = 0; },
    tick(e, d, dt) {
      e.vx = 0; e.tT -= dt;
      if (e.tT <= 0 && e.tiros < 2) {
        e.tT = .55; e.tiros++; const hueco = Math.floor(Math.random() * 4), y0 = p.y + p.h - 4;   // hueco de 3 casillas (27 px): se pasa saltando o agachado de verdad
        for (let k = 0; k < 6; k++) if (k < hueco || k > hueco + 2) balas.push({ x: e.x + e.w / 2 + e.dir * 8, y: y0 - k * 9, vx: e.dir * 170, vy: 0, g: 0, r: 2.2, vida: 4, tipo: 'bala', guiada: 0 });
        sfx('tiro'); shake = Math.max(shake, .15);
      }
    } },
  // Maestro de armas: combinación de tres tajos avanzando, el último más grande
  'maestro-armas': { n: 'combo', prep: .4, dur: 1.0, pausa: .75, peso: 1.6, cerca: 90,
    inicio(e) { e.tT = 0; e.sono = 0; },
    tick(e, d, dt) {
      e.tT += dt; const t = e.tT, k = t < .28 ? 0 : t < .58 ? 1 : 2, activo = (t % .3) < .18 || k === 2 && t > .62 && t < .85;
      e.vx = activo ? e.dir * 110 : 0;
      if (activo) { const w = k === 2 ? 40 : 26, h = k === 2 ? 24 : 14; e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - w + 4, y: e.y + e.h - h - 3, w, h }; if (e.sono <= k) { e.sono = k + 1; sfx('slash'); } }
    } },
  // Halconero: lanza el halcón como un bumerán que vuelve al guante
  halconero: { n: 'cetreria', prep: .5, dur: .4, pausa: .6, peso: 1.6, magia: true,
    inicio(e) {
      const ox = e.x + e.w / 2 + e.dir * 8, oy = e.y + e.h * .4, dy = p.y + p.h / 2 - oy;
      balas.push({ x: ox, y: oy, vx: e.dir * 260, vy: dy * 1.2, ax: -e.dir * 360, g: -dy * 2, r: 3, vida: 1.6, tipo: 'halcon', guiada: 0 });
      if (e.fase === 2) balas.push({ x: ox, y: oy - 10, vx: e.dir * 220, vy: -60, ax: -e.dir * 300, g: 80, r: 3, vida: 1.6, tipo: 'halcon', guiada: 0 });
      sfx('dash');
    } },
  // Daimyō: iaijutsu: marca una línea en el piso, envaina, y cruza la arena en un instante
  daimyo: { n: 'iai', prep: .3, dur: 1.0, pausa: 1.1, peso: 1.4,
    inicio(e) { e.tT = 0; e.desde = e.x; e.hasta = clampJ(p.x + p.w / 2 + e.dir * 50 - e.w / 2, TILE, W - TILE - e.w); e.cortado = 0; },
    tick(e, d, dt) {
      e.tT += dt; e.vx = 0;
      if (e.tT < .65) { lineaAviso(e.y + e.h * .55, '#ffd890'); return; }
      if (e.cortado && e.tT < .8) e.golpe = e.corte;
      if (!e.cortado) { e.cortado = 1; const a = Math.min(e.desde, e.hasta), b = Math.max(e.desde, e.hasta) + e.w; e.x = e.hasta; e.golpe = e.corte = { x: a, y: e.y + 4, w: b - a, h: e.h - 6 }; sfx('slash'); flashT = .08; shake = .35;
        for (let x = a; x < b; x += 6) particles.push({ x, y: e.y + e.h * .55, vx: 0, vy: 0, life: .3, max: .3, c: '#fff4d0', s: 1.1, g: 0, a: 1 }); }
    } },
  // Oni de la fragua: martillazo y una fila de columnas de fuego que avanza hacia vos
  'oni-fragua': { n: 'yunque', prep: .7, dur: .9, pausa: .8, peso: 1.6,
    inicio(e) { e.vx = 0; e.picos = 0; e.tT = 0; shake = .4; sfx('e:choque'); },
    tick(e, d, dt) {
      e.vx = 0; e.tT -= dt;
      if (e.tT <= 0 && e.picos < 9) {
        e.tT = .08; const x = e.x + e.w / 2 + e.dir * (24 + e.picos * 16); e.picos++;
        if (x > TILE && x < W - TILE) for (let k = 0; k < 2; k++) balas.push({ x: x + k * 4, y: e.y + e.h - 4, vx: 0, vy: -240 - k * 60, g: 600, r: 3, vida: .9, tipo: 'fuego', guiada: 0 });
      }
    } },
  // Yuki-onna: ventisca: el viento te empuja contra la pared mientras vuelan carámbanos
  'yuki-onna': { n: 'ventisca', prep: .8, dur: 2.0, pausa: 1.0, peso: 1.5, magia: true,
    inicio(e) { e.tT = 0; },
    tick(e, d, dt) {
      const dir = Math.sign(p.x - e.x) || 1; empujarJugador(dir * 45 * dt); e.tT -= dt;
      for (let i = 0; i < 2; i++) particles.push({ x: dir > 0 ? TILE : W - TILE, y: TILE * 2 + Math.random() * (H - TILE * 4), vx: dir * (220 + Math.random() * 80), vy: 10, life: 1.2, max: 1.2, c: '#e8f4ff', s: .7, g: 0, a: 1 });
      if (e.tT <= 0) { e.tT = .36; const y = p.y + p.h / 2 + (Math.random() - .5) * 50; balas.push({ x: dir > 0 ? TILE + 2 : W - TILE - 2, y, vx: dir * 180, vy: 0, g: 0, r: 2.4, vida: 2, tipo: 'nieve', guiada: 0 }); }
    } },
  // Gran tengu: un tornado alto y lento que cruza la arena (se pasa con el impulso)
  'gran-tengu': { n: 'tornado', prep: .6, dur: .5, pausa: .6, peso: 1.5, magia: true,
    inicio(e) {
      const x = e.x + e.w / 2, dir = Math.sign(p.x - x) || 1, y0 = suelo(x) - 5;
      for (let k = 0; k < 5; k++) balas.push({ x: x + Math.sin(k) * 3, y: y0 - k * 9, vx: dir * 75, vy: 0, g: 0, r: 3.4, vida: 4, tipo: 'viento', guiada: 0 });
      sfx('dash');
    } },
  // El maestro: el corte del vacío: una línea que cruza toda la sala a tu altura; hay que saltar
  maestro: { n: 'vacio', prep: .5, dur: 1.0, pausa: .9, peso: 1.3,
    inicio(e) { e.tT = 0; e.linea = p.y + p.h - 6; e.cortado = 0; },
    tick(e, d, dt) {
      e.tT += dt; e.vx = 0;
      if (e.tT < .7) { lineaAviso(e.linea, '#ff4a5a'); return; }
      if (e.tT < .85) { e.golpe = { x: TILE, y: e.linea - 3, w: W - 2 * TILE, h: 6 }; if (!e.cortado) { e.cortado = 1; sfx('slash'); flashT = .1; shake = .3; } }
    } },
  // Umibōzu: traga agua y te arrastra hacia la boca; al final escupe un anillo
  umibozu: { n: 'tragar', prep: .6, dur: 2.0, pausa: .7, peso: 1.6, magia: true,
    tick(e, d, dt) {
      const bx = e.x + e.w / 2, by = e.y + e.h * .55, dx = bx - (p.x + p.w / 2), n = Math.abs(dx) || 1;
      empujarJugador(dx / n * 70 * dt);
      e.golpe = { x: bx - 10, y: by - 8, w: 20, h: 16 };
      if (Math.random() < dt * 30) particles.push({ x: bx + (Math.random() - .5) * 120, y: by + (Math.random() - .5) * 60, vx: 0, vy: 0, life: .4, max: .4, c: '#9ad8e8', s: .7, g: 0, a: 1 });
    },
    fin(e) { for (let k = 0; k < 12; k++) { const a = k * TAU / 12; balas.push({ x: e.x + e.w / 2, y: e.y + e.h * .55, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, g: 0, r: 2.6, vida: 3, tipo: 'nieve', guiada: 0 }); } sfx('tiro'); } },
  // Lo sellado: tentáculos de tinta que salen del piso donde estás, uno detrás de otro
  sellado: { n: 'tinta', prep: .6, dur: 1.9, pausa: .6, peso: 1.6, magia: true,
    inicio(e) { e.tT = 0; e.tiros = 0; },
    tick(e, d, dt) {
      e.tT -= dt;
      if (e.tT <= 0 && e.tiros < (e.fase === 2 ? 6 : 4)) {
        e.tT = .35; e.tiros++; const x = p.x + p.w / 2 + p.vx * .2, y = suelo(x);
        balas.push({ x, y: y - 3, vx: 0, vy: -260, g: 600, r: 3.4, vida: .9, espera: .45, tipo: 'tinta', guiada: 0 });
      }
    } },
  // Kitsune: suelta zorros de fuego que corren por el piso hacia vos
  kitsune: { n: 'zorros', prep: .6, dur: 1.0, pausa: .6, peso: 1.6, magia: true,
    inicio(e) { e.tT = 0; e.tiros = 0; },
    tick(e, d, dt) {
      e.tT -= dt; e.vx = 0;
      if (e.tT <= 0 && e.tiros < 3) {
        e.tT = .3; e.tiros++; const x = e.x + e.w / 2, dir = Math.sign(p.x - x) || 1;
        balas.push({ x, y: e.y + e.h - 4, vx: dir * (130 + e.tiros * 25), vy: 0, g: 0, r: 3, vida: 3, tipo: 'zorro', guiada: 0, rueda: true });
        sfx('tiro');
      }
    } },
};
FIRMAS.tetsu2 = FIRMAS.tetsu; FIRMAS.tetsu3 = FIRMAS.tetsu;
for (const [id, m] of Object.entries(FIRMAS)) {
  if (!JEFES[id] || id === 'tetsu') continue;
  JEFES[id].g.golpes.push(m);
  if (m.magia) MAGIA.add(m.n);
}

/* Sargento: si le encadenás 4 tajos en menos de 2 s, golpea el tambor y la onda corta te despide (aviso 0,35 s:
   el tambor brilla y suena el redoble). Hay que leerlo: alejarse o saltar, no seguir pegando. */
const EMPUJE_TAMBOR = { n: 'empuje', prep: .35, dur: .16, pausa: 1, peso: 0,   // la pausa larga: lo que te despidió te deja volver a castigar
  inicio(e) { sfx('taiko'); shake = Math.max(shake, .25); inkSpray(e.x + e.w / 2, e.y + e.h * .5, 16, 0, 200, false); },
  tick(e) {
    e.vx = 0; e.golpe = { x: e.x - 30, y: e.y - 4, w: e.w + 60, h: e.h + 4 };
    if (overlap(p, e.golpe)) { const s = Math.sign(p.x + p.w / 2 - (e.x + e.w / 2)) || 1; p.vx = s * 260; p.vy = Math.min(p.vy, -150); p.recoilT = Math.max(p.recoilT || 0, .25); }
  } };
// cargando o pegando con el cuerpo (tajo, embestida, salto) tiene coraza: no se corta ni da ki; los golpes ahí no cuentan para el tambor
const sinKiSargento = e => (e.st === 'prep' || e.st === 'golpe') && e.mov && e.mov !== EMPUJE_TAMBOR && ((!e.mov.magia && e.mov.n !== 'invocar') || (e.mov.n === 'tambor' && e.st === 'golpe'));   // también mientras toca el tambor
function paradaSargento(e, dir, aim) {
  // coraza de verdad: cargando, pegando con el cuerpo o gritando, el tajo rebota con chispa (el kiai sí entra)
  if (sinKiSargento(e) || e.st === 'grito') { chispaCapitan(e, dir, aim === 'down'); if (aim !== 'down') { p.vx = dir * -150; p.recoilT = Math.max(p.recoilT || 0, .1); } return false; }
  e.racha = (e.rachaT > 0 ? e.racha || 0 : 0) + 1; e.rachaT = 2;
  // pegarle sin parar: el tambor te despide (salvo en su pausa, la ventana)
  if (e.racha >= 4 && e.st !== 'pausa' && e.mov !== EMPUJE_TAMBOR) { e.racha = 0; e.mov = EMPUJE_TAMBOR; e.st = 'prep'; e.stT = EMPUJE_TAMBOR.prep; e.vx = 0; e.tambores = 0; e.vozPend = false; sfx('aviso:sargento:empuje'); }   // el empuje no se cuenta con el tambor: un grito corto
  return true;
}
{
  const crear0 = JEFES.sargento.crear, upd0 = JEFES.sargento.update;
  JEFES.sargento.crear = (x, y) => Object.assign(crear0(x, y), { parada: paradaSargento, sinKi: sinKiSargento });
  JEFES.sargento.update = (e, dt, activo) => { e.rachaT = (e.rachaT || 0) - dt; upd0(e, dt, activo); };
}
