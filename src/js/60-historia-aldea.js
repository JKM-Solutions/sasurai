/* ---------- Historia: Aldea quemada (personajes, escenas y recuerdos) ----------
   Textos en BORRADOR (docs/biblia.md). El protagonista no habla: responde con elecciones. */

/* O-Tsuya, la del farol: cuida las linternas de piedra. Al final: la esposa del maestro. */
NPCS.otsuya = {
  nombre: 'O-Tsuya', kanji: '燈', color: '#c9963a', alto: 15,
  aspecto: { alto: 15, ropa: '#4b3f55', hakama: '#2a2230', faja: '#8a6a3a', sombrero: 'moño', pelo: '#d9d4cc', encorvada: true,
    extra(g, h, t, hx, hy) {   // farol en una vara, con llama
      g.strokeStyle = '#3a2a1a'; g.lineWidth = .7; g.beginPath(); g.moveTo(4.5, 0); g.lineTo(5.2, -h * 1.02); g.lineTo(7.4, -h * 1.02); g.stroke();
      const fy = -h * 1.02 + 3.6 + Math.sin(t * 1.3) * .3;
      softGlow(g, 7.4, fy, 14, '255,180,90', .35);
      g.fillStyle = '#e8b45a'; ellipse(g, 7.4, fy, 1.8, 2.4); g.fillStyle = '#fff1c8'; ellipse(g, 7.2, fy + .3, .6, 1.1);
      g.fillStyle = '#20140c'; g.fillRect(6, fy - 2.7, 2.8, .6); g.fillRect(6, fy + 2.1, 2.8, .6);
    } },
  *hablar(E, n, vez) {
    if (vez === 0) {
      yield E.decir('otsuya', [
        'Ah… un caminante. Hacía mucho que nadie bajaba por el Camino del exilio.',
        'Me llamo Tsuya. Cuido las linternas de piedra: mientras una arda, la aldea no termina de morirse.',
        'Si encontrás una apagada, encendela y descansá a su lado. El fuego se acuerda de quien lo prende.',
      ]);
      return;
    }
    const i = yield E.elegir(['Preguntar por el maestro', 'Preguntar por el incendio', 'Nada, gracias'], '¿Qué le preguntás?');
    if (i === 0) yield E.decir('otsuya', [
      'Tu maestro venía a esta plaza a comprar sal. Siempre pagaba de más y se iba antes de que le dieran el vuelto.',
      '…Sí, sé quién sos. Tenés su forma de pararte.',
    ]);
    else if (i === 1) yield E.decir('otsuya', [
      'Todos dicen que fueron los soldados del castillo.',
      'Pero fijate: no tocan las linternas. Ni una. Uno pensaría que quemarían todo, ¿no?',
    ]);
    else yield E.decir('otsuya', 'Andá con cuidado. Las luces azules que flotan… no les tengas miedo. O sí. Depende de quiénes hayan sido.');
  },
};

/* Tetsu, el otro discípulo: rival. Aparece en la plaza, se presenta y se va. Duelos más adelante. */
NPCS.tetsu = {
  nombre: 'Tetsu', kanji: '鉄', color: '#7f93b8', alto: 17,
  aspecto: { alto: 17, ropa: '#2c3448', hakama: '#161a24', faja: '#7f93b8', sombrero: 'vincha',
    extra(g, h) {   // katana a la cintura
      g.save(); g.translate(-1, -h * .45); g.rotate(-.35);
      g.fillStyle = '#0d0c12'; g.fillRect(-7, -.55, 10, 1.1); g.fillStyle = '#b8a070'; g.fillRect(2.6, -.8, .7, 1.6); g.fillStyle = '#3a2a22'; g.fillRect(3.3, -.5, 3, 1);
      g.restore();
    } },
  esta() { return !save.flags['tetsu:plaza']; },
  *hablar(E) { yield E.decir('tetsu', '¿Qué mirás? Andá a buscar tu espada. Ah, cierto: no tenés.'); },
};
ESCENAS['tetsu-plaza'] = function* (E) {
  if (!npcPorId('tetsu')) return;
  yield E.franjas(true);
  yield E.caminar(p.x + p.w / 2 + 28);
  yield E.camara('npc:tetsu', 1.6);
  yield E.esperar(.3);
  yield E.decir('tetsu', [
    'Mirá quién volvió. El discípulo que el maestro echó de la montaña.',
    '…Seguís sin hablar. Igual que la noche que te fuiste.',
    'La espada es mía. Él me la prometió antes del fuego.',
  ]);
  yield E.cartel('鉄', 'Tetsu', 'El otro discípulo');
  yield E.decir('tetsu', 'Nos vemos en la montaña. Si llegás.');
  yield E.npcIrse('tetsu');
  yield E.marca('tetsu:plaza');
  yield E.camara(null, 1);
  yield E.franjas(false);
};

