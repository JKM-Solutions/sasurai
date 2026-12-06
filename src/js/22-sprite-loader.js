/* ---------- Carga de sprites del jugador ----------
   SPRITES.player[name] puede ser:
     - string (data URI): un solo sprite estático
     - array de strings: ciclo de animación (frame_0.png, frame_1.png, ...)
   Para cada entrada se crean Image() y se exponen en PLAYER_SPRITES[name] (array siempre).
   Mientras una imagen no esté cargada, se devuelve null y el llamador cae al procedural. */
const PLAYER_SPRITES = {};
const PLAYER_SPRITE_SIZE = { w: 48, h: 64 };
const PLAYER_SPRITE_DRAW = { w: 18, h: 24 };
const PLAYER_SPRITE_FOOT_Y = 2;

// FPS por ciclo (frames por segundo del ciclo de animación)
const PLAYER_ANIM_FPS = { idle: 3, air: 6, dash: 14, hurt: 10 };
// La corrida avanza por distancia recorrida, no por tiempo: un frame cada RUN_PX_POR_FRAME px
// (a velocidad máxima, RUN=118 px/s, da ~12 fps). Si corre más lento, la animación también.
const RUN_PX_POR_FRAME = 10;

(function loadPlayerSprites() {
  const src = (SPRITES && SPRITES.player) || {};
  for (const name of Object.keys(src)) {
    const val = src[name];
    const uris = Array.isArray(val) ? val : [val];
    PLAYER_SPRITES[name] = uris.map(u => { const i = new Image(); i.src = u; return i; });
  }
})();

function spriteReady(img) { return img && img.complete && img.naturalWidth > 0; }

function pickFrame(frames, fps, clock) {
  if (!frames || !frames.length) return null;
  const idx = Math.floor(clock * fps) % frames.length;
  const img = frames[idx];
  return spriteReady(img) ? img : (spriteReady(frames[0]) ? frames[0] : null);
}

// Frame según progreso 0..1 (para ataques: el tajo dura lo que dura atkT)
function pickByProgress(frames, k) {
  if (!frames || !frames.length) return null;
  const img = frames[Math.min(frames.length - 1, Math.max(0, Math.floor(k * frames.length)))];
  return spriteReady(img) ? img : null;
}

function playerSpriteFor(o) {
  // Elige el conjunto de frames según estado (títere: art-lab/pixelforge/scripts/ronin_puppet.py).
  const S = PLAYER_SPRITES, F = PLAYER_ANIM_FPS;
  if (o.hurt) return pickFrame(S.hurt, F.hurt, o.t);
  if (o.dash) return pickFrame(S.dash, F.dash, o.t);
  if (o.cura && S.cura) return pickFrame(S.cura, 2.2, o.t);   // rodilla en tierra, respira
  if (o.kiai >= 0 && S.kiai) { const f = S.kiai[o.kiai < .12 ? 0 : o.kiai < .72 ? 1 : 2]; return spriteReady(f) ? f : null; }   // inspira (corto: la onda ya salió), grita, se asienta
  if (o.drawn) {
    const set = o.aim === 'up' ? S.slash_up : o.aim === 'down' ? S.slash_down : S.slash_side;
    return pickByProgress(set, o.k);
  }
  if (o.air) return o.fall ? pickFrame(S.fall, F.air, o.t) : pickFrame(S.jump_up, F.air, o.t);
  if (o.run) return pickFrame(S.run, 1, o.phase / 0.24 / RUN_PX_POR_FRAME);   // o.phase = p.anim * 0.24 (px recorridos)
  return pickFrame(S.idle, F.idle, o.t);
}

/* ---------- Sprites de otras entidades (src/sprites/<entidad>/<estado>/frame_N.png) ----------
   ENT_SPRITES.ashigaru.walk = [Image, ...]. Igual que el PJ: si no cargó, el llamador dibuja por código. */
