/* ---------- Skins del ronin (cambios de paleta) ----------
   save.skin = id de paleta. Si no está seteada, se usa la original (azul).
   Técnicamente overrideamos las propiedades de C mientras drawPlayer corre y las restauramos. */
const SKINS = {
  azul:   { kimono: '#3d4c86', kimonoHi: '#6878b4', hakama: '#232850', kasa: '#d6b47a', kasaLo: '#8a6a3c', shu: '#c8382a', nombre: 'Azul del maestro' },
  rojo:   { kimono: '#8a2820', kimonoHi: '#c8382a', hakama: '#4a1810', kasa: '#8a5a30', kasaLo: '#5a3a20', shu: '#f0a428', nombre: 'Rojo de combate' },
  negro:  { kimono: '#1a1824', kimonoHi: '#2a283a', hakama: '#0a0810', kasa: '#3a3028', kasaLo: '#1a1410', shu: '#c8382a', nombre: 'Noche cerrada' },
  blanco: { kimono: '#d8d2c4', kimonoHi: '#efe6d2', hakama: '#8a8578', kasa: '#8a7050', kasaLo: '#5a4028', shu: '#c8382a', nombre: 'Luto blanco' },
  jade:   { kimono: '#2a4a30', kimonoHi: '#5a8060', hakama: '#182820', kasa: '#8a9068', kasaLo: '#4a5038', shu: '#c88028', nombre: 'Jade del abismo' },
  purpura:{ kimono: '#4a2868', kimonoHi: '#7a4898', hakama: '#2a1838', kasa: '#8a6098', kasaLo: '#4a3058', shu: '#e0a060', nombre: 'Flor del crepúsculo' },
};
const SKIN_ORDEN = ['azul', 'rojo', 'negro', 'blanco', 'jade', 'purpura'];

if (typeof save !== 'undefined' && !save.skin) save.skin = 'azul';

const _drawPlayerSkin = drawPlayer;
drawPlayer = function (g, t) {
  const skin = SKINS[save.skin || 'azul'];
  let bak = null;
  if (skin && skin !== SKINS.azul) {
    bak = { kimono: C.kimono, kimonoHi: C.kimonoHi, hakama: C.hakama, kasa: C.kasa, kasaLo: C.kasaLo, shu: C.shu };
    Object.assign(C, { kimono: skin.kimono, kimonoHi: skin.kimonoHi, hakama: skin.hakama, kasa: skin.kasa, kasaLo: skin.kasaLo, shu: skin.shu });
  }
  try { _drawPlayerSkin(g, t); }
  finally { if (bak) Object.assign(C, bak); }
};

/* Si el sprite está activo, el cambio de C no se ve: pintamos el sprite tintado por encima.
   Usamos un canvas-buffer por (sprite, color) cacheado para que sea barato por frame. */
const _skinBufCache = new Map();
function _spriteTintado(img, color, alpha) {
  const key = color + ':' + Math.round(alpha * 100);
  let m = _skinBufCache.get(img); if (!m) _skinBufCache.set(img, m = new Map());
  let c = m.get(key);
  if (!c) {
    c = (typeof mk === 'function') ? mk(img.naturalWidth, img.naturalHeight) : document.createElement('canvas');
    if (!c.width) { c.width = img.naturalWidth; c.height = img.naturalHeight; }
    const bg = c.getContext('2d');
    bg.drawImage(img, 0, 0);
    bg.globalCompositeOperation = 'source-atop'; bg.globalAlpha = alpha;
    bg.fillStyle = color; bg.fillRect(0, 0, c.width, c.height);
    m.set(key, c);
  }
  return c;
}
const _drawRoninSprite0 = typeof drawRoninSprite === 'function' ? drawRoninSprite : null;
if (_drawRoninSprite0) {
  drawRoninSprite = function (g, img) {
    const skin = SKINS[save.skin || 'azul'];
    if (!skin || skin === SKINS.azul) return _drawRoninSprite0(g, img);
    const tint = _spriteTintado(img, skin.kimono, .5);
    _drawRoninSprite0(g, tint);
  };
}

/* Botón «Skin» en el menú de pausa que cicla */
(function () {
  const pausaMenu = document.querySelector('#pausaMenu .menu'); if (!pausaMenu) return;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnSkin';
  function actualizar() { const sk = SKINS[save.skin || 'azul']; btn.textContent = '装 Skin: ' + (sk && sk.nombre || save.skin); }
  actualizar();
  const antes = document.getElementById('btnPanteon') || document.getElementById('btnTablon') || document.getElementById('btnControles');
  pausaMenu.insertBefore(btn, antes || null);
  btn.onclick = () => {
    const i = SKIN_ORDEN.indexOf(save.skin || 'azul');
    save.skin = SKIN_ORDEN[(i + 1) % SKIN_ORDEN.length]; writeSave();
    actualizar(); sfx('ui');
    if (typeof invalidateArt === 'function') invalidateArt();
  };
})();
