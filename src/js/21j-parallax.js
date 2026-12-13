/* ---------- Parallax de 5 capas por zona (game feel) ----------
   Las capas que ya existían (21-backgrounds/22-terrain: far .25 · back .4 · mid .55 · fg 1.3) quedan como están; acá se
   suman cinco más, con el mismo modelo (una capa de factor f mide VW + (W-VW)·f y se desplaza -cam·f), que dan la
   escalera completa de velocidades:
     far-3  0.10  bruma y cordillera lejanísima (cresta pálida, casi del color de la niebla)
     far-2  0.20  segunda cordillera, más baja y más oscura, con la silueta lejana del motivo de la zona
     far-1  0.40  siluetas del motivo de la zona (bambú, casas, torres, estalactitas, toriis, coral…) en tinta
     near-1 1.00  decorado cercano: cuelga de los techos / crece de los pisos de la propia sala, mueve con el viento
     near-2 1.40  primer plano flotante fuera de foco: hojas, ceniza, copos, burbujas, pétalos… grandes y tenues
   far-3/2/1 se pintan en canvases (cacheados en room.art, se descartan con la sala); near-1 y near-2 se dibujan vivos.
   Lee 21e-fondos-ia.js (mezclaRgb, rgbDe) pero no lo toca. Se engancha envolviendo drawLayer (27-render.js). */
window.__feel = window.__feel || {};
window.__feel.capas = { dibujadas: [], zona: null };
// motivo de cada familia de tema para far-1 y qué cuelga/crece en near-1 y qué flota en near-2
const PX_MOTIVO = {
  aldea: { far1: 'casas', n1: 'jirones', n2: 'ceniza' }, bambu: { far1: 'bambu', n1: 'liana', n2: 'hoja' },
  castillo: { far1: 'castillo', n1: 'estandarte', n2: 'brasa' }, cueva: { far1: 'estalac', n1: 'estalac', n2: 'gota' },
  templo: { far1: 'pagoda', n1: 'ofuda', n2: 'incienso' }, casa: { far1: 'vigas', n1: 'cuerda', n2: 'polvo' },
  arrozal: { far1: 'espigas', n1: 'espiga', n2: 'luciernaga' }, ciudad: { far1: 'tejados', n1: 'farol', n2: 'humo' },
  dojo: { far1: 'vigas', n1: 'tablilla', n2: 'astilla' }, minas: { far1: 'chimeneas', n1: 'cadena', n2: 'ceniza' },
  nieve: { far1: 'pinos', n1: 'carambano', n2: 'copo' }, sumergida: { far1: 'algas', n1: 'alga', n2: 'burbuja' },
  tinta: { far1: 'tinta', n1: 'hilo', n2: 'tinta' }, torii: { far1: 'torii', n1: 'shimenawa', n2: 'petalo' } };
const pxFam = room => room.theme.split('-')[0];
function pxTema(room) { const Tn = room.tinte && TINTES[room.tinte]; return Tn ? Object.assign({}, TH[room.theme], Tn) : TH[room.theme]; }
const pxMix = (a, b, k) => { const c = mezclaRgb(rgbDe(a), rgbDe(b), k); return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; };

