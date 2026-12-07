/* ---------- Bestiario: los enemigos comunes de cada zona ----------
   Datos: BESTIAS[id] = { nombre, kanji, zona, w, h, hp, mon, tipo, ...parámetros, dibujar(g, e, t) }.
   En Tiled van como objetos de clase «enemigo» (nombre = id; el punto es donde pisa). El ashigaru lancero
   y el onibi siguen siendo los tiles «e» y «f» (09-enemies.js).
   Tipos de movimiento (MOVS), combinables con parámetros:
     patrulla  camina y da vuelta en bordes/paredes; embiste (corrida) o golpe (caja delante); persigue
     salta     brinca hacia el jugador cada tanto
     vuela     flota en onda; persigue o «picada» (se tira en diagonal y vuelve)
     tirador   apunta y dispara (de pie, caminando o volando)
     techo     colgado del techo: se suelta cuando pasás abajo y sigue con «luego»
     oculto    (cualquiera) disfrazado o enterrado hasta que te acercás; no lastima mientras tanto
     ninja     humo: aparece detrás tuyo y tajea; puede tirar kunai
     gira      quieto; si te acercás gira y pega a los dos lados (espantapájaros)
     alarma    al verte toca la campana: los demás de la sala se apuran; después huye
     rueda     rueda rápido y rebota en las paredes
     trampa    va y viene; no se le puede pegar
     copia     te imita en espejo (discípulo sombra, ecos)
     nada      te sigue despacio atravesando paredes
   guardia: con la guardia arriba, los tajos de frente rebotan; se le pega por la espalda, desde arriba
   (pogo) o justo después de que ataca. firme: no retrocede al pegarle.
   El dibujo es PROVISORIO (procedural, origen en los pies, mirando a la derecha) hasta que cada uno
   tenga su títere como el ashigaru y el onibi. */
const BESTIAS = {};
let balas = [];
// (sus sonidos están en 07-audio.js, RECETAS)
const ZMON = { aldea: [3, 5], bosque: [4, 7], cuevas: [5, 8], arrozales: [5, 9], ciudad: [6, 10], muralla: [7, 11], forja: [8, 12], paso: [8, 13], santuario: [9, 14], sumergida: [9, 14], abismo: [10, 16], torii: [0, 0] };
function B(id, d) {
  BESTIAS[id] = Object.assign({ id, w: 12, h: 12, hp: 2, tipo: 'patrulla', vel: 28, vista: 150, color: '#c8c0b0' }, d);
  if (!BESTIAS[id].mon) BESTIAS[id].mon = ZMON[BESTIAS[id].zona] || [2, 4];
  return BESTIAS[id];
}

function crearBestia(id, fx, fy, invocado) {   // fx, fy: donde pisa
  const d = BESTIAS[id];
  const e = { kind: 'bestia', id, def: d, x: fx - d.w / 2, y: fy - d.h, w: d.w, h: d.h, vx: 0, vy: 0,
    dir: Math.random() < .5 ? -1 : 1, hp: d.hp, max: d.hp, hurt: 0, kbT: 0, kb: 0, alive: true, onGround: false,
    anim: Math.random() * 6, st: d.oculto && !invocado ? 'oculto' : (d.tipo === 'techo' || d.tipo === 'murcielago' || d.tipo === 'arana') && !invocado ? 'colgado' : 'base', stT: 0, cd: .6 + Math.random() * 1.2,
    x0: fx - d.w / 2, y0: fy - d.h, oculto: !!d.oculto && !invocado, golpe: null, aire: false, invocado: !!invocado };
  if (d.tipo === 'techo' && !invocado) {   // subir hasta tocar el techo
    while (e.y > 2 && !isSolid(Math.floor((e.x + e.w / 2) / TILE), Math.floor((e.y - 1) / TILE))) e.y -= 1;
    e.y0 = e.y;
  }
  if (d.tipo === 'techo' && invocado) e.st = 'base';
  enemies.push(e);
  return e;
}
function prepararBestias(room) {
  balas = [];
  for (const o of room.objs || []) if (o.t === 'enemigo' && BESTIAS[o.id] && !cercaDeLinterna(room, o.x, o.y)) { const sid = room.key + ':' + o.id + ':' + o.x + ',' + o.y; if (!yaMurio(room.key, sid)) crearBestia(o.id, o.x, o.y).sid = sid; }
  prepararSalaJefe(room);   // 49-jefes-zonas.js: portones que ya abrió un jefe vencido
}

// ---------------- movimiento ----------------
function verJugador(e) {
  const dx = p.x + p.w / 2 - (e.x + e.w / 2), dy = p.y + p.h / 2 - (e.y + e.h / 2);
  return { dx, dy, d: Math.hypot(dx, dy) };
}
function andar(e, dt, vel, girar = true) {
  if (e.kbT > 0) { e.kbT -= dt; e.vx = e.kb; } else if (vel !== undefined) e.vx = vel;
  e.vy = Math.min(e.vy + GRAV_E * dt, MAX_FALL);
  const pared = moveX(e, e.vx * dt, false);
  if (pared && !girar && e.def && e.def.tipo !== 'vuela' && !e.def.vuela) saltaEscalon(e, Math.sign(e.vx));
  moveY(e, e.vy * dt);
  e.x = Math.max(0, Math.min(W - e.w, e.x));
  let borde = false;
  if (e.onGround && e.kbT <= 0 && Math.abs(e.vx) > 1) {
    const fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
    borde = fx < 0 || fx > W || !isSolid(Math.floor(fx / TILE), Math.floor((e.y + e.h + 2) / TILE))
      || (girar && tileAt(Math.floor((fx + Math.sign(e.vx) * 4) / TILE), Math.floor((e.y + e.h - 2) / TILE)) === '^');   // patrullando no se mete en los pinchos
  }
  if (girar && e.kbT <= 0 && (pared || borde)) e.dir *= -1;
  return pared || borde;
}
function volar(e, dt) {
  if (e.kbT > 0) e.kbT -= dt;
  const choca = (x, y) => isSolid(Math.floor(x / TILE), Math.floor(y / TILE));
  const nx = e.x + e.vx * dt, hx = e.vx > 0 ? nx + e.w : nx;
  if (nx < 0 || nx + e.w > W || choca(hx, e.y + 2) || choca(hx, e.y + e.h - 2)) { e.vx = -e.vx * .5; e.dir = -e.dir; } else e.x = nx;
  const ny = e.y + e.vy * dt, hy = e.vy > 0 ? ny + e.h : ny;
  if (ny < 0 || ny + e.h > H || choca(e.x + 2, hy) || choca(e.x + e.w - 2, hy)) e.vy = -e.vy * .5; else e.y = ny;
}
function golpeDe(e, d) {
  const [w, h] = d.golpe || [16, 8];
  return { x: e.dir > 0 ? e.x + e.w - 2 : e.x - w + 2, y: e.y + e.h - h - (d.golpeY || 2), w, h };
}
function disparar(e, vx, vy, b) {
  const d = e.def;
  balas.push(Object.assign({ x: e.x + e.w / 2 + e.dir * e.w * .45, y: e.y + e.h * (d.tiroY || .4), vx, vy, g: 0, r: 2.2, vida: 3.5, tipo: 'flecha', guiada: 0 }, b || {}));
  sfx('tiro');
}
function apuntar(e, vel) {
  const x = e.x + e.w / 2, y = e.y + e.h * (e.def.tiroY || .4);
  const dx = p.x + p.w / 2 - x, dy = p.y + p.h / 2 - y, n = Math.hypot(dx, dy) || 1;
  return [dx / n * vel, dy / n * vel];
}
function humoNinja(x, y) {
  sfx('humo');
  for (let i = 0; i < 14; i++) particles.push({ x: x + (Math.random() - .5) * 12, y: y + (Math.random() - .5) * 12, vx: (Math.random() - .5) * 60, vy: -10 - Math.random() * 30, life: .7, max: .7, c: i % 2 ? '#8a8898' : '#c8c4d0', s: 1.6, g: -10, a: .8 });
}

