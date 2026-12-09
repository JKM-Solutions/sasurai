/* ---------- Herramientas (F4) ----------
   MVP: una herramienta (kunai) y un recurso nuevo (hilo). El hilo se recarga al pegarle a un
   enemigo (+1 por golpe, tope save.maxHilo). Tecla «herramienta» (T por defecto) lanza la
   seleccionada hacia donde mira el ronin. 1 kunai = 1 hilo.
   Si funciona, se expande a shuriken, bomba de humo, ofuda de luz, trampa, cuerda, tintero, abanico. */

if (typeof save !== 'undefined') {
  save.hilo = save.hilo || 0;
  save.maxHilo = save.maxHilo || 3;
}
const _kunaiList = window._kunaiList = [];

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
  if (edge) _lanzarKunai();
  // tick kunais
  for (const k of _kunaiList) {
    if (k.vida <= 0) continue;
    k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 180 * dt;   // gravedad corta: el kunai cae
    k.vida -= dt;
    // choque con pared
    if (isSolid(Math.floor(k.x / TILE), Math.floor(k.y / TILE))) { k.vida = 0; sfx('clink'); continue; }
    // choque con enemigos
    for (const e of enemies) {
      if (!e.alive || k.hit.has(e)) continue;
      if (k.x >= e.x && k.x <= e.x + e.w && k.y >= e.y && k.y <= e.y + e.h) {
        k.hit.add(e);
        damageEnemy(e, Math.sign(k.vx) || p.face, 'side');
        k.vida = 0; break;
      }
    }
  }
  // limpiar muertos
  while (_kunaiList.length && _kunaiList[0].vida <= 0) _kunaiList.shift();
  if (_kunaiList.some(k => k.vida <= 0)) {
    for (let i = _kunaiList.length - 1; i >= 0; i--) if (_kunaiList[i].vida <= 0) _kunaiList.splice(i, 1);
  }
};

function drawKunais(g) {
  for (const k of _kunaiList) {
    if (k.vida <= 0) continue;
    g.save(); g.translate(k.x, k.y); g.rotate(Math.atan2(k.vy, k.vx));
    g.fillStyle = C.steel; g.fillRect(-4, -1, 8, 2);
    g.fillStyle = '#20150c'; g.fillRect(-5, -.6, 2, 1.2);   // mango
    g.restore();
  }
}

/* HUD mínimo: contador de hilo arriba a la derecha */
function drawHiloHUD(g) {
  if (!save || !save.maxHilo) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const x = cv.width - 22 * S, y = 42 * S;
  g.fillStyle = 'rgba(14,16,30,.75)'; g.fillRect(x - 24 * S, y - 7 * S, 28 * S, 14 * S);
  g.font = (9 * S) + 'px ' + SERIF; g.fillStyle = C.steel; g.textAlign = 'right'; g.textBaseline = 'middle';
  g.fillText('糸 ' + (save.hilo || 0) + '/' + save.maxHilo, x - 2 * S, y);
  g.restore();
}

Object.assign(LECTURAS, {
  'kunai-cartel': { forma: 'cartel', kanji: '糸', lineas: ['Un cartel escrito con tinta fresca:', '«Cada golpe de acero devuelve una hebra de hilo. El hilo se tira como kunai: una por puntada.»'] },
});
