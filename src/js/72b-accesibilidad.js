/* ---------- Accesibilidad (F7) ----------
   prefs.a11y = {
     danoReducido: boolean,   // enemigos y peligros te quitan la mitad de HP
     contrasteAlto: boolean,  // outline del jugador + enemigos + peligros (border oscuro)
     sinParpadeos: boolean,   // apaga flashes y strobe
   }
   Botón «♿ Accesibilidad» en el menú de pausa que cicla 3 toggles. Persiste en prefs. */

prefs.a11y = prefs.a11y || { danoReducido: false, contrasteAlto: false, sinParpadeos: false };

/* Daño reducido: hook en hurtPlayer para devolver una máscara cada 2 golpes */
if (typeof hurtPlayer === 'function') {
  const _hp = hurtPlayer;
  let _a11yAlt = 0;
  hurtPlayer = function (fromX) {
    if (prefs.a11y && prefs.a11y.danoReducido) {
      _a11yAlt = (_a11yAlt + 1) % 2;
      if (_a11yAlt === 1) {
        // mitad: solo knockback + inv, no HP
        p.inv = 1.3; p.knockT = 0.14; p.dashT = 0;
        const d = Math.sign(p.x + p.w / 2 - fromX) || -p.face;
        p.vx = d * 110; p.vy = -140; shake = 0.18; sfx('bloqueo');
        return;
      }
    }
    _hp(fromX);
  };
}

/* Sin parpadeos: intercepta flashT, _flashRojo y el claro del inv */
function _parpadeoPermitido() { return !prefs.a11y || !prefs.a11y.sinParpadeos; }
// flashT y _flashRojo son globales que algunos módulos setean con Math.max. Capeamos en el bucle:
const _step = typeof step === 'function' ? step : null;
if (_step) {
  step = function (dt) {
    _step(dt);
    if (!_parpadeoPermitido()) {
      if (typeof flashT !== 'undefined' && flashT > 0) flashT = 0;
      if (window._flashRojo > .05) window._flashRojo = .05;
    }
  };
}

/* Contraste alto: overlay sobre drawPlayer y enemigos */
const _drawPlayer_a11y = drawPlayer;
drawPlayer = function (g, t) {
  _drawPlayer_a11y(g, t);
  if (!prefs.a11y || !prefs.a11y.contrasteAlto) return;
  // outline negro grueso alrededor del sprite del ronin
  g.save(); g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
  g.strokeStyle = '#000'; g.lineWidth = 1.2;
  g.strokeRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2);
  g.restore();
};

/* Botón «Accesibilidad» en el menú de pausa */
(function () {
  const stage = document.getElementById('stage'), pausaMenu = document.querySelector('#pausaMenu .menu');
  if (!stage || !pausaMenu) return;
  const caja = document.createElement('div');
  caja.className = 'overlay'; caja.id = 'ovA11y'; caja.hidden = true;
  caja.innerHTML = `<div style="max-width:min(520px,92vw)"><h2 class="logo" style="font-size:1.8rem!important;margin:0">Accesibilidad</h2><div class="flourish" aria-hidden="true"><span></span></div>
    <div id="a11yCuerpo" style="text-align:left;font-size:.95rem;line-height:1.5"></div>
    <div class="menu" style="margin-top:.6em"><button class="menu-item" id="btnA11yVolver">Volver</button></div></div>`;
  stage.appendChild(caja); if (typeof ov !== 'undefined') ov.a11y = caja;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnA11y'; btn.textContent = '♿ Accesibilidad';
  const antes = document.getElementById('btnEscuela') || document.getElementById('btnSkin');
  pausaMenu.insertBefore(btn, antes || null);
  function render() {
    const a = prefs.a11y;
    document.getElementById('a11yCuerpo').innerHTML = `
      <label style="display:flex;align-items:center;gap:.8em;padding:.4em 0">
        <input type="checkbox" id="a11y-dano" ${a.danoReducido ? 'checked' : ''}>
        <span><b>Daño reducido</b><br><small style="opacity:.7">Un golpe de cada dos no te quita máscara (solo te empuja).</small></span>
      </label>
      <label style="display:flex;align-items:center;gap:.8em;padding:.4em 0">
        <input type="checkbox" id="a11y-cont" ${a.contrasteAlto ? 'checked' : ''}>
        <span><b>Contraste alto</b><br><small style="opacity:.7">Dibuja un borde oscuro alrededor del ronin para verlo mejor sobre el fondo.</small></span>
      </label>
      <label style="display:flex;align-items:center;gap:.8em;padding:.4em 0">
        <input type="checkbox" id="a11y-flash" ${a.sinParpadeos ? 'checked' : ''}>
        <span><b>Sin parpadeos</b><br><small style="opacity:.7">Apaga los destellos de pantalla (flash blanco, flash rojo del remate).</small></span>
      </label>`;
    document.getElementById('a11y-dano').onchange  = e => { a.danoReducido = e.target.checked; savePrefs(); };
    document.getElementById('a11y-cont').onchange  = e => { a.contrasteAlto = e.target.checked; savePrefs(); };
    document.getElementById('a11y-flash').onchange = e => { a.sinParpadeos = e.target.checked; savePrefs(); };
  }
  btn.onclick = () => { render(); show('a11y'); document.getElementById('btnA11yVolver').focus(); };
  document.getElementById('btnA11yVolver').onclick = () => show('pause');
})();
