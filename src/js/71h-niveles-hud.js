/* ---------- Banner «鉄 剣 n/5»: visible 3 s y se va ----------
   50b-niveles-espada.js lo dibuja fijo; acá se envuelve drawEspadaNivelHUD. Aparece al empezar a jugar y cada vez
   que cambia el nivel de la hoja; dura 3 s (el último medio segundo se desvanece). */
const _hudNivel = { n: 0, t: 0, ultimo: -1 };
if (typeof drawEspadaNivelHUD === 'function') {
  const _dibujaNivel = drawEspadaNivelHUD;
  drawEspadaNivelHUD = function (g) {
    if (typeof state !== 'undefined' && state !== 'play') { _hudNivel.ultimo = -1; return; }
    const n = nivelEspada(), ahora = performance.now() / 1000;
    if (_hudNivel.ultimo < 0 || _hudNivel.n !== n) { _hudNivel.n = n; _hudNivel.t = ahora; }
    _hudNivel.ultimo = ahora;
    const v = ahora - _hudNivel.t;
    if (v > 3) return;
    g.save(); g.globalAlpha = v > 2.5 ? Math.max(0, (3 - v) / .5) : 1;
    _dibujaNivel(g);
    g.restore();
  };
}
