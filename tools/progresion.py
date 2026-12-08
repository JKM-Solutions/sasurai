#!/usr/bin/env python3
"""Verificación de PROGRESIÓN de Sasurai: ¿se puede llegar al final desde el principio, en qué orden, y se puede volver?

  python3 tools/progresion.py            → simula la partida sobre los mapas reales y escribe docs/pruebas/progresion.md

Modelo (aproximado, igual que tools/salas.py: sirve para encontrar bloqueos de diseño, no reemplaza jugar):
  · nodo = (sala, lado) con lado L/R/U/D; las salas vecinas se unen donde las bocas coinciden en el mapa del mundo.
  · dentro de una sala se pasa de un lado a otro si hay camino de pisos con el salto del jugador (alto, hueco) de ese momento.
  · salto: a pie (3,4) · iai hueco 6 · grulla (6,6) · grulla+iai (6,10) · yamori/kaginawa/tengu ≈ (14,14).
  · portones: B necesita iai, K sombra, W kappa, X siempre (tajo), G cuando el jefe de ESA sala ya cayó.
  · cada jefe da la habilidad de su sala (propiedad «habilidad» del mapa) al ganarle; se asume que se lo puede vencer.
Informa: orden de habilidades, salas que NUNCA se alcanzan, jefes inalcanzables, y salas de las que no se puede volver (trampas).
"""
from __future__ import annotations
import json, sys, time
from collections import deque, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import salas as S

MAPS = S.MAPS
WORLD = json.loads((MAPS / "sasurai.world").read_text())

# ---------------------------------------------------------------- datos
class Sala:
    pass

SALAS: dict[str, Sala] = {}
for e in WORLD["maps"]:
    k = Path(e["fileName"]).stem
    m = S.cargar(k)
    s = Sala()
    s.key = k; s.m = m; s.g = S.grilla(m)
    s.h, s.w = len(s.g), len(s.g[0])
    s.x, s.y = e["x"] // 16, e["y"] // 16
    s.prop = {p["name"]: p["value"] for p in m.get("properties", [])}
    s.objs = [o for L in m["layers"] if L["type"] == "objectgroup" for o in L["objects"]]
    s.jefe = next((o["name"] for o in s.objs if (o.get("type") or o.get("class")) == "escena" and o["name"].startswith(("jefe-", "capitan"))), None)
    s.hab = s.prop.get("habilidad")
    s.zona = s.prop.get("zona", "?")
    s.oscuro = bool(s.prop.get("oscuro"))
    s.secreta = bool(s.prop.get("secreta"))
    SALAS[k] = s

HAB_SALTO = lambda ab: ((6, 10) if ("grulla" in ab and "iai" in ab) else (6, 6) if "grulla" in ab else
                        (3, 6) if "iai" in ab else (3, 4))

# ---------------------------------------------------------------- una sala bajo un estado
CACHE: dict = {}

