/* ---------- Jefe: el Capitán de lanceros (Puente del río, Aldea quemada) ----------
   Fase 1: guardia → estocada larga (la punta brilla antes) o barrido si estás cerca; después de cada
   ataque queda abierto un momento (la ventana para castigarlo).
   Fase 2 (mitad de vida): grita, es más rápido y suma un salto que golpea el piso y larga dos ondas
   de brasas por el suelo (hay que saltarlas).
   Garrocha (si estás lejos): clava la lanza, salta por encima tuyo y al caer pincha hacia atrás; hay que
   darse vuelta o alejarse apenas toca el piso.
   Dibujo: títere fino art-lab/pixelforge/scripts/finas/capitan.py → src/sprites/j-capitan/<estado>. */
NPCS.capitan = { nombre: 'Capitán de lanceros', kanji: '槍', color: '#d0503a', alto: 22, soloDialogo: true };   // para la caja de diálogo

/* Defensa: en guardia, la lanza de frente para los tajos (chispa y rebote). Entran la espalda, el rebote desde arriba,
   y todo lo que le pegues mientras carga, ataca o queda clavado. Al 3.er rebote seguido contesta con un pinchazo
   rápido (con aviso corto). Cada 8 golpes recibidos queda aturdido 1,2 s: la ventana grande. */
function chispaCapitan(e, dir, arriba) {
  sfx('bloqueo'); hitstop = Math.max(hitstop, .06);
  const sx = arriba ? e.x + e.w / 2 : e.x + e.w / 2 + e.dir * 10, sy = arriba ? e.y - 2 : e.y + e.h * .4;
  for (let i = 0; i < 8; i++) particles.push({ x: sx, y: sy, vx: arriba ? (Math.random() - .5) * 160 : -dir * (40 + Math.random() * 140), vy: arriba ? -40 - Math.random() * 120 : (Math.random() - .6) * 160, life: .25, max: .25, c: i % 2 ? '#fff2a8' : '#f2c640', s: .8, g: 260, a: 1, chispa: 1 });
}
// cargando o atacando tiene coraza: el tajo entra pero no lo corta ni te da ki (cambiar golpes no conviene)
const CAP_CORAZA = /carga|estocada|barrido|salto|garrocha|contra|replica|alzada|empujon|lanzada/;
function paradaCapitan(e, dir, aim) {
  if (aim === 'kiai') {   // el grito atraviesa la guardia: entra, lo descoloca un instante y cuenta UN golpe para el aturdimiento
    if (e.st === 'guardia') { e.st = 'aturdido'; e.stT = .6; e.vx = 0; e.golpe = null; }
    if (e.kiaiClock !== clock) { e.kiaiClock = clock; if (!CAP_CORAZA.test(e.st) && ++e.recibidos >= 8 && e.st !== 'aturdido') { e.recibidos = 0; e.st = 'aturdido'; e.stT = 1.2; sfx('gong'); } }
    return true;
  }
  if (e.st === 'grito') { chispaCapitan(e, dir, aim === 'down'); if (aim !== 'down') { p.vx = dir * -170; p.recoilT = Math.max(p.recoilT || 0, .12); } return false; }   // grita con la armadura cerrada
  if (aim === 'down') {   // rebotes desde arriba: al 2.º contesta con la lanza para arriba; al 3.º seguido en guardia, la para
    e.pogos = (e.pogoT > 0 ? e.pogos || 0 : 0) + 1; e.pogoT = 1.5;
    if (e.pogos >= 3 && e.st === 'guardia') { chispaCapitan(e, dir, true); e.pogos = 0; e.st = 'alzada-carga'; e.stT = .22; e.vx = 0; sfx('cap:alzada-carga'); return false; }
    if (e.pogos >= 2 && (e.st === 'guardia' || e.st === 'pausa')) { e.st = 'alzada-carga'; e.stT = .3; e.vx = 0; sfx('cap:alzada-carga'); }
  }
  if (e.st === 'guardia' && aim !== 'down' && dir === -e.dir) {
    chispaCapitan(e, dir); p.vx = dir * -170; p.recoilT = Math.max(p.recoilT || 0, .12);
    if (++e.rebotes >= 3) { e.rebotes = 0; e.st = 'replica-carga'; e.stT = .25; e.vx = 0; sfx('cap:replica-carga'); }
    return false;
  }
  e.rebotes = 0;
  if (!CAP_CORAZA.test(e.st) && ++e.recibidos >= 8 && e.st !== 'aturdido') { e.recibidos = 0; e.st = 'aturdido'; e.stT = 1.2; e.vx = 0; e.golpe = null; sfx('gong'); shake = Math.max(shake, .3); }
  return true;
}