const MOVS = {
  patrulla(e, d, dt, v) {
    const k = e.alerta ? 1.5 : 1;
    if (e.st === 'base') {
      if (d.persigue && Math.abs(v.dx) < d.vista && Math.abs(v.dy) < 34 && e.kbT <= 0 && respawnT <= 0) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel * k);
      if ((d.embiste || d.golpe) && e.cd <= 0 && respawnT <= 0 && Math.sign(v.dx) === e.dir && Math.abs(v.dx) < (d.alcance || 64) && Math.abs(v.dy) < 22) { e.st = 'prepara'; e.stT = d.prep || .42; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'ataque'; e.stT = d.atq || .3; sfx('e:embestida'); }
    } else if (e.st === 'ataque') {
      const corre = d.embiste ? e.dir * (d.velAtq || 150) : 0;
      if (andar(e, dt, corre, false) && d.embiste) e.stT = 0;
      if (d.golpe) e.golpe = golpeDe(e, d);
      e.stT -= dt;
      if (e.stT <= 0) { e.st = d.guardia ? 'abierto' : 'base'; e.stT = .75; e.cd = (d.cdAtq || 1.2) / k; }
    } else if (e.st === 'abierto') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) e.st = 'base';
    }
  },
  // aldeano de ceniza: se arrastra, levanta los brazos y se tira encima; después queda en el piso tratando de levantarse
  ceniza(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && Math.abs(v.dx) < 44 && Math.abs(v.dy) < 24 && respawnT <= 0) { e.st = 'prepara'; e.stT = .5; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .3; sfx('e:zarpazo'); }
    } else if (e.st === 'ataque') {
      if (andar(e, dt, e.dir * 150, false)) e.stT = 0;
      e.golpe = { x: e.dir > 0 ? e.x + 2 : e.x - 10, y: e.y + 4, w: e.w + 8, h: e.h - 4 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'caido'; e.stT = 1.1; for (let i = 0; i < 10; i++) particles.push({ x: e.x + e.w / 2 + (Math.random() - .5) * 14, y: e.y + e.h - 2, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, life: .7, max: .7, c: '#8a847e', s: .9, g: 120, a: 1 }); }
    } else if (e.st === 'caido') {   // en el piso: la ventana para castigarlo
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1; }
    }
  },
  // monje congelado: clava el shakujō y una hilera de púas de hielo sale del piso hacia vos
  helado(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, Math.abs(v.dx) > 40 ? e.dir * d.vel : 0);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 30 && respawnT <= 0) { e.st = 'prepara'; e.stT = .7; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .75; e.picos = 0; e.picoT = 0; shake = Math.max(shake, .15); sfx('e:choque'); }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt; e.picoT -= dt;
      if (e.stT > .3) e.golpe = golpeDe(e, { golpe: [12, 8] });
      if (e.picos < 7 && e.picoT <= 0) {   // una púa cada tanto, cada vez más lejos
        e.picoT = .07; const x = e.x + e.w / 2 + e.dir * (16 + e.picos * 13); e.picos++;
        if (isSolid(Math.floor(x / TILE), Math.floor((e.y + e.h + 4) / TILE)) && !isSolid(Math.floor(x / TILE), Math.floor((e.y + e.h - 4) / TILE)))
          balas.push({ x, y: e.y + e.h - 3, vx: 0, vy: -150, g: 560, r: 3, vida: .5, tipo: 'pico', guiada: 0 });
        else e.picos = 7;   // se corta en el borde
      }
      if (e.stT <= 0) { e.st = 'base'; e.cd = 2; }
    }
  },
  // ahogado: se hunde en el piso, viaja por debajo hasta vos y sale agarrándote desde abajo
  ahogado(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 30 && respawnT <= 0) { e.st = 'hunde'; e.stT = .5; }
    } else if (e.st === 'hunde') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'esconde'; e.oculto = true; e.stT = 1.1; }
    } else if (e.st === 'esconde') {   // bajo tierra: sólo burbujas
      const dx = p.x + p.w / 2 - (e.x + e.w / 2);
      andar(e, dt, Math.sign(dx) * 95, false); e.stT -= dt;
      if (Math.random() < dt * 14) particles.push({ x: e.x + e.w / 2 + (Math.random() - .5) * 8, y: e.y + e.h - 1, vx: 0, vy: -25, life: .4, max: .4, c: '#9ad0e0', s: .7, g: 0, a: 1 });
      if (Math.abs(dx) < 6 || e.stT <= 0) { e.st = 'ataque'; e.oculto = false; e.stT = .5; e.dir = Math.sign(dx) || e.dir; sfx('e:zarpazo'); }
    } else if (e.st === 'ataque') {   // sale con los brazos arriba
      andar(e, dt, 0, false);
      if (e.stT > .15) e.golpe = { x: e.x - 4, y: e.y - 6, w: e.w + 8, h: e.h + 4 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.8; }
    }
  },
  // monje sellador: reza y tira tres ofuda que se clavan en el aire alrededor tuyo y quedan un rato como jaula
  sellador(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, v.d < 70 ? -e.dir * d.vel : 0, false);   // guarda distancia
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .8; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .3;
        const ox = e.x + e.w / 2 + e.dir * 5, oy = e.y + e.h * .4, px = p.x + p.w / 2, py = p.y + p.h / 2;
        for (const [ax, ay] of [[-26, -4], [0, -24], [26, -4]]) {
          const tx = px + ax, ty = py + ay;
          balas.push({ x: ox, y: oy, vx: (tx - ox) / .45, vy: (ty - oy) / .45, g: 0, r: 2.6, vida: 3, para: .45, tipo: 'ofuda', guiada: 0 });
        }
        sfx('tiro');
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2.8; }
    }
  },
  // karasu-tengu: vuela; de cerca, abanicazo que te empuja con plumas; de lejos, se tira en picada
  karasu(e, d, dt, v) {
    const flotar = () => {
      e.vx += ((Math.abs(v.dx) > 60 ? e.dir * d.vel : 0) - e.vx) * Math.min(1, dt * 2);
      e.vy = (e.y0 + Math.sin(e.anim * 1.6) * 8 - e.y) * 2.5; volar(e, dt);
    };
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      flotar();
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) {
        if (v.d < 80) { e.st = 'prepara'; e.stT = .45; e.picadaPend = false; } else { e.st = 'prepara'; e.stT = .45; e.picadaPend = true; sfx('aviso:cazador'); }   // la picada AVISA 0,45 s (pose de preparación) antes de lanzarse
      }
    } else if (e.st === 'prepara') {
      e.vx *= .9; flotar(); e.stT -= dt;
      if (e.stT <= 0 && e.picadaPend) { e.picadaPend = false; e.st = 'picada'; e.stT = .8; const [vx, vy] = apuntar(e, 230); e.vx = vx; e.vy = vy; sfx('dash'); }
      else if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .3; sfx('dash');
        for (let k = -1; k <= 1; k++) { const [vx, vy] = apuntar(e, 200); const a = k * .25, c = Math.cos(a), s = Math.sin(a); disparar(e, vx * c - vy * s, vx * s + vy * c, { tipo: 'viento', r: 2.4, vida: .9 }); }
        const fx = p.x + p.w / 2 - (e.x + e.w / 2);
        if (Math.sign(fx) === e.dir && Math.abs(fx) < 110 && Math.abs(v.dy) < 50) { p.vx = e.dir * 320; p.vy = Math.min(p.vy, -120); }   // la ráfaga te empuja
      }
    } else if (e.st === 'ataque') {
      e.vx *= .9; flotar(); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.8; }
    } else if (e.st === 'picada') {
      volar(e, dt); e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; e.stT -= dt;
      if (e.stT <= 0) { e.st = 'sube'; e.stT = 1.2; }
    } else if (e.st === 'sube') {   // vuelve a su altura
      e.vx *= .95; e.vy = (e.y0 - e.y) * 2; volar(e, dt); e.stT -= dt;
      if (e.stT <= 0 || Math.abs(e.y - e.y0) < 4) { e.st = 'base'; e.cd = 1.6; }
    }
  },
  // oni herrero: martillazo que salpica brasas y deja el piso ardiendo un rato
  oni(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel * (v.d < d.vista ? 1.3 : 1));
      if (e.cd <= 0 && Math.abs(v.dx) < 40 && Math.abs(v.dy) < 26 && respawnT <= 0) { e.st = 'prepara'; e.stT = .7; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .4; shake = Math.max(shake, .3); sfx('e:choque');
        const x = e.x + e.w / 2 + e.dir * 16, y = e.y + e.h - 3;
        for (let k = 0; k < 4; k++) balas.push({ x, y: y - 4, vx: e.dir * (40 + k * 35) * (k % 2 ? 1 : -.6), vy: -190 - k * 20, g: 480, r: 2, vida: 1.4, tipo: 'fuego', guiada: 0 });
        balas.push({ x, y: y - 1, vx: 0, vy: 0, g: 0, r: 3.5, vida: 1.6, tipo: 'fuego', guiada: 0 });   // el piso ardiendo
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); if (e.stT > .25) e.golpe = golpeDe(e, { golpe: [20, 14] });
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.5; }
    }
  },
  // kappa: empujón de sumo si estás cerca, escupitajo en arco si no; si le pegás desde arriba se le vuelca el plato
  kappa(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 30 && respawnT <= 0) { e.empuja = Math.abs(v.dx) < 50; e.st = e.empuja ? 'prepara' : 'escupe'; e.stT = e.empuja ? .45 : .5; e.tiro = 0; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .28; sfx('e:embestida'); }
    } else if (e.st === 'ataque') {   // el empujón
      if (andar(e, dt, e.dir * 160, false)) e.stT = 0;
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 8, y: e.y + 3, w: 10, h: e.h - 5 };
      if (p.inv > .9 && overlap(p, { x: e.x - 12, y: e.y, w: e.w + 24, h: e.h })) p.vx = e.dir * 300;   // te arroja lejos
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.3; }
    } else if (e.st === 'escupe') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (!e.tiro && e.stT < .25) { e.tiro = 1; const [vx] = apuntar(e, 150); disparar(e, vx, -170, { tipo: 'nieve', g: 380, r: 3 }); }
      if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.3; }
    } else if (e.st === 'aturdido') {   // el plato vacío: se tambalea y recibe más daño
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = .4; }
    }
  },
  // samurái acorazado: carga con el hombro (no frena aunque le pegues) o barrido bajo que hay que saltar
  acorazado(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 26 && respawnT <= 0) { e.carga = Math.abs(v.dx) > 50; e.st = 'prepara'; e.stT = e.carga ? .55 : .7; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = e.carga ? 'carga' : 'ataque'; e.stT = e.carga ? .8 : .35; sfx(e.carga ? 'lunge' : 'slash'); }
    } else if (e.st === 'carga') {
      if (andar(e, dt, e.dir * 190, false)) { e.stT = 0; shake = Math.max(shake, .3); }
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 6, y: e.y + 2, w: 10, h: e.h - 4 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'abierto'; e.stT = .7; }
    } else if (e.st === 'ataque') {   // barrido bajo: pega al ras del piso
      andar(e, dt, 0, false);
      e.golpe = { x: e.x - 18, y: e.y + e.h - 6, w: e.w + 36, h: 6 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'abierto'; e.stT = .6; }
    } else if (e.st === 'abierto') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.6; }
    }
  },
  // ninja de la ciudad: salta atrás tirando un abanico de kunai, después te cruza con un tajo de pasada
  ninja2(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel * (v.d < d.vista ? 1.3 : 1));
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .28; e.pasada = Math.abs(v.dx) < 70 && Math.random() < .55; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        if (e.pasada) { e.st = 'ataque'; e.stT = .32; e.dir = Math.sign(v.dx) || e.dir; sfx('slash'); }
        else { e.st = 'lanza'; e.stT = .5; e.vy = -230; e.vx = -e.dir * 120; e.tiro = 0; }
      }
    } else if (e.st === 'lanza') {
      andar(e, dt, undefined, false); e.stT -= dt;
      if (!e.tiro && e.stT < .32) { e.tiro = 1; for (let k = -1; k <= 1; k++) { const [vx, vy] = apuntar(e, 230); const a = k * .2, c = Math.cos(a), s = Math.sin(a); disparar(e, vx * c - vy * s, vx * s + vy * c, { tipo: 'kunai', r: 2 }); } }
      if (e.stT <= 0 && e.onGround) { e.vx = 0; e.st = 'base'; e.cd = d.cdAtq || 1.6; }
    } else if (e.st === 'ataque') {   // te cruza: sigue de largo hasta pasarte
      if (andar(e, dt, e.dir * 260, false)) e.stT = 0;
      e.golpe = { x: e.x - 4, y: e.y + 3, w: e.w + 8, h: e.h - 4 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'retrocede'; e.stT = .45; e.vy = -200; e.vx = e.dir * 60; }
    } else if (e.st === 'retrocede') {
      andar(e, dt, undefined, false); e.stT -= dt;
      if (e.stT <= 0 && e.onGround) { e.vx = 0; e.dir = -e.dir; e.st = 'base'; e.cd = d.cdAtq || 1.6; }
    }
  },
  // arcabucero: se arrodilla y apunta (la mecha avisa), tiro muy rápido; después recarga y queda expuesto
  arcabucero(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, v.d < d.vista ? 0 : e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 28 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep || 1.1; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.dir = Math.sign(v.dx) || e.dir; e.stT -= dt;
      if (e.stT <= 0) { disparar(e, e.dir * 380, 0, { tipo: 'bala', r: 2 }); e.st = 'ataque'; e.stT = .3; shake = Math.max(shake, .15); }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'recarga'; e.stT = d.recarga || 1.7; }
    } else if (e.st === 'recarga') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = .3; }
    }
  },
  // minero hueco: lejos clava el pico y caen piedras del techo sobre vos; cerca, golpe al piso con onda corta
  minero(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.derrumbe = Math.abs(v.dx) > 40; e.st = 'prepara'; e.stT = e.derrumbe ? .8 : .6; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .35; shake = Math.max(shake, .2); sfx('e:choque');
        if (e.derrumbe) {   // piedras desde el techo, alrededor del jugador
          for (let k = 0; k < 4; k++) {
            const x = Math.max(TILE * 2, Math.min(W - TILE * 2, p.x + p.w / 2 + (k - 1.5) * 22 + (Math.random() - .5) * 10));
            let y = p.y - 8; while (y > TILE && !isSolid(Math.floor(x / TILE), Math.floor((y - 4) / TILE))) y -= TILE;
            const yt = isSolid(Math.floor(x / TILE), Math.floor((y - 4) / TILE)) ? (Math.floor((y - 4) / TILE) + 1) * TILE + 3 : y;   // justo debajo del techo
            balas.push({ x, y: yt, vx: 0, vy: 20 + k * 15, g: 420, r: 2.8, vida: 3, tipo: 'semilla', guiada: 0 });
          }
        } else {   // golpe: onda corta a los dos lados
          for (const s of [-1, 1]) balas.push({ x: e.x + e.w / 2 + s * 8, y: e.y + e.h - 3, vx: s * 120, vy: 0, g: 0, r: 2.6, vida: .45, tipo: 'semilla', guiada: 0 });
        }
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false);
      if (!e.derrumbe && e.stT > .2) e.golpe = golpeDe(e, { golpe: [14, 10] });
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.8; }
    }
  },
  // monje guerrero: cerca gira la naginata (pega a los dos lados); a media distancia, estocada larga que lo arrastra
  sohei(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && Math.abs(v.dy) < 26 && respawnT <= 0) {
        if (Math.abs(v.dx) < 34) { e.st = 'molinete'; e.stT = .95; sfx('dash'); }
        else if (Math.abs(v.dx) < 96) { e.st = 'prepara'; e.stT = .55; }
      }
    } else if (e.st === 'molinete') {   // gira y avanza despacio
      andar(e, dt, e.dir * d.vel * .6, false);
      e.golpe = { x: e.x - 16, y: e.y - 6, w: e.w + 32, h: e.h + 4 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.4; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .36; sfx('e:estocada'); }
    } else if (e.st === 'ataque') {     // estocada: la naginata adelante y el cuerpo atrás de ella
      if (andar(e, dt, e.dir * 175, false)) e.stT = 0;
      e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - 30, y: e.y + 4, w: 30, h: 6 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'abierto'; e.stT = .65; }
    } else if (e.st === 'abierto') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.4; }
    }
  },
  // samurái de guardia: avanza con la guardia alta; si le pegás de frente contragolpea; tajo grande y queda abierto
  samurai(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, Math.abs(v.dx) > (d.alcance || 30) - 4 || v.d > d.vista ? e.dir * d.vel : 0);
      if (e.cd <= 0 && Math.abs(v.dx) < (d.alcance || 30) && Math.abs(v.dy) < 24 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep || .7; sfx(d.sfxPrep || 'e:tajo', (e.x - p.x) / 160); }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0 && d.finta && !e.fintaHecha && Math.random() < .3 && respawnT <= 0) { e.fintaHecha = true; e.stT = .45; e.vx = -e.dir * 30; sfx(d.sfxPrep || 'e:tajo', (e.x - p.x) / 160); }   // r9 ítem 3: finta — vuelve a cargar y recién entonces empuja
      else if (e.stT <= 0) { e.fintaHecha = false; e.st = 'ataque'; e.stT = .3; sfx(d.sfxAtq || 'slash', (e.x - p.x) / 160); }
    } else if (e.st === 'ataque') {
      andar(e, dt, e.dir * 60, false); e.golpe = golpeDe(e, { golpe: [22, 15], golpeY: 0 }); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'abierto'; e.stT = .85; if (d.sfxAbre) sfx(d.sfxAbre, (e.x - p.x) / 160); }
    } else if (e.st === 'contra') {   // contragolpe: 0,16 s de aviso (la hoja arriba, destello) y recién ahí el tajo
      e.stT -= dt;
      if (e.stT > .22) { andar(e, dt, 0, false); e.golpe = null; if (!e.contraAviso) { e.contraAviso = true; burst(e.x + e.w / 2 + e.dir * 6, e.y + 2, 6, ['#ffffff', '#cfeeff'], 90); } }
      else { andar(e, dt, e.dir * 40, false); e.golpe = golpeDe(e, { golpe: [18, 8], golpeY: 4 }); }
      if (e.stT <= 0) { e.st = 'base'; e.cd = .6; e.contraAviso = false; }
    } else if (e.st === 'abierto') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = (d.cdAtq || 1.4) + (d.cdVar ? (Math.random() * 2 - 1) * d.cdVar : 0); }   // cdVar: la espera no es siempre la misma
    }
  },
  // shinobi del humo: bomba de humo, desaparece, te cae encima con el tajo y se va con una voltereta
  shinobi(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel * (v.d < d.vista ? 1.6 : 1));
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .35; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { humoNinja(e.x + e.w / 2, e.y + e.h / 2); e.st = 'esconde'; e.stT = .65; e.oculto = true; }
    } else if (e.st === 'esconde') {   // nadie lo ve: aparece arriba tuyo (si hay lugar). Una sombra en el piso avisa dónde
      e.stT -= dt;
      if (e.stT < .45) e.sombraX = p.x + p.w / 2 - p.vx * .15;
      if (e.stT <= 0) {
        let y = p.y - 56;
        while (y < p.y - 16 && isSolid(Math.floor((p.x + p.w / 2) / TILE), Math.floor(y / TILE))) y += 8;
        e.x = Math.max(4, Math.min(W - e.w - 4, (e.sombraX ?? p.x + p.w / 2) - e.w / 2)); e.y = y; e.vx = 0; e.vy = 60;
        e.oculto = false; e.dir = p.face; e.st = 'ataque'; e.sombraX = null; humoNinja(e.x + e.w / 2, e.y + e.h / 2); sfx('slash');
      }
    } else if (e.st === 'ataque') {   // cae con el tajo hacia abajo
      andar(e, dt, undefined, false);
      e.golpe = { x: e.x - 3, y: e.y + e.h - 4, w: e.w + 6, h: 8 };
      if (e.onGround) { e.st = 'retrocede'; e.stT = .5; e.vy = -260; e.vx = -(Math.sign(v.dx) || 1) * 120; e.dir = Math.sign(v.dx) || e.dir; shake = Math.max(shake, .12); }
    } else if (e.st === 'retrocede') {
      andar(e, dt, undefined, false); e.stT -= dt;
      if (e.stT <= 0 && e.onGround) { e.vx = 0; e.st = 'base'; e.cd = d.cdAtq || 2.2; }
    }
  },
  // arquero: mantiene la distancia, tira directo y a veces una andanada en arco que cae alrededor tuyo
  arquero(e, d, dt, v) {
    const piso = lado => isSolid(Math.floor((e.x + e.w / 2 + lado * 14) / TILE), Math.floor((e.y + e.h + 4) / TILE));
    if (e.st === 'base' || e.st === 'retrocede') {
      const cerca = v.d < (d.distMin || 64) && Math.abs(v.dy) < 30, huye = -(Math.sign(v.dx) || 1);
      const pared = isSolid(Math.floor((e.x + e.w / 2 + huye * (e.w / 2 + 3)) / TILE), Math.floor((e.y + e.h / 2) / TILE)) || e.x + e.w / 2 + huye * 12 < 0 || e.x + e.w / 2 + huye * 12 > W;
      e.rincon = cerca && (pared || !piso(huye));
      const alcanzado = Math.abs(v.dx) < 34 && e.cd <= .6 && !e.rincon;   // lo alcanzaste huyendo: paso atrás y tiro a quemarropa
      if (cerca && !e.rincon && !alcanzado && respawnT <= 0) { e.st = 'retrocede'; e.dir = -huye; andar(e, dt, huye * d.vel * 2.2, false); }
      else if (alcanzado && respawnT <= 0) { e.st = 'prepara'; e.stT = .4; e.quema = true; e.andanada = false; e.dir = -huye; }
      else if (e.rincon && Math.abs(v.dx) < 34 && e.cd <= .6 && respawnT <= 0) { e.st = 'patada'; e.stT = .5; e.dir = -huye; sfx('aviso:arquero:patada', v.dx / -160); }   // arrinconado (pared o borde): patada
      else { if (e.st === 'retrocede') e.st = 'base'; andar(e, dt, v.d < d.vista ? 0 : e.dir * d.vel); }
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0 && (!cerca || e.rincon) && e.st !== 'patada') {   // arrinconado más lejos que la patada: tira igual
        e.andanada = Math.random() < .34 && v.d > 60; e.st = e.andanada ? 'alto' : 'prepara'; e.stT = e.andanada ? .85 : (d.prep || .6);
      }
    } else if (e.st === 'patada') {   // se agacha (aviso) y patea fuerte hacia adelante; te aleja, no te sigue
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT < .18 && e.stT > .02) e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 16, y: e.y + 6, w: 18, h: 7 };
      if (e.stT <= 0) { e.st = 'base'; e.cd = .9; }
    } else if (e.st === 'prepara' || e.st === 'alto') {
      andar(e, dt, e.quema ? -e.dir * 30 : 0, false); e.dir = Math.sign(v.dx) || e.dir; e.stT -= dt;
      if (e.st === 'prepara') e.mira = { x: p.x + p.w / 2, y: p.y + p.h / 2 };
      if (e.stT <= 0) {
        if (e.andanada) {   // tres flechas al cielo, que caen cerca tuyo
          const T = 1.5;
          for (let k = -1; k <= 1; k++) disparar(e, (v.dx + k * 26) / T, -225, { g: 300, tipo: 'flecha', vida: 4 });
        } else if (e.quema) { disparar(e, e.dir * 260, 0, { g: 0, tipo: 'flecha', noCorta: p.atkT > 0 }); e.quema = false; }   // un tajo que ya venía no la corta: hay que leer el aviso   // a quemarropa: recta al pecho
        else { const [vx, vy] = apuntar(e, 220); disparar(e, vx, vy - 30, { g: 110, tipo: 'flecha' }); }
        e.st = 'ataque'; e.stT = .3;
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'base'; e.cd = (d.cdAtq || 1.8) * (e.andanada ? 1.4 : 1); }
    }
  },
  // perros y lobos: acechan agazapados, saltan en arco a morder y retroceden de un brinco
  cazador(e, d, dt, v) {
    const k = e.alerta ? 1.4 : 1;
    if (e.st === 'base') {
      andar(e, dt, e.dir * d.vel * k);
      if (respawnT <= 0 && v.d < (d.vista || 150) && Math.abs(v.dy) < 56) { e.st = 'acecha'; e.dir = Math.sign(v.dx) || e.dir; }   // r7 ítem 4: también desde repisas de hasta 3 tiles de desnivel
    } else if (e.st === 'acecha') {   // se acerca despacio, agachado, hasta la distancia de salto
      e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, Math.abs(v.dx) > (d.salta || 58) ? e.dir * d.vel * 1.2 * k : 0, false);
      e.acechaT = (e.acechaT || 0) + dt;
      if (v.d > (d.vista || 150) * 1.3) { e.st = 'base'; e.acechaT = 0; }
      else if (e.acechaT > 1.5 && e.cd <= 0 && e.onGround && Math.abs(v.dx) < 120 && Math.abs(v.dx) > 22 && respawnT <= 0) { e.acechaT = 0; e.st = 'prepara'; e.stT = (d.prep || .35) / k; }   // r6 ítem 7: en un borde que no lo deja acercarse, salta en arco igual
      else if (Math.abs(v.dx) < 22 && e.onGround && (e.cd > 0 || Math.random() < .5)) {   // pegado: la mitad de las veces brinca atrás, la otra muerde a ras del piso
        if (Math.random() < .5) { e.st = 'retrocede'; e.stT = .3; e.vy = -150; e.vx = -e.dir * 50; }
        else { e.st = 'prepara'; e.stT = .25; e.tarasca = true; }
      }
      else if (Math.abs(v.dx) <= (d.salta || 58) + 4 && e.cd <= 0) { e.st = 'prepara'; e.stT = (d.prep || .35) / k; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0 && e.onGround && e.tarasca) { e.tarasca = false; e.st = 'tarasca'; e.stT = .12; e.vx = e.dir * 90; sfx('e:mordida'); }
      else if (e.stT <= 0 && e.onGround) {
        if (!e.amago && Math.random() < .3) { e.amago = true; e.st = 'amague'; e.stT = .3; e.vy = -110; e.vx = 0; sfx('amague'); }   // amaga: brinco corto sin morder, y enseguida el de verdad
        else { e.amago = false; e.st = 'ataque'; e.vy = -(d.saltoV || 240); e.vx = e.dir * (d.velAtq || 200) * k; e.aire = true; sfx('e:mordida'); }
      }
    } else if (e.st === 'tarasca') {   // tarascón a ras del piso: mordida corta adelante y derrapa (la ventana)
      andar(e, dt, undefined, false); e.stT -= dt;
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 8, y: e.y + e.h - 7, w: 10, h: 7 };
      if (e.stT <= 0) { e.st = 'derrapa'; e.stT = .4; }
    } else if (e.st === 'amague') {
      andar(e, dt, undefined, false); e.stT -= dt;
      if (e.stT <= 0 && e.onGround) { e.vx = 0; e.dir = Math.sign(v.dx) || e.dir; e.st = 'prepara'; e.stT = (d.prep || .35) * .6 / k; }
    } else if (e.st === 'ataque') {   // en el aire: la mordida va adelante
      andar(e, dt, undefined, false);
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 8, y: e.y + 1, w: 10, h: 7 };
      if (e.onGround && e.vy >= 0 && e.aire) { e.aire = false; e.st = 'derrapa'; e.stT = .6; e.vx *= .7; dust(e.x + e.w / 2, e.y + e.h, 5); }   // patina menos: la ventana queda a 30-40 px
    } else if (e.st === 'derrapa') {   // patina al caer, de espaldas a vos: si saltaste por encima, es tu momento
      e.vx = approach(e.vx, 0, 320 * dt); andar(e, dt, e.vx, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'retrocede'; e.stT = .3; e.vy = -150; e.dir = Math.sign(v.dx) || e.dir; e.vx = -e.dir * 50; }
    } else if (e.st === 'retrocede') {
      andar(e, dt, undefined, false); e.stT -= dt;
      if (e.stT <= 0 && e.onGround) { e.vx = 0; e.st = 'acecha'; e.acechaT = 0; e.cd = Math.min(e.cd, (d.cdAtq || .9) / k); }   // no pisa el cd corto de cuando le pegaron
    }
  },
  salta(e, d, dt, v) {
    andar(e, dt, undefined, false);
    if (e.onGround && e.vy >= 0) {
      if (e.aire) { e.aire = false; e.vx = 0; e.cd = d.cdSalto || 1.1; }
      if (e.kbT <= 0) e.vx = 0;
      if (e.cd <= 0 && respawnT <= 0) {
        const cerca = v.d < d.vista;
        if (d.prep && cerca && !e.listo) {   // se agacha un momento antes de saltar (aviso)
          if (!(e.prepT > 0)) { e.prepT = d.prep; e.st = 'prepara'; e.dir = Math.sign(v.dx) || e.dir; sfx('aviso:cazador'); }
          e.prepT -= dt; if (e.prepT > 0) return; e.prepT = 0; e.listo = true; e.st = 'base';
        }
        e.listo = false;
        e.dir = cerca ? (Math.sign(v.dx) || e.dir) : (Math.random() < .5 ? -1 : 1);
        const fx = e.x + e.w / 2 + e.dir * 28;
        if (!cerca && !isSolid(Math.floor(fx / TILE), Math.floor((e.y + e.h + 4) / TILE))) e.dir *= -1;
        e.vy = -(cerca ? d.salto || 340 : (d.salto || 340) * .6); e.vx = e.dir * (cerca ? d.vel : d.vel * .5); e.aire = true; sfx('brinco');
      }
    }
    if (d.golpe && e.aire) e.golpe = golpeDe(e, d);
  },
  vuela(e, d, dt, v) {
    const k = e.alerta ? 1.4 : 1;
    if (d.picada) {
      if (e.st === 'base') {
        e.vx += (e.dir * d.vel - e.vx) * Math.min(1, dt * 3);
        e.vy = (e.y0 + Math.sin(e.anim * 1.8) * 6 - e.y) * 3;
        if (e.x < e.x0 - 70 && e.dir < 0 || e.x > e.x0 + 70 && e.dir > 0) e.dir *= -1;
        if (e.cd <= 0 && v.d < d.vista && v.dy > -10 && respawnT <= 0) { e.st = 'prepara'; e.stT = .45; e.vx = 0; e.vy = -40; e.dir = Math.sign(v.dx) || e.dir; }
      } else if (e.st === 'prepara') {
        e.stT -= dt; e.vy *= .9;
        if (e.stT <= 0) { const [vx, vy] = apuntar(e, d.velAtq || 230); e.vx = vx; e.vy = vy; e.st = 'ataque'; e.stT = .7; sfx('e:mordida'); }
      } else if (e.st === 'ataque') {
        e.stT -= dt; if (e.stT <= 0) e.st = 'vuelve';
      } else {   // vuelve a su altura
        e.vx += ((e.x0 - e.x) * .8 - e.vx) * Math.min(1, dt * 2); e.vy += ((e.y0 - e.y) * 1.5 - e.vy) * Math.min(1, dt * 3);
        if (Math.abs(e.y - e.y0) < 6) { e.st = 'base'; e.cd = d.cdAtq || 1.6; }
      }
      volar(e, dt); return;
    }
    if (d.persigue && v.d < d.vista && respawnT <= 0) {
      const vel = (d.velP || 55) * k, tx = v.dx / (v.d || 1) * vel, ty = v.dy / (v.d || 1) * vel;
      const err = d.erratico ? Math.sin(e.anim * 9) * 60 : 0;
      e.vx += (tx - e.vx) * Math.min(1, dt * (d.giro || 2)); e.vy += (ty + err - e.vy) * Math.min(1, dt * (d.giro || 2));
      e.dir = Math.sign(e.vx) || e.dir;
    } else {
      e.vx += (e.dir * d.vel - e.vx) * Math.min(1, dt * 2);
      e.vy = (e.y0 + Math.sin(e.anim * (d.ondas || 2.2)) * (d.amp || 10) - e.y) * 2.5;
      if (e.x < e.x0 - (d.rango || 60) && e.dir < 0 || e.x > e.x0 + (d.rango || 60) && e.dir > 0) e.dir *= -1;
    }
    volar(e, dt);
  },
  tirador(e, d, dt, v) {
    if (d.vuela) {
      e.vx += ((d.vel ? e.dir * d.vel : 0) - e.vx) * Math.min(1, dt * 2);
      e.vy = (e.y0 + Math.sin(e.anim * 1.6) * 8 - e.y) * 2.5;
      if (e.x < e.x0 - 50 && e.dir < 0 || e.x > e.x0 + 50 && e.dir > 0) e.dir *= -1;
      volar(e, dt);
    } else andar(e, dt, e.st === 'base' && d.vel ? e.dir * d.vel : 0, true);
    const ve = v.d < d.vista && respawnT <= 0 && (!d.recto || Math.abs(v.dy) < 26);
    if (e.st === 'base') {
      if (ve) e.dir = Math.sign(v.dx) || e.dir;
      if (ve && e.cd <= 0) { e.st = 'prepara'; e.stT = d.prep || .6; e.dir = Math.sign(v.dx) || e.dir; }
    } else if (e.st === 'prepara') {
      e.stT -= dt;
      if (e.stT <= 0) {
        const T = d.tiro || {}, n = T.n || 1;
        for (let i = 0; i < n; i++) {
          let [vx, vy] = d.recto ? [e.dir * (T.vel || 220), 0] : apuntar(e, T.vel || 160);
          if (T.arco) vy -= T.arco;
          if (n > 1) { const a = (i - (n - 1) / 2) * .22, c = Math.cos(a), s = Math.sin(a); [vx, vy] = [vx * c - vy * s, vx * s + vy * c]; }
          disparar(e, vx, vy, { g: T.g || 0, tipo: T.tipo || 'flecha', r: T.r || 2.2, guiada: T.guiada || 0, vida: T.vida || 3.5 });
        }
        e.st = 'base'; e.cd = d.cdAtq || 2;
      }
    }
  },
  techo(e, d, dt, v) {
    if (e.st === 'colgado') {
      e.vx = 0; e.vy = 0; e.y = e.y0 + Math.sin(e.anim * 1.5) * 1.2;
      if (Math.abs(v.dx) < (d.suelta || 22) && v.dy > 0 && v.dy < 140 && respawnT <= 0) { e.st = 'cae'; e.vy = 20; }
      return;
    }
    const luego = d.luego || 'patrulla';
    if (e.st === 'cae') {
      if (luego === 'vuela') { e.st = 'base'; e.y0 = e.y + 30; return; }
      andar(e, dt, 0, false); if (e.onGround) { e.st = 'base'; e.cd = .5; }
      return;
    }
    MOVS[luego](e, d, dt, v);
  },
  ninja(e, d, dt, v) {
    if (e.st === 'base') {
      if (d.persigue && v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) {
        if (d.kunai && Math.random() < .5 && Math.abs(v.dy) < 40) { e.st = 'lanza'; e.stT = .35; e.dir = Math.sign(v.dx) || e.dir; }
        else {
          // humo: aparece detrás del jugador si ahí hay piso
          const bx = p.x + p.w / 2 - p.face * 22, by = p.y + p.h;
          const tx = Math.floor(bx / TILE), ty = Math.floor((by + 2) / TILE);
          if (bx > 8 && bx < W - 8 && isSolid(tx, ty) && !isSolid(tx, Math.floor((by - 8) / TILE))) {
            humoNinja(e.x + e.w / 2, e.y + e.h / 2); e.x = bx - e.w / 2; e.y = by - e.h; e.vy = 0; humoNinja(e.x + e.w / 2, e.y + e.h / 2);
            e.dir = p.face; e.st = 'prepara'; e.stT = .32;
          } else e.cd = .8;
        }
      }
    } else if (e.st === 'lanza') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { const [vx, vy] = apuntar(e, 230); disparar(e, vx, vy, { tipo: 'kunai', r: 2 }); e.st = 'base'; e.cd = d.cdAtq || 1.8; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .22; sfx('slash'); }
    } else if (e.st === 'ataque') {
      andar(e, dt, e.dir * 90, false); e.golpe = golpeDe(e, d); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.8; }
    }
  },
  gira(e, d, dt, v) {
    andar(e, dt, 0, false);
    if (e.st === 'base') { if (e.cd <= 0 && Math.abs(v.dx) < (d.alcance || 40) && Math.abs(v.dy) < 26 && respawnT <= 0) { e.st = 'prepara'; e.stT = .35; } }
    else if (e.st === 'prepara') { e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .55; sfx('e:barrido'); } }
    else if (e.st === 'ataque') {
      const [w, h] = d.golpe || [18, 8];
      e.golpe = { x: e.x + e.w / 2 - w - 4, y: e.y + e.h * .3, w: w * 2 + 8, h };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.4; }
    }
  },
  alarma(e, d, dt, v) {
    if (e.st === 'base') {
      andar(e, dt, e.dir * d.vel);
      if (v.d < d.vista && Math.abs(v.dy) < 40 && respawnT <= 0) { e.st = 'toca'; e.stT = 1.1; e.dir = Math.sign(v.dx) || e.dir; sfx('alarma'); }
    } else if (e.st === 'toca') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { for (const o of enemies) if (o.alive && o !== e) o.alerta = true; e.st = 'huye'; }
    } else { andar(e, dt, -(Math.sign(v.dx) || 1) * d.vel * 2.4); e.dir = -(Math.sign(v.dx) || 1); }
  },
  rueda(e, d, dt, v) {
    if (e.vx === 0 && e.onGround) e.vx = e.dir * d.vel;
    const pared = andar(e, dt, e.dir * d.vel, false);
    if (pared && e.onGround && e.kbT <= 0 && isSolid(Math.floor((e.dir > 0 ? e.x + e.w + 1 : e.x - 1) / TILE), Math.floor((e.y + e.h / 2) / TILE))) { e.dir *= -1; shake = Math.max(shake, .08); }
  },
  trampa(e, d, dt) {
    e.x = e.x0 + Math.sin(e.anim * (d.vel / 40)) * (d.rango || 4) * TILE;
  },
  copia(e, d, dt, v) {
    if (e.kbT > 0) { andar(e, dt, undefined, false); return; }
    const espejo = v.d < d.vista;
    andar(e, dt, espejo ? -p.vx * (d.espejo || .9) : e.dir * d.vel, !espejo);
    if (espejo) { e.dir = Math.sign(v.dx) || e.dir; if (p.vy < -300 && e.onGround) { e.vy = -JUMP_V * .95; } }
    if (e.st === 'base' && e.cd <= 0 && Math.abs(v.dx) < 30 && Math.abs(v.dy) < 20) { e.st = 'ataque'; e.stT = .2; sfx('slash'); }
    if (e.st === 'ataque') { e.golpe = golpeDe(e, d); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.3; } }
  },
  // mono saru: guarda distancia tirando piedras en arco; si te le pegás, cachetada y salto atrás
  saru(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, v.d < d.vista ? (Math.abs(v.dx) < 50 ? -e.dir * 40 : Math.abs(v.dx) > 100 ? e.dir * 40 : 0) : e.dir * 30, v.d >= d.vista);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0 && e.onGround) {
        if (Math.abs(v.dx) < 26 && Math.abs(v.dy) < 18) { e.st = 'ataque'; e.stT = .25; e.cerca = true; sfx('slash'); }
        else { e.st = 'prepara'; e.stT = .45; e.piedras = 2; }
      }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        const dx = p.x + p.w / 2 - (e.x + e.w / 2), T = .75;
        disparar(e, dx / T, -200, { tipo: 'semilla', g: (2 * (p.y + p.h / 2 - e.y - e.h * .4 + 200 * T)) / (T * T), r: 2.4 }); e.st = 'ataque'; e.stT = .25; e.cerca = false;
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); if (e.cerca && e.stT > .1) e.golpe = golpeDe(e, { golpe: [12, 8] });
      e.stT -= dt;
      if (e.stT <= 0) {
        if (e.cerca) { e.st = 'aire'; e.vy = -260; e.vx = -e.dir * 140; e.onGround = false; sfx('brinco'); }
        else if (--e.piedras > 0) { e.st = 'prepara'; e.stT = .35; } else { e.st = 'base'; e.cd = 1.6; }
      }
    } else if (e.st === 'aire') {
      andar(e, dt, undefined, false); if (e.onGround) { e.vx = 0; e.st = 'base'; e.cd = 1.2; }
    }
  },
  // tanuki: se golpea la panza, se hace bola y rueda hacia vos rebotando en las paredes; después queda mareado
  tanuki(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * 30);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 24 && respawnT <= 0) { e.st = 'prepara'; e.stT = .7; }
    } else if (e.st === 'prepara') {   // tambor de panza
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'rueda'; e.stT = 1.8; e.rebotes = 1; sfx('dash'); }
    } else if (e.st === 'rueda') {
      if (andar(e, dt, e.dir * 190, false)) { if (e.rebotes-- > 0) { e.dir *= -1; shake = Math.max(shake, .1); } else e.stT = 0; }
      e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; e.stT -= dt;
      if (e.stT <= 0) { e.st = 'aturdido'; e.stT = 1.2; e.vx = 0; }
    } else if (e.st === 'aturdido') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.4; }
    }
  },
  // komainu de piedra: cuida su lugar; salta y cae sobre vos haciendo saltar esquirlas a los dos lados
  komainu(e, d, dt, v) {
    if (e.st === 'base') {
      const lejos = Math.abs(e.x - e.x0) > 50;
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, lejos ? Math.sign(e.x0 - e.x) * 40 : (v.d < d.vista ? 0 : e.dir * 20));
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0 && e.onGround) { e.st = 'prepara'; e.stT = .55; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { const dx = p.x + p.w / 2 - (e.x + e.w / 2); e.vy = -330; e.vx = Math.max(-170, Math.min(170, dx / .9)); e.st = 'aire'; e.onGround = false; sfx('brinco'); }
    } else if (e.st === 'aire') {
      andar(e, dt, undefined, false); if (e.vy > 0) e.golpe = { x: e.x, y: e.y + 2, w: e.w, h: e.h };
      if (e.onGround) {
        e.vx = 0; e.st = 'aterriza'; e.stT = .5; shake = Math.max(shake, .3); sfx('e:pisa');
        for (const s of [-1, 1]) for (let k = 0; k < 2; k++) balas.push({ x: e.x + e.w / 2 + s * 8, y: e.y + e.h - 4, vx: s * (70 + k * 50), vy: -160 - k * 60, g: 600, r: 2, vida: 1.2, tipo: 'semilla', guiada: 0 });
      }
    } else if (e.st === 'aterriza') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.6; }
    }
  },
  // yeti: de lejos tira una bola de nieve que rueda por el piso; de cerca aplaude con los dos brazos
  yeti(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 30 && respawnT <= 0) { e.cerca = Math.abs(v.dx) < 40; e.st = 'prepara'; e.stT = e.cerca ? .7 : .6; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        if (e.cerca) { e.st = 'ataque'; e.stT = .35; sfx('e:zarpazo'); shake = Math.max(shake, .15); }
        else { e.st = 'tira'; e.stT = .35; balas.push({ x: e.x + e.w / 2 + e.dir * 12, y: e.y + e.h - 5, vx: e.dir * 120, vy: 0, g: 0, r: 4.5, vida: 3.5, tipo: 'nieve', guiada: 0, rueda: true, crece: true }); sfx('tiro'); }
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.golpe = golpeDe(e, { golpe: [24, 16] }); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.8; }
    } else if (e.st === 'tira') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2.2; }
    }
  },
  // gólem de escoria: golpea el piso y, medio segundo después, un pilar de roca sale debajo de donde estabas
  golem(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 60 && respawnT <= 0) { e.st = 'prepara'; e.stT = .8; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .4; shake = Math.max(shake, .3); sfx('e:pisa');
        let y = p.y + p.h; for (let k = 0; k < 6 && !isSolid(Math.floor((p.x + p.w / 2) / TILE), Math.floor((y + 2) / TILE)); k++) y += TILE;
        y = Math.floor((y + 2) / TILE) * TILE;
        for (const dx of [-6, 0, 6]) balas.push({ x: p.x + p.w / 2 + dx, y: y - 3, vx: 0, vy: -250, g: 620, r: 3.2, vida: .9, espera: .55, tipo: 'pilar', guiada: 0 });
      }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); if (e.stT > .25) e.golpe = golpeDe(e, { golpe: [18, 14] }); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2.2; }
    }
  },
  // salamandra: corre dejando un rastro de fuego en el piso; de frente te escupe una bola de fuego
  salamandra(e, d, dt, v) {
    if (e.st === 'base') {
      andar(e, dt, e.dir * d.vel * 1.6);
      e.rastro = (e.rastro || 0) - Math.abs(e.vx) * dt;
      if (e.rastro <= 0 && e.onGround) { e.rastro = 14; balas.push({ x: e.x + e.w / 2 - e.dir * 6, y: e.y + e.h - 2, vx: 0, vy: 0, g: 0, r: 2.4, vida: 1.3, tipo: 'fuego', guiada: 0 }); }
      if (e.cd <= 0 && v.d < d.vista && Math.sign(v.dx) === e.dir && Math.abs(v.dy) < 24 && respawnT <= 0) { e.st = 'prepara'; e.stT = .4; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .3; disparar(e, e.dir * 150, -60, { tipo: 'fuego', g: 200, r: 2.6 }); }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2; }
    }
  },
  // kodama: sacude la cabeza (cascabelea) y suelta un anillo de semillas lentas; después desaparece y aparece en otro lado
  kodama(e, d, dt, v) {
    if (e.st === 'base') {
      andar(e, dt, 0, false); if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .7; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'ataque'; e.stT = .4; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .3; balas.push({ x: e.x + e.w / 2, y: e.y + 3, vx: Math.cos(a) * 65, vy: Math.sin(a) * 65, g: 0, r: 2.2, vida: 2.2, tipo: 'semilla', guiada: 0 }); } }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'esconde'; e.stT = .7; e.oculto = true; for (let i = 0; i < 8; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: (Math.random() - .5) * 60, vy: -Math.random() * 50, life: .5, max: .5, c: '#d0ffd8', s: .7, g: 0, a: 1 }); }
    } else if (e.st === 'esconde') {
      e.stT -= dt;
      if (e.stT <= 0) {   // reaparece en otro punto del mismo piso
        for (let k = 0; k < 8; k++) {
          const nx = e.x0 + (Math.random() - .5) * 140, fx = Math.floor((nx + e.w / 2) / TILE), fy = Math.floor((e.y + e.h + 2) / TILE);
          if (nx > 0 && nx < W - e.w && isSolid(fx, fy) && !isSolid(fx, fy - 1)) { e.x = nx; break; }
        }
        e.oculto = false; e.st = 'base'; e.cd = 1.8;
      }
    }
  },
  // espantapájaros: de cerca gira con los brazos; de lejos te tira el sombrero, que vuelve como bumerán
  kakashi(e, d, dt, v) {
    if (e.st === 'base' && e.cd <= 0 && Math.abs(v.dx) >= (d.alcance || 40) && v.d < 160 && Math.abs(v.dy) < 30 && respawnT <= 0) { e.st = 'lanza'; e.stT = .5; e.dir = Math.sign(v.dx) || e.dir; }
    if (e.st === 'lanza') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { balas.push({ x: e.x + e.w / 2, y: e.y + 2, vx: e.dir * 230, vy: 0, ax: -e.dir * 330, g: 0, r: 3.2, vida: 1.45, tipo: 'sombrero', guiada: 0 }); sfx('dash'); e.st = 'base'; e.cd = 2.2; }
      return;
    }
    MOVS.gira(e, d, dt, v);
  },
  // arquero de tronera: tres flechas seguidas a distintas alturas: alta, al medio y baja
  tronera(e, d, dt, v) {
    andar(e, dt, 0, false);
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .6; e.tiros = 0; e.tiroT = 0; }
    } else if (e.st === 'prepara') {
      e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .55; }
    } else if (e.st === 'ataque') {
      e.stT -= dt; e.tiroT -= dt;
      if (e.tiros < 3 && e.tiroT <= 0) { const [vx, vy] = apuntar(e, 240); disparar(e, vx, vy + [-55, 0, 55][e.tiros], { tipo: 'flecha' }); e.tiros++; e.tiroT = .17; }
      if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.8; }
    }
  },
  // chispa viva: revolotea, se lanza contra vos y estalla en chispas; se apaga un rato y se vuelve a prender
  chispa(e, d, dt, v) {
    if (e.st === 'base') {
      const a = e.anim * 3; e.vx = (e.x0 + Math.cos(a) * 20 - e.x) * 3; e.vy = (e.y0 + Math.sin(a * 1.3) * 12 - e.y) * 3; volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .5; }
    } else if (e.st === 'prepara') {   // tiembla y brilla
      e.x += (Math.random() - .5) * 1.2; e.stT -= dt; if (e.stT <= 0) { const [vx, vy] = apuntar(e, 200); e.vx = vx; e.vy = vy; e.st = 'ataque'; e.stT = .7; sfx('dash'); }
    } else if (e.st === 'ataque') {
      volar(e, dt); e.golpe = { x: e.x - 1, y: e.y - 1, w: e.w + 2, h: e.h + 2 }; e.stT -= dt;
      if (e.stT <= 0 || Math.hypot(p.x + p.w / 2 - e.x - e.w / 2, p.y + p.h / 2 - e.y - e.h / 2) < 12) {
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; balas.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 - 40, g: 260, r: 1.8, vida: .7, tipo: 'fuego', guiada: 0 }); }
        shake = Math.max(shake, .1); sfx('e:salto'); e.st = 'esconde'; e.oculto = true; e.stT = 2;
      }
    } else if (e.st === 'esconde') {   // apagada: vuelve a su lugar sin que se vea
      e.x = e.x0; e.y = e.y0; e.stT -= dt; if (e.stT <= 0) { e.oculto = false; e.st = 'base'; e.cd = 1; }
    }
  },
  // ofuda vivo: flota, se dobla y sale girando en línea recta; si no te da queda clavado en la pared un rato
  ofuda(e, d, dt, v) {
    if (e.st === 'base') {
      e.vx += ((v.d < d.vista ? Math.sign(v.dx) * 20 : e.dir * d.vel) - e.vx) * dt * 2; e.vy = (e.y0 + Math.sin(e.anim * 2) * 6 - e.y) * 2;
      if (Math.abs(e.vx) > 3) e.dir = Math.sign(e.vx); volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .5; }
    } else if (e.st === 'prepara') {
      e.vx *= .85; e.vy *= .85; volar(e, dt); e.stT -= dt;
      if (e.stT <= 0) { const [vx, vy] = apuntar(e, 240); e.vx = vx; e.vy = vy; e.st = 'ataque'; e.stT = 1.2; sfx('dash'); }
    } else if (e.st === 'ataque') {
      const x0 = e.x, y0 = e.y; e.x += e.vx * dt; e.y += e.vy * dt; e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; e.stT -= dt;
      const pega = isSolid(Math.floor((e.x + e.w / 2 + Math.sign(e.vx) * e.w / 2) / TILE), Math.floor((e.y + e.h / 2) / TILE)) || e.x < 0 || e.x > W - e.w || e.y < 0 || e.y > H - e.h;
      if (pega) { e.x = x0; e.y = y0; e.st = 'clavado'; e.stT = 1.3; sfx('bloqueo'); } else if (e.stT <= 0) { e.st = 'base'; e.y0 = e.y; e.cd = 1.4; }
    } else if (e.st === 'clavado') {   // tiembla clavado: la ventana
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.y0 = e.y; e.cd = 1.6; }
    }
  },
  // avispa: se queda quieta en el aire, apunta y se dispara en línea recta; tres veces seguidas y descansa
  avispa(e, d, dt, v) {
    if (e.st === 'base') {
      e.vx += ((v.d < d.vista ? Math.sign(v.dx) * 30 : e.dir * d.vel) - e.vx) * Math.min(1, dt * 2);
      e.vy = (e.y0 + Math.sin(e.anim * 3) * 4 - e.y) * 3; if (Math.abs(e.vx) > 3) e.dir = Math.sign(e.vx); volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .55; e.tandas = 2; }
    } else if (e.st === 'prepara') {   // se frena y apunta
      e.vx *= .85; e.vy *= .85; volar(e, dt); e.dir = Math.sign(v.dx) || e.dir; e.stT -= dt;
      if (e.stT <= 0) { const [vx, vy] = apuntar(e, 210); e.vx = vx; e.vy = vy; e.st = 'ataque'; e.stT = .36; sfx('dash'); }
    } else if (e.st === 'ataque') {
      volar(e, dt); e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h }; e.stT -= dt;
      if (e.stT <= 0) { e.tandas--; if (e.tandas > 0) { e.st = 'prepara'; e.stT = .45; } else { e.st = 'base'; e.y0 = e.y; e.cd = 2.2; } }
    }
  },
  // langosta: salta en arcos largos para caerte encima; en el aire te lastima, al caer levanta polvo
  langosta(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, 0, false);
      if (e.onGround && e.cd <= 0 && respawnT <= 0) { e.st = 'prepara'; e.stT = .3; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) {
        const cerca = v.d < d.vista, dx = cerca ? v.dx : e.dir * 60;
        e.vy = -300; e.vx = Math.max(-190, Math.min(190, dx / .85)); e.dir = Math.sign(e.vx) || e.dir; e.st = 'aire'; e.onGround = false; sfx('brinco');
      }
    } else if (e.st === 'aire') {
      andar(e, dt, undefined, false); if (e.vy > 0) e.golpe = { x: e.x - 1, y: e.y, w: e.w + 2, h: e.h + 2 };
      if (e.onGround) { e.vx = 0; e.st = 'base'; e.cd = .7 + Math.random() * .4; for (let i = 0; i < 5; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h, vx: (Math.random() - .5) * 60, vy: -20 - Math.random() * 30, life: .4, max: .4, c: '#8a8a5a', s: .7, g: 200, a: 1 }); }
    }
  },
  // tsuchigumo chica: baja por su hilo hasta tu altura, te escupe tela en abanico y vuelve a subir
  arana(e, d, dt, v) {
    if (e.st === 'colgado') {
      e.vx = 0; e.vy = 0; e.y = e.y0 + Math.sin(e.anim * 1.5) * 1.2;
      if (Math.abs(v.dx) < 70 && v.dy > 0 && respawnT <= 0 && e.cd <= 0) { e.st = 'baja'; e.ty = Math.min(p.y + p.h - e.h, e.y0 + 140); }
      return;
    }
    if (e.st === 'baja') {   // por el hilo
      const y0 = e.y; e.y = Math.min(e.ty, e.y + 120 * dt);
      if (isSolid(Math.floor((e.x + e.w / 2) / TILE), Math.floor((e.y + e.h) / TILE))) e.y = y0;
      if (e.y >= e.ty - .5 || e.y === y0) { e.st = 'prepara'; e.stT = .4; e.tiros = 2; }
    } else if (e.st === 'prepara') {
      e.dir = Math.sign(v.dx) || e.dir; e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .3;
        for (let k = -1; k <= 1; k++) { const [vx, vy] = apuntar(e, 170); const a = k * .3, c = Math.cos(a), s = Math.sin(a); disparar(e, vx * c - vy * s, vx * s + vy * c, { tipo: 'tela', r: 2.4, vida: 1.6 }); }
      }
    } else if (e.st === 'ataque') {
      e.stT -= dt; if (e.stT <= 0) { e.tiros--; if (e.tiros > 0) { e.st = 'prepara'; e.stT = .5; } else e.st = 'sube'; }
    } else if (e.st === 'sube') {
      e.y = Math.max(e.y0, e.y - 90 * dt); if (e.y <= e.y0) { e.st = 'colgado'; e.cd = 2; }
    }
    e.golpe = null;
  },
  // onibi de colmena: el enjambre se abre, cada fueguito se planta a tu alrededor y después se cierran sobre vos
  onibi(e, d, dt, v) {
    if (e.st === 'base') {
      const dx = p.x - e.x, dy = p.y - e.y, n = Math.hypot(dx, dy) || 1;
      if (v.d < d.vista && v.d > 50) { e.vx += (dx / n * d.vel - e.vx) * dt * 2; e.vy += (dy / n * d.vel - e.vy) * dt * 2; } else { e.vx *= .95; e.vy = (e.y0 + Math.sin(e.anim) * 5 - e.y) * 1.5; }
      volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && respawnT <= 0) { e.st = 'prepara'; e.stT = .6; }
    } else if (e.st === 'prepara') {
      e.vx *= .9; e.vy *= .9; volar(e, dt); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = 1.4;
        const ox = e.x + e.w / 2, oy = e.y + e.h / 2, px = p.x + p.w / 2, py = p.y + p.h / 2;
        for (let k = 0; k < 4; k++) {   // se plantan en un anillo y a los .6 s salen hacia vos
          const a = k * Math.PI / 2 + Math.PI / 4, tx = px + Math.cos(a) * 40, ty = py + Math.sin(a) * 34;
          balas.push({ x: ox, y: oy, vx: (tx - ox) / .5, vy: (ty - oy) / .5, g: 0, r: 2.6, vida: 2.4, para: .5, luego: { t: .6, vel: 150 }, tipo: 'onibi', guiada: 0 });
        }
        sfx('humo');
      }
    } else if (e.st === 'ataque') {
      e.vx *= .9; e.vy *= .9; volar(e, dt); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2.4; }
    }
  },
  // serpiente de bambú: se enrosca con la cabeza en alto y se estira en una estocada larguísima
  serpiente(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, e.dir * d.vel);
      if (e.cd <= 0 && Math.abs(v.dx) < 70 && Math.abs(v.dy) < 18 && respawnT <= 0) { e.st = 'prepara'; e.stT = .55; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .26; sfx('e:siseo'); }
    } else if (e.st === 'ataque') {
      if (andar(e, dt, e.dir * 150, false)) e.stT = 0;
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 30, y: e.y - 2, w: 32, h: 7 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'retrae'; e.stT = .45; }
    } else if (e.st === 'retrae') {
      andar(e, dt, -e.dir * 40, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.3; }
    }
  },
  // gusano de ceniza: viaja enterrado y salta en arco de delfín por encima tuyo, para enterrarse del otro lado
  gusano(e, d, dt, v) {
    if (e.st === 'base' || e.st === 'enterrado') {
      if (e.st === 'enterrado') { e.oculto = true; e.stT -= dt; }
      e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, Math.abs(v.dx) > 30 ? e.dir * (e.st === 'enterrado' ? 70 : d.vel) : 0);
      if (e.cd <= 0 && Math.abs(v.dx) < 46 && Math.abs(v.dy) < 30 && respawnT <= 0 && (e.st === 'base' || e.stT <= 0)) { e.st = 'prepara'; e.stT = .4; e.oculto = false; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt;
      if (e.stT <= 0) { e.st = 'salto'; e.vy = -300; e.vx = e.dir * 120; e.onGround = false; sfx('brinco'); }
    } else if (e.st === 'salto') {
      andar(e, dt, undefined, false); e.golpe = { x: e.x - 2, y: e.y - 2, w: e.w + 4, h: e.h + 4 };
      if (e.onGround) { e.vx = 0; e.st = 'enterrado'; e.stT = 1.1; e.cd = 1.4; shake = Math.max(shake, .1); }
    }
  },
  // anguila: nada ondulando; se carga (chispea) y larga una descarga en anillo
  anguila(e, d, dt, v) {
    if (e.st === 'base') {
      const dx = p.x - e.x; e.dir = Math.sign(dx) || e.dir;
      e.vx += ((v.d < d.vista ? Math.sign(dx) * d.velP : e.dir * d.vel) - e.vx) * dt * 2;
      e.vy = (Math.max(e.y0 - 40, Math.min(e.y0 + 40, p.y)) - e.y) * (v.d < d.vista ? 1.2 : 0) + Math.sin(e.anim * 3) * 20;
      if (e.x < e.x0 - 120 || e.x > e.x0 + 120) e.dir = Math.sign(e.x0 - e.x);
      volar(e, dt);
      if (e.cd <= 0 && v.d < 70 && respawnT <= 0) { e.st = 'prepara'; e.stT = .7; }
    } else if (e.st === 'prepara') {   // chispea: se ve venir
      e.vx *= .9; e.vy *= .9; volar(e, dt); e.stT -= dt;
      if (e.stT <= 0) {
        e.st = 'ataque'; e.stT = .3; shake = Math.max(shake, .1);
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; balas.push({ x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, g: 0, r: 2.2, vida: .55, tipo: 'rayo', guiada: 0 }); }
      }
    } else if (e.st === 'ataque') {
      volar(e, dt); e.golpe = { x: e.x - 6, y: e.y - 6, w: e.w + 12, h: e.h + 12 }; e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 2.2; }
    }
  },
  // pez linterna: flota quieto con el señuelo; si te acercás te chupa hacia la boca y muerde
  pez(e, d, dt, v) {
    if (e.st === 'base') {
      e.vx += ((v.d < d.vista ? Math.sign(v.dx) * d.vel : 0) - e.vx) * dt; e.vy = (e.y0 + Math.sin(e.anim) * 5 - e.y) * 1.5;
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir; volar(e, dt);
      if (e.cd <= 0 && v.d < 64 && respawnT <= 0) { e.st = 'prepara'; e.stT = .9; }
    } else if (e.st === 'prepara') {   // abre la boca y chupa el agua: te arrastra hacia él
      e.vx *= .9; e.vy *= .9; volar(e, dt); e.stT -= dt;
      const bx = e.x + e.w / 2 + e.dir * 8, by = e.y + e.h / 2, dx = bx - (p.x + p.w / 2), dy = by - (p.y + p.h / 2), n = Math.hypot(dx, dy) || 1;
      if (n < 90) { empujarJugador(dx / n * 55 * dt); if (!p.onGround) p.vy += dy / n * 200 * dt; }
      if (e.stT <= 0) { e.st = 'ataque'; e.stT = .3; sfx('slash'); }
    } else if (e.st === 'ataque') {   // mordisco
      e.vx = e.dir * 80; volar(e, dt);
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 10, y: e.y, w: 14, h: e.h };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = 1.8; }
    }
  },
  // cuervo de ceniza: planea y se tira en una U que pasa por donde estás y lo deja del otro lado
  cuervo(e, d, dt, v) {
    if (e.st === 'base') {
      if (e.yAlto == null) e.yAlto = e.y0;   // la altura de vuelo de siempre: cada picada vuelve a ella
      e.vx += (e.dir * d.vel - e.vx) * Math.min(1, dt * 3); e.vy = (e.y0 + Math.sin(e.anim * 1.8) * 6 - e.y) * 3;
      if (e.x < e.x0 - 60 && e.dir < 0 || e.x > e.x0 + 60 && e.dir > 0) e.dir *= -1;
      volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && v.dy > 8 && respawnT <= 0) { e.st = 'prepara'; e.stT = .4; e.dir = Math.sign(v.dx) || e.dir; }
    } else if (e.st === 'prepara') {
      e.stT -= dt; e.vx *= .9; e.vy = -20; volar(e, dt);
      if (e.stT <= 0) { e.st = 'picada'; e.stT = 0; e.u = { x: e.x, y: e.y, tx: p.x + p.w / 2 - e.w / 2, ty: p.y + p.h / 2 - e.h / 2 }; sfx('e:picada'); }
    } else if (e.st === 'picada') {   // U: baja hasta vos y sube del otro lado a la misma altura
      e.stT += dt / .9; const k = Math.min(1, e.stT), U = e.u;
      const nx = U.x + (U.tx - U.x) * 2 * k, ny = U.y + (U.ty - U.y) * Math.sin(Math.PI * k);
      if (!isSolid(Math.floor((nx + e.w / 2) / TILE), Math.floor((ny + e.h / 2) / TILE))) { e.x = Math.max(0, Math.min(W - e.w, nx)); e.y = ny; } else e.stT = 1;
      e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h };
      // sale de la U 30 px por encima de donde estabas: la remonta queda al alcance de un salto
      if (e.stT >= 1 || (k > .5 && e.y < U.ty - 30)) { e.st = 'remonta'; e.stT = .8; e.vx = e.dir * 20; e.dir = -e.dir; e.golpe = null; }
    } else if (e.st === 'remonta') {   // aletea pesado antes de volver a subir: ahí se lo alcanza con un tajo
      e.vx *= .95; e.vy = e.stT > .5 ? 0 : -14; volar(e, dt); e.stT -= dt;   // r6 ítem 8: los primeros .3 s queda a la altura donde salió de la U (no sube): ventana clara
      if (e.stT <= 0) { e.st = 'base'; e.x0 = e.x; e.y0 = e.yAlto ?? e.y0; e.cd = d.cdAtq || 1.8; }
    }
  },
  // halcón de cetrería: sobrevuela alto siguiéndote; cuando estás debajo pliega las alas y cae en vertical; queda clavado
  halcon(e, d, dt, v) {
    if (e.st === 'base') {
      const alto = e.y0 - 10;
      e.vx += ((Math.abs(v.dx) > 6 && v.d < d.vista ? Math.sign(v.dx) * d.vel * 1.4 : e.dir * d.vel) - e.vx) * Math.min(1, dt * 2);
      e.vy = (alto + Math.sin(e.anim * 1.4) * 5 - e.y) * 2; if (Math.abs(e.vx) > 4) e.dir = Math.sign(e.vx);
      volar(e, dt);
      if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dx) < 16 && v.dy > 20 && respawnT <= 0) { e.st = 'prepara'; e.stT = .35; }
    } else if (e.st === 'prepara') {
      e.stT -= dt; e.vx *= .8; e.vy = -30; volar(e, dt); if (e.stT <= 0) { e.st = 'ataque'; e.vy = 60; e.vx = 0; sfx('e:picada'); }
    } else if (e.st === 'ataque') {   // en picada vertical, acelera hasta tocar algo
      e.vy = Math.min(e.vy + 900 * dt, 420); const y0 = e.y; moveY(e, e.vy * dt);
      e.golpe = { x: e.x - 2, y: e.y, w: e.w + 4, h: e.h + 2 };
      if (e.y === y0 || e.onGround || e.y > H - e.h - 2) { e.st = 'clavado'; e.stT = 1.0; shake = Math.max(shake, .15); sfx('e:clava'); }
    } else if (e.st === 'clavado') {   // aturdido en el piso: la ventana
      e.stT -= dt; if (e.stT <= 0) { e.st = 'sube'; e.stT = 1.4; }
    } else if (e.st === 'sube') {
      e.vx *= .9; e.vy = (e.y0 - 10 - e.y) * 2.2; volar(e, dt); e.stT -= dt;
      if (e.stT <= 0 || Math.abs(e.y - e.y0 + 10) < 4) { e.st = 'base'; e.cd = d.cdAtq || 1.5; }
    }
  },
  // garza: camina por el agua levantando las patas; recoge el cuello en S y lo dispara: picotazo largo y finito
  garza(e, d, dt, v) {
    if (e.st === 'base') {
      if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
      andar(e, dt, Math.abs(v.dx) > 50 || v.d > d.vista ? e.dir * d.vel : 0);
      if (e.cd <= 0 && Math.abs(v.dx) < 62 && v.dy > -30 && v.dy < 16 && respawnT <= 0) { e.st = 'prepara'; e.stT = .5; }
    } else if (e.st === 'prepara') {
      andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'ataque'; e.stT = .22; sfx('slash'); }
    } else if (e.st === 'ataque') {
      andar(e, dt, 0, false);
      e.golpe = { x: e.dir > 0 ? e.x + e.w - 2 : e.x - 44 + 2, y: e.y - 2, w: 44, h: 5 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq || 1.2; }
    }
  },
  // murciélago: cuelga; cuando pasás se suelta y te persigue en zigzag; después vuelve a su techo
  murcielago(e, d, dt, v) {
    if (e.st === 'colgado') {
      e.vx = 0; e.vy = 0; e.y = e.y0 + Math.sin(e.anim * 1.5) * 1.2;
      if (Math.abs(v.dx) < (d.suelta || 40) && v.dy > 0 && v.dy < 140 && respawnT <= 0) { e.st = 'ataque'; e.stT = 2.4; sfx('dash'); }
      return;
    }
    if (e.st === 'ataque') {   // zigzag: avanza hacia vos con un vaivén perpendicular
      const dx = p.x + p.w / 2 - (e.x + e.w / 2), dy = p.y + p.h / 2 - (e.y + e.h / 2), n = Math.hypot(dx, dy) || 1;
      const zz = Math.sin(e.anim * 9) * 110;
      e.vx = dx / n * 80 - dy / n * zz; e.vy = dy / n * 80 + dx / n * zz; e.dir = Math.sign(dx) || e.dir;
      volar(e, dt); e.golpe = { x: e.x, y: e.y, w: e.w, h: e.h };
      e.stT -= dt; if (e.stT <= 0) e.st = 'vuelve';
    } else {   // vuelve al techo
      e.vx = (e.x0 - e.x) * 2.4; e.vy = (e.y0 - e.y) * 2.4; volar(e, dt);
      if (Math.abs(e.x - e.x0) < 3 && Math.abs(e.y - e.y0) < 3) { e.x = e.x0; e.y = e.y0; e.st = 'colgado'; }
    }
  },
  // eco de tu pasado: repite tu recorrido con un segundo de atraso, atravesando todo; donde tiraste un tajo, él tira el suyo
  eco(e, d, dt, v) {
    if (!e.rastro) { e.rastro = []; e.reloj = 0; }
    e.reloj += dt;
    e.rastro.push({ t: e.reloj, x: p.x + p.w / 2, y: p.y + p.h, f: p.face, a: p.atkT > .1 });
    if (v.d > d.vista && e.st === 'base') { e.rastro.length = 0; e.y = e.y0 + Math.sin(e.anim) * 3; return; }   // sin verte, se queda
    while (e.rastro.length > 1 && e.rastro[1].t < e.reloj - (d.atraso || .9)) e.rastro.shift();
    const r = e.rastro[0];
    if (r && r.t < e.reloj - (d.atraso || .9) * .95) {
      const ox = e.x, tx = r.x - e.w / 2, ty = r.y - e.h;
      e.x += (tx - e.x) * Math.min(1, dt * 10); e.y += (ty - e.y) * Math.min(1, dt * 10);
      e.dir = r.f || (Math.sign(e.x - ox) || e.dir);
      if (r.a && e.st === 'base') { e.st = 'ataque'; e.stT = .2; sfx('slash'); }
    }
    if (e.st === 'ataque') { e.golpe = golpeDe(e, d); e.stT -= dt; if (e.stT <= 0) e.st = 'base'; }
  },
  nada(e, d, dt, v) {
    if (e.kbT > 0) { e.kbT -= dt; e.x += e.kb * dt * .5; return; }
    if (v.d < d.vista) { e.x += v.dx / (v.d || 1) * d.vel * dt; e.y += v.dy / (v.d || 1) * d.vel * dt; e.dir = Math.sign(v.dx) || e.dir; }
    else e.y = e.y0 + Math.sin(e.anim) * 6;
  },
};

