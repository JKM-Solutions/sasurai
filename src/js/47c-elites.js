/* ---------- Élites y bestias de acecho (agente variedad, 2026-12-13): Arrozales y Bosque ----------
   Objetivo: cortar el monotipo por zona. Cada zona suma
     · un ÉLITE  (poca vida, golpe grande y rápido, aparece raro: 1 por sala como mucho), y
     · un bicho de ACECHO (disfrazado de paisaje: se lo lee en el entorno antes de pisarlo).
   Motores nuevos acá (MOVS.acecho, colgante, garzacuervo, jabali); el resto de la zona es 48c-elites.js.
   Convenciones del motor que se respetan: 'recover' / 'aturdido' / 'clavado' / 'retrae' son las ventanas de castigo
   (CASTIGO en 09-enemies.js: el cuerpo no lastima y el primer tajo es remate). Dibujo por código (origen en los pies,
   mirando a la derecha), como el resto del bestiario. */

// ---------------- gancho de plantado: las que cuelgan del techo (hiedra, sombra-shide) ----------------
// crearBestia sólo sabe subir al techo a las de tipo 'techo'; las nuestras llevan `cuelga: true` en la ficha.
const _crearBestiaBase = crearBestia;
crearBestia = function (id, fx, fy, invocado) {
  const e = _crearBestiaBase(id, fx, fy, invocado), d = BESTIAS[id];
  if (d && d.cuelga && !invocado) {   // `cuelga` = cuántos px sube como máximo desde el piso (si el techo está más alto, la cuerda llega hasta él)
    const cx = Math.floor((e.x + e.w / 2) / TILE), tope = d.cuelga === true ? 9999 : d.cuelga; let sube = 0;
    while (e.y > 2 && sube < tope && !isSolid(cx, Math.floor((e.y - 1) / TILE))) { e.y -= 1; sube++; }
    let ty = Math.floor((e.y - 1) / TILE); while (ty >= 0 && !isSolid(cx, ty)) ty--;
    e.techoY = (ty + 1) * TILE;   // la cara de abajo del techo: de ahí cuelga la cuerda
    e.y0 = e.y; e.st = 'cuelga'; e.oculto = true; e.ext = 0;
  }
  return e;
};
// el piso bajo (x, y) en px del mundo de la sala: para dibujar el aviso en el suelo
function pisoBajo(x, y, max = 12) {
  let ty = Math.floor(y / TILE);
  for (let k = 0; k < max && !isSolid(Math.floor(x / TILE), ty); k++) ty++;
  return ty * TILE;
}
function polvoPaso(e, n = 4) { dust(e.x + e.w / 2, e.y + e.h, n); }

