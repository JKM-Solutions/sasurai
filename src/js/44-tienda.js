/* ---------- Tiendas ----------
   Cada vendedor registra su tienda por datos:
     TIENDAS.kosuke = {
       vendedor: 'kosuke',                  // id de NPCS (sello y nombre del panel)
       titulo: 'El baúl de Kōsuke',
       articulos: [
         { id, nombre, kanji, precio, desc,
           hay() → bool,                     // opcional: si está a la venta (lo agotado no se muestra)
           dar(),                            // lo que pasa al comprar (se guarda la partida después)
           *despues(E) },                    // opcional: escena tras comprar (cierra el panel y lo reabre)
       ],
       *vacia(E) },                          // opcional: qué dice cuando no le queda nada
   Desde una charla: yield* abrirTienda(E, 'kosuke'). ↑/↓ elige, saltar compra, tajo o impulso cierra. */
const TIENDAS = {};
const precioDe = a => Math.max(1, Math.ceil((om('kitsune') ? Math.ceil(a.precio * .75) : a.precio) * mundo('precio', 1) * (typeof ECON !== 'undefined' ? ECON.precios : 1)));   // mundo('precio'): las decisiones lo suben o lo bajan (67-mundo.js)   // cola de zorro (50-objetos.js)

function* abrirTienda(E, id) {
  const def = TIENDAS[id];
  for (;;) {
    if (!def.articulos.some(a => !a.hay || a.hay())) { if (def.vacia) yield* def.vacia(E); return; }
    const art = yield E.tienda(id);
    if (!art) return;
    yield* art.despues(E);
  }
}
// paso de escena: el panel de la tienda. Devuelve el artículo comprado si tiene escena «despues», o null al cerrar.
E.tienda = function (id) {
  const def = TIENDAS[id];
  ESC.tienda = { def, sel: 0, t: 0, msg: '', msgT: 0, ok: false };
  const w = espera(dt => {
    const T = ESC.tienda; T.t += dt; T.msgT = Math.max(0, T.msgT - dt);
    const lista = def.articulos.filter(a => !a.hay || a.hay());
    if (!lista.length) { ESC.tienda = null; w.valor = null; return true; }
    T.sel = Math.min(T.sel, lista.length - 1);
    if (pressed.up) { T.sel = (T.sel + lista.length - 1) % lista.length; sfx('voz'); }
    if (pressed.down) { T.sel = (T.sel + 1) % lista.length; sfx('voz'); }
    if (T.t < .2) return false;
    if (pressed.attack || pressed.dash) { ESC.tienda = null; w.valor = null; sfx('ui'); return true; }
    if (!pressed.jump) return false;
    const a = lista[T.sel];
    if ((save.mon || 0) < precioDe(a)) { T.msg = 'No te alcanza.'; T.msgT = 1.4; T.ok = false; sfx('nop'); return false; }
    save.mon -= precioDe(a); a.dar(); writeSave(); sfx('bolsa');
    T.msg = `Compraste: ${a.nombre}.`; T.msgT = 1.6; T.ok = true;
    if (a.despues) { ESC.tienda = null; w.valor = a; return true; }
    return false;
  });
  return w;
};