paradaCapitan.kiai = true;

JEFES.capitan = {
  nombre: 'El Capitán de lanceros', kanji: '槍', sub: 'Guardián del puente',
  disparador: 'capitan',
  arena: [[15, 1, 14], [40, 12, 14]],   // 24 tiles (16-39): lugar para la garrocha y para esquivar
  crear(x, y) {
    return { kind: 'jefe', id: 'capitan', x, y, w: 20, h: 26,   // títere propio (capitan_puppet.py), el más grande del área
      vx: 0, vy: 0, dir: -1, hp: 40, max: 40, hurt: 0, alive: true,
      anim: 0, st: 'cae', stT: 0, cd: 1.2, fase: 1, onGround: false, golpe: null, ondas: [], rebotes: 0, recibidos: 0,
      parada: paradaCapitan, sinKi: e => CAP_CORAZA.test(e.st) };
  },
  update(e, dt, activo) {
    const f = e.fase === 2 ? 1.35 : 1, cx = e.x + e.w / 2, px = p.x + p.w / 2, dx = px - cx;
    e.hurt -= dt; e.stT -= dt; e.golpe = null; e.pogoT = (e.pogoT || 0) - dt;
    for (const o of e.ondas) { o.x += o.vx * dt; o.t -= dt; }
    e.ondas = e.ondas.filter(o => o.t > 0 && o.x > 15 * TILE && o.x < 40 * TILE);
    const ir = (st, t) => { if (/^(estocada|barrido|garrocha|salto)-carga$/.test(st)) e.hist = [st.split('-')[0], ...(e.hist || [])].slice(0, 2); e.st = st; e.stT = t; if (RECETAS['cap:' + st]) sfx('cap:' + st, (e.x + e.w / 2 - p.x - p.w / 2) / 160); };   // con paneo: de qué lado viene   // cada ataque avisa con su sonido (07-audio.js)
    if (activo && e.fase === 1 && e.hp <= e.max / 2) { e.fase = 2; ir('grito', 1.1); shake = .5; flashT = .15; inkSpray(cx, e.y + 6, 30, 0, 220, true); }
    switch (e.st) {
      case 'cae': if (e.onGround) { ir('guardia', 0); shake = .45; sfx('e:pisa'); inkSpray(cx, e.y + e.h, 20, 0, 180, false); } break;
      case 'guardia':
        if (!activo) { e.vx = 0; break; }
        e.dir = dx < 0 ? -1 : 1;
        e.vx = Math.abs(dx) > 64 ? e.dir * 42 * f : 0;
        e.cd -= dt;
        e.cerca = Math.abs(dx) < 26 && Math.abs(p.y + p.h - (e.y + e.h)) < 20 ? (e.cerca || 0) + dt : 0;
        if (e.cerca > .35 && e.cd > 0) { e.cerca = 0; ir('empujon-carga', .3); break; }   // te le pegaste: empujón de asta (aviso corto)
        // r6 ítem 6: al que sólo pega sin parar (5 tajos en 2,2 s) le contesta con una lanzada rápida pero avisada
        if (e.recientes >= 5 && clock - e.t0 < 2.2) { e.recientes = 0; ir('replica-carga', .26); break; }
        // r10 ítem 1: sólo en la fase 2, lanzada larga que castiga el rango medio (40-64 px): aviso .5 s, da un paso y pincha a 56 px de largo
        if (e.cd <= 0 && e.fase === 2 && Math.abs(dx) > 40 && Math.abs(dx) < 64 && Math.random() < .5 && (e.lanzEsp || 0) <= 0) { e.lanzEsp = 2; ir('lanzada-carga', .5 / f); sfx('cap:estocada-carga', (e.x + e.w / 2 - p.x - p.w / 2) / 160); break; }
        if (e.cd <= 0) {
          e.lanzEsp = (e.lanzEsp || 0) - 1;   // la lanzada espera dos elecciones antes de repetirse
          const dosBarridos = e.hist && e.hist[0] === 'barrido' && e.hist[1] === 'barrido';   // nunca 3 iguales seguidos
          if (Math.abs(dx) < 40 && Math.random() < .7 && !dosBarridos) ir('barrido-carga', .42 / f);
          else if ((Math.abs(dx) > 90 && Math.random() < .45) || (Math.abs(dx) > 60 && Math.random() < .3)) ir('garrocha-carga', .45 / f);   // también a media distancia
          else if (e.fase === 2 && Math.random() < .45 && !(e.hist && e.hist[0] === 'salto' && e.hist[1] === 'salto')) ir('salto-carga', .38 / f);
          else if ((e.seguidas || 0) >= 2) { e.seguidas = 0; ir(Math.abs(dx) > 60 ? 'garrocha-carga' : 'barrido-carga', .45 / f); }   // no más de dos estocadas seguidas
          else {   // la carga dura distinto cada vez (nunca 3 iguales seguidas): leerlo no es contar
            e.seguidas = (e.seguidas || 0) + 1;
            const op = [.45, .6, .9].filter(c => !(e.cargas && e.cargas[0] === c && e.cargas[1] === c)), c = op[Math.random() * op.length | 0];
            e.cargas = [c, ...(e.cargas || [])].slice(0, 2);
            e.amaga = !e.amago0 && Math.random() < .25; e.amago0 = e.amaga;   // 25 %: amaga (nunca dos seguidos)
            ir('estocada-carga', c / f);
          }
        }
        break;
      case 'estocada-carga':
        e.vx = 0;
        // la carga dura distinto, pero los últimos 0,25 s son siempre iguales: destello blanco en la punta y un chasquido (el aviso para saltar)
        if (!e.amaga && e.stT <= CAP_SUELTA && !e.solto) { e.solto = true; sfx('cap:suelta'); }
        if (e.stT <= 0) { e.solto = false; if (e.amaga) { e.amaga = false; ir('amago', .3); } else { ir('estocada', .42); sfx('cap:estocada'); } }
        break;
      case 'lanzada-carga': e.vx = 0; e.dir = dx < 0 ? -1 : 1; if (e.stT <= 0) { ir('lanzada', .3); sfx('cap:estocada'); } break;
      case 'lanzada':
        e.vx = e.dir * 140 * f; e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 52, y: e.y + e.h - 21, w: 56, h: 7 };   // a la altura del pecho: se salta o se evita retrocediendo
        if (e.stT <= 0) ir('pausa', .8 / f);
        break;
      case 'amago': e.vx = 0; if (e.stT <= 0) { e.st = 'estocada-carga'; e.stT = CAP_SUELTA; } break;   // afloja la guardia sin destello… y vuelve a cargar, esta vez con el aviso
      case 'estocada':
        e.vx = e.dir * 170 * f * Math.min(1, .6 + (.42 - e.stT) * 4);   // arranca a 100 y llega a 170 en 0,1 s (≈ 60 px: termina a tu alcance)
        if (p.y + p.h < e.y + e.h - 12) e.saltada = true;
        if (!e.saltada && p.onGround && Math.abs(p.x + p.w / 2 - (e.x + e.w / 2)) < e.w / 2 + 12 && p.y + p.h > e.y + e.h - 14) e.vx = 0;   // frena antes de pisarte
        // si lo saltaste, sigue de largo y termina al menos 24 px del otro lado (hasta 0,3 s más)
        if (e.saltada && e.stT <= 0 && (e.x + e.w / 2 - (p.x + p.w / 2)) * e.dir < 24 && e.stT > -.3) break;
        if (!e.saltada) e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - 30, y: e.y + e.h - 14, w: 30, h: 5 };   // ya la saltaste: la punta no te alcanza al caer
        if (e.stT <= 0) {
          if (e.fase === 2 && Math.abs(dx) < 50 && Math.random() < .5) ir('barrido-carga', .4 / f);   // fase 2: encadena el barrido (sin pausa, pero con 0,3 s de aviso: reaccionable)
          else if (e.saltada && Math.abs(dx) < 50 && Math.random() < .4) { e.dir = dx < 0 ? -1 : 1; ir('barrido-carga', .4 / f); }   // lo saltaste: a veces se da vuelta con un barrido corto
          else ir('pausa', (e.fase === 2 ? .6 : 1.0) / f);   // clavado: la ventana para castigarlo (r10 ítem 1: fase 1 1,0 s, fase 2 0,6 s; antes 1,35 y 1,1)
          e.saltada = false;
        }
        break;
      case 'barrido-carga': e.acerto = false; e.vx = 0; if (e.stT <= 0) { ir('barrido', .24); } break;
      case 'barrido':
        e.vx = 0; e.golpe = { x: e.x - 14, y: e.y + e.h - 14, w: e.w + 14 + 30, h: 12 };   // a ras del piso: un salto a tiempo lo pasa
        if (e.dir < 0) e.golpe.x = e.x - 30;
        if (e.stT <= 0) { e.seguidas = 0; ir('pausa', (e.acerto ? .55 : .9) / f); }   // si no te tocó, queda más expuesto (el espaciado paga)
        break;
      case 'salto-carga': e.vx = 0; if (e.stT <= 0) { ir('salto', 2); e.vy = -440; e.vx = Math.max(-230, Math.min(230, dx / .62)); e.onGround = false; sfx('e:salto'); } break;
      case 'salto':
        if (e.onGround && e.vy >= 0) {
          shake = .5; sfx('e:pisa'); inkSpray(cx, e.y + e.h, 24, 0, 200, true);
          for (const s of [-1, 1]) e.ondas.push({ x: cx - 4, y: e.y + e.h - 9, w: 8, h: 9, vx: s * 165, t: 1.6 });
          ir('pausa', .7 / f);
        }
        break;
      case 'garrocha-carga': e.vx = 0; if (e.stT <= 0) {   // salta por encima y cae detrás tuyo
        const dest = Math.max(16 * TILE + 4, Math.min(40 * TILE - e.w - 4, px + e.dir * 46 - e.w / 2));
        ir('garrocha', 2); e.vy = -400; e.vx = (dest - e.x) / .57; e.onGround = false; e.salto0 = .57; sfx('e:salto');
      } break;
      case 'garrocha':
        if (e.onGround && e.vy >= 0) { e.vx = 0; e.dir = dx < 0 ? -1 : 1; ir('contra', .26); sfx('cap:contra'); inkSpray(cx, e.y + e.h, 10, 0, 140, false); }
        break;
      case 'contra':   // pinchazo corto hacia atrás al caer
        e.vx = e.dir * 60;
        e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - 26, y: e.y + e.h - 14, w: 26, h: 6 };
        if (e.stT <= 0) ir('pausa', .8 / f);
        break;
      case 'grito': e.vx = 0; if (e.stT <= 0) { ir('guardia', 0); e.cd = .4; } break;
      case 'empujon-carga': e.vx = 0; e.dir = dx < 0 ? -1 : 1; if (e.stT <= 0) { ir('empujon', .14); sfx('cap:empujon'); } break;
      case 'empujon':   // el asta de costado: te saca de encima, sin lastimar
        e.vx = 0; e.golpeSuave = { x: e.dir > 0 ? e.x + e.w - 6 : e.x - 22, y: e.y + 2, w: 28, h: e.h - 2 };
        if (overlap(p, e.golpeSuave)) { p.vx = e.dir * 300; p.vy = Math.min(p.vy, -120); p.recoilT = Math.max(p.recoilT || 0, .22); }
        if (e.stT <= 0) {
          e.golpeSuave = null;
          // arrinconado (el empujón no te separó): sigue con un barrido, no con otro empujón
          if (Math.abs(dx) < 34) { if (e.hist && e.hist[0] === 'barrido') { e.amaga = false; ir('estocada-carga', .45 / f); } else ir('barrido-carga', .42 / f); }   // r6 ítem 6: la cadena cambia (nunca empujón→barrido→empujón→barrido)
          else { ir('guardia', 0); e.cd = .35 / f; }
        }
        break;
      case 'alzada-carga': e.vx = 0; if (e.stT <= 0) { ir('alzada', .16); sfx('cap:estocada'); } break;   // agachado, la lanza apunta al cielo
      case 'alzada':   // estocada vertical: castiga al que rebota encima
        e.vx = 0; e.golpe = { x: e.x - 4, y: e.y - 40, w: e.w + 8, h: 42 };
        if (e.stT <= 0) { e.pogos = 0; ir('pausa', .6 / f); }
        break;
      case 'replica-carga': e.vx = 0; if (e.stT <= 0) { ir('replica', .2); sfx('cap:estocada'); } break;   // contesta los rebotes
      case 'replica':
        e.vx = 0; e.golpe = { x: e.dir > 0 ? e.x + e.w : e.x - 34, y: e.y + e.h - 16, w: 34, h: 7 };
        if (e.stT <= 0) ir('pausa', .5 / f);
        break;
      case 'aturdido':   // ocho golpes: se tambalea con la lanza baja
        e.vx = 0; if (Math.random() < .3) particles.push({ x: cx + (Math.random() - .5) * 10, y: e.y - 2, vx: 0, vy: -30, life: .4, max: .4, c: C.washi, s: .7, g: -10, a: 1 });
        if (e.stT <= 0) { ir('guardia', 0); e.cd = .3; }
        break;
      case 'pausa': e.vx = approach(e.vx, 0, 900 * dt); if (e.stT <= 0) { ir('guardia', 0); e.cd = (.45 + Math.random() * .5) / f; } break;
    }
    e.anim += dt * (Math.abs(e.vx) > 5 ? 1 : .3);
    e.vy = Math.min(e.vy + GRAV_E * dt, MAX_FALL * 1.4);
    if ((e.st === 'garrocha' || e.st === 'salto') && e.vy < 0) { e.x += e.vx * dt; e.y += e.vy * dt; }   // sube por encima de las tarimas sin chocar
    else { moveX(e, e.vx * dt, false); moveY(e, e.vy * dt); }
    e.x = Math.max(16 * TILE, Math.min(40 * TILE - e.w, e.x));
  },
  draw(g, e, t, mono) {
    const K = 1.6, x = e.x + e.w / 2, y = e.y + e.h;
    const flash = !!mono || e.hurt > HURT_FLASH;
    const carga = /carga/.test(e.st), ataque = e.st === 'estocada' || e.st === 'barrido';
    // ondas de brasas por el piso
    if (!mono) for (const o of e.ondas) {
      const a = Math.min(1, o.t * 2);
      softGlow(g, o.x + 4, o.y + 6, 14, '255,120,50', .5 * a);
      g.fillStyle = `rgba(255,${120 + Math.sin(t * 30) * 40 | 0},60,${a})`;
      g.beginPath(); g.moveTo(o.x - 2, o.y + 9); g.quadraticCurveTo(o.x + 4, o.y - 4 + Math.sin(t * 25) * 2, o.x + 10, o.y + 9); g.fill();
    }
    const spr = prefs.sprite !== false ? spriteCapitan(e, t) : null;
    if (spr) {   // títere fino (finas/capitan.py)
      g.save(); g.translate(x, y); g.scale(e.dir, 1);
      g.fillStyle = 'rgba(0,0,0,.35)'; ellipse(g, 0, 0, 10, 1.6);
      if (!flash) {   // r6 ítem 4: luz propia (halo cálido detrás, mancha en el suelo y contorno de luz) para despegarlo de los edificios oscuros
        g.save(); g.globalCompositeOperation = 'lighter';
        softGlow(g, 0, -17, 26, '255,150,80', .22); softGlow(g, 0, -1, 17, '255,140,70', .32);
        g.restore();
        g.shadowColor = 'rgba(255,175,110,.85)'; g.shadowBlur = 5; g.shadowOffsetX = -e.dir * 0; g.shadowOffsetY = 0;
      }
      g.imageSmoothingEnabled = false;
      g.drawImage(flash ? tinted(spr, '#ffffff') : spr, -spr.naturalWidth / 2 * .375, -(spr.naturalHeight - 1.5) * .375, spr.naturalWidth * .375, spr.naturalHeight * .375);
      g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0;
      g.imageSmoothingEnabled = true;
      if (e.st === 'estocada-carga' && !flash) { g.globalCompositeOperation = 'lighter'; softGlow(g, 10, -22, 9, '255,90,60', .8 + Math.sin(t * 40) * .2); }
      if (e.st === 'estocada-carga' && !flash && !e.amaga && e.stT <= CAP_SUELTA) {   // el aviso final: destello blanco en cruz que crece
        const k = 1 - Math.max(0, e.stT) / CAP_SUELTA;
        g.globalCompositeOperation = 'lighter'; softGlow(g, 10, -22, 10 + k * 10, '255,250,235', .9);
        g.fillStyle = 'rgba(255,255,245,.95)'; const L = 4 + k * 7;
        g.beginPath(); g.moveTo(10 - L, -22); g.lineTo(10, -23); g.lineTo(10 + L, -22); g.lineTo(10, -21); g.fill();
        g.beginPath(); g.moveTo(10, -22 - L); g.lineTo(11, -22); g.lineTo(10, -22 + L); g.lineTo(9, -22); g.fill();
      }   // en la punta de la lanza echada atrás
      if (e.st === 'barrido-carga' && !flash) { g.globalCompositeOperation = 'lighter'; softGlow(g, 14, -2, 14, '255,170,60', .75 + Math.sin(t * 40) * .2); g.fillStyle = 'rgba(255,220,150,.8)'; g.fillRect(-14, -1.2, 32, .9); }   // barrido: brillo ancho a ras del piso (no en la punta)
      if ((e.st === 'alzada-carga' || e.st === 'empujon-carga') && !flash) { g.globalCompositeOperation = 'lighter'; softGlow(g, e.st === 'alzada-carga' ? 2 : 12, e.st === 'alzada-carga' ? -40 : -16, 9, '255,90,60', .8 + Math.sin(t * 40) * .2); }   // aviso: la punta brilla donde va a pegar
      g.restore();
    } else {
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
    }
    if (e.st === 'barrido' && !mono) {   // trazo de tinta del barrido
      g.save(); g.strokeStyle = 'rgba(250,246,232,.75)'; g.lineWidth = 2; g.lineCap = 'round';
      // media luna chata a ras del piso, del ancho de la caja de daño (de -14 atrás a +30 adelante)
      const k = 1 - Math.max(0, e.stT) / .24, cx0 = x + e.dir * 8;
      g.translate(cx0, y - 6); g.scale(1, .22); g.beginPath();
      g.arc(0, 0, 30, e.dir > 0 ? Math.PI : 0, e.dir > 0 ? Math.PI + k * Math.PI : -k * Math.PI, e.dir < 0); g.stroke(); g.restore();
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
    // la flauta del maestro queda clavada bajo la lanza del capitán (primer recuerdo)
    if (!save.abilities.shakuhachi) {
      save.abilities.shakuhachi = true;
      yield E.decir(null, 'Entre las tablas del puente brilla un bambú partido: el shakuhachi del maestro.');
      const [k, n, txt] = HAB_INFO.shakuhachi;
      yield E.aviso(k, n, txt, 5);
    }
    yield E.aviso('橋', 'El puente quedó libre', 'El camino al Bosque de bambú está abierto.', 3.6);
  },
};