// ================= ACECHO por el suelo (oculto → surge → prepara → ataque → ventana → se hunde) =================
// La ficha lleva `acecho: { ataque: 'columna'|'salto'|'lanza', prep, atq, ventana, hunde, caja:[w,h], salto, velAtq }`
// y `oculto: true, despierta, surge` (los usa actualizarBestia para el despertar). Después del ataque queda expuesto
// ('recover') y se vuelve a disfrazar: pasar dos veces por el mismo lugar es pagar dos veces.
MOVS.acecho = function (e, d, dt, v) {
  const A = d.acecho;
  if (e.st === 'base') {   // recién surgido (o lo despertó un tajo): arma el golpe
    e.dir = Math.sign(v.dx) || e.dir; e.st = 'prepara'; e.stT = A.prep; e.vx = 0;
  } else if (e.st === 'prepara') {
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) {
      e.st = 'ataque'; e.stT = A.atq; e.dir = Math.sign(v.dx) || e.dir;
      if (A.ataque === 'salto') { e.vy = -A.salto; e.vx = e.dir * A.velAtq; e.aire0 = true; }
      sfx(A.ataque === 'lanza' ? 'slash' : 'e:embestida', (e.x - p.x) / 160);
    }
  } else if (e.st === 'ataque') {
    const cx = e.x + e.w / 2;
    if (A.ataque === 'salto') {
      andar(e, dt, undefined, false); e.golpe = { x: e.x - 1, y: e.y - 1, w: e.w + 2, h: e.h + 2 };
      e.stT -= dt;
      if (!e.onGround) e.aire0 = false;
      if (e.stT <= 0 || (e.onGround && !e.aire0 && e.stT < A.atq - .12)) { e.st = 'recover'; e.stT = A.ventana; e.vx = 0; polvoPaso(e, 6); shake = Math.max(shake, .06); }
    } else {
      andar(e, dt, 0, false);
      e.golpe = A.ataque === 'columna'
        ? { x: cx - A.caja[0] / 2, y: e.y + e.h - A.caja[1], w: A.caja[0], h: A.caja[1] }
        : { x: e.dir > 0 ? e.x + e.w - 2 : e.x - A.caja[0] + 2, y: e.y + e.h - 11, w: A.caja[0], h: A.caja[1] };
      e.stT -= dt;
      if (e.stT <= 0) { e.st = 'recover'; e.stT = A.ventana; }
    }
  } else if (e.st === 'recover') {   // expuesto: la ventana
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'hundido'; e.stT = A.hunde || .5; e.oculto = true; }
  } else if (e.st === 'hundido') {   // se vuelve a disfrazar
    andar(e, dt, 0, false); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'oculto'; e.oculto = true; e.vx = 0; }
  }
};

// ================= ACECHO colgado: hiedra que azota y sombra que cae =================
MOVS.colgante = function (e, d, dt, v) {
  const A = d.colg, bajo = Math.abs(v.dx) < A.suelta && v.dy > 0 && v.dy < A.alcance && respawnT <= 0;
  e.vx = 0;
  if (e.st === 'base') { e.st = 'prepara'; e.stT = A.prep; e.oculto = false; }   // lo despertó un tajo estando colgado
  if (e.st === 'cuelga') {
    e.oculto = true; e.ext = 0; e.y = e.y0 + Math.sin(e.anim * 1.3) * .5; e.vy = 0;
    if (bajo) { e.st = 'prepara'; e.stT = A.prep; e.oculto = false; e.dir = Math.sign(v.dx) || e.dir; sfx('surge', v.dx / -160); }
    return;
  }
  if (A.modo === 'latigo') {   // la vaina se estira hacia abajo: la columna entera lastima; después queda colgando (ventana) y sube
    if (e.st === 'prepara') { e.stT -= dt; e.y = e.y0; if (e.stT <= 0) { e.st = 'ataque'; e.stT = A.atq; sfx('slash', (e.x - p.x) / 160); } }
    else if (e.st === 'ataque') {
      e.ext = Math.min(A.largo, e.ext + 460 * dt); e.y = e.y0 + e.ext;
      e.golpe = { x: e.x + e.w / 2 - 4, y: e.y0, w: 8, h: e.ext + e.h * .8 };
      e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = A.ventana; }
    } else if (e.st === 'recover') { e.stT -= dt; e.y = e.y0 + e.ext + Math.sin(e.anim * 4) * .8; if (e.stT <= 0) e.st = 'retrae'; }
    else if (e.st === 'retrae') { e.ext = Math.max(0, e.ext - 95 * dt); e.y = e.y0 + e.ext; if (e.ext <= 0) { e.st = 'cuelga'; e.oculto = true; } }
  } else {   // 'cae': baja de golpe, tajea al caer y al pisar; recupera subiendo por su cuerda
    if (e.st === 'prepara') { e.stT -= dt; e.y = e.y0 + Math.sin(t6(e)) * .6; if (e.stT <= 0) { e.st = 'ataque'; e.vy = 250; e.stT = 1.2; sfx('e:salto', (e.x - p.x) / 160); } }
    else if (e.st === 'ataque') {
      andar(e, dt, 0, false); e.golpe = { x: e.x - 3, y: e.y, w: e.w + 6, h: e.h + 3 };
      e.stT -= dt;
      if (e.onGround) { e.st = 'tajo'; e.stT = .24; e.dir = Math.sign(v.dx) || e.dir; shake = Math.max(shake, .08); polvoPaso(e, 4); sfx('slash', (e.x - p.x) / 160); }
    } else if (e.st === 'tajo') {
      andar(e, dt, 0, false); e.golpe = golpeDe(e, { golpe: [26, 14], golpeY: 0 });
      e.stT -= dt; if (e.stT <= 0) { e.st = 'recover'; e.stT = A.ventana; }
    } else if (e.st === 'recover') { andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) e.st = 'retrae'; }
    else if (e.st === 'retrae') {
      e.vy = 0; e.y -= 90 * dt; e.cuerda = true;
      if (e.y <= e.y0) { e.y = e.y0; e.st = 'cuelga'; e.oculto = true; e.cuerda = false; }
    }
  }
};
const t6 = e => e.anim * 40;

