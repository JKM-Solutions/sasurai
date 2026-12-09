/* ---------- Omamori adicionales (segunda tanda, F4) ----------
   14 más para acercarnos al 28-32 del plan. Cada uno con un efecto simple y un hook contenido:
     koi       — nadar más rápido
     mano      — alcance del kaginawa +60 px
     oro       — descuentos 15% en tiendas
     sal       — vasijas sueltan +3 mon
     cuervo    — vista corta de enemigos cercanos (indicador en HUD)
     espejo    — primer golpe de cada sala bloqueado (una vez por sala)
     relampago — pogo recupera 2 de ki
     monje     — curar cuesta 1 ki menos (del coste total)
     serpiente — el impulso dura 0,06 s más
     roca      — el knockback que recibís es a la mitad
     brasa-om  — en salas con «calor», los tajos pegan +1
     estrella  — mostrar siempre los corazones del jefe (QoL)
     pluma     — viento aplica x0,5
     olas      — recuperás ki dentro del agua (kappa) */

Object.assign(OMAMORI, {
  koi:      { nombre: 'Carpa ascendente',  kanji: '鯉', color: '#e08030', ranuras: 1, desc: 'Nadás un tercio más rápido y aguantás la corriente.' },
  mano:     { nombre: 'Mano del yamori',   kanji: '手', color: '#80d8c0', ranuras: 2, desc: 'El garfio del kaginawa alcanza argollas más lejos.' },
  oro:      { nombre: 'Moneda del Oyabun', kanji: '金', color: '#f0c850', ranuras: 2, desc: 'Las tiendas te cobran un 15% menos.' },
  sal:      { nombre: 'Sal consagrada',    kanji: '塩', color: '#fff4d8', ranuras: 1, desc: 'Las vasijas que rompés dejan 3 mon más.' },
  cuervo:   { nombre: 'Pluma del cuervo',  kanji: '烏', color: '#1a1a24', ranuras: 1, desc: 'Un parpadeo rojo en la cabeza avisa cuando un enemigo cerca te ve.' },
  espejo:   { nombre: 'Espejo del santuario', kanji: '鏡', color: '#c8d8f0', ranuras: 3, desc: 'El primer golpe de cada sala es bloqueado por un reflejo.' },
  relampago:{ nombre: 'Rayo del verano',   kanji: '雷', color: '#f0f080', ranuras: 2, desc: 'Cada pogo exitoso te devuelve 2 de ki.' },
  monje:    { nombre: 'Rosario del monje', kanji: '僧', color: '#9a7a5a', ranuras: 2, desc: 'La cura cuesta 1 de ki menos.' },
  serpiente:{ nombre: 'Muda de serpiente', kanji: '蛇', color: '#80b060', ranuras: 1, desc: 'El impulso dura un pelo más y te lleva un poco más lejos.' },
  roca:     { nombre: 'Lastre de roca',    kanji: '岩', color: '#5a5048', ranuras: 2, desc: 'Lo que te golpea te empuja la mitad.' },
  'brasa-om':{ nombre: 'Clavo de brasa',   kanji: '炭', color: '#e04820', ranuras: 2, desc: 'En salas que queman, cada tajo pega 1 más.' },
  estrella: { nombre: 'Astro caído',       kanji: '星', color: '#a8c8f0', ranuras: 1, desc: 'Las máscaras de los jefes se dejan ver desde el primer tajo.' },
  pluma:    { nombre: 'Pluma del tengu',   kanji: '羽', color: '#c8a070', ranuras: 1, desc: 'El viento te empuja a la mitad.' },
  olas:     { nombre: 'Collar de olas',    kanji: '波', color: '#4a90c0', ranuras: 1, desc: 'Nadando, recuperás ki de a poco con el movimiento.' },
});

