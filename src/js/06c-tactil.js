/* ---------- Táctil del modo app (APK) ----------
   Stick flotante: se apoya el dedo en cualquier punto de la mitad izquierda y ahí nace el stick; izquierda/derecha mueven,
   un empujón hacia arriba es «arriba» (hablar, leer, apuntar el tajo) y hacia abajo es «abajo» (bajar la reja, tajo hacia abajo).
   Si el dedo se aleja mucho, el centro lo sigue (no hace falta volver). Los botones de la derecha son los de siempre (06-input.js). */
(function () {
  const html = document.documentElement;
  if (/SasuraiApp/i.test(navigator.userAgent) || /[?&]app\b/.test(location.search)) html.classList.add('app', 'touch');
  const joy = document.getElementById('joy'), base = document.getElementById('joyBase'), knob = document.getElementById('joyKnob');
  if (!joy) return;
  const RADIO = 52, MUERTA = 13, VERT = 30;
  let id = null, ox = 0, oy = 0;
  const ponerBase = (x, y) => { base.style.left = x + 'px'; base.style.top = y + 'px'; };
  const reposo = () => { const r = joy.getBoundingClientRect(); const x = Math.min(86, r.width * .4), y = r.height - 84; ponerBase(x, y); knob.style.left = x + 'px'; knob.style.top = y + 'px'; };
  function soltar() { keys.left = keys.right = keys.up = keys.down = false; id = null; joy.classList.remove('on'); reposo(); }
  joy.addEventListener('pointerdown', e => {
    if (id !== null || e.pointerType === 'mouse' && !html.classList.contains('app')) return;
    e.preventDefault(); try { joy.setPointerCapture(e.pointerId); } catch (_) {}
    id = e.pointerId; const r = joy.getBoundingClientRect(); ox = e.clientX - r.left; oy = e.clientY - r.top;
    ensureAudio(); joy.classList.add('on'); ponerBase(ox, oy); knob.style.left = ox + 'px'; knob.style.top = oy + 'px';
    ox = e.clientX; oy = e.clientY;   // el origen del cálculo va en coordenadas de pantalla
  });
  joy.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
    if (d > RADIO * 1.35) { const k = (d - RADIO * 1.35) / d; ox += dx * k; oy += dy * k; dx = e.clientX - ox; dy = e.clientY - oy; ponerBase(ox - r.left, oy - r.top); }
    const dd = Math.hypot(dx, dy) || 1, kk = Math.min(1, RADIO / dd);
    knob.style.left = ox - r.left + dx * kk + 'px'; knob.style.top = oy - r.top + dy * kk + 'px';
    // r11 ítem 4: «arriba» y «abajo» por ángulo (más de ~27° sobre la horizontal) y sin anular el movimiento: se puede avanzar y apuntar a la vez
    const arr = dy < -VERT && -dy > Math.abs(dx) * .5, aba = dy > VERT && dy > Math.abs(dx) * .5;
    keys.left = dx < -MUERTA; keys.right = dx > MUERTA;
    if (arr && !keys.up) press('up'); keys.up = arr;
    if (aba && !keys.down) press('down'); keys.down = aba;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => joy.addEventListener(ev, e => { if (e.pointerId === id || ev === 'lostpointercapture') soltar(); }));
  joy.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('resize', () => { if (id === null) reposo(); });
  new MutationObserver(() => { if (id !== null && html.classList.contains('in-menu')) soltar(); }).observe(html, { attributes: true, attributeFilter: ['class'] });
  reposo();
})();