function actualizarBestia(e, dt) {
  const d = e.def, v = verJugador(e);
  e.golpe = null; e.cd -= dt * (e.alerta ? 1.5 : 1);
  if (e.st === 'oculto') {
    e.vy = Math.min(e.vy + GRAV_E * dt, MAX_FALL); moveY(e, e.vy * dt);
    if (Math.abs(v.dx) < (d.despierta || 48) && Math.abs(v.dy) < 36 && respawnT <= 0) { e.st = 'surge'; e.stT = d.surge || .6; e.dir = Math.sign(v.dx) || 1; sfx('surge', v.dx / -160); }
    return;
  }
  if (e.st === 'surge') {
    e.stT -= dt;
    if (e.stT <= 0) {
      e.oculto = false; e.dir = Math.sign(v.dx) || e.dir;
      // surgir ya fue el aviso: si estás encima, el zarpazo sale enseguida
      if (d.tipo === 'ceniza' && Math.abs(v.dx) < 40 && Math.abs(v.dy) < 24 && respawnT <= 0) { e.st = 'prepara'; e.stT = .22; }
      else { e.st = 'base'; e.cd = .4; }
    }
    return;
  }
  MOVS[d.tipo](e, d, dt, v);
}

function dividirBala(b) {
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; balas.push({ x: b.x, y: b.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, g: 0, r: 2.4, vida: 2, tipo: 'fuego', guiada: 0 }); }
  sfx('tiro');
}
function actualizarBalas(dt) {
  for (const b of balas) {
    if (b.guiada) {
      const dx = p.x + p.w / 2 - b.x, dy = p.y + p.h / 2 - b.y, n = Math.hypot(dx, dy) || 1, vel = Math.hypot(b.vx, b.vy);
      b.vx += (dx / n * vel - b.vx) * Math.min(1, dt * b.guiada); b.vy += (dy / n * vel - b.vy) * Math.min(1, dt * b.guiada);
    }
    if (b.espera > 0) { b.espera -= dt; if (Math.random() < dt * 20) particles.push({ x: b.x + (Math.random() - .5) * 8, y: b.y + 2, vx: 0, vy: -30, life: .3, max: .3, c: '#8a7a6a', s: .7, g: 0, a: 1 }); continue; }   // pilar: aviso en el piso
    if (b.ax) b.vx += b.ax * dt;   // bumerán
    if (b.divide && (b.divide -= dt) <= 0) { b.vida = 0; dividirBala(b); continue; }   // se parte en cuatro
    if (b.para !== undefined && (b.para -= dt) <= 0 && b.vx) { b.vx = 0; b.vy = 0; }   // ofuda que se clava en el aire
    if (b.luego && b.para <= 0 && (b.luego.t -= dt) <= 0) { const dx = p.x + p.w / 2 - b.x, dy = p.y + p.h / 2 - b.y, n = Math.hypot(dx, dy) || 1; b.vx = dx / n * b.luego.vel; b.vy = dy / n * b.luego.vel; b.luego = null; b.para = undefined; }
    if (b.rueda) b.g = isSolid(Math.floor(b.x / TILE), Math.floor((b.y + b.r + 1) / TILE)) ? 0 : 500, b.vy = b.g ? b.vy : 0;
    b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt;
    if (b.x < -10 || b.x > W + 10 || b.y < -40 || b.y > H + 10) b.vida = 0;
    else if (b.rueda && isSolid(Math.floor(b.x / TILE), Math.floor((b.y + b.r + 1) / TILE)) && !isSolid(Math.floor((b.x + Math.sign(b.vx) * b.r) / TILE), Math.floor(b.y / TILE))) { if (b.crece) b.r = Math.min(7, b.r + dt * 1.2); }   // la bola de nieve rueda y crece
    else if (isSolid(Math.floor(b.x / TILE), Math.floor(b.y / TILE))) {
      b.vida = 0; if (b.divide) { b.x -= b.vx * dt * 2; b.y -= b.vy * dt * 2; dividirBala(b); } for (let i = 0; i < 4; i++) particles.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 80, vy: -30 - Math.random() * 40, life: .25, max: .25, c: '#d8c8a0', s: .7, g: 300, a: 1 });
    }
    if (b.vida <= 0) continue;
    const caja = { x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 };
    if (p.atkT > 0 && !b.noCorta && overlap(attackBox(), caja)) {   // un tajo corta la flecha en el aire
      b.vida = 0; if (b.divide) dividirBala(b); sfx('bloqueo'); hitstop = Math.max(hitstop, .03);
      for (let i = 0; i < 6; i++) particles.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 140, vy: (Math.random() - .5) * 140, life: .2, max: .2, c: '#fff4d0', s: .7, g: 0, a: 1 });
      continue;
    }
    if (p.inv <= 0 && p.dashT <= 0 && respawnT <= 0 && overlap(p, caja)) { b.vida = 0; hurtPlayer(b.x - b.vx * .01); }
  }
  balas = balas.filter(b => b.vida > 0);
}

