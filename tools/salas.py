#!/usr/bin/env python3
"""Salas de Sasurai como texto (para diseñar rápido) y análisis de alcance (la regla «nada que no lleve a algo»).

  python3 tools/salas.py exportar <sala>              → imprime la sala como texto (un carácter por tile)
  python3 tools/salas.py importar <sala> <archivo>    → escribe el texto en maps/<sala>.tmj (capas terreno y
                                                        entidades; conserva propiedades y la capa «objetos»)
  python3 tools/salas.py crear <sala> <archivo> <x> <y> nombre=… tema=… zona=… [interior=1 estilo=…]
                                                      → sala nueva en el mundo (x, y en píxeles, múltiplos de 16)
  python3 tools/salas.py objetos <sala> <json>         → reemplaza la capa «objetos»: [{"t":"npc|puerta|lectura|vasija|omamori","id":…,"x":…,"y":…}
                                                        o {"t":"escena","id":…,"x":…,"y":…,"w":…,"h":…}] en píxeles
  python3 tools/salas.py agregar <sala> <json>         → como «objetos» pero suma a los que ya hay (los de mismo tipo y nombre
                                                        en la misma posición se reemplazan); «hito» es un rectángulo como «escena»
  python3 tools/salas.py quitar <sala> <tipo> [nombre]  → saca los objetos de ese tipo (y nombre)
  python3 tools/salas.py prop <sala> clave=valor…      → propiedad de la sala (p. ej. fondo=templo); valor vacío la borra
  python3 tools/salas.py analizar [sala…]             → alcance por habilidades y plataformas que no llevan a nada

Caracteres: los de src/js/01-world.js (# ^ B X G L p S D H R e f M) y «.» vacío.

El análisis es una APROXIMACIÓN en tiles del movimiento del juego (00-config.js):
  salto ≈ 3 tiles de alto · con grulla (doble salto) ≈ 6 · hueco con carrera ≈ 4 · impulso iai ≈ 6 en horizontal.
Sirve para encontrar problemas de diseño, no reemplaza jugar la sala.
"""
from __future__ import annotations

import json
import sys
from collections import deque
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MAPS = RAIZ / "maps"
CLASE = {"#": "terreno", "^": "estacas", "B": "barricada", "p": "inicio", "S": "linterna", "D": "grulla",
         "H": "iai", "R": "espada", "e": "ashigaru", "f": "onibi", "X": "agrietada", "G": "porton",
         "L": "palanca", "M": "fragmento", "W": "agua", "K": "tinta", "A": "argolla", "V": "corriente", "T": "reja", "I": "hielo", "Q": "cristal"}
TERRENO = set("#^BXGWKTIQ")
SOLIDO = set("#BXGKTIQ")        # se puede pisar (barricada, pared agrietada, portón cerrado, tinta y reja)
INTERES = set("pSDHRLM")      # cosas que justifican llegar a un lugar
TILESET = json.loads((MAPS / "tiles.tsj").read_text())
GID = {(t.get("type") or t.get("class")): t["id"] for t in TILESET["tiles"]}


def cargar(sala: str) -> dict:
    return json.loads((MAPS / f"{sala}.tmj").read_text())


