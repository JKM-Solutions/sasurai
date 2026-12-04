/* ---------- Diccionario visual de Sasurai ----------
   Se compila en diccionario.html (tools/build.mjs) con TODO el código del juego, menos 99-init.
   Cada entrada dibuja con las mismas funciones que usa el juego: si cambia el arte del juego,
   cambia el diccionario. Para sumar una entidad nueva: agregar un objeto a DICC.

   Entrada: { sec, id, nombre, jp, desc, fuente, w, h, z, estados: [{ nombre, draw(g, t) }] }
     w,h = tamaño del lienzo en unidades del mundo; z = zoom (px de pantalla por unidad). */
const DICC = [];
const SEC = {
  pj: 'Protagonista — sprites',
  pjp: 'Protagonista — dibujado por código',
  npc: 'Personajes',
  enem: 'Enemigos',
  obj: 'Objetos',
  terr: 'Terreno',
  hud: 'Interfaz',
  esc: 'Escenarios',
  pal: 'Paleta',
};

// --- Protagonista: cada animación del títere (src/sprites/player/<anim>/frame_N.png) ---
const ANIM_INFO = {
  idle: ['Quieto', '静', 'Respira y mece la bufanda; la mano descansa cerca de la empuñadura.', 'en el piso sin moverse', PLAYER_ANIM_FPS.idle],
  run: ['Corrida', '走', 'Ciclo de 8 dibujos: contacto, carga, paso y vuelo, y lo mismo con la otra pierna.', 'en el piso con velocidad (avanza 1 frame cada ' + RUN_PX_POR_FRAME + ' px recorridos)', Math.round(RUN / RUN_PX_POR_FRAME)],
  jump_up: ['Salto (subida)', '跳', 'Impulso con rodilla alta; la bufanda cuelga.', 'en el aire subiendo', PLAYER_ANIM_FPS.air],
  fall: ['Caída', '落', 'Piernas abiertas buscando el piso; bufanda y faldón suben.', 'en el aire cayendo rápido', PLAYER_ANIM_FPS.air],
  slash_side: ['Tajo lateral', '斬', 'Guardia, corte y seguimiento: avanza según el progreso del ataque.', 'atacar hacia adelante', 0],
  slash_up: ['Tajo arriba', '昇', 'Agacha, corta vertical y termina arriba.', 'atacar mirando arriba', 0],
  slash_down: ['Tajo abajo', '墜', 'En el aire, piernas recogidas y hoja al piso: es el del rebote.', 'atacar hacia abajo en el aire', 0],
  dash: ['Impulso', '迅', 'El cuerpo se tira adelante y todo flamea atrás.', 'impulso (dash)', PLAYER_ANIM_FPS.dash],
  hurt: ['Golpe recibido', '傷', 'Retrocede doblado con el sombrero ladeado.', 'mientras dura el empujón del golpe', PLAYER_ANIM_FPS.hurt],
};
const ORDEN = Object.keys(ANIM_INFO);
const animNames = Object.keys(PLAYER_SPRITES).sort((a, b) => (ORDEN.indexOf(a) + 1 || 99) - (ORDEN.indexOf(b) + 1 || 99));
for (const name of animNames) {
  const frames = PLAYER_SPRITES[name];
  const [nombre, jp, desc, cuando, fps] = ANIM_INFO[name] || [name, '', '', '', 6];
  const f = fps || 6;
  DICC.push({
    sec: 'pj', id: 'pj-' + name, nombre, jp, desc: `${desc} Se usa: ${cuando}.`,
    fuente: `src/sprites/player/${name}/ · ${frames.length} frames · ${fps ? fps + ' fps' : 'por progreso del ataque'}`,
    w: 48, h: 64, z: 3, sprite: true, frames,
    estados: [{ nombre: 'animado', draw(g, t) { const im = frames[Math.floor(t * f) % frames.length]; if (spriteReady(im)) g.drawImage(im, 0, 0); } }],
  });
}

