/* ---------- Economía ----------
   Parámetros únicos (ver docs/economia.md y tools/economia.py): cuánto mon cae por zona y cuánto cuestan las cosas.
   Antes se juntaba ~800 mon sólo en la Aldea y todo el primer baúl costaba ~400: se compraba casi todo en un par de salas.
   Ahora la Aldea da ~400 en total y los precios se multiplican por ECON.precios, así que hay que elegir y volver más adelante.
   · Todo el mon que cae (enemigos, vasijas, jefes) pasa por soltarMon(): se multiplica por el factor de ingreso de la zona.
   · Los precios de todas las tiendas pasan por precioDe() (44-tienda.js): se multiplican por ECON.precios y por mundo('precio'). */
const ECON = {
  precios: 3.5,
  ingresoZona: { camino: .35, aldea: .40, bosque: .55, cuevas: .65, arrozales: .70, ciudad: .80, arena: 1, muralla: .90, paso: 1, santuario: 1.1, torii: 1, forja: 1, sumergida: 1, abismo: 1.2 },
  ingreso(zona) { return this.ingresoZona[zid(zona)] ?? 1; },
};
const _soltarMon0 = soltarMon;
soltarMon = function (x, y, cuanto, mult = 1) { return _soltarMon0(x, y, cuanto, mult * (cur ? ECON.ingreso(cur.zone) : 1)); };
