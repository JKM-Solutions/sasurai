// Compila Sasurai en un solo index.html.
// Uso:  node tools/build.mjs
// - Une los archivos de src/js en orden (00-…, 01-…) dentro de una función.
// - Lee el mundo de Tiled (maps/sasurai.world) y cada sala (.tmj) y los incrusta como WORLD_DATA.
// - Avisa si hay salidas que no llevan a ninguna sala.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = p => fs.readFileSync(path.join(root, p), 'utf8');
const TILE = 16;
const THEMES = ['aldea', 'bambu', 'castillo', 'cueva', 'templo', 'casa', 'arrozal', 'ciudad', 'dojo', 'minas', 'nieve', 'sumergida', 'tinta', 'torii'];   // casa: interiores (21c-casa.js)
const CHAR = { terreno: '#', estacas: '^', barricada: 'B', inicio: 'p', linterna: 'S', grulla: 'D', iai: 'H', espada: 'R', ashigaru: 'e', onibi: 'f', agrietada: 'X', porton: 'G', palanca: 'L', agua: 'W', tinta: 'K', argolla: 'A', corriente: 'V', fragmento: 'M', reja: 'T', hielo: 'I', cristal: 'Q', ofuda: 'O', fantasma: 'P', brasa: 'E', 'espinas-bambu': 'J', barro: 'U', fragil: 'Y', sierra: 'C', alarma: 'N', kago: 'Z' };
const errors = [], warnings = [];

// ---- Tileset: id de tile → carácter del juego ----
const tilesets = {};
function loadTileset(file) {
  if (tilesets[file]) return tilesets[file];
  const ts = JSON.parse(rd(path.join('maps', file)));
  const map = {};
  for (const t of ts.tiles || []) {
    const cls = t.type || t.class;
    if (CHAR[cls]) map[t.id] = CHAR[cls]; else warnings.push(`El tile ${t.id} de ${file} tiene una clase desconocida: "${cls}"`);
  }
  return (tilesets[file] = map);
}

// ---- Mundo ----
const world = JSON.parse(rd('maps/sasurai.world'));
const rooms = [];
for (const m of world.maps) {
  const key = path.basename(m.fileName, '.tmj');
  const map = JSON.parse(rd(path.join('maps', m.fileName)));
  const where = `sala "${key}"`;
  if (map.tilewidth !== TILE || map.tileheight !== TILE) errors.push(`${where}: los tiles deben medir ${TILE}×${TILE}`);
  if (map.infinite) errors.push(`${where}: el mapa no puede ser infinito`);
  if (m.x % TILE || m.y % TILE) errors.push(`${where}: su posición en el mundo debe ser múltiplo de ${TILE} px`);
  const prop = n => (map.properties || []).find(q => q.name === n)?.value;
  const name = prop('nombre') || key, theme = prop('tema') || 'aldea', zone = prop('zona') || name;
  const interior = !!prop('interior'), estilo = prop('estilo') || '', secreta = !!prop('secreta'), oscuro = !!prop('oscuro');
  const extra = { fondo: prop('fondo'), tinte: prop('tinte'), habilidad: prop('habilidad'), jefe: prop('jefe'), minijefe: prop('minijefe'), viento: prop('viento'), ventisca: prop('ventisca'), avalancha: prop('avalancha'), ofuda: prop('ofuda'), calor: prop('calor'), sierras: prop('sierras'), alarmaRefuerzos: prop('alarma-refuerzos'), compuertas: prop('compuertas'), kagoNombre: prop('kago-nombre') };   // fichas del armado (las muestra el visor)   // ofuda: patrón de notas de la flauta; calor: daño/segundo si no tenés ceniza
  if (!THEMES.includes(theme)) errors.push(`${where}: tema "${theme}" desconocido (usá ${THEMES.join(', ')})`);
  const ts = map.tilesets[0], tmap = loadTileset(ts.source);
  const w = map.width, h = map.height;
  const grid = Array.from({ length: h }, () => Array(w).fill('.'));
  for (const layer of map.layers) {
    if (layer.type !== 'tilelayer') continue;
    layer.data.forEach((raw, i) => {
      const gid = raw & 0x1fffffff;
      if (!gid) return;
      const ch = tmap[gid - ts.firstgid];
      if (ch) grid[Math.floor(i / w)][i % w] = ch;
    });
  }
  // capas de objetos: NPCs (punto, clase «npc»), disparadores de escena (rectángulo, clase «escena»),
  // puertas, lecturas y vasijas con mon (punto, clase «vasija», nombre = cantidad)
  const objs = [];
  for (const layer of map.layers) {
    if (layer.type !== 'objectgroup') continue;
    for (const o of layer.objects) {
      const cls = o.type || o.class, id = (o.name || '').trim();
      if (!['npc', 'escena', 'puerta', 'lectura', 'vasija', 'omamori', 'enemigo', 'hierro', 'hito'].includes(cls)) { warnings.push(`${where}: objeto «${id}» con clase desconocida «${cls}» (usá npc, escena, puerta, lectura, vasija, omamori, enemigo, hierro o hito)`); continue; }
      if (cls === 'vasija' && !(+id > 0)) { errors.push(`${where}: la vasija «${id}» tiene que llamarse con la cantidad de mon (p. ej. «25»)`); continue; }
      if (!id) { errors.push(`${where}: un objeto «${cls}» no tiene nombre (el nombre es el id)`); continue; }
      if (cls !== 'escena' && cls !== 'hito') objs.push({ t: cls, id, x: Math.round(o.x), y: Math.round(o.y) });
      else objs.push({ t: cls, id, x: Math.round(o.x), y: Math.round(o.y), w: Math.round(o.width), h: Math.round(o.height) });
    }
  }
  const rows = grid.map(r => r.join(''));
  // lecturas y vasijas se leen/rompen sólo si pisás: |pies − y| < 6 → el objeto tiene que apoyarse sobre piso sólido, con aire encima
  for (const o of objs) {
    if (!['lectura', 'vasija', 'omamori', 'npc'].includes(o.t)) continue;
    const tx = Math.floor(o.x / 16), ty = Math.round(o.y / 16), sol = (c, f) => f >= grid.length || c < 0 || c >= w || '#IQXGOPJY'.includes(grid[f]?.[c] ?? '.');
    if (!(sol(tx, ty) && !sol(tx, ty - 1))) warnings.push(`${where}: «${o.id}» (${o.t}) en (${o.x},${o.y}) no se apoya sobre un piso sólido (¿flota o está enterrado? el piso empieza en y=${(() => { for (let f = Math.max(0, ty - 4); f < Math.min(grid.length, ty + 6); f++) if (sol(tx, f) && !sol(tx, f - 1)) return f * 16; return '?'; })()})`);
  }
  if (!rows.some(r => /[pSDHRefLM]/.test(r)) && !rows.some(r => r.includes('.'))) warnings.push(`${where}: está vacía`);
  rooms.push({ key, name, zone, theme, x: m.x, y: m.y, rows, objs, interior, estilo, secreta, oscuro, ...Object.fromEntries(Object.entries(extra).filter(([, v]) => v)) });
}
if (rooms.filter(r => r.rows.some(row => row.includes('p'))).length !== 1) errors.push('Tiene que haber exactamente un tile de "inicio" en todo el mundo');

