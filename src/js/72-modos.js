/* ---------- Modos de partida (F7: NG+ y Rōnin sin retorno) ----------
   save.modo = 'normal' | 'ng+' | 'sinretorno'.
   - 'ng+' se arranca desde la pantalla de victoria o reemplazando una partida completada.
     Enemigos +25% HP, mon x1.2, los omamori y mapas de la partida anterior se conservan.
   - 'sinretorno': una vida. Al morir se borra el save. Se arranca desde el título con un botón
     propio. No habilita el onigiri (ni ninguna resurrección).
   En ambos: la crónica guarda el modo.  */

/* al crear bestias: aplicar bonus HP de NG+ */
if (typeof crearBestia === 'function') {
  const _cb = crearBestia;
  crearBestia = function (id, fx, fy, invocado) {
    const b = _cb(id, fx, fy, invocado);
    if (b && save.modo === 'ng+') { b.hp = b.max = Math.ceil(b.hp * 1.25); }
    return b;
  };
}

/* al soltar mon: +20% en NG+ */
if (typeof soltarMon === 'function') {
  const _sm = soltarMon;
  soltarMon = function (x, y, cantidad, fromKind) {
    if (save.modo === 'ng+') cantidad = Math.ceil(cantidad * 1.2);
    return _sm(x, y, cantidad, fromKind);
  };
}

/* sinretorno: borrar save al morir, sin resurrección */
if (typeof die === 'function') {
  const _die = die;
  die = function () {
    if (save.modo === 'sinretorno') {
      // overrides: aún con onigiri, no resucita
      save.flags['onigiri:usado'] = true;
      deleteSave(slot);
      state = 'title'; refreshTitle(); show('title');
      showBanner('終', 'Rōnin sin retorno', 'Fin del camino.', 3.6);
      return;
    }
    _die();
  };
}

/* Pantalla de victoria: botón «NG+» que empieza NG+ en la misma ranura
   Pantalla de título: botón «Rōnin sin retorno» en la primera ranura vacía */
function _empezarNGMas(n) {
  const anterior = readSave(n); if (!anterior) return;
  const nueva = defaultSave();
  // migrar lo que se conserva: omamori desbloqueados, mapas, bestiario, ranuras
  nueva.omamori = anterior.omamori || [];
  nueva.ranuras = anterior.ranuras || 3;
  nueva.mapas = anterior.mapas || {};
  nueva.bestiario = anterior.bestiario || {};
  nueva.modo = 'ng+';
  save = nueva; slot = n; writeSave(); setupWorld(true);
  state = 'play'; show(null);
  showBanner('＋', 'Nueva partida+', 'Los enemigos pegan más fuerte. Lo que te colgaste al cuerpo lo seguís teniendo.', 3.6);
}
function _empezarSinRetorno() {
  // elegir primera ranura libre, si todas están ocupadas usar la ranura 1 (confirma)
  let n = 1;
  for (let i = 1; i <= SLOTS; i++) { if (!readSave(i)) { n = i; break; } else if (i === SLOTS) { if (!confirm('No hay ranuras libres. ¿Sobrescribir la ranura 1?')) return; n = 1; } }
  const nueva = defaultSave();
  nueva.modo = 'sinretorno';
  save = nueva; slot = n; writeSave(); setupWorld(true);
  state = 'play'; show(null);
  showBanner('無', 'Rōnin sin retorno', 'Una vida. Si caés, la partida se borra.', 4);
}

/* Montar los botones DOM */
(function () {
  // «NG+» en la pantalla de victoria (al lado de «Volver a empezar»)
  const winStage = document.getElementById('ovWin');
  if (winStage) {
    const menu = winStage.querySelector('.menu');
    if (menu && !document.getElementById('btnNGMas')) {
      const b = document.createElement('button'); b.className = 'menu-item'; b.id = 'btnNGMas'; b.textContent = 'Nueva partida+';
      menu.insertBefore(b, menu.firstChild);
      b.onclick = () => _empezarNGMas(slot);
    }
  }
  // «Rōnin sin retorno» en el título
  const titleStage = document.getElementById('ovTitle');
  if (titleStage) {
    const menu = titleStage.querySelector('.menu') || titleStage.querySelector('#slots');
    if (menu && !document.getElementById('btnSinRetorno')) {
      const b = document.createElement('button'); b.className = 'menu-item'; b.id = 'btnSinRetorno'; b.textContent = '無 Rōnin sin retorno';
      b.style.marginTop = '.6em';
      menu.parentElement.insertBefore(b, menu.nextSibling);
      b.onclick = () => { if (confirm('Una sola vida. Si caés, la partida se borra. ¿Seguro?')) _empezarSinRetorno(); };
    }
  }
})();

/* Indicador de modo en el HUD de pausa */
function drawModoHUD(g) {
  if (!save.modo || save.modo === 'normal') return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = (8 * S) + 'px ' + SERIF; g.fillStyle = save.modo === 'sinretorno' ? '#c8382a' : C.kin;
  g.textAlign = 'right'; g.textBaseline = 'top';
  g.fillText(save.modo === 'sinretorno' ? '無 sin retorno' : '＋ NG+', cv.width - 4 * S, 4 * S);
  g.restore();
}