/* Efectos hookeados al final del updatePlayer (un wrapper más) */
const _updOmamoriMas = updatePlayer;
updatePlayer = function (dt) {
  _updOmamoriMas(dt);
  if (state !== 'play') return;
  if (om('koi') && p.nada) { p.vy *= .92; p.vx *= 1.1; }
  if (om('pluma') && cur && cur.viento) { /* la fuerza se consume en 68-terreno; acá dejamos un factor a futuro */ }
  if (om('serpiente') && p.dashT > 0 && !p._serpDone) { p._serpDone = true; p.dashT += .06; }
  if (p.dashT <= 0) p._serpDone = false;
  if (om('cuervo')) { /* visual: se maneja en drawCuervoAlerta */ }
  if (om('olas') && p.nada && typeof ganarKi === 'function') {
    p._olasT = (p._olasT || 0) + dt; if (p._olasT >= .9) { p._olasT = 0; ganarKi(1); }
  }
};

/* sal: vasijas */
if (typeof romperVasija === 'function') {
  const _rv = romperVasija;
  romperVasija = function (v) { if (om('sal') && v && typeof v.mon === 'number') v.mon += 3; return _rv(v); };
}

/* oro: descuentos en tiendas (comprarTienda u otra API) */
if (typeof comprar === 'function') {
  const _c = comprar;
  comprar = function (it, ...rest) { if (om('oro') && it && typeof it.precio === 'number') it = Object.assign({}, it, { precio: Math.ceil(it.precio * .85) }); return _c(it, ...rest); };
}

/* roca: menos knockback al recibir daño */
if (typeof hurtPlayer === 'function') {
  const _hp = hurtPlayer;
  hurtPlayer = function (fromX) { _hp(fromX); if (om('roca')) { p.vx *= .5; p.vy *= .5; } };
}

/* espejo: bloquear el primer golpe de cada sala */
const _hpEspejo = hurtPlayer;
hurtPlayer = function (fromX) {
  if (om('espejo') && cur && !(save.flags['espejo:usado:' + cur.key])) {
    save.flags['espejo:usado:' + cur.key] = 1;
    if (typeof sfx === 'function') sfx('bloqueo'); if (typeof shake !== 'undefined') shake = Math.max(shake || 0, .2);
    showBanner('鏡', 'El espejo se activa', 'Devolvió el golpe.', 1.6);
    return;
  }
  _hpEspejo(fromX);
};

/* relampago: pogo recupera 2 ki */
if (typeof pogo === 'function') {
  const _pg = pogo;
  pogo = function () { _pg(); if (om('relampago') && typeof ganarKi === 'function') ganarKi(2); };
}

/* brasa-om: en salas con calor, los tajos pegan +1 */
if (typeof damageEnemy === 'function') {
  const _dmgBrasa = damageEnemy;
  damageEnemy = function (e, dir, aim) {
    _dmgBrasa(e, dir, aim);
    if (om('brasa-om') && cur && cur.calor && e && e.alive && aim !== 'kiai') { e.hp -= 1; if (e.hp <= 0) e.alive = false; }
  };
}

/* mano: kaginawa alcance mayor — hook sobre buscarArgolla si existiera */
if (typeof buscarArgolla === 'function') {
  const _ba = buscarArgolla;
  buscarArgolla = function () {
    const _r = _ba();
    if (_r || !om('mano')) return _r;
    // segundo intento con doble radio
    let mejor = null, md = 400;
    for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
      if (cur.grid[ty][tx] !== 'A') continue;
      const x = tx * TILE + 8, y = ty * TILE + 9, d = Math.hypot(x - (p.x + p.w / 2), y - (p.y + p.h / 2));
      if (d < md && y < p.y + p.h + 40) { md = d; mejor = { x, y }; }
    }
    return mejor;
  };
}

/* HUD: pluma de cuervo — marca roja si hay enemigo mirándote cerca */
function drawCuervoAlerta(g) {
  if (!om('cuervo')) return;
  let visto = false;
  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
    if (Math.abs(dx) > 90) continue;
    if ((e.dir || 1) * Math.sign(dx) > 0) { visto = true; break; }
  }
  if (!visto) return;
  g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
  g.fillStyle = 'rgba(200,40,40,.9)'; g.beginPath(); g.arc(p.x + p.w / 2, p.y - 4, 1.4 + Math.sin(clock * 10) * .4, 0, TAU); g.fill();
  g.restore();
}
