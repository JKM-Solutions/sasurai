/* ---------- Herramientas (F4) ----------
   MVP: una herramienta (kunai) y un recurso nuevo (hilo). El hilo se recarga al pegarle a un
   enemigo (+1 por golpe, tope save.maxHilo). Tecla «herramienta» (T por defecto) lanza la
   seleccionada hacia donde mira el ronin. 1 kunai = 1 hilo.
   Si funciona, se expande a shuriken, bomba de humo, ofuda de luz, trampa, cuerda, tintero, abanico. */

if (typeof save !== 'undefined') {
  save.hilo = save.hilo || 0;
  save.maxHilo = save.maxHilo || 3;
  save.herramientaSel = save.herramientaSel || 'kunai';
}
const _kunaiList = window._kunaiList = [];
const HERRAMIENTAS = {
  kunai:    { kanji: '刃', nombre: 'Kunai', hilo: 1 },
  humo:     { kanji: '煙', nombre: 'Bomba de humo', hilo: 2 },
  shuriken: { kanji: '手', nombre: 'Shuriken (rebota)', hilo: 1 },
  abanico:  { kanji: '扇', nombre: 'Abanico de viento', hilo: 1 },
  'ofuda-luz': { kanji: '光', nombre: 'Ofuda de luz', hilo: 2 },
  trampa:   { kanji: '罠', nombre: 'Trampa', hilo: 2 },
  cuerda:   { kanji: '縄', nombre: 'Cuerda', hilo: 1 },
  tintero:  { kanji: '墨', nombre: 'Tintero', hilo: 2 },
};
const _herrOrden = ['kunai', 'humo', 'shuriken', 'abanico', 'ofuda-luz', 'trampa', 'cuerda', 'tintero'];
const _trampas = window._trampas = [];
function _cicloHerramienta() {
  const i = _herrOrden.indexOf(save.herramientaSel);
  save.herramientaSel = _herrOrden[(i + 1) % _herrOrden.length];
  sfx('ui');
  const h = HERRAMIENTAS[save.herramientaSel];
  showBanner(h.kanji, h.nombre, 'Seleccionada. Costo ' + h.hilo + ' hilo.', 1.8);
}
function _lanzarCuerda() {
  if ((save.hilo || 0) < 1) { sfx('nop'); return false; }
  save.hilo--; p._cuerdaT = 2.5;   // 2,5 s de caída lenta
  sfx('cuerda'); return true;
}
function _lanzarTintero() {
  if ((save.hilo || 0) < 2) { sfx('nop'); return false; }
  save.hilo -= 2;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, R = 40;
  let n = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    if (Math.hypot((e.x + e.w / 2) - cx, (e.y + e.h / 2) - cy) > R) continue;
    e._tintaT = 2; e.vx = 0; e.vy = Math.min(e.vy, 0);
    n++;
  }
  for (let k = 0; k < 24; k++) particles.push({ x: cx + (Math.random() - .5) * 60, y: cy + (Math.random() - .5) * 40, vx: (Math.random() - .5) * 60, vy: 40 + Math.random() * 60, life: 1.4, max: 1.4, c: k % 3 === 0 ? '#1a141e' : '#0a090c', s: 1.4, g: 80, a: 1 });
  sfx('tinta'); return true;
}
function _lanzarOfudaLuz() {
  if ((save.hilo || 0) < 2) { sfx('nop'); return false; }
  save.hilo -= 2; p._luzOfuda = 3;
  sfx('ofuda'); showBanner('光', 'Ofuda de luz', 'Una luz blanca te rodea tres segundos.', 1.8);
  return true;
}
function _lanzarTrampa() {
  if ((save.hilo || 0) < 2) { sfx('nop'); return false; }
  save.hilo -= 2;
  _trampas.push({ x: p.x + p.w / 2, y: p.y + p.h - 2, arma: .5, vida: 12 });
  sfx('trampa'); return true;
}
function _lanzarShuriken() {
  if ((save.hilo || 0) <= 0) { sfx('nop'); return false; }
  save.hilo--;
  _kunaiList.push({
    x: p.x + p.w / 2, y: p.y + p.h / 2,
    vx: p.face * 260, vy: 0,
    vida: 2, r: 2, dano: 1, hit: new Set(),
    rebotes: 2, tipo: 'shuriken',
  });
  sfx('kunai'); shake = Math.max(shake, .08);
  return true;
}
function _lanzarAbanico() {
  if ((save.hilo || 0) <= 0) { sfx('nop'); return false; }
  save.hilo--;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2, R = 44;
  for (const e of enemies) {
    if (!e.alive) continue;
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2, dx = ex - cx, dy = ey - cy;
    if (p.face > 0 && dx < -4) continue; if (p.face < 0 && dx > 4) continue;
    if (Math.hypot(dx, dy) > R) continue;
    e.vx = (e.vx || 0) + p.face * 240;
    e.vy = (e.vy || 0) - 60;
    e.kbT = Math.max(e.kbT || 0, .18);
  }
  for (let k = 0; k < 14; k++) {
    const d = (Math.random() - .5) * .6;
    particles.push({ x: cx, y: cy + (Math.random() - .5) * 14, vx: p.face * (120 + Math.random() * 60), vy: d * 90, life: .5, max: .5, c: 'rgba(224,232,255,.8)', s: 1.2, g: 0, a: 1 });
  }
  sfx('abanico');
  return true;
}
function _lanzarHumo() {
  if ((save.hilo || 0) < 2) { sfx('nop'); return false; }
  save.hilo -= 2;
  p.inv = Math.max(p.inv, 1.4); shake = Math.max(shake, .18);
  for (let k = 0; k < 24; k++) {
    const a = k * TAU / 24;
    particles.push({ x: p.x + p.w / 2 + Math.cos(a) * 4, y: p.y + p.h / 2 + Math.sin(a) * 4, vx: Math.cos(a) * 40 + (Math.random() - .5) * 20, vy: Math.sin(a) * 40 - 30, life: 1.1, max: 1.1, c: k % 2 ? '#3a3a3a' : '#6a6a6a', s: 2.2, g: -20, a: .85 });
  }
  sfx('humo');
  return true;
}

