/* ---------- Personajes de las zonas (BORRADOR de textos) ----------
   - Mame, el tanuki que se esconde: uno en un secreto de cada zona. Contarlos da premios
     (3: un fragmento · 5: su omamori, que muestra las salas secretas en el mapa · 9: la madriguera grande).
     El del Bosque tiene la cabeza del leñador.
   - Kōsuke en cada zona nueva (Bosque, Arrozales, Ciudad, Paso): saluda distinto y vende el mapa de esa zona.
   - El cartógrafo de la Ciudad: mapas de las zonas que ya pisaste, más caros.
   - Kanemori (fantasma, Forja): con cuatro hierros de estrella forja la espada (cada tajo pega uno más).
   - El arco de Gonbei: Cuevas (de paso) → Ciudad → su hermano Heisuke en la Muralla → vuelta a Gonbei.
   - Misiones: el leñador sin cabeza (Bosque), la campesina que espera la lluvia (Arrozales, el Kappa del
     dique), el peregrino perdido (Paso, el jizō del camino).
   - La geisha que sabe del sello, el maestro del dōjō, O-Tsuya y Tetsu en el Santuario.
   mundo.py pone a cada uno (NPC_ZONA) en una sala sin enemigos. */

function* premioFragmento(E, quien) {
  yield E.aviso('面', 'Fragmento de máscara', quien ? `Te lo dio ${quien}.` : '', 2.6);
  if (darFragmento()) yield* escenaRecuerdo(E, save.frags / 4 - 1);
}
function* premioMon(E, n, txt) { save.mon = (save.mon || 0) + n; sfx('bolsa'); yield E.aviso('文', `${n} mon`, txt || '', 2.4); }
const zonaActual = () => cur ? cur.zone : '';

