/* ---------- Tetsu, duelo 3 (santuario-04): alcance y ventanas (tanda 2, agente «jefes3») ----------
   Regresión de la r3: el bot le sacó 1 HP en 90 s. La sala es alta (34 filas) y Tetsu es un jefe de suelo que no
   sube: quien se para en la plataforma chica (col. 6-9) o en cualquier saliente lo deja pegando al aire, y su
   «guardia» rebota el tajo de frente mientras tanto. Todo por hooks sobre lo que registran 49-jefes-zonas.js y
   49b-jefes-firmas.js (que no se tocan); se carga después.
   · «ascenso»: tajo ascendente con salto (sólo si estás por encima de él). Se anuncia con el agachón (prep .35 s),
     sube hasta ~115 px y, al caer, queda ~1 s en el suelo: ventana de castigo larga.
   · guardia más corta y más rara (de 1,1 a .6 s; peso 1,4 → .4): sigue castigando el tajo por inercia, pero ya no se come la pelea.
   · pausas más largas y avisos de tajo/embestida un poco más claros (tajo 1,0 · teleporte .85 · embestida 1,2 · viento .9 s): el hueco tras cada golpe es la ventana */

const T3 = JEFES.tetsu3;
if (T3) {
  const g = T3.g;
  // alto de salto: 560 px/s con GRAV_E 1400 → 112 px de apex (la plataforma chica queda ~100 px sobre su centro)
  const ASCENSO = { n: 'ascenso', prep: .35, dur: 1.6, pausa: 1.0, peso: 6,
    cond: e => { const dy = (e.y + e.h / 2) - (p.y + p.h / 2); return dy > 34 && dy < 118 && Math.abs((e.x + e.w / 2) - (p.x + p.w / 2)) < 170; },
    inicio(e) {
      sfx('e:salto');
      e.vy = -560; e.onGround = false; e.enAire = true; e.subio = false;
      e.vx = clampJ(((p.x + p.w / 2) - (e.x + e.w / 2)) / .55, -230, 230);
      for (let i = 0; i < 6; i++) particles.push({ x: e.x + e.w / 2, y: e.y + e.h, vx: (Math.random() - .5) * 90, vy: -10 - Math.random() * 30, life: .3, max: .3, c: '#c8c0a8', s: .9, g: 40, a: 1 });
    },
    tick(e) {
      e.dir = Math.sign(p.x + p.w / 2 - (e.x + e.w / 2)) || e.dir;
      if (e.vy < 120 && e.vy > -520) {   // el filo sube por delante y por encima de la cabeza hasta la cima
        e.golpe = { x: e.dir > 0 ? e.x + e.w - 6 : e.x - 28 + 6, y: e.y - 22, w: 28, h: e.h + 10 };
      }
      if (e.vy > 0) e.subio = true;
      if (e.subio && e.onGround) { e.enAire = false; e.vx = 0; e.stT = 0; shake = Math.max(shake, .15); sfx('e:pisa'); }
    },
    fin(e) { e.enAire = false; e.subio = false; } };
  g.hp = 22;
  g.golpes.push(ASCENSO);

  // arriba de lo que alcanza el salto (muro, saliente alto): el teleporte lo deja a tu altura, y el viento ya no sale
  // recto en horizontal sino apuntado (antes quien se quedaba arriba no recibía nada: el bot pegaba al aire 90 s)
  const alto = e => (e.y + e.h / 2) - (p.y + p.h / 2) > 100;
  const TELE_ALTO = M.teleporte({ w: 28, peso: 8 }); TELE_ALTO.cond = alto; TELE_ALTO.pausa = .6;
  g.golpes.push(TELE_ALTO);
  g.golpes = g.golpes.map(m => m.n === 'disparo' ? Object.assign(M.disparo({ tipo: 'viento', vel: 260, rafagas: 2, cada: .3, r: 3.5, lejos: 60 }), { peso: 2.5 }) : m);

  // pausas: tajo, teleporte y embestida dejaban .55 / .45 / .75 s (la ventana de castigo es el hueco que queda al terminar)
  for (const m of g.golpes.concat(g.golpes2)) {
    if (m.n === 'tajo') { m.pausa = 1.0; m.prep = .38; }
    if (m.n === 'teleporte') m.pausa = .85;
    if (m.n === 'embestida') { m.pausa = 1.2; m.prep = .5; }
    if (m.n === 'disparo') m.pausa = .9;
  }
  // la guardia (firma de 49b) dura menos
  const gu = g.golpes.find(m => m.n === 'guardia'); if (gu) { gu.dur = .6; gu.peso = .4; }
}
