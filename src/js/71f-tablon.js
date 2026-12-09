/* ---------- Tablón de misiones (F4, primer entregable) ----------
   Ocho misiones hardcoded, accesibles desde el menú de pausa → «Tablón». Cada una tiene requisito
   automático (contadores del juego: bestiario, mon, salas visitadas) y premio al cobrarla.
   Flujo: ofrecida → aceptada → cumple requisito → disponible para cobrar → cobrada (una vez).
   No hace falta hablar con un NPC para el MVP; el objetivo es que el jugador vea «cosas por hacer»
   sin salir del menú. Un puesto de guardia físico se puede atar después. */

const MISIONES = [
  { id: 'cazar-polillas', nombre: 'Cazar polillas de brasa', zona: 'Aldea quemada',
    desc: 'Mame perdió tres polillas de la ofrenda. Devolvele cuántas caigan.', req: { bestia: 'polilla', n: 3 },
    premio: { mon: 60, omamori: 'raiz' } },
  { id: 'cazar-kodama', nombre: 'Silenciar los kodama', zona: 'Bosque de bambú',
    desc: 'Los peregrinos no pueden dormir. Callá a cuatro kodama.', req: { bestia: 'kodama', n: 4 },
    premio: { mon: 90 } },
  { id: 'cazar-murcielagos', nombre: 'Limpieza del pozo', zona: 'Cuevas del pozo',
    desc: 'Los murciélagos no dejan recoger agua. Tirale la mano a seis.', req: { bestia: 'murcielago', n: 6 },
    premio: { mon: 120, omamori: 'lotus' } },
  { id: 'mon-aldeana', nombre: 'Un ladrillo para el altar', zona: 'Aldea quemada',
    desc: 'Una viuda pide 200 mon para rehacer el altar. Mostrale que los juntaste.', req: { mon: 200 },
    premio: { mon: 0, omamori: 'onigiri' } },
  { id: 'visitar-paso', nombre: 'Noticias del paso', zona: 'Paso nevado',
    desc: 'Alguien pregunta si el paso sigue cerrado. Entrá hasta donde se pueda.', req: { visita: 'paso-01' },
    premio: { mon: 80 } },
  { id: 'cazar-saru', nombre: 'Un gorro perdido', zona: 'Bosque de bambú',
    desc: 'Un mono te robó el gorro de un peregrino. Perseguí tres saru.', req: { bestia: 'saru', n: 3 },
    premio: { mon: 70 } },
  { id: 'cazar-langostas', nombre: 'Plaga en el arrozal', zona: 'Arrozales anegados',
    desc: 'Las langostas comen el arroz. Cortale el salto a cinco.', req: { bestia: 'langosta', n: 5 },
    premio: { mon: 100 } },
  { id: 'cazar-shinobi', nombre: 'Humo que no asusta', zona: 'Bosque de bambú',
    desc: 'Dos shinobi usan el bosque como escondite. Encontralos.', req: { bestia: 'shinobi', n: 2 },
    premio: { mon: 150, omamori: 'sombra-plus' } },
];

function _misionEstado(m) {
  const s = (save.misiones ||= {})[m.id] || 'ofrecida';
  if (s === 'cobrada' || s === 'completa') return s;
  if (s === 'aceptada') {
    const ok = _misionCumple(m); return ok ? 'completa' : 'aceptada';
  }
  return 'ofrecida';
}
function _misionCumple(m) {
  const r = m.req;
  if (r.bestia) return ((save.bestiario || {})[r.bestia] || { c: 0 }).c >= r.n;
  if (r.mon) return (save.mon || 0) >= r.mon;
  if (r.visita) return (save.visited || []).includes(r.visita);
  return false;
}
function _misionProgreso(m) {
  const r = m.req;
  if (r.bestia) return ((save.bestiario || {})[r.bestia] || { c: 0 }).c + '/' + r.n;
  if (r.mon) return (save.mon || 0) + '/' + r.mon;
  if (r.visita) return (save.visited || []).includes(r.visita) ? '✓' : '—';
  return '';
}
function _misionAceptar(m) {
  save.misiones[m.id] = 'aceptada'; writeSave(); sfx('ui');
}
function _misionCobrar(m) {
  if (_misionEstado(m) !== 'completa') return;
  save.misiones[m.id] = 'cobrada';
  save.mon = (save.mon || 0) + (m.premio.mon || 0);
  if (m.premio.omamori && typeof darOmamori === 'function') darOmamori(m.premio.omamori);
  writeSave(); sfx('mon');
  showBanner('札', 'Tablón', 'Cobraste: +' + (m.premio.mon || 0) + ' mon' + (m.premio.omamori ? ' y un omamori' : '') + '.', 2.8);
}

