/* ---------- Compuertas de agua de los Arrozales ----------
   Prop de sala «compuertas» = «palanca-id col0,row0,col1,row1; …».
   Si la palanca con ese id está tirada (save.levers.includes(id)), los tiles W de la zona
   se vacían (agua drenada). Si no, siguen siendo W.
   Se aplica al entrar a la sala y cuando se tira la palanca en vivo.
   Diseño simple del plan (tabla 2.3): «compuertas que cambian el nivel del agua». */
function _parseCompuertas(s) {
  if (!s) return [];
  return s.split(/[;\n]/).map(t => t.trim()).filter(Boolean).map(t => {
    const [id, box] = t.split(/\s+/, 2); if (!id || !box) return null;
    const [x0, y0, x1, y1] = box.split(',').map(Number);
    if ([x0, y0, x1, y1].some(v => !Number.isFinite(v))) return null;
    return { id, x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) };
  }).filter(Boolean);
}

function _aplicarCompuertas(room, extraLever) {
  if (!room || !room.compuertas) return false;
  const cs = _parseCompuertas(room.compuertas);
  let cambio = false;
  const tirada = id => save.levers.includes(id) || id === extraLever;
  for (const c of cs) if (tirada(c.id)) {
    // vaciar agua
    for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) {
      if (room.grid[y] && room.grid[y][x] === 'W') { room.grid[y][x] = '.'; cambio = true; }
    }
    // la última fila del rect se vuelve piso sólido: así el jugador puede caminar sin caer al vacío
    const yPiso = c.y1;
    if (yPiso < room.grid.length) {
      for (let x = c.x0; x <= c.x1; x++) {
        if (room.grid[yPiso][x] === '.') { room.grid[yPiso][x] = '#'; cambio = true; }
      }
    }
  }
  if (cambio && room === cur && room.art) room.art.terrain = null;
  return cambio;
}

const _enterRoomCompuertas = (typeof enterRoom === 'function') ? enterRoom : null;
if (_enterRoomCompuertas) {
  enterRoom = function (k) { _enterRoomCompuertas(k); _aplicarCompuertas(cur); };
}
if (typeof pullLever === 'function') {
  const _pull = pullLever;
  pullLever = function (lv) {
    _pull(lv);
    if (_aplicarCompuertas(cur, lv.id)) {
      sfx('compuerta:abre'); shake = Math.max(shake, .4);
      showBanner('水', 'Compuerta', 'El agua baja: aparece un camino bajo el espejo.', 2.6);
    }
  };
}

Object.assign(LECTURAS, {
  'compuerta-cartel': { forma: 'cartel', kanji: '水', lineas: ['Un cartel pintado de azul, apoyado en una palanca de madera:', '«El agua del arrozal no es decoración. Tirá y escuchá: lo que suena abajo es una puerta que no se ve.»'] },
});
