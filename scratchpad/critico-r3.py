#!/usr/bin/env python3
# Genera docs/pruebas/<zona>-2026-12-13-r3.md y resumen-r3-todas.md a partir de scratchpad/r3/*.json (+ tabla r2 del resumen).
import json, re, glob, collections, os
R = 'scratchpad/r3'; OUT = 'docs/pruebas'
stats = json.load(open(f'{R}/stats.json')); feel = json.load(open(f'{R}/feel.json')); feel2 = json.load(open(f'{R}/feel2.json'))
jefes = {r['k']: r for r in json.load(open(f'{R}/jefes-b.json'))}
# tabla r1→r2 del resumen r2
r2 = {}
for l in open(f'{OUT}/resumen-r2-todas.md'):
    m = re.match(r'\| (\w[\w ]*) \| ([\d,]+) \| ([\d,]+) \| [^|]+ \| ([\d,]+) \| ([\d,]+) \| ([\d,]+) \| ([\d,]+) \| ([\d,]+) \| ([\d,]+) \|', l)
    if m and m.group(1) not in ('Zona',):
        f = lambda s: float(s.replace(',', '.'))
        r2[m.group(1)] = dict(r1=f(m.group(2)), r2=f(m.group(3)), roles=[f(m.group(i)) for i in range(4, 10)])
ZONAS = [  # clave r2, archivo stats, titulo, slug, jefes
 ('Bosque', 'Bosque_de_bambu', 'Bosque de bambú', 'bosque', ['bosque-06', 'bosque-19']),
 ('Paso', 'Paso_nevado', 'Paso nevado', 'paso', ['paso-06', 'paso-11']),
 ('Cuevas', 'Cuevas_del_pozo', 'Cuevas del pozo', 'cuevas', ['cuevas-05', 'cuevas-12']),
 ('Ciudad', 'Ciudad_del_castillo', 'Ciudad del castillo', 'ciudad', ['ciudad-05', 'ciudad-21']),
 ('Santuario', 'Santuario_del_maestro', 'Santuario del maestro', 'santuario', ['santuario-04', 'santuario-14']),
 ('Sumergida', 'Aldea_sumergida', 'Aldea sumergida', 'sumergida', ['sumergida-12']),
 ('Muralla', 'Muralla_y_torre_del_castillo', 'Muralla y torre del castillo', 'muralla', ['muralla-07', 'muralla-12']),
 ('Forja', 'Forja_de_Kanemori', 'Forja de Kanemori', 'forja', ['forja-09']),
 ('Torii', 'Mil_torii', 'Mil torii', 'torii', ['torii-11']),
 ('Abismo', 'Del_otro_lado', 'Abismo (Del otro lado)', 'abismo', ['abismo-04']),
 ('Arrozales', 'Arrozales_anegados', 'Arrozales anegados', 'arrozales', ['arrozales-09']),
 ('Arena', 'Arena_de_los_kenshi', 'Arena de los kenshi', 'arena', ['arena-01'])]
