// Hornea el arte (terreno + 4 capas) de las 231 salas a PNG, una sala a la vez y liberando entre salas (si no, 231 × 5
// superficies de Cairo mataban el proceso por OOM).  Uso: `./r36s --root game --dev --bake --save <salida>`.
(function () {
  var keys = Object.keys(dev.rooms), out = { VW: 0, VH: 0, rooms: {} }, dir = __save_dir() + '/art';
  var i = 0, fase = 0, waited = 0, curK = null, errs = 0, t0 = __now();
  __mkdir(dir); __print('horneando ' + keys.length + ' salas en ' + dir);
  window.__congelado = true;   // detiene la lógica del juego: nada de enemigos ni física mientras horneamos
  window.__sinCartel = true;   // el cartel de la sala cambiaría de posición entre cuadros
  function drainPix() { if (typeof pixCola === 'undefined') return; var g = 0; while (pixCola.length && g++ < 400) pixTick(5000); }
  function frame() {
    if (fase === 0) {
      if (i >= keys.length) {
        __file_write('art/manifest.json', JSON.stringify(out));
        __print('listo: ' + Object.keys(out.rooms).length + '/' + keys.length + ' salas en ' + ((__now() - t0) / 1000).toFixed(0) + ' s' + (errs ? ' (' + errs + ' sin arte)' : ''));
        __quit(); return;
      }
      curK = keys[i]; try { dev.ir(curK, 40, 40); dev.dibujar(); } catch (e) { __print('ir falló: ' + curK + ' - ' + e); errs++; i++; fase = 0; }
      if (curK) { fase = 1; waited = 0; }
    } else if (fase === 1) {   // deja que carguen las pinturas (Image.onload fires en el próximo tick) y que el pixelado haga su primera pasada
      if (++waited >= 4) { try { dev.dibujar(); } catch (e) {} drainPix(); fase = 2; }
    } else if (fase === 2) {
      var A = dev.cur && dev.cur.art;
      if (A && A.terrain) {
        var cam = dev.camara(); out.VW = cam.w; out.VH = cam.h;
        var e = { W: dev.cur.w, H: dev.cur.h, layers: {} };
        __cv_png(A.terrain._cv, dir + '/' + curK + '-t.png');
        ['far', 'back', 'mid', 'fg'].forEach(function (nm) { var L = A[nm]; if (L && L.c) { __cv_png(L.c._cv, dir + '/' + curK + '-' + nm + '.png'); e.layers[nm] = { f: L.f, R: L.R }; } });
        out.rooms[curK] = e;
      } else { __print('sin arte: ' + curK); errs++; }
      if (dev.rooms[curK]) dev.rooms[curK].art = null;   // libera las superficies de Cairo de esta sala (QJS se encarga del refcount)
      if (dev.cur) dev.cur.art = null;
      i++;
      if (typeof __gc === 'function') __gc();   // por si QJS no colecta solo
      if (i % 20 === 0 || i === keys.length) __print('  ' + i + '/' + keys.length + '  (' + ((__now() - t0) / 1000).toFixed(0) + ' s)');
      fase = 0;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
