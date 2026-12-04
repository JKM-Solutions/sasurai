/* ---------- Jefe: el Capitán de lanceros (Puente del río, Aldea quemada) ----------
   Fase 1: guardia → estocada larga (la punta brilla antes) o barrido si estás cerca; después de cada
   ataque queda abierto un momento (la ventana para castigarlo).
   Fase 2 (mitad de vida): grita, es más rápido y suma un salto que golpea el piso y larga dos ondas
   de brasas por el suelo (hay que saltarlas).
   Dibujo provisorio: el lancero agrandado con casco de cimera y estandarte (falta su títere). */
NPCS.capitan = { nombre: 'Capitán de lanceros', kanji: '槍', color: '#d0503a', alto: 22, soloDialogo: true };   // para la caja de diálogo

JEFES.capitan = {
  nombre: 'El Capitán de lanceros', kanji: '槍', sub: 'Guardián del puente',
  disparador: 'capitan',
  arena: [[15, 1, 14], [29, 12, 14]],
  crear(x, y) {
    return { kind: 'jefe', id: 'capitan', x, y, w: 18, h: 22, vx: 0, vy: 0, dir: -1, hp: 18, max: 18, hurt: 0, alive: true,
      anim: 0, st: 'cae', stT: 0, cd: 1.2, fase: 1, onGround: false, golpe: null, ondas: [] };
  },
  update(e, dt, activo) {
    const f = e.fase === 2 ? 1.35 : 1, cx = e.x + e.w / 2, px = p.x + p.w / 2, dx = px - cx;
    e.hurt -= dt; e.stT -= dt; e.golpe = null;
    for (const o of e.ondas) { o.x += o.vx * dt; o.t -= dt; }
    e.ondas = e.ondas.filter(o => o.t > 0 && o.x > 15 * TILE && o.x < W - TILE);
    const ir = (st, t) => { e.st = st; e.stT = t; };
    if (activo && e.fase === 1 && e.hp <= e.max / 2) { e.fase = 2; ir('grito', 1.1); sfx('gong'); shake = .5; flashT = .15; inkSpray(cx, e.y + 6, 30, 0, 220, true); }
    switch (e.st) {
      case 'cae': if (e.onGround) { ir('guardia', 0); shake = .45; sfx('lunge'); inkSpray(cx, e.y + e.h, 20, 0, 180, false); } break;
      case 'guardia':
        if (!activo) { e.vx = 0; break; }
        e.dir = dx < 0 ? -1 : 1;
        e.vx = Math.abs(dx) > 64 ? e.dir * 42 * f : Math.abs(dx) < 26 ? -e.dir * 30 : 0;
        e.cd -= dt;
        if (e.cd <= 0) {
          if (Math.abs(dx) < 40 && Math.random() < .7) ir('barrido-carga', .42 / f);
          else if (e.fase === 2 && Math.random() < .45) ir('salto-carga', .38 / f);
          else ir('estocada-carga', .6 / f);
        }
        break;
      case 'estocada-carga': e.vx = 0; if (e.stT <= 0) { ir('estocada', .42); sfx('lunge'); } break;
      case 'estocada':
        e.vx = e.dir * 270 * f;
        e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - 30, y: e.y + 8, w: 30, h: 5 };
        if (e.stT <= 0) ir('pausa', .75 / f);
        break;
      case 'barrido-carga': e.vx = 0; if (e.stT <= 0) { ir('barrido', .24); sfx('dash'); } break;
      case 'barrido':
        e.vx = 0; e.golpe = { x: e.x - 14, y: e.y + 2, w: e.w + 14 + 30, h: 16 };
        if (e.dir < 0) e.golpe.x = e.x - 30;
        if (e.stT <= 0) ir('pausa', .55 / f);
        break;
      case 'salto-carga': e.vx = 0; if (e.stT <= 0) { ir('salto', 2); e.vy = -440; e.vx = Math.max(-230, Math.min(230, dx / .62)); e.onGround = false; sfx('jump'); } break;
      case 'salto':
        if (e.onGround && e.vy >= 0) {
          shake = .5; sfx('hit'); inkSpray(cx, e.y + e.h, 24, 0, 200, true);
          for (const s of [-1, 1]) e.ondas.push({ x: cx - 4, y: e.y + e.h - 9, w: 8, h: 9, vx: s * 165, t: 1.6 });
          ir('pausa', .7 / f);
        }
        break;
      case 'grito': e.vx = 0; if (e.stT <= 0) { ir('guardia', 0); e.cd = .4; } break;
      case 'pausa': e.vx = approach(e.vx, 0, 900 * dt); if (e.stT <= 0) { ir('guardia', 0); e.cd = (.45 + Math.random() * .5) / f; } break;
    }
    e.anim += dt * (Math.abs(e.vx) > 5 ? 1 : .3);
    e.vy = Math.min(e.vy + GRAV * dt, MAX_FALL * 1.4);
    moveX(e, e.vx * dt, false); moveY(e, e.vy * dt);
    e.x = Math.max(16 * TILE, Math.min(W - TILE - e.w, e.x));
  },
  draw(g, e, t, mono) {
    const K = 1.6, x = e.x + e.w / 2, y = e.y + e.h;
    const flash = !!mono || (e.hurt > 0 && Math.floor(t * 30) % 2 === 0);
    const carga = /carga/.test(e.st), ataque = e.st === 'estocada' || e.st === 'barrido';
    // ondas de brasas por el piso
    if (!mono) for (const o of e.ondas) {
      const a = Math.min(1, o.t * 2);
      softGlow(g, o.x + 4, o.y + 6, 14, '255,120,50', .5 * a);
      g.fillStyle = `rgba(255,${120 + Math.sin(t * 30) * 40 | 0},60,${a})`;
      g.beginPath(); g.moveTo(o.x - 2, o.y + 9); g.quadraticCurveTo(o.x + 4, o.y - 4 + Math.sin(t * 25) * 2, o.x + 10, o.y + 9); g.fill();
    }
    g.save(); g.translate(x, y); g.scale(e.dir * K, K);
    // estandarte (sashimono) en la espalda: se dibuja antes que el cuerpo
    const ond = Math.sin(t * 3) * .8;
    g.strokeStyle = flash ? '#fff' : '#2a1a10'; g.lineWidth = .7; g.beginPath(); g.moveTo(-3.5, -9); g.lineTo(-5.5, -27); g.stroke();
    g.fillStyle = flash ? '#fff' : C.shu; g.beginPath(); g.moveTo(-5.3, -26.5); g.lineTo(-11 + ond, -25.5); g.lineTo(-10.5 + ond * 1.3, -17); g.lineTo(-4.6, -18); g.closePath(); g.fill();
    if (!flash) { g.fillStyle = '#efe6d2'; g.font = `700 4px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('槍', -7.8 + ond * .6, -21.8); }
    g.restore();
    // cuerpo: el lancero (sprite del títere) a escala
    const fake = { x: -6, y: -14, w: 12, h: 14, dir: 1, alive: true, kbT: e.st === 'grito' ? 1 : 0, anim: e.anim,
      st: carga ? 'wind' : ataque ? 'lunge' : 'walk', stT: ataque ? Math.max(0, e.stT) * (e.st === 'barrido' ? 1.3 : .76) : 0, hurt: e.hurt };
    g.save(); g.translate(x, y); g.scale(e.dir * K, K);
    drawAshigaru(g, fake, t, mono);
    // casco con cimera dorada (maedate) sobre el sombrero
    g.fillStyle = flash ? '#fff' : C.kin;
    g.beginPath(); g.moveTo(-.4, -21.6); g.quadraticCurveTo(-3.4, -25.4, -4.6, -24.4); g.quadraticCurveTo(-2.4, -23.2, -1, -21.2); g.fill();
    g.beginPath(); g.moveTo(.8, -21.6); g.quadraticCurveTo(3.8, -25.4, 5, -24.4); g.quadraticCurveTo(2.8, -23.2, 1.4, -21.2); g.fill();
    if (carga && !flash) { g.globalCompositeOperation = 'lighter'; softGlow(g, 17, -11.8, 9, '255,90,60', .8 + Math.sin(t * 40) * .2); }
    g.restore();
    if (e.st === 'barrido' && !mono) {   // trazo de tinta del barrido
      g.save(); g.strokeStyle = 'rgba(250,246,232,.75)'; g.lineWidth = 2; g.lineCap = 'round';
      const k = 1 - Math.max(0, e.stT) / .24; g.beginPath(); g.arc(x, y - 12, 26, e.dir > 0 ? -1.4 : Math.PI + 1.4, e.dir > 0 ? -1.4 + k * 2.2 : Math.PI + 1.4 - k * 2.2, e.dir < 0); g.stroke(); g.restore();
    }
  },
  *victoria(E) {
    yield E.decir(null, [
      'El capitán clava la lanza en las tablas del puente y se apoya en ella para no caer.',
      '«…El señor Kuroda no quería tu muerte, ronin. Sólo quería que nadie llegara a la montaña.»',
      '«Lo que duerme ahí arriba… no es tu maestro. Ya no.»',
    ]);
    yield E.decir(null, 'Del cuello del capitán cuelga un omamori manchado de óxido. Te lo da sin decir nada.');
    darOmamori('hoja', true);
    yield E.aviso(OMAMORI.hoja.kanji, OMAMORI.hoja.nombre, 'Omamori: cada tajo pega doble. Se equipa en una linterna (↑).', 4);
    yield E.aviso('橋', 'El puente quedó libre', 'El camino al Bosque de bambú está abierto.', 3.6);
  },
};

ESCENAS.capitan = function* (E) {
  if (save.flags['jefe:capitan']) return;
  const e = empezarJefe('capitan', 24 * TILE, 2 * TILE);
  yield E.franjas(true);
  yield E.camara({ x: 22 * TILE, y: 10 * TILE }, 1.2);
  yield E.esperar(1.1);   // cae al puente
  e.dir = p.x < e.x ? -1 : 1;
  yield E.decir('capitan', ['Alto. Nadie cruza el puente.', 'Orden del señor Kuroda: nadie sube a la montaña. Ni vivo ni muerto.']);
  yield E.cartel('槍', 'El Capitán de lanceros', 'Guardián del puente');
  yield E.camara(null, .6);
  yield E.franjas(false);
  jefe.activo = true; e.cd = .8;
};