// ================= ÉLITE jabalí: carga hasta la pared =================
MOVS.jabali = function (e, d, dt, v) {
  if (e.st === 'base') {
    if (v.d < d.vista) e.dir = Math.sign(v.dx) || e.dir;
    andar(e, dt, e.dir * d.vel * (v.d < d.vista ? 1.4 : 1));
    if (e.cd <= 0 && v.d < d.vista && Math.abs(v.dy) < 26 && Math.sign(v.dx) === e.dir && Math.abs(v.dx) > 28 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; e.recorrido = 0; }
  } else if (e.st === 'prepara') {   // escarba el suelo: el aviso largo
    andar(e, dt, 0, false); e.stT -= dt;
    if (Math.random() < dt * 20) particles.push({ x: e.x + e.w / 2 + e.dir * 8, y: e.y + e.h - 1, vx: -e.dir * (20 + Math.random() * 40), vy: -20 - Math.random() * 30, life: .35, max: .35, c: '#8a7a5a', s: .8, g: 160, a: 1 });
    if (e.stT <= 0) { e.st = 'ataque'; e.stT = 1.6; sfx('e:embestida', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque') {
    const x0 = e.x, pared = andar(e, dt, e.dir * d.velAtq, false);
    e.recorrido += Math.abs(e.x - x0);
    e.golpe = { x: e.dir > 0 ? e.x + e.w - 4 : e.x - 6, y: e.y + 2, w: 10, h: e.h - 2 };
    e.stT -= dt;
    if (Math.random() < dt * 30) dust(e.x + e.w / 2 - e.dir * 6, e.y + e.h, 1);
    if (pared && e.onGround) { e.st = 'aturdido'; e.stT = 1.5; e.vx = 0; e.golpe = null; shake = Math.max(shake, .16); sfx('e:choque', (e.x - p.x) / 160); dust(e.x + e.w / 2, e.y + e.h, 7); }
    else if (e.stT <= 0 || e.recorrido > 260) { e.st = 'recover'; e.stT = .7; e.vx = 0; }
  } else if (e.st === 'aturdido' || e.st === 'recover') {   // clavado en la pared (o sin aire): se le pega
    andar(e, dt, 0, false); e.stT -= dt; if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  }
};

// ================= ÉLITE garza-cuervo: planea alto y pica en vertical =================
MOVS.garzacuervo = function (e, d, dt, v) {
  const choca = (x, y) => isSolid(Math.floor(x / TILE), Math.floor(y / TILE));
  if (e.st === 'base') {
    const ve = v.d < d.vista, alto = Math.max(10, ve ? p.y - 66 : e.y0 - 22);
    e.vx += ((ve && Math.abs(v.dx) > 5 ? Math.sign(v.dx) * d.vel : 0) - e.vx) * Math.min(1, dt * 2.2);
    e.vy += (Math.max(-60, Math.min(60, (alto - e.y) * 1.6)) - e.vy) * Math.min(1, dt * 3);
    if (ve) e.dir = Math.sign(v.dx) || e.dir;
    volar(e, dt);
    if (e.cd <= 0 && ve && Math.abs(v.dx) < 14 && v.dy > 28 && respawnT <= 0) { e.st = 'prepara'; e.stT = d.prep; e.vx = 0; e.vy = 0; }
  } else if (e.st === 'prepara') {   // se queda quieta con las alas abiertas y la marca en el suelo: lo que hay debajo va a recibir la picada
    e.vx = 0; e.vy = 0; e.stT -= dt; e.y -= 8 * dt;
    if (e.stT <= 0) { e.st = 'ataque'; e.vy = d.velAtq; sfx('e:picada', (e.x - p.x) / 160); }
  } else if (e.st === 'ataque') {
    e.y += e.vy * dt; e.golpe = { x: e.x + 2, y: e.y, w: e.w - 4, h: e.h + 8 };
    const pies = e.y + e.h + 7;
    if (choca(e.x + e.w / 2, pies) || pies > H) {
      e.y = Math.floor(pies / TILE) * TILE - e.h - 7 + 2; e.vy = 0; e.golpe = null; e.st = 'clavado'; e.stT = d.ventana;
      shake = Math.max(shake, .14); sfx('e:pisa', (e.x - p.x) / 160); dust(e.x + e.w / 2, e.y + e.h + 6, 7);
    }
  } else if (e.st === 'clavado') {   // el pico en el barro: la ventana
    e.stT -= dt; if (e.stT <= 0) { e.st = 'remonta'; e.stT = .8; }
  } else if (e.st === 'remonta') {
    e.vy = -110; e.vx = 0; volar(e, dt); e.stT -= dt;
    if (e.stT <= 0) { e.st = 'base'; e.cd = d.cdAtq; }
  }
};

// ---------------- arte ----------------
// brote de arroz: tres espigas con granos
function espiga(g, x, h, inc, rgb = '#d8b040') {
  g.strokeStyle = '#6a8a3a'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + inc * .4, -h * .6, x + inc, -h); g.stroke();
  g.fillStyle = rgb; for (let i = 0; i < 4; i++) { const f = .55 + i * .12; circle(g, x + inc * f + (i % 2 ? .8 : -.8), -h * f + 1, .9); }
}

// ================= ARROZALES =================
// Élite: garza-cuervo (鷺烏). Una garza negra de cuello largo que planea sobre el agua y se tira como una lanza.
B('garza-cuervo', { nombre: 'Garza-cuervo', kanji: '鷺烏', zona: 'arrozales', w: 16, h: 14, hp: 2, tipo: 'garzacuervo', vuelaDibujo: true, elite: true,
  vel: 52, vista: 210, velAtq: 330, prep: .6, ventana: 1.2, cdAtq: 2.6, mon: [10, 16],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', pica = e.st === 'ataque', clav = e.st === 'clavado';
    if (prep && !pica) {   // la marca: ahí cae
      const dist = Math.min(pisoBajo(e.x + e.w / 2, e.y + e.h, 14) - (e.y + e.h), 150), k = Math.max(0, 1 - e.stT / .6);
      g.save(); g.strokeStyle = `rgba(255,110,70,${.25 + .5 * k})`; g.lineWidth = .8; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, dist); g.stroke();
      g.setLineDash([]); g.beginPath(); g.ellipse(0, dist, 12 - 6 * k, 2.2, 0, 0, TAU); g.stroke(); g.restore();
    }
    g.translate(0, -7);
    const alas = pica ? -1.1 : prep ? .9 + Math.sin(t * 30) * .2 : Math.sin(e.anim * 8) * .8;
    const cuello = pica || clav ? 1 : 0;
    if (pica || clav) { g.rotate(Math.PI / 2); }
    g.fillStyle = '#15151c'; ellipse(g, 0, 0, 6, 2.8);                                               // cuerpo negro
    g.strokeStyle = '#15151c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(4.5, -.6); g.quadraticCurveTo(8 - cuello * 2, -5 + cuello * 3, 7 + cuello * 2, -7 + cuello * 4); g.stroke();
    g.fillStyle = '#15151c'; circle(g, 7.6 + cuello * 2, -7.4 + cuello * 4, 1.6);
    g.fillStyle = '#ece6d8'; g.beginPath(); g.moveTo(6.4 + cuello * 2, -8.6 + cuello * 4); g.lineTo(3.6, -10.5 + cuello * 4); g.lineTo(5.6 + cuello * 2, -7.4 + cuello * 4); g.fill();   // moño blanco
    g.fillStyle = '#c8a030'; g.beginPath(); g.moveTo(8.8 + cuello * 2, -8 + cuello * 4); g.lineTo(15 + cuello * 3, -6.6 + cuello * 5); g.lineTo(8.8 + cuello * 2, -6.6 + cuello * 4); g.fill();   // pico largo
    ojos(g, 8.2 + cuello * 2, -7.6 + cuello * 4, '255,90,60', .45, 0);
    g.strokeStyle = '#2a2a30'; g.lineWidth = .6; g.beginPath(); g.moveTo(-3, 1.8); g.lineTo(-9, 4.5); g.moveTo(-1.6, 2); g.lineTo(-8, 5.6); g.stroke();   // patas atrás
    for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.rotate(alas * s * .55); g.fillStyle = s > 0 ? '#2a2a34' : '#1c1c24'; g.beginPath(); g.moveTo(1.5, -.8); g.quadraticCurveTo(-1.5, -12, -11, -10); g.quadraticCurveTo(-6, -4, -4.5, 0); g.fill(); g.restore(); }
  } });