// --- Protagonista procedural (el que se ve con G) ---
const roninPose = (k) => Object.assign({ phase: 0, run: false, air: false, fall: false, t: 0, k: 0, drawn: false, dash: false,
  aim: 'side', blink: false, hatTilt: 0, sx: 1, sy: 1, lean: 0, bob: 0, swing: 0 }, k);
DICC.push({
  sec: 'pjp', id: 'pj-procedural', nombre: 'Ronin (código)', jp: '浪人', fuente: 'src/js/23-entities-art.js · drawRonin',
  desc: 'La versión dibujada por código. En el juego se alterna con la tecla G.',
  w: 40, h: 34, z: 5,
  estados: [
    { nombre: 'quieto', draw(g, t) { g.translate(20, 31); drawRonin(g, roninPose({ t })); } },
    { nombre: 'corriendo', draw(g, t) { g.translate(20, 31); drawRonin(g, roninPose({ t, run: true, phase: t * 5, lean: .16, bob: -Math.abs(Math.sin(t * 5)) * .8 })); } },
    { nombre: 'aire', draw(g, t) { g.translate(20, 31); drawRonin(g, roninPose({ t, air: true })); } },
    { nombre: 'tajo', draw(g, t) { g.translate(20, 31); drawRonin(g, roninPose({ t, drawn: true, k: (t * 2) % 1 })); } },
  ],
});

// --- Enemigos ---
const ashi = (st, extra) => (g, t) => {
  drawAshigaru(g, Object.assign({ x: 14, y: 10, w: 12, h: 14, dir: 1, st, anim: t, stT: 0.32 - (t % 0.32), hurt: 0, kbT: 0, alive: true }, extra && extra(t)), t);
};
DICC.push({
  sec: 'enem', id: 'ashigaru', nombre: 'Ashigaru', jp: '足軽', fuente: 'src/js/23-entities-art.js · drawAshigaru · tile «ashigaru» (e)',
  desc: 'Lancero de a pie. Patrulla, carga la lanza (brilla en rojo) y embiste. 2 golpes. Títere: art-lab/pixelforge/scripts/ashigaru_puppet.py.',
  w: 52, h: 28, z: 5,
  estados: [
    { nombre: 'patrulla', draw: ashi('walk') },
    { nombre: 'carga', draw: ashi('wind') },
    { nombre: 'embestida', draw: ashi('lunge') },
    { nombre: 'golpeado', draw: ashi('walk', () => ({ hurt: 1, kbT: 0.1 })) },
    { nombre: 'cadáver', draw(g, t) { drawAshigaru(g, { x: 14, y: 10, w: 12, h: 14, dir: 1, st: 'walk', anim: 0, hurt: 0, kbT: 0, alive: false }, t, '#07060c'); } },
  ],
});
const oni = (extra) => (g, t) => drawOnibi(g, Object.assign({ x: 10, y: 10 + Math.sin(t * 2) * 2, w: 10, h: 10, anim: 0, hurt: 0, dir: 1 }, extra), t);
DICC.push({
  sec: 'enem', id: 'onibi', nombre: 'Onibi', jp: '鬼火', fuente: 'src/js/23-entities-art.js · drawOnibi · tile «onibi» (f)',
  desc: 'Fuego fatuo: patrulla de lado a lado subiendo y bajando, y suelta chispas. 1 golpe. Títere: art-lab/pixelforge/scripts/onibi_puppet.py.', w: 30, h: 30, z: 5, dark: true,
  estados: [{ nombre: 'flotando', draw: oni() }, { nombre: 'golpeado', draw: oni({ hurt: 1 }) }],
});

// los enemigos comunes de cada zona (46-bestiario.js, 47-48): una tarjeta por bestia, con sus estados
const TIPO_TXT = { patrulla: 'patrulla', salta: 'salta hacia vos', vuela: 'vuela', tirador: 'dispara', techo: 'colgado del techo', ninja: 'humo y tajo',
  gira: 'gira al acercarte', alarma: 'da la alarma', rueda: 'rueda', trampa: 'trampa (no se rompe)', copia: 'te imita', nada: 'atraviesa paredes' };
