/* ---------- Carga de sprites del jugador ----------
   Los PNG viven en src/sprites/player/ y los inlinea build.mjs como data URIs en SPRITES.
   Este módulo crea los Image() y expone PLAYER_SPRITES[state] cuando la imagen está cargada.
   Mientras no esté lista, drawPlayerSprite devuelve false y el llamador cae al procedural. */
const PLAYER_SPRITES = {};
const PLAYER_SPRITE_SIZE = { w: 48, h: 64 };    // tamaño de la imagen fuente
// Cuánto ocupa el sprite en coords del mundo (altura ≈ 24 px de mundo → ~17% VIEW_H a VIEW_H=140)
const PLAYER_SPRITE_DRAW = { w: 18, h: 24 };
// La imagen incluye espacio bajo los pies: offset vertical para plantar los pies en p.y+p.h
const PLAYER_SPRITE_FOOT_Y = 2;

(function loadPlayerSprites() {
  const src = (SPRITES && SPRITES.player) || {};
  for (const name of Object.keys(src)) {
    const img = new Image();
    img.src = src[name];
    PLAYER_SPRITES[name] = img;
  }
})();

function playerSpriteFor(o) {
  if (o.dash) return PLAYER_SPRITES.slash_side || PLAYER_SPRITES.run_mid;
  if (o.drawn && o.aim === 'side') return PLAYER_SPRITES.slash_side;
  if (o.air) return PLAYER_SPRITES.jump_up || PLAYER_SPRITES.idle;
  if (o.run) return PLAYER_SPRITES.run_mid || PLAYER_SPRITES.idle;
  return PLAYER_SPRITES.idle;
}

function spriteReady(img) { return img && img.complete && img.naturalWidth > 0; }
