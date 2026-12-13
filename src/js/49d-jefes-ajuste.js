/* ---------- Ajustes de dificultad de jefes (tanda 2, agente «jefes3») ----------
   La r3 (docs/pruebas/resumen-r3-todas.md) midió con un bot reactivo de 5 HP: Yuki-onna caía a los 37 s y el Gran
   tanuki a los 26 s (el bot se llevaba todo el HP). Meta: el bot pierde entre 20 y 40 s y deja al jefe con 20-40 %
   de vida. Se carga después de 49-jefes-zonas, 49b y 49c (que no se tocan) y sólo retoca números de sus datos.
   · Yuki-onna: 34 → 44 HP, pausas −20 %, fase 2 más rápida (1,35 → 1,6)
   · Gran tanuki: 24 → 28 HP, pausas de 1,25 a 1,0, fase 2 más rápida (1,35 → 1,5)
   Las ventanas de castigo no se achican: sigue habiendo hueco tras cada golpe, sólo más cerca de la siguiente. */

if (JEFES['yuki-onna']) {
  const g = JEFES['yuki-onna'].g;
  g.hp = 44; g.pausaMul = .8; g.f2 = 1.6;
}
if (JEFES['gran-tanuki']) {
  const g = JEFES['gran-tanuki'].g;
  g.hp = 28; g.pausaMul = 1.0; g.f2 = 1.5;
}
