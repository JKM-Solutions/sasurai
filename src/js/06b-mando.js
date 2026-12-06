/* ---------- Mando (Gamepad API) y pantalla de controles ----------
   Diseño estándar (Xbox / PlayStation / Switch Pro por posición): A salta, X tajo, B o gatillos derechos impulso,
   Y o gatillos izquierdos garfio; palanca izquierda o cruceta para moverse; Start pausa, Select mapa.
   En los menús: cruceta/palanca recorre, A elige, B vuelve, ←/→ mueve los volúmenes.
   Vibra al recibir un golpe, al pegar y al caer un jefe (prefs.vibracion).
   Controles (en la pausa): cambiar la tecla o el botón de cada acción → prefs.teclas / prefs.botones. */
const BOTONES_DEF = { jump: [0], attack: [2], dash: [5, 7], gancho: [3, 4, 6], ki: [1] };   // ki en B, como el alma de HK
const botonesDe = a => (prefs.botones && prefs.botones[a]) || BOTONES_DEF[a] || [];
const ACCIONES = [['left', 'Izquierda'], ['right', 'Derecha'], ['up', 'Arriba · hablar'], ['down', 'Abajo'],
  ['jump', 'Saltar'], ['attack', 'Tajo'], ['dash', 'Impulso'], ['gancho', 'Garfio'], ['ki', 'Ki: curar · kiai']];
const RESERVADAS = ['Escape', 'KeyP', 'KeyM', 'Tab', 'KeyV', 'KeyG'];   // pausa, mapa y vistas: no se reasignan
const GLIFOS = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '↑', '↓', '←', '→'],
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', '↑', '↓', '←', '→'],
};
let disp = 'teclado', estiloPad = 'xbox', padActual = null;

function nombreTecla(c) {
  if (/^Key/.test(c)) return c.slice(3);
  if (/^Digit/.test(c)) return c.slice(5);
  return ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift',
    ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', Enter: 'Enter', Backspace: '⌫' })[c] || c.replace(/^Numpad/, 'Num ');
}
const nombreBoton = i => (GLIFOS[estiloPad] || GLIFOS.xbox)[i] || 'botón ' + i;
// cómo se llama una acción con lo que se está usando ahora (para los carteles del juego)
function tecla(a) {
  if (disp === 'mando') return ({ up: '↑', down: '↓', left: '←', right: '→' })[a] || nombreBoton(botonesDe(a)[0]);
  return [...new Set(teclasDe(a).map(nombreTecla))].slice(0, 2).join(' o ') || '—';
}
function dispositivo(d) { if (disp === d) return; disp = d; actualizarAyuda(); if (typeof refrescarControles === 'function') refrescarControles(); }
function actualizarAyuda() {
  const h = document.getElementById('keysHint'); if (!h) return;
  h.textContent = disp === 'mando'
    ? `Moverse: palanca o cruceta. Saltar: ${tecla('jump')} (mantené para más altura). Tajo: ${tecla('attack')} — con ↑ corta hacia arriba, con ↓ en el aire hacia abajo. Impulso (cuando lo tengas): ${tecla('dash')}. Ki: ${tecla('ki')} (mantené para curarte, tocá para el kiai). Garfio: ${tecla('gancho')}. Mapa: ${nombreBoton(8)}. Pausa: ${nombreBoton(9)}.`
    : `Moverse: ${tecla('left')} / ${tecla('right')}. Saltar: ${tecla('jump')} (mantené para más altura). Tajo: ${tecla('attack')} — con ${tecla('up')} corta hacia arriba, con ${tecla('down')} en el aire corta hacia abajo y rebota. Impulso (cuando lo tengas): ${tecla('dash')}. Ki: ${tecla('ki')} (mantené para curarte, tocá para el kiai). Garfio (cuando lo tengas): ${tecla('gancho')}. Mapa: M o Tab. Pausa: Esc.`;
}