ROLES = ['Jugador', 'Combate', 'Arte', 'Niveles', 'Sonido', 'Crítico']
# Δ por rol (criterio del crítico, anclado en lo medido) + el porqué
D = {
 'Bosque': ([.1, .3, 0, .3, 0, .3], ['1 duplicado de enemigo eliminado; monotipo 36 % → 17 % (serpiente)', 'bosque-19 rehecho por jefes2 (raíces, tronco con hueco); ya no es plano', 'sin cambios de arte ni de música; `bambu/null` en 3 salas a los 40 cuadros (probable lag, sin audio humano)']),
 'Paso': ([.1, .3, 0, .3, 0, .2], ['salas de presión nuevas (vacias): 3 sin enemigos de las 15; 9 tipos de bicho', 'yeti→yama-oni y cabra-nieve→kamoshika (originalidad)', 'siguen 0 secretas, 0 omamori y 6 vasijas en toda la zona; Yuki-onna sigue cayendo ante el bot (41 s, ganó)']),
 'Cuevas': ([.1, .2, 0, .1, 0, .3], ['«Hongos azules» → «Covachuela del koji»; «Lago subterráneo» duplicado renombrado', 'Madre de los onibi ya no es blanda: el bot muere (jefe a 1 HP); r2: 8 HP sacados', 'sin enemigos 0 salas de 20: la zona más pareja']),
 'Ciudad': ([0, .3, 0, .4, 0, .1], ['9 salas vacías pobladas; sin enemigos 4/21 (de 13/28)', 'Capitán de arcabuces ya no pierde ante el bot (r2 ganaba; ahora muere con el jefe a 16 HP)', 'sigue 0 secretas, 0 omamori: la exploración no se premia']),
 'Santuario': ([0, 0, .1, .2, 0, -.3], ['élites nuevos (ofuda-samurái y otros) compensados por el jefe **Tetsu 3 intocable: 0 de 32 HP en 90 s** (r2: 10 HP)', 'sólo 3 vasijas y 0 omamori', 'música sigue compartida (`templo`)']),
 'Sumergida': ([.1, .3, 0, .3, 0, 0], ['Mercado ahogado y Canal oscuro con ahogados, kappa y pez linterna; K/Q alzadas a 4 tiles', '**14 de 14 salas oscuras**: sin cambio en la legibilidad (foto sumergida-02: sólo el radio de luz del ronin se lee)', 'Umibōzu: el bot ya no gana (r2 una corrida sí)']),
 'Muralla': ([.1, .3, 0, .4, 0, .1], ['4 salas altas con guardia y peligro; sin enemigos 5/20', 'las sierras `C` sí existen (se vuelven móviles al entrar): no era bug', '0 omamori; música compartida (`castillo`)']),
 'Forja': ([0, .3, 0, .3, 0, .2], ['3 salas pobladas (salamandras, chispas, herrero); `chispa` ya es 50 % del total', '«Pasillo de las forjas calladas» (renombre); sin vagonetas', '**el bot ingenuo muere en 12 de 16 salas**: dureza de peligros `E` (71 tiles) por revisar; música `minas` compartida']),
 'Torii': ([.9, .6, .1, .8, 0, .4], ['2 salas secretas (Ofrenda de la zorra, Cofre de la cumbre) + omamori + 17 vasijas (r2: ≤ 7)', 'monotipo sierra 69 % → 28 %; élites *eco partido* y *pie del torii*', 'Kitsune: bot muere en fase 1 con el jefe a 30/40 HP (¿un poco duro para un bot torpe?)']),
 'Abismo': ([.7, .1, 0, .6, 0, .2], ['2 salas secretas (Hilo suelto, Eco guardado) + omamori + 12 vasijas', '**zona delgada**: 9 enemigos en 10 salas, `eco` 67 %; 4 salas sin enemigos', 'Sellado sigue siendo casi inmune: 36 → 28 HP en 16 s (r2: 4 HP)']),
 'Arrozales': ([.4, .6, .1, .6, 0, .6], ['6 `langosta` duplicadas fuera; 9 tipos de bicho, `langosta` 24 % (r2: 47 %); 0 salas vacías', 'barro `U` frena de verdad (×0,6) tras el arreglo del motor; 3 omamori, 12 vasijas', 'élites *garza-cuervo* y *boca de arroz*; Kappa del dique muere ante el bot con 1 HP (peleón, bien)']),
 'Arena': ([.6, .5, 0, .6, 0, .5], ['3 pruebas con lógica (`44c-arena-pruebas.js`) + licencia del Maestro: **no verificado en juego por mí**; secreta *Trastienda de la grada* + omamori `cicatriz` + 7 vasijas', 'monotipo 100 % → 40 %; 2 duplicados fuera', 'sigue siendo la zona más corta: 5 salas y 5 enemigos; sin peligros de dōjō (3 tiles X)']),
}
# feel
GLOBAL_FEEL = {'A': 5.5, 'B': 9.5, 'C': 5.0, 'D': 3.0, 'E': 2.0, 'F': 3.0}
SHARED = GLOBAL_FEEL['C'] + GLOBAL_FEEL['D'] + GLOBAL_FEEL['E'] + GLOBAL_FEEL['F']   # 13
FZ = {  # slug: (sala medida, A zona (0-6), B fracción, nota)
 'bosque': ('bosque-00', 6, 1, 'hojas (1) + luciérnagas (2) vivas'), 'paso': ('paso-00', 6, 1, 'copos (5) + vaho (6) vivos; hielo: 35 destellos en paso-01'),
 'cuevas': ('cuevas-00', 6, .9, 'polvo (12) + goteo (15) en cuevas-00; cuevas-02 sólo polvo'), 'ciudad': ('ciudad-00', 5.5, .85, 'humo (14) + ceniza en ciudad-00; ciudad-02 sólo ceniza (humo depende de chimeneas); far-1 `casas` repite el de Aldea'),
 'santuario': ('santuario-00', 5.5, 1, 'motas + pétalos; ofudas colgando (near-1); far-1 `torii` repite el de Torii'), 'sumergida': ('sumergida-00', 6, 1, 'burbujas (11) + polvo (12)'),
 'muralla': ('muralla-00', 6, 1, 'polvo en rayos de luz (12); no está en el checklist B'), 'forja': ('forja-00', 6, .75, 'vapor (10) casi siempre; chispas (9) sólo en forja-03, no en la sala de entrada'),
 'torii': ('torii-00', 5.5, 1, 'pétalos (13), 19 vivas; far-1 `torii` repite el de Santuario'), 'abismo': ('abismo-00', 6, 1, 'tinta (16) 9 vivas; no está en el checklist B'),
 'arrozales': ('arrozales-00', 6, 1, 'espigas (near-1) + libélulas (8)'), 'arena': ('arena-00', 6, 1, 'motas (12) 8 vivas; no está en el checklist B')}