for (const d of Object.values(BESTIAS)) {
  const W = Math.max(30, d.w + 26 + (d.golpe ? d.golpe[0] : 0)), Hh = d.h + 14;
  const caja = (st, extra) => (g, t) => drawBestia(g, Object.assign({ def: d, x: (W - d.w) / 2, y: Hh - d.h - 2, w: d.w, h: d.h, dir: 1, st, stT: .3, anim: t,
    hurt: 0, aire: false, vx: 20, vy: 0, oculto: st === 'oculto', alerta: false }, extra), t, extra && extra.mono);
  const estados = [];
  if (d.oculto) estados.push({ nombre: 'escondido', draw: caja('oculto') });
  if (d.tipo === 'techo') estados.push({ nombre: 'colgado', draw: caja('colgado') });
  estados.push({ nombre: d.tipo === 'vuela' || d.vuela ? 'volando' : 'quieto/patrulla', draw: caja('base') });
  if (d.tipo === 'salta') estados.push({ nombre: 'en el aire', draw: caja('base', { aire: true }) });
  if (d.tipo !== 'trampa' && d.tipo !== 'nada') estados.push({ nombre: 'prepara', draw: caja('prepara') });
  if (d.golpe || d.embiste || d.picada || d.tipo === 'ninja' || d.tipo === 'gira') estados.push({ nombre: 'ataca', draw: caja('ataque') });
  if (d.guardia) estados.push({ nombre: 'abierto', draw: caja('abierto') });
  estados.push({ nombre: 'golpeado', draw: caja('base', { hurt: 1 }) });
  if (!d.invulnerable) estados.push({ nombre: 'cadáver', draw: caja('base', { mono: '#07060c' }) });
  const rasgos = [TIPO_TXT[d.tipo] || d.tipo, d.guardia ? 'guardia de frente' : '', d.firme ? 'firme' : '', d.oculto ? 'se esconde' : ''].filter(Boolean).join(', ');
  DICC.push({ sec: 'enem', id: 'bestia-' + d.id, nombre: d.nombre, jp: d.kanji || '', fuente: `src/js/47/48-bestias · BESTIAS['${d.id}'] · objeto «enemigo» ${d.id}`,
    desc: `${d.zona}: ${rasgos}. ${d.invulnerable ? 'No se le puede pegar.' : d.hp + ' golpe' + (d.hp > 1 ? 's' : '') + '.'} Dibujo provisorio (procedural).`,
    w: W, h: Hh, z: d.w > 15 ? 4 : 5, dark: !!d.luz, estados });
}

// minijefes y jefes de las zonas (49-jefes-zonas.js): sus poses
for (const [id, J] of Object.entries(JEFES)) {
  const d = J.g; if (!d) continue;
  const Wd = d.w + 60, Hd = d.h + 30;
  const pose = (st, mov, extra) => (g, t) => dibujarJefeG(g, Object.assign({ x: (Wd - d.w) / 2, y: Hd - d.h - 4, w: d.w, h: d.h, dir: 1, anim: t, st, stT: .15,
    mov: mov ? { n: mov } : null, hurt: 0, fase: 1, ondas: [], enAire: false }, extra), d, t, extra && extra.mono);
  const nombres = [...new Set(d.golpes.concat(d.golpes2).map(m => m.n))];
  const estados = [{ nombre: 'quieto', draw: pose('base') }];
  for (const n of nombres.slice(0, 2)) estados.push({ nombre: n, draw: pose('golpe', n) });
  estados.push({ nombre: 'fase 2', draw: pose('grito', null, { fase: 2 }) }, { nombre: 'vencido', draw: pose('base', null, { mono: '#07060c' }) });
  DICC.push({ sec: 'enem', id: 'jefe-' + id, nombre: (d.minijefe ? 'Minijefe: ' : 'Jefe: ') + d.nombre, jp: d.kanji, fuente: `src/js/49-jefes-zonas.js · jefeG('${id}') · escena «jefe-${id}»`,
    desc: `${d.sub || ''}. ${d.hp} golpes; ${d.mueve === 'suelo' ? 'pelea en el piso' : d.mueve === 'vuela' ? 'vuela' : 'no se mueve'}. Golpes: ${nombres.join(', ')}. Dibujo provisorio.`,
    w: Wd, h: Hd, z: 2, dark: !!d.luz, estados });
}

