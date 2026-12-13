/* ---------- Lo que sellaba el maestro (abismo-04): ventanas y tope de racha (tanda 2, agente «jefes3») ----------
   r3: el bot le sacó 8 HP en 16 s: el jefe volador encadenaba golpes y casi no quedaba al alcance. 49c-jefes-fix
   ya lo baja tras cada pausa (estado «recover»); acá se cierra lo que faltaba. Se carga después de 49c.
   · recover en TODAS las pausas (antes 75 %) y .7 s de ventana (antes .55)
   · si te hiere, baja al instante a tu lado .6 s (nunca dos golpes seguidos sin hueco)
   · 36 → 42 HP: más ventanas de castigo significan que se lo castiga más seguido, no que dure menos */

const SELL = JEFES.sellado;
if (SELL) {
  SELL.g.hp = 42;
  if (typeof RECOVER !== 'undefined' && RECOVER.sellado) { RECOVER.sellado.prob = 1; RECOVER.sellado.t = .7; }
  const upd1 = SELL.update;
  SELL.update = (e, dt, activo) => {
    if (activo && e.php !== undefined && p.hp < e.php && (e.st === 'base' || e.st === 'pausa' || e.st === 'golpe')) {
      e.st = 'recover'; e.stT = .6; e.recT = .6; e.golpe = null; e.mov = null;
    }
    upd1(e, dt, activo);
    e.php = p.hp;
  };
}