/* Montar botón «Tablón» en el menú de pausa */
(function () {
  const stage = document.getElementById('stage'), pausaMenu = document.querySelector('#pausaMenu .menu');
  if (!stage || !pausaMenu) return;
  const caja = document.createElement('div');
  caja.className = 'overlay'; caja.id = 'ovTablon'; caja.hidden = true;
  caja.innerHTML = '<div style="max-width:min(680px,94vw);max-height:100%"><h2 class="logo" style="font-size:2rem!important;margin:0">Tablón del puesto</h2><div class="flourish" aria-hidden="true"><span></span></div><div id="tablonCuerpo" style="text-align:left;font-size:.9rem;line-height:1.4;max-height:60vh;overflow:auto;padding:0 .4em"></div><div class="menu" style="margin-top:.6em"><button class="menu-item" id="btnTablonVolver">Volver</button></div></div>';
  stage.appendChild(caja); if (typeof ov !== 'undefined') ov.tablon = caja;
  const btn = document.createElement('button'); btn.className = 'menu-item'; btn.id = 'btnTablon'; btn.textContent = 'Tablón';
  const antes = document.getElementById('btnLibreta') || document.getElementById('btnControles') || document.getElementById('btnCronica');
  pausaMenu.insertBefore(btn, antes || null);
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function rebuild() {
    let html = '<table style="width:100%;border-collapse:collapse">';
    for (const m of MISIONES) {
      const est = _misionEstado(m);
      const prog = est !== 'ofrecida' ? _misionProgreso(m) : '—';
      const estTxt = { ofrecida: 'Ofrecida', aceptada: 'En curso', completa: 'Completa', cobrada: 'Cobrada' }[est];
      const color = { ofrecida: '#c8b898', aceptada: '#efc06a', completa: '#7fd68a', cobrada: '#6a6a6a' }[est];
      let boton = '';
      if (est === 'ofrecida') boton = `<button class="menu-item" data-aceptar="${m.id}" style="padding:.2em .6em;font-size:.75em">Aceptar</button>`;
      else if (est === 'completa') boton = `<button class="menu-item" data-cobrar="${m.id}" style="padding:.2em .6em;font-size:.75em">Cobrar</button>`;
      const premio = (m.premio.mon ? m.premio.mon + ' mon' : '') + (m.premio.omamori ? (m.premio.mon ? ' + ' : '') + 'omamori «' + (OMAMORI[m.premio.omamori]?.nombre || m.premio.omamori) + '»' : '');
      html += `<tr style="border-bottom:1px solid rgba(239,230,210,.14)">
        <td style="padding:.4em;vertical-align:top">
          <b>${esc(m.nombre)}</b> <span style="opacity:.6;font-size:.8em">(${esc(m.zona)})</span><br>
          <span style="opacity:.75;font-size:.85em">${esc(m.desc)}</span><br>
          <span style="opacity:.6;font-size:.8em">Premio: ${esc(premio)}</span>
        </td>
        <td style="padding:.4em;vertical-align:top;text-align:right;white-space:nowrap">
          <span style="color:${color};font-size:.85em">${estTxt}</span><br>
          <span style="opacity:.75;font-size:.8em">${esc(prog)}</span><br>
          ${boton}
        </td>
      </tr>`;
    }
    html += '</table>';
    document.getElementById('tablonCuerpo').innerHTML = html;
    document.querySelectorAll('[data-aceptar]').forEach(b => b.onclick = () => { _misionAceptar(MISIONES.find(mm => mm.id === b.dataset.aceptar)); rebuild(); });
    document.querySelectorAll('[data-cobrar]').forEach(b => b.onclick = () => { _misionCobrar(MISIONES.find(mm => mm.id === b.dataset.cobrar)); rebuild(); });
  }
  btn.onclick = () => { rebuild(); show('tablon'); document.getElementById('btnTablonVolver').focus(); };
  document.getElementById('btnTablonVolver').onclick = () => show('pause');
})();
