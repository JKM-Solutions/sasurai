/* ---------- Ambiente vivo por zona (game feel) ----------
   Animación constante y barata encima de la que ya hace 05-particles.js (amb/TH[].amb). Un solo pool fijo de 120
   partículas en Float32Array (cero alocaciones por cuadro), sumadas con 'lighter' las que brillan; sin ctx.filter.
   Se actualiza envolviendo updateAmb (que corre también con el juego congelado) y se dibuja envolviendo drawAmb.
     bambu   hojas con balanceo tipo perlin · luciérnagas sutiles      aldea    cenizas en diagonal · brasas que titilan
     nieve   copos + vaho del ronin al respirar                        arrozal  espigas que se mecen · libélulas · reflejo en el agua
     minas   chispas desde los yunques · vapor                         templo   ofudas colgando que se mueven con el viento
     sumergida burbujas · polvo lento                                  torii    pétalos de sakura cayendo
     cueva   polvo en un rayo de luz · goteo                            ciudad   humo de chimeneas · faroles que titilan
     castillo/dojo/casa/tinta: polvo en rayos de luz, motas de tinta   */
window.__feel = window.__feel || {};
window.__feel.ambient = { vivas: 0, tema: null, tipos: [] };
const AMB_MAX = 120;
const A_X = new Float32Array(AMB_MAX), A_Y = new Float32Array(AMB_MAX), A_VX = new Float32Array(AMB_MAX), A_VY = new Float32Array(AMB_MAX),
  A_L = new Float32Array(AMB_MAX), A_M = new Float32Array(AMB_MAX), A_PH = new Float32Array(AMB_MAX), A_S = new Float32Array(AMB_MAX), A_K = new Uint8Array(AMB_MAX);