// --- Objetos ---
DICC.push({
  sec: 'obj', id: 'toro', nombre: 'Tōrō (linterna de piedra)', jp: '灯籠', fuente: 'src/js/23-entities-art.js · drawToro · tile «linterna» (S)',
  desc: 'Punto de guardado. Al encenderla se vuelve el lugar de reaparición y cura.', w: 24, h: 28, z: 5,
  estados: [
    { nombre: 'apagada', draw(g, t) { drawToro(g, 12, 26, false, t); } },
    { nombre: 'encendida', draw(g, t) { drawToro(g, 12, 26, true, t); } },
  ],
});
for (const [k, nombre, desc, tile] of [
  ['D', 'Pergamino de la grulla', 'Da el doble salto.', 'grulla (D)'],
  ['H', 'Pergamino del iai', 'Da el impulso (dash).', 'iai (H)'],
  ['R', 'La espada del maestro', 'Al tomarla se termina el juego (pantalla de victoria).', 'espada (R)'],
  ['M', 'Fragmento de máscara', 'Cada 4 fragmentos suman una máscara de vida.', 'fragmento (M)'],
]) {
  DICC.push({
    sec: 'obj', id: 'pickup-' + k, nombre, jp: PK[k].k, desc, fuente: `src/js/23-entities-art.js · drawPickup · tile «${tile}»`,
    w: 30, h: 40, z: 4, dark: true,
    estados: [{ nombre: 'flotando', draw(g, t) { drawPickup(g, { t: k, x: 9, y: 22, bob: 0 }, t); } }],
  });
}
DICC.push({
  sec: 'obj', id: 'palanca', nombre: 'Palanca', jp: '槓桿', fuente: 'src/js/23-entities-art.js · drawLever · tile «palanca» (L)',
  desc: 'Se golpea con la espada para abrir un portón.', w: 24, h: 28, z: 5,
  estados: [
    { nombre: 'sin activar', draw(g, t) { drawLever(g, { x: 7, y: 10, on: false, swing: 0 }, t); } },
    { nombre: 'activada', draw(g, t) { drawLever(g, { x: 7, y: 10, on: true, swing: 0 }, t); } },
  ],
});

// --- Moneda (43-moneda.js) ---
DICC.push({
  sec: 'obj', id: 'mon', nombre: 'Mon (moneda)', jp: '文', fuente: 'src/js/43-moneda.js · moneda · la sueltan los enemigos',
  desc: 'La moneda del juego. Los enemigos la sueltan al morir; se junta pasando cerca. Las de 5 son doradas y más grandes.', w: 30, h: 16, z: 6,
  estados: [
    { nombre: '1 mon', draw(g, t) { moneda(g, 15, 8, 2, Math.sin(t * 1.5) * .7, false); } },
    { nombre: '5 mon', draw(g, t) { moneda(g, 15, 8, 2.6, Math.sin(t * 1.5) * .7, true); } },
  ],
});
DICC.push({
  sec: 'obj', id: 'vasija', nombre: 'Vasija sellada', jp: '壺', fuente: 'src/js/43-moneda.js · drawVasija · objeto «vasija» en Tiled (nombre = mon)',
  desc: 'Ahorros escondidos: se rompe en tres tajos y larga su mon de a tercios. Premio de los rincones ocultos.', w: 24, h: 22, z: 5,
  estados: [0, 1, 2].map(n => ({ nombre: n ? `${n} golpe${n > 1 ? 's' : ''}` : 'entera', draw(g, t) { drawVasija(g, { x: 6, y: 5, w: 12, h: 14, golpes: n, temb: 0 }, t); } })),
});
DICC.push({
  sec: 'obj', id: 'bolsa', nombre: 'Bolsa perdida', jp: '袋', fuente: 'src/js/43-moneda.js · drawBolsa · save.bolsa',
  desc: 'Al morir, tu mon queda acá, donde pisaste firme por última vez. Tocala para recuperarlo; si volvés a morir antes, se pierde.', w: 30, h: 24, z: 5, dark: true,
  estados: [{ nombre: 'flotando', draw(g, t) { drawBolsa(g, { x: 10, y: 6, w: 10, h: 12 }, t); } }],
});
DICC.push({
  sec: 'hud', id: 'contador-mon', nombre: 'Contador de mon', jp: '文', fuente: 'src/js/43-moneda.js · drawMonHUD',
  desc: 'Debajo del emblema: el mon que llevás. Sube de a poco y muestra «+n» al juntar.', w: 80, h: 24, z: 2.5, dark: true,
  estados: [{ nombre: 'normal', draw(g, t) { HUDMON.ver = 128; HUDMON.masT = 1; HUDMON.mas = 5; g.save(); g.translate(-8, -64); drawMonHUD(g, t); g.restore(); } }],
});