/* Gonbei: ashigaru desertor escondido en las bodegas. Misión: su hermano Heisuke, de guardia en la muralla. */
NPCS.gonbei = {
  nombre: 'Gonbei', kanji: '権', color: '#b0703a', alto: 15,
  aspecto: { alto: 15, ancho: 1.25, ropa: '#5a3a24', hakama: '#2a1e18', faja: '#262020', sombrero: 'jingasa', piel: '#d9b48e',
    extra(g, h, t) {   // calabaza de sake colgando
      const sw = Math.sin(t * 2.2) * .15;
      g.save(); g.translate(-4.2, -h * .44); g.rotate(sw);
      g.fillStyle = '#b8873a'; circle(g, 0, 2.8, 1.7); circle(g, 0, .8, 1.1); g.fillStyle = C.shu; g.fillRect(-.9, 1.6, 1.8, .45);
      g.restore();
    } },
  *hablar(E, n, vez) {
    if (vez === 0) {
      yield E.decir('gonbei', [
        '¡No me mates! ¡Ya no soy soldado! …Bueno, técnicamente sí. Pero me escapé.',
        'Me llamo Gonbei. Mi hermano Heisuke sigue de guardia en la muralla. No se mueve de ahí: dice que son órdenes.',
        '¿Me harías un favor? Si lo ves, decile que vuelva. Que el sake de acá abajo no se va a tomar solo.',
      ]);
      const i = yield E.elegir(['«Le aviso»', '«No prometo nada»']);
      if (i === 0) {
        yield E.decir('gonbei', '¡Gracias! Es igual a mí, pero con menos panza. Y más miedo, aunque no lo creas.');
        yield E.marca('mision:heisuke');
        yield E.aviso('願', 'Misión nueva', 'El hermano de Gonbei: buscá a Heisuke en la muralla del castillo.', 4);
      } else yield E.decir('gonbei', 'Ya sé, ya sé. Nadie promete nada desde el incendio.');
      return;
    }
    if (save.flags['mision:heisuke']) yield E.decir('gonbei', '¿Lo viste a Heisuke? Tiene que estar en la muralla. Siempre le tocaban las guardias de noche.');
    else {
      const i = yield E.elegir(['«Voy a buscar a tu hermano»', 'Irse']);
      if (i === 0) { yield E.marca('mision:heisuke'); yield E.aviso('願', 'Misión nueva', 'El hermano de Gonbei: buscá a Heisuke en la muralla del castillo.', 4); }
      else yield E.decir('gonbei', 'Acá abajo no llega el humo. Ni los fantasmas. Bueno, casi.');
    }
  },
};

/* Recuerdos: cada máscara completa devuelve uno (las máscaras son la memoria del protagonista). */
const RECUERDOS = [
  ['La primera vez que agarraste una espada, tenías ocho años.', 'El maestro te la sacó de las manos y te dio una escoba.', '«Primero aprendé a no romper nada», dijo.'],
  ['Tetsu y vos entrenaban en el puente del río.', 'Él siempre ganaba. Vos siempre te levantabas.', 'El maestro miraba desde la montaña y no decía nada.'],
  ['Había una puerta debajo del santuario.', 'El maestro te prohibió abrirla y nunca dijo por qué.', 'Una noche, la curiosidad pesó más que el voto.'],
  ['Del otro lado de la puerta no había nada.', 'Y la nada te miró.', 'Cuando despertaste, el maestro ya había decidido tu exilio.'],
  // 5 a 8: las máscaras de las zonas nuevas (BORRADOR)
  ['O-Tsuya te curaba las rodillas cuando volvías del entrenamiento.', '«El maestro te quiere», decía. «Por eso es así de duro.»', 'Nunca dijo por qué ella sabía lo que el maestro pensaba.'],
  ['El maestro te hizo forjar tu primera hoja con Kanemori.', 'Se partió al primer golpe. Kanemori se rió hasta llorar.', '«Una espada se hace dos veces: una en la fragua, otra en quien la usa.»'],
  ['La noche del exilio, Tetsu te esperó en el puente.', 'No dijo nada. Te dio su bufanda roja y se volvió.', 'Es la que tenés puesta.'],
  ['Antes de echarte, el maestro te tomó la cara con las dos manos.', '«No vuelvas. Si volvés, voy a tener que pedirte algo que no quiero pedirte.»', 'Volviste.'],
];
function* escenaRecuerdo(E, i) {
  const r = RECUERDOS[i]; if (!r) return;
  yield E.esperar(1.6);
  yield E.recuerdo(r);
}

/* Lecturas de la Aldea (objetos «lectura» en Tiled): dan propósito a los rincones y cuentan la historia
   de a pedacitos. forma: 'cartel' (madera) o 'lapida' (piedra). */