// tipos
const AK = { HOJA: 1, LUCI: 2, CENIZA: 3, BRASA: 4, COPO: 5, VAHO: 6, ESPIGA: 7, LIBELULA: 8, CHISPA: 9, VAPOR: 10, BURBUJA: 11, MOTA: 12, PETALO: 13, HUMO: 14, GOTA: 15, TINTA: 16 };
// por familia de tema: [tipo, partículas por segundo, máximo vivos de ese tipo, desde: 'c' cielo · 'p' piso · 'a' cualquier lado · 'y' yunque]
const AMB_TEMA = {
  bambu: [[AK.HOJA, 2.2, 14, 'c'], [AK.LUCI, .9, 7, 'a']],
  aldea: [[AK.CENIZA, 4, 22, 'c'], [AK.BRASA, 1.4, 8, 'p']],
  nieve: [[AK.COPO, 7, 30, 'c']],
  arrozal: [[AK.ESPIGA, 1.6, 8, 'p'], [AK.LIBELULA, .5, 3, 'a']],
  minas: [[AK.CHISPA, 3.5, 14, 'y'], [AK.VAPOR, 1.1, 6, 'p']],
  templo: [[AK.MOTA, 1.2, 8, 'a'], [AK.PETALO, .5, 4, 'c']],
  sumergida: [[AK.BURBUJA, 2.4, 14, 'p'], [AK.MOTA, 1.6, 12, 'a']],
  torii: [[AK.PETALO, 3.2, 22, 'c']],
  cueva: [[AK.MOTA, 1.8, 16, 'rayo'], [AK.GOTA, .5, 3, 'techo']],
  ciudad: [[AK.HUMO, 1.4, 10, 'chim'], [AK.CENIZA, .8, 6, 'c']],
  castillo: [[AK.MOTA, 1.4, 12, 'rayo']], dojo: [[AK.MOTA, 1.2, 10, 'rayo']], casa: [[AK.MOTA, 1.2, 10, 'rayo']],
  tinta: [[AK.TINTA, 1.4, 10, 'a']]
};
let ambFam = null, ambRoom = null, ambFuentes = null, ambAcum = [], ambVahoT = 0, ambRayo = null;
const ambNoise = (t, f) => Math.sin(t * f) * .6 + Math.sin(t * f * 2.17 + 1.3) * .3 + Math.sin(t * f * .47 + 4) * .1;   // «perlin» barato, [-1,1]
function ambFuentesDe(room) {   // yunques, techos y chimeneas de la sala (se calcula una vez)
  const F = { yunques: [], techos: [], chim: [] }, g = room.grid, r = seeded(room.seed + 91);
  if (room.deco) for (const s of room.deco.statics) if (s.kind === 'yunque' || s.kind === 'carbon') F.yunques.push({ x: s.x + 3, y: s.y - 2 });
  const sol = (x, y) => x < 0 || x >= COLS || y < 0 || y >= ROWS || '#XBG'.includes(g[y][x]);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
    if (sol(x, y) && !sol(x, y + 1) && !sol(x, y + 2) && r() < .25) F.techos.push({ x: x * 16 + 8, y: (y + 1) * 16 });
    if (sol(x, y) && !sol(x, y - 1) && y < ROWS * .6 && r() < .12) F.chim.push({ x: x * 16 + 8, y: y * 16 });
  }
  if (!F.yunques.length) for (let k = 0; k < 3; k++) { const x = 2 + Math.floor(r() * (COLS - 4)); for (let y = ROWS - 2; y > 2; y--) if (sol(x, y) && !sol(x, y - 1)) { F.yunques.push({ x: x * 16 + 8, y: y * 16 - 3 }); break; } }
  // rayo de luz (cueva, castillo, dojo, casa): un haz oblicuo desde el techo
  F.rayo = { fx: .12 + r() * .7, w: 18 + r() * 14, desv: 22 + r() * 16 };   // el haz va fijo en pantalla (con un vaivén lento): siempre se ve
  return F;
}
const ambRayoX = (R, t) => cam.x + R.fx * VW + Math.sin(t * .1 + R.fx * 9) * 6;
function ambCuenta(tipo) { let n = 0; for (let i = 0; i < AMB_MAX; i++) if (A_L[i] > 0 && A_K[i] === tipo) n++; return n; }
function ambNace(tipo, desde, t) {
  let i = -1; for (let k = 0; k < AMB_MAX; k++) if (A_L[k] <= 0) { i = k; break; } if (i < 0) return;
  const m = 14, x0 = cam.x - m, ww = VW + m * 2; let x = x0 + Math.random() * ww, y = cam.y + Math.random() * VH, vx = 0, vy = 0, life = 4 + Math.random() * 4, s = .8 + Math.random() * .8;
  if (desde === 'c') y = cam.y - 6;
  else if (desde === 'p') y = cam.y + VH * (.55 + Math.random() * .5);
  else if (desde === 'y' && ambFuentes.yunques.length) { const f = ambFuentes.yunques[(Math.random() * ambFuentes.yunques.length) | 0]; x = f.x + (Math.random() - .5) * 6; y = f.y; if (x < cam.x - 10 || x > cam.x + VW + 10) return; }
  else if (desde === 'chim' && ambFuentes.chim.length) { const f = ambFuentes.chim[(Math.random() * ambFuentes.chim.length) | 0]; x = f.x; y = f.y; if (x < cam.x - 10 || x > cam.x + VW + 10) return; }
  else if (desde === 'techo' && ambFuentes.techos.length) { const f = ambFuentes.techos[(Math.random() * ambFuentes.techos.length) | 0]; x = f.x; y = f.y; if (x < cam.x || x > cam.x + VW) return; }
  else if (desde === 'rayo') { const R = ambFuentes.rayo, u = Math.random(), yy = cam.y + u * VH; x = ambRayoX(R, t) + R.desv * u + Math.random() * R.w; y = yy; }
  switch (tipo) {
    case AK.HOJA: vx = -8 - Math.random() * 8; vy = 14 + Math.random() * 10; life = 9; s = 1 + Math.random() * .7; break;
    case AK.LUCI: vx = 0; vy = 0; life = 6 + Math.random() * 5; break;
    case AK.CENIZA: vx = 16 + Math.random() * 10; vy = 9 + Math.random() * 8; life = 9; s = .5 + Math.random() * .6; break;   // diagonal ↘
    case AK.BRASA: vx = 4 + Math.random() * 6; vy = -14 - Math.random() * 12; life = 3 + Math.random() * 2; break;
    case AK.COPO: vx = -10 - Math.random() * 10; vy = 18 + Math.random() * 14; life = 9; s = .6 + Math.random() * .8; break;
    case AK.ESPIGA: vx = 0; vy = 0; life = 3; break;
    case AK.LIBELULA: vx = 0; vy = 0; life = 7 + Math.random() * 4; s = 1; break;
    case AK.CHISPA: vx = (Math.random() - .5) * 24; vy = -36 - Math.random() * 40; life = .7 + Math.random() * .7; s = .6; break;
    case AK.VAPOR: vx = 3 + Math.random() * 5; vy = -10 - Math.random() * 6; life = 2.5 + Math.random(); s = 2 + Math.random() * 2; break;
    case AK.BURBUJA: vx = 0; vy = -12 - Math.random() * 14; life = 6; s = .6 + Math.random() * 1.4; break;
    case AK.MOTA: vx = (Math.random() - .5) * 3; vy = (Math.random() - .3) * 3; life = 8 + Math.random() * 6; s = .5 + Math.random() * .5; break;
    case AK.PETALO: vx = -12 - Math.random() * 10; vy = 11 + Math.random() * 9; life = 11; s = 1 + Math.random() * .5; break;
    case AK.HUMO: vx = 3 + Math.random() * 4; vy = -9 - Math.random() * 5; life = 4 + Math.random() * 2; s = 2 + Math.random() * 1.5; break;
    case AK.GOTA: vx = 0; vy = 0; life = 2.4; s = .7; break;
    case AK.TINTA: vx = (Math.random() - .5) * 4; vy = -3 - Math.random() * 5; life = 7; s = 1 + Math.random() * 1.5; break;
  }
  A_X[i] = x; A_Y[i] = y; A_VX[i] = vx; A_VY[i] = vy; A_L[i] = life; A_M[i] = life; A_PH[i] = Math.random() * 6.28; A_S[i] = s; A_K[i] = tipo;
}
function ambienteStep(dt) {
  if (!cur || window.__lite && Math.random() < .5) return;
  const fam = cur.theme.split('-')[0];
  if (ambRoom !== cur) { ambRoom = cur; A_L.fill(0); ambFuentes = ambFuentesDe(cur); ambAcum = []; ambFam = fam; }
  const rec = AMB_TEMA[fam] || [], t = clock;
  window.__feel.ambient.tema = fam;
  // nacimientos
  for (let r = 0; r < rec.length; r++) {
    const [tipo, rate, max, desde] = rec[r]; ambAcum[r] = (ambAcum[r] || 0) + rate * dt;
    while (ambAcum[r] >= 1) { ambAcum[r] -= 1; if (ambCuenta(tipo) < max) ambNace(tipo, desde, t); }
  }
  // vaho del ronin: en el frío, un soplo cada ~2,6 s al respirar (el ronin quieto o caminando)
  if (fam === 'nieve' && p.onGround) { ambVahoT -= dt; if (ambVahoT <= 0) { ambVahoT = 2.4 + Math.random() * .6; let i = -1; for (let k = 0; k < AMB_MAX; k++) if (A_L[k] <= 0) { i = k; break; } if (i >= 0) { A_X[i] = p.x + p.w / 2 + p.face * 4; A_Y[i] = p.y + 3; A_VX[i] = p.face * 9 + p.vx * .2; A_VY[i] = -6; A_L[i] = A_M[i] = 1.1; A_PH[i] = 0; A_S[i] = 1.3; A_K[i] = AK.VAHO; } } }
  // integración
  const x0 = cam.x - 40, x1 = cam.x + VW + 40, y0 = cam.y - 30, y1 = cam.y + VH + 30; let vivas = 0;
  for (let i = 0; i < AMB_MAX; i++) {
    if (A_L[i] <= 0) continue;
    A_L[i] -= dt; const k = A_K[i], ph = A_PH[i];
    if (k === AK.HOJA || k === AK.PETALO) { A_X[i] += (A_VX[i] + ambNoise(t + ph, 1.1) * 22) * dt; A_Y[i] += (A_VY[i] + Math.sin(t * 1.7 + ph) * 6) * dt; }   // balanceo perlin
    else if (k === AK.LUCI) { A_X[i] += ambNoise(t * .6 + ph, .9) * 9 * dt; A_Y[i] += ambNoise(t * .5 + ph + 9, .8) * 7 * dt; }
    else if (k === AK.LIBELULA) { const d = Math.sin(t * .8 + ph) > .6; A_X[i] += (d ? 70 : 8) * Math.cos(ph + t * .5) * dt; A_Y[i] += (d ? 40 : 4) * Math.sin(ph * 2 + t) * dt; }
    else if (k === AK.ESPIGA) { /* quieta: la anima el dibujo */ }
    else if (k === AK.BURBUJA) { A_X[i] += Math.sin(t * 2.2 + ph) * 8 * dt; A_Y[i] += A_VY[i] * dt; }
    else if (k === AK.GOTA) { if (A_L[i] < 1.2) { A_VY[i] += 420 * dt; A_Y[i] += A_VY[i] * dt; if (isSolid(Math.floor(A_X[i] / TILE), Math.floor(A_Y[i] / TILE))) A_L[i] = 0; } }
    else if (k === AK.CHISPA) { A_VY[i] += 40 * dt; A_X[i] += A_VX[i] * dt; A_Y[i] += A_VY[i] * dt; }
    else { A_X[i] += (A_VX[i] + ambNoise(t + ph, .8) * 6) * dt; A_Y[i] += A_VY[i] * dt; }
    if (A_X[i] < x0 || A_X[i] > x1 || A_Y[i] < y0 || A_Y[i] > y1) { A_L[i] = 0; continue; }
    vivas++;
  }
  window.__feel.ambient.vivas = vivas;
}
function ambienteDraw(g, t) {
  if (!cur) return;
  const fam = cur.theme.split('-')[0];
  g.save(); g.lineCap = 'round';
  // rayo de luz (cueva, castillo, dojo, casa): haz oblicuo y tenue con las motas dentro
  if (AMB_TEMA[fam] && AMB_TEMA[fam].some(e => e[3] === 'rayo') && ambFuentes && !REDUCED) {
    const R = ambFuentes.rayo, a = .07 + .02 * Math.sin(t * .5), rx = ambRayoX(R, t);
    g.globalCompositeOperation = 'lighter';
    const gr = g.createLinearGradient(rx, cam.y, rx + R.desv, cam.y + VH); gr.addColorStop(0, `rgba(${fam === 'cueva' ? '170,240,220' : '255,220,170'},${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(rx, cam.y); g.lineTo(rx + R.w, cam.y); g.lineTo(rx + R.w + R.desv, cam.y + VH); g.lineTo(rx + R.desv, cam.y + VH); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  const tipos = new Set();
  for (let i = 0; i < AMB_MAX; i++) {
    if (A_L[i] <= 0) continue;
    const k = A_K[i], x = A_X[i], y = A_Y[i], s = A_S[i], u = A_L[i] / A_M[i], ph = A_PH[i]; tipos.add(k);
    switch (k) {
      case AK.HOJA: g.fillStyle = '#8fc85a'; g.globalAlpha = .75 * Math.min(1, u * 4); g.beginPath(); g.ellipse(x, y, 2.2 * s, .5 * s + .6 * Math.abs(Math.sin(t * 2.3 + ph)), Math.sin(t * 1.4 + ph) * 1.2, 0, TAU); g.fill(); break;
      case AK.LUCI: { const b = Math.max(0, Math.sin(t * 1.6 + ph * 3)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.15 + .6 * b) * Math.min(1, u * 3); g.fillStyle = '#e0ff90'; g.beginPath(); g.arc(x, y, .8, 0, TAU); g.fill(); g.globalAlpha *= .35; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; break; }
      case AK.CENIZA: g.fillStyle = '#9a9296'; g.globalAlpha = .7 * Math.min(1, u * 3); g.fillRect(x, y, s * 1.1, s * .8); break;
      case AK.BRASA: { const f = .45 + .55 * Math.abs(Math.sin(t * 13 + ph * 5)) * (Math.sin(t * 4 + ph) > -.2 ? 1 : .3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * Math.min(1, u * 2); g.fillStyle = '#ff9040'; g.fillRect(x, y, 1.1, 1.1); g.globalAlpha *= .3; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; break; }
      case AK.COPO: g.fillStyle = '#ffffff'; g.globalAlpha = .85 * Math.min(1, u * 3); g.fillRect(x, y, s, s); break;
      case AK.VAHO: g.fillStyle = '#e8f0ff'; g.globalAlpha = .38 * u; g.beginPath(); g.arc(x, y, s * (1.2 + (1 - u) * 3), 0, TAU); g.fill(); break;
      case AK.ESPIGA: break;
      case AK.LIBELULA: { g.globalAlpha = .9; g.fillStyle = '#58c8d8'; g.fillRect(x, y, 3, .8); g.globalAlpha = .45; g.fillStyle = '#d8f8ff'; const al = Math.sin(t * 60 + ph) * 1.3; g.fillRect(x + .6, y - 1 - Math.abs(al), 1.2, 1); g.fillRect(x + 1.4, y - 1 - Math.abs(al), 1.2, 1); break; }
      case AK.CHISPA: g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, u * 1.6); g.fillStyle = u > .6 ? '#ffe8a0' : '#ff7a2c'; g.fillRect(x, y, 1, 1.4); g.globalCompositeOperation = 'source-over'; break;
      case AK.VAPOR: g.fillStyle = '#d8d0c8'; g.globalAlpha = .22 * Math.sin(u * Math.PI); g.beginPath(); g.arc(x, y, s * (1 + (1 - u) * 2.5), 0, TAU); g.fill(); break;
      case AK.BURBUJA: g.strokeStyle = '#bff4ff'; g.lineWidth = .35; g.globalAlpha = .6 * Math.min(1, u * 2); g.beginPath(); g.arc(x, y, s, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.globalAlpha *= .8; g.fillRect(x - s * .4, y - s * .4, .6, .6); break;
      case AK.MOTA: g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.18 + .3 * Math.abs(Math.sin(t * .9 + ph))) * Math.min(1, u * 3); g.fillStyle = fam === 'cueva' ? '#a8f0dc' : fam === 'sumergida' ? '#a8d8f0' : '#f0e0b8'; g.fillRect(x, y, s, s); g.globalCompositeOperation = 'source-over'; break;
      case AK.PETALO: g.fillStyle = fam === 'torii' ? '#f7b8c8' : '#f0d0d8'; g.globalAlpha = .85 * Math.min(1, u * 3); g.beginPath(); g.ellipse(x, y, 1.7 * s, .6 * s + .5 * Math.abs(Math.sin(t * 2 + ph)), t * .8 + ph, 0, TAU); g.fill(); break;
      case AK.HUMO: g.fillStyle = '#6a6470'; g.globalAlpha = .3 * Math.sin(u * Math.PI); g.beginPath(); g.arc(x, y, s * (1 + (1 - u) * 3), 0, TAU); g.fill(); break;
      case AK.GOTA: if (u < .5) { g.fillStyle = '#a8f0dc'; g.globalAlpha = .8; g.fillRect(x, y, .8, 1.6); } break;
      case AK.TINTA: g.fillStyle = '#07060c'; g.globalAlpha = .5 * Math.sin(u * Math.PI); g.beginPath(); g.ellipse(x, y, s * 1.3, s * .8, ph, 0, TAU); g.fill(); break;
    }
  }
  // espigas que se mecen (arrozal): matas fijas de las orillas, animadas por el viento
  if (fam === 'arrozal' && ambFuentes) {
    if (!ambFuentes.espigas) { const r = seeded(cur.seed + 92), E = [], gr = cur.grid; for (let x = 1; x < COLS - 1; x++) for (let y = 2; y < ROWS - 1; y++) { if (gr[y][x] === '#' && !'#XBG'.includes(gr[y - 1][x]) && r() < .5) E.push({ x: x * 16 + r() * 14, y: y * 16, h: 7 + r() * 8, ph: r() * 6 }); } ambFuentes.espigas = E; }
    g.strokeStyle = '#d8c060'; g.lineWidth = .6; const viento = Math.sin(t * .7) * .5 + Math.sin(t * 1.9) * .25;
    for (const e of ambFuentes.espigas) { if (e.x < cam.x - 10 || e.x > cam.x + VW + 10) continue; const sw = Math.sin(t * 1.8 + e.ph + e.x * .05) * 1.4 + viento * 3; g.globalAlpha = .75; g.beginPath(); g.moveTo(e.x, e.y); g.quadraticCurveTo(e.x + sw * .4, e.y - e.h * .6, e.x + sw, e.y - e.h); g.stroke(); g.fillStyle = '#e8cc68'; g.beginPath(); g.ellipse(e.x + sw, e.y - e.h, .8, 1.8, sw * .15, 0, TAU); g.fill(); }
  }
  // faroles que titilan (ciudad, aldea, castillo): destello aditivo irregular sobre los que cuelgan
  if (cur.deco && cur.deco.hangs.length && !REDUCED) {
    g.globalCompositeOperation = 'lighter';
    for (const h of cur.deco.hangs) { if (!h.lit || !inView(h.x)) continue; const f = .5 + .5 * ambNoise(t * 3 + h.x, 3.1) * (Math.sin(t * 17 + h.x) > .2 ? 1 : .7); softGlow(g, h.x + Math.sin(h.ang) * h.len, h.y + h.len, 15, '255,160,80', Math.max(0, .16 * f)); }
    g.globalCompositeOperation = 'source-over';
  }
  g.restore(); g.globalAlpha = 1;
  window.__feel.ambient.tipos = [...tipos];
}
{
  const _ua = updateAmb; updateAmb = function (dt) { _ua.apply(this, arguments); try { ambienteStep(dt); } catch (e) { if (!ambienteStep._e) { ambienteStep._e = 1; console.error('ambient', e); } } };
  const _da = drawAmb; drawAmb = function (g) { _da.apply(this, arguments); try { ambienteDraw(g, clock); } catch (e) { if (!ambienteDraw._e) { ambienteDraw._e = 1; console.error('ambient draw', e); } } };
}