/* recarga del hilo al tajar */
if (typeof damageEnemy === 'function') {
  const _dmg = damageEnemy;
  damageEnemy = function (e, dir, aim) {
    const hpAntes = e ? e.hp : 0;
    _dmg(e, dir, aim);
    if (e && e.hp < hpAntes && !(e.invocado && e.kind !== 'jefe') && !e.bloqueo) {
      if (save.maxHilo > 0) save.hilo = Math.min(save.maxHilo, (save.hilo || 0) + 1);
    }
  };
}

/* disparar kunai */
function _lanzarKunai() {
  if ((save.hilo || 0) <= 0) { sfx('nop'); return false; }
  save.hilo--;
  _kunaiList.push({
    x: p.x + p.w / 2, y: p.y + p.h / 2 - 2,
    vx: p.face * 320, vy: -30,
    vida: 1.4, r: 2, dano: 1, hit: new Set(),
  });
  sfx('kunai'); shake = Math.max(shake, .08);
  return true;
}

/* edge-trigger de keys.flauta? no — necesito una tecla propia. Uso keys.herramienta (06-input.js la define). */
const _updHerr = updatePlayer;
updatePlayer = function (dt) {
  _updHerr(dt);
  if (state !== 'play' || escena || respawnT > 0) return;
  // edge-trigger sobre la tecla «herramienta»
  const edge = keys.herramienta && !p._herrWas;
  p._herrWas = keys.herramienta;
  if (edge) {
    if (keys.up) _cicloHerramienta();
    else if (save.herramientaSel === 'humo') _lanzarHumo();
    else if (save.herramientaSel === 'shuriken') _lanzarShuriken();
    else if (save.herramientaSel === 'abanico') _lanzarAbanico();
    else if (save.herramientaSel === 'ofuda-luz') _lanzarOfudaLuz();
    else if (save.herramientaSel === 'trampa') _lanzarTrampa();
    else if (save.herramientaSel === 'cuerda') _lanzarCuerda();
    else if (save.herramientaSel === 'tintero') _lanzarTintero();
    else _lanzarKunai();
  }
  // tick kunais / shurikens
  for (const k of _kunaiList) {
    if (k.vida <= 0) continue;
    k.x += k.vx * dt; k.y += k.vy * dt;
    if (k.tipo !== 'shuriken') k.vy += 180 * dt;   // el shuriken vuela recto (sin gravedad)
    k.vida -= dt;
    // choque con pared: shuriken rebota mientras le quedan rebotes
    if (isSolid(Math.floor(k.x / TILE), Math.floor(k.y / TILE))) {
      if (k.tipo === 'shuriken' && k.rebotes > 0) {
        k.rebotes--; k.vx = -k.vx; k.hit = new Set(); sfx('clink');
        k.x += k.vx * dt * 2;   // despegar de la pared
      } else { k.vida = 0; sfx('clink'); continue; }
    }
    // choque con enemigos
    for (const e of enemies) {
      if (!e.alive || k.hit.has(e)) continue;
      if (k.x >= e.x && k.x <= e.x + e.w && k.y >= e.y && k.y <= e.y + e.h) {
        k.hit.add(e);
        damageEnemy(e, Math.sign(k.vx) || p.face, 'side');
        if (k.tipo !== 'shuriken') { k.vida = 0; break; }   // el shuriken sigue viaje tras pegar
      }
    }
  }
  // limpiar muertos
  while (_kunaiList.length && _kunaiList[0].vida <= 0) _kunaiList.shift();
  if (_kunaiList.some(k => k.vida <= 0)) {
    for (let i = _kunaiList.length - 1; i >= 0; i--) if (_kunaiList[i].vida <= 0) _kunaiList.splice(i, 1);
  }
  // tick ofuda de luz
  if (p._luzOfuda > 0) p._luzOfuda -= dt;
  // tick cuerda: caída lenta mientras dure (como el abanico del tengu pero sin maniobrar)
  if (p._cuerdaT > 0) {
    p._cuerdaT -= dt;
    if (p.vy > 30) p.vy = 30;
  }
  // tick tintero: enemigos con _tintaT>0 quedan quietos
  for (const e of enemies) {
    if (!e.alive || !(e._tintaT > 0)) continue;
    e._tintaT -= dt; e.vx = 0;
    if (e.onGround) e.vy = 0;
  }
  // tick trampas
  for (const tr of _trampas) {
    if (tr.vida <= 0) continue;
    tr.vida -= dt;
    if (tr.arma > 0) { tr.arma -= dt; continue; }
    for (const e of enemies) {
      if (!e.alive) continue;
      if (Math.hypot((e.x + e.w / 2) - tr.x, (e.y + e.h / 2) - tr.y) < 24) {
        // explosión: daño en 32 px
        for (const o of enemies) {
          if (!o.alive) continue;
          if (Math.hypot((o.x + o.w / 2) - tr.x, (o.y + o.h / 2) - tr.y) < 32) damageEnemy(o, Math.sign((o.x + o.w / 2) - tr.x) || 1, 'side');
        }
        for (let k = 0; k < 20; k++) particles.push({ x: tr.x + (Math.random() - .5) * 8, y: tr.y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 180, vy: -60 - Math.random() * 120, life: .5, max: .5, c: k % 2 ? C.kin : '#c8382a', s: 1.1, g: 300, a: 1 });
        sfx('boom'); shake = Math.max(shake, .35);
        tr.vida = 0; break;
      }
    }
  }
  for (let i = _trampas.length - 1; i >= 0; i--) if (_trampas[i].vida <= 0) _trampas.splice(i, 1);
};

