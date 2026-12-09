/* ---------- Entrada ---------- */
const keys = { left: false, right: false, up: false, down: false, jump: false, dash: false, attack: false, gancho: false, ki: false, flauta: false, herramienta: false };
const pressed = { jump: false, dash: false, attack: false, up: false, down: false, gancho: false, ki: false, flauta: false, herramienta: false };   // up/down: hablar y elegir en diálogos
// teclas por acción; prefs.teclas[acción] reemplaza la lista de esa acción (Controles, en la pausa: 06b-mando.js)
const TECLAS_DEF = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['KeyZ', 'Space'], attack: ['KeyX', 'KeyJ'], dash: ['KeyC', 'ShiftLeft', 'ShiftRight', 'KeyK'], gancho: ['KeyF', 'KeyL'], ki: ['KeyQ', 'KeyI'], flauta: ['KeyE'], herramienta: ['KeyT', 'KeyR'] };   // ki: 08c-ki.js · gancho: kaginawa · flauta: shakuhachi (68d-flauta.js) · herramienta: kunai (71e-herramientas.js)
const KEYMAP = {};
const teclasDe = a => (prefs.teclas && prefs.teclas[a]) || TECLAS_DEF[a];
function armarKeymap() {
  for (const c in KEYMAP) delete KEYMAP[c];
  for (const a in TECLAS_DEF) for (const c of teclasDe(a)) if (!KEYMAP[c]) KEYMAP[c] = a;
}
armarKeymap();
function press(k) { if (!keys[k] && k in pressed) pressed[k] = true; keys[k] = true; }
addEventListener('keydown', e => {
  if (esperandoTecla(e)) return;   // Controles: se está eligiendo una tecla nueva
  dispositivo('teclado');
  if ((e.code === 'KeyM' || e.code === 'Tab') && !e.repeat) { if (state === 'play' || state === 'map') { toggleMap(); e.preventDefault(); } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'map') toggleMap(); else if (state === 'play' || state === 'pause') togglePause(); e.preventDefault(); return; }
  if (window.__lite && !e.repeat && (state === 'title' || state === 'win')) {   // runtime r36s: en título y final no hay botones DOM, A o Start arrancan slot 1
    if (e.code === 'KeyZ' || e.code === 'Space' || e.code === 'Enter') { if (typeof __autostart === 'function' && __autostart()) { e.preventDefault(); return; } }
  }
  if (e.code === 'KeyV' && !e.repeat) { prefs.pixelEsc = !pixelEsc(); savePrefs(); artGen++; e.preventDefault(); return; }   // escenarios pixelados / lisos
  if (e.code === 'KeyG' && !e.repeat) { prefs.sprite = prefs.sprite === false ? true : false; savePrefs(); if (cur && cur.art) cur.art.terrain = null; e.preventDefault(); return; }
  const k = KEYMAP[e.code]; if (!k || (state !== 'play' && state !== 'map')) return;   // en el mapa las teclas navegan (28-map.js)
  e.preventDefault(); ensureAudio(); press(k);
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
addEventListener('blur', () => { if (window.__congelado) return; for (const k in keys) keys[k] = false; if (state === 'play') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && !window.__congelado) togglePause(); });
const clearPressed = () => { for (const k in pressed) pressed[k] = false; };

const pad = document.getElementById('pad');
if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) document.documentElement.classList.add('touch');
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !document.documentElement.classList.contains('touch')) { document.documentElement.classList.add('touch'); fit(); } });
pad.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} ensureAudio(); press(k); b.classList.add('on'); });
  const up = () => { keys[k] = false; b.classList.remove('on'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up));
  b.addEventListener('contextmenu', e => e.preventDefault());
});
function updatePadLocks() { pad.querySelector('[data-k="dash"]').classList.toggle('locked', !save.abilities.dash); const gb = pad.querySelector('[data-k="gancho"]'); if (gb) gb.classList.toggle('locked', !save.abilities.kaginawa); }