/* ----- lectura del mando ----- */
const mandoTiene = {};       // acción → la tiene apretada el mando
let botAntes = [], dirAntes = {}, repT = 0, hpAntes = null, hsAntes = 0, escucha = null;
function vibrar(fuerte, debil, ms) {
  if (prefs.vibracion === false || disp !== 'mando' || !padActual || !padActual.vibrationActuator) return;
  try { padActual.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: fuerte, weakMagnitude: debil }); } catch (e) {}
}
function elegirPad() {
  const lista = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (const g of lista) if (g && g.connected && (!gp || g.timestamp > gp.timestamp)) gp = g;   // el último que se tocó
  return gp;
}
function leerMando(dt) {
  const gp = elegirPad(); padActual = gp;
  if (!gp) { for (const a in mandoTiene) if (mandoTiene[a]) { keys[a] = false; mandoTiene[a] = false; } return; }
  const b = gp.buttons.map(x => x && (x.pressed || x.value > .5));
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  const dir = { left: b[14] || ax < -.45, right: b[15] || ax > .45, up: b[12] || ay < -.6, down: b[13] || ay > .6 };
  const nuevo = i => b[i] && !botAntes[i];
  if (b.some(Boolean) || Math.abs(ax) > .45 || Math.abs(ay) > .45) dispositivo('mando');

  if (escucha && escucha.tipo === 'mando') {   // Controles: esperando un botón
    if (!escucha.listo) escucha.listo = !b.some(Boolean);   // primero se suelta el botón con que se eligió la casilla
    else for (let i = 0; i < b.length; i++) if (nuevo(i) && i !== 8 && i !== 9 && (i < 12 || i > 15)) { asignarBoton(escucha.a, i); break; }
    if (escucha && nuevo(9)) cancelarEscucha();
  } else if (state === 'play') {
    const tiene = { ...dir };
    for (const a in BOTONES_DEF) tiene[a] = botonesDe(a).some(i => b[i]);
    for (const a in tiene) {
      if (tiene[a] && !mandoTiene[a]) press(a);
      else if (!tiene[a] && mandoTiene[a]) keys[a] = false;
      mandoTiene[a] = tiene[a];
    }
    if (nuevo(9)) togglePause(); else if (nuevo(8)) toggleMap();
    // vibración: golpe recibido, golpe dado (hitstop corto) o la caída de un jefe (hitstop largo)
    try {
      if (hpAntes !== null && p.hp < hpAntes) vibrar(.85, .5, 240);
      else if (hitstop > hsAntes + .001) hitstop >= .3 ? vibrar(1, .9, 650) : vibrar(0, .35, 55);
      hpAntes = p.hp; hsAntes = hitstop;
    } catch (e) {}
  } else {
    for (const a in mandoTiene) mandoTiene[a] = a in dir ? dir[a] : botonesDe(a).some(i => b[i]);   // al volver al juego no salta solo
    if (state === 'map') { if (nuevo(1) || nuevo(8) || nuevo(9)) toggleMap(); }
    else navegarMenu(dir, nuevo, dt);
  }
  botAntes = b; dirAntes = dir;
}