function pxMotivo(g, kind, w, lh, base, col, nodo, r, esc) {
  g.fillStyle = col; g.strokeStyle = col;
  const paso = (kind === 'bambu' ? 15 : kind === 'castillo' ? 140 : kind === 'torii' ? 90 : kind === 'pagoda' ? 110 : 46) / esc;
  switch (kind) {
    case 'bambu': for (let x = 6; x < w; x += paso * (.6 + r() * .9)) bamboo(g, x, base - (60 + r() * 70) * esc, base + 4, 3 * esc + r() * 2, col, nodo, r, true); break;
    case 'casas': for (let x = 4; x < w; x += paso * (.8 + r())) house(g, x, base, (16 + r() * 16) * esc, (14 + r() * 12) * esc, col, r, true); break;
    case 'castillo': for (let x = 30; x < w; x += paso * (.9 + r() * .8)) { if (r() < .55) tenshu(g, x, base, esc * (.8 + r() * .5), col, '255,190,110'); else { g.fillRect(x - 28 * esc, base - 22 * esc, 56 * esc, 22 * esc); for (let k = 0; k < 7; k++) g.fillRect(x - 28 * esc + k * 9 * esc, base - 26 * esc, 5 * esc, 4 * esc); } } break;
    case 'estalac': for (let x = 0; x < w; x += paso * (.5 + r() * .9)) { const h = (10 + r() * 36) * esc, ww = (4 + r() * 6) * esc; g.beginPath(); g.moveTo(x - ww, -2); g.lineTo(x + ww, -2); g.lineTo(x + (r() - .5) * 3, h); g.fill(); if (r() < .6) { const h2 = (8 + r() * 28) * esc; g.beginPath(); g.moveTo(x + 14 - ww, base + 4); g.lineTo(x + 14 + ww, base + 4); g.lineTo(x + 14, base - h2); g.fill(); } } break;
    case 'torii': for (let x = 30; x < w; x += paso * (.9 + r() * .7)) { if (r() < .7) torii(g, x, base, esc * (.8 + r() * .5), col); else pine(g, x, base, esc * 1.2, col, r); } break;
    case 'tejados': for (let x = 0; x < w; x += paso * (.9 + r() * .8)) { const ww = (26 + r() * 22) * esc, h = (14 + r() * 12) * esc; g.fillRect(x, base - h, ww, h + 4); g.beginPath(); g.moveTo(x - 5 * esc, base - h + 1); g.quadraticCurveTo(x + ww * .15, base - h - 2 * esc, x + ww * .5, base - h - 9 * esc); g.quadraticCurveTo(x + ww * .85, base - h - 2 * esc, x + ww + 5 * esc, base - h + 1); g.fill(); } break;
    case 'pagoda': for (let x = 40; x < w; x += paso * (1 + r() * .9)) { const pisos = 3 + (r() * 3 | 0); let ww = 22 * esc, y = base; g.fillRect(x - ww * .3, y - 8 * esc, ww * .6, 8 * esc); y -= 8 * esc; for (let k = 0; k < pisos; k++) { g.beginPath(); g.moveTo(x - ww, y); g.quadraticCurveTo(x - ww * .4, y - 2 * esc, x, y - 8 * esc); g.quadraticCurveTo(x + ww * .4, y - 2 * esc, x + ww, y); g.fill(); g.fillRect(x - ww * .55, y - 7 * esc, ww * 1.1, 7 * esc); y -= 11 * esc; ww *= .82; } g.fillRect(x - .6 * esc, y - 12 * esc, 1.2 * esc, 14 * esc); } break;
    case 'vigas': for (let x = 10; x < w; x += paso * (.7 + r() * .8)) g.fillRect(x, -2, (3 + r() * 3) * esc, base + 6); g.fillRect(0, base * .22, w, 3 * esc); g.fillRect(0, base * .6, w, 2 * esc); break;
    case 'espigas': for (let x = 0; x < w; x += 3 * esc) { const h = (8 + r() * 14) * esc; g.lineWidth = .8; g.beginPath(); g.moveTo(x, base + 4); g.quadraticCurveTo(x + 2, base - h * .6, x + (r() - .3) * 6, base - h); g.stroke(); } for (let x = 20; x < w; x += 110 / esc) pine(g, x, base, esc, col, r); break;
    case 'chimeneas': for (let x = 14; x < w; x += paso * (.9 + r() * .9)) { const h = (30 + r() * 46) * esc, ww = (6 + r() * 5) * esc; g.beginPath(); g.moveTo(x - ww, base + 4); g.lineTo(x - ww * .7, base - h); g.lineTo(x + ww * .7, base - h); g.lineTo(x + ww, base + 4); g.fill(); g.fillRect(x - ww * .9, base - h - 2, ww * 1.8, 3); } break;
    case 'pinos': for (let x = 6; x < w; x += paso * (.5 + r() * .8)) pine(g, x, base, esc * (1 + r() * .9), col, r); break;
    case 'algas': for (let x = 0; x < w; x += 9 * esc * (.6 + r() * .9)) { const h = (20 + r() * 60) * esc; g.lineWidth = 1.4 * esc; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, base + 4); g.bezierCurveTo(x - 7, base - h * .35, x + 8, base - h * .7, x + (r() - .5) * 10, base - h); g.stroke(); } break;
    case 'tinta': for (let x = 0; x < w; x += paso * (.6 + r())) { const h = (30 + r() * 80) * esc; ellipse(g, x, base - h * .5, (2 + r() * 4) * esc, h * .5); if (r() < .5) ellipse(g, x + 6, base - h, 5 * esc, 2.5 * esc, .4); } break;
  }
}
// construye (una vez por sala y calidad) las tres capas pintadas
function pxPintar(room) {
  const A = room.art, T = pxTema(room), fam = pxFam(room), M = PX_MOTIVO[fam] || PX_MOTIVO.aldea;
  const fog = T.fog, sky = T.sky;
  const col3 = pxMix(T.far2 || T.far, fog, .55), col2 = pxMix(T.far2 || T.far, sky[1], .35), col1 = pxMix(T.mid, T.far2 || T.far, .2), nodo = pxMix(T.far, fog, .3);
  const luz = (fam === 'cueva' || fam === 'sumergida' || fam === 'minas' || fam === 'casa') ? .6 : 1;
  A.px = {
    far3: makeLayer(.10, (g, w, lh) => { const r = seeded(room.seed + 31); g.globalAlpha = .55 * luz; ridge(g, r, w, lh, lh * .72, lh * .30, 34 + r() * 20, col3); g.globalAlpha = 1; }),
    far2: makeLayer(.20, (g, w, lh) => { const r = seeded(room.seed + 32); g.globalAlpha = .7 * luz; ridge(g, r, w, lh, lh * .86, lh * .24, 26 + r() * 14, col2); pxMotivo(g, M.far1, w, lh, lh * .88, col2, nodo, r, .45); g.globalAlpha = 1; }),
    far1: makeLayer(.40, (g, w, lh) => { const r = seeded(room.seed + 33); g.globalAlpha = .85; pxMotivo(g, M.far1, w, lh, lh - 2, col1, nodo, r, .8); g.globalAlpha = 1; })
  };
  // anclas de near-1: techos (cuelga) o pisos (crece) de la propia sala, semilla fija (no baila al volver)
  const r = seeded(room.seed + 34), g = room.grid, techo = ['jirones', 'estandarte', 'tablilla', 'cuerda', 'liana', 'ofuda', 'farol', 'cadena', 'carambano', 'estalac', 'hilo', 'shimenawa'].includes(M.n1), anc = [];
  const sol = (x, y) => x < 0 || x >= COLS || y < 0 || y >= ROWS || '#XBG'.includes(g[y][x]);
  for (let tries = 0; tries < 200 && anc.length < 12; tries++) {
    const x = 1 + Math.floor(r() * (COLS - 2)), y = 1 + Math.floor(r() * (ROWS - 3));
    const ok = techo ? (sol(x, y) && !sol(x, y + 1) && !sol(x, y + 2)) : (sol(x, y) && !sol(x, y - 1) && !sol(x, y - 2));
    if (!ok || anc.some(a => Math.abs(a.x - x) < 2)) continue;
    anc.push({ x: x * 16 + 3 + r() * 10, y: techo ? (y + 1) * 16 : y * 16, len: 10 + r() * 26, ph: r() * 6, techo });
  }
  A.px.n1 = anc;
  // near-2: blobs fuera de foco, parallax 1.4; posiciones base en [0,1)
  A.px.n2 = Array.from({ length: 9 }, () => ({ u: r(), v: r(), s: 3 + r() * 6, ph: r() * 6, rot: r() * 6 }));
  A.px.gen = artGen;
}
function pxNear1(t) {   // en coordenadas del mundo, por detrás del terreno
  const A = cur.art, P = A && A.px; if (!P) return;
  const T = pxTema(cur), M = PX_MOTIVO[pxFam(cur)] || PX_MOTIVO.aldea, col = pxMix(T.mid, T.sky[0], .5), viento = Math.sin(t * .7) * .5 + Math.sin(t * 1.9) * .25;
  ctx.save(); ctx.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
  ctx.lineCap = 'round';
  for (const a of P.n1) {
    if (a.x < cam.x - 20 || a.x > cam.x + VW + 20) continue;
    const sw = Math.sin(t * 1.3 + a.ph) * 1.4 + viento * 3, dir = a.techo ? 1 : -1, ex = a.x + sw * (a.len / 24), ey = a.y + dir * a.len;
    ctx.globalAlpha = .8; ctx.strokeStyle = col; ctx.fillStyle = col;
    switch (M.n1) {
      case 'ofuda': ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(ex, a.y + a.len * .5); ctx.stroke();
        ctx.save(); ctx.translate(ex, a.y + a.len * .5); ctx.rotate(sw * .05); ctx.fillStyle = '#d8cdb0'; ctx.globalAlpha = .75; ctx.fillRect(-1.5, 0, 3, 8); ctx.fillStyle = '#a8322a'; ctx.fillRect(-.5, 1.6, 1, 4); ctx.restore(); break;
      case 'carambano': case 'estalac': ctx.beginPath(); ctx.moveTo(a.x - 1.6, a.y); ctx.lineTo(a.x + 1.6, a.y); ctx.lineTo(a.x, ey); ctx.fill(); break;
      case 'espiga': case 'alga': case 'liana': ctx.lineWidth = M.n1 === 'liana' ? 1 : .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(a.x + sw * .5, a.y + dir * a.len * .5, ex, ey); ctx.stroke(); if (M.n1 !== 'liana') { ctx.beginPath(); ctx.ellipse(ex, ey, 1, 2.4, sw * .1, 0, TAU); ctx.fill(); } else { ctx.beginPath(); ctx.ellipse(ex, a.y + a.len * .6, 2.4, .9, .5, 0, TAU); ctx.fill(); } break;
      case 'farol': ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(ex, a.y + 6); ctx.stroke(); ctx.fillStyle = '#e8703f'; ctx.globalAlpha = .55 + .2 * Math.sin(t * 9 + a.ph * 7) * (Math.sin(t * 3.1 + a.ph) > 0 ? 1 : .4); ctx.beginPath(); ctx.ellipse(ex, a.y + 8, 2, 2.8, 0, 0, TAU); ctx.fill(); break;
      case 'shimenawa': ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x - 8, a.y); ctx.quadraticCurveTo(a.x, a.y + 5 + sw * .3, a.x + 8, a.y); ctx.stroke(); ctx.fillStyle = '#e8e0cc'; for (let k = -1; k <= 1; k += 2) ctx.fillRect(a.x + k * 3.5 + sw * .1, a.y + 3, .8, 3.5); break;
      case 'jirones': ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + sw * .2, a.y + 3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(a.x - 2.5, a.y + 3); ctx.lineTo(a.x + 2.5, a.y + 3); ctx.lineTo(a.x + 1.6 + sw * .5, a.y + a.len * .6); ctx.lineTo(a.x + .4 + sw * .6, a.y + a.len * .45); ctx.lineTo(a.x - 1.2 + sw * .6, a.y + a.len * .8); ctx.lineTo(a.x - 2 + sw * .3, a.y + a.len * .5); ctx.fill(); break;
      case 'estandarte': ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x - 4, a.y); ctx.lineTo(a.x + 4, a.y); ctx.stroke(); ctx.fillStyle = '#7a2a30'; ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(a.x - 3, a.y); ctx.lineTo(a.x + 3, a.y); ctx.lineTo(a.x + 3 + sw * .4, a.y + a.len * .8); ctx.lineTo(a.x + sw * .4, a.y + a.len * .65); ctx.lineTo(a.x - 3 + sw * .4, a.y + a.len * .8); ctx.fill(); ctx.fillStyle = '#d8b878'; ctx.fillRect(a.x - .5 + sw * .15, a.y + 3, 1, a.len * .3); break;
      case 'tablilla': ctx.lineWidth = .4; ctx.beginPath(); ctx.moveTo(a.x - 2, a.y); ctx.lineTo(a.x - 2 + sw * .15, a.y + a.len * .5); ctx.moveTo(a.x + 2, a.y); ctx.lineTo(a.x + 2 + sw * .15, a.y + a.len * .5); ctx.stroke(); ctx.save(); ctx.translate(a.x + sw * .15, a.y + a.len * .5); ctx.rotate(sw * .04); ctx.fillStyle = '#6a4c32'; ctx.globalAlpha = .75; ctx.fillRect(-4, 0, 8, 6); ctx.fillStyle = '#e8dcc0'; ctx.globalAlpha = .5; ctx.fillRect(-.4, 1, .8, 4); ctx.restore(); break;
      default: ctx.lineWidth = M.n1 === 'cadena' ? 1.1 : .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(a.x + sw * .4, a.y + a.len * .5, ex, ey); ctx.stroke();
    }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