// estado del jefe → grupo del títere; los golpes avanzan según cuánto falta para terminar
const CAP_SUELTA = .25;   // el aviso final de la estocada, siempre igual
const CAP_POSE = { cae: 'salto', guardia: 'base', amago: 'amago', 'estocada-carga': 'carga', estocada: 'estocada', 'lanzada-carga': 'carga', lanzada: 'estocada', 'barrido-carga': 'barre', barrido: 'barrido',
  'salto-carga': 'agacha', salto: 'salto', 'garrocha-carga': 'agacha', garrocha: 'garrocha', contra: 'estocada', grito: 'grito', pausa: 'pausa',
  'replica-carga': 'carga', replica: 'estocada', aturdido: 'pausa', 'alzada-carga': 'agacha', alzada: 'alza', 'empujon-carga': 'carga', empujon: 'estocada' };
const CAP_DUR = { amago: .3, estocada: .42, barrido: .24, contra: .26, replica: .2, empujon: .14, alzada: .16 };
function spriteCapitan(e, t) {
  const S = ENT_SPRITES['j-capitan']; if (!S || !S.base) return null;
  const set = S[CAP_POSE[e.st]] || S.base;
  if (CAP_DUR[e.st]) return pickByProgress(set, 1 - Math.max(0, e.stT) / CAP_DUR[e.st]);
  if (e.st === 'garrocha') return pickByProgress(set, Math.min(1, (2 - e.stT) / (e.salto0 || .8)));
  if (e.st === 'salto' || e.st === 'cae') return pickFrame(set, 6, t);
  if (e.st === 'guardia') return pickFrame(set, 7, e.anim);
  return pickFrame(set, e.st === 'grito' ? 14 : 6, t);
}

