// Jugador automático para medir el equilibrio de los jefes. Se inyecta con ?dev; corre la simulación sin dibujar.
window.__bot = (() => {
  const D = dev, K = D.keys, P = D.pressed, p = D.p;
  let saltoF = 0, R = null, trabado = 0, tLejos = 0;
  const nuevo = () => ({ t: 0, golpes: 0, recibidos: 0, por: {}, vueltas: [], tVuelta: 0, recV: 0, golV: 0, hp0: p.hp, ehp0: null, subidas: 0 });
  const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function fuente(e) {
    if (D.respawnT > 0) return 'pinchos/agua';
    const pc = { x: p.x - 3, y: p.y - 3, w: p.w + 6, h: p.h + 6 };
    if (e.golpe && ov(pc, e.golpe)) return 'golpe:' + (e.mov ? e.mov.n : e.st);
    if (e.ondas && e.ondas.some(o => ov(pc, o))) return 'ondas:' + (e.mov ? e.mov.n : e.st);
    let mejor = null, md = 26;
    for (const b of D.balas) { const d = Math.hypot(b.x - (p.x + p.w / 2), b.y - (p.y + p.h / 2)); if (d < md) { md = d; mejor = b; } }
    if (mejor) return 'bala:' + (mejor.tipo || '?');
    for (const o of D.enemies) if (o.alive && o !== e && ov(pc, o)) return 'invocado:' + (o.def ? o.def.id || o.kind : o.kind);
    if (ov(pc, e)) return 'cuerpo:' + (e.mov ? e.mov.n : e.st);
    return 'otro:' + e.st;
  }
  function amenaza(e) {
    if (e.id === 'capitan') return /carga|estocada|barrido|salto|garrocha|contra/.test(e.st);
    const magia = e.mov && (e.mov.magia || ['disparo', 'lluvia', 'circulo', 'invocar'].includes(e.mov.n));
    return (e.st === 'prep' || e.st === 'golpe') && !magia;
  }
  function decidir(e) {
    for (const k in K) K[k] = false;
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, ecx = e.x + e.w / 2, ecy = e.y + e.h / 2;
    let dx = ecx - pcx; const adx = Math.abs(dx), haciaE = Math.sign(dx) || 1;
    let saltar = false, dash = 0, mover = 0, atacar = false, arriba = false;
    // balas que vienen
    for (const b of D.balas) {
      const bx = b.x - pcx, by = b.y - pcy, d = Math.hypot(bx, by);
      if (d < 60 && (bx * (b.vx || 0) + by * (b.vy || 0) < 0 || d < 22)) {
        if (Math.abs(by) < 14 && p.onGround) saltar = true;
        else if (d < 30) dash = -Math.sign(bx) || -haciaE;
      }
    }
    // ondas por el piso
    for (const o of e.ondas || []) { const ox = o.x + o.w / 2 - pcx; if (Math.abs(ox) < 42 && Math.sign(o.vx) === -Math.sign(ox) && p.onGround) saltar = true; }
    // golpe activo cerca
    if (e.golpe) { const g = e.golpe; if (Math.abs(g.x + g.w / 2 - pcx) < g.w / 2 + 30) { if (p.onGround) saltar = true; dash = dash || -haciaE; } }
    if (amenaza(e)) {
      mover = adx < 80 ? -haciaE : 0;
      if (adx < 34 && e.st !== 'prep') dash = dash || -haciaE;
    } else {
      // castigar: acercarse y pegar
      const arribaDe = ecy < pcy - 22;
      const alcance = e.w / 2 + p.w / 2 + 14;
      if (adx > (arribaDe ? 6 : alcance)) mover = haciaE; else if (!arribaDe && adx < e.w / 2 + p.w / 2 + 3) mover = -haciaE;
      if (adx < alcance + 6 && !arribaDe) atacar = true;
      if (arribaDe && adx < 26) { if (p.onGround) saltar = true; atacar = p.vy < 80; arriba = true; }
    }
    // criaturas invocadas cerca: sacárselas de encima primero
    let cerca = null, cd = 46;
    for (const o of D.enemies) { if (!o.alive || o === e || o.oculto) continue; const ox = o.x + o.w / 2 - pcx, oy = o.y + o.h / 2 - pcy; const d = Math.hypot(ox, oy); if (d < cd && Math.abs(oy) < 24) { cd = d; cerca = ox; } }
    if (cerca !== null && !e.golpe) { atacar = true; arriba = false; mover = Math.abs(cerca) > 20 ? Math.sign(cerca) : 0; dx = cerca; }
    // no quedarse contra la pared
    const WW = D.cur.grid[0].length * 16; if (p.x < 24 && mover < 0) mover = 0; if (p.x > WW - 40 && mover > 0) mover = 0;
    if (mover && Math.abs(p.vx) < 8 && p.onGround) trabado++; else trabado = 0;
    if (p.onGround && mover) { const g = D.cur.grid, ty = Math.floor((p.y + p.h + 4) / 16);
      for (const ax of [10, 22]) { const tx = Math.floor((p.x + p.w / 2 + mover * ax) / 16); if (g[ty] && /[\^W]/.test(g[ty][tx])) mover = 0; } }
    if (trabado > 6 || (!amenaza(e) && ecy < pcy - 10 && adx < 60 && p.onGround && !atacar)) { saltar = true; trabado = 0; }
    if (mover > 0) K.right = true; else if (mover < 0) K.left = true;
    if (dash) { if (dash > 0) K.right = true, K.left = false; else K.left = true, K.right = false; P.dash = true; }
    if (saltar && saltoF <= 0) { P.jump = true; saltoF = 14; }
    if (saltoF > 0) { K.jump = true; saltoF--; }
    if (arriba) K.up = true;
    if (atacar || arriba) { if (!arriba && Math.sign(dx) !== p.face) K[dx > 0 ? 'right' : 'left'] = true; P.attack = true; }
  }
  return {
    empezar() {   // pone al jugador en el piso de la arena, a distancia del jefe
      R = nuevo();
      const e = D.jefe.e, gd = D.JEFES[e.id].g, suelo = !gd || gd.mueve === 'suelo';
      for (let k = 0, quieto = 0; k < 400 && suelo && quieto < 20; k++) { D.step(1 / 60); quieto = e.onGround && Math.abs(e.vy) < 1 ? quieto + 1 : 0; }   // que el jefe esté apoyado de verdad
      const g = D.cur.grid, sol = (x, y) => !g[y] || g[y][x] === undefined || /[#G]/.test(g[y][x]);
      const ecol = Math.floor((e.x + e.w / 2) / 16), nc = g[0].length;
      let mejor = null;
      for (const dc of [5, -5, 7, -7, 4, -4, 9, -9, 3, -3]) {
        const c = ecol + dc; if (c < 1 || c >= nc - 1) continue;
        const y0 = suelo ? Math.floor((e.y + e.h) / 16) - 2 : 2;
        for (let y = Math.max(2, y0); y < g.length - 1; y++) if (sol(c, y) && !sol(c, y - 1) && !sol(c, y - 2)) { mejor = [c, y]; break; }
        if (mejor) break;
      }
      if (mejor) { p.x = mejor[0] * 16 + 3; p.y = mejor[1] * 16 - p.h - .5; p.vx = p.vy = 0; }
      return mejor;
    },
    correr(n, vueltas) {
      for (let i = 0; i < n; i++) {
        const j = D.jefe; if (!j || !j.e || !j.activo) return { fin: 'sin jefe: ' + JSON.stringify({ j: !!j, act: j && j.activo, hp: j && j.e && j.e.hp, alive: j && j.e && j.e.alive, sala: D.cur.key, esc: !!D.escena, php: p.hp }), R };
        const e = j.e;
        if (R.ehp0 === null) R.ehp0 = e.hp;
        if (D.hitstop <= 0 && D.respawnT <= 0 && !D.escena) decidir(e);
        // subir al piso del jefe (simula que el jugador trepa por las tarimas)
        const gd = D.JEFES[e.id].g, suelo = !gd || gd.mueve === 'suelo';
        if (suelo && e.onGround && p.onGround && Math.abs(e.y + e.h - p.y - p.h) > 20) tLejos += 1 / 60; else tLejos = 0;
        if (tLejos > 3) {
          tLejos = 0; const g = D.cur.grid, fy = Math.round((e.y + e.h) / 16), ec = Math.floor((e.x + e.w / 2) / 16);
          const sol = (x, y) => !g[y] || g[y][x] === undefined || /[#G]/.test(g[y][x]);
          for (const dc of [3, -3, 2, -2, 4, -4, 1, -1]) { const c = ec + dc; if (sol(c, fy) && !sol(c, fy - 1) && !sol(c, fy - 2)) { p.x = c * 16 + 3; p.y = fy * 16 - p.h - .5; p.vx = p.vy = 0; R.subidas++; break; } }
        }
        const hp = p.hp, ehp = e.hp;
        D.step(1 / 60);
        R.t += 1 / 60; R.tVuelta += 1 / 60;
        if (p.hp < hp) { R.recibidos++; R.recV++; const f = fuente(e); R.por[f] = (R.por[f] || 0) + 1; if (f.startsWith('cuerpo') && (R.mues = R.mues || []).length < 6) R.mues.push([Math.round(p.x), Math.round(p.y), p.w, p.h, Math.round(e.x), Math.round(e.y), e.w, e.h, p.onGround, Math.round(p.vx), Math.round(p.vy), p.dashT > 0]); }
        if (p.hp < 3) p.hp = p.maxHp;
        if (e.hp < ehp) { R.golpes++; R.golV++; }
        if (e.hp <= 2 || !e.alive || R.tVuelta > 240) {
          R.vueltas.push({ t: +R.tVuelta.toFixed(1), recibidos: R.recV, golpes: R.golV, subidas: R.subidas, gano: e.hp <= 2 || !e.alive });
          R.tVuelta = 0; R.recV = 0; R.golV = 0;
          if (R.vueltas.length >= vueltas) { for (const k in K) K[k] = false; return { fin: 'listo', R }; }
          e.alive = true; e.hp = e.max; e.fase = 1; e.st = e.id === 'capitan' ? 'guardia' : 'base'; e.mov = null; e.cd = 1; e.golpe = null; p.hp = p.maxHp;
        }
      }
      return { fin: null, R };
    },
  };
})();