// ================= Mame =================
Object.assign(OMAMORI, {
  mame: { nombre: 'Hoja de Mame', kanji: '豆', color: '#9a7a3a', ranuras: 1, desc: 'La hoja que Mame se pone en la cabeza para transformarse. Con un mapa, ves también las salas secretas.' },
});
const MAME_DICE = {
  'Aldea quemada': ['¡Ay! ¡Me encontraste! Nadie me encuentra nunca.', 'Soy Mame. Me escondo. Es lo que mejor hago. Bueno, lo único.', 'Hay un yo en cada lugar escondido del valle. ¿A ver si los encontrás a todos?'],
  'Bosque de bambú': ['¡Otra vez vos! ¿Cómo hacés?', 'Tomá, esto lo encontré rodando por el bosque. Habla, pero no tiene boca. Creo que es de alguien.'],
  'Cuevas del pozo': ['Shh. Acá abajo hay cosas que no les gusta que las encuentren.', 'A mí sí. A mí me gusta que me encuentren. Un poquito.'],
  'Arrozales anegados': ['¡Achís! Me escondí en el barro y ahora soy un tanuki de barro.', 'No me mires así. Vos también estás todo tiznado.'],
  'Ciudad del castillo': ['¡Psst! Me disfracé de farol. Nadie sospechó.', 'Bueno, un perro sí. Los perros siempre sospechan.'],
  'Muralla y torre del castillo': ['Desde acá arriba se ve todo el valle. Hasta mi madriguera.', 'No te digo dónde está. Bueno… está debajo del agua. Ya dije demasiado.'],
  'Paso nevado': ['¡Br-r-r! Los tanukis no somos para la nieve.', 'Me escondí en una bola de nieve y la bola se fue rodando. Conmigo adentro.'],
  'Santuario del maestro': ['Tu maestro me daba arroz a escondidas. Decía que yo era el único que no le tenía miedo.', 'Yo sí le tenía miedo. Pero el arroz estaba rico.'],
  'Aldea sumergida': ['¡Llegaste a mi casa! ¡A mi casa de verdad!', 'Acá vivía antes del fuego. Antes del primer fuego, digo. El de hace cien años.'],
};
NPCS.mame = {
  nombre: 'Mame', kanji: '豆', color: '#a8784a', alto: 10,
  dibujar(g, n, t) {   // tanuki chiquito con una hoja en la cabeza
    const x = n.x, y = n.y, b = Math.abs(Math.sin(t * 3)) * .8;
    g.save(); g.translate(x, y); g.scale(n.face || 1, 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; ellipse(g, 0, 0, 5, 1);
    g.fillStyle = '#5a3a24'; ellipse(g, -4.5, -2.5, 2.4, 1.6, -.4); g.fillStyle = '#2a1a10'; g.fillRect(-6, -3.4, .8, 2);
    g.fillStyle = '#8a6040'; ellipse(g, 0, -3.6 - b, 3.6, 3.4);
    g.fillStyle = '#e0c8a0'; ellipse(g, .6, -3 - b, 2.2, 2.4);
    g.fillStyle = '#8a6040'; circle(g, 1.8, -7.6 - b, 2.6);
    g.fillStyle = '#2a1a10'; ellipse(g, 2.4, -7.6 - b, 1.8, 1); g.fillStyle = '#fff'; circle(g, 2.9, -7.8 - b, .35);
    g.fillStyle = '#8a6040'; circle(g, .4, -9.8 - b, .8); circle(g, 3.2, -9.8 - b, .8);
    g.fillStyle = '#6f9a4c'; g.save(); g.translate(1.6, -10.6 - b); g.rotate(-.3 + Math.sin(t * 2) * .2); ellipse(g, 0, 0, 2.6, .9); g.restore();
    g.restore();
  },
  *hablar(E, n) {
    const k = 'mame:' + cur.key, z = zonaActual();
    if (save.flags[k]) { yield E.decir('mame', ['¿Todavía acá? Andá a buscarme a otro lado. Es más divertido.']); return; }
    save.flags[k] = true; save.mame = (save.mame || 0) + 1;
    yield E.decir('mame', MAME_DICE[z] || ['¡Me encontraste! Otra vez.']);
    if (z === 'Bosque de bambú' && !save.flags['cabeza']) {
      save.flags['cabeza'] = true;
      yield E.aviso('頭', 'Una cabeza', 'Habla, pero no tiene boca. El leñador del bosque la anda buscando.', 3.6);
    }
    const c = save.mame;
    yield E.aviso('豆', `Mame ${c}/9`, 'Hay un Mame escondido en un secreto de cada zona.', 2.6);
    if (c === 3) yield* premioFragmento(E, 'Mame');
    if (c === 5 && !save.omamori.includes('mame')) { darOmamori('mame', true); yield E.aviso(OMAMORI.mame.kanji, OMAMORI.mame.nombre, 'Omamori: con mapa, se ven las salas secretas.', 3.6); }
    if (c === 9) yield E.decir('mame', ['¡Todos! ¡Me encontraste todo yo!', 'Te voy a contar un secreto de verdad: abajo de mi casa hay otra casa. Y abajo de esa, nada.', 'No vayas. Bueno, andá. Pero no le digas a nadie que te dije.']);
  },
};

// ================= Kōsuke en cada zona =================
const KOSUKE_ZONA = {
  'Bosque de bambú': ['¡El cliente fantasma! Crucé el puente detrás tuyo. Gracias por despejar.', 'El bosque es bonito pero el bambú me raya el baúl. Comprá algo, así pesa menos.'],
  'Arrozales anegados': ['Kōsuke, buhonero anfibio. El baúl flota, ¿sabías? Yo no.', 'Por acá vendo el mapa de los arrozales. Hay mucha agua y poca señal.'],
  'Ciudad del castillo': ['¡Bienvenido a la sucursal central! Acá tengo cosas que no llevo al campo.', 'Precios de ciudad, claro. Es la ciudad.'],
  'Paso nevado': ['Último puesto antes de la cumbre. Más arriba no subo: el frío me congela los precios.', 'Si volvés de allá arriba, contame qué hay. Si no volvés, no me debés nada.'],
};
const _hablarKosuke = NPCS.kosuke.hablar;
NPCS.kosuke.hablar = function* (E, n, vez) {
  const z = zonaActual();
  if (!KOSUKE_ZONA[z]) { yield* _hablarKosuke(E, n, vez); return; }
  if (!save.flags['kosuke:' + z]) { save.flags['kosuke:' + z] = true; yield E.decir('kosuke', KOSUKE_ZONA[z]); }
  yield* abrirTienda(E, 'kosuke');
  yield E.decir('kosuke', 'Vuelva prontos. Y si se muere, vuelva igual.');
};
const MAPAS_ZONA = [['Bosque de bambú', 40], ['Cuevas del pozo', 45], ['Arrozales anegados', 45], ['Ciudad del castillo', 60], ['Muralla y torre del castillo', 60],
  ['Forja de Kanemori', 55], ['Paso nevado', 70], ['Santuario del maestro', 80], ['Aldea sumergida', 70], ['Mil torii', 60], ['Arena de los kenshi', 30], ['Del otro lado', 90]];
const articuloMapa = (zona, precio, cuando) => ({ id: 'mapa:' + zona, nombre: 'Mapa: ' + zona, kanji: '地', precio,
  desc: `Dibuja en tu mapa las salas de ${zona} que todavía no pisaste.`,
  hay: () => !save.mapas[zona] && cuando(), dar() { save.mapas[zona] = true; } });
TIENDAS.kosuke.articulos.splice(1, 0, ...MAPAS_ZONA.filter(([z]) => KOSUKE_ZONA[z] || z === 'Cuevas del pozo' || z === 'Muralla y torre del castillo')
  .map(([z, pr]) => articuloMapa(z, pr, () => zonaActual() === z || (z === 'Cuevas del pozo' && zonaActual() === 'Bosque de bambú') || (z === 'Muralla y torre del castillo' && zonaActual() === 'Ciudad del castillo'))));
TIENDAS.kosuke.articulos.push(
  { id: 'cordon2', nombre: 'Cordón de cinco colores, doble', kanji: '紐', precio: 220, desc: 'Otro cordón trenzado. Una ranura más para omamori.',
    hay: () => zonaActual() === 'Ciudad del castillo' && !save.flags['tienda:kosuke:cordon2'],
    dar() { save.flags['tienda:kosuke:cordon2'] = true; save.ranuras++; showBanner('紐', 'Cordón doble', `Ahora tenés ${save.ranuras} ranuras para omamori.`, 3.2); } },
  { id: 'fragmento2', nombre: 'Otro fragmento de máscara', kanji: '面', precio: 260, desc: '«Este sí lo encontré en el camino. Te lo juro por el baúl.»',
    hay: () => zonaActual() === 'Paso nevado' && !save.flags['tienda:kosuke:fragmento2'], dar() { save.flags['tienda:kosuke:fragmento2'] = true; },
    *despues(E) { if (darFragmento()) yield* escenaRecuerdo(E, save.frags / 4 - 1); } },
);

// ================= el cartógrafo (Ciudad) =================
NPCS.cartografo = {
  nombre: 'Ino, el cartógrafo', kanji: '図', color: '#7a9a6a', alto: 16,
  aspecto: { alto: 16, ropa: '#4a5a4a', hakama: '#2a3028', faja: '#c8b070', sombrero: 'moño', pelo: '#3a3a3a',
    extra(g, h, t) { g.fillStyle = '#e8dcc0'; g.fillRect(2.5, -h * .62, 4.5, 2.4); g.fillStyle = '#5a3a20'; g.fillRect(2.2, -h * .63, .6, 2.6); g.fillRect(6.8, -h * .63, .6, 2.6); } },
  *hablar(E, n, vez) {
    if (vez === 0) yield E.decir('cartografo', ['Ino, cartógrafo del clan. Ex cartógrafo: el clan ya no quiere mapas de la montaña.', 'Dibujo lo que la gente me cuenta. Si estuviste en un lugar, te vendo su mapa. Si no, no: no vendo mentiras.']);
    yield* abrirTienda(E, 'cartografo');
  },
};
TIENDAS.cartografo = {
  vendedor: 'cartografo', titulo: 'Mapas de Ino',
  articulos: MAPAS_ZONA.map(([z, pr]) => articuloMapa(z, Math.round(pr * 1.4), () => Object.values(rooms).some(r => r.zone === z && save.visited.includes(r.key)))),
  *vacia(E) { yield E.decir('cartografo', 'Ya tenés todo lo que sé. Andá a ver algo nuevo y volvé a contarme.'); },
};

// ================= Kanemori, el herrero fantasma (Forja) =================
NPCS.kanemori = {
  nombre: 'Kanemori', kanji: '兼', color: '#8ab0d8', alto: 17,
  dibujar(g, n, t) {
    g.save(); g.globalAlpha = .62 + Math.sin(t * 2) * .08;
    figura(g, n.x, n.y - 2 - Math.sin(t * 1.5), n.face, t, { alto: 17, ancho: 1.2, ropa: '#5a6a8a', hakama: '#2a3248', faja: '#8ab0d8', sombrero: 'vincha', pelo: '#c8d0e0', piel: '#c8d8f0',
      extra(g2, h) { g2.fillStyle = '#4a5068'; g2.fillRect(2.5, -h * .55, 1, 7); g2.fillStyle = '#6a7090'; g2.fillRect(1, -h * .58, 4, 2.4); } });
    g.globalCompositeOperation = 'lighter'; softGlow(g, n.x, n.y - 10, 22, '140,180,255', .25);
    g.restore();
  },
  *hablar(E, n, vez) {
    const h = save.hierro || 0;
    if (save.flags['espada:estrella']) { yield E.decir('kanemori', ['La hoja canta, ¿la oís? Es hierro de estrella: corta lo que no se ve.', 'Cuidala. Y no la claves donde no debés.']); return; }
    if (vez === 0) yield E.decir('kanemori', ['¿Un vivo en mi fragua? Hace años que no viene nadie. Bueno: hace años que no vengo yo tampoco.', 'Kanemori. Forjé la espada de tu maestro con hierro que cayó del cielo.', 'Quedan cuatro vetas de ese hierro en estas minas. Traémelas y te forjo la tuya de nuevo.']);
    if (h >= 4) {
      yield E.decir('kanemori', ['Cuatro. Cuatro estrellas caídas. Dame la espada.', '…', 'Listo. No la mires mucho: es tímida.']);
      save.flags['espada:estrella'] = true;
      yield E.aviso('鍛', 'Espada de hierro de estrella', 'Cada tajo pega uno más.', 4);
    } else if (vez > 0) yield E.decir('kanemori', h ? `Tenés ${h}. Me faltan ${4 - h}. Las vetas brillan en la oscuridad, como ojos.` : 'Las vetas brillan en la oscuridad, como ojos. Tres golpes y salen.');
  },
};

// ================= el arco de Gonbei y Heisuke =================
const ASP_GONBEI = () => NPCS.gonbei.aspecto;
NPCS['gonbei-cuevas'] = {
  nombre: 'Gonbei', kanji: '権', color: '#b0703a', alto: 15, get aspecto() { return ASP_GONBEI(); },
  *hablar(E, n, vez) {
    if (vez === 0) {
      yield E.decir('gonbei-cuevas', ['¡Vos! ¿Qué hacés acá abajo? …¿Yo? Buscaba un atajo al castillo.', 'Dicen que las cuevas llegan hasta la ciudad. Dicen muchas cosas. Ninguna con mapa.', 'Tomá, para el camino. Si encontrás a Heisuke antes que yo, ya sabés.']);
      yield* premioMon(E, 40, 'Gonbei te convida.');
    } else yield E.decir('gonbei-cuevas', 'Sigo buscando el atajo. Si lo encontrás, no me lo digas: quiero encontrarlo yo.');
  },
};
NPCS['gonbei-ciudad'] = {
  nombre: 'Gonbei', kanji: '権', color: '#b0703a', alto: 15, get aspecto() { return ASP_GONBEI(); },
  *hablar(E, n, vez) {
    if (save.flags['heisuke:avisado'] && !save.flags['mision:heisuke:hecha']) {
      save.flags['mision:heisuke:hecha'] = true;
      yield E.decir('gonbei-ciudad', ['¿Que lo viste? ¿Que viene? ¿Que dijo que la guardia era para que no SALGA algo?', '…', 'Bueno. Igual viene. Eso es lo importante. Tomá, era de nuestra madre.']);
      yield* premioFragmento(E, 'Gonbei');
      return;
    }
    if (save.flags['mision:heisuke:hecha']) { yield E.decir('gonbei-ciudad', 'Heisuke ya bajó. Está en la casa de té, contando cosas que no debería. Igual que yo.'); return; }
    yield E.decir('gonbei-ciudad', vez === 0 ? ['Llegué a la ciudad. Sin atajo, por la puerta, como un tonto.', 'La muralla está ahí nomás. Heisuke está arriba. Yo no subo: me conocen.'] : 'La muralla, arriba. Heisuke. Igual a mí, con menos panza.');
  },
};
NPCS.heisuke = {
  nombre: 'Heisuke', kanji: '平', color: '#8a7a5a', alto: 15,
  aspecto: { alto: 15, ancho: 1.05, ropa: '#4a3a2a', hakama: '#22180e', faja: '#262020', sombrero: 'jingasa', piel: '#d0ac88',
    extra(g, h) { g.strokeStyle = '#6a4a2a'; g.lineWidth = .7; g.beginPath(); g.moveTo(3, -h * .1); g.lineTo(5.5, -h * 1.25); g.stroke(); g.fillStyle = '#c8ccd8'; g.beginPath(); g.moveTo(5.5, -h * 1.25); g.lineTo(6.2, -h * 1.45); g.lineTo(4.9, -h * 1.3); g.fill(); } },
  *hablar(E, n, vez) {
    if (save.flags['heisuke:avisado']) { yield E.decir('heisuke', 'Ya bajo, ya bajo. Termino la guardia y bajo. Diez años de guardia: un rato más no me mata.'); return; }
    if (save.flags['mision:heisuke']) {
      save.flags['heisuke:avisado'] = true;
      yield E.decir('heisuke', ['¿Gonbei te mandó? ¿Gonbei, mi hermano, el que se escapó?', '…¿Está bien? ¿Sigue tomando? Claro que sigue tomando.', 'Escuchá: decile que esta guardia no es contra nadie de afuera. Es para que nadie suba… y para que nada baje.', 'Bajo cuando termine el turno. Decíselo.']);
      yield E.aviso('願', 'Misión', 'Contale a Gonbei, en la Ciudad, que su hermano va a bajar.', 3.6);
      return;
    }
    yield E.decir('heisuke', vez === 0 ? ['Alto. …No, no te voy a detener. Ya pasaron cosas peores por acá.', 'Heisuke, de guardia. Diez años de guardia. Mirando la montaña.'] : 'La montaña está quieta hoy. Eso es bueno.');
  },
};

// ================= misiones de las zonas =================
NPCS.lenador = {
  nombre: 'El leñador sin cabeza', kanji: '樵', color: '#8a6a4a', alto: 15,
  aspecto: { alto: 15, ancho: 1.1, ropa: '#5a4a32', hakama: '#2a2218', faja: '#6a5a3a', piel: 'rgba(0,0,0,0)', sombrero: null,
    extra(g, h, t) { g.fillStyle = '#3a2a1a'; g.fillRect(-4.5, -h * .95, 1, 8); g.fillStyle = '#9a9aa8'; g.beginPath(); g.moveTo(-4.5, -h * .98); g.lineTo(-8, -h * 1.05); g.lineTo(-7.5, -h * .8); g.fill();
      g.fillStyle = 'rgba(180,200,255,.35)'; circle(g, .5, -h * .98, 1.4 + Math.sin(t * 3) * .3); } },
  *hablar(E, n, vez) {
    if (save.flags['mision:cabeza:hecha']) { yield E.decir(null, 'El leñador se acomoda la cabeza, la saca, la vuelve a poner. «Así está mejor», dice la cabeza.'); return; }
    if (save.flags['cabeza']) {
      save.flags['mision:cabeza:hecha'] = true;
      yield E.decir(null, ['Le das la cabeza. El leñador la gira hasta que queda derecha.', '«¡Ahora sí veo! ¡Y veo… que el bosque está igual de feo!»', '«Tomá. Lo encontré en un tronco. Por algo los árboles no hablan.»']);
      yield* premioFragmento(E, 'el leñador');
      return;
    }
    yield E.decir(null, vez === 0 ? ['Un leñador sin cabeza te señala el bosque con el hacha. Después se señala el cuello.', 'De algún lado llega una voz finita: «¡Acá! ¡Acá! …No, más lejos.»'] : 'El leñador te señala otra vez el bosque. Su cabeza sigue en algún lado.');
    if (vez === 0) yield E.aviso('願', 'Misión nueva', 'La cabeza del leñador anda por el bosque. Alguien que se esconde la tendrá.', 3.6);
  },
};
NPCS.campesina = {
  nombre: 'O-Haru', kanji: '春', color: '#9aa04a', alto: 14,
  aspecto: { alto: 14, ropa: '#6a7a4a', hakama: '#3a3a28', faja: '#c8b070', sombrero: 'kasa', colorSombrero: '#c8a860', encorvada: true },
  *hablar(E, n, vez) {
    if (save.flags['mision:lluvia:hecha']) { yield E.decir('campesina', 'Este año hay arroz. Poquito, pero hay. Vení a comer cuando quieras.'); return; }
    if (save.flags['jefe:kappa-dique']) {
      save.flags['mision:lluvia:hecha'] = true;
      yield E.decir('campesina', ['¡El agua corre otra vez por los canales! ¿Fuiste vos? ¿Le ganaste al kappa?', 'Mi abuela decía que el kappa del dique cerraba las compuertas cuando nadie lo saludaba.', 'Tomá: lo que ahorré para la ofrenda. Ya no hace falta ofrenda: ahora te tengo a vos.']);
      yield* premioMon(E, 120, 'O-Haru te paga con lo que ahorró.');
      yield* premioFragmento(E, 'O-Haru');
      return;
    }
    yield E.decir('campesina', vez === 0 ? ['Espero la lluvia. Hace diez años que espero la lluvia.', 'Llueve, sí. Pero el agua no llega: el kappa del dique se la queda toda.'] : 'Sigo esperando. El kappa sigue en el dique.');
    if (vez === 0) yield E.aviso('願', 'Misión nueva', 'O-Haru espera el agua: el Kappa del dique la retiene.', 3.6);
  },
};
NPCS.peregrino = {
  nombre: 'Peregrino perdido', kanji: '巡', color: '#c8c0a8', alto: 16,
  aspecto: { alto: 16, ropa: '#e0dccc', hakama: '#b8b4a4', faja: '#6a5a3a', sombrero: 'kasa', colorSombrero: '#c8b080',
    extra(g, h) { g.strokeStyle = '#6a5a3a'; g.lineWidth = .8; g.beginPath(); g.moveTo(4, 0); g.lineTo(4.6, -h * 1.1); g.stroke(); g.fillStyle = C.kin; circle(g, 4.6, -h * 1.1, .9); } },
  *hablar(E, n, vez) {
    if (save.flags['mision:jizo:hecha']) { yield E.decir('peregrino', 'Ahora sí sé por dónde bajar. Gracias, ronin. Que el jizō te cuide.'); return; }
    if (save.flags['leido:paso-1']) {
      save.flags['mision:jizo:hecha'] = true;
      yield E.decir('peregrino', ['¿Viste el jizō del camino? ¿Con el sombrero de paja?', 'Se lo puse yo cuando subía. Desde ahí lo uso para no perderme: el jizō mira siempre hacia la aldea.', 'Bajo por donde mira. Tomá: lo llevaba para dejarlo en el santuario. Pero vos vas a llegar antes.']);
      yield* premioFragmento(E, 'el peregrino');
      return;
    }
    yield E.decir('peregrino', vez === 0 ? ['Me perdí. Subí hace diez años a pedirle al maestro que apague el fuego.', 'Y me perdí. Diez años. ¿Viste un jizō con sombrero en el camino? Mi único punto de referencia.'] : '¿Viste el jizō del sombrero? Si lo encontrás, avisame para dónde mira.');
    if (vez === 0) yield E.aviso('願', 'Misión nueva', 'El peregrino busca el jizō del sombrero, en el Paso nevado.', 3.6);
  },
};

// ================= otros personajes =================
NPCS.geisha = {
  nombre: 'Kikuyo', kanji: '菊', color: '#d07a8a', alto: 16,
  aspecto: { alto: 16, ropa: '#8a2a4a', hakama: '#4a1a2a', faja: '#d8a445', sombrero: 'moño', pelo: '#101014', piel: '#f4ece4' },
  *hablar(E, n, vez) {
    if (vez === 0) yield E.decir('geisha', ['Un ronin en la casa de té. Qué novedad. ¿Vino a escuchar o a preguntar?', 'Los generales me cuentan cosas cuando toman. El señor Kuroda también.']);
    const i = yield E.elegir(['El sello de la montaña', 'El señor Kuroda', 'Irse'], '¿De qué querés hablar?');
    if (i === 0) yield E.decir('geisha', ['Dicen que hay un sello en el santuario. Una espada clavada sostiene algo que no tiene nombre.', 'Y que un sello así necesita dos cosas: una hoja, y alguien que se quede.']);
    else if (i === 1) yield E.decir('geisha', ['Kuroda no es malo. Tiene miedo, que es peor.', 'Cerró el paso para que nadie subiera a sacar la espada. A veces llora cuando toma. Yo no lo digo.']);
    else yield E.decir('geisha', 'Vuelva cuando quiera. El té no se enfría: se enfría la gente.');
  },
};
NPCS['maestro-dojo'] = {
  nombre: 'Maestro Sōzen', kanji: '宗', color: '#c8a060', alto: 17,
  aspecto: { alto: 17, ancho: 1.1, ropa: '#e8e0d0', hakama: '#2a2420', faja: '#5a3a22', sombrero: 'moño', pelo: '#c8c0b8' },
  *hablar(E, n, vez) {
    if (save.flags['jefe:maestro-armas'] && !save.flags['dojo:premio']) {
      save.flags['dojo:premio'] = true;
      yield E.decir('maestro-dojo', ['Le ganaste a mi mejor alumno. Él también se fue de su montaña, ¿sabías?', 'Tomá este cinturón. En mi época se ataban amuletos en él.']);
      save.ranuras++; yield E.aviso('帯', 'Cinturón del dōjō', `Ahora tenés ${save.ranuras} ranuras para omamori.`, 3.4);
      return;
    }
    yield E.decir('maestro-dojo', vez === 0 ? ['Bienvenido al dōjō. Primero se aprende a caer. Después, a levantarse.', 'Si querés pelear, adentro te espera el maestro de armas. Si querés aprender, también.'] : 'El maestro de armas sigue esperando. Él no se cansa: es su único defecto.');
  },
};
NPCS['otsuya-santuario'] = {
  nombre: 'O-Tsuya', kanji: '艶', color: '#e0b060', alto: 14, get aspecto() { return NPCS.otsuya.aspecto; },
  *hablar(E, n, vez) {
    if (vez === 0) yield E.decir('otsuya-santuario', ['Llegaste. Sabía que ibas a llegar: yo encendí las linternas para eso.', 'Hay algo que no te dije en la aldea. Él no era sólo tu maestro.', 'Era mi marido. Y se quedó del otro lado para que el valle siguiera durmiendo.', 'No te pido que lo salves. Te pido que, si lo ves, le digas que las linternas siguen prendidas.']);
    else yield E.decir('otsuya-santuario', 'Las linternas siguen prendidas. Decíselo.');
  },
};
NPCS['tetsu-santuario'] = {
  nombre: 'Tetsu', kanji: '鉄', color: '#7f93b8', alto: 17, get aspecto() { return NPCS.tetsu.aspecto; },
  esta: () => !!save.flags['jefe:tetsu3'],
  *hablar(E, n, vez) {
    yield E.decir('tetsu-santuario', vez === 0 ? ['No me mires así. Perdí, y ya está.', 'Quería la espada para ser el que se queda. Para que no fueras vos.', 'Andá. Yo cuido la puerta de abajo. Esta vez sí.'] : 'Andá. Yo cuido la puerta.');
  },
};
