;(function () {
  var errs = 0;
  try { var sm = null; for (var q = 0; q < __created.length; q++) { if (__created[q].className === 'slot-main') { sm = __created[q]; break; } } if (!sm) __print('no hay slot-main (' + __created.length + ' elementos creados)'); else sm.onclick(); } catch (e) { __print('ERR startGame: ' + e + (e && e.stack ? '\n' + e.stack.split('\n').slice(0, 4).join('\n') : '')); }
  if (window.__timers) { var ts = window.__timers; window.__timers = []; for (var i = 0; i < ts.length; i++) { try { ts[i](); } catch (e) {} } }
  var N = 300, tStep = 0, tDraw = 0;
  for (var i = 0; i < 60; i++) { try { dev.step(1 / 60); dev.dibujar(); } catch (e) { if (!errs++) __print('ERR warmup: ' + e + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')); } }
  var c0 = __cnt.calls;
  for (var i = 0; i < N; i++) {
    var a = __now(); try { dev.step(1 / 60); } catch (e) { if (!errs++) __print('ERR step: ' + e); } var b = __now();
    try { dev.dibujar(); } catch (e) { if (!errs++) __print('ERR render: ' + e + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')); } var c = __now();
    tStep += b - a; tDraw += c - b; }
  __print('motor=' + (typeof navigator !== 'undefined' && typeof process !== 'undefined' ? 'node ' + process.version : 'qjs') + '  step=' + (tStep / N).toFixed(3) + ' ms/cuadro  render(JS)=' + (tDraw / N).toFixed(3) + ' ms/cuadro  llamadas canvas/cuadro=' + Math.round((__cnt.calls - c0) / N) + '  errores=' + errs + '  sala=' + (window.dev && dev.cur ? dev.cur.key : '?'));
})();
