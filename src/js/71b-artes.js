/* ---------- Artes de espada (F4: tajo círculo; carga y gran tajo quedan para más adelante) ----------
   Arte 1 — Tajo círculo (円斬): ↓ + tajo mientras estás en el aire, con save.abilities['arte-circulo'].
     Un anillo de 24 px alrededor del ronin corta todo lo que toca. Cooldown 0,6 s.
   Se consigue venciendo al Maestro de armas (arena-01, habilidad=arte-circulo).
   Las otras dos (tajo cargado, gran tajo) suman más adelante con sus maestros. */
const ARTE_CIRC_T = .22, ARTE_CIRC_CD = .6, ARTE_CIRC_R = 30;
p.arteCircT = 0; p._circHit = null; p._circFired = false;

const _updateArtes = updatePlayer;
updatePlayer = function (dt) {
  _updateArtes(dt);
  if (state !== 'play' || escena || respawnT > 0) return;
  // tick del arco de daño del tajo círculo
  if (p.arteCircT > 0) {
    p.arteCircT -= dt;
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, r = ARTE_CIRC_R;
    for (const e of enemies) {
      if (!e.alive || !p._circHit || p._circHit.has(e)) continue;
      const dx = (e.x + e.w / 2) - cx, dy = (e.y + e.h / 2) - cy;
      if (Math.hypot(dx, dy) < r + Math.max(e.w, e.h) / 2) {
        p._circHit.add(e); damageEnemy(e, Math.sign(dx) || p.face, 'side');
      }
    }
  }
  // disparador: ↓ + ataque en el aire, UNA sola vez por mantenido
  if (save.abilities['arte-circulo'] && !p.onGround && keys.down && keys.attack && !p._circFired && p.atkCD <= 0 && p.dashT <= 0) {
    p._circFired = true; p.arteCircT = ARTE_CIRC_T; p._circHit = new Set();
    p.atkT = 0; p.atkCD = ARTE_CIRC_CD; p.hitSet = new Set();
    sfx('arte:circulo'); shake = Math.max(shake, .22); p.vy = Math.min(p.vy, -60);   // impulso corto hacia arriba al hacerlo
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      particles.push({ x: p.x + p.w / 2 + Math.cos(a) * 10, y: p.y + p.h / 2 + Math.sin(a) * 10, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, life: .3, max: .3, c: k % 2 ? '#efe6d2' : C.steel, s: 1.1, g: 0, a: 1 });
    }
  }
  if (!(keys.down && keys.attack)) p._circFired = false;
};

function drawArteCirculo(g) {
  if (p.arteCircT <= 0) return;
  const a = p.arteCircT / ARTE_CIRC_T;
  g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(248,240,210,' + a + ')'; g.lineWidth = 2.2;
  g.beginPath(); g.arc(p.x + p.w / 2, p.y + p.h / 2, ARTE_CIRC_R * (1.8 - a), 0, TAU); g.stroke();
  g.globalCompositeOperation = 'source-over';
  g.restore();
}

/* Artes 2 y 3: tajo cargado y gran tajo
   Mientras keys.attack se mantiene sin tajo activo, p.cargaT acumula tiempo. Al lanzarse
   el próximo tajo (edge de p.atkT 0→>0), si la carga pasa de 0,4 s el tajo golpea un área
   extendida (+11 px); si pasa de 0,9 s con la habilidad de gran tajo, el área es +22 px y
   pega dos veces por enemigo. */
const CARGA_CARGADO = .4, CARGA_GRAN = .9;
const _updateCarga = updatePlayer;
updatePlayer = function (dt) {
  _updateCarga(dt);
  if (state !== 'play' || escena || respawnT > 0) return;
  // acumular carga mientras el tajo está en reposo y attack mantenido
  if (save.abilities['arte-carga'] && keys.attack && p.atkCD <= 0 && p.atkT <= 0 && p.dashT <= 0) {
    p.cargaT = (p.cargaT || 0) + dt;
  }
  // edge del tajo: 0 → activo
  if (p.atkT > 0 && !p._atkTWas) {
    const cT = p.cargaT || 0;
    if (cT >= CARGA_GRAN && save.abilities['arte-gran']) {
      p._tajoNivel = 2; p.atkT = Math.max(p.atkT, .32);
      sfx('slash:gran'); shake = Math.max(shake, .3);
      for (let i = 0; i < 12; i++) particles.push({ x: p.x + p.w / 2 + (Math.random() - .5) * 30, y: p.y + p.h / 2 + (Math.random() - .5) * 20, vx: p.face * 60 + (Math.random() - .5) * 40, vy: (Math.random() - .5) * 60, life: .35, max: .35, c: C.kin, s: 1.2, g: 0, a: 1 });
    } else if (cT >= CARGA_CARGADO && save.abilities['arte-carga']) {
      p._tajoNivel = 1; p.atkT = Math.max(p.atkT, .25);
      sfx('slash:cargado'); shake = Math.max(shake, .18);
    } else {
      p._tajoNivel = 0;
    }
    p.cargaT = 0;
  }
  p._atkTWas = p.atkT > 0;
  // daño extendido por tajo cargado/gran (una pasada por enemigo mientras el tajo dura)
  if (p.atkT > 0 && p._tajoNivel > 0) {
    const extra = p._tajoNivel === 2 ? 22 : 11;
    const hb = (typeof attackBox === 'function') ? attackBox() : null; if (!hb) return;
    const ext = { x: hb.x - extra, y: hb.y - extra, w: hb.w + extra * 2, h: hb.h + extra * 2 };
    for (const e of enemies) {
      if (!e.alive || p.hitSet.has(e) || !overlap(ext, e)) continue;
      p.hitSet.add(e); damageEnemy(e, p.face, p.atkDir);
      if (p._tajoNivel === 2) damageEnemy(e, p.face, p.atkDir);   // gran tajo: doble golpe
    }
  }
};

if (typeof HAB_INFO !== 'undefined') {
  HAB_INFO['arte-circulo'] = ['円', 'Arte: tajo círculo', 'En el aire con ↓+tajo: un anillo que corta todo alrededor.'];
  HAB_INFO['arte-carga']   = ['構', 'Arte: tajo cargado',  'Mantené el tajo sin moverte: el próximo tajo pega más lejos.'];
  HAB_INFO['arte-gran']    = ['大', 'Arte: gran tajo',    'Carga larga: arco doble de ancho y pega dos veces.'];
}

Object.assign(LECTURAS, {
  'arte-circulo-cartel': { forma: 'cartel', kanji: '円', lineas: ['Un cartel tallado por el Maestro de armas:', '«Cuando el enemigo te rodea en el aire, el acero no elige un frente: elige un círculo. ↓ + tajo mientras caés.»'] },
});
