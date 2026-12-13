/* ---------- Ajustes de pulido de jefes (tanda 2, agente «jefes2») ----------
   El r2 midió 18 peleas con un bot reactivo: Sellado y Madre de los onibi casi no recibían daño (jefe fuera de
   alcance, sin ventana); el Capitán y Yuki-onna los ganaba un bot torpe de 5 HP. Todo por hooks sobre lo que
   registran 49-jefes-zonas.js y 49b-jefes-firmas.js (que no se tocan): se carga después de las dos.
   · estado «recover»: tras cada pausa, el jefe volador BAJA al alcance del tajo y se queda ~.6 s (ventana de castigo)
   · menos racha: después del recover el jefe espera más antes del siguiente golpe
   · HP: Sellado 50→36, Madre 28→22, Capitán 20→26, Yuki-onna 26→34
   · Capitán: pausa -20 %, 2 ashigaru de respaldo (al empezar y al pasar a fase 2)
   · Yuki-onna: «embate» (ola de hielo por el piso + ventisca que empuja), sin ventana tras la ola */

const RECOVER = {
  sellado:      { t: .55, cd: .6, prob: .75 },   // el jefe final: ventana corta, golpes más espaciados
  'madre-onibi': { t: .55, cd: .45, prob: .45 },
};
for (const [id, r] of Object.entries(RECOVER)) {
  const J = JEFES[id]; if (!J) continue;
  const upd0 = J.update;
  J.update = (e, dt, activo) => {
    const st0 = e.st;
    if (e.st === 'recover') {
      // baja al lado tuyo, a la altura del pecho: queda al alcance del tajo, sin hacerte daño (sin e.golpe)
      const side = (e.x + e.w / 2 < p.x + p.w / 2 ? -1 : 1);
      const tx = p.x + p.w / 2 + side * (e.w / 2 + 26) - e.w / 2, ty = p.y + p.h / 2 - e.h / 2;
      e.vx += (clampJ((tx - e.x) * 3, -130, 130) - e.vx) * Math.min(1, dt * 6);
      e.vy += (clampJ((ty - e.y) * 3, -130, 130) - e.vy) * Math.min(1, dt * 6);
      e.dir = Math.sign(p.x - e.x) || e.dir;
    }
    upd0(e, dt, activo);
    if (st0 === 'pausa' && e.st === 'base' && Math.random() < r.prob) { e.st = 'recover'; e.stT = r.t; e.recT = r.t; e.golpe = null; }   // el cd de base se pisa al salir
    else if (e.st === 'recover' && e.stT <= 0) { e.st = 'base'; e.cd = r.cd + Math.random() * .4; }
    else if (e.st === 'grito' && st0 === 'recover') e.recT = 0;   // la fase 2 interrumpe el recover
  };
}

// ---- Sellado y Madre: HP y pausas más largas (la racha de golpes seguidos baja) ----
if (JEFES.sellado) { const g = JEFES.sellado.g; g.hp = 36; g.pausaMul = 1.05; }
if (JEFES['madre-onibi']) { const g = JEFES['madre-onibi'].g; g.hp = 22; g.pausaMul = 1.0; }

// ---- Capitán de los arcabuces: 26 HP, pausa -20 %, respaldo de 2 ashigaru ----
if (JEFES['capitan-arcabuces']) {
  const g = JEFES['capitan-arcabuces'].g;
  g.hp = 26;
  g.pausaMul = +(g.pausaMul * .8).toFixed(3);   // 1,35 → 1,08: entre descargas, 20 % menos de espera
  g.golpes = g.golpes.map(m => m.n === 'invocar' ? M.invocar({ ids: ['arcabucero'], n: 2, max: 4, pausa: 1 }) : m);   // los ashigaru cuentan como invocados
  const respaldo = (e) => {
    const vivos = enemies.filter(q => q.respaldo && q.alive).length;
    for (let k = vivos; k < 2; k++) {
      const x = clampJ(e.x + e.w / 2 + (k ? 1 : -1) * 70, TILE * 2, W - TILE * 2);
      const a = { kind: 'ashi', x: x - 6, y: e.y + e.h - 14, w: 12, h: 14, vx: 0, vy: 0, dir: x < p.x ? 1 : -1, speed: 24, hp: 3, hurt: 0, kbT: 0, kb: 0, alive: true, onGround: false,
        anim: Math.random() * 3, st: 'walk', stT: 0, cd: 1 + k * .5, invocado: true, respaldo: true };
      enemies.push(a); humoNinja(x, a.y + 7);
    }
  };
  const ini0 = g.alEmpezar, f20 = g.alFase2;
  g.alEmpezar = e => { if (ini0) ini0(e); respaldo(e); };
  g.alFase2 = e => { if (f20) f20(e); respaldo(e); };
}

// ---- Yuki-onna: 34 HP y el embate de hielo ----
// Una ola baja por el piso desde su lado mientras la ventisca te empuja en el mismo sentido (hay que saltarla o
// dasharla); en fase 2 salen dos, de los dos lados. La pausa es corta: la ventana de castigo es el hueco entre olas.
if (JEFES['yuki-onna']) {
  const g = JEFES['yuki-onna'].g;
  g.hp = 34;
  RECETAS['aviso:yuki-onna:embate'] = RECETAS['aviso:yuki-onna:ventisca'];
  const EMBATE = { n: 'embate', prep: .7, dur: 1.25, pausa: .3, peso: 1.6, magia: true,
    inicio(e) { e.tT = 0; e.olas = 0; e.dirV = Math.sign(p.x - (e.x + e.w / 2)) || 1; },
    tick(e, d, dt) {
      e.vx = 0; e.tT -= dt;
      const n = e.fase === 2 ? 2 : 1;
      if (e.olas < n && e.tT <= 0) {
        e.tT = .5; const k = e.olas++; const dir = k ? -e.dirV : e.dirV, y = suelo(p.x + p.w / 2) - 10;
        const x0 = dir > 0 ? TILE + 2 : W - TILE - 14;   // desde el borde de su lado
        e.ondas.push({ x: x0, y, w: 12, h: 10, vx: dir * (e.fase === 2 ? 190 : 165), t: 2.6 });
        for (let i = 0; i < 8; i++) particles.push({ x: x0 + 6, y: y + 8, vx: dir * (40 + Math.random() * 80), vy: -30 - Math.random() * 50, life: .5, max: .5, c: '#e8f4ff', s: .9, g: 120, a: 1 });
        sfx('tiro');
      }
      // la ventisca acompaña la ola: te empuja en el sentido en que viaja (45 px/s, como la de siempre)
      empujarJugador(e.dirV * 45 * dt);
      for (let i = 0; i < 2; i++) particles.push({ x: e.dirV > 0 ? TILE : W - TILE, y: TILE * 2 + Math.random() * (H - TILE * 4), vx: e.dirV * (220 + Math.random() * 80), vy: 10, life: 1.2, max: 1.2, c: '#e8f4ff', s: .7, g: 0, a: 1 });
    } };
  g.golpes.push(EMBATE); MAGIA.add('embate');
  // sin ventana post-ola: la ventisca de siempre también sale con pausa corta
  const vent = g.golpes.find(m => m.n === 'ventisca'); if (vent) vent.pausa = .55;
}