// ---- Salas superpuestas ----
for (let i = 0; i < rooms.length; i++) for (let j = i + 1; j < rooms.length; j++) {
  const a = rooms[i], b = rooms[j], aw = a.rows[0].length * TILE, ah = a.rows.length * TILE, bw = b.rows[0].length * TILE, bh = b.rows.length * TILE;
  if (a.x < b.x + bw && a.x + aw > b.x && a.y < b.y + bh && a.y + ah > b.y) errors.push(`Las salas "${a.key}" y "${b.key}" se superponen en el mundo`);
}

// ---- Puertas: cada nombre tiene que aparecer exactamente dos veces (las dos puntas) ----
{ const cuenta = {};
  for (const r of rooms) for (const o of r.objs) if (o.t === 'puerta') (cuenta[o.id] ||= []).push(r.key);
  for (const [id, rs] of Object.entries(cuenta)) if (rs.length !== 2) errors.push(`La puerta «${id}» aparece ${rs.length} vez/veces (${rs.join(', ')}): tiene que haber dos con el mismo nombre`); }

// ---- Salidas sin destino: celdas abiertas en el borde que no dan a otra sala ----
// las barricadas (B) cuentan como paso: se rompen con el impulso
const open = (r, tx, ty) => { const c = r.rows[ty]?.[tx]; return c !== undefined && c !== '#' && c !== 'I'; };
function roomAt(wx, wy) { return rooms.find(r => wx >= r.x && wx < r.x + r.rows[0].length * TILE && wy >= r.y && wy < r.y + r.rows.length * TILE); }
for (const r of rooms) {
  const w = r.rows[0].length, h = r.rows.length;
  const check = (tx, ty, dx, dy) => {
    if (!open(r, tx, ty)) return;
    const wx = r.x + tx * TILE + 8 + dx * 16, wy = r.y + ty * TILE + 8 + dy * 16;
    const o = roomAt(wx, wy);
    if (!o) warnings.push(`sala "${r.key}": salida en (${tx},${ty}) que no lleva a ninguna sala`);
    else if (!open(o, Math.floor((wx - o.x) / TILE), Math.floor((wy - o.y) / TILE))) warnings.push(`sala "${r.key}": la salida en (${tx},${ty}) choca contra una pared de "${o.key}"`);
  };
  for (let x = 0; x < w; x++) { check(x, 0, 0, -1); check(x, h - 1, 0, 1); }
  for (let y = 0; y < h; y++) { check(0, y, -1, 0); check(w - 1, y, 1, 0); }
}