/* ----- menús con el mando ----- */
function enfocables() {
  const o = document.querySelector('.overlay:not([hidden])'); if (!o) return [];
  return [...o.querySelectorAll('button, input, select')].filter(el => el.offsetParent && !el.disabled && !el.classList.contains('slot-del'));
}
function navegarMenu(dir, nuevo, dt) {
  const lista = enfocables(); if (!lista.length) return;
  let i = lista.indexOf(document.activeElement);
  const mover = d => { document.documentElement.classList.add('foco-mando'); i = i < 0 ? 0 : (i + d + lista.length) % lista.length; lista[i].focus(); sfx('voz'); };
  // con repetición al mantener: primero .35 s, después cada .12 s
  const algo = dir.up || dir.down || dir.left || dir.right, recien = ['up', 'down', 'left', 'right'].some(k => dir[k] && !dirAntes[k]);
  repT = recien ? .35 : algo ? repT - dt : 0;
  const toca = recien || (algo && repT <= 0 && (repT = .12, true));
  if (toca) {
    const el = lista[i];
    if (el && el.tagName === 'SELECT' && (dir.left || dir.right)) {
      el.selectedIndex = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + (dir.right ? 1 : -1))); el.dispatchEvent(new Event('change'));
    } else if (el && el.type === 'range' && (dir.left || dir.right)) {
      el.value = Math.max(+el.min, Math.min(+el.max, +el.value + (dir.right ? 1 : -1) * (+el.step || .1)));
      el.dispatchEvent(new Event('input'));
    } else if (dir.up || dir.left) mover(-1); else if (dir.down || dir.right) mover(1);
  }
  if (nuevo(0)) { if (i < 0) mover(0); else if (lista[i].type !== 'range' && lista[i].tagName !== 'SELECT') lista[i].click(); }
  if (nuevo(1)) atras();
  if (nuevo(9) && state === 'pause') { if (controlesAbiertos()) cerrarControles(); if (diosAbierto()) cerrarDios(); togglePause(); }
}
function atras() {
  if (escucha) return cancelarEscucha();
  if (controlesAbiertos()) return cerrarControles();
  if (typeof diosAbierto === 'function' && diosAbierto()) return cerrarDios();
  if (state === 'pause') togglePause();
}
addEventListener('pointerdown', () => document.documentElement.classList.remove('foco-mando'));
addEventListener('mousemove', () => document.documentElement.classList.remove('foco-mando'));

/* ----- conexión ----- */
let avisoMando = null;
function avisar(texto) {
  if (!avisoMando) { avisoMando = document.createElement('div'); avisoMando.className = 'aviso-mando'; avisoMando.setAttribute('role', 'status'); document.body.append(avisoMando); }
  avisoMando.textContent = texto; avisoMando.classList.add('ve');
  clearTimeout(avisar.t); avisar.t = setTimeout(() => avisoMando.classList.remove('ve'), 2600);
}
let mandoCorriendo = false;
function bucleMando(now) {
  const dt = Math.min(.1, (now - (bucleMando.t || now)) / 1000); bucleMando.t = now;
  try { leerMando(dt); } catch (e) {}
  requestAnimationFrame(bucleMando);
}
addEventListener('gamepadconnected', e => {
  const id = e.gamepad.id;
  estiloPad = /054c|playstation|dualsense|dualshock/i.test(id) || /wireless controller/i.test(id) && !/xbox|045e/i.test(id) ? 'ps' : /057e|nintendo|pro controller/i.test(id) ? 'nin' : 'xbox';
  avisar('Mando conectado · ' + (estiloPad === 'ps' ? 'PlayStation' : estiloPad === 'nin' ? 'Nintendo' : 'Xbox / genérico'));
  dispositivo('mando'); ensureAudio();
  if (!mandoCorriendo) { mandoCorriendo = true; requestAnimationFrame(bucleMando); }
});
addEventListener('gamepaddisconnected', () => {
  if (!elegirPad()) { avisar('Mando desconectado'); dispositivo('teclado'); if (state === 'play') togglePause(); }
});