// --- Omamori (45-omamori.js) ---
DICC.push({
  sec: 'obj', id: 'vasijas-bioma', nombre: 'Vasijas de cada bioma (y el cofre)', jp: '壺', fuente: 'src/js/50-objetos.js · DIBUJO_VASIJA · por el tema de la sala; 60 mon o más = cofre',
  desc: 'La misma vasija sellada, vestida según la zona: cesto de bambú, olla de barro, tinaja de arroz, caja de laca, arcón, crisol, hielo, caja de ofrendas, coral, tintero, ofrenda del torii. Los premios grandes son cofres.',
  w: 26, h: 24, z: 5,
  estados: Object.keys(DIBUJO_VASIJA).map(est => ({ nombre: est, draw(g, t) { g.save(); g.translate(13, 21); DIBUJO_VASIJA[est](g, { golpes: 0 }, t); g.restore(); } })),
});
DICC.push({
  sec: 'obj', id: 'hierro', nombre: 'Hierro de estrella', jp: '鉄', fuente: 'src/js/50-objetos.js · drawHierro · objeto «hierro» en Tiled (nombre = id)',
  desc: 'Cuatro vetas en la Forja. Tres tajos y es tuyo. Kanemori mejora la espada con ellas.', w: 26, h: 22, z: 5, dark: true,
  estados: [0, 1, 2].map(n => ({ nombre: n ? `${n} golpe${n > 1 ? 's' : ''}` : 'entera', draw(g, t) { const h = hierros; hierros = [{ x: 6, y: 7, w: 14, h: 12, golpes: n, temb: 0 }]; drawHierro(g, t); hierros = h; } })),
});
DICC.push({
  sec: 'obj', id: 'lecturas-formas', nombre: 'Lecturas: formas', jp: '札', fuente: 'src/js/41-personajes.js · drawLectura · DIBUJO_LECTURA (50-objetos.js) · objeto «lectura»',
  desc: 'Cartel de madera y lápida (Aldea), jizō con babero, ema (tablillas votivas), pergamino en atril y piedra-mirador (眺).', w: 26, h: 28, z: 5,
  estados: ['cartel', 'lapida', 'jizo', 'ema', 'pergamino', 'mirador'].map(f => ({ nombre: f, draw(g, t) { drawLectura(g, { x: 13, y: 26, id: 'dicc-' + f, lectura: { forma: f } }, t); } })),
});
for (const [id, d] of Object.entries(OMAMORI)) DICC.push({
  sec: 'obj', id: 'om-' + id, nombre: 'Omamori: ' + d.nombre, jp: d.kanji, fuente: `OMAMORI.${id} · src/js/45-omamori.js · objeto «omamori» en Tiled (nombre «${id}»)`,
  desc: `${d.desc} Ocupa ${d.ranuras} ranura${d.ranuras > 1 ? 's' : ''}.`, w: 24, h: 24, z: 5, dark: true,
  estados: [{ nombre: 'colgando', draw(g, t) { softGlow(g, 12, 12, 14, '255,220,150', .35); amuleto(g, 12, 13, 1, d.color, d.kanji, t); } }],
});