if (warnings.length) console.warn('Avisos:\n  ' + warnings.join('\n  '));
if (errors.length) { console.error('Errores:\n  ' + errors.join('\n  ')); process.exit(1); }

// ---- Sprites inlineados como data URIs ----
// src/sprites/<categoria>/<nombre>.png            -> SPRITES[categoria][nombre] = dataURI (string)
// src/sprites/<categoria>/<nombre>/frame_N.png    -> SPRITES[categoria][nombre] = [dataURI, ...]  (animación)
const spritesDir = path.join(root, 'src/sprites');
const sprites = {};
const toDataURI = p => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
if (fs.existsSync(spritesDir)) {
  for (const cat of fs.readdirSync(spritesDir)) {
    const catDir = path.join(spritesDir, cat);
    if (!fs.statSync(catDir).isDirectory()) continue;
    sprites[cat] = {};
    for (const entry of fs.readdirSync(catDir)) {
      const entryPath = path.join(catDir, entry);
      const st = fs.statSync(entryPath);
      if (st.isDirectory()) {
        const frames = fs.readdirSync(entryPath).filter(f => f.endsWith('.png')).sort();
        sprites[cat][entry] = frames.map(f => toDataURI(path.join(entryPath, f)));
      } else if (entry.endsWith('.png')) {
        sprites[cat][entry.replace(/\.png$/, '')] = toDataURI(entryPath);
      }
    }
  }
}
const spritesBytes = Object.values(sprites).reduce(
  (n, c) => n + Object.values(c).reduce(
    (m, v) => m + (Array.isArray(v) ? v.reduce((s, u) => s + u.length, 0) : v.length), 0), 0);

// ---- Código ----
const jsDir = path.join(root, 'src/js');
const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();
const code = files.map(f => `// ===== ${f} =====\n` + fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');
const game = `(() => {\n'use strict';\nconst WORLD_DATA = ${JSON.stringify(rooms)};\nconst SPRITES = ${JSON.stringify(sprites)};\n${code}\n})();`;
const tpl = rd('src/index.html');
if (!tpl.includes('/*@@GAME@@*/')) { console.error('Falta /*@@GAME@@*/ en src/index.html'); process.exit(1); }
const out = tpl.replace('/*@@GAME@@*/', () => game);
fs.writeFileSync(path.join(root, 'index.html'), out);
const spriteSummary = Object.entries(sprites).map(([c, m]) => `${c}:${Object.keys(m).length}`).join(', ') || 'ninguno';
console.log(`index.html listo: ${rooms.length} salas, ${files.length} archivos de código, ${(out.length / 1024).toFixed(0)} KB (sprites: ${spriteSummary}, ${(spritesBytes / 1024).toFixed(1)} KB)`);

// ---- Páginas de herramientas: diccionario.html y visor.html ----
// Mismo código del juego, pero en lugar de 99-init corre su propio script, que usa las funciones del
// juego (si cambia el arte del juego, cambian ellas). Su fragmento HTML va al principio del <body>.
//   diccionario: cada entidad, objeto, tile, animación y escenario
//   visor: todas las salas renderizadas en su lugar del mundo + notas del mapa (tools/servidor.py)
function herramienta(salida, js, html, titulo) {
  const codigo = files.filter(f => f !== '99-init.js')
    .map(f => `// ===== ${f} =====\n` + fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');
  const prog = `(() => {\n'use strict';\nconst WORLD_DATA = ${JSON.stringify(rooms)};\nconst SPRITES = ${JSON.stringify(sprites)};\n${codigo}\n// ===== ${path.basename(js)} =====\n${rd(js)}\n})();`;
  const out = tpl.replace('/*@@GAME@@*/', () => prog)
    .replace(/<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
    .replace(/<body([^>]*)>/, (m) => m + '\n' + rd(html));
  fs.writeFileSync(path.join(root, salida), out);
  console.log(`${salida} listo (${(out.length / 1024).toFixed(0)} KB)`);
}
herramienta('diccionario.html', 'src/dicc/diccionario.js', 'src/dicc/diccionario.html', 'Sasurai — diccionario');
herramienta('visor.html', 'src/visor/visor.js', 'src/visor/visor.html', 'Sasurai — visor del mapa');
