/* ---------- Kōsuke, el buhonero (vendedor ambulante) ----------
   Aparece cerca de cada zona nueva con su baúl enorme. En la Aldea se metió en una tienda vacía de la
   Calle de los artesanos porque los soldados no lo dejan cruzar el puente.
   Vende el mapa de la zona, rumores (pistas de secretos), un fragmento de máscara, omamori (45-omamori.js)
   y el cordón que suma una ranura. Textos en BORRADOR. */
NPCS.kosuke = {
  nombre: 'Kōsuke', kanji: '商', color: '#b8892e', alto: 26,
  aspecto: { alto: 15, ropa: '#5a4a2a', hakama: '#2a2418', faja: '#2c5a5a', sombrero: 'kasa', colorSombrero: '#a08050', piel: '#dcb88e',
    atras(g, h, t) {   // el baúl: más alto que él, con cajoncitos, un farol y campanitas
      const x0 = -11, x1 = -2.4, y0 = -h * 1.62, y1 = -h * .3;
      g.fillStyle = '#3a2414'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = '#5a3a20'; g.fillRect(x0 + .8, y0 + .8, x1 - x0 - 1.6, y1 - y0 - 1.6);
      g.fillStyle = '#2a180c';
      for (let k = 1; k < 5; k++) g.fillRect(x0 + .8, y0 + k * (y1 - y0) / 5, x1 - x0 - 1.6, .5);
      g.fillRect((x0 + x1) / 2 - .25, y0 + .8, .5, (y1 - y0) * .4);
      g.fillStyle = '#c8a050'; for (let k = 0; k < 5; k++) g.fillRect((x0 + x1) / 2 - .6 + (k % 2 ? 2 : -2), y0 + (k + .5) * (y1 - y0) / 5 - .3, 1.2, .6);   // tiradores
      g.fillStyle = '#e8dcc0'; g.fillRect(x0 + 1.6, y0 + 1.6, 3, 4.6); g.fillStyle = C.shu; g.font = `700 2.6px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('萬', x0 + 3.1, y0 + 3.9);
      g.fillStyle = '#1c120a'; g.fillRect(x0 - .8, y0 - 1.4, x1 - x0 + 1.6, 1.4);   // tapa
      // farol colgando de una vara
      g.strokeStyle = '#2a1a10'; g.lineWidth = .5; g.beginPath(); g.moveTo(x0 + 1, y0 - 1); g.lineTo(x0 - 4, y0 - 4); g.stroke();
      const fy = y0 - 1 + Math.sin(t * 1.6) * .4;
      farolPapel(g, x0 - 4, fy + 2.4, 1.8, true);
      // campanitas que se mueven
      for (let k = 0; k < 2; k++) { const a = Math.sin(t * 3 + k) * .4; g.fillStyle = C.kin; circle(g, x0 - .4 + Math.sin(a) * 1.2, y1 - 5 - k * 3 + Math.cos(a) * .4, .7); }
    },
    extra(g, h) {   // tirantes del baúl
      g.strokeStyle = '#2a1a10'; g.lineWidth = .7; g.beginPath(); g.moveTo(-2.5, -h * .78); g.lineTo(1.6, -h * .5); g.stroke();
    } },
  *hablar(E, n, vez) {
    if (vez === 0) {
      yield E.decir('kosuke', [
        '¡Un cliente! ¿O un fantasma? …Mientras pague, da igual.',
        'Kōsuke, buhonero. El baúl más grande de las tres provincias: si existe, lo vendo. Si no existe, lo consigo.',
        'Los soldados no me dejan cruzar el puente, así que puse el negocio en esta tienda vacía. El dueño no se va a quejar.',
        'Ah, y el mon lo largan los soldados cuando caen. No me preguntes por qué los muertos andan con plata.',
      ]);
      yield* abrirTienda(E, 'kosuke');
      return;
    }
    const i = yield E.elegir(['Ver la mercancía', 'Charlar', 'Irse'], '¿Qué hacés?');
    if (i === 0) { yield* abrirTienda(E, 'kosuke'); yield E.decir('kosuke', 'Vuelva prontos. Y si se muere, vuelva igual.'); }
    else if (i === 1) {
      const charlas = [
        ['Si caés, la bolsa se te cae donde pisaste firme por última vez. Unos fuegos azules la cuidan.', 'Pero no esperan dos veces: si volvés a caer antes de buscarla, adiós mon.'],
        ['Los omamori se ponen al lado de una linterna. No me preguntes por qué: el fuego los despierta.', 'Y no te cuelgues todos: el cuerpo tiene lugar para pocos. Para más lugar, cordón. Tengo cordón.'],
        ['Las vasijas selladas son de la gente que escondía sus ahorros del recaudador.', 'Ya no las van a necesitar. Romperlas no es robar: es heredar.'],
      ];
      yield E.decir('kosuke', charlas[(save.charlas.kosuke || 0) % charlas.length]);
    } else yield E.decir('kosuke', 'Ojo con el puente. El capitán no es cliente: no compra, sólo cobra.');
  },
};

const RUMORES_KOSUKE = [
  'En el Molino, a media subida, la pared de la izquierda suena hueca. El molinero no era el único que escondía cosas.',
  'Si te tirás al pozo de la Plaza, mirá a la izquierda mientras caés: hay un nicho tras una pared rajada.',
  'El molinero escondía algo detrás de una barricada de bambú. Con tajos no alcanza: hay que desenvainar de golpe.',
  'En el Campanario, arriba a la izquierda, una pared no es pared. Del otro lado guardaban cosas que nadie debía leer.',
];
TIENDAS.kosuke = {
  vendedor: 'kosuke', titulo: 'El baúl de Kōsuke',
  articulos: [
    { id: 'mapa-aldea', nombre: 'Mapa de la Aldea quemada', kanji: '地', precio: 30,
      desc: 'Dibuja en tu mapa las salas de la aldea que todavía no pisaste.',
      hay: () => !save.mapas['Aldea quemada'], dar() { save.mapas['Aldea quemada'] = true; } },
    ...[
      ['Camino del exilio', 20], ['Bosque de bambú', 45], ['Cuevas del pozo', 60], ['Arrozales anegados', 80],
      ['Ciudad del castillo', 100], ['Muralla y torre', 120], ['Paso nevado', 140], ['Santuario del maestro', 160],
      ['Mil torii', 180], ['Forja de Kanemori', 170], ['Aldea sumergida', 150], ['Arena de los kenshi', 110],
    ].map(([zona, precio]) => ({
      id: 'mapa-' + zona.toLowerCase().replace(/[^\wñáéíóú]+/g, '-'),
      nombre: 'Mapa de ' + (zona.toLowerCase().startsWith('mil') || zona.toLowerCase().startsWith('arena') ? 'los ' : 'la ') + zona.toLowerCase(), kanji: '地', precio,
      desc: 'Dibuja en tu mapa las salas de ' + zona + ' que todavía no pisaste.',
      hay: () => !save.mapas[zona] && (save.visited || []).some(k => rooms[k] && rooms[k].zone === zona),
      dar() { save.mapas[zona] = true; },
    })),
    { id: 'rumor', nombre: 'Un rumor', kanji: '噂', precio: 8,
      desc: 'Kōsuke oye de todo. Por unas monedas te cuenta dónde la gente escondía cosas.',
      hay: () => (save.flags['rumores:kosuke'] || 0) < RUMORES_KOSUKE.length,
      dar() { save.flags['rumores:kosuke'] = (save.flags['rumores:kosuke'] || 0) + 1; },
      *despues(E) { yield E.decir('kosuke', ['Acercate, que las paredes oyen…', RUMORES_KOSUKE[save.flags['rumores:kosuke'] - 1]]); } },
    { id: 'fragmento', nombre: 'Fragmento de máscara', kanji: '面', precio: 100,
      desc: 'Un pedazo de máscara de laca. «Lo encontré en el camino», dice. No mira a los ojos.',
      hay: () => !save.flags['tienda:kosuke:fragmento'], dar() { save.flags['tienda:kosuke:fragmento'] = true; },
      *despues(E) { if (darFragmento()) yield* escenaRecuerdo(E, save.frags / 4 - 1); } },
    ...[['gato', 60], ['iman', 40], ['nudo', 50]].map(([id, precio]) => ({ id: 'om-' + id, nombre: OMAMORI[id].nombre, kanji: OMAMORI[id].kanji, precio,
      desc: OMAMORI[id].desc + ` (Omamori, ${OMAMORI[id].ranuras} ranura${OMAMORI[id].ranuras > 1 ? 's' : ''}.)`,
      hay: () => !save.omamori.includes(id), dar() { darOmamori(id); } })),
    { id: 'cordon', nombre: 'Cordón de amuletos', kanji: '紐', precio: 80,
      desc: 'Un cordón trenzado de cinco colores. Una ranura más para omamori.',
      hay: () => !save.flags['tienda:kosuke:cordon'],
      dar() { save.flags['tienda:kosuke:cordon'] = true; save.ranuras++; showBanner('紐', 'Cordón de amuletos', `Ahora tenés ${save.ranuras} ranuras para omamori.`, 3.2); } },
  ],
  *vacia(E) { yield E.decir('kosuke', 'Me dejaste el baúl pelado. Volvé cuando llegue el carro.'); },
};
