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
];
function* escenaRecuerdo(E, i) {
  const r = RECUERDOS[i]; if (!r) return;
  yield E.esperar(1.6);
  yield E.recuerdo(r);
}