// Acecho: boca de arroz (稲口). Una boca de barro bajo la espiga; salta cuando pisás encima.
B('boca-arroz', { nombre: 'Boca de arroz', kanji: '稲口', zona: 'arrozales', w: 12, h: 10, hp: 2, tipo: 'acecho', oculto: true, despierta: 17, surge: .34, vel: 0, vista: 90,
  acecho: { ataque: 'salto', prep: .2, atq: .9, ventana: 1.1, hunde: .6, salto: 300, velAtq: 70 }, mon: [5, 8],
  dibujar(g, e, t) {
    if (e.st === 'oculto' || e.st === 'hundido') {   // unas espigas quietas en un charquito (no se mecen: ése es el aviso)
      const k = e.st === 'hundido' ? Math.max(0, e.stT / .6) : 1;
      g.fillStyle = 'rgba(40,30,18,.55)'; ellipse(g, 0, -.4, 6.4, 1.2);
      espiga(g, -3, 8 * k + 1, -.5); espiga(g, 0, 10 * k + 1, .2); espiga(g, 3, 8 * k + 1, .6);
      if (Math.sin(t * 1.7 + e.anim) > .93) { g.fillStyle = 'rgba(255,230,120,.9)'; g.fillRect(-1.6, -2.4, .8, .8); g.fillRect(.8, -2.4, .8, .8); }   // un destello de dos ojitos
      return;
    }
    const surge = e.st === 'surge', k = surge ? 1 - e.stT / .34 : 1, abre = e.st === 'prepara' || e.st === 'ataque' || e.st === 'recover' ? 1 : 0, aire = e.st === 'ataque';
    g.fillStyle = 'rgba(40,30,18,.6)'; ellipse(g, 0, -.3, 6.6 * k, 1.3);
    g.fillStyle = '#6a4a2a'; ellipse(g, 0, -4.2 * k, 5.4, 4.2 * k);                          // cuerpo de barro
    g.fillStyle = '#8a6a3a'; ellipse(g, -1, -5.4 * k, 3.2, 2 * k);
    const bo = abre * (aire ? 3.2 : 2.4);                                                    // mandíbula
    g.fillStyle = '#2a1410'; ellipse(g, 2, -3.6 * k, 3.4, 1.2 + bo * .8 * k);
    g.fillStyle = '#f0e4c0'; for (let i = 0; i < 4; i++) { const x = -.6 + i * 1.6; g.beginPath(); g.moveTo(x, -4.8 - bo * .6); g.lineTo(x + .6, -3.4); g.lineTo(x - .6, -3.4); g.fill(); g.beginPath(); g.moveTo(x, -2.4 + bo * .6); g.lineTo(x + .6, -3.8); g.lineTo(x - .6, -3.8); g.fill(); }   // dientes de grano
    espiga(g, -4, 7 * k, -1); espiga(g, -2.4, 8 * k, .4);                                    // las espigas se le quedaron pegadas en el lomo
    ojos(g, -.4, -7 * k, '255,230,110', .55, 2);
    if (e.st === 'recover') { g.fillStyle = 'rgba(120,90,50,.8)'; for (let i = 0; i < 3; i++) circle(g, 5 + Math.sin(t * 5 + i) * 1.4, -1.2 + i * 1.4, .7); }   // escupe barro
  } });

