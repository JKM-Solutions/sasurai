/* ---------- Finales: texto de las tres salidas (F5) ----------
   Se carga antes que el mundo (67-mundo.js), así que acá sólo se DEFINEN las escenas; 67b-nombres.js las
   engancha en finalDesenvainar / finalDejarla / finalNombres y en la tabla FINALES (pantalla de fin).

     · Aceptar   (desenvainar) — saca la espada, recupera su nombre y baja a ser el sello nuevo.
     · Silencio  (dejarla)     — se va con la espada clavada; el sello aguanta un tiempo más.
     · Hana      (nombres)     — devuelve los nombres; la Nada se queda sin hambre; la única palabra.

   El protagonista habla UNA vez (Hana). En los otros dos finales no dice nada: toca la flauta o calla.
   HIST es el cajón donde cada zona deja piezas que el final usa (p. ej. HIST.maestroVuelve, de 60g). */
const HISTORIA_ZONAS = [];   // cada 60x-historia-*.js se anota acá con una función; 67b-nombres.js las corre
const HIST = {};
const FINAL_ESC = {};

const _nombreDe = id => (typeof NOMBRES !== 'undefined' && NOMBRES[id] && NOMBRES[id].nombre) || id;

FINAL_ESC.desenvainar = function* (E) {
  const tetsu = decidido('tetsu:3'), h = huella();
  yield E.franjas(true); yield E.camara(null, 1);
  yield E.decir(null, ['Tu mano cierra sobre la empuñadura. Está tibia, como una mano.', 'La espada sale del pozo.', 'Con ella vuelve todo: tu nombre, tu voz, la noche entera.']);
  yield E.recuerdo(['Hana tenía fiebre y vos tenías quince años.', 'Bajaste con una lámpara.', 'Abajo alguien te dijo: «Dame lo que tenés y te la devuelvo.»', 'Diste tu nombre. No te devolvió nada.'], '記憶 · 最後');
  if (HIST.maestroVuelve) yield* HIST.maestroVuelve(E, 'desenvainar');
  if (tetsu === 'perdonado') yield E.decir('tetsu', 'Voy a quedarme arriba. De guardia. Si hace falta alguien que recuerde que existías, ya hay uno.');
  if (h >= 4) yield E.decir(null, 'Arriba, alguien enciende una linterna por vos. No sabe cómo te llamás. La enciende igual.');
  yield E.decir(null, ['Lo de abajo sube. Es lento. Tiene hambre.', 'Sos el único que sabe cómo se cierra.', 'Bajás con la espada en la mano. Esta vez no la soltás.']);
  yield E.cartel('封', 'Aceptar', 'El sello tiene un nombre nuevo', 4.2);
  yield E.velo(1, 1.2);
  yield E.esperar(.6);
};

FINAL_ESC.dejarla = function* (E) {
  const tetsu = decidido('tetsu:3');
  yield E.franjas(true); yield E.camara(null, 1);
  yield E.decir(null, ['Soltás la empuñadura. La espada sigue clavada, fría.', 'No decís nada. No tenés con qué.']);
  if (HIST.maestroVuelve) yield* HIST.maestroVuelve(E, 'dejarla');
  yield E.decir(null, ['Sacás la flauta del maestro. Tocás la nota más baja.', 'El pozo no contesta. Todavía.']);
  if (tetsu === 'perdonado') yield E.decir(null, 'Tetsu se queda en la puerta, con la mano en la empuñadura. Te dice con la cabeza que sí.');
  else yield E.decir(null, 'Nadie se queda de guardia. El sello aguanta solo, lo que aguante.');
  yield E.decir(null, ['Atrás queda el santuario, el fuego, un nombre que no recordás.', 'Afuera nieva, o llueve, o las dos cosas. Caminás.']);
  yield E.cartel('黙', 'Silencio', 'El sello aguanta. Por ahora.', 4.2);
  yield E.velo(1, 1.2);
  yield E.esperar(.6);
};

FINAL_ESC.nombres = function* (E) {
  const ganados = (save.nombres || []).map(_nombreDe), n = ganados.length;
  yield E.decir(null, ['La Nada se encoge. No grita: se queda sin hambre.', 'No hay nada que comer. Todos los nombres están en su lugar.']);
  const vistos = ganados.slice(0, 7);
  const lineas = ['Uno por uno, los nombres vuelven a sus dueños.', vistos.join('. ') + '.'];
  if (n > vistos.length) lineas.push(`Y ${n - vistos.length} más.`);
  yield E.recuerdo(lineas, '名');
  if (HIST.maestroVuelve) yield* HIST.maestroVuelve(E, 'nombres');
  yield E.decir('pj', 'Hana.');
  yield E.cartel('花', 'Hana', 'La primera palabra en diez años', 4.4);
  yield E.decir(null, ['Alcanza.', 'El fuego de la aldea se apaga. Las linternas quedan encendidas, solas, a la luz del día.', 'Alguien, muy lejos, canta con la boca casi cerrada.']);
  yield E.velo(1, 1.4);
  yield E.esperar(.6);
};

// pantalla de fin (67-mundo.js: fin(id) la lee de FINALES)
const FINALES_TEXTO = {
  desenvainar: { kicker: '刀 抜', titulo: 'Aceptar', texto: 'Recuperaste tu nombre y lo diste a cambio de cerrar la puerta. El pozo guarda a un centinela nuevo. En la aldea quemada nadie recuerda cómo se llamaba.' },
  dejarla: { kicker: '黙', titulo: 'Silencio', texto: 'La espada sigue clavada y el sello aguanta, por ahora. El rōnin sigue vagando sin nombre y sin voz. Esa es otra historia.' },
  nombres: { kicker: '花', titulo: 'Hana', texto: 'Cada alma recuperó su nombre y la Nada se quedó sin hambre. No hizo falta un sello. El maestro descansa, la aldea deja de arder y, por fin, el rōnin dijo una palabra.' },
};
