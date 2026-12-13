/* ---------- Historia: Muralla y torre del castillo (F5) ----------
   · recuerdo  — la cometa de Ren (suma «Ren»): el hijo de Kuroda
   · lecturas  — lápida de Heiji (nombre), bitácora de la guardia, el hilo de cometa
   · perdón    — el Halconero (si alimentaste a su halcón herido) y Kuroda (si recordaste a su hijo)
   · mundo vivo — el halcón herido: darle de comer abre al Halconero y alerta a los otros halcones.
   Esto además DECIDE lo que 67-mundo lee de Kuroda: decidido('kuroda') = 'abrio' | 'peleo'. */
HISTORIA_ZONAS.push(() => {
  Object.assign(LECTURAS, {
    'muralla-h-lapida-heiji': { forma: 'lapida', kanji: '碑', nombre: 'heiji', lineas: [
      'Una lápida apoyada contra el parapeto:',
      '«Heiji, centinela. Hizo guardia hasta el fin sin saber qué guardaba.»',
      'Un halcón se posa a veces sobre ella.'] },
    'muralla-h-bitacora': { forma: 'cartel', kanji: '番', lineas: [
      'El registro de la guardia de la torre. Cada noche, la misma línea:',
      '«Montaña: cerrada. Sin novedad.»',
      'Hace diez años la línea cambió un día: «Montaña: encendida.» Después volvió a la fórmula, con otra letra.'] },
    'muralla-h-cometa': { forma: 'pergamino', kanji: '凧', lineas: [
      'Colgado de un clavo, un hilo de cometa con el papel rasgado.',
      'Nadie lo quitó en diez años. El daimyō sube a mirarlo todas las noches y no dice nada.'] },
  });
  plantar('muralla-00', { t: 'lectura', id: 'muralla-h-lapida-heiji' }, .6);
  plantar('muralla-06', { t: 'lectura', id: 'muralla-h-bitacora' }, .3);
  plantar('muralla-13', { t: 'lectura', id: 'muralla-h-cometa' }, .75);

  recuerdoZona('muralla', 'muralla-01', .5, { titulo: '記憶 · 凧', nombre: 'ren', lineas: [
    'La noche de las linternas. Un niño de sedas finas, perdido entre la gente.',
    'Se llama Ren. Tiene una cometa y nadie con quién volarla.',
    'La volás con él, sobre el tejado, hasta que se corta el hilo.',
    '«Mañana la arreglamos», dice. Y sonreís.'] });

  decisionNPC({ id: 'muralla-halcon', zona: 'muralla', sala: 'muralla-14', pref: .5, nombre: 'Aprendiz de cetrero', kanji: '鷹', color: '#7a6a50',
    aspecto: { alto: 14, ropa: '#5a4a38', hakama: '#2a2018', faja: '#a07a40', sombrero: 'vincha', piel: '#d0a888',
      extra(g, h, t) { g.fillStyle = '#6a4a30'; g.fillRect(4, -h * .55, 3.4, 1.8); g.fillStyle = '#d8c8a0'; g.fillRect(6.4, -h * .55 - 1.4, 1.6, 1.4); } },
    pregunta: ['Tengo a un halcón herido y no come. Es el favorito del Halconero: lo cuidaba antes del toque de queda y desde entonces nadie lo toca.', 'Come carne seca, pero no me alcanza. ¿Me ayudás? Son 15 mon.'],
    opciones: [
      { t: 'Darle de comer (15 mon)', resp: ['El halcón picotea la carne seca de tu mano. Te mira un buen rato.', '«Raro: no deja que nadie se le acerque. A vos sí.»'],
        recuerda: 'Come. Y cuando pasás, levanta la cabeza. Los otros halcones, en cambio, huelen la carne desde lejos.',
        ef: { huella: 1, mon: -15, flags: { 'halcon:amigo': 1 }, fn: () => mundoSuma('amenaza:muralla'), cronica: 'Le diste de comer al halcón herido del Halconero: te reconoce, pero los demás halcones de la Muralla huelen la carne y se agitan.' } },
      { t: 'Dejarlo', resp: ['«Claro. Los halcones no se tocan.» Baja la vista.', 'El ave sigue mirando el hueco donde estaba el pienso.'],
        recuerda: 'No come. Un día de estos se va solo, hacia donde se van los que no comen.',
        ef: { huella: -1, cronica: 'Dejaste al halcón herido sin comer: el aprendiz sigue sin saber qué hacer.' } },
    ] });

  perdon('halconero', {
    zona: 'muralla', quien: 'halconero', si: () => !!save.flags['halcon:amigo'],
    intro: ['El Halconero cae de rodillas. El halcón herido baja y se posa en tu brazo sin que se lo pidan.', 'Él lo mira. Después, te mira a vos.'],
    pregunta: 'El Halconero espera.',
    opciones: [
      { t: 'Devolverle el halcón', dice: ['«Hace tres inviernos que no se dejaba tocar por nadie.» Baja la cabeza.', '«Subí. Y que mis aves te vean pasar.» Se va hacia la torre; va a avisarle a Kuroda.'],
        ef: { huella: 2, flags: { 'halconero:aviso': 1 }, fn: () => { mundoSuma('calma:muralla'); mundoSuma('amenaza:muralla'); }, cronica: 'Perdonaste al Halconero: las aves de la Muralla te dejan pasar, pero él fue a avisarle a Kuroda de lo que sos.' } },
      { t: 'Terminar', dice: 'El halcón vuela hacia las nubes, solo. El Halconero cae sin un ruido.',
        ef: { huella: -1, mon: 50, cronica: 'Acabaste con el Halconero: el halcón herido se fue y no volvió.' } },
    ] });

  perdon('daimyo', {
    zona: 'muralla', quien: 'daimyo', si: () => recuerdoVisto('muralla'),
    intro: ['Kuroda cae de rodillas. La armadura suena hueca, como una casa sin gente.', 'En tu bufanda, atado en un nudo, hay un trozo de hilo. Es el de la cometa. No sabés cuándo lo guardaste.'],
    pregunta: 'El daimyō espera.',
    opciones: [
      { t: 'Mostrarle el hilo', dice: ['Se lo mostrás sin decir nada. Kuroda lo toca con dos dedos. Le tiembla la mano.',
          '«Ren…» Se quita el casco. «No lo mataste vos. Lo supe siempre. Pero alguien tenía que ser culpable, y vos estabas lejos.»', '«El portón está abierto. No peleo con quien sabe cómo se llamaba mi hijo.»'],
        ef: { huella: 3, fn: () => { decidir('kuroda', 'abrio', { zona: 'muralla', cronica: 'Kuroda te dejó pasar sin pelear hasta el final.' }); mundoSuma('calma:muralla'); mundoSuma('amenaza:paso'); }, cronica: 'Le mostraste a Kuroda el hilo de la cometa de su hijo: dejó las armas, pero sin su orden la guardia del Paso se desbandó.' } },
      { t: 'Terminar', dice: 'Kuroda levanta la cabeza una vez más. «Entonces… que alguien lo recuerde.» Cae.',
        ef: { huella: -2, mon: 100, fn: () => decidir('kuroda', 'peleo', { zona: 'muralla', cronica: 'Kuroda murió sin saber quién eras.' }), cronica: 'Acabaste con Kuroda sin mostrarle el hilo de la cometa.' } },
    ] });
});