// ================= BOSQUE =================
// Élite: jabalí cerril (猪). Escarba, carga hasta la pared y queda con la cabeza clavada.
B('jabali', { nombre: 'Jabalí cerril', kanji: '猪', zona: 'bosque', w: 18, h: 12, hp: 3, tipo: 'jabali', firme: true, elite: true,
  vel: 18, vista: 170, prep: .7, velAtq: 250, cdAtq: 1.8, mon: [9, 14],
  dibujar(g, e, t) {
    const prep = e.st === 'prepara', carga = e.st === 'ataque', mareado = e.st === 'aturdido', ph = e.anim * (carga ? 22 : 8);
    const baja = prep ? 1.6 : mareado ? 2 : 0, pata = (x, f) => { g.strokeStyle = '#2a1c14'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + Math.sin(ph + f) * (carga ? 3 : 1.4), -0.6 - Math.max(0, Math.cos(ph + f)) * (carga ? 1.6 : .8)); g.stroke(); };
    pata(-5.5, 0); pata(-3.5, 2.4); pata(4, 3.4); pata(6, .8);
    g.fillStyle = '#4a382a'; ellipse(g, 0, -6.4, 8.4, 4.8);                                   // lomo
    g.fillStyle = '#2e2018'; g.beginPath(); for (let i = 0; i < 7; i++) { const x = -7 + i * 2.1; g.moveTo(x, -10.6 + Math.abs(i - 3) * .5); g.lineTo(x + 1.1, -13.4 + Math.abs(i - 3) * .5 + (prep ? Math.sin(t * 40) * .4 : 0)); g.lineTo(x + 2.1, -10.4 + Math.abs(i - 3) * .5); } g.fill();   // cerda erizada
    g.fillStyle = '#5a4634'; ellipse(g, 7.4, -5.2 + baja, 4.4, 3.6);                           // cabeza
    g.fillStyle = '#3a2a20'; ellipse(g, 11.2, -4.4 + baja, 2.2, 1.8);                          // hocico
    g.fillStyle = '#efe6cc'; g.beginPath(); g.moveTo(9.4, -3.4 + baja); g.quadraticCurveTo(12.4, -2.6 + baja, 12.8, -6.6 + baja); g.lineTo(11.6, -3.2 + baja); g.fill();   // colmillo
    g.fillStyle = '#2e2018'; g.beginPath(); g.moveTo(6, -8 + baja); g.lineTo(5.6, -10.6 + baja); g.lineTo(8, -8.4 + baja); g.fill();   // oreja
    ojos(g, 8.6, -6.4 + baja, prep || carga ? '255,70,40' : '255,170,70', .5, 0);
    g.strokeStyle = '#2a1c14'; g.lineWidth = .9; g.beginPath(); g.moveTo(-8, -8); g.quadraticCurveTo(-11, -9.4, -10, -6.4); g.stroke();   // cola
    if (prep) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,200,.55)'; for (let i = 0; i < 3; i++) circle(g, 12 + i * 1.6, -3.4 + baja - i * .8 + Math.sin(t * 20 + i) * .6, .9 - i * .15); g.restore(); }   // vaho del hocico
    if (mareado) { g.fillStyle = '#f0d890'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; g.fillRect(6 + Math.cos(a) * 4 - .5, -12.6 + Math.sin(a) * 1.4, 1, 1); } }
  } });