ESCENAS.capitan = function* (E) {
  if (save.flags['jefe:capitan']) return;
  const piso = pisoBajo(30 * TILE + 9, 18), e = empezarJefe('capitan', 30 * TILE, piso - TILE * 3);
  if (save.flags['intento:capitan']) {   // reintento: sólo el nombre, sin cortar el control
    e.y = piso - e.h; e.dir = p.x < e.x ? -1 : 1;
    showBanner('槍', 'El Capitán de lanceros', 'Guardián del puente', 1.4);
    jefe.activo = true; e.st = 'grito'; e.stT = .6; e.cd = .8; e.seguidas = 0;
    return;
  }
  save.flags['intento:capitan'] = true;
  yield E.franjas(true);
  yield E.camara({ x: 26 * TILE, y: piso - 20 }, 1.2);   // el puente a media pantalla: cuerpo entero y piso a la vista
  yield E.esperar(1.1);   // cae al puente
  e.dir = p.x < e.x ? -1 : 1;
  yield E.decir('capitan', ['Alto. Nadie cruza el puente.', 'Orden del señor Kuroda: nadie sube a la montaña. Ni vivo ni muerto.']);
  yield E.cartel('槍', 'El Capitán de lanceros', 'Guardián del puente');
  yield E.camara(null, .6);
  yield E.franjas(false);
  jefe.activo = true; e.st = 'grito'; e.stT = 1; e.cd = .8; e.seguidas = 0;   // arranca gritando: tiempo para ubicarse
};
