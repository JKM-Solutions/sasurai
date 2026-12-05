// Política de teclas para las tomas del tráiler. __POL(f, s) devuelve { k: [teclas mantenidas], p: [apretadas una vez], lucha: bool }.
window.__pol = (() => {
  const D = dev, K = D.keys, P = D.pressed, p = D.p;
  let saltoF = 0, trabado = 0, ultimo = null;
  const soltar = () => { for (const k in K) K[k] = false; };
  function amenaza(e) {
    if (e.id === 'capitan') return /carga|estocada|barrido|salto|garrocha|contra|replica/.test(e.st);
    if (e.kind === 'ashi') return /wind|barre|lunge/.test(e.st);
    if (e.kind === 'bestia') return e.st === 'prepara' || !!e.golpe;
    const magia = e.mov && (e.mov.magia || ['disparo', 'lluvia', 'circulo', 'invocar'].includes(e.mov.n));
    return (e.st === 'prep' || e.st === 'golpe') && !magia;
  }
  function objetivo() {
    if (D.jefe && D.jefe.e && D.jefe.e.alive && D.jefe.activo) return D.jefe.e;
    let m = null, md = 260;
    for (const e of D.enemies) { if (!e.alive || e.oculto || e.st === 'oculto') continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.5); if (d < md) { md = d; m = e; } }
    return m;
  }
  function lucha(K, P) {
    const e = objetivo(); if (!e) return false;
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, ecx = e.x + e.w / 2, ecy = e.y + e.h / 2;
    let dx = ecx - pcx; const adx = Math.abs(dx), haciaE = Math.sign(dx) || 1;
    let saltar = false, dash = 0, mover = 0, atacar = false, arriba = false;
    for (const b of D.balas) {
      const bx = b.x - pcx, by = b.y - pcy, d = Math.hypot(bx, by);
      if (d < 60 && (bx * (b.vx || 0) + by * (b.vy || 0) < 0 || d < 22)) { if (Math.abs(by) < 14 && p.onGround) saltar = true; else if (d < 30) dash = -Math.sign(bx) || -haciaE; }
    }
    for (const o of e.ondas || []) { const ox = o.x + o.w / 2 - pcx; if (Math.abs(ox) < 42 && Math.sign(o.vx) === -Math.sign(ox) && p.onGround) saltar = true; }
    if (e.golpe) { const g = e.golpe; if (Math.abs(g.x + g.w / 2 - pcx) < g.w / 2 + 30) { if (p.onGround) saltar = true; dash = dash || -haciaE; } }
    if (e.kind === 'ashi' && e.st === 'barre' && adx < 40) saltar = true;
    if (amenaza(e)) { mover = adx < 70 ? -haciaE : 0; if (adx < 30 && e.kind !== 'ashi') dash = dash || -haciaE; }
    else {
      const arribaDe = ecy < pcy - 22, alcance = e.w / 2 + p.w / 2 + 14;
      if (adx > (arribaDe ? 6 : alcance)) mover = haciaE; else if (!arribaDe && adx < e.w / 2 + p.w / 2 + 3) mover = -haciaE;
      if (adx < alcance + 6 && !arribaDe) atacar = true;
      if (arribaDe && adx < 26) { if (p.onGround) saltar = true; atacar = p.vy < 80; arriba = true; }
    }
    if (mover && Math.abs(p.vx) < 8 && p.onGround) trabado++; else trabado = 0;
    if (p.onGround && mover) { const g = D.cur.grid, ty = Math.floor((p.y + p.h + 4) / 16);
      for (const ax of [10, 22]) { const tx = Math.floor((p.x + p.w / 2 + mover * ax) / 16); if (g[ty] && /[\^W]/.test(g[ty][tx])) mover = 0; } }
    if (trabado > 6) { saltar = true; trabado = 0; }
    if (mover > 0) K.right = true; else if (mover < 0) K.left = true;
    if (dash) { if (dash > 0) { K.right = true; K.left = false; } else { K.left = true; K.right = false; } P.dash = true; }
    if (saltar && saltoF <= 0) { P.jump = true; saltoF = 14; }
    if (saltoF > 0) { K.jump = true; saltoF--; }
    if (arriba) K.up = true;
    if (atacar || arriba) { if (!arriba && Math.sign(dx) !== p.face) K[dx > 0 ? 'right' : 'left'] = true; P.attack = true; }
    return true;
  }
  let escK = 0;
  function aplicar(o) {
    soltar(); o = o || {};
    if (D.escena) { if (++escK % 24 === 0) { P.attack = true; ultimo = { p: ['attack'] }; } else ultimo = null; return; }   // diálogos: avanzarlos solos
    if (o.lucha && lucha(K, P)) { if (o.k) for (const k of o.k) if (k !== 'right' && k !== 'left') K[k] = true; }
    else for (const k of o.k || []) K[k] = true;
    for (const k of o.p || []) { P[k] = true; K[k] = true; }
    ultimo = o;
  }
  function tras() { if (ultimo && ultimo.p) for (const k of ultimo.p) if (!(ultimo.k || []).includes(k)) K[k] = false; }
  return { aplicar, tras, soltar, lucha };
})();
1;
