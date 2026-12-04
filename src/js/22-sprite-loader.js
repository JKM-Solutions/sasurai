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
  if (o.drawn) {
    const set = o.aim === 'up' ? S.slash_up : o.aim === 'down' ? S.slash_down : S.slash_side;
    return pickByProgress(set, o.k);
  }
  if (o.air) return o.fall ? pickFrame(S.fall, F.air, o.t) : pickFrame(S.jump_up, F.air, o.t);
  if (o.run) return pickFrame(S.run, 1, o.phase / 0.24 / RUN_PX_POR_FRAME);   // o.phase = p.anim * 0.24 (px recorridos)
  return pickFrame(S.idle, F.idle, o.t);
}