// --- Terreno (tiles especiales) ---
const tileCard = (id, nombre, jp, desc, fuente, fn) => DICC.push({
  sec: 'terr', id, nombre, jp, desc, fuente, w: 48, h: 32, z: 4, static: true,
  estados: [{ nombre: '3 tiles', draw(g) { for (let i = 0; i < 3; i++) fn(g, i * TILE, TILE, seeded(7 + i), i); } }],
});
tileCard('estacas', 'Estacas', '竹槍', 'Pinchos de bambú: dañan al tocarlas.', 'src/js/22-terrain.js · stakes · tile «estacas» (^)', (g, x, y, r) => stakes(g, x, y, r));
tileCard('barricada', 'Barricada', '柵', 'Se rompe con el impulso.', 'src/js/22-terrain.js · barricade · tile «barricada» (B)', (g, x, y, r) => { barricade(g, x, y - TILE, true, false, r); barricade(g, x, y, false, true, r); });
tileCard('agrietada', 'Pared agrietada', '罅', 'Casi igual a la roca: esconde un recoveco. Se rompe a espadazos.', 'src/js/22-terrain.js · cracks · tile «agrietada» (X)', (g, x, y, r) => { g.fillStyle = '#2a2836'; g.fillRect(x, y - TILE, TILE, TILE * 2); cracks(g, x, y, r); });
tileCard('porton', 'Portón', '門', 'Cierra el paso hasta que se activa su palanca.', 'src/js/22-terrain.js · gate · tile «porton» (G)', (g, x, y) => { gate(g, x, y - TILE, false); gate(g, x, y, false); });

// --- Interfaz ---
DICC.push({
  sec: 'hud', id: 'mascara', nombre: 'Máscara de vida', jp: '面', fuente: 'src/js/26-hud.js · drawMask',
  desc: 'Cada máscara es un punto de vida.', w: 30, h: 30, z: 3, dark: true,
  estados: [
    { nombre: 'llena', draw(g, t) { drawMask(g, 15, 15, true, t, 0); } },
    { nombre: 'vacía', draw(g, t) { drawMask(g, 15, 15, false, t, 0); } },
  ],
});

// --- Personajes (NPCS, 41-personajes.js y 6x-historia-*.js): figura por código hasta tener títere ---
for (const [id, def] of Object.entries(NPCS)) {
  if (def.soloDialogo) continue;
  DICC.push({
    sec: 'npc', id: 'npc-' + id, nombre: def.nombre, jp: def.kanji, fuente: `NPCS.${id} · src/js/6x-historia-*.js · capa «objetos» de Tiled (clase npc, nombre «${id}»)`,
    desc: 'Personaje. Se habla con ↑ al lado. Figura provisoria dibujada por código (falta su títere).',
    w: 30, h: 30, z: 5,
    estados: [{ nombre: 'quieto', draw(g, t) { if (def.dibujar) def.dibujar(g, { x: 13, y: 27, face: 1 }, t); else figura(g, 13, 27, 1, t, def.aspecto || {}); } }],
  });
}

// --- Escenarios: una captura real de una sala por bioma, con el render del juego ---
const ESC_INFO = { aldea: 'Aldea quemada', bambu: 'Bambusal', castillo: 'Castillo', cueva: 'Cueva', templo: 'Templo', arrozal: 'Arrozales', ciudad: 'Ciudad del castillo', dojo: 'Dōjō', minas: 'Forja (minas)', nieve: 'Paso nevado', sumergida: 'Aldea sumergida', tinta: 'Del otro lado', torii: 'Mil torii' };
for (const theme of Object.keys(TH)) {
  DICC.push({
    sec: 'esc', id: 'esc-' + theme, nombre: ESC_INFO[theme] || theme, jp: '', fuente: `TH.${theme} · src/js/21-backgrounds.js`,
    desc: 'Captura de una sala del bioma con el render del juego (fondo, parallax, terreno, entidades).',
    w: 0, h: 0, z: 1, escena: theme, estados: [],
  });
}

