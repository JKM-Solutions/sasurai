/* ---------- Sub-bass en golpes (game feel) ----------
   El golpe suena «en el pecho»: una sinusoide corta a ~50 Hz debajo de la receta del sfx. Envuelve sfx() sin tocar
   07-audio.js. Va por el bus de efectos (bus.efectos), con su propio freno de 35 ms para que una ráfaga no sature. */
{
  const _sfx = sfx;
  // nombre → [Hz inicial, Hz final, duración s, volumen]
  const SUB = { hit: [50, 42, .06, .24], kill: [46, 36, .09, .3], remate: [44, 34, .1, .3], 'impacto:epico': [40, 28, .16, .36], rompe: [54, 42, .07, .2], 'boss:swell': [42, 55, .5, .22] };
  const SUB_JEFE = /^(cap:(grito|salto|barrido|empujon)|aviso:sargento|e:(embestida|pisa|choque))/;
  const ult = {};
  window.__feel = window.__feel || {};
  window.__feel.sub = { n: 0, ultimo: null };
  sfx = function (name, pan) {
    const r = _sfx.apply(this, arguments);
    try {
      if (prefs.sound === false || !actx || !bus || typeof name !== 'string') return r;
      const s = SUB[name] || (SUB_JEFE.test(name) ? [45, 36, .08, .16] : null);
      if (!s) return r;
      const t = actx.currentTime;
      if (ult[name] && t - ult[name] < .035) return r;
      ult[name] = t;
      tono(bus.efectos, t, { f0: s[0], f1: s[1], dur: s[2], tipo: 'sine', vol: s[3], ataque: .003 });
      window.__feel.sub.n++; window.__feel.sub.ultimo = { name, f: s[0], dur: s[2] };
    } catch (e) {}
    return r;
  };
}
