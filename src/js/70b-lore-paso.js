/* ---------- Paso nevado: lecturas (carteles, lápidas, cartas) ----------
   Cronología fija (la de docs/historia-v2.md): la noche del fuego fue hace DIEZ años; Gen se perdió DOCE inviernos atrás (antes del fuego);
   Sōgen subió a rezar después del fuego; Ume tenía ocho. Los guardias de Kuroda cierran el paso desde esa noche. */
Object.assign(LECTURAS, {
  'kuroda-edicto': { forma: 'cartel', kanji: '令', lineas: ['«Por orden del daimyō Kuroda: el paso queda cerrado. Quien suba sin sello será tratado como saqueador. — La guardia de la cumbre.»', 'Debajo, con otra letra y más reciente: «Diez años. Nadie recuerda ya qué guardamos.»'] },
  'peregrino-diario': { forma: 'pergamino', kanji: '巡', lineas: ['Una hoja doblada, escrita con carbón:', '«Tercer día. Los guardias no dejan pasar por el camino, así que subimos por la grieta. Dicen que el maestro nos espera arriba. Yo sólo quiero que pare de arder.»', 'La última línea está borrada por la humedad.'] },
  'centinela-bitacora': { forma: 'cartel', kanji: '番', lineas: ['Una tablilla de turnos, helada:', '«Noche: sin novedad. Otro tengu en la cornisa. No disparamos: el capitán dice que los tengu no entran en la orden.»', 'Más abajo, sin firmar: «Hace tres turnos que no relevan a Hayato.»'] },
  'oveja-campanillas': { forma: 'jizo', kanji: '鈴', lineas: ['Campanillas de oveja colgadas del jizō, todas con el mismo nudo de pastor.', 'No suenan. Alguien las ató para que el viento no las despierte.'] },
  'taro-precio': { forma: 'cartel', kanji: '草', lineas: ['Un cartel de madera con una cuenta: «Heno para el invierno: 60 mon. Ovejas: 11. — Tarō, pastor.»', 'Alguien tachó «11» y escribió «7». Después, «4».'] },
  'maestro-nota': { forma: 'pergamino', kanji: '師', lineas: ['Un pergamino sujeto con una piedra, en plena arena del tengu. Letra del maestro:', '«Viejo amigo: si alguien llega hasta ahí con mi nombre en la boca, mídelo con el viento. Si no lo derriba, que pase. Si lo derriba, que se levante.»'] },
  'viento-cresta': { forma: 'cartel', kanji: '風', lineas: ['Marcas de cuerda en la roca, a la altura del pecho, y una columna de nombres tachados.', '«La cresta se cobró a siete. Agarrate bajo y no saltes contra el viento.»'] },
  'refugio-libro': { forma: 'pergamino', kanji: '宿', lineas: ['El libro del refugio: una línea por viajero.', '«Sōgen, monje, durmió aquí. Dejó leña para el siguiente. Dijo que subiría a rezar por la aldea quemada antes del amanecer.»', 'Ninguna línea después de esa lleva fecha.'] },
  'altar-del-paso': { forma: 'jizo', kanji: '祈', lineas: () => {
    const sogen = (save.nombres || []).includes('paso-sogen'), ume = (save.nombres || []).includes('paso-ume');
    if (!(sogen && ume)) return ['Un altarcito de piedra con dos cuencos vacíos, uno grande y uno chico.', 'Parece esperar a alguien que sepa para quién son.'];
    if (decidir('paso-ofrenda', 'rezada', { huella: 1, mon: 40, zona: 'paso', cronica: 'Rezaste en el altar del Campo de nieve por Sōgen y por Ume: alguien dejó unas monedas en el cuenco, como agradecimiento.' }))
      return ['Dejás una oración en cada cuenco: una por el monje que se durmió rezando, otra por la niña que siguió a su perro.', 'El viento se queda quieto un momento. En el cuenco chico aparece una pila de monedas: alguien más recuerda sus nombres.'];
    return ['Los dos cuencos siguen llenos de nieve limpia. Alguien los cuida.'];
  } },
  'pinos-cintas': { forma: 'jizo', kanji: '願', lineas: ['Cintas rojas atadas en los pinos, cientos, descoloridas.', 'Cada una es una oración. Las más nuevas dicen «que vuelva».'] },
  'altar-caminante': { forma: 'jizo', kanji: '供', lineas: ['Un altarcito con tres cuencos de arroz helado y un cascabel de perro.', 'Alguien sigue trayendo ofrendas. Las huellas son de botas de guardia.'] },
  'guardia-carta': { forma: 'pergamino', kanji: '文', lineas: ['Una carta sin enviar, firmada por un guardia:', '«Madre: me destinaron al paso por un año. Van diez. Aquí arriba nadie me dice para qué guardamos; sólo que el pozo no debe abrirse. No sé qué es el pozo.»'] },
  'tengu-plumas': { forma: 'cartel', kanji: '羽', lineas: ['Plumas negras clavadas en la nieve formando una flecha.', '«Quien siga la flecha verá al Señor del viento. Quien la pise, lo despertará.»'] },
  'collado-estela': { forma: 'lapida', kanji: '碑', lineas: ['Una estela sin nombre, la más vieja del paso.', '«Aquí el viento se detiene a mirar hacia abajo. Todos los que subieron miraron hacia abajo.»'] },
  'cresta-mirador': { forma: 'mirador', kanji: '望', lineas: ['Desde la cresta se ve el valle entero, pequeño y quieto.', 'Donde estaba la aldea hay una mancha negra que la nieve no termina de cubrir.'] },
  'refugio-cristal': { forma: 'cartel', kanji: '灯', lineas: ['Un muro de cristal azul con una luz tibia detrás, como de linterna.', 'Los guardias de Kuroda lo sellaron con su refugio dentro. Sólo cede a la carga de hierro.'] },
  'avalancha-aviso': { forma: 'cartel', kanji: '崩', lineas: ['Un cartel clavado de lado, medio enterrado:', '«La ladera retumba cada tanto. Cuando oigas el trueno bajo, no corras: súbete a la roca.»'] },
  'ermitano-notas': { forma: 'pergamino', kanji: '隠', lineas: ['Notas de un ermitaño, escondidas tras el cristal:', '«El copo que no se derrite me lo dio un pastor. Me dijo: guárdalo hasta que suba alguien con el corazón helado. No dijo para qué.»', 'La letra se vuelve temblorosa hacia el final.'] },
});
