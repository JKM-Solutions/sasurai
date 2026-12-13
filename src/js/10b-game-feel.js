/* ---------- Tajo con peso: hit-stop, kick, flash y chispas propias (game feel) ----------
   Envuelve damageEnemy sin tocar 10-loop.js ni 09-enemies.js. Se instala al terminar de cargar (setTimeout 0)
   para quedar como la envoltura MÁS EXTERNA, por encima de 23e-hitfeel.js, y así dejar los números calibrados:
     hit-stop  60-120 ms (4-7 cuadros): tajo común 70 ms · jefe 95 ms · remate 110 ms · mata 120 ms
     kick      2-4 px en la dirección del golpe, decae en 100 ms (20b-camera-feel.js)
     flash     primer cuadro blanco puro (e.hurt arranca en 0.2 → HURT_FLASH) + destello aditivo en el punto de contacto
     chispas   3-5 por golpe, de color propio: hueso = blancas · ninja/sombra = rojas · aldeano/soldado = ceniza · onibi = ámbar · resto = tinta
   El hit-stop usa la variable hitstop del bucle (step() ya la respeta) y respeta window.__congelado (no se suma). */
window.__feel = window.__feel || {};
window.__feel.hit = { n: 0, ultimo: null, flashes: [] };
const FEEL_HS = { comun: .07, jefe: .095, remate: .11, mata: .12 };
function feelClase(e) {
  const id = String((e.def && (e.def.id || e.def.tipo)) || e.id || e.kind || '');
  if (/hueso|esquel|calav|gashadok|yurei|fantasm|osamu|bone/i.test(id)) return 'hueso';
  if (/ninja|shinobi|kunoichi|asesin|sombra|kage|cazador/i.test(id)) return 'ninja';
  if (e.kind === 'ashi' || /ashi|aldean|campesin|soldado|samur|bandid|ronin/i.test(id)) return 'aldeano';
  if (e.kind === 'onibi' || /onibi|fuego|oni|brasa|lampara/i.test(id)) return 'onibi';
  return 'tinta';
}
const FEEL_CHISPA = {
  hueso: ['#ffffff', '#efe6d2', '#d8d2c4'], ninja: ['#e0382a', '#ff6a50', '#a8221a'],
  aldeano: ['#8a8278', '#b4aca0', '#5e574e'], onibi: ['#ffb060', '#ff7a3c', '#ffd890'], tinta: ['#2a2638', '#efe6d2', '#07060c'] };
function feelChispas(e, dir, mortal) {
  const col = FEEL_CHISPA[feelClase(e)], n = 3 + (Math.random() < .5 ? 1 : 0) + (mortal ? 1 : 0);   // 3-5
  const hx = e.x + e.w / 2 - (dir || p.face) * e.w * .25, hy = e.y + e.h * .45;
  for (let k = 0; k < n; k++) {
    const a = (dir || p.face) > 0 ? -.8 + Math.random() * 1.6 : Math.PI - .8 + Math.random() * 1.6;
    const v = 70 + Math.random() * 110;
    particles.push({ x: hx, y: hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, life: .22 + Math.random() * .1, max: .3, c: col[k % col.length], s: .75 + Math.random() * .5, g: 260, a: 1, chispa: 1 });
  }
  return [hx, hy];
}
const feelFlashes = [];   // destellos de contacto: {x,y,t}
function feelInstalar() {
  const _dmg = damageEnemy;
  damageEnemy = function (e, dir, aim) {
    const hpAntes = e ? e.hp : 0, aliveAntes = e ? e.alive : false, hs0 = hitstop;
    const r = _dmg.apply(this, arguments);
    if (!e || e.hp >= hpAntes || e.bloqueo) return r;
    const mortal = aliveAntes && e.hp <= 0, jefe = e.kind === 'jefe', remate = !!e.remateHecho;
    // 1) hit-stop calibrado (pisa lo que dejaron los envoltorios de abajo, que pasaban de 120 ms)
    const hs = mortal ? FEEL_HS.mata : remate ? FEEL_HS.remate : jefe ? FEEL_HS.jefe : FEEL_HS.comun;
    hitstop = Math.max(hs0, hs); if (hitstop > .12) hitstop = hs;
    // 2) kick 2-4 px en la dirección del golpe
    const d = dir || p.face, mag = mortal ? 4 : jefe || remate ? 3 : 2.4;
    if (aim === 'up') camKick(0, -mag, .1); else if (aim === 'down') camKick(0, mag, .1); else camKick(d * mag, 0, .1);
    // 3) temblor calibrado
    shake = Math.min(shake, mortal ? (jefe ? FEEL_SHAKE.jefeMuerte : FEEL_SHAKE.remate) : FEEL_SHAKE.golpe + (jefe || remate ? .07 : 0));
    // 4) flash: el primer cuadro de blanco puro (23-entities-art pinta blanco mientras e.hurt > HURT_FLASH) + destello aditivo
    e.hurt = Math.max(e.hurt || 0, .2);
    const [hx, hy] = feelChispas(e, d, mortal);
    feelFlashes.push({ x: hx, y: hy, t: .09, max: .09, r: mortal ? 15 : 10 });
    window.__feel.hit.n++; window.__feel.hit.ultimo = { hs: hitstop, kick: mag, mortal, jefe, clase: feelClase(e), en: clock };
    return r;
  };
  // destello aditivo de contacto: se dibuja con el resto de los efectos (por encima del mundo)
  const _ov = typeof drawHitfeelOverlay === 'function' ? drawHitfeelOverlay : null;
  drawHitfeelOverlay = function (g) {
    if (_ov) _ov(g);
    if (!feelFlashes.length) return;
    for (let i = feelFlashes.length - 1; i >= 0; i--) { feelFlashes[i].t -= 1 / 60; if (feelFlashes[i].t <= 0) feelFlashes.splice(i, 1); }
    g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S); g.globalCompositeOperation = 'lighter';
    for (const f of feelFlashes) { const k = f.t / f.max; softGlow(g, f.x, f.y, f.r * (1.4 - k * .4), '255,250,235', .9 * k); }
    g.restore();
  };
}
setTimeout(feelInstalar, 0);   // al terminar de cargar todos los módulos: la envoltura más externa
