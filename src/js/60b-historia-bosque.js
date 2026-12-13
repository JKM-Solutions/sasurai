/* ---------- Historia: Bosque de bambú (F5) ----------
   · recuerdo  — la cena de los jueves (suma «Tetsu»)
   · lecturas  — poste del leñador, lápida de Takeo (nombre), dibujo a carbón
   · perdón    — el Gran tanuki, si le prometiste la piedra al leñador (67b-decisiones: mundo tanuki = tregua)
   · mundo vivo — el carbonero: apagar el fuego calma el bosque pero encarece el carbón (precios); dejarlo, lo contrario. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'bosque-h-poste': { forma: 'cartel', kanji: '竹', lineas: [
      'Un poste de leñador, con la corteza tallada:',
      '«Aviso: el bambú florece una vez cada cien años y después muere el cañaveral entero. El del norte ya floreció. No lo cortes: lo que todavía no floreció, aguanta.»'] },
    'bosque-h-lapida-takeo': { forma: 'lapida', kanji: '碑', nombre: 'takeo', lineas: [
      'Una piedra baja, entre las cañas. Sin fecha:',
      '«Takeo, aprendiz de sombras. Cayó donde nadie lo viera. Que nadie lo vea tampoco ahora.»',
      'Alguien dejó una ciruela encurtida al pie. Los cuervos no la tocaron.'] },
    'bosque-h-dibujo': { forma: 'pergamino', kanji: '絵', lineas: [
      'Un dibujo a carbón, clavado en un bambú:',
      'Tres figuras bajo un árbol: una grande, una de bufanda roja y una más chica, con la mano levantada.',
      'Abajo, con letra de niño: «Cena de los jueves».'] },
  });
  plantar('bosque-12', { t: 'lectura', id: 'bosque-h-poste' }, .3);
  plantar('bosque-14', { t: 'lectura', id: 'bosque-h-lapida-takeo' }, .6);
  plantar('bosque-17', { t: 'lectura', id: 'bosque-h-dibujo' }, .5);

  recuerdoZona('bosque', 'bosque-16', .5, { titulo: '記憶 · 夕餉', nombre: 'tetsu', lineas: [
    'Una cena de jueves. Arroz, ciruela encurtida, té.',
    'El maestro come callado. Tetsu te roba la ciruela con los palillos.',
    'Una niña se ríe con la boca llena. Su nombre está en la punta de la lengua y no sube.',
    'Todos ríen. Hasta el maestro, para adentro. Vos también. Todavía sabías.'] });

  perdon('gran-tanuki', {
    zona: 'bosque', quien: 'gran-tanuki', si: () => mundo('tanuki') === 'tregua',
    intro: ['El Gran tanuki se sienta sobre su hoja. Ya no ataca. Se rasca la panza, esperando.', 'El leñador te lo pidió: una piedra. Tenés una en el bolsillo.'],
    pregunta: 'El Gran tanuki espera su piedra.',
    opciones: [
      { t: 'Dejarle la piedra', dice: ['«¿Una piedra? ¿Para mí?» Se la lleva a la mejilla.', '«Te cobro el cambio, eso sí. Una piedra no se regala: se intercambia.» Se queda con unas monedas y te deja pasar.'],
        ef: { huella: 2, mon: -30, fn: () => mundoSuma('calma:bosque'), cronica: 'Le dejaste al Gran tanuki la piedra que prometiste: el bosque está más tranquilo, pero te cobró el cambio.' } },
      { t: 'Terminar', dice: 'El tanuki se hace humo. La piedra, en tu bolsillo, pesa un poco más.',
        ef: { huella: -1, cronica: 'Rompiste la tregua con el Gran tanuki: no te cobró nada, tampoco te perdonó.' } },
    ] });

  decisionNPC({ id: 'bosque-carbonero', zona: 'bosque', sala: 'bosque-13', pref: .65, nombre: 'Carbonero', kanji: '炭', color: '#6a5a4a',
    aspecto: { alto: 15, ropa: '#3a342e', hakama: '#22201c', faja: '#6a5a4a', sombrero: 'jingasa', piel: '#c9a888', encorvada: true },
    pregunta: ['Soy carbonero. Quemo el bambú seco al borde del claro: carbón para la forja, carbón para el invierno.', 'Los kodama protestan. Dicen que el humo les sube a los sueños. ¿Qué hago?'],
    opciones: [
      { t: 'Que apague el fuego', resp: ['«Apago.» Entierra las brasas con las manos.', '«Sin carbón, la leña se encarece. No me culpes.»'],
        recuerda: 'Apagué. Los kodama duermen. A cambio, ya no hay quien me compre carbón y todo sube un poco.',
        ef: { huella: 2, fn: () => { mundoSuma('calma:bosque'); mundoSet('precio', +(mundo('precio', 1) * 1.1).toFixed(2)); }, cronica: 'Hiciste apagar al carbonero: el bosque se calmó, pero el carbón escasea y las tiendas cobran un poco más.' } },
      { t: 'Que siga', resp: ['«Gracias. Te guardo unas monedas del próximo horno.»', 'En el claro, el humo sube más espeso. Algo se agita entre las cañas.'],
        recuerda: 'Sigo quemando. Los kodama rezongan; yo vendo. Cuidate de la noche.',
        ef: { huella: -1, mon: 35, fn: () => mundoSuma('amenaza:bosque'), cronica: 'Dejaste al carbonero seguir: ganaste unas monedas y el bosque se volvió más inquieto.' } },
    ] });
});
