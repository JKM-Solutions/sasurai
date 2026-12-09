/* ---------- Libreta de Mame: bestiario (F4) ----------
   Al matar un enemigo se registra en save.bestiario = { [id]: { c: cantidad, visto: 1 } }.
   El id se arma según el tipo:
     bestias → BESTIAS key (arquero, kasa, kappa…)
     ashi    → 'ashi'  (ashigaru lancero)
     oni     → 'onibi' (fuego fatuo)
     jefe    → 'jefe:' + id   (capitan, madre-onibi…)
   El menú de pausa gana un botón «Libreta» que abre un overlay DOM con la lista. Cada entrada muestra
   kanji, nombre, zona (si hay) y veces caídos. Completar cada zona otorga el amuleto «libreta-mame»
   (futuro: ahora sólo persiste el contador). */

const BEST_NOMBRES = {
  ashi:   { nombre: 'Ashigaru lancero', kanji: '足軽', zona: 'Aldea quemada' },
  onibi:  { nombre: 'Onibi (fuego fatuo)', kanji: '鬼火', zona: 'Aldea quemada' },
};

function _bestId(e) {
  if (e.kind === 'ashi') return 'ashi';
  if (e.kind === 'oni' || e.kind === 'onibi') return 'onibi';
  if (e.kind === 'jefe') return 'jefe:' + (e.id || '?');
  if (e.kind === 'bestia') return e.id;
  return e.kind || '?';
}

function _registrarCaida(e) {
  if (!e || e.invocado) return;   // los refuerzos invocados no cuentan (alarma, jefes)
  save.bestiario = save.bestiario || {};
  const id = _bestId(e);
  const q = save.bestiario[id] = save.bestiario[id] || { c: 0, visto: 1 };
  q.c++; q.visto = 1;
}

if (typeof damageEnemy === 'function') {
  const _dmg = damageEnemy;
  damageEnemy = function (e, dir, aim) {
    const estabaVivo = e && e.alive;
    _dmg(e, dir, aim);
    if (estabaVivo && e && e.hp <= 0) _registrarCaida(e);
  };
}

/* Datos del bestiario para el overlay */
function _entradasBestiario() {
  const out = [];
  const b = save.bestiario || {};
  for (const id in b) {
    const q = b[id];
    const d = (typeof BESTIAS !== 'undefined' && BESTIAS[id]) || BEST_NOMBRES[id] || (id.startsWith('jefe:') && typeof JEFES !== 'undefined' && JEFES[id.slice(5)]) || null;
    out.push({
      id,
      c: q.c,
      nombre: d ? (d.nombre || id) : id,
      kanji: d ? (d.kanji || '?') : '?',
      zona: (d && d.zona) || (id.startsWith('jefe:') ? 'Jefe' : ''),
      jefe: id.startsWith('jefe:'),
    });
  }
  out.sort((a, b) => a.jefe - b.jefe || (a.zona || '').localeCompare(b.zona || '') || a.nombre.localeCompare(b.nombre));
  return out;
}

/* Montar botón «Libreta» en el menú de pausa (DOM, como la Crónica en 67-mundo.js) */
(function () {
  const stage = document.getElementById('stage'), pausaMenu = document.querySelector('#pausaMenu .menu');
  if (!stage || !pausaMenu) return;
  const caja = document.createElement('div');
  caja.className = 'overlay'; caja.id = 'ovLibreta'; caja.hidden = true;
  caja.innerHTML = '<div style="max-width:min(640px,92vw);max-height:100%"><h2 class="logo" style="font-size:2rem!important;margin:0">Libreta de Mame</h2><div class="flourish" aria-hidden="true"><span></span></div><div id="libretaCuerpo" style="text-align:left;font-size:.9rem;line-height:1.4;max-height:60vh;overflow:auto;padding:0 .4em"></div><div class="menu" style="margin-top:.6em"><button class="menu-item" id="btnLibretaVolver">Volver</button></div></div>';
  stage.appendChild(caja); if (typeof ov !== 'undefined') ov.libreta = caja;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnLibreta'; btn.textContent = 'Libreta';
  // insertarla antes de los Controles (o al final si no existe)
  const btnCtl = document.getElementById('btnControles') || document.getElementById('btnCronica');
  pausaMenu.insertBefore(btn, btnCtl || null);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  btn.onclick = () => {
    const entradas = _entradasBestiario();
    let html = '';
    if (!entradas.length) html = '<p style="opacity:.7">Todavía no anotaste ninguna criatura. Cazá, y Mame las va a dibujar acá.</p>';
    else {
      html = '<table style="width:100%;border-collapse:collapse"><tbody>';
      for (const e of entradas) {
        html += `<tr style="border-bottom:1px solid rgba(239,230,210,.14)">
          <td style="padding:.35em .4em;font-size:1.2em;width:2em">${esc(e.kanji)}</td>
          <td style="padding:.35em .4em"><b>${esc(e.nombre)}</b><br><span style="opacity:.65;font-size:.8em">${esc(e.zona || '—')}</span></td>
          <td style="padding:.35em .4em;text-align:right;font-variant-numeric:tabular-nums">×${e.c}</td>
        </tr>`;
      }
      html += '</tbody></table>';
      html += `<p style="opacity:.7;margin-top:.8em">Total: ${entradas.length} especies, ${entradas.reduce((s, e) => s + e.c, 0)} caídas.</p>`;
    }
    document.getElementById('libretaCuerpo').innerHTML = html;
    show('libreta'); document.getElementById('btnLibretaVolver').focus();
  };
  document.getElementById('btnLibretaVolver').onclick = () => show('pause');
})();
