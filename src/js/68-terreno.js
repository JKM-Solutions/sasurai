/* ---------- Terreno con reglas propias (piloto: Paso nevado) ----------
   Tiles nuevos del mapa (letras de tools/build.mjs):
     I  hielo: sólido y RESBALOSO (te cuesta arrancar y frenar).
     Q  cristal de hielo: sólido; sólo lo rompe la EMBESTIDA DE HIERRO (Impulso apretando ↓), como el Crystal Heart de HK.
   Propiedades de sala (Tiled): viento = ±fuerza (px/s) en ráfagas que empujan; ventisca = 0..1 (ver 68b si se agrega).
   La embestida (save.abilities.embestida) la da el Daimyō (muralla-12). Se enganchan envolviendo updatePlayer (08-player.js no se toca). */
const EMB_V = 560, EMB_T = .5;

function hielo(g, X, Y, rnd, arriba) {   // dibujo del tile de hielo (encima de la roca)
  g.fillStyle = 'rgba(176,214,240,.62)'; g.fillRect(X, Y, TILE, TILE);
  g.fillStyle = 'rgba(120,170,210,.35)'; g.fillRect(X, Y + TILE * .55, TILE, TILE * .45);
  if (arriba) { g.fillStyle = 'rgba(246,252,255,.95)'; g.fillRect(X, Y, TILE, 1.6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X + 1, Y + 1.6, TILE - 2, 1); }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .5;
  for (let k = 0; k < 2; k++) { const a = X + 2 + rnd() * 10, b = Y + 4 + rnd() * 9; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 3 + rnd() * 3, b - 2 - rnd() * 2); g.stroke(); }
}
function cristal(g, X, Y, rnd) {   // cristal de hielo: facetas azules que brillan
  g.fillStyle = 'rgba(60,120,170,.85)'; g.fillRect(X, Y, TILE, TILE);
  g.fillStyle = 'rgba(130,206,240,.9)'; g.beginPath(); g.moveTo(X + 8, Y + 1); g.lineTo(X + 14.5, Y + 8); g.lineTo(X + 8, Y + 15); g.lineTo(X + 1.5, Y + 8); g.closePath(); g.fill();
  g.fillStyle = 'rgba(224,248,255,.9)'; g.beginPath(); g.moveTo(X + 8, Y + 1); g.lineTo(X + 11, Y + 6); g.lineTo(X + 8, Y + 8); g.lineTo(X + 5, Y + 6); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(240,252,255,.95)'; g.lineWidth = .7; g.strokeRect(X + .35, Y + .35, TILE - .7, TILE - .7);
}

function _romperAdelante(alcance) {   // la embestida rompe cristal (Q) y paredes agrietadas (X) que tiene por delante
  const x = p.face > 0 ? p.x + p.w + alcance : p.x - alcance;
  for (const dy of [3, p.h / 2, p.h - 3]) {
    const tx = Math.floor(x / TILE), ty = Math.floor((p.y + dy) / TILE), c = tileAt(tx, ty);
    if (c !== 'Q' && c !== 'X') continue;
    // un golpe rompe TODO el cristal conectado (si no, quedaba un hueco que trababa el paso)
    const pila = [[tx, ty]], rotos = [];
    while (pila.length && rotos.length < 48) {
      const [a, b] = pila.pop(); if (tileAt(a, b) !== c || (c === 'X' && rotos.length)) continue;
      cur.grid[b][a] = '.'; rotos.push([a, b]); save.broken.push(cur.key + ':' + a + ',' + b);
      if (c === 'Q') pila.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
    }
    if (cur.art) cur.art.terrain = null;
    for (const [a, b] of rotos) burst(a * TILE + 8, b * TILE + 8, 10, c === 'Q' ? ['#cfeeff', '#8fd0f0', '#ffffff'] : [C.take, C.takeHi, '#b89a62'], 200);
    sfx(c === 'Q' ? 'break:cristal' : 'break'); shake = Math.max(shake, .22); hitstop = Math.max(hitstop, .05);
  }
}