function drawKunais(g) {
  for (const k of _kunaiList) {
    if (k.vida <= 0) continue;
    g.save(); g.translate(k.x, k.y);
    if (k.tipo === 'shuriken') {
      g.rotate(clock * 24);
      g.fillStyle = C.steel;
      for (let a = 0; a < 4; a++) { g.save(); g.rotate(a * TAU / 4); g.fillRect(-1, -4, 2, 4); g.restore(); }
      g.fillStyle = '#20150c'; g.beginPath(); g.arc(0, 0, 1.2, 0, TAU); g.fill();
    } else {
      g.rotate(Math.atan2(k.vy, k.vx));
      g.fillStyle = C.steel; g.fillRect(-4, -1, 8, 2);
      g.fillStyle = '#20150c'; g.fillRect(-5, -.6, 2, 1.2);
    }
    g.restore();
  }
}
function drawTrampas(g, t) {
  for (const tr of _trampas) {
    if (tr.vida <= 0) continue;
    g.save(); g.translate(tr.x, tr.y);
    g.fillStyle = tr.arma > 0 ? '#5a4a1e' : '#c8382a';
    g.fillRect(-4, -2, 8, 3);
    if (tr.arma <= 0 && Math.sin(t * 14) > 0) {
      g.fillStyle = C.kin; g.beginPath(); g.arc(0, -1, 1.1, 0, TAU); g.fill();
    }
    g.restore();
  }
}
function drawLuzOfuda(g) {
  if (!(p._luzOfuda > 0)) return;
  g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
  g.globalCompositeOperation = 'lighter';
  const a = Math.min(1, p._luzOfuda / 3);
  const grad = g.createRadialGradient(p.x + p.w / 2, p.y + p.h / 2, 0, p.x + p.w / 2, p.y + p.h / 2, 80);
  grad.addColorStop(0, `rgba(255,248,210,${.55 * a})`); grad.addColorStop(1, 'rgba(255,248,210,0)');
  g.fillStyle = grad; g.fillRect(cam.x, cam.y, VW, VH);
  g.globalCompositeOperation = 'source-over';
  g.restore();
}

/* HUD: kanji de la herramienta activa + contador de hilo */
function drawHiloHUD(g) {
  if (!save || !save.maxHilo) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const x = cv.width - 2 * S, y = 42 * S;
  const h = HERRAMIENTAS[save.herramientaSel] || HERRAMIENTAS.kunai;
  g.fillStyle = 'rgba(14,16,30,.75)'; g.fillRect(x - 44 * S, y - 7 * S, 44 * S, 14 * S);
  g.font = (11 * S) + 'px ' + SERIF; g.fillStyle = C.kin; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(h.kanji, x - 42 * S, y);
  g.font = (9 * S) + 'px ' + SERIF; g.fillStyle = C.steel; g.textAlign = 'right';
  g.fillText('糸 ' + (save.hilo || 0) + '/' + save.maxHilo, x - 2 * S, y);
  g.restore();
}

Object.assign(LECTURAS, {
  'kunai-cartel': { forma: 'cartel', kanji: '糸', lineas: ['Un cartel escrito con tinta fresca:', '«Cada golpe de acero devuelve una hebra de hilo. El hilo se tira como kunai: una por puntada.»'] },
});