def grilla(m: dict) -> list[list[str]]:
    inv = {gid: ch for ch, cls in CLASE.items() if (gid := GID.get(cls)) is not None}
    w, h = m["width"], m["height"]
    g = [["."] * w for _ in range(h)]
    fg = m["tilesets"][0]["firstgid"]
    for L in m["layers"]:
        if L["type"] != "tilelayer":
            continue
        for i, raw in enumerate(L["data"]):
            gid = raw & 0x1FFFFFFF
            if gid and (ch := inv.get(gid - fg)):
                g[i // w][i % w] = ch
    return g


def exportar(sala: str) -> None:
    for fila in grilla(cargar(sala)):
        print("".join(fila))


def importar(sala: str, archivo: str) -> None:
    filas = [l.rstrip("\n") for l in Path(archivo).read_text().splitlines() if l.strip() and not l.startswith(";")]
    w = max(len(f) for f in filas)
    filas = [f.ljust(w, ".") for f in filas]
    h = len(filas)
    m = cargar(sala)
    fg = m["tilesets"][0]["firstgid"]
    ter, ent = [], []
    for f in filas:
        for ch in f:
            if ch == "." or ch == " ":
                ter.append(0); ent.append(0)
            elif ch not in CLASE:
                raise SystemExit(f"carácter desconocido «{ch}» en {archivo}")
            elif ch in TERRENO:
                ter.append(GID[CLASE[ch]] + fg); ent.append(0)
            else:
                ter.append(0); ent.append(GID[CLASE[ch]] + fg)
    m["width"], m["height"] = w, h
    for L in m["layers"]:
        if L["type"] == "tilelayer":
            L["width"], L["height"] = w, h
            L["data"] = ter if L["name"] == "terreno" else ent
    (MAPS / f"{sala}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(f"{sala}: {w}×{h} escrito")


def crear(sala: str, archivo: str, x: int, y: int, props: list[str]) -> None:
    base = json.loads((MAPS / "plaza-del-mercado.tmj").read_text())
    base["layers"] = [L for L in base["layers"] if L["type"] == "tilelayer"]
    base["properties"] = []
    for kv in props:
        k, v = kv.split("=", 1)
        if k == "interior":
            base["properties"].append({"name": k, "type": "bool", "value": v not in ("0", "no", "false")})
        else:
            base["properties"].append({"name": k, "type": "string", "value": v})
    (MAPS / f"{sala}.tmj").write_text(json.dumps(base, ensure_ascii=False, indent=1))
    importar(sala, archivo)
    mundo = json.loads((MAPS / "sasurai.world").read_text())
    mundo["maps"] = [m for m in mundo["maps"] if Path(m["fileName"]).stem != sala]
    m = cargar(sala)
    mundo["maps"].append({"fileName": f"{sala}.tmj", "x": int(x), "y": int(y), "width": m["width"] * 16, "height": m["height"] * 16})
    (MAPS / "sasurai.world").write_text(json.dumps(mundo, ensure_ascii=False, indent=2))
    print(f"{sala}: agregada al mundo en ({x}, {y})")


def _capa_objetos(m):
    for L in m["layers"]:
        if L.get("name") == "objetos" and L["type"] == "objectgroup":
            return L
    lid = max(L["id"] for L in m["layers"]) + 1
    L = {"id": lid, "name": "objetos", "type": "objectgroup", "draworder": "topdown", "objects": [], "opacity": 1, "visible": True, "x": 0, "y": 0}
    m["layers"].append(L); m["nextlayerid"] = lid + 1
    return L


def agregar(sala: str, js: str) -> None:
    m = cargar(sala); L = _capa_objetos(m)
    nid = max([o["id"] for o in L["objects"]] + [m.get("nextobjectid", 1) - 1]) + 1
    for o in json.loads(js):
        L["objects"] = [q for q in L["objects"] if not ((q.get("type") or q.get("class")) == o["t"] and q["name"] == o["id"] and q["x"] == o["x"] and q["y"] == o["y"])]
        d = {"id": nid, "name": o["id"], "type": o["t"], "x": o["x"], "y": o["y"], "width": o.get("w", 0), "height": o.get("h", 0), "rotation": 0, "visible": True}
        if o["t"] not in ("escena", "hito"):
            d["point"] = True
        L["objects"].append(d); nid += 1
    m["nextobjectid"] = nid
    (MAPS / f"{sala}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(f"{sala}: {len(L['objects'])} objetos")


def quitar(sala: str, tipo: str, nombre: str | None = None) -> None:
    m = cargar(sala); L = _capa_objetos(m); n = len(L["objects"])
    L["objects"] = [q for q in L["objects"] if not ((q.get("type") or q.get("class")) == tipo and (nombre is None or q["name"] == nombre))]
    (MAPS / f"{sala}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(f"{sala}: {n - len(L['objects'])} quitados")


def prop(sala: str, pares: list[str]) -> None:
    m = cargar(sala); props = m.setdefault("properties", [])
    for par in pares:
        k, v = par.split("=", 1)
        props[:] = [q for q in props if q["name"] != k]
        if v:
            props.append({"name": k, "type": "string", "value": v})
    (MAPS / f"{sala}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(f"{sala}: " + ", ".join(f"{q['name']}={q['value']}" for q in props))


def objetos(sala: str, js: str) -> None:
    m = cargar(sala)
    m["layers"] = [L for L in m["layers"] if L.get("name") != "objetos"]
    nid = 1
    out = []
    for o in json.loads(js):
        d = {"id": nid, "name": o["id"], "type": o["t"], "x": o["x"], "y": o["y"], "width": o.get("w", 0), "height": o.get("h", 0), "rotation": 0, "visible": True}
        if o["t"] not in ("escena", "hito"):
            d["point"] = True
        out.append(d); nid += 1
    lid = max(L["id"] for L in m["layers"]) + 1
    m["layers"].append({"id": lid, "name": "objetos", "type": "objectgroup", "draworder": "topdown", "objects": out, "opacity": 1, "visible": True, "x": 0, "y": 0})
    m["nextlayerid"], m["nextobjectid"] = lid + 1, nid
    (MAPS / f"{sala}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(f"{sala}: {len(out)} objetos")


# ---------------- análisis de alcance ----------------
HAB = {  # (alto de salto, hueco horizontal en el aire)
    "a pie": (3, 4),
    "grulla": (6, 6),
    "grulla+iai": (6, 10),
    "todas": (14, 14),        # yamori, kaginawa y abanico: aproximado como un salto enorme
}


def analizar_sala(sala: str, g: list[list[str]], objs: list[dict], sin_entrada: set = frozenset(), agua_libre: bool = False, enemigos: list = ()) -> list[str]:
    """sin_entrada: bordes ('arriba', 'abajo', 'izquierda', 'derecha') que la PRIMERA vez sólo son salida.
    agua_libre: con el Aliento de kappa el agua honda (W) se atraviesa (sólo para la pasada «todas»)."""
    h, w = len(g), len(g[0])
    peligro = "^" if agua_libre else "^W"
    libre = lambda x, y: 0 <= x < w and 0 <= y < h and g[y][x] not in SOLIDO and g[y][x] not in peligro
    piso = lambda x, y: libre(x, y) and (y + 1 >= h or g[y + 1][x] in SOLIDO)
    pies = [(x, y) for y in range(h) for x in range(w) if piso(x, y)]
    # segmentos: tramos horizontales continuos de piso
    seg = {}
    segs = []
    for (x, y) in pies:
        if (x - 1, y) in seg:
            seg[(x, y)] = seg[(x - 1, y)]; segs[seg[(x, y)]].append((x, y))
        else:
            seg[(x, y)] = len(segs); segs.append([(x, y)])
    # cosas de interés por tile (entidades, objetos de Tiled, salidas)
    interes = {}
    for y in range(h):
        for x in range(w):
            if g[y][x] in INTERES:
                interes[(x, y)] = g[y][x]
    for o in objs:
        tx, ty = int(o["x"] // 16), int((o["y"] - 1) // 16)
        interes[(tx, ty)] = ("vasija:" if (o.get("type") or o.get("class")) == "vasija" else "") + (o.get("name") or "obj")
    for y in range(h):
        for x in range(w):
            if libre(x, y) and (x in (0, w - 1) or y in (0, h - 1)):
                interes[(x, y)] = "salida"
    # agrietadas: llegar al lado cuenta (hay algo detrás)
    for y in range(h):
        for x in range(w):
            if g[y][x] == "X":
                for dx in (-1, 1):
                    if libre(x + dx, y):
                        interes.setdefault((x + dx, y), "grieta")

    def columna_libre(x, y0, y1):
        a, b = min(y0, y1), max(y0, y1)
        return all(libre(x, yy) for yy in range(a, b + 1))

    def vecinos(p, alto, hueco, prohibido):
        x, y = p
        out = []
        for dy in range(-alto, h):
            for dx in range(-hueco - max(0, dy // 2), hueco + max(0, dy // 2) + 1):
                q = (x + dx, y + dy)
                if q == p or q not in seg or seg[q] in prohibido:
                    continue
                if dy < 0 and abs(dx) > hueco - (1 if -dy >= alto else 0):
                    continue
                top = min(y, y + dy)
                # despeje: subir por la columna de origen y bajar por la de destino
                if not columna_libre(x, max(0, top), y) or not columna_libre(x + dx, max(0, top), y + dy):
                    continue
                out.append(q)
        return out

    def alcance(alto, hueco, prohibido=frozenset(), desde=None):
        inicio = desde or [p for p in pies if interes.get(p) == "salida" or interes.get(p) == "p"]
        vis = set(p for p in inicio if seg[p] not in prohibido)
        cola = deque(vis)
        while cola:
            p = cola.popleft()
            for q in vecinos(p, alto, hueco, prohibido):
                if q not in vis:
                    vis.add(q); cola.append(q)
        # caer desde un piso hasta lo que haya abajo en la misma columna (y salidas de abajo)
        return vis

    def tocados(vis):
        t = set()
        for (x, y) in vis:
            for dx in (-1, 0, 1):
                for dy in (-1, 0):
                    if (x + dx, y + dy) in interes:
                        t.add((x + dx, y + dy))
            if y <= 3:   # boca del techo: desde una repisa a ≤3 se sube (tapón o salto)
                for dx in range(-3, 4):
                    if interes.get((x + dx, 0)) == "salida":
                        t.add((x + dx, 0))
        return t

    # terreno unido al marco de la sala (paredes, piso, techo, salientes): lo que no está unido flota (plataforma)
    unido = set((x, y) for y in range(h) for x in range(w) if (x in (0, w - 1) or y in (0, h - 1)) and g[y][x] in SOLIDO)
    cola_u = deque(unido)
    while cola_u:
        x, y = cola_u.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < w and 0 <= q[1] < h and q not in unido and g[q[1]][q[0]] in SOLIDO:
                unido.add(q); cola_u.append(q)

    def apoyado(s):   # parado sobre terreno unido al marco (montículo, escalón de pared, saliente): no es una plataforma
        return any((x, y + 1) in unido for (x, y) in s)

    avisos = []
    # entradas reales: pisos junto a una salida de la sala
    lado = lambda x: 'izquierda' if x == 0 else 'derecha'
    entradas = [p for p in pies if (p[0] in (0, w - 1) and lado(p[0]) not in sin_entrada) or g[p[1]][p[0]] == "p"]
    def caer(x, y):   # primer piso cayendo por la columna x desde y
        while y < h and not piso(x, y):
            if not libre(x, y):
                return None
            y += 1
        return (x, y) if y < h else None
    for x in range(w):
        if libre(x, 0) and 'arriba' not in sin_entrada:  # boca arriba: se entra cayendo
            for dx in (-2, -1, 0, 1, 2):
                if (q := caer(x + dx, 1)) and q in seg:
                    entradas.append(q)
        if libre(x, h - 1) and 'abajo' not in sin_entrada:   # boca abajo: se entra subiendo (al lado del agujero)
            entradas += [p for p in pies if p[1] >= h - 3 and abs(p[0] - x) <= 3]
    for y in range(h):
        for x in (0, w - 1):
            if libre(x, y) and lado(x) not in sin_entrada and (q := caer(x, y)) and q in seg:   # entrada lateral en el aire: cae
                entradas.append(q)
    entradas += [(int(o["x"] // 16), int((o["y"] - 1) // 16)) for o in objs if (o.get("type") or o.get("class")) == "puerta"]
    entradas = [e for e in entradas if e in seg]
    for nombre, (alto, hueco) in HAB.items():
        if nombre == "todas" and not agua_libre and any("W" in f for f in g):
            avisos += [a for a in analizar_sala(sala, g, objs, sin_entrada, agua_libre=True, enemigos=enemigos) if "✗" in a]
            continue
        vis = alcance(alto, hueco, desde=entradas)
        faltan = [f"{v}({x},{y})" for (x, y), v in interes.items() if v not in ("salida", "grieta") and (x, y) not in tocados(vis)]
        if faltan and nombre == "todas":
            avisos.append(f"  ✗ inalcanzable aun con todas las habilidades: {', '.join(faltan)}")
        elif faltan:
            avisos.append(f"  · {nombre}: no llega a {', '.join(faltan)}")
    # plataformas que no llevan a nada (con todas las habilidades): sacar el segmento no cambia lo alcanzable
    alto, hueco = HAB["todas"]
    bases = {k: tocados(alcance(a, hh, desde=entradas)) for k, (a, hh) in HAB.items()}
    vacias = []
    for i, s in enumerate(segs):
        if len(s) >= w - 2 or s[0][1] >= h - 3 or apoyado(s):
            continue   # el piso principal (o tramos de él cortados por estacas o fosos) y lo que sale de él
        if any(p in interes or (p[0], p[1] - 1) in interes for p in s):
            continue
        if not any(p in alcance(alto, hueco, desde=entradas) for p in s[:1]):
            vacias.append(f"({s[0][0]}-{s[-1][0]},{s[0][1]}) inalcanzable")
            continue
        util = False
        for k, (a2, h2) in HAB.items():   # útil si con ALGUNA combinación de habilidades hace falta
            sin = tocados(alcance(a2, h2, prohibido=frozenset({i}), desde=[e for e in entradas if seg[e] != i]))
            if not bases[k] <= sin:
                util = True; break
        if not util:
            vacias.append(f"({s[0][0]}-{s[-1][0]},{s[0][1]})")
    if vacias and not agua_libre:
        # una repisa que une una entrada con otra (p. ej. la escalera a una boca del techo) sí lleva a algo:
        # se mide desde cada entrada por separado
        grupos = {}
        for e in entradas:
            grupos.setdefault(seg[e], []).append(e)
        por_entrada = {k: {gid: tocados(alcance(*HAB[k], desde=es)) for gid, es in grupos.items()} for k in ("a pie", "grulla")}
        quedan = []
        for txt in vacias:
            if "inalcanzable" in txt:
                quedan.append(txt); continue
            x0, y0 = int(txt[1:].split("-")[0]), int(txt.split(",")[1].rstrip(")"))
            i = seg[(x0, y0)]
            util = any(not base_e <= tocados(alcance(*HAB[k], prohibido=frozenset({i}), desde=[e for e in grupos[gid]]))
                       for k, bases_k in por_entrada.items() for gid, base_e in bases_k.items() if gid != i)
            if not util:
                # ¿hace falta para VOLVER? (salas en las que se entra cayendo: la escalera es la salida)
                destinos = [p for p in pies if any((p[0] + dx, p[1] + dy) in interes and interes[(p[0] + dx, p[1] + dy)] != "salida"
                                                   for dx in (-1, 0, 1) for dy in (-1, 0))]
                ent_set = set(entradas)
                def vuelven(prohibido):
                    return all(not ent_set.isdisjoint(alcance(*HAB["a pie"], prohibido=prohibido, desde=[d])) for d in destinos if seg[d] not in prohibido)
                util = bool(destinos) and vuelven(frozenset()) and not vuelven(frozenset({i}))
            if not util:
                quedan.append(txt)
        vacias = quedan
    if vacias and not agua_libre:
        avisos.append(f"  ⚠ plataformas que no llevan a nada: {' '.join(vacias)}")
    # enemigos metidos en la roca (aparecen trabados o no aparecen)
    if not agua_libre:
        enterrados = []
        for o in enemigos:
            tx, ty = int(o["x"] // 16), int((o["y"] - 1) // 16)
            if 0 <= ty < h and 0 <= tx < w and g[ty][tx] in SOLIDO:
                enterrados.append(f"{o.get('name')}({tx},{ty})")
        if enterrados:
            avisos.append(f"  ✗ enemigo dentro de sólido: {', '.join(enterrados)}")
    # salas con linterna: cercaDeLinterna (03-rooms.js) no hace aparecer enemigos a menos de 8 tiles de una S
    luces = [(tx, ty) for ty, fila in enumerate(g) for tx, c in enumerate(fila) if c == "S"]
    if luces:
        def cerca(tx, ty):
            return any(((tx - lx) ** 2 + (ty - ly) ** 2) ** .5 <= 8 for lx, ly in luces)
        muertos = [f"{o.get('name')}({int(o['x'] // 16)},{int(o['y'] // 16)})" for o in enemigos if cerca(o["x"] / 16, o["y"] / 16)]
        muertos += [f"{c}({tx},{ty})" for ty, fila in enumerate(g) for tx, c in enumerate(fila) if c in "ef" and cerca(tx + .5, ty + .5)]
        if muertos:
            avisos.append(f"  ⚠ enemigos a menos de 8 tiles de la linterna: no aparecen nunca: {' '.join(muertos)}")
    return avisos


def analizar(salas: list[str]) -> None:
    mundo = json.loads((MAPS / "sasurai.world").read_text())
    todas = [Path(m["fileName"]).stem for m in mundo["maps"]]
    for sala in salas or todas:
        m = cargar(sala)
        objs = [o for L in m["layers"] if L["type"] == "objectgroup" for o in L["objects"] if (o.get("type") or o.get("class")) in ("npc", "puerta", "lectura", "vasija", "omamori", "hierro")]
        prop = {q['name']: q['value'] for q in m.get('properties', [])}
        sin = set(filter(None, str(prop.get('analisis_sin_entrada', '')).split(',')))
        enem = [o for L in m["layers"] if L["type"] == "objectgroup" for o in L["objects"] if (o.get("type") or o.get("class")) == "enemigo"]
        # propiedad de sala agua_libre=1: la sala sólo se entra por agua honda (kappa), que el análisis no modela
        avisos = analizar_sala(sala, grilla(m), objs, sin, agua_libre=bool(prop.get('agua_libre')), enemigos=enem)
        print(f"{sala}: {'ok' if not avisos else ''}")
        for a in avisos:
            print(a)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    cmd = sys.argv[1]
    if cmd == "exportar":
        exportar(sys.argv[2])
    elif cmd == "importar":
        importar(sys.argv[2], sys.argv[3])
    elif cmd == "crear":
        crear(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6:])
    elif cmd == "agregar":
        agregar(sys.argv[2], sys.argv[3])
    elif cmd == "quitar":
        quitar(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
    elif cmd == "prop":
        prop(sys.argv[2], sys.argv[3:])
    elif cmd == "objetos":
        objetos(sys.argv[2], sys.argv[3])
    elif cmd == "analizar":
        analizar(sys.argv[2:])
    else:
        raise SystemExit(__doc__)
