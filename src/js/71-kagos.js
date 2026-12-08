/* ---------- Kagos (palanquines, viaje rápido F4) ----------
   Tile «Z» marca una estación de kago. La primera vez que apretás ↑ sobre ella:
   - Se guarda en save.kagos (lista {sala, x, y, nombre}).
   Las siguientes veces, ↑ sobre un kago activado abre un menú chico: cruceta recorre, ↑ elige.
   Mientras el menú está abierto, el ronin se congela (state='kago'). Esc o abajo lo cierra.
   Los kagos NO cobran mon todavía (como el primer uso del Stag en HK): el precio puede meterse
   más tarde con una prop de sala «kago-nombre». */
window.__kagoMenu = null;

const _enterRoomKago = (typeof enterRoom === 'function') ? enterRoom : null;
if (_enterRoomKago) {
  enterRoom = function (k) {
    _enterRoomKago(k);
    const r = cur, lista = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (r.grid[y][x] === 'Z') {
      lista.push({ col: x, fila: y, cx: x * TILE + 8, cy: y * TILE + 8 });
    }
    r._kagos = lista;
  };
}

function _kagoCerca() {
  if (!cur || !cur._kagos) return null;
  for (const k of cur._kagos) {
    if (Math.hypot((p.x + p.w / 2) - k.cx, (p.y + p.h / 2) - k.cy) < 14) return k;
  }
  return null;
}
function _kagoId(sala, col, fila) { return sala + ':' + col + ',' + fila; }
function _kagoNombre(k, sala) {
  const r = rooms[sala]; if (!r) return sala;
  const prop = r.kagoNombre; if (prop) return prop;
  return r.zone + ' — ' + (r.name || sala);
}

const _updatePlayerKago = updatePlayer;
updatePlayer = function (dt) {
  if (window.__kagoMenu) {
    const m = window.__kagoMenu;
    const edges = { up: keys.up && !m._ue, down: keys.down && !m._de, jump: keys.jump && !m._je, cancel: (keys.attack && !m._ae) };
    m._ue = keys.up; m._de = keys.down; m._je = keys.jump; m._ae = keys.attack;
    if (edges.up && m.idx > 0) { m.idx--; sfx('ui'); }
    else if (edges.down && m.idx < m.lista.length - 1) { m.idx++; sfx('ui'); }
    else if (edges.jump) {
      const dest = m.lista[m.idx];
      window.__kagoMenu = null; state = 'play';
      enterRoom(dest.sala); p.x = dest.x; p.y = dest.y; p.vx = p.vy = 0; snapScarf(); snapCam();
      sfx('kago:vuela'); fade = .6;
      return;
    } else if (edges.cancel) { window.__kagoMenu = null; state = 'play'; sfx('ui'); }
    return;   // no simular física mientras el menú está abierto
  }
  _updatePlayerKago(dt);
  // interacción: apretar ↑ sobre un kago (edge-trigger: funciona con el bot que setea keys directo)
  const upEdge = keys.up && !p._kagoUpWas;
  p._kagoUpWas = keys.up;
  if (state === 'play' && !escena && upEdge && p.onGround) {
    const k = _kagoCerca();
    if (k) {
      save.kagos = save.kagos || [];
      const id = _kagoId(cur.key, k.col, k.fila);
      const ya = save.kagos.find(q => q.id === id);
      if (!ya) {
        save.kagos.push({ id, sala: cur.key, x: k.cx - p.w / 2, y: k.cy - p.h + 4 });
        writeSave();
        showBanner('駕', 'Kago', 'Una estación de palanquines. Volverás acá.', 2.6);
        sfx('kago:activa');
      } else if (save.kagos.length > 1) {
        state = 'kago';
        window.__kagoMenu = { lista: save.kagos.filter(q => q.id !== id), idx: 0 };
      } else {
        showBanner('駕', 'Kago', 'Es el único que conocés. Buscá otros para viajar entre ellos.', 2.6);
      }
    }
  }
};

/* Dibujo del tile Z (plataforma del kago, antes de abordar) */
function _kagoTile(g, X, Y, rnd) {
  g.fillStyle = '#5a3a24'; g.fillRect(X + 1, Y + TILE - 3, TILE - 2, 3);
  g.strokeStyle = '#2a1a10'; g.lineWidth = .6;
  g.beginPath(); g.moveTo(X + 3, Y + TILE - 3); g.lineTo(X + 3, Y + TILE - 9); g.moveTo(X + TILE - 4, Y + TILE - 3); g.lineTo(X + TILE - 4, Y + TILE - 9); g.stroke();
  g.fillStyle = '#c8382a'; g.fillRect(X + 2, Y + TILE - 10, TILE - 4, 2);
  g.fillStyle = '#d8a445'; g.beginPath(); g.moveTo(X + 1, Y + TILE - 10); g.lineTo(X + TILE / 2, Y + TILE - 14); g.lineTo(X + TILE - 1, Y + TILE - 10); g.closePath(); g.fill();
}
window.TILE_DRAWERS = window.TILE_DRAWERS || {};
window.TILE_DRAWERS.Z = _kagoTile;

function drawKagoHUD(g) {
  const m = window.__kagoMenu; if (!m) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const W0 = Math.min(360, cv.width - 40), H0 = Math.min(220, cv.height - 80);
  const X0 = (cv.width - W0) / 2, Y0 = (cv.height - H0) / 2;
  g.fillStyle = 'rgba(14,16,30,.92)'; g.fillRect(X0, Y0, W0, H0);
  g.strokeStyle = '#c8382a'; g.lineWidth = 1.2; g.strokeRect(X0 + .5, Y0 + .5, W0 - 1, H0 - 1);
  g.fillStyle = '#efe6d2'; g.textAlign = 'center'; g.textBaseline = 'top';
  g.font = '18px ' + SERIF; g.fillText('駕 Kago', X0 + W0 / 2, Y0 + 14);
  g.font = '12px ' + SANS; g.fillStyle = '#c8b898'; g.fillText('↑↓ elegís · Z viajás · X volvés', X0 + W0 / 2, Y0 + 38);
  g.textAlign = 'left'; g.font = '13px ' + SERIF;
  for (let i = 0; i < m.lista.length; i++) {
    const y = Y0 + 70 + i * 22;
    if (i === m.idx) { g.fillStyle = '#c8382a'; g.fillRect(X0 + 16, y - 2, W0 - 32, 20); }
    g.fillStyle = '#efe6d2'; g.fillText(_kagoNombre(m.lista[i], m.lista[i].sala), X0 + 24, y);
  }
  g.restore();
}