def feelzona(s): _, a, b, _n = FZ[s]; return round(SHARED + a + 10 * b, 1)
def f1(x): return f'{x:.2f}'.replace('.', ',')
def f0(x): return f'{x:.1f}'.replace('.', ',')
resumen = []
for clave, fs, titulo, slug, js in ZONAS:
    s = stats[fs]; base = r2[clave]; dl, razones = D[clave]
    nuevo = [round(min(10, max(0, a + b)), 1) for a, b in zip(base['roles'], dl)]; prom = round(sum(nuevo) / 6, 2)
    fz = feelzona(slug); sala, aA, bB, nota = FZ[slug]; z = next((z for z in feel['zonas'] if z.get('k') == sala), {})
    resumen.append(dict(clave=clave, titulo=titulo, slug=slug, r1=base['r1'], r2=base['r2'], r3=prom, roles=nuevo, feel=fz, s=s))
    L = [f'# Ronda r3 — {titulo} (2026-12-13)', '',
     'Tercera ronda (agente `critico2`, sólo mediciones y documentos: no se tocó `src/js`, `maps` ni `tools`). Medido sobre `main` con las tandas 2 de limpieza, motor, vacías, recompensa, variedad y jefes2 integradas. Método de r2 + vara feel A-F. Scripts: `scratchpad/critico-medir.mjs`, `critico-jefes.mjs`, `critico-feel*.mjs`, `critico-r3.py`; datos crudos en `scratchpad/r3/`.', '',
     '## Puntajes', '', '| Rol | r2 | r3 | Δ |', '|---|---|---|---|']
    for i, r in enumerate(ROLES): L.append(f'| {r} | {f0(base["roles"][i])} | {f0(nuevo[i])} | {("+" if dl[i] >= 0 else "") + f0(dl[i])} |')
    L += [f'| **Promedio** | **{f1(base["r2"])}** | **{f1(prom)}** | **{("+" if prom - base["r2"] >= 0 else "") + f1(prom - base["r2"])}** |', '',
     f'r1 {f1(base["r1"])} → r2 {f1(base["r2"])} → **r3 {f1(prom)}**. Vara de aprobación (≥ 8): **{"CUMPLE" if prom >= 8 else "NO cumple"}**. Los Δ son criterio del crítico anclado en las mediciones de abajo; un bot no siente ritmo ni dificultad.', '',
     '## Lo medido', '', f'- {s["salas"]} salas · {s["enem"]} enemigos vivos ({s["enpsala"]} por sala) · {s["tipos"]} tipos · el más común: {s["mono"]} · salas sin enemigos: {s["sin"]}.',
     f'- Duplicados `enemigo` en el `.tmj`: **{s["dups"]}** (r2 detectó 9 en Arrozales/Arena/Bosque).',
     f'- Secretas {s["sec"]} · vasijas {s["vas"]} · omamori {s["omam"]} · NPC {s["npc"]} · lecturas {s["lect"]} · tiles de peligro {s["haz"]} · salas oscuras {s["osc"]}.',
     f'- Bot ingenuo (600 cuadros, 5 HP): muere en {s["botmuere"]} de {s["salas"]} salas.']
    for k in js:
        j = jefes.get(k)
        if j: L.append(f'- Jefe `{j["id"]}` ({k}, {j["hp0"]} HP): bot reactivo {"**GANA**" if j["ganado"] else "muere"} en fase {j["fase"]}, jefe a {j["hpFin"]}/{j["hp0"]} HP en {j["segundos"]} s (curva {j["curva"]}).')
    L += ['', '## Qué cambió desde r2 (verificado)', ''] + [f'- {r}' for r in razones]
    L += ['', '## Vara feel A-F', '',
     f'Sala medida: `{sala}` · capas dibujadas: {", ".join(z.get("capas", []))} · ambient tipos {z.get("amb")} ({z.get("vivas")} partículas vivas).', '',
     '| Bloque | Resultado |', '|---|---|', f'| A parallax | {f0(aA)}/6 — 5 capas presentes (far-3, far-2, far-1, near-1, near-2); {"motivo de far-1 repetido en otra zona" if aA < 6 else "motivo propio"} |',
     f'| B ambient | {f0(10 * bB)}/10 en el reparto global — {nota} |', '| C tajo | 5/5 compartido (hit-stop 70 ms, kick 2,4 px, flash, sub-bass 50 Hz × 60 ms, chispas por clase) |', '| D idle | 3/3 compartido (respira 1 px / 2,8 s, orilla del kimono ±2 px, parpadeo) |',
     '| E transiciones | 2/3 compartido (ver resumen) |', '| F micro-feel | 3/3 compartido (polvo 1 por 8 cuadros, squash ±2 px, destellos en hielo) |', '',
     f'**Feel de la zona ≈ {f0(fz)}/30** (fórmula: 13 compartidos de C-F + A de la zona + B 10 × fracción vista). Vara mínima 22: **{"CUMPLE" if fz >= 22 else "NO cumple"}**. Es una medición de **presencia**, no de calidad percibida (ver resumen).', '']
    pend = []
    if s['sin']: pend.append(f'{s["sin"]} sala(s) sin enemigos (verificar cuáles son respiro deliberado).')
    if s['osc'] >= 10: pend.append('legibilidad: casi todas las salas oscuras.')
    if s['omam'] == 0: pend.append('0 omamori en la zona.')
    if s['sec'] == 0: pend.append('0 salas secretas.')
    if s['vas'] <= 6: pend.append(f'sólo {s["vas"]} vasijas.')
    if s['botmuere'] >= s['salas'] * .5: pend.append('el bot ingenuo muere en la mayoría de las salas: revisar la curva de peligros.')
    for k in js:
        j = jefes.get(k)
        if j and j['ganado']: pend.append(f'jefe `{j["id"]}` cae ante un bot torpe: endurecer.')
        if j and j['hp0'] - j['hpFin'] <= 8: pend.append(f'jefe `{j["id"]}` casi no recibe daño ({j["hp0"]-j["hpFin"]} HP en {j["segundos"]} s): ventanas de castigo o alcance.')
    pend.append('Sonido sin cambios desde r2: no se generó música ni sfx propios; el lag de primera sala sigue sin confirmar (no hay audio humano en CDP).')
    L += ['## Pendiente para tanda 3 (de esta zona)', ''] + [f'- {p}' for p in pend]
    open(f'{OUT}/{slug}-2026-12-13-r3.md', 'w').write('\n'.join(L) + '\n')
json.dump(resumen, open(f'{R}/resumen.json', 'w'), ensure_ascii=False)
print(len(resumen)); [print(r['clave'], r['r1'], r['r2'], r['r3'], r['feel']) for r in resumen]
print('media r3', round(sum(r['r3'] for r in resumen) / 12, 2), 'media feel', round(sum(r['feel'] for r in resumen) / 12, 1))