// --- Paleta ---
DICC.push({ sec: 'pal', id: 'paleta', nombre: 'Paleta del juego', jp: '色', fuente: 'src/js/00-config.js · C', desc: 'Colores con nombre que usa el arte.', w: 0, h: 0, z: 1, paleta: true, estados: [] });

/* ---------- Página ---------- */
const FONDOS = [['washi', '#efe6d2'], ['blanco', '#ffffff'], ['cielo aldea', TH.aldea?.sky?.[1]], ['bambú', TH.bambu?.sky?.[1]],
  ['castillo', TH.castillo?.sky?.[1]], ['templo', TH.templo?.sky?.[1]], ['cueva', TH.cueva?.sky?.[1]], ['negro', '#050507']].filter(f => f[1]);
const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const vivos = [];
let fondo = FONDOS[0][1];

function capturaEscena(theme) {
  const room = Object.values(rooms).find(r => r.theme === theme);
  if (!room) return null;
  enterRoom(room.key);
  const sp = room.ents.find(e => e.t === 'p' || e.t === 'S') || room.ents[0];
  p.x = sp ? sp.x * TILE + 3 : room.w / 2; p.y = sp ? (sp.y + 1) * TILE - p.h : room.h / 2; p.face = 1;
  p.vx = p.vy = 0; p.onGround = true; snapScarf(); snapCam(); fade = 0; roomLabel = null;
  render(1.5); while (pixCola.length) pixTick(1e9); render(1.5);   // en el diccionario, pixelar ya
  const c = mk(cv.width, cv.height); c.getContext('2d').drawImage(cv, 0, 0);
  return { c, sala: room.name || room.key };
}