/* Al recibir un tajo: devuelve false si lo bloqueó (guardia) o no le hace nada (trampa) */
function bestiaRecibe(e, dir, aim) {
  const d = e.def;
  const chispa = () => { sfx(d.sfxBloq || 'bloqueo'); hitstop = .05; for (let i = 0; i < 7; i++) particles.push({ x: e.x + e.w / 2 - dir * e.w * .4, y: e.y + e.h * .45, vx: -dir * (40 + Math.random() * 120), vy: (Math.random() - .5) * 140, life: .22, max: .22, c: i % 2 ? '#fff4d0' : C.kin, s: .7, g: 200, a: 1 }); };
  if (d.invulnerable) { chispa(); return false; }
  if (e.st === 'surge') {   // todavía es ceniza: el tajo la atraviesa (una nube y un golpe sordo) y termina de surgir
    sfx('bloqueo'); for (let i = 0; i < 8; i++) particles.push({ x: e.x + e.w / 2 + (Math.random() - .5) * 10, y: e.y + e.h - 4 - Math.random() * 8, vx: dir * (20 + Math.random() * 60), vy: -20 - Math.random() * 40, life: .5, max: .5, c: i % 2 ? '#5a5258' : '#8a8088', s: 1.2, g: -10, a: 1 });
    return false;
  }
  if (e.oculto || e.st === 'oculto') { e.st = 'base'; e.oculto = false; }
  if (d.plato) {   // kappa: desde arriba se le vuelca el agua del plato; aturdido, cada tajo pega uno más
    if (e.st === 'aturdido') e.hp -= 1;
    else if (aim === 'down') { e.st = 'aturdido'; e.stT = 1.6; e.vx = 0; for (let i = 0; i < 8; i++) particles.push({ x: e.x + e.w / 2, y: e.y + 2, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 60, life: .6, max: .6, c: '#9ae0f0', s: .8, g: 400, a: 1 }); }
  }
  if (d.guardia && e.st !== 'abierto' && e.st !== 'ataque' && e.st !== 'prepara' && aim !== 'down' && aim !== 'up' && dir === -e.dir) {
    chispa(); p.vx = -dir * 150; e.dir = -dir;
    if (d.contra && e.st !== 'contra') { e.st = 'contra'; e.stT = .38; e.contraAviso = false; sfx('aviso:cazador'); }   // el samurái contragolpea
    return false;
  }
  const comprometido = (d.tipo === 'cazador' && /prepara|tarasca|ataque/.test(e.st)) || (d.tipo === 'arquero' && e.quema);   // ya se jugó: el tajo no lo saca
  if (!d.firme && !comprometido) {
    // los de la aldea salen despedidos más lejos (~21 px): la pelea dura lo que tardás en volver a alcanzarlos, no sólo su vida
    if (d.zona === 'aldea') { e.kbT = .14; e.kb = dir * 150 * fuerzaTajo; } else { e.kbT = .1; e.kb = dir * 90 * fuerzaTajo; }
    if (d.tipo === 'vuela' || d.vuela || d.tipo === 'nada' || (d.tipo === 'techo' && d.luego === 'vuela')) { e.vx = dir * 140; e.vy = aim === 'up' ? -120 : aim === 'down' ? 120 : e.vy; }
    else e.vy = aim === 'up' ? -200 : aim === 'down' ? 40 : (e.onGround ? -90 : e.vy);
  }
  if (e.st === 'colgado') e.st = 'cae';
  if (d.tipo === 'cuervo' && e.st === 'picada') { e.st = 'remonta'; e.stT = .8; e.golpe = null; e.vx = dir * 120; e.vy = -40; }   // el tajo lo saca de la picada (como al Vengefly)
  if (d.tipo === 'cazador') e.cd = Math.min(e.cd, .15);   // herido, muerde enseguida
  return true;
}