// Acecho: hiedra colgante (蔦). Una enredadera más del dosel que no se mece con el viento; azota hacia abajo.
B('hiedra', { nombre: 'Hiedra colgante', kanji: '蔦', zona: 'bosque', w: 9, h: 12, hp: 2, tipo: 'colgante', cuelga: 64, firme: true, vuelaDibujo: true,
  colg: { modo: 'latigo', suelta: 24, alcance: 120, prep: .5, atq: .3, largo: 52, ventana: 1.0 }, mon: [5, 8],
  dibujar(g, e, t) {
    const top = (e.techoY || 0) - (e.y + e.h), ocul = e.st === 'cuelga', ext = e.ext || 0, len = Math.max(8, -e.h - top);
    // la enredadera, del techo al cuerpo
    const hoja = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .5, .7, 0, TAU); g.fill(); };
    const sw = ocul ? 0 : Math.sin(t * 9) * .8;
    g.strokeStyle = '#3a5a26'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, top); g.bezierCurveTo(-2, top + len * .35, 2 + sw, top + len * .7, 0, -e.h + 2); g.stroke();
    g.strokeStyle = '#5a8a3a'; g.lineWidth = .5; g.beginPath(); g.moveTo(.8, top); g.bezierCurveTo(-1, top + len * .4, 3 + sw, top + len * .75, .8, -e.h + 2); g.stroke();
    const nh = Math.min(14, 3 + Math.floor(len / 9));
    for (let i = 0; i < nh; i++) { const f = (i + .5) / nh; hoja(-1.8 + (i % 2) * 3.6, top + len * f, 2.4, i % 2 ? '#4a7a30' : '#3a6a28'); }
    if (ocul) { g.fillStyle = '#3a6a28'; hoja(-2.4, -e.h + 3, 2.6, '#3a6a28'); hoja(2.4, -e.h + 4, 2.6, '#4a7a30'); hoja(0, -e.h + 6.5, 2.6, '#3a6a28'); if (Math.sin(t * 1.9 + e.anim) > .95) { g.fillStyle = 'rgba(255,220,100,.9)'; g.fillRect(-1.6, -e.h + 5, .8, .8); g.fillRect(.8, -e.h + 5, .8, .8); } return; }
    // la vaina: un bulbo con dos ojos y espinas
    const abre = e.st === 'ataque' ? 1 : e.st === 'prepara' ? .5 : 0;
    g.fillStyle = '#4a5a2a'; ellipse(g, 0, -e.h / 2 - .5, 4.4, 6);
    g.fillStyle = '#6a7a3a'; ellipse(g, -.8, -e.h / 2 - 2, 2.4, 3.4);
    g.fillStyle = '#c8d070'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, -e.h / 2); g.lineTo(s * (6.4 + abre * 2), -e.h / 2 - 1.6); g.lineTo(s * 4, -e.h / 2 - 2.6); g.fill(); }
    g.fillStyle = '#1a2410'; ellipse(g, 0, -e.h / 2 + 1.5, 2.2, .8 + abre * 1.6);
    ojos(g, 0, -e.h / 2 - 2.4, '255,200,70', .6, 2.4);
    if (e.st === 'recover') { g.fillStyle = '#f0d890'; for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; g.fillRect(Math.cos(a) * 5 - .5, -e.h - 1 + Math.sin(a) * 1.2, 1, 1); } }
  } });
