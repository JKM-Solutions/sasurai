/* ---------- Ritmo del combate (pedido 2026-12-05: «todo muy rápido; más lento y medido, como Hollow Knight») ----------
   En vez de retocar cada bestia, el tiempo de los enemigos corre más lento acá:
     · el aviso (estado «prepara»: tiemblan, brillan) dura ~1,7 veces más → se lee y se reacciona
     · el resto (caminar, atacar, recuperarse) va al 85 % → las ventanas para castigar quedan más largas
     · proyectiles al 85 % (las trayectorias son las mismas: sólo más lentas)
     · jefes al 90 %
   Además, las bestias medianas y grandes aguantan 1,5 veces más golpes (las chiquitas de un golpe siguen igual),
   así una pelea es leer el aviso, esquivar y castigar, no saltar y pegar. */
const RITMO = { prepara: .6, resto: .85, balas: .85, jefe: .9, vida: 1.5 };
const ritmoBestia = e => e.st === 'prepara' ? RITMO.prepara : RITMO.resto;
for (const d of Object.values(BESTIAS)) if (d.hp >= 2 && !d.invulnerable) d.hp = Math.round(d.hp * RITMO.vida);