const _updatePlayer68 = updatePlayer;
updatePlayer = function (dt) {
  const ab = save.abilities;
  // ---- embestida: Impulso apretando ↓ ----
  if (ab.embestida && pressed.dash && keys.down && p.dashCD <= 0 && !(p.dashT > 0) && state === 'play' && !escena && respawnT <= 0) {
    pressed.dash = false; p.emb = EMB_T; p.dashT = EMB_T; p.canDash = false; p.dashCD = .9; p.vy = 0; p.atkT = 0; p.dashHit = new Set(); p.face = p.face || 1;
    sfx('dash:embestida'); shake = Math.max(shake, .12);
  }
  if (p.emb > 0) _romperAdelante(EMB_V * dt + 3);
  // ---- cristal sin la embestida: si empujás contra él un rato, el juego lo dice (una vez por visita a la sala) ----
  if (!ab.embestida && p.onGround && (keys.left || keys.right) && state === 'play' && !escena) {
    const dx = keys.right ? 1 : -1, tx = Math.floor((dx > 0 ? p.x + p.w + 2 : p.x - 2) / TILE), ty = Math.floor((p.y + p.h / 2) / TILE);
    if (tileAt(tx, ty) === 'Q') {
      p._qT = (p._qT || 0) + dt;
      if (p._qT > .7 && p._qSala !== cur.key) { p._qSala = cur.key; showBanner('晶', 'Cristal de hielo', 'No cede a tajos ni al impulso común. Algo más pesado lo rompería.', 3.2); }
    } else p._qT = 0;
  }
  // ---- hielo: poca tracción en el piso ----
  const pie = Math.floor((p.y + p.h + 1) / TILE), sobreHielo = p.onGround && (tileAt(Math.floor((p.x + 2) / TILE), pie) === 'I' || tileAt(Math.floor((p.x + p.w - 2) / TILE), pie) === 'I');
  const giro0 = GIRO.piso; if (sobreHielo && !om('koori')) GIRO.piso = 170;   // el amuleto de escarcha lo anula
  try { _updatePlayer68(dt); } finally { GIRO.piso = giro0; }
  if (sobreHielo && Math.abs(p.vx) > 90 && (p._sisT = (p._sisT || 0) - dt) <= 0) { p._sisT = .45; sfx('resbala'); }
  if (sobreHielo && Math.random() < .12) particles.push({ x: p.x + p.w / 2, y: p.y + p.h, vx: (Math.random() - .5) * 20, vy: -10, life: .3, max: .3, c: '#eaf6ff', s: .8, g: 0, a: 1 });
  // ---- embestida: avanza más que el impulso común y se corta si choca con algo que no rompe ----
  if (p.emb > 0) {
    p.emb -= dt;
    if (moveX(p, p.face * (EMB_V - DASH_V) * dt, true)) { p.emb = 0; p.dashT = 0; }
    if (Math.random() < .6) particles.push({ x: p.x + 5 - p.face * 8, y: p.y + 2 + Math.random() * 11, vx: -p.face * 60, vy: (Math.random() - .5) * 30, life: .3, max: .3, c: Math.random() < .5 ? '#cfeeff' : '#ffffff', s: 1.3, g: 0, a: 1 });
    if (p.dashT <= 0) p.emb = 0;
  }
  // ---- viento: ráfagas que empujan sobre todo en el aire ----
  const v = cur && cur.viento ? Number(cur.viento) * mundo('vientoMult', 1) : 0;   // las decisiones del Paso (70-historia-paso.js) lo suben o lo bajan
  if (!v && !(cur && cur.ventisca) && typeof ambSon !== 'undefined' && actx && ambSon.camas) for (const c of ambSon.camas) if (c.nombre === 'vientoFuerte' && c._ventiscaRest !== true) { c.g.gain.setTargetAtTime(CAMAS.vientoFuerte[3], actx.currentTime, .6); }
  if (v && !(p.dashT > 0) && !escena && state === 'play') {
    const rafaga = .22 + .78 * Math.max(0, Math.sin(clock * .8 + (cur.x || 0) * .001)) ** 1.4;
    moveX(p, v * rafaga * dt * (p.onGround ? .4 : .7), false);
    if (typeof ambSon !== 'undefined' && actx) for (const c of ambSon.camas) if (c.nombre === 'vientoFuerte') c.g.gain.setTargetAtTime(CAMAS.vientoFuerte[3] * (.45 + 1.5 * rafaga) * (1 + .9 * (Number(cur.ventisca) || 0)), actx.currentTime, .12);   // el sonido del viento sigue la ráfaga
    if (Math.random() < .5) particles.push({ x: cam.x + Math.random() * VW, y: cam.y + Math.random() * VH, vx: v * (1.4 + rafaga), vy: 10 + Math.random() * 20, life: .7, max: .7, c: '#f0f8ff', s: .9, g: 0, a: 1 });
  }
};

/* ---- contenido del piloto: carteles y el amuleto de escarcha ---- */
Object.assign(LECTURAS, {
  'hielo-paso': { forma: 'lapida', kanji: '氷', lineas: ['Una piedra cubierta de escarcha, con letras que el viento va borrando:', '«El hielo no perdona al apurado. Soltá la dirección con tiempo: el suelo tarda en frenarte.»'] },
  'cristal-paso': { forma: 'cartel', kanji: '晶', lineas: ['Un cartel clavado frente a un muro de cristal azul, lleno de grietas finas. Alguien raspó con una uña:', '«Ni a tajos ni a impulsos. Sólo cede a una carga de hierro, y esa fuerza la guarda el daimyō de la muralla.»'] },
});
OMAMORI.koori = { nombre: 'Escarcha de la montaña', kanji: '霜', color: '#9fd0f0', ranuras: 1, desc: 'Un copo que no se derrite. Pisás el hielo como si fuera roca: no resbalás.' };