/* ----- pantalla de controles (en la pausa) ----- */
const panelCtl = document.getElementById('controles');
const controlesAbiertos = () => panelCtl && !panelCtl.hidden;
function abrirControles() {
  panelCtl.hidden = false; document.getElementById('pausaMenu').hidden = true;
  refrescarControles(); const b = panelCtl.querySelector('button'); if (b) b.focus();
}
function cerrarControles() {
  cancelarEscucha(); panelCtl.hidden = true; document.getElementById('pausaMenu').hidden = false;
  document.getElementById('btnControles').focus();
}
function refrescarControles() {
  if (!panelCtl) return;
  const t = panelCtl.querySelector('tbody'); t.textContent = '';
  for (const [a, nom] of ACCIONES) {
    const tr = document.createElement('tr'), th = document.createElement('th'); th.textContent = nom; tr.append(th);
    for (const tipo of ['teclado', 'mando']) {
      const td = document.createElement('td'), bt = document.createElement('button'); bt.className = 'ctl';
      const oye = escucha && escucha.a === a && escucha.tipo === tipo;
      if (tipo === 'mando' && ['left', 'right', 'up', 'down'].includes(a)) { bt.textContent = 'palanca / cruceta'; bt.disabled = true; }
      else {
        bt.textContent = oye ? (tipo === 'teclado' ? 'pulsá una tecla…' : 'pulsá un botón…')
          : tipo === 'teclado' ? ([...new Set(teclasDe(a).map(nombreTecla))].join(' · ') || '—') : (botonesDe(a).map(nombreBoton).join(' · ') || '—');
        bt.classList.toggle('oye', !!oye);
        bt.setAttribute('aria-label', `${nom}, ${tipo}: ${bt.textContent}. Elegir para cambiar`);
        bt.onclick = () => { escucha = { tipo, a, listo: false, t: setTimeout(cancelarEscucha, 7000) }; refrescarControles(); bt.focus(); };
      }
      td.append(bt); tr.append(td);
    }
    t.append(tr);
  }
  document.getElementById('btnVibra').textContent = 'Vibración: ' + (prefs.vibracion === false ? 'no' : 'sí');
}
function cancelarEscucha() {
  if (!escucha) return; clearTimeout(escucha.t);
  const a = escucha.a, tipo = escucha.tipo; escucha = null; refrescarControles();
  const b = [...panelCtl.querySelectorAll('tbody tr')][ACCIONES.findIndex(x => x[0] === a)];
  if (b) b.querySelectorAll('button')[tipo === 'teclado' ? 0 : 1].focus();
}
// una tecla o botón es de una sola acción: se saca de las demás
function asignarTecla(a, code) {
  prefs.teclas = prefs.teclas || {};
  for (const [x] of ACCIONES) if (x !== a && teclasDe(x).includes(code)) prefs.teclas[x] = teclasDe(x).filter(c => c !== code);
  prefs.teclas[a] = [code]; savePrefs(); armarKeymap(); actualizarAyuda(); sfx('ui'); cancelarEscucha();
}
function asignarBoton(a, i) {
  prefs.botones = prefs.botones || {};
  for (const x in BOTONES_DEF) if (x !== a && botonesDe(x).includes(i)) prefs.botones[x] = botonesDe(x).filter(n => n !== i);
  prefs.botones[a] = [i]; savePrefs(); actualizarAyuda(); sfx('ui'); cancelarEscucha();
}
// desde 06-input.js: si la pantalla de controles espera una tecla, se la queda
function esperandoTecla(e) {
  if (escucha && escucha.tipo === 'teclado') {
    e.preventDefault();
    if (e.code === 'Escape') cancelarEscucha();
    else if (!RESERVADAS.includes(e.code)) asignarTecla(escucha.a, e.code);
    return true;
  }
  if (diosAbierto() && e.code === 'Escape') { e.preventDefault(); cerrarDios(); return true; }
  if (controlesAbiertos() && e.code === 'Escape') { e.preventDefault(); if (escucha) cancelarEscucha(); else cerrarControles(); return true; }
  return false;
}
if (panelCtl) {
  document.getElementById('btnControles').onclick = abrirControles;
  document.getElementById('btnCtlVolver').onclick = cerrarControles;
  document.getElementById('btnCtlReset').onclick = () => { delete prefs.teclas; delete prefs.botones; savePrefs(); armarKeymap(); actualizarAyuda(); refrescarControles(); sfx('ui'); };
  document.getElementById('btnVibra').onclick = () => { prefs.vibracion = prefs.vibracion === false; savePrefs(); refrescarControles(); vibrar(.6, .4, 180); };
}
actualizarAyuda();
