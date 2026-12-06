/* ---------- Ki (気): el «alma» de Sasurai, como en Hollow Knight ----------
   Cada tajo que conecta llena el ki (el emblema 浪 del HUD se llena de tinta blanca).
     · mantener el botón de ki (en el piso): el ronin se concentra, quieto; al terminar gasta KI_COSTO y recupera
       una máscara. Si te pegan mientras te concentrás, se corta y el ki se pierde.
     · tocar el botón de ki: kiai, una onda de tinta que avanza, atraviesa enemigos y pega KIAI_DANO.
   Se llama desde step() (10-loop.js): pasoKi antes de updatePlayer, actualizarKiai después de los enemigos. */
const KIAI_POSE_T = .42;   // cuánto dura la pose del grito (23-entities-art.js)
const KI_MAX = 99, KI_GOLPE = 11, KI_COSTO = 33, CURA_T = .9, KIAI_DANO = 3, TOQUE_T = .22;
let kiais = [];   // ondas de kiai en vuelo
function ganarKi(n) { p.ki = Math.min(KI_MAX, (p.ki || 0) + n); p.kiBrillo = .25; }
function perderKi() { p.ki = 0; }

function pasoKi(dt) {
  p.ki = p.ki || 0; p.kiBrillo = Math.max(0, (p.kiBrillo || 0) - dt); p.kiaiT = Math.max(0, (p.kiaiT || 0) - dt);
  if (respawnT > 0 || escena) { p.cura = 0; p.kiT = 0; return null; }
  // cuánto hace que está apretado: corto = kiai al soltar; largo = concentrarse
  if (keys.ki) p.kiT = (p.kiT || 0) + dt;
  else {
    if ((p.kiT > 0 || pressed.ki) && p.kiT < TOQUE_T && !p.cura) lanzarKiai();   // toque (aunque haya durado menos de un cuadro)
    p.kiT = 0;
    if (p.cura) cortarCura(false);
  }
  if (!p.cura && keys.ki && p.kiT >= TOQUE_T && p.onGround && p.ki >= KI_COSTO && p.hp < p.maxHp && p.atkT <= 0 && p.dashT <= 0) {
    p.cura = .001; p.curaHp = p.hp; sfx('concentra');
  }
  if (p.cura) {
    if (p.hp < p.curaHp || !p.onGround) { cortarCura(true); return null; }   // te pegaron: se corta
    p.cura += dt;
    if (Math.random() < .6) {   // la tinta vuelve al cuerpo
      const a = Math.random() * TAU, r = 18 + Math.random() * 8;
      particles.push({ x: p.x + p.w / 2 + Math.cos(a) * r, y: p.y + p.h / 2 + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2, life: .45, max: .45, c: Math.random() < .3 ? C.shu : C.washi, s: .9, g: 0, a: 1 });
    }
    if (p.cura >= CURA_T) {
      p.ki -= KI_COSTO; p.hp = Math.min(p.maxHp, p.hp + 1); p.curaHp = p.hp; sfx('cura');
      burst(p.x + p.w / 2, p.y + p.h / 2, 16, [C.washi, C.kin], 110, -30);
      p.cura = (keys.ki && p.ki >= KI_COSTO && p.hp < p.maxHp) ? .001 : 0;   // manteniendo, encadena otra
    }
    // quieto mientras se concentra: la dirección y el salto no cuentan
    const real = { left: keys.left, right: keys.right, jump: keys.jump };
    keys.left = keys.right = keys.jump = false; pressed.jump = pressed.attack = pressed.dash = false;
    p.vx = approach(p.vx, 0, 900 * dt);
    return real;
  }
  return null;
}
function cortarCura(golpe) {
  if (golpe && p.cura > .15) { p.ki = Math.max(0, p.ki - KI_COSTO); for (let i = 0; i < 8; i++) particles.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, vx: (Math.random() - .5) * 120, vy: -Math.random() * 90, life: .5, max: .5, c: C.washi, s: .8, g: 120, a: 1 }); }
  p.cura = 0;
  if (golpe) p.kiT = -99;   // hay que soltar y volver a apretar
}
function lanzarKiai() {
  if (p.ki < KI_COSTO || p.dashT > 0) { if (p.ki < KI_COSTO) sfx('nop'); return; }
  p.ki -= KI_COSTO; sfx('kiai'); shake = Math.max(shake, .12); p.kiaiT = KIAI_POSE_T;
  const dir = p.face || 1;
  kiais.push({ x: p.x + p.w / 2 + dir * 8, y: p.y + p.h / 2 - 2, vx: dir * 290, dir, vida: .9, golpeados: new Set(), t: 0 });
  p.vx = -dir * 70; p.recoilT = .12;   // el grito empuja un poco hacia atrás
}
function actualizarKiai(dt) {
  for (const k of kiais) {
    k.t += dt; k.vida -= dt; k.x += k.vx * dt;
    // la onda sigue el piso: sube o baja escalones de 1 tile
    const fx = Math.floor((k.x + k.dir * 8) / TILE), ty = Math.floor(k.y / TILE), cx = Math.floor(k.x / TILE);
    if (isSolid(fx, ty) && !isSolid(fx, ty - 1) && !isSolid(cx, ty - 1)) k.y -= TILE;
    else if (!isSolid(cx, Math.floor((k.y + 12) / TILE)) && isSolid(cx, Math.floor((k.y + 12) / TILE) + 1)) k.y += TILE;
    const caja = { x: k.x - 9, y: k.y - 14, w: 18, h: 28 };
    if (isSolid(Math.floor((k.x + k.dir * 8) / TILE), Math.floor(k.y / TILE))) { k.vida = 0; burst(k.x, k.y, 10, [C.washi, C.shu], 120); }
    for (const e of enemies) {
      if (!e.alive || k.golpeados.has(e) || !overlap(caja, e)) continue;
      k.golpeados.add(e);
      for (let n = 0; n < KIAI_DANO && e.alive; n++) { const hp = e.hp; damageEnemy(e, k.dir, 'kiai'); if (e.hp === hp) break; }   // la guardia de las bestias lo frena como a un tajo; al ashigaru se la rompe
    }
    if (Math.random() < .8) particles.push({ x: k.x - k.dir * 6, y: k.y + (Math.random() - .5) * 16, vx: -k.dir * 30, vy: (Math.random() - .5) * 20, life: .35, max: .35, c: Math.random() < .25 ? C.shu : '#1a1420', s: 1.1, g: 0, a: 1 });
  }
  kiais = kiais.filter(k => k.vida > 0);
}
function drawKiai(g) {
  for (const k of kiais) {
    const a = Math.min(1, k.vida * 3);
    g.save(); g.translate(k.x, k.y); g.scale(k.dir, 1);
    g.globalCompositeOperation = 'lighter'; softGlow(g, 0, 0, 20, '239,230,210', .25 * a); g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(20,14,24,${.85 * a})`;   // media luna de tinta
    g.beginPath(); g.arc(-6, 0, 12, -1.2, 1.2); g.arc(-9, 0, 9, 1.1, -1.1, true); g.closePath(); g.fill();
    g.strokeStyle = `rgba(250,246,232,${.9 * a})`; g.lineWidth = .8; g.beginPath(); g.arc(-6, 0, 12.4, -1.1, 1.1); g.stroke();
    g.strokeStyle = `rgba(200,56,42,${.7 * a})`; g.lineWidth = .6; g.beginPath(); g.arc(-7, 0, 10.5, -.9, .9); g.stroke();
    g.restore();
  }
}
// el aura mientras se concentra
function drawCura(g, t) {
  if (!p.cura) return;
  const k = Math.min(1, p.cura / CURA_T), cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  g.save(); g.globalCompositeOperation = 'lighter'; softGlow(g, cx, cy, 14 + k * 10, '239,230,210', .25 + k * .35); g.restore();
  g.strokeStyle = `rgba(239,230,210,${.3 + .5 * k})`; g.lineWidth = .6; g.beginPath(); g.arc(cx, cy, 16 - k * 6, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke();
}
