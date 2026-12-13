/* ---------- Historia: Ciudad del castillo (F5) ----------
   · recuerdo  — la flauta bajo el alero (suma «Kanzō»): de dónde sale que el rōnin toque
   · lecturas  — lápida de Hisa (nombre), edicto de silencio, carta entre los Hermanos ninja
   · perdón    — Hermanos ninja, si leíste su carta: se retiran en vez de morir
   · mundo vivo — la hospedera y el desertor: ayudarlo calma la ciudad, pero alerta la Muralla; denunciarlo paga, y endurece las patrullas. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'ciudad-h-lapida-hisa': { forma: 'lapida', kanji: '碑', nombre: 'hisa', lineas: [
      'Una lápida de madera detrás del escenario del teatro:',
      '«Hisa, cantora. Cantaba una sola canción y la cambiaba cada noche.»',
      'Los que vienen a escucharla se van antes del final.'] },
    'ciudad-h-edicto': { forma: 'cartel', kanji: '令', lineas: [
      'Un edicto del daimyō, pegado en la puerta de cada casa de té:',
      '«Se prohíbe nombrar el monte después del toque de campana. Quien lo nombre será llevado al castillo a explicar por qué.»',
      'Debajo, alguien dibujó con la palma de la mano una montaña.'] },
    'ciudad-h-carta': { forma: 'pergamino', kanji: '文', lineas: [
      'Una carta doblada en cuatro, pasada de un tejado a otro:',
      '«Hermano: me cansé de perseguir al que abre. Dicen que es un niño con una bufanda roja. Un niño.»',
      'La respuesta, en otra letra: «Si nos toca de frente, no ataques primero. Dejá que se acerque. Yo voy a estar donde no me veas.»'] },
  });
  plantar('ciudad-13', { t: 'lectura', id: 'ciudad-h-lapida-hisa' }, .75);
  plantar('ciudad-04', { t: 'lectura', id: 'ciudad-h-edicto' }, .8);
  plantar('ciudad-11', { t: 'lectura', id: 'ciudad-h-carta' }, .2);

  recuerdoZona('ciudad', 'ciudad-02', .6, { titulo: '記憶 · 尺八', nombre: 'kanzo', lineas: [
    'El maestro te lleva a la ciudad por primera vez. Llueve.',
    'Un flautero toca bajo un alero. El maestro se detiene, y no se detiene nunca.',
    'Compra un shakuhachi. «Le falta un agujero», dice el flautero. «Ése lo hace el que toca.»',
    'Te lo pone en las manos. «Cuando no puedas hablar, tocá.»'] });

  perdon('hermanos-ninja', {
    zona: 'ciudad', quien: 'hermanos-ninja', si: () => !!save.flags['leido:ciudad-h-carta'],
    intro: ['Los dos hermanos caen juntos, uno frente al otro. Por primera vez en el combate se ven.', 'Ninguno levanta el arma. Leíste su carta: sabés lo que se dijeron.'],
    pregunta: 'Los hermanos esperan.',
    opciones: [
      { t: 'Dejarlos ir', dice: ['—Hermano… ¿vamos a casa?', '—Vamos. Pero antes: gracias, niño.', 'Se llevan las sombras con ellos. Los tejados quedan quietos.'],
        ef: { huella: 2, fn: () => { mundoSuma('calma:ciudad'); mundoSuma('amenaza:muralla'); }, cronica: 'Dejaste ir a los Hermanos ninja: la Ciudad quedó más tranquila, pero la guardia de la Muralla, sin sus rastreadores, se puso en alerta.' } },
      { t: 'Terminar', dice: '—Hermano… —El humo se lleva a los dos. En el suelo queda una carta sin leer.',
        ef: { huella: -2, mon: 60, fn: () => mundoSuma('amenaza:ciudad'), cronica: 'Acabaste con los Hermanos ninja: la Ciudad se llenó de vigilantes que quieren vengarlos.' } },
    ] });

  decisionNPC({ id: 'ciudad-hospedera', zona: 'ciudad', sala: 'ciudad-12', pref: .5, nombre: 'Hospedera', kanji: '宿', color: '#9a6a78',
    aspecto: { alto: 15, ropa: '#7a4a5a', hakama: '#3a2430', faja: '#c8a060', sombrero: 'moño', pelo: '#2a2024', piel: '#ecdcd0' },
    pregunta: ['Escondo a un desertor de la guardia en mi sótano. Si lo encuentran, nos llevan a los dos.', '¿Me ayudás a sacarlo de noche por las alcantarillas? Hay que sobornar al perro, y el perro cuesta.'],
    opciones: [
      { t: 'Ayudarla (30 mon)', resp: ['«Que el cielo te lo pague.» Baja al sótano con una manta.', 'Esa noche, un guardia sin armadura cruza las alcantarillas con la cabeza gacha.'],
        recuerda: 'Se fue. No sé adónde. Sólo sé que la guardia lo busca en la muralla, y que ahí están más atentos.',
        ef: { huella: 2, mon: -30, fn: () => { mundoSuma('calma:ciudad'); mundoSuma('amenaza:muralla'); }, cronica: 'Ayudaste a escapar al desertor: la Ciudad respira, pero la Muralla refuerza la guardia para que no se repita.' } },
      { t: 'Avisar a la guardia', resp: ['Su cara cambia. No dice nada.', 'Esa noche, el sótano queda vacío, la casa precintada. En el cuartel te pagan por el aviso.'],
        recuerda: 'La casa está cerrada. Nadie sabe quién avisó. Pero en el barrio, por las dudas, ya no te saludan.',
        ef: { huella: -2, mon: 50, fn: () => mundoSuma('amenaza:ciudad'), cronica: 'Denunciaste al desertor: te pagaron, y los vecinos de la Ciudad no te perdonan; hay más patrullas.' } },
    ] });
});