function armar() {
  const root = $('#dicc'), nav = $('#dicc-nav'), main = $('#dicc-main');
  const barra = $('#dicc-fondos');
  for (const [n, c] of FONDOS) {
    const b = el('button', 'fondo', n); b.style.setProperty('--c', c);
    b.onclick = () => { fondo = c; document.querySelectorAll('.fondo').forEach(x => x.classList.toggle('on', x === b)); };
    if (c === fondo) b.classList.add('on');
    barra.appendChild(b);
  }
  for (const [sk, titulo] of Object.entries(SEC)) {
    const items = DICC.filter(d => d.sec === sk);
    if (!items.length) continue;
    const sec = el('section'); sec.id = 'sec-' + sk;
    sec.appendChild(el('h2', null, titulo));
    const lista = el('div', 'grid');
    const navSec = el('div', 'nav-sec'); navSec.appendChild(el('a', 'nav-h', titulo)).href = '#sec-' + sk;
    for (const d of items) {
      const card = el('article', 'card'); card.id = d.id; card.dataset.q = (d.nombre + ' ' + d.jp + ' ' + d.desc + ' ' + d.fuente).toLowerCase();
      const head = el('header');
      head.appendChild(el('h3', null, d.nombre));
      if (d.jp) head.appendChild(el('span', 'jp', d.jp));
      card.appendChild(head);
      card.appendChild(el('p', 'desc', d.desc));
      const est = el('div', 'estados');
      if (d.escena) {
        const cap = capturaEscena(d.escena);
        if (cap) { cap.c.className = 'escena'; est.appendChild(cap.c); card.querySelector('.desc').textContent += ` Sala: ${cap.sala}.`; }
      } else if (d.paleta) {
        for (const [n, c] of Object.entries(C)) {
          if (typeof c !== 'string') continue;
          const s = el('div', 'sw'); s.style.background = c; s.title = n + ' ' + c;
          s.appendChild(el('span', null, n)); est.appendChild(s);
        }
      } else {
        for (const s of d.estados) {
          const fig = el('figure');
          const c = el('canvas'); c.width = d.w * d.z; c.height = d.h * d.z; c.style.width = c.width + 'px'; c.style.height = c.height + 'px';
          fig.appendChild(c); fig.appendChild(el('figcaption', null, s.nombre));
          est.appendChild(fig);
          vivos.push({ c, g: c.getContext('2d'), d, s, card });
        }
        if (d.sprite) {   // tira de frames sueltos debajo
          const tira = el('div', 'tira');
          d.frames.forEach((im, i) => {
            const c = el('canvas'); c.width = 48 * 2; c.height = 64 * 2; c.title = 'frame ' + i; c.style.width = '96px'; c.style.height = '128px';
            const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
            const pinta = () => g.drawImage(im, 0, 0, 96, 128);
            if (spriteReady(im)) pinta(); else im.addEventListener('load', pinta);
            tira.appendChild(c);
          });
          est.appendChild(tira);
        }
      }
      card.appendChild(est);
      card.appendChild(el('code', 'fuente', d.fuente));
      lista.appendChild(card);
      const a = el('a', 'nav-i', d.nombre); a.href = '#' + d.id; navSec.appendChild(a);
    }
    sec.appendChild(lista); main.appendChild(sec); nav.appendChild(navSec);
  }
  $('#dicc-q').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.card').forEach(c => { c.hidden = q && !c.dataset.q.includes(q); });
  });
  $('#dicc-n').textContent = DICC.length + ' entradas';
  // índice: scroll suave sin ensuciar el historial (antes cada clic era un «atrás» más)
  nav.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    const dest = document.getElementById(a.getAttribute('href').slice(1)); if (!dest) return;
    dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', a.getAttribute('href'));
    document.querySelectorAll('.card.marcada').forEach(c => c.classList.remove('marcada'));
    if (dest.classList.contains('card')) dest.classList.add('marcada');
    root.classList.remove('indice-abierto');
  });
  $('#dicc-indice').onclick = () => root.classList.toggle('indice-abierto');
  const arriba = $('#dicc-arriba');
  arriba.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  addEventListener('scroll', () => arriba.classList.toggle('ver', scrollY > 600), { passive: true });
  root.hidden = false;
  if (location.hash) { const d = document.getElementById(location.hash.slice(1)); if (d) setTimeout(() => d.scrollIntoView({ block: 'start' }), 50); }
  requestAnimationFrame(animar);
}

function animar(now) {
  const t = now / 1000;
  for (const v of vivos) {
    if (v.card.hidden) continue;
    const { g, c, d, s } = v;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = d.dark && (fondo === '#ffffff' || fondo === '#efe6d2') ? '#1a1a24' : fondo;
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingEnabled = !d.sprite;
    g.scale(d.z, d.z);
    try { s.draw(g, d.static ? 0 : t); } catch (e) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#c8382a'; g.font = '11px sans-serif'; g.fillText('error: ' + e.message, 4, 14); }
  }
  requestAnimationFrame(animar);
}

/* arranque: igual que el juego pero sin título ni bucle */
if (/[?&]liso\b/.test(location.search)) prefs.pixelEsc = false;   // ?liso: escenarios sin pixelar (para comparar)
else if (/[?&]pix\b/.test(location.search)) prefs.pixelEsc = true;
fit();
setupWorld(false);
state = 'dicc';
addEventListener('keydown', e => e.stopPropagation(), true);   // ni G ni V del juego mientras se escribe en el buscador   // no «play»: así el teclado del juego no se come las flechas ni el espacio (scroll)
const esperar = [...Object.values(PLAYER_SPRITES).flat(), ...Object.values(ENT_SPRITES).flatMap(c => Object.values(c).flat())].filter(i => !spriteReady(i)).map(i => new Promise(r => { i.onload = i.onerror = r; }));
Promise.all(esperar).then(armar);