Object.assign(LECTURAS, {
  'salto-mercado': { forma: 'cartel', kanji: '跳', lineas: [
    'Un cartel de caminante, clavado a la entrada del mercado:',
    '«Los escalones de dos tiles no se saltan de un toque: MANTENÉ el salto (Z o espacio) y no lo sueltes hasta arriba.»'] },
  'curar-ki': { forma: 'cartel', kanji: '気', lineas: [
    'Una tablilla del exilio, con letra apurada:',
    '«Cada tajo que acierta te llena el ki. Con el ki lleno, mantené Q (o I): las heridas se cierran. Con un toque, el kiai rompe guardias.»'] },
  'puente-exilio': { forma: 'cartel', kanji: '橋', lineas: [
    'Un puente sin pasamanos. En la madera de la entrada, tallado con la punta de un cuchillo:',
    '«Tetsu cruzó primero. Esperó. Cuando el tambor llamó, ya no estaba.»'] },
  'templo-bajada': { forma: 'lapida', kanji: '降', lineas: [
    'Peldaños rotos bajan por la nave del templo. Una piedra, casi cubierta de ceniza:',
    '«El que baja no vuelve por el mismo camino. Las campanas de arriba ya no suenan.»'] },
  'salto-exilio': { forma: 'cartel', kanji: '跳', lineas: [
    'Un cartel de caminante, a la salida del acantilado:',
    '«Los bloques de dos tiles no se saltan de un toque: MANTENÉ el salto (Z o espacio) hasta llegar arriba. Más allá del acantilado, el suelo del camino tiene pinchos: saltalos.»'] },
  'ruta-aldea': { forma: 'cartel', kanji: '東', lineas: [
    'Una flecha pintada con ceniza apunta al este:',
    '«Cementerio de la entrada. Pasado el cementerio, la aldea quemada. No hay otro camino.»'] },
  'porton-mercado': { forma: 'cartel', kanji: '閂', lineas: [
    'Un portón de roble, atrancado por el otro lado. Una nota clavada con un clavo torcido:',
    '«El cerrojo se abre con la palanca del puesto de guardia. Quien baja al pozo del mercado llega hasta allí.»'] },
  'lapida-exilio': { forma: 'lapida', kanji: '碑', lineas: [
    'Una piedra marca el comienzo del camino. Las letras están gastadas por la lluvia:',
    '«El que baja por este camino deja su nombre en la aldea. No vuelve a llevarlo.»'] },
  'ofrenda-camino': { forma: 'lapida', kanji: '供', lineas: [
    'Una ofrenda escondida detrás de la grieta, al lado del molino: un cuenco de arroz y el pedazo de una máscara.',
    'El arroz está fresco. Alguien sigue viniendo hasta acá.'] },
  bando: { forma: 'cartel', kanji: '令', lineas: [
    'Bando del señor Kuroda, clavado en el techo del puesto:',
    '«Nadie sube a la montaña. Nadie baja de ella. La guardia del puente detendrá a quien lo intente.»',
    'Abajo, con otra letra, alguien escribió: «¿Y quién nos protege a nosotros?»'] },
  herreria: { forma: 'cartel', kanji: '鍛', lineas: [
    'Herrería de Kanemori. El fuego de la fragua está apagado: es lo único frío en toda la aldea.',
    'Dicen que acá se forjó la espada del maestro, en una sola noche y sin martillo.'] },
  'mirador-calle': { forma: 'cartel', kanji: '望', lineas: [
    'Desde acá se ve toda la aldea.',
    'El fuego no avanza ni se apaga. Arde igual que la primera noche, como si alguien lo cuidara.'] },
  'pozo-nombres': { forma: 'lapida', kanji: '名', lineas: [
    'Nombres tallados en la piedra del pozo, uno debajo del otro. Son los de la aldea.',
    'El último está a medio tallar. Las dos primeras líneas son las del tuyo.'] },
  'libro-bodega': { forma: 'cartel', kanji: '帳', lineas: [
    'El libro de la bodega. Cada luna, la misma anotación: «Tres barriles para la montaña».',
    'La última dice: «Esta luna el maestro no vino a buscarlos».'] },
  molinero: { forma: 'lapida', kanji: '水', lineas: [
    'Una tablilla del molinero:',
    '«La rueda sigue girando aunque el río esté seco. No sé qué agua la mueve, y no quiero saberlo.»'] },
  campana: { forma: 'lapida', kanji: '鐘', lineas: [
    'La campana tiene una grieta de arriba abajo. La inscripción dice:',
    '«Suena una vez por cada alma que se lleva el fuego.»',
    'La cuerda está cortada. Pero el bronce todavía está tibio.'] },
  'carta-maestro': { forma: 'cartel', kanji: '書', lineas: [
    'Una carta sin terminar, con la letra apretada del maestro:',
    '«Si volvés, no busques la espada. Buscá a Tsuya. Ella sabe lo que hay que…»',
    'El resto está quemado.'] },
  'vista-montana': { forma: 'lapida', kanji: '山', lineas: [
    'Desde el techo más alto se ve la Montaña del maestro.',
    'En la cima brilla una luz. No es fuego: no tiembla.'] },
});