function drawTienda(g, sw, sh, t) {
  const T = ESC.tienda, def = T.def, vend = NPCS[def.vendedor] || {};
  const lista = def.articulos.filter(a => !a.hay || a.hay());
  const bw = Math.min(sw - 24, 520), filas = lista.length, bh = 70 + filas * 24 + 46;
  const x0 = (sw - bw) / 2, y0 = Math.max(10, (sh - bh) / 2 - 8);
  const a = Math.min(1, T.t / .2);
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(3,3,8,.55)'; g.fillRect(0, 0, sw, sh);
  // papel
  g.fillStyle = '#e9dfc6'; g.fillRect(x0, y0, bw, bh);
  g.fillStyle = 'rgba(120,90,50,.08)'; for (let y = y0 + 3; y < y0 + bh; y += 5) g.fillRect(x0, y, bw, 1);
  g.strokeStyle = 'rgba(30,20,14,.6)'; g.lineWidth = 1; g.strokeRect(x0 + 4.5, y0 + 4.5, bw - 9, bh - 9);
  g.fillStyle = '#1c140e'; g.fillRect(x0 - 4, y0 - 3, bw + 8, 5); g.fillRect(x0 - 4, y0 + bh - 2, bw + 8, 5);   // varillas del pergamino
  // encabezado: sello del vendedor, título y mon
  g.fillStyle = vend.color || C.shu; g.save(); g.translate(x0 + 30, y0 + 30); g.rotate(-.06); g.fillRect(-15, -15, 30, 30);
  g.fillStyle = '#f4ecd8'; g.font = `700 17px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(vend.kanji || '商', 0, 1); g.restore();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#1c140e'; g.font = `700 16px ${SERIF}`; g.fillText(def.titulo, x0 + 54, y0 + 28);
  g.fillStyle = 'rgba(28,20,14,.6)'; g.font = `400 11px ${SANS}`; g.fillText(vend.nombre ? 'Atiende ' + vend.nombre : '', x0 + 54, y0 + 43);
  moneda(g, x0 + bw - 70, y0 + 27, 5, .3, false);
  g.fillStyle = '#1c140e'; g.font = `700 14px ${SERIF}`; g.textAlign = 'left'; g.fillText(String(save.mon || 0), x0 + bw - 60, y0 + 32);
  g.fillStyle = 'rgba(28,20,14,.35)'; g.fillRect(x0 + 14, y0 + 54, bw - 28, 1);
  // artículos
  lista.forEach((art, i) => {
    const y = y0 + 64 + i * 24, on = i === T.sel, alcanza = (save.mon || 0) >= precioDe(art);
    if (on) { g.fillStyle = 'rgba(200,56,42,.13)'; g.fillRect(x0 + 10, y - 2, bw - 20, 22); g.fillStyle = C.shu; g.fillRect(x0 + 10, y - 2, 3, 22); }
    g.fillStyle = on ? '#8a1e14' : '#3a2a1e'; g.font = `700 14px ${SERIF}`; g.textAlign = 'center'; g.fillText(art.kanji, x0 + 30, y + 14);
    g.textAlign = 'left'; g.fillStyle = '#1c140e'; g.font = `${on ? 700 : 500} 13px ${SANS}`; g.fillText(art.nombre, x0 + 46, y + 13);
    g.textAlign = 'right'; g.fillStyle = alcanza ? '#1c140e' : 'rgba(140,40,30,.8)'; g.font = `700 13px ${SERIF}`; g.fillText(String(precioDe(art)), x0 + bw - 28, y + 13);
    moneda(g, x0 + bw - 20, y + 9, 3.4, .3, false);
  });
  // descripción y ayuda
  const sel = lista[T.sel], yd = y0 + 64 + filas * 24 + 6;
  g.fillStyle = 'rgba(28,20,14,.35)'; g.fillRect(x0 + 14, yd - 4, bw - 28, 1);
  g.textAlign = 'left';
  if (T.msgT > 0) { g.fillStyle = T.ok ? '#2a5a2a' : '#8a1e14'; g.font = `700 12px ${SANS}`; g.fillText(T.msg, x0 + 18, yd + 13); }
  else if (sel) { g.fillStyle = '#3a2a1e'; g.font = `italic 400 12px ${SERIF}`; const l = lineasTexto(g, sel.desc, bw - 36); l.slice(0, 2).forEach((s, k) => g.fillText(s, x0 + 18, yd + 13 + k * 15)); }
  const touch = document.documentElement.classList.contains('touch');
  g.fillStyle = 'rgba(28,20,14,.55)'; g.font = `400 10px ${SANS}`; g.textAlign = 'center';
  g.fillText(touch ? '▲▼ elegir  ·  Saltar: comprar  ·  Tajo: salir' : `${tecla('up')}${tecla('down')} elegir  ·  ${tecla('jump')}: comprar  ·  ${tecla('attack')}: salir`, x0 + bw / 2, y0 + bh - 10);
  g.restore(); g.textAlign = 'left';
}