def estado_sala(s: Sala, ab: frozenset, vencidos: frozenset):
    """Devuelve (lados_alcanzables: dict[lado_entrada] -> set(lados_salida)) y la lista de cosas tocadas."""
    alto, hueco = HAB_SALTO(ab)
    g, h, w = s.g, s.h, s.w
    jefe_ok = s.key in vencidos or s.jefe is None
    tiene_patron = bool(s.prop.get("ofuda"))
    def tr(c):  # tile bajo el estado: puertas abiertas se vuelven aire
        if c == "B": return "." if "iai" in ab else "B"
        if c == "K": return "." if "sombra" in ab else "K"
        if c == "X": return "."
        if c == "G": return "." if jefe_ok else "G"
        if c == "W": return "." if "kappa" in ab else "W"
        if c == "T": return "."
        if c == "Q": return "." if "embestida" in ab else "Q"
        if c == "J": return "." if "iai" in ab else "J"                               # espinas de bambú: se cortan con el impulso iai
        if c == "U": return "."                                                        # barro: frena, pero se cruza (el modelo lo trata como aire)
        if c == "Y": return "#"                                                        # plataformas frágiles: el modelo las trata como piso (se pisan una vez; no bloquean una ruta larga)
        if c == "O": return "." if ("shakuhachi" in ab and tiene_patron) else "O"
        if c == "P": return "." if "shakuhachi" in ab else "P"
        if c == "E": return "^" if "ceniza" not in ab else "."
        return c
    G = [[tr(c) for c in fila] for fila in g]
    SOL = set("#BGKIQOPJ")   # J: se queda sólido hasta que tengas iai (ya reducido por tr); O y P idem
    libre = lambda x, y: 0 <= x < w and 0 <= y < h and G[y][x] not in SOL and G[y][x] not in "^W"
    piso = lambda x, y: libre(x, y) and (y + 1 >= h or G[y + 1][x] in SOL)
    pies = [(x, y) for y in range(h) for x in range(w) if piso(x, y)]
    seg, segs = {}, []
    for (x, y) in pies:
        if (x - 1, y) in seg:
            seg[(x, y)] = seg[(x - 1, y)]; segs[seg[(x, y)]].append((x, y))
        else:
            seg[(x, y)] = len(segs); segs.append([(x, y)])
    # columnas libres para el despeje
    def col_libre(x, a, b):
        a, b = min(a, b), max(a, b)
        return all(libre(x, yy) for yy in range(max(0, a), b + 1))
    ady: dict[int, set] = defaultdict(set)
    for (x, y) in pies:
        i = seg[(x, y)]
        for dy in range(-alto, h):
            for dx in range(-hueco - max(0, dy // 2), hueco + max(0, dy // 2) + 1):
                q = (x + dx, y + dy)
                j = seg.get(q)
                if j is None or j == i:
                    continue
                if dy < 0 and abs(dx) > hueco - (1 if -dy >= alto else 0):
                    continue
                top = min(y, y + dy)
                if dx == 0:
                    if col_libre(x, top, y) and col_libre(x + dx, top, y + dy): ady[i].add(j)
                    continue
                # un salto en horizontal necesita un «pasillo» libre a algún nivel hasta `alto` filas sobre el piso más alto (los muros altos bloquean)
                lo, hi = min(x, x + dx), max(x, x + dx)
                for r in range(top, max(-1, top - alto) - 1, -1):
                    if all(libre(xx, r) for xx in range(lo, hi + 1)) and col_libre(x, r, y) and col_libre(x + dx, r, y + dy):
                        ady[i].add(j); break
    # yamori: se trepa por cualquier pared (cara vertical continua de roca junto a aire): todos los pisos pegados a esa cara, a cualquier altura de ella, quedan unidos
    if "yamori" in ab:
        for dx_w in (-1, 1):                   # la pared está a dx_w del aire
            for xf in range(w):
                xw = xf + dx_w
                if not (0 <= xw < w): continue
                y = 0
                while y < h:
                    if libre(xf, y) and G[y][xw] in SOL and G[y][xw] not in 'QI':   # el hielo y el cristal no se trepan
                        y0 = y
                        while y < h and libre(xf, y) and G[y][xw] in SOL and G[y][xw] not in 'QI': y += 1
                        if y - y0 >= 3:
                            cerca = {seg[q] for q in pies if abs(q[0] - xf) <= 2 and y0 - 3 <= q[1] <= y + 3}
                            for i in cerca: ady[i] |= (cerca - {i})
                    else:
                        y += 1
    # kaginawa: desde un piso a ≤8 tiles de una argolla (A), el garfio tira y lanza arriba: se llega a los pisos de al lado de la argolla
    if "kaginawa" in ab:
        for ay in range(h):
            for ax in range(w):
                if G[ay][ax] != "A": continue
                src = {seg[q] for q in pies if ((q[0] - ax) ** 2 + (q[1] - ay) ** 2) ** .5 <= 8 and q[1] >= ay - 1}
                dst = {seg[q] for q in pies if abs(q[0] - ax) <= 6 and ay - 7 <= q[1] <= ay + 3}
                for i in src: ady[i] |= (dst - {i})
    # abanico del tengu: la corriente (V) sube en columna; planeando se llega a pisos hasta 8 tiles a los lados de la boca de arriba
    if "tengu" in ab:
        cols = defaultdict(list)
        for vy in range(h):
            for vx in range(w):
                if G[vy][vx] == "V": cols[vx].append(vy)
        for vx, ys in cols.items():
            top, bot = min(ys), max(ys)
            src = {seg[q] for q in pies if abs(q[0] - vx) <= 1 and bot - 1 <= q[1] <= bot + 3}   # la corriente se toma desde su base (un piso pegado a su fila de abajo), no desde cualquier piso más bajo
            dst = {seg[q] for q in pies if abs(q[0] - vx) <= 8 and top - 3 <= q[1] <= top + 4}
            for i in src: ady[i] |= (dst - {i})
    def caer(x, y):
        while y < h and not piso(x, y):
            if not libre(x, y):
                return None
            y += 1
        return seg.get((x, y)) if y < h else None
    def vista(x0, y0, x1, y1):   # línea de visión libre entre el piso y la boca (una pared de hielo/roca en medio la corta)
        n = max(abs(x1 - x0), abs(y1 - y0)) or 1
        return all(libre(round(x0 + (x1 - x0) * k / n), round(y0 + (y1 - y0) * k / n)) for k in range(n + 1))
    # bocas de cada lado y los segmentos en los que se entra
    entra: dict[str, set] = defaultdict(set)   # lado -> segmentos de entrada
    sale: dict[str, set] = defaultdict(set)    # lado -> segmentos desde los que se puede salir
    hay: set = set()
    for y in range(h):
        for lado, x in (("L", 0), ("R", w - 1)):
            if libre(x, y):
                hay.add(lado)
                j = caer(x, y)
                if j is not None: entra[lado].add(j)
                if (x, y) in seg: sale[lado].add(seg[(x, y)])
                # salida lateral en el aire: desde cualquier piso con el mismo y que alcance
                for (px, py), sj in seg.items():
                    if abs(py - y) <= alto and abs(px - x) <= hueco and vista(px, py, x, y): sale[lado].add(sj)
    for x in range(w):
        if libre(x, 0):
            hay.add("U")
            for dx in (-2, -1, 0, 1, 2):
                j = caer(x + dx, 1)
                if j is not None: entra["U"].add(j)
            for (px, py), sj in seg.items():
                if py <= alto + 1 and abs(px - x) <= 3: sale["U"].add(sj)
        if libre(x, h - 1):
            hay.add("D")
            for (px, py), sj in seg.items():
                if py >= h - 3 and abs(px - x) <= 3: entra["D"].add(sj)
            for (px, py), sj in seg.items():
                if col_libre(px, py, h - 1) and abs(px - x) <= 3: sale["D"].add(sj)
    # alcance desde cada lado de entrada
    res: dict[str, set] = {}
    for lado, inicio in entra.items():
        vis = set(inicio); cola = deque(inicio)
        while cola:
            i = cola.popleft()
            for j in ady[i]:
                if j not in vis: vis.add(j); cola.append(j)
        res[lado] = {l for l, ss in sale.items() if ss & vis}
        if lado in hay and entra[lado]:
            res[lado].add(lado)
    # inicio de partida / tocar cosas
    return res, (seg, ady, segs, entra, sale, G)

def sala_bajo(s, ab, vencidos):
    jefe_ok = s.key in vencidos or s.jefe is None
    tiene = set("BKGWXT")
    usado = {c for fila in s.g for c in fila} & tiene
    clave = (s.key, HAB_SALTO(ab), frozenset(ab & {'yamori', 'kaginawa', 'tengu', 'grulla', 'iai', 'embestida', 'sombra', 'shakuhachi', 'ceniza'}), ("B" in usado and "iai" in ab, "K" in usado and "sombra" in ab, "W" in usado and "kappa" in ab, "G" in usado and jefe_ok))
    if clave not in CACHE:
        CACHE[clave] = estado_sala(s, ab, vencidos)[0]
    return CACHE[clave]

# ---------------------------------------------------------------- vecinos del mundo
def libre_borde(s: Sala, x: int, y: int, ab, vencidos):
    c = s.g[y][x]
    if c in "#^": return False
    if c == "B": return "iai" in ab
    if c == "K": return "sombra" in ab
    if c == "W": return "kappa" in ab
    if c == "G": return s.key in vencidos or s.jefe is None
    return True

def vecinos_mundo():
    """lista de (A, ladoA, B, ladoB, [(posA, posB)…]) donde las bocas se tocan."""
    out = []
    ks = list(SALAS.values())
    for a in ks:
        for b in ks:
            if a is b: continue
            if a.x + a.w == b.x:        # b a la derecha de a
                ys = range(max(a.y, b.y), min(a.y + a.h, b.y + b.h))
                par = [((a.w - 1, y - a.y), (0, y - b.y)) for y in ys]
                if par: out.append((a, "R", b, "L", par))
            if a.y + a.h == b.y:        # b debajo de a
                xs = range(max(a.x, b.x), min(a.x + a.w, b.x + b.w))
                par = [((x - a.x, a.h - 1), (x - b.x, 0)) for x in xs]
                if par: out.append((a, "D", b, "U", par))
            if a.x == b.x + b.w:        # b a la izquierda de a
                ys = range(max(a.y, b.y), min(a.y + a.h, b.y + b.h))
                par = [((0, y - a.y), (b.w - 1, y - b.y)) for y in ys]
                if par: out.append((a, "L", b, "R", par))
            if a.y == b.y + b.h:        # b encima de a
                xs = range(max(a.x, b.x), min(a.x + a.w, b.x + b.w))
                par = [((x - a.x, 0), (x - b.x, b.h - 1)) for x in xs]
                if par: out.append((a, "U", b, "D", par))
    return out

VEC = vecinos_mundo()
VEC_DE: dict = defaultdict(list)
for a, la, b, lb, par in VEC:
    VEC_DE[(a.key, la)].append((b, lb, par))

def pasa_borde(a, b, par, ab, vencidos, tapa_ok=None):
    for (pa, pb) in par:
        ca, cb = a.g[pa[1]][pa[0]], b.g[pb[1]][pb[0]]
        if ca in "#^" or cb in "#^":
            continue
        if libre_borde(a, pa[0], pa[1], ab, vencidos) and libre_borde(b, pb[0], pb[1], ab, vencidos):
            return True
    return False

# ---------------------------------------------------------------- simulación
def alcanzar(ab, vencidos, inicio):
    """nodos (sala, lado) alcanzables con ese estado. Devuelve el conjunto."""
    vis = set(); cola = deque()
    for n in inicio:
        vis.add(n); cola.append(n)
    while cola:
        k, lado = cola.popleft()
        s = SALAS[k]
        # cruzar el borde hacia los vecinos
        for (b, lb, par) in VEC_DE.get((k, lado), []):
            if pasa_borde(s, b, par, ab, vencidos) and (b.key, lb) not in vis:
                vis.add((b.key, lb)); cola.append((b.key, lb))
        # moverse dentro de la sala
        r = sala_bajo(s, ab, vencidos)
        for l2 in r.get(lado, ()):
            if (k, l2) not in vis:
                vis.add((k, l2)); cola.append((k, l2))
    return vis

def simular():
    ab: set = set(); venc: set = set()
    inicio_sala = next(k for k, s in SALAS.items() if any(c == "p" for fila in s.g for c in fila)) if any(c == "p" for s in SALAS.values() for fila in s.g for c in fila) else "camino-del-exilio"
    s0 = SALAS[inicio_sala]
    # la partida arranca en el piso de la sala inicial: se toma como entrada por todos sus lados
    inicio = {(inicio_sala, l) for l in "LRUD"}
    log = []
    t0 = time.time()
    for ronda in range(40):
        vis = alcanzar(frozenset(ab), frozenset(venc), inicio)
        salas_ok = {k for k, _ in vis}
        nuevos = []
        for k in sorted(salas_ok):
            s = SALAS[k]
            if s.jefe and k not in venc:
                nuevos.append(k)
        cambio = False
        for k in nuevos:
            venc.add(k); cambio = True
            h = SALAS[k].hab
            if h and h not in ab:
                ab.add(h); log.append((ronda, k, SALAS[k].jefe, h, len(salas_ok)))
            else:
                log.append((ronda, k, SALAS[k].jefe, None, len(salas_ok)))
        print(f"ronda {ronda}: {len(salas_ok)} salas, habilidades {sorted(ab)}, jefes {len(venc)}  ({time.time()-t0:.0f}s)", flush=True)
        if not cambio:
            break
    return ab, venc, vis, log, inicio

if __name__ == "__main__" and "--informe" not in sys.argv:
    ab, venc, vis, log, inicio = simular()
    alcanzadas = {k for k, _ in vis}
    todas = set(SALAS)
    # nada con sala alcanzada sólo por un lado "dentro" cuenta: una sala es alcanzada si algún lado de entrada se alcanza
    faltan = sorted(todas - alcanzadas)
    jefes_fuera = sorted(k for k in faltan if SALAS[k].jefe)
    print("\nALCANZADAS", len(alcanzadas), "de", len(todas))
    print("NO ALCANZADAS", len(faltan))
    por_zona = defaultdict(list)
    for k in faltan: por_zona[SALAS[k].zona].append(k)
    for z, ks in por_zona.items(): print(" ", z, len(ks), ", ".join(ks[:12]))
    print("JEFES NO ALCANZADOS:", jefes_fuera)
    print("HABILIDADES:", sorted(ab))
    # volver: desde cada sala alcanzada, ¿se llega al inicio con TODO?
    allab = frozenset(ab); allv = frozenset(venc)
    # grafo inverso: nodos desde los que se llega a algún nodo de inicio
    nodos = alcanzar(allab, allv, inicio)
    out = ["# Verificación de progresión (tools/progresion.py)", "", f"Alcanzadas {len(alcanzadas)} de {len(todas)} salas.", ""]
    out.append("## Orden de habilidades y jefes (simulación)\n")
    for (r, k, j, h, n) in log:
        out.append(f"- ronda {r}: {j} en {k} → {h or '—'} ({n} salas abiertas)")
    out.append("\n## Salas no alcanzadas\n")
    for z, ks in por_zona.items(): out.append(f"- {z}: {', '.join(ks)}")
    out.append("\nJefes no alcanzados: " + (", ".join(jefes_fuera) or "ninguno"))
    p = Path(__file__).resolve().parent.parent / "docs" / "pruebas" / "progresion-simulada.md"
    p.write_text("\n".join(out) + "\n")
    print("escrito", p)


# =====================================================================================================
# Análisis ampliado: requisitos mínimos, ruta del final, trampas sin retorno y distancias
# =====================================================================================================
import heapq, itertools

HABS = ["iai", "yamori", "kappa", "kaginawa", "grulla", "tengu", "sombra", "embestida", "shakuhachi", "ceniza"]
JEFE_HAB = {s.key: s.hab for s in SALAS.values() if s.hab}

def alcanzable_sala(sala, ab, venc, inicio):
    vis = alcanzar(frozenset(ab), frozenset(venc), inicio)
    return any(k == sala for k, _ in vis)

def requisitos_minimos(objetivo, inicio):
    """Subconjuntos mínimos de habilidades (con los jefes alcanzables ya vencidos) para llegar a `objetivo`."""
    out = []
    for n in range(0, len(HABS) + 1):
        for sub in itertools.combinations(HABS, n):
            if any(set(m) <= set(sub) for m in out):
                continue
            ab = set(sub)
            # los jefes de salas alcanzables con esas habilidades se consideran vencidos (necesario para los portones G)
            venc = set()
            for _ in range(10):
                vis = alcanzar(frozenset(ab), frozenset(venc), inicio)
                nuevos = {k for k, _ in vis if SALAS[k].jefe and k not in venc}
                if not nuevos: break
                venc |= nuevos
            if any(k == objetivo for k, _ in vis):
                out.append(sub)
    return out

def aristas(ab, venc):
    """lista de adyacencia de nodos (sala, lado) al estado dado: (destino, peso en tiles)."""
    ady = defaultdict(list)
    centro = {}
    def cen(s, lado):
        if (s.key, lado) in centro: return centro[(s.key, lado)]
        if lado in "LR":
            x = 0 if lado == "L" else s.w - 1
            ys = [y for y in range(s.h) if s.g[y][x] not in "#^"]
            c = (x, sum(ys) / len(ys) if ys else s.h / 2)
        else:
            y = 0 if lado == "U" else s.h - 1
            xs = [x for x in range(s.w) if s.g[y][x] not in "#^"]
            c = (sum(xs) / len(xs) if xs else s.w / 2, y)
        centro[(s.key, lado)] = c
        return c
    for k, s in SALAS.items():
        for lado in "LRUD":
            for (b, lb, par) in VEC_DE.get((k, lado), []):
                if pasa_borde(s, b, par, ab, venc):
                    ady[(k, lado)].append(((b.key, lb), 0.0))
        r = sala_bajo(s, ab, venc)
        for l1, outs in r.items():
            for l2 in outs:
                if l2 == l1: continue
                (x1, y1), (x2, y2) = cen(s, l1), cen(s, l2)
                tiles = abs(x1 - x2) + 1.5 * abs(y1 - y2)
                ady[(k, l1)].append(((k, l2), tiles * 1.35))   # 1,35: rodeos, saltos y combate ligero
    return ady

def dijkstra(ady, inicio):
    dist = {n: 0.0 for n in inicio}; pq = [(0.0, n) for n in inicio]; ant = {}
    heapq.heapify(pq)
    while pq:
        d, n = heapq.heappop(pq)
        if d > dist.get(n, 1e18): continue
        for m, w in ady.get(n, ()):
            nd = d + w
            if nd < dist.get(m, 1e18):
                dist[m] = nd; ant[m] = n; heapq.heappush(pq, (nd, m))
    return dist, ant

def trampas(ab, venc, inicio):
    """nodos alcanzables desde el inicio, pero desde los que NO se vuelve al inicio (con ese estado)."""
    ady = aristas(ab, venc)
    ida, _ = dijkstra(ady, inicio)
    rev = defaultdict(list)
    for n, lst in ady.items():
        for m, w in lst: rev[m].append((n, w))
    vuelta, _ = dijkstra(rev, inicio)
    return {n for n in ida if n not in vuelta}, ida

def informe():
    ab, venc, vis, log, inicio = simular()
    final_ab, final_v = frozenset(ab), frozenset(venc)
    out = []
    P = out.append
    P("# Verificación de progresión (simulación sobre los mapas reales)\n")
    P("Generado por `tools/progresion.py`. Modelo aproximado (ver cabecera del script): sirve para encontrar bloqueos de diseño, no reemplaza jugar.\n")
    alc = {k for k, _ in vis}
    P(f"**Alcanzadas {len(alc)} de {len(SALAS)} salas** (las que faltan son interiores a los que se entra por puerta: {', '.join(sorted(set(SALAS) - alc))}). Jefes vencibles: {len(venc)}.\n")
    # 1. dependencias
    P("## Qué hace falta para llegar a cada jefe con habilidad\n")
    P("| Habilidad | Jefe | Sala | Zona | Requisitos mínimos (alternativas) |\n|---|---|---|---|---|")
    orden = sorted([k for k, s in SALAS.items() if s.hab], key=lambda k: len(requisitos_minimos(k, inicio)[0]) if requisitos_minimos(k, inicio) else 99)
    for k in orden:
        s = SALAS[k]; req = requisitos_minimos(k, inicio)
        txt = " · ".join("{" + ", ".join(r) + "}" if r else "nada" for r in req[:4]) or "NO SE PUEDE"
        P(f"| {s.hab} | {s.jefe} | {k} | {s.zona} | {txt} |")
    # 2. fin
    P("\n## Camino al final\n")
    finales = ["santuario-14", "abismo-04", "torii-11"]
    for f in finales:
        req = requisitos_minimos(f, inicio)
        P(f"- **{SALAS[f].jefe}** ({f}, {SALAS[f].zona}): {' · '.join('{' + ', '.join(r) + '}' for r in req[:3]) or 'NO SE PUEDE'}")
    # 3. trampas
    tr, ida = trampas(final_ab, final_v, inicio)
    P(f"\n## Trampas sin retorno (con todas las habilidades)\n")
    salas_tr = sorted({k for k, _ in tr})
    P(f"{len(salas_tr)} salas con algún lado del que no se vuelve al inicio: {', '.join(salas_tr[:40]) or 'ninguna'}")
    # 4. distancias
    P("\n## Distancia a cada jefe desde el inicio (tiles de recorrido estimados, todas las habilidades)\n")
    P("| Jefe | Sala | Zona | Tiles | Caminando a 6,75 t/s |\n|---|---|---|---|---|")
    jf = []
    for k, s in SALAS.items():
        if not s.jefe: continue
        d = min((ida[(k, l)] for l in "LRUD" if (k, l) in ida), default=None)
        jf.append((d if d is not None else 1e9, k))
    for d, k in sorted(jf):
        s = SALAS[k]
        P(f"| {s.jefe} | {k} | {s.zona} | {d:.0f} | {d/6.75/60:.1f} min |")
    # 5. por zona
    P("\n## Contenido por zona\n")
    P("| Zona | Salas | Área (k tiles) | Jefes | Secretas | Oscuras |\n|---|---|---|---|---|---|")
    z = defaultdict(list)
    for s in SALAS.values(): z[s.zona].append(s)
    for nom, ss in z.items():
        P(f"| {nom} | {len(ss)} | {sum(s.w * s.h for s in ss) // 1000} | {sum(1 for s in ss if s.jefe)} | {sum(1 for s in ss if s.secreta)} | {sum(1 for s in ss if s.oscuro)} |")
    p = Path(__file__).resolve().parent.parent / "docs" / "pruebas" / "progresion-simulada.md"
    p.write_text("\n".join(out) + "\n")
    print("escrito", p)

if __name__ == "__main__" and "--informe" in sys.argv:
    informe()