const ENT_SPRITES = {};
// El terreno se arma una vez por sala: si se armó antes de que cargaran los tiles, rearmarlo al terminar.
let entPend = 0;
function entCargada() { if (--entPend === 0 && typeof cur !== 'undefined' && cur && cur.art) cur.art.terrain = null; }
(function loadEntitySprites() {
  for (const [cat, sets] of Object.entries(SPRITES || {})) {
    if (cat === 'player') continue;
    ENT_SPRITES[cat] = {};
    for (const [name, val] of Object.entries(sets)) {
      ENT_SPRITES[cat][name] = (Array.isArray(val) ? val : [val]).map(u => { const i = new Image(); entPend++; i.onload = i.onerror = entCargada; i.src = u; return i; });
    }
  }
})();
// Versión de un sprite pintada de un solo color (destello al recibir golpe, silueta del cadáver). Se cachea.
const tintCache = new Map();
function tinted(img, color) {
  let m = tintCache.get(img); if (!m) tintCache.set(img, m = new Map());
  let c = m.get(color);
  if (!c) {
    c = mk(img.naturalWidth, img.naturalHeight); const g = c.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    m.set(color, c);
  }
  return c;
}

// Lancero: lienzo 120×64, cuerpo en x=38, pies en y=62.5, 0.375 unidades del mundo por px (igual que el PJ)
const ASHI_SPR = { px: 0.375, cx: 38, foot: 62.5, tip: { x: 17.25, y: -11.8 } };
function ashigaruSprite(e, t) {
  const S = ENT_SPRITES.ashigaru; if (!S) return null;
  if (e.kbT > 0 || !e.alive) return pickFrame(S.hurt, 1, 0);
  if (e.st === 'wind') {   // recoge en 2 cuadros (0,14 s) y retiene clavado con temblor
    const k = 1 - Math.max(0, e.stT) / .6;
    if (k < .1) return S.wind[0];
    if (k < .24 || S.wind.length < 3) return S.wind[Math.min(1, S.wind.length - 1)];
    return S.wind[2 + Math.floor(t * 20) % (S.wind.length - 2)];
  }
  if (e.st === 'barre') return S.barre ? S.barre[e.stT < .15 ? 1 : 0] : pickFrame(S.wind, 20, t);
  if (e.st === 'aturdido') return S.hurt[0];
  if (e.st === 'alza') return e.stT > ASHI_ALZA_GOLPE ? (S.barre ? S.barre[0] : S.wind[1]) : S.wind[0];   // agachado (aviso) y se estira al alzar
  if (e.st === 'gira') return S.wind[0];   // lanza en alto mientras se da vuelta
  if (e.st === 'lunge') return pickByProgress(S.lunge, 1 - Math.max(0, e.stT) / 0.26);
  if (e.st === 'recover') return S.lunge[S.lunge.length - 1];   // queda con la lanza estirada
  return pickFrame(S.walk, 8, e.anim);
}

// Onibi: lienzo 40×48, centro del cuerpo en (20, 30), misma densidad que el PJ
const ONI_SPR = { px: 0.375, cx: 20, cy: 30 };
function onibiSprite(e, t) {
  const S = ENT_SPRITES.onibi; if (!S) return null;
  return pickFrame(S.float, 9, t + (e.anim || 0) * 0.37);
}

// Objetos (art-lab/pixelforge/scripts/objetos_puppet.py): todos a 0.375 unidades del mundo por px.
// Dibuja un sprite con su punto de anclaje (ax, ay en px del sprite) en el origen actual del contexto.
function drawSpr(g, img, ax, ay) {
  const k = 0.375; g.imageSmoothingEnabled = false;
  g.drawImage(img, -ax * k, -ay * k, img.naturalWidth * k, img.naturalHeight * k);
  g.imageSmoothingEnabled = true;
}
const objSpr = (cat, name, fps, t) => { const S = ENT_SPRITES[cat]; return S && S[name] ? pickFrame(S[name], fps, t) : null; };

// Tiles especiales (art-lab/pixelforge/scripts/tiles_puppet.py): 43×43 px por tile de 16 unidades.
// Cada nombre tiene variantes; se elige por posición (hash), sin consumir el azar del terreno.
function drawTileSpr(g, name, X, Y) {
  if (prefs.sprite === false) return false;
  const S = ENT_SPRITES.tile, v = S && S[name];
  if (!v || !v.length) return false;
  const img = v[Math.floor(hash(X, Y) * v.length) % v.length];
  if (!spriteReady(img)) return false;
  g.imageSmoothingEnabled = false; g.drawImage(img, X, Y, TILE, TILE); g.imageSmoothingEnabled = true;
  return true;
}
