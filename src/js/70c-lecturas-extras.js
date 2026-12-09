/* ---------- Lecturas que faltaban por cubrir (F5) ----------
   Los maps referencian objetos «lectura» con nombres que no tenían texto en src/js.
   Esta tanda cubre las 4 colgadas y agrega 14 más con intención de ser plantadas en zonas
   específicas por autoring futuro. */
Object.assign(LECTURAS, {
  // Las 4 huérfanas referenciadas sin texto hasta ahora
  bando:    { forma: 'cartel', kanji: '令', lineas: ['Un bando oficial, empapado:', '«Por orden del señor Kuroda, nadie cruza el puente. Quien lo intente, no vuelve. Firma el capitán.»'] },
  campana:  { forma: 'cartel', kanji: '鐘', lineas: ['Una placa bajo el campanario:', '«La campana se toca al amanecer y al atardecer. En el fuego no sonó: alguien le quitó el badajo antes.»'] },
  herreria: { forma: 'cartel', kanji: '鍛', lineas: ['Un cartel de hierro sobre la fragua:', '«Kanemori, maestro herrero. Forjó la espada del rōnin del pozo antes del gran incendio. Hoy nadie cruza este umbral.»'] },
  molinero: { forma: 'cartel', kanji: '粉', lineas: ['Un papel clavado con un cuchillo de mesa:', '«Si venís a cobrar, el molinero no está. Si venís a buscar lo escondido, está detrás del bambú. Yo ya me fui.»'] },

  // --- Nuevas, listas para plantarse donde el autor quiera (F5)
  'exilio-camino': { forma: 'lapida', kanji: '道', lineas: ['Una piedra apenas a la vera del camino:', '«Acá bajó el discípulo. Acá subió sin espada. Acá vuelve: vayan a saber con qué.»'] },
  'aldea-ninos':   { forma: 'cartel', kanji: '子', lineas: ['Un cartel pintado por una mano chica:', '«Los niños ya no juegan. Prometieron que iban a volver y nadie volvió.»'] },
  'bosque-maestro':{ forma: 'pergamino', kanji: '師', lineas: ['Un pergamino doblado tres veces:', '«Primera lección: el tajo no busca la carne, busca el momento. Si no la encontrás, la hoja la pide.»'] },
  'cuevas-madre':  { forma: 'lapida', kanji: '母', lineas: ['Una piedra borroneada en la pared del pozo:', '«Acá bajó la madre buscando a Hana. No encontró a Hana. La Nada la encontró a ella.»'] },
  'arrozal-presa': { forma: 'cartel', kanji: '水', lineas: ['Un cartel pintado con tinta de kappa:', '«El dique se abre si se le baja la cuchilla a la palanca. Una vez abierto, no se cierra: pensalo.»'] },
  'ciudad-canto':  { forma: 'pergamino', kanji: '歌', lineas: ['Un papel con letra de canción:', '«Al clan Kuroda lo mató la fiebre. Al rōnin del pozo lo mató el silencio. A nosotros nos mata el sake. Tres muertes y una tonada.»'] },
  'muralla-guardia':{ forma: 'pergamino', kanji: '兵', lineas: ['La hoja de servicio de un centinela:', '«Guardia 83 de la muralla. Turno cero: mirar la montaña y decir «sigue cerrada». Nunca abrió.»'] },
  'paso-ermita':   { forma: 'cartel', kanji: '庵', lineas: ['Un cartel cubierto de hielo:', '«El ermitaño del cristal ya no sale. Si lo encontrás, no le preguntes por su hija.»'] },
  'santuario-sello':{ forma: 'pergamino', kanji: '封', lineas: ['Un pergamino con cinco sellos:', '«商 角 徵 羽 — las cuatro notas que ponen y quitan. Si las tocás en orden, lo que duerme no se despierta. Si las tocás en desorden, se agita.»'] },
  'torii-advertencia':{ forma: 'cartel', kanji: '禁', lineas: ['Un cartel atado a un pilar rojo:', '«Mil puertas cuentan el camino al kitsune. Cada una pesa más que la anterior. Si pesas vos, no cruces.»'] },
  'forja-kane':    { forma: 'pergamino', kanji: '金', lineas: ['Un pergamino con una letra sola marcada a hierro:', '«Kanemori eligió la fragua sobre la familia. La fragua eligió a Kanemori sobre el fuego. Nadie se queja.»'] },
  'sumergida-hoja':{ forma: 'cartel', kanji: '藻', lineas: ['Un cartel cubierto de algas:', '«Lo que la aldea no quiso perdonar, el agua lo guardó. Seguí bajando: hay más.»'] },
  'otro-nada':     { forma: 'lapida', kanji: '空', lineas: ['Una piedra sin nombre:', '«Si leés esto y recordás el tuyo, salí. Si no: ya sos parte.»'] },
  'arena-maestro': { forma: 'cartel', kanji: '闘', lineas: ['Un cartel sobre la puerta del dōjō:', '«El Maestro de armas acepta tres golpes antes de bloquear. El cuarto es suyo. Contá bien.»'] },
});