function pxNear2(t) {   // en pantalla, parallax 1.4, blobs fuera de foco que se mueven con el viento
  const A = cur.art, P = A && A.px; if (!P || window.__lite) return;
  const T = pxTema(cur), M = PX_MOTIVO[pxFam(cur)] || PX_MOTIVO.aldea;
  const oscuro = ['cueva', 'sumergida', 'minas', 'tinta', 'casa'].includes(pxFam(cur));
  const col = pxMix(T.fg || '#050505', T.mid, oscuro ? .5 : .25), claro = ['copo', 'burbuja', 'polvo', 'gota', 'brasa', 'luciernaga', 'incienso'].includes(M.n2);
  const spanX = VW + 80, spanY = VH + 60, vien = Math.sin(t * .7) * 14;
  ctx.save(); ctx.setTransform(S, 0, 0, S, 0, 0);
  for (const b of P.n2) {
    const ox = -cam.x * 1.4 + b.u * spanX * 2 + t * 6 * (b.ph - 3) + vien * b.s * .1, oy = -cam.y * 1.4 + b.v * spanY * 2 + t * (M.n2 === 'burbuja' ? -9 : 8);
    const x = ((ox % spanX) + spanX) % spanX - 40, y = ((oy % spanY) + spanY) % spanY - 30;
    ctx.globalAlpha = claro ? .36 : .38;   // r3: a .16-.2 no se veían; ahora se leen sin tapar
    if (claro) { ctx.fillStyle = { burbuja: '#a8f0ff', copo: '#ffffff', gota: '#9fd8e8', brasa: '#ff8a3c', luciernaga: '#d8f070', incienso: '#c8b8d8' }[M.n2] || '#e8d8b8'; ctx.beginPath(); ctx.arc(x, y, b.s * .9, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, b.s * 1.6, b.s * .6, b.rot + t * .4 * (b.ph - 3) * .3, 0, TAU); ctx.fill(); }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
{
  const _dl = drawLayer;
  drawLayer = function (L, ox, oy) {
    const A = cur && cur.art, ya = A && A.px && A.px.gen === artGen;
    if (A && !(A.px && A.px.gen === artGen) && L === A.far) { try { pxPintar(cur); } catch (e) { if (!pxPintar._e) { pxPintar._e = 1; console.error('parallax', e); } } }
    const P = A && A.px && A.px.gen === artGen ? A.px : null;
    if (P && L === A.mid) _dl(P.far1, ox * .7, oy * .7);   // far-1 va antes de mid (por encima de la bruma y de back)
    _dl.apply(this, arguments);
    if (P && L === A.far) { _dl(P.far3, ox * .12, oy * .12); _dl(P.far2, ox * .25, oy * .25); }
    if (P && L === A.fg) { if (!REDUCED) pxNear2(clock); }
    if (P) { const rep = window.__feel.capas; if (L === A.far) { rep.dibujadas = ['far-3', 'far-2']; rep.zona = cur.theme; } else if (L === A.mid) rep.dibujadas.push('far-1'); else if (L === A.fg) { rep.dibujadas.push('near-1', 'near-2'); } }
  };
  const _rays = drawRays;
  drawRays = function (t) { _rays.apply(this, arguments); if (cur.art && cur.art.px && !REDUCED) pxNear1(t); };
}