// ---------------- dibujo ----------------
// ojo y pico en hueso (el cuervo): los píxeles cálidos del títere pasan a blanco hueso; sigue cada cuadro de la animación
const ojoCache = new Map();
function ojoHueso(img) {
  let c = ojoCache.get(img); if (c) return c;
  if (!img.naturalWidth) return img;
  c = mk(img.naturalWidth, img.naturalHeight); const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height), a = im.data;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 0 && a[i] > 120 && a[i] > a[i + 1] + 30 && a[i + 2] < 120) { a[i] = 239; a[i + 1] = 230; a[i + 2] = 210; }
  g.putImageData(im, 0, 0); ojoCache.set(img, c); return c;
}
function drawBestia(g, e, t, mono) {
  if (e.st === 'esconde' && e.sombraX != null && !mono) {   // sombra en el piso: ahí cae el shinobi
    let fy = p.y + p.h; for (let k = 0; k < 6 && !isSolid(Math.floor(e.sombraX / TILE), Math.floor((fy + 1) / TILE)); k++) fy += 16;
    const k = Math.max(0, Math.min(1, (.45 - e.stT) / .45)), py = Math.floor((fy + 1) / TILE) * TILE;
    g.fillStyle = `rgba(0,0,0,${.3 + .4 * k})`; ellipse(g, e.sombraX, py, 7, 1.6);
    g.strokeStyle = `rgba(255,90,60,${.4 + .5 * k})`; g.lineWidth = .7; g.beginPath(); g.ellipse(e.sombraX, py - .5, 12 - 6 * k, 2.6 - 1 * k, 0, 0, TAU); g.stroke();   // se cierra hasta que cae
  }
  if (e.def.tipo === 'cuervo' && e.st === 'prepara' && !mono) {   // marca en el piso: ahí va a pasar la picada
    const mx = p.x + p.w / 2; let fy = p.y + p.h;
    for (let k = 0; k < 6 && !isSolid(Math.floor(mx / TILE), Math.floor((fy + 1) / TILE)); k++) fy += 16;
    const py = Math.floor((fy + 1) / TILE) * TILE, k = Math.max(0, Math.min(1, 1 - e.stT / .4));
    g.strokeStyle = `rgba(255,110,70,${.45 + .45 * k})`; g.lineWidth = .8;
    g.beginPath(); g.ellipse(mx, py - .5, 13 - 7 * k, 2.6 - 1 * k, 0, 0, TAU); g.stroke();
  }
  if (e.st === 'esconde' && !mono) return;   // el shinobi dentro del humo
  if (e.st === 'oculto' && e.def.ojosOculto && !mono) {   // escondida en el pasto: sólo dos ojitos que brillan
    const ox = e.x + e.w / 2 + (e.dir || 1) * 3, oy = e.y + e.h - 3, k = .5 + .5 * Math.max(0, Math.sin(t * 2.3 + e.anim));
    g.fillStyle = `rgba(255,220,90,${.35 + .5 * k})`; g.fillRect(ox - 1.6, oy, .9, .7); g.fillRect(ox + .7, oy, .9, .7);
    return;
  }
  const d = e.def, flash = !mono && e.hurt > HURT_FLASH;
  if (d.luz && !mono && e.st !== 'oculto') { g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, e.x + e.w / 2, e.y + e.h / 2, d.luz * .45, d.luzRgb || '255,170,90', .35); g.restore(); }
  g.save();
  if (mono) g.globalAlpha *= .55;   // cadáver: se desvanece (sin ctx.filter: es carísimo)
  g.translate(e.x + e.w / 2, e.y + e.h);
  if (!d.vuelaDibujo && d.tipo !== 'vuela' && !d.vuela && d.tipo !== 'nada' && e.st !== 'colgado') { g.fillStyle = 'rgba(0,0,0,.32)'; ellipse(g, 0, 0, e.w * .55, 1.2); }
  if (e.st === 'prepara' && !mono) g.translate(Math.sin(t * 55) * .9, 0);   // tiembla antes de atacar
  g.scale(e.dir || 1, 1);
  if (d.escala) { g.translate(0, -e.h / 2); g.scale(d.escala, d.escala); g.translate(0, e.h / 2); }
  if (e.st === 'prepara' && !mono) {   // anticipación por silueta: se encoge y se echa atrás en 0,18 s, y aguanta así
    if (e.prepDesde == null || e.prepDesde > t) e.prepDesde = t;
    const k = Math.min(1, (t - e.prepDesde) / .18), q = k * k * (3 - 2 * k);
    g.transform(1 + .14 * q, 0, .22 * q, 1 - .16 * q, 0, 0);
  } else e.prepDesde = null;
  const spr = prefs.sprite !== false ? spriteBestia(e, t) : null;   // títere (art-lab/pixelforge/scripts/bestias_puppet.py)
  if (spr) {
    g.imageSmoothingEnabled = false;
    const sx = -spr.naturalWidth / 2 * .375, sy = -(spr.naturalHeight - 1.5) * .375, sw = spr.naturalWidth * .375, sh = spr.naturalHeight * .375;
    // bestias de la aldea: cuerpo casi negro con filo hueso de 1 px (como el ashigaru), para que se lean sobre el humo y la ceniza
    const silueta = d.zona === 'aldea' && !flash && !mono;
    if (silueta) {
      const fil = tinted(spr, '#e2d6bc'), o = .5;
      g.save(); g.globalAlpha *= .7;
      for (const [ox, oy] of [[o, 0], [0, -o]]) g.drawImage(fil, sx + ox, sy + oy, sw, sh);
      g.restore();
    }
    g.drawImage(flash ? tinted(spr, '#ffffff') : typeof mono === 'string' ? tinted(spr, mono) : d.ojoHueso && !mono ? ojoHueso(spr) : spr, sx, sy, sw, sh);
    if (silueta && !d.ojoHueso) { g.save(); g.globalAlpha *= .55; g.drawImage(tinted(spr, '#0a090d'), sx, sy, sw, sh); g.restore(); }
    if (e.atras && !flash && !mono) { g.save(); g.globalAlpha *= .15; g.drawImage(tinted(spr, '#000000'), sx, sy, sw, sh); g.restore(); }
    g.imageSmoothingEnabled = true;
  } else d.dibujar(g, e, t);
  g.restore();
  if (flash) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,240,.6)'; ellipse(g, e.x + e.w / 2, e.y + e.h * .55, e.w * .7, e.h * .6); g.restore(); }
  if (e.st === 'prepara' && e.mira && d.tipo === 'arquero' && !mono) {   // línea de tiro: se ve a quién apunta
    g.save(); g.strokeStyle = `rgba(255,110,70,${.35 + .3 * Math.abs(Math.sin(t * 10))})`; g.lineWidth = .8; g.setLineDash([4, 3]);
    g.beginPath(); g.moveTo(e.x + e.w / 2, e.y + e.h * .4); g.lineTo(e.mira.x, e.mira.y); g.stroke(); g.restore();
  }
  if (e.st === 'prepara' && !mono) {   // el aviso: un destello en el frente que crece hasta el ataque (como el brillo de los ojos en HK)
    const fx = e.x + e.w / 2 + (e.dir || 1) * e.w * .45, fy = e.y + e.h * (e.tarasca ? .85 : .35), k = .55 + .45 * Math.abs(Math.sin(t * 9));   // el tarascón avisa a ras del piso (saltalo); el salto, arriba
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = d.zona === 'aldea' ? 1.6 : 1;   // en la aldea, más grande: el humo se come los avisos chicos
    softGlow(g, fx, fy, (7 + e.w * .25) * gr, '255,120,70', .55 * k * (gr > 1 ? 1.2 : 1));
    if (gr > 1) { g.translate(fx, fy); g.scale(gr, gr); g.translate(-fx, -fy); }
    g.fillStyle = `rgba(255,240,215,${.8 * k})`; g.beginPath(); g.moveTo(fx - 3, fy); g.lineTo(fx, fy - .8); g.lineTo(fx + 3, fy); g.lineTo(fx, fy + .8); g.fill();
    g.beginPath(); g.moveTo(fx, fy - 3); g.lineTo(fx + .8, fy); g.lineTo(fx, fy + 3); g.lineTo(fx - .8, fy); g.fill();
    g.restore();
  }
  if (e.alerta && !mono && e.def.tipo !== 'alarma') { g.fillStyle = C.shu; g.font = `700 7px ${SERIF}`; g.textAlign = 'center'; g.fillText('!', e.x + e.w / 2, e.y - 3 + Math.sin(t * 8)); }
}
// el cuadro del títere según el estado (si la bestia no tiene títere, null → dibujo por código)
function spriteBestia(e, t) {
  const S = ENT_SPRITES['b-' + e.id]; if (!S || !S.base) return null;
  const st = e.st;
  if ((st === 'oculto') && S.oculto) return pickFrame(S.oculto, 4, t + e.anim);
  if (st === 'colgado' && S.colgado) return pickFrame(S.colgado, 2, t + e.anim);
  if (e.aire && S.aire) return pickFrame(S.aire, 6, e.anim);
  if (S[st] && !['base', 'prepara', 'ataque'].includes(st)) return pickFrame(S[st], st === 'retrocede' ? 12 : 6, st === 'retrocede' ? e.anim : t);   // estados propios (retrocede, alto…)
  const ult = L => L[L.length - 1];
  if (st === 'patada') return e.stT > .18 && S.prepara ? S.prepara[0] : ult(S.ataque || S.base);   // se agacha y patea
  if (st === 'derrapa') return ult(S.ataque || S.base);   // queda estirado, patinando
  if (st === 'remonta') return pickFrame(S.base, 16, t);   // aletea rápido y pesado
  if ((st === 'prepara' || st === 'acecha' || st === 'amague') && S.prepara) return pickFrame(S.prepara, st === 'acecha' ? 4 : 12, t);
  if (st === 'retrocede') return pickFrame(S.base, 14, e.anim);
  if ((st === 'ataque' || st === 'lanza') && S.ataque) return pickByProgress(S.ataque, 1 - Math.max(0, e.stT) / .3);
  return pickFrame(S.base, 8, e.anim + (e.def.tipo === 'trampa' || e.def.tipo === 'rueda' ? t : 0));
}
function drawBalas(g, t) {
  for (const b of balas) {
    const a = Math.atan2(b.vy, b.vx);
    g.save(); g.translate(b.x, b.y); g.rotate(a);
    if (b.tipo === 'teja') { g.rotate(-a + b.x * .3 + t * 6); g.fillStyle = '#1c1418'; g.fillRect(-3, -1.6, 6, 3.2); g.fillStyle = '#e2d6bc'; g.fillRect(-3, -1.6, 6, .8); }   // cascote de teja: oscuro con filo hueso
    else if (b.tipo === 'flecha') { g.strokeStyle = '#c8b088'; g.lineWidth = .9; g.beginPath(); g.moveTo(-9, 0); g.lineTo(3, 0); g.stroke(); g.fillStyle = '#d8d8e8'; g.beginPath(); g.moveTo(5, 0); g.lineTo(2, -1.6); g.lineTo(2, 1.6); g.fill(); g.fillStyle = '#e8e0d0'; g.fillRect(-9, -1.4, 2.5, 1); g.fillRect(-9, .4, 2.5, 1); }
    else if (b.tipo === 'kunai') { g.fillStyle = '#2a2a38'; g.beginPath(); g.moveTo(5, 0); g.lineTo(-1, -1.8); g.lineTo(-1, 1.8); g.fill(); g.fillStyle = '#8a8aa0'; g.fillRect(-5, -.6, 4, 1.2); g.strokeStyle = '#c8303a'; g.lineWidth = .5; g.beginPath(); g.arc(-6, 0, 1.2, 0, TAU); g.stroke(); }
    else if (b.tipo === 'bala') { g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 7, '255,220,140', .7); g.fillStyle = '#fff0c0'; ellipse(g, 0, 0, 3, 1.2); g.fillStyle = 'rgba(255,200,120,.4)'; g.fillRect(-12, -.6, 10, 1.2); }
    else if (b.tipo === 'ofuda') { g.rotate(t * 3); g.fillStyle = '#efe4c8'; g.fillRect(-2.5, -4, 5, 8); g.fillStyle = C.shu; g.fillRect(-.5, -3, 1, 6); }
    else if (b.tipo === 'fuego') { g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 9, '255,140,60', .8); g.fillStyle = '#ffd080'; circle(g, 0, 0, 2); }
    else if (b.tipo === 'viento') { g.strokeStyle = 'rgba(220,240,255,.75)'; g.lineWidth = 1.2; g.beginPath(); g.arc(-3, 0, 5, -1.1, 1.1); g.stroke(); g.beginPath(); g.arc(-7, 0, 4, -1, 1); g.stroke(); }
    else if (b.tipo === 'pico') { g.rotate(-a); g.fillStyle = '#e8f6ff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(-2.6, 3); g.lineTo(2.6, 3); g.fill(); g.fillStyle = '#8ac0e0'; g.beginPath(); g.moveTo(0, -7); g.lineTo(0, 3); g.lineTo(2.6, 3); g.fill(); }
    else if (b.tipo === 'tela') { g.strokeStyle = 'rgba(235,235,245,.9)'; g.lineWidth = .6; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-3, (k - 1) * 1.4); g.lineTo(3, -(k - 1) * 1.4); g.stroke(); } g.fillStyle = '#f0f0f8'; circle(g, 0, 0, 1); }
    else if (b.tipo === 'onibi') { g.rotate(-a); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 8, '110,230,200', .6); g.fillStyle = '#8af0d8'; g.beginPath(); g.moveTo(-2, 1.5); g.quadraticCurveTo(0, -5 + Math.sin(t * 9) * 1, 2, 1.5); g.fill(); g.fillStyle = '#e8fff8'; circle(g, 0, .6, 1); }
    else if (b.tipo === 'rayo') { g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 6, '150,230,255', .7); g.strokeStyle = '#e8fbff'; g.lineWidth = .9; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-1, -1.5); g.lineTo(1, 1.2); g.lineTo(3, -.4); g.stroke(); }
    else if (b.tipo === 'pilar') { g.rotate(-a); if (b.espera > 0) { g.fillStyle = 'rgba(40,30,25,.8)'; g.fillRect(-5, 1, 10, 1.4); } else { g.fillStyle = '#4a423c'; g.beginPath(); g.moveTo(-3.4, 8); g.lineTo(-2, -3.5); g.lineTo(0, -5); g.lineTo(2.2, -3); g.lineTo(3.4, 8); g.fill(); g.fillStyle = '#ff8a40'; g.fillRect(-.4, -1, .8, 6); } }
    else if (b.tipo === 'sombrero') { g.rotate(-a + t * 14); g.fillStyle = '#c8a860'; g.beginPath(); g.ellipse(0, 0, 5, 2.2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(0, 0, 2, 1, 0, 0, Math.PI * 2); g.fill(); }
    else if (b.tipo === 'tinta') { g.rotate(-a); if (b.espera > 0) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-5, 1, 10, 1.6); } else { g.fillStyle = '#000'; g.beginPath(); g.moveTo(-3.2, 9); g.quadraticCurveTo(-2.5, -2, 0, -7 + Math.sin(t * 20)); g.quadraticCurveTo(2.5, -2, 3.2, 9); g.fill(); g.fillStyle = '#c8283a'; circle(g, 0, -2, .7); } }
    else if (b.tipo === 'halcon') { g.rotate(-a); g.scale(Math.sign(b.vx) || 1, 1); const ab = Math.sin(t * 30) * 3; g.fillStyle = '#6a4a2e'; ellipse(g, 0, 0, 3.4, 1.8); g.fillStyle = '#4a3424'; g.beginPath(); g.moveTo(-1, -1); g.lineTo(-4, -4 - ab); g.lineTo(2, -1); g.fill(); g.fillStyle = '#e8b830'; g.fillRect(3, -.6, 1.4, .8); }
    else if (b.tipo === 'zorro') { g.rotate(-a); g.scale(Math.sign(b.vx) || 1, 1); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, -2, 9, '255,170,80', .6); g.fillStyle = '#ffb060'; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-3, -5, 2, -3); g.lineTo(4, -6); g.lineTo(4.5, -2); g.lineTo(6, -1); g.lineTo(2, 1); g.fill(); g.fillStyle = '#fff0c0'; circle(g, 1, -1.5, 1.2); }
    else if (b.tipo === 'grande') { g.rotate(-a); g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 14, '110,230,200', .7); g.fillStyle = '#6adcc0'; circle(g, 0, 0, b.r); g.fillStyle = '#e8fff8'; circle(g, 0, 0, b.r * .5); }
    else if (b.tipo === 'nieve') { g.fillStyle = '#f4f8ff'; circle(g, 0, 0, b.r); g.fillStyle = 'rgba(180,200,230,.6)'; circle(g, .8, .8, b.r * .5); }
    else { g.fillStyle = '#6a4a2a'; circle(g, 0, 0, b.r); g.fillStyle = '#9a7a4a'; circle(g, -.5, -.5, b.r * .45); }   // semilla
    g.restore();
  }
}
// ayudas de dibujo
function ojos(g, x, y, rgb = '255,90,60', r = .5, sep = 1.8) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${rgb})`;
  circle(g, x, y, r); circle(g, x - sep, y, r * .85); softGlow(g, x - sep / 2, y, 3.5, rgb, .45); g.restore();
}
function patas(g, xs, y, largo, ph, color, ancho = 1.4) {
  g.fillStyle = color;
  xs.forEach((x, i) => { g.save(); g.translate(x, y); g.rotate(Math.sin(ph + i * 1.7) * .45); g.fillRect(-ancho / 2, 0, ancho, largo); g.restore(); });
}
