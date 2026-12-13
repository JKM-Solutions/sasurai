#!/usr/bin/env python3
"""Generador del MUNDO COMPLETO de Sasurai a partir de docs/mundo-boceto.json.

   python3 art-lab/diseno/mundo.py [semilla]   → reescribe maps/*.tmj y maps/sasurai.world

Arma las ~230 salas de las 14 zonas, unidas y con los portones de cada habilidad. Es un PRIMER ARMADO:
la geometría de las zonas nuevas sale de arquetipos (pasillos, pozos, salones) con escaleras de repisas
que se validan con el mismo modelo de salto que tools/salas.py (subir ≤3, hueco ≤4); después se pule
zona por zona. La Aldea conserva su diseño a mano (Pozo, Molino, Bodegas, Tejados, Puente) y sus objetos.

Cuadrícula: una CELDA = 30×17 tiles (480×272 px). Cada sala ocupa w×h celdas.
Conexiones:
  · de costado: boca de 3 tiles de alto en las dos paredes, con «umbral» (repisa) del lado de adentro.
  · vertical: agujero de 3 en el piso de la de arriba; en la de abajo, un «tapón» de un tile bajo el
    agujero y una repisa P1 al lado: P1 → tapón → borde del agujero (subidas de 2), sin habilidades.
Portones por habilidad (del lado de la sala «madre», la que ya conocés):
  iai → barricada B · jefe/minijefe → portón G · secreto → pared agrietada X · sombra → tinta K
  kappa → agua honda W · yamori/grulla/kaginawa/tengu → la boca queda alta (9/6/8/12 tiles), con argolla A
  o corriente V de ayuda visual · farol → las salas de la zona son oscuras (propiedad oscuro).
"""
from __future__ import annotations

import json
import math
import random
import sys
from collections import deque
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
MAPS = RAIZ / "maps"
CW, CH = 30, 17
SEMILLA = int(sys.argv[1]) if len(sys.argv) > 1 else 11
BOC = json.loads((RAIZ / "docs" / "mundo-boceto.json").read_text())
ZONA = {z["id"]: z for z in BOC["zonas"]}

SOLIDO = set("#BXGK")
PELIGRO = set("^W")
CLASE = {"#": "terreno", "^": "estacas", "B": "barricada", "p": "inicio", "S": "linterna", "D": "grulla",
         "H": "iai", "R": "espada", "e": "ashigaru", "f": "onibi", "X": "agrietada", "G": "porton",
         "L": "palanca", "M": "fragmento", "W": "agua", "K": "tinta", "A": "argolla", "V": "corriente"}
TERRENO = set("#^BXGWK")
ALTURA_PORTON = {"yamori": 3, "grulla": 7, "kaginawa": 4, "tengu": 2}   # grulla: sube 5 (el doble salto da ~6)   # r0 relativo a la celda (umbral en r0+3)
HAB_PIE = (3, 4)


# =====================================================================================================
# Salas y conexiones
# =====================================================================================================
class Sala:
    def __init__(self, key, zona, cx, cy, cw=1, ch=1, nombre="", tipo=""):
        self.key, self.zona, self.cx, self.cy, self.cw, self.ch = key, zona, cx, cy, cw, ch
        self.nombre, self.tipo = nombre, tipo
        self.cons: list[Con] = []
        self.props: dict = {}
        self.objs: list = []
        self.prof = 0
        self.premio = False      # hoja / secreto: lleva algo
        self.extra = None        # función de detalles a mano (Aldea)
        self.mano = None         # geometría entera a mano (Aldea)

    @property
    def W(self): return self.cw * CW
    @property
    def H(self): return self.ch * CH
    @property
    def tx(self): return self.cx * CW
    @property
    def ty(self): return self.cy * CH

    def celdas(self):
        return [(self.cx + i, self.cy + j) for i in range(self.cw) for j in range(self.ch)]

    def vecinas(self):
        return [c.otra(self) for c in self.cons]


class Con:
    def __init__(self, a: Sala, b: Sala, tipo: str, madre: Sala | None = None, porton: str | None = None):
        self.a, self.b, self.tipo = a, b, tipo          # tipo: 'lado' | 'vert'
        self.madre = madre or a
        self.porton = porton
        self.r0 = None   # lado: fila del mundo (tiles) donde empieza la boca
        self.alto = 3    # lado: alto de la boca (en los biomas abiertos, más alta: el paisaje sigue)
        self.c0 = None   # vert: columna del mundo (tiles) donde empieza el agujero
        a.cons.append(self); b.cons.append(self)

    def otra(self, s):
        return self.b if s is self.a else self.a


OCUP: dict = {}     # celda → sala
SALAS: list[Sala] = []


def poner(s: Sala):
    for c in s.celdas():
        assert c not in OCUP, (s.key, c, OCUP[c].key)
        OCUP[c] = s
    SALAS.append(s)
    return s


def libre(c):
    return c not in OCUP and -4 <= c[0] <= 62 and -5 <= c[1] <= 46


def lindan(a: Sala, b: Sala):
    """('lado'|'vert', celdas compartidas) si las salas se tocan por un borde."""
    if a.cx + a.cw == b.cx or b.cx + b.cw == a.cx:
        ys = set(range(a.cy, a.cy + a.ch)) & set(range(b.cy, b.cy + b.ch))
        if ys:
            return "lado", sorted(ys)
    if a.cy + a.ch == b.cy or b.cy + b.ch == a.cy:
        xs = set(range(a.cx, a.cx + a.cw)) & set(range(b.cx, b.cx + b.cw))
        if xs:
            return "vert", sorted(xs)
    return None


def unir(a, b, madre=None, porton=None, r0=None, c0=None, rng=None, celda=None):
    t = lindan(a, b)
    assert t, (a.key, b.key)
    tipo, comp = t
    c = Con(a, b, tipo, madre, porton)
    rng = rng or random.Random(hash((a.key, b.key)) & 0xffff)
    if tipo == "lado":
        cy = celda if celda is not None else max(comp)          # la celda más baja que comparten
        if porton in ALTURA_PORTON:
            c.r0 = cy * CH + ALTURA_PORTON[porton]
        else:
            c.r0 = r0 if r0 is not None else cy * CH + 12           # al ras del piso de la celda
            if porton is None and r0 is None and a.zona == b.zona and TEMA[a.zona] in ABIERTOS:
                c.alto = 7
    else:
        cx = celda if celda is not None else rng.choice(comp)
        c.c0 = c0 if c0 is not None else cx * CW + rng.randint(11, 15)   # al centro: lejos de las bocas laterales
    return c


# =====================================================================================================
# Aldea: el boceto sala por sala
# =====================================================================================================
OX, OY = 0, 15
CLAVE_ALDEA = {"acantilado": "camino-del-exilio", "plaza": "plaza-del-mercado", "calle": "calle-de-los-artesanos",
               "pozo": "pozo-seco", "bodegas": "bodegas-de-sake", "molino": "molino-de-agua", "campanario": "campanario",
               "desvan": "desvan-oculto", "tejados": "tejados", "puente": "aldea-quemada"}
ALDEA: dict[str, Sala] = {}


def armar_aldea():
    for (id_, nombre, x, y, w, h, tipo, nota) in BOC["aldea"]["salas"]:
        zona = "camino" if tipo == "camino" else "aldea"
        if id_ == "huerto":
            w = 2          # en el boceto quedaba un hueco entre el Huerto y el Mirador
        s = poner(Sala(CLAVE_ALDEA.get(id_, "aldea-" + id_), zona, OX + x, OY + y, w, h, nombre, tipo))
        s.nota = nota
        ALDEA[id_] = s
    A = ALDEA
    especiales = {
        ("plaza", "pozo"): dict(madre=A["plaza"], porton="unavia", c0=A["pozo"].tx + 20),
        ("mercado", "molino"): dict(madre=A["molino"], porton="palanca", c0=A["molino"].tx + 10),
        ("templo", "cem-templo"): dict(madre=A["templo"], porton="secreto"),
        ("campanario", "desvan"): dict(madre=A["campanario"], porton="secreto", r0=A["campanario"].ty + 4, celda=A["campanario"].cy),
        ("campanario", "tejados"): dict(r0=A["campanario"].ty + 7, celda=A["campanario"].cy),
        ("barracas", "armeria"): dict(madre=A["barracas"], porton="secreto"),
        ("plaza", "templo"): dict(c0=A["plaza"].tx + 6),
        ("campanario", "guardia"): dict(c0=A["campanario"].tx + 20),
    }
    for (u, v) in BOC["aldea"]["uniones"]:
        kw = especiales.get((u, v), {})
        unir(A[u], A[v], **kw)
    # la rueda del molino: agua honda (kappa), vuelta con premio
    s = poner(Sala("aldea-rueda", "aldea", A["molino"].cx + 1, A["molino"].cy + 1, 1, 1, "Rueda del molino", "vuelta"))
    s.premio = True
    unir(A["molino"], s, madre=A["molino"], porton="kappa")
    for k in ("desvan", "cem-templo", "armeria"):
        A[k].props["secreta"] = True
    A["cem-templo"].premio = True


# =====================================================================================================
# Crecimiento de las otras zonas
# =====================================================================================================
TEMA = {"camino": "aldea", "aldea": "aldea", "bosque": "bambu", "cuevas": "cueva", "arrozales": "arrozal", "ciudad": "ciudad",
        "arena": "dojo", "muralla": "castillo", "forja": "minas", "paso": "nieve", "santuario": "templo",
        "sumergida": "sumergida", "abismo": "tinta", "torii": "torii"}
FORMAS = {
    "bosque": [((1, 1), 5), ((2, 1), 3), ((1, 2), 2), ((3, 1), 1), ((2, 2), 1)],
    "cuevas": [((1, 1), 4), ((1, 2), 3), ((1, 3), 1), ((2, 1), 2), ((2, 2), 1)],
    "arrozales": [((1, 1), 3), ((2, 1), 4), ((3, 1), 2)],
    "ciudad": [((1, 1), 4), ((2, 1), 3), ((1, 2), 2), ((2, 2), 1), ((3, 1), 1)],
    "arena": [((2, 1), 2), ((1, 1), 1)],
    "muralla": [((1, 1), 3), ((1, 2), 3), ((1, 3), 2), ((2, 1), 1)],
    "forja": [((1, 1), 3), ((1, 2), 3), ((2, 1), 2)],
    "paso": [((1, 1), 3), ((2, 1), 4), ((3, 1), 2), ((1, 2), 1)],
    "santuario": [((1, 1), 4), ((2, 1), 2), ((1, 2), 2), ((2, 2), 1)],
    "sumergida": [((1, 1), 3), ((2, 1), 3), ((3, 1), 1)],
    "abismo": [((1, 1), 3), ((1, 2), 2), ((2, 1), 2)],
    "torii": [((2, 1), 3), ((3, 1), 2), ((1, 1), 2)],
}
VERTICAL = {"muralla": 1.6, "cuevas": 1.3, "forja": 1.4, "abismo": 1.0}
NOMBRES = {
    "bosque": ["Linde del bosque", "Cañaveral", "Sendero de cañas", "Claro de la niebla", "Hondonada", "Puente de cañas", "Bambú quebrado",
               "Cañas altas", "Arroyo escondido", "Bosque cerrado", "Tocón del leñador", "Raíces", "Viento entre cañas", "Vado", "Mirador del valle",
               "Senda del zorro", "Cañas caídas", "Hojarasca", "Piedra del camino", "Ladera umbría", "Bambú negro", "Jizō del sendero", "Pozo de luz", "Matorral"],
    "cuevas": ["Boca del pozo", "Galería de raíces", "Pozo vertical", "Sala de goteras", "Grieta", "Cámara de cristales", "Derrumbe", "Galería estrecha",
               "Chimenea", "Sala de los ecos", "Hongos azules", "Paso del minero", "Nido de murciélagos", "Galería inundada", "Veta muerta", "Sala honda"],
    "arrozales": ["Terrazas bajas", "Dique roto", "Camino entre arrozales", "Compuerta", "Granja abandonada", "Terraza alta", "Canal",
                  "Molino de agua chico", "Arrozal anegado", "Puente de tablas", "Campo de garzas", "Charca", "Cerro de los espantapájaros", "Senda del agua"],
    "ciudad": ["Puerta de la ciudad", "Calle de los mercaderes", "Callejón", "Plaza del gong", "Barrio de los artesanos", "Techos", "Casa de baños",
               "Puente del foso", "Calle de las linternas", "Patio trasero", "Almacén de arroz", "Barrio del puerto", "Escalinata", "Templo del barrio",
               "Calle del castillo", "Casa de empeño", "Barrio de los samuráis", "Teatro", "Mercado de pescado", "Cuartel", "Muro del barrio", "Callejón sin luna"],
    "arena": ["Puerta del dōjō", "Gradas", "Sala de armas", "Arena"],
    "muralla": ["Pie de la muralla", "Troneras", "Escalera de piedra", "Camino de ronda", "Torreón", "Patio de armas", "Almacén de flechas",
                "Muralla interior", "Puerta de hierro", "Torre de vigía", "Pasillo de los guardias", "Escalera del daimyō", "Piso alto", "Tejado de la torre"],
    "forja": ["Bajada a la forja", "Galería de vagonetas", "Pozo de mineral", "Horno viejo", "Galería de escoria", "Prensa", "Sala del fuelle",
              "Veta caliente", "Cámara de enfriado", "Túnel del carro", "Escorial", "Yunque partido"],
    "paso": ["Pie del paso", "Sendero helado", "Cresta del viento", "Puente de cuerdas", "Refugio de piedra", "Glaciar", "Ladera de la avalancha",
             "Bosque de pinos", "Paso estrecho", "Nevero", "Cueva de hielo", "Altar del caminante", "Cornisa", "Campo de nieve", "Collado", "Pinos torcidos"],
    "santuario": ["Escalinata del santuario", "Puerta de papel", "Corredor de los sellos", "Patio de grava", "Sala de las campanas", "Jardín seco",
                  "Pabellón", "Galería de ofrendas", "Estanque", "Sala de meditación", "Torre del tambor", "Corredor exterior"],
    "sumergida": ["Calle hundida", "Plaza bajo el agua", "Casas ahogadas", "Templo sumergido", "Canal oscuro", "Pozo inundado", "Mercado ahogado",
                  "Corriente fría", "Puente hundido", "Fondo"],
    "abismo": ["Borde", "Recuerdo de la aldea", "Recuerdo del maestro", "Nada", "Eco", "Tinta"],
    "torii": ["Primer torii", "Senda de los torii", "Escalera roja", "Torii colgantes", "Sierras de bambú", "Túnel rojo", "Torii rotos",
              "Cumbre roja", "Último torii", "Altar de la zorra"],
}
SALA_JEFE = {"bosque": "Claro del duelo", "cuevas": "Nido de la Madre", "muralla": "Salón del daimyō", "forja": "Corazón de la fragua",
             "paso": "Cumbre del tengu", "santuario": "Patio del maestro", "sumergida": "Fosa del Umibōzu", "abismo": "El centro",
             "torii": "Santuario de la kitsune"}
SALA_MINI = {"Gran tanuki": "Madriguera del tanuki", "Tsuchigumo": "Telaraña grande", "El Kappa del dique": "Dique del kappa",
             "Hermanos ninja": "Tejado de los hermanos", "Capitán de los arcabuces": "Portón de los arcabuces", "El Halconero": "Halconera",
             "Yuki-onna": "Cueva de la mujer de nieve", "Tetsu, duelo 3": "Puente de Tetsu", "Maestro de armas": "Sala del maestro de armas",
             "Sargento del tambor": "Puesto de guardia"}
# vueltas DENTRO de la zona (las que llevan a otra zona son conexiones)
VUELTAS = {"arrozales": [("Fondo del estanque", "kappa"), ("Espantapájaros del cerro", "kaginawa")],
           "ciudad": [("Torre del gong", "kaginawa"), ("Pozo del templo", "kappa")],
           "muralla": [("Tejado del torreón", "tengu")], "bosque": [("Copa de los bambúes", "grulla")],
           "cuevas": [("Lago subterráneo", "kappa")], "forja": [], "paso": [], "santuario": [], "sumergida": [], "abismo": [], "torii": [],
           "arena": []}
# (zona, madre, portón, sala madre explícita (clave) o None, lado preferido)
ENGANCHES = [
    ("bosque", "aldea", None, "aldea-quemada"),
    ("cuevas", "aldea", "iai", "pozo-seco"),
    ("arrozales", "aldea", "yamori", "aldea-mirador"),
    ("ciudad", "arrozales", None, None),
    ("arena", "ciudad", None, None),
    ("muralla", "ciudad", "minijefe", None),
    ("paso", "muralla", "kaginawa", None),
    ("santuario", "paso", "tengu", None),
    ("torii", "paso", "tengu", None),
    ("forja", "cuevas", "farol", None),        # la Galería honda: lejos del comienzo (antes colgaba del Torii caído)
    ("sumergida", "cuevas", "kappa", None),
    ("abismo", "santuario", "sombra", None),
]
EXTRAS = [("bosque", "arrozales", None), ("aldea", "forja", "farol"), ("bosque", "paso", "grulla")]
COMPACTO = {"ciudad": 1.1, "arrozales": .7, "bosque": .7, "santuario": .8, "cuevas": .6, "torii": .2, "muralla": .5}
# enemigos comunes por zona: (id, peso, lugar). «e» y «f» son los tiles del ashigaru lancero y el onibi.
# Los de enjambre (langosta, avispa) salen de a tres. Los dibujos y comportamientos: src/js/46..48.
ENEMIGOS = {
    "aldea": [("arquero", 2, "suelo"), ("perro", 2, "suelo"), ("cuervo", 2, "aire"), ("aldeano", 2, "suelo"), ("e", 3, "suelo"), ("f", 2, "aire")],
    "bosque": [("kodama", 2, "suelo"), ("saru", 2, "suelo"), ("serpiente", 2, "suelo"), ("shinobi", 1, "suelo"), ("tanuki", 1, "suelo"), ("avispa", 2, "aire"), ("e", 1, "suelo")],
    "cuevas": [("murcielago", 3, "techo"), ("arana", 2, "techo"), ("colmena", 1, "aire"), ("gusano", 2, "suelo"), ("minero", 2, "suelo"), ("f", 1, "aire")],
    "arrozales": [("kakashi", 2, "suelo"), ("langosta", 2, "aire"), ("garza", 2, "aire"), ("rana", 2, "suelo"), ("kappa", 2, "suelo")],
    "ciudad": [("samurai", 2, "suelo"), ("arcabucero", 2, "suelo"), ("ninja", 2, "suelo"), ("sohei", 1, "suelo"), ("farolero", 1, "suelo"), ("perro-guardia", 1, "suelo"), ("e", 1, "suelo")],
    "muralla": [("tronera", 2, "suelo"), ("acorazado", 1, "suelo"), ("halcon", 2, "aire"), ("ninja", 1, "suelo"), ("arcabucero", 1, "suelo"), ("samurai", 1, "suelo")],
    "forja": [("salamandra", 2, "suelo"), ("golem", 1, "suelo"), ("oni-herrero", 2, "suelo"), ("chispa", 2, "aire")],
    "paso": [("lobo", 2, "suelo"), ("karasu", 2, "aire"), ("monje-helado", 1, "suelo"), ("bola", 1, "suelo"), ("yama-oni", 1, "suelo")],
    "santuario": [("komainu", 2, "suelo"), ("ofuda", 2, "aire"), ("sombra", 1, "suelo"), ("sellador", 2, "suelo")],
    "sumergida": [("kappa-viejo", 2, "suelo"), ("anguila", 2, "aire"), ("ahogado", 2, "suelo"), ("pez", 2, "aire")],
    "abismo": [("eco", 2, "suelo"), ("nada", 1, "aire")],
    "torii": [("sierra", 1, "suelo")],
}
ENEMIGOS["arena"] = [q for z in ("aldea", "bosque", "cuevas", "arrozales", "ciudad") for q in ENEMIGOS[z] if q[0] not in ("e", "f")]
ENJAMBRE = {"langosta": 3, "avispa": 3}
# la Aldea: a mano, sala por sala (el Camino y la Entrada quedan como tutorial; la Orilla es la antesala del jefe)
ENEMIGOS_ALDEA = {"aldea-templo": [("cuervo", "aire")], "aldea-mercado": [("arquero", "suelo"), ("arquero", "suelo")],
                  "calle-de-los-artesanos": [("arquero", "suelo")],
                  "aldea-barracas": [("perro", "suelo")], "aldea-huerto": [("aldeano", "suelo"), ("aldeano", "suelo")],
                  "aldea-arrozal": [("aldeano", "suelo"), ("cuervo", "aire"), ("perro", "suelo")], "aldea-mirador": [("cuervo", "aire"), ("cuervo", "aire")],
                  "aldea-cementerio": [("aldeano", "suelo")]}
PERMITE_VERTICAL = {None}   # los portones van siempre de costado: nada de caerse sin querer a una zona cerrada


def centro(z):
    x, y, w, h = ZONA[z]["region"]
    return (x + w / 2, y + h / 2)


def profundidades(zona):
    rs = [s for s in SALAS if s.zona == zona]
    semilla = next((s for s in rs if s.tipo == "entrada"), rs[0])
    d = {semilla: 0}
    q = deque([semilla])
    while q:
        s = q.popleft()
        for c in s.cons:
            o = c.otra(s)
            if o.zona == zona and o not in d:
                d[o] = d[s] + 1; q.append(o)
    for s in rs:
        s.prof = d.get(s, 0)
    return d


def regiones_ajenas(zona, hechas):
    out = []
    for z in ZONA:
        if z != zona and z not in hechas and ZONA[z].get("region"):
            out.append(ZONA[z]["region"])
    return out


def en_region(c, regs):
    return sum(1 for (x, y, w, h) in regs if x <= c[0] < x + w and y <= c[1] < y + h)


def candidatos_al_lado(s: Sala, formas, verticales=True):
    """Ubicaciones (cx, cy, w, h, lado) para una sala nueva pegada a s."""
    out = []
    for (w, h) in formas:
        # derecha / izquierda
        for dy in range(-(h - 1), s.ch):
            out.append((s.cx + s.cw, s.cy + dy, w, h, "lado"))
            out.append((s.cx - w, s.cy + dy, w, h, "lado"))
        if verticales:
            for dx in range(-(w - 1), s.cw):
                out.append((s.cx + dx, s.cy - h, w, h, "vert"))
                out.append((s.cx + dx, s.cy + s.ch, w, h, "vert"))
    return out


def cabe(cx, cy, w, h):
    return all(libre((cx + i, cy + j)) for i in range(w) for j in range(h))


def crecer(zona, semilla: Sala, n, rng, hechas):
    cen = centro(zona)
    regs = regiones_ajenas(zona, hechas)
    formas = FORMAS[zona]
    nombres = NOMBRES[zona][1:]
    rng.shuffle(nombres)
    rs = [semilla]
    vert = VERTICAL.get(zona, .45)
    while len(rs) < n:
        pesos = [(1 + .25 * s.prof) / (1 + len(s.cons)) for s in rs]
        mejor, mejor_p = None, -1e9
        for _ in range(70):
            base_i = rng.choices(rs, pesos)[0]
            (w, h), = rng.choices([f for f, _ in formas], [p for _, p in formas])
            cands = [c for c in candidatos_al_lado(base_i, [(w, h)]) if cabe(*c[:4])]
            if not cands:
                continue
            cx, cy, w, h, tipo = rng.choice(cands)
            mx, my = cx + w / 2, cy + h / 2
            celdas = [(cx + i, cy + j) for i in range(w) for j in range(h)]
            junto = sum(1 for (x, y) in celdas for d in ((1, 0), (-1, 0), (0, 1), (0, -1))
                        if (x + d[0], y + d[1]) in OCUP and OCUP[(x + d[0], y + d[1])].zona == zona)
            pun = (-math.hypot(mx - cen[0], my - cen[1]) * .9 + COMPACTO.get(zona, .5) * junto - 4 * sum(en_region(c, regs) for c in celdas)
                   + rng.random() * 1.6 - .25 * len(base_i.cons) + (math.log(vert) if tipo == "vert" else 0) * 2)
            if pun > mejor_p:
                mejor, mejor_p, base = (cx, cy, w, h), pun, base_i
        if not mejor:
            if all(not any(cabe(*c[:4]) for c in candidatos_al_lado(s, [(1, 1)])) for s in rs):
                print(f"  ! {zona}: sin lugar para crecer ({len(rs)}/{n})")
                break
            continue
        cx, cy, w, h = mejor
        k = len([s for s in SALAS if s.zona == zona])
        nom = nombres[(k - 1) % len(nombres)] + ("" if k <= len(nombres) else " II")
        s = poner(Sala(f"{zona}-{k:02d}", zona, cx, cy, w, h, nom))
        s.prof = base.prof + 1
        unir(base, s, rng=rng)
        rs.append(s)
    # algunos rulos (no todo es árbol)
    for a in rs:
        for b in rs:
            if a.key < b.key and b not in a.vecinas() and lindan(a, b) and rng.random() < (.32 if lindan(a, b)[0] == "lado" else .14):
                unir(a, b, rng=rng)
    return rs


def hoja(zona, nombre, porton, rng, tipo, min_prof=2):
    """Sala 1×1 colgada de una sala de la zona (secreto o vuelta)."""
    profundidades(zona)
    rs = [s for s in SALAS if s.zona == zona and s.prof >= min_prof and s.tipo not in ("secreto", "vuelta")] or [s for s in SALAS if s.zona == zona]
    rng.shuffle(rs)
    rs.sort(key=lambda s: -s.prof * rng.random())
    for base in rs:
        verticales = porton in PERMITE_VERTICAL or porton == "secreto"
        cands = [c for c in candidatos_al_lado(base, [(1, 1)], verticales=False) if cabe(*c[:4])]
        if not cands and verticales:
            cands = [c for c in candidatos_al_lado(base, [(1, 1)]) if cabe(*c[:4])]
        if not cands:
            continue
        cx, cy, w, h, _ = rng.choice(cands)
        k = len([s for s in SALAS if s.zona == zona])
        s = poner(Sala(f"{zona}-{k:02d}", zona, cx, cy, 1, 1, nombre, tipo))
        s.premio = True
        if tipo == "secreto":
            s.props["secreta"] = True
        unir(base, s, madre=base, porton=porton, rng=rng)
        return s
    print(f"  ! {zona}: no entró la hoja «{nombre}»")


def enganchar(zona, madre_z, porton, clave, rng):
    if clave:
        madres = [next(s for s in SALAS if s.key == clave)]
    else:
        profundidades(madre_z)
        madres = [s for s in SALAS if s.zona == madre_z and s.tipo not in ("secreto", "vuelta")]
    cen = centro(zona)
    mejor, mejor_p = None, -1e9
    for m in madres:
        for (cx, cy, w, h, tipo) in candidatos_al_lado(m, [(1, 1)], verticales=porton in PERMITE_VERTICAL):
            if not cabe(cx, cy, 1, 1):
                continue
            aire = sum(1 for d in ((1, 0), (-1, 0), (0, 1), (0, -1)) if libre((cx + d[0], cy + d[1])))
            if aire < 2:
                continue
            pun = -math.hypot(cx + .5 - cen[0], cy + .5 - cen[1]) + .4 * m.prof + aire * .5 + rng.random()
            if pun > mejor_p:
                mejor, mejor_p = (m, cx, cy), pun
    m, cx, cy = mejor
    s = poner(Sala(f"{zona}-00", zona, cx, cy, 1, 1, NOMBRES[zona][0], "entrada"))
    unir(m, s, madre=m, porton=porton, rng=rng)
    if porton == "minijefe":
        m.tipo = "minijefe"
        m.props["minijefe"] = "Capitán de los arcabuces 鉄砲頭"
        m.nombre = SALA_MINI["Capitán de los arcabuces"]
    return s


def pasaje(za, zb, porton, rng):
    """Une dos zonas: si se tocan, directo; si no, un pasaje corto de salas 1×1 de la zona A."""
    ra = [s for s in SALAS if s.zona == za and s.tipo not in ("secreto", "vuelta")]
    rb = [s for s in SALAS if s.zona == zb and s.tipo not in ("secreto", "vuelta")]
    for a in ra:
        for b in rb:
            t = lindan(a, b)
            if t and (t[0] == "lado" or porton in PERMITE_VERTICAL):
                unir(a, b, madre=a, porton=porton, rng=rng)
                return f"directo {a.key}–{b.key}"
    # BFS por celdas libres
    inicio = {}
    for a in ra:
        for (cx, cy, w, h, tipo) in candidatos_al_lado(a, [(1, 1)], verticales=True):
            if libre((cx, cy)) and (tipo == "lado" or porton in PERMITE_VERTICAL or (porton == "grulla" and cy < a.cy)):
                inicio[(cx, cy)] = a
    meta = {}
    for b in rb:
        for (cx, cy, w, h, tipo) in candidatos_al_lado(b, [(1, 1)], verticales=True):
            if libre((cx, cy)):
                meta[(cx, cy)] = b
    prev = {c: None for c in inicio}
    q = deque(inicio)
    fin = None
    while q:
        c = q.popleft()
        if c in meta:
            fin = c; break
        dist = 0; k = c
        while prev[k]:
            k = prev[k]; dist += 1
        if dist >= 2:          # pasajes de hasta 3 salas: más largo es un pasillo vacío
            continue
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (c[0] + d[0], c[1] + d[1])
            if n not in prev and libre(n):
                prev[n] = c; q.append(n)
    if not fin:
        print(f"  ! no hay pasaje entre {za} y {zb}")
        return None
    camino = []
    k = fin
    while k:
        camino.append(k); k = prev[k]
    camino.reverse()
    ant = inicio[camino[0]]
    primera = True
    for c in camino:
        k = len([s for s in SALAS if s.zona == za])
        s = poner(Sala(f"{za}-{k:02d}", za, c[0], c[1], 1, 1, "Pasaje hacia " + ZONA[zb]["nombre"]))
        unir(ant, s, madre=ant, porton=porton if primera else None, rng=rng)
        primera = False
        ant = s
    unir(ant, meta[fin], rng=rng)
    return f"pasaje de {len(camino)} salas"


def especiales(zona, rng):
    z = ZONA[zona]
    d = profundidades(zona)
    rs = [s for s in SALAS if s.zona == zona and s.tipo not in ("secreto", "vuelta", "entrada")]
    if not rs:
        return
    maxp = max(s.prof for s in rs)
    usadas = set()
    if z.get("jefe"):
        anchas = [s for s in rs if s.cw >= 2 and s.ch == 1] or rs
        j = max(anchas, key=lambda s: (s.prof, rng.random()))
        j.tipo = "jefe"; j.props["jefe"] = z["jefe"]; j.nombre = SALA_JEFE.get(zona, "Guarida")
        usadas.add(j)
    minis = z.get("minijefes") or []
    if isinstance(minis, str):
        minis = []
    for i, m in enumerate(minis):
        if any(s.props.get("minijefe", "").startswith(m.split(" (")[0].split(" 鉄")[0][:10]) for s in SALAS if s.zona == zona):
            continue
        meta = maxp * (i + 1) / (len(minis) + 1.2)
        cand = [s for s in rs if s not in usadas]
        m_s = min(cand, key=lambda s: abs(s.prof - meta) + rng.random() * .8)
        m_s.tipo = "minijefe"; m_s.props["minijefe"] = m
        corto = m.split(" (")[0]
        corto = next((k for k in SALA_MINI if corto.startswith(k)), corto)
        m_s.nombre = SALA_MINI.get(corto, "Guarida de " + corto)
        usadas.add(m_s)
    # habilidades que se ganan en la zona: la primera con el primer minijefe, la última con el jefe
    habs = [h for h in BOC["habilidades"] if h["donde"] == zona and h["id"] not in ("tajo", "farol")]
    guardias = [s for s in SALAS if s.zona == zona and s.tipo == "minijefe"] + [s for s in SALAS if s.zona == zona and s.tipo == "jefe"]
    for h, g in zip(habs, guardias or rs[-1:]):
        g.props["habilidad"] = h["id"]
    # linternas: que ninguna sala quede a más de 4 de una
    if zona != "torii":
        todas = [s for s in SALAS if s.zona == zona]
        lint = []
        entrada = next(s for s in todas if s.tipo == "entrada")
        prim = min((s for s in todas if s.prof == 1 and s.tipo == ""), key=lambda s: rng.random(), default=None)
        if prim: lint.append(prim)
        for s in todas:
            if s.tipo == "jefe":
                antes = [o for o in s.vecinas() if o.zona == zona and o.tipo == "" and o.prof < s.prof]
                if antes: lint.append(antes[0])

        def distancias():
            dist = {s: 99 for s in todas}
            q = deque(lint)
            for s in lint: dist[s] = 0
            while q:
                s = q.popleft()
                for o in s.vecinas():
                    if o in dist and dist[o] > dist[s] + 1:
                        dist[o] = dist[s] + 1; q.append(o)
            return dist
        while True:
            dist = distancias()
            peor = max((s for s in todas if s.tipo == ""), key=lambda s: dist[s], default=None)
            if not peor or dist[peor] <= 4:
                break
            # la sala a medio camino
            lint.append(peor)
        for s in lint:
            s.props["linterna"] = True
    for s in SALAS:
        if s.zona == zona and len(s.cons) == 1 and s.tipo in ("", "entrada") and not s.props.get("linterna"):
            s.premio = True


OMAMORI_ZONA = {"bosque": "orizuru", "cuevas": "tsuki", "arrozales": "kaeru", "ciudad": "kame", "forja": "toge"}
LECTURAS_ZONA = {"bosque": 2, "cuevas": 2, "arrozales": 2, "ciudad": 2, "arena": 1, "muralla": 2, "forja": 2, "paso": 2, "santuario": 2,
                 "sumergida": 2, "abismo": 1, "torii": 1}   # «<zona>-1», «-2» y «-mirador» (textos en src/js/50-objetos.js)
SIN_MIRADOR = {"arena"}
VASIJA_ZONA = {"bosque": 15, "cuevas": 20, "arrozales": 20, "ciudad": 25, "arena": 25, "muralla": 30, "forja": 30, "paso": 35, "santuario": 35,
               "sumergida": 40, "abismo": 45, "torii": 40}
TESOROS = {"Tesoro del daimyō": 120, "La aldea de antes del fuego": 100, "Granero de la colina": 60, "Casa de té escondida": 60}


# personajes de las zonas (src/js/63-personajes-zonas.js): (id, qué sala)
NPC_ZONA = {
    "bosque": [("kosuke", "linterna"), ("lenador", "normal"), ("mame", "secreto")],
    "cuevas": [("gonbei-cuevas", "normal"), ("mame", "secreto")],
    "arrozales": [("kosuke", "linterna"), ("campesina", "normal"), ("mame", "secreto")],
    "ciudad": [("kosuke", "linterna"), ("gonbei-ciudad", "normal"), ("cartografo", "normal"), ("geisha", "normal"), ("mame", "secreto")],
    "arena": [("maestro-dojo", "entrada")],
    "muralla": [("heisuke", "normal"), ("mame", "secreto")],
    "forja": [("kanemori", "linterna")],
    "paso": [("kosuke", "linterna"), ("peregrino", "normal"), ("mame", "secreto")],
    "santuario": [("otsuya-santuario", "antejefe"), ("tetsu-santuario", "tetsu3"), ("mame", "secreto")],
    "sumergida": [("mame", "secreto")],
}


def asignar_npcs(rng):
    for zona, lista in NPC_ZONA.items():
        rs = [s for s in SALAS if s.zona == zona]
        usadas = set()
        for (nid, donde) in lista:
            cand = []
            if donde == "linterna":
                cand = sorted([s for s in rs if s.props.get("linterna")], key=lambda s: s.prof)
            elif donde == "normal":
                cand = [s for s in rs if s.tipo == "" and not s.props.get("linterna") and not getattr(s, "npcs", None)]
                rng.shuffle(cand)
                cand.sort(key=lambda s: abs(s.prof - 3))
            elif donde == "secreto":
                cand = [s for s in rs if s.tipo == "secreto"]
            elif donde == "entrada":
                cand = [s for s in rs if s.tipo == "entrada"]
            elif donde == "antejefe":
                j = next((s for s in rs if s.tipo == "jefe"), None)
                cand = [o for o in (j.vecinas() if j else []) if o.zona == zona and o.tipo in ("", "entrada")]
            elif donde == "tetsu3":
                cand = [s for s in rs if str(s.props.get("minijefe", "")).startswith("Tetsu")]
            cand = [s for s in cand if s not in usadas] or cand
            if not cand:
                print(f"  ! sin sala para {nid} en {zona}")
                continue
            s = cand[0]
            usadas.add(s)
            s.npcs = getattr(s, "npcs", []) + [nid]
            if s.tipo in ("", "entrada"):
                s.pacifica = True


def asignar_objetos(rng):
    """Qué objeto va en qué sala (la ubicación exacta se decide al armar la geometría)."""
    for zona in ZONA:
        if zona in ("aldea", "camino"):
            continue
        rs = [s for s in SALAS if s.zona == zona]
        normales = [s for s in rs if s.tipo in ("", "entrada") and not s.props.get("linterna")]
        hojas = [s for s in rs if s.tipo == "vuelta"] + [s for s in rs if s.tipo == "secreto"]
        if zona in OMAMORI_ZONA and hojas:
            hojas[0].omamori = OMAMORI_ZONA[zona]
        n = LECTURAS_ZONA.get(zona, 0)
        entrada = next((s for s in rs if s.tipo == "entrada"), None)
        usados = set()
        if n >= 1 and entrada:
            entrada.lectura = f"{zona}-1"; usados.add(entrada)
        if n >= 2:
            medio = sorted([s for s in normales if s not in usados], key=lambda s: abs(s.prof - max(q.prof for q in rs) / 2) + rng.random())
            if medio:
                medio[0].lectura = f"{zona}-2"; usados.add(medio[0])
        if zona not in SIN_MIRADOR:
            alta = min([s for s in rs if s.tipo not in ("jefe", "minijefe") and s not in usados] or rs, key=lambda s: (s.cy, rng.random()))
            alta.mirador = f"{zona}-mirador"
        for s in rs:
            if s.tipo == "secreto" and s.nombre in TESOROS:
                s.tesoro = TESOROS[s.nombre]
            elif s in normales and rng.random() < .35:
                s.vasija = VASIJA_ZONA.get(zona, 20) + rng.choice([0, 5, 10])
        if zona == "forja":   # cuatro vetas de hierro de estrella: la del secreto y las tres salas más hondas
            vetas = [s for s in rs if s.tipo == "secreto"][:1]
            vetas += sorted([s for s in rs if s.tipo in ("", "vuelta") and s not in vetas], key=lambda s: -s.prof - rng.random())[:4 - len(vetas)]
            for i, s in enumerate(vetas, 1):
                s.hierro = f"hierro-{i}"


def armar_mundo():
    rng = random.Random(SEMILLA)
    armar_aldea()
    hechas = {"aldea", "camino"}
    for (zona, madre, porton, clave) in ENGANCHES:
        z = ZONA[zona]
        semilla = enganchar(zona, madre, porton, clave, rng)
        n = z["salas"] - len(z.get("secretos") or []) - len(VUELTAS.get(zona, []))
        crecer(zona, semilla, n, rng, hechas)
        profundidades(zona)
        for nom in (z.get("secretos") or []):
            hoja(zona, nom.split(" ×")[0], "secreto", rng, "secreto")
        for (nom, hab) in VUELTAS.get(zona, []):
            hoja(zona, nom, hab, rng, "vuelta")
        hechas.add(zona)
    for (a, b, porton) in EXTRAS:
        print(f"  extra {a}–{b}: {pasaje(a, b, porton, rng)}")
    for zona in ZONA:
        if zona not in ("aldea", "camino"):
            especiales(zona, rng)
    asignar_objetos(rng)
    asignar_npcs(rng)
    # oscuras: toda la Forja y la Aldea sumergida (farol); el pasaje de la galería honda también
    for s in SALAS:
        if s.zona in ("forja", "sumergida") or s.nombre.startswith("Pasaje hacia Forja"):
            s.props["oscuro"] = True


# =====================================================================================================
# Geometría
# =====================================================================================================
class Grid:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [["#"] * w for _ in range(h)]
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                self.g[y][x] = "."
        self.rect(1, h - 2, w - 2, h - 2)          # piso (filas h-2 y h-1)

    def rect(self, x0, y0, x1, y1, ch="#"):
        for y in range(max(0, y0), min(self.h - 1, y1) + 1):
            for x in range(max(0, x0), min(self.w - 1, x1) + 1):
                self.g[y][x] = ch
        return self

    def abrir(self, x0, y0, x1, y1):
        return self.rect(x0, y0, x1, y1, ".")

    def copia(self):
        n = Grid.__new__(Grid)
        n.w, n.h, n.g = self.w, self.h, [f[:] for f in self.g]
        return n

    def texto(self):
        return "\n".join("".join(f) for f in self.g)


def grafo(g: Grid, alto=3, hueco=4):
    """Pisos (x, y) y a cuáles se llega desde cada uno, con el modelo de tools/salas.py."""
    w, h, G = g.w, g.h, g.g
    lib = [[G[y][x] not in SOLIDO and G[y][x] not in PELIGRO for x in range(w)] for y in range(h)]
    pref = []   # pref[x][y] = cantidad de no-libres en la columna x hasta y-1
    for x in range(w):
        acc = [0]
        for y in range(h):
            acc.append(acc[-1] + (0 if lib[y][x] else 1))
        pref.append(acc)

    def col(x, a, b):
        if x < 0 or x >= w:
            return False
        a = max(0, a)
        return pref[x][b + 1] - pref[x][a] == 0

    pies = set()
    for y in range(h):
        for x in range(w):
            if lib[y][x] and (y + 1 >= h or G[y + 1][x] in SOLIDO):
                pies.add((x, y))
    ady = {}
    for (x, y) in pies:
        out = []
        for dy in range(-alto, 14):
            r = hueco + max(0, dy) // 2
            for dx in range(-r, r + 1):
                q = (x + dx, y + dy)
                if q == (x, y) or q not in pies:
                    continue
                if dy < 0 and abs(dx) > hueco - (1 if -dy >= alto else 0):
                    continue
                top = min(y, y + dy)
                if col(x, top, y) and col(x + dx, top, y + dy):
                    out.append(q)
        # caerse de un borde y llegar lejos abajo
        for dx in (-1, 1):
            xx = x + dx
            if 0 <= xx < w and lib[y][xx]:
                yy = y
                while yy + 1 < h and lib[yy + 1][xx]:
                    yy += 1
                if (xx, yy) in pies and yy - y >= 14:
                    out.append((xx, yy))
        ady[(x, y)] = out
    return pies, ady


def alcance(ady, desde):
    vis = set(d for d in desde if d in ady)
    q = deque(vis)
    while q:
        p = q.popleft()
        for n in ady[p]:
            if n not in vis:
                vis.add(n); q.append(n)
    return vis


class Construccion:
    """Arma la grilla de una sala con sus bocas, umbrales, escaleras y adornos."""

    def __init__(self, s: Sala, rng):
        self.s, self.rng = s, rng
        self.g = Grid(s.W, s.H)
        self.anclas = []        # pisos que tienen que quedar unidos
        self.vedadas = []       # pisos que NO tienen que alcanzarse a pie (portones de altura)
        self.reservado = set()  # celdas donde no va ni escalera ni adorno
        self.bajo_agujero = []  # columnas (x0, x1) de agujeros en el piso
        self.sillas = []        # repisas desde las que arranca una escalera: (x0, x1, y_sólido, lado)

    def reservar(self, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.reservado.add((x, y))

    # ---------------- bocas ----------------
    def bocas(self):
        s, G = self.s, self.g
        W, H = s.W, s.H
        for c in s.cons:
            o = c.otra(s)
            madre = c.madre is s
            pt = c.porton
            if c.tipo == "lado":
                pared = 0 if o.cx < s.cx else W - 1
                hacia = 1 if pared == 0 else -1
                r = c.r0 - s.ty
                G.abrir(pared, r - (c.alto - 3), pared, r + 2)
                if c.alto > 3:   # boca alta del paisaje abierto: que nada la tape
                    self.reservar(min(pared, pared + hacia * 5), r - (c.alto - 3) - 1, max(pared, pared + hacia * 5), r + 2)
                if pt in ALTURA_PORTON and madre:
                    # boca alta: sólo una repisita de llegada (el que baja desde la otra sala cae al piso)
                    xs = sorted((pared, pared + hacia * (1 if pt == "yamori" else 2)))   # yamori: al ras de la pared lisa (si sobresale, no se pasa trepando)
                    G.rect(xs[0], r + 3, xs[1], r + 3)
                    self.vedadas.append((pared, r + 2))
                    self.reservar(min(pared, pared + hacia * 8), r - 2, max(pared, pared + hacia * 8), H - 3)
                    if pt == "kaginawa":
                        G.g[r - 1][pared + hacia * 3] = "A"   # la argolla, arriba de la boca: el garfio te deja al lado
                        G.g[max(1, r - 2)][pared + hacia * 10] = "A"
                    if pt == "tengu":
                        for y in range(r - 1, H - 2):   # la corriente sube hasta la boca
                            for dx in (4, 5, 6):
                                G.g[y][pared + hacia * dx] = "V"
                    if pt == "yamori":
                        G.rect(min(pared + hacia, pared + hacia * 1), r + 4, max(pared + hacia, pared + hacia * 1), H - 3)   # pared lisa
                    continue
                xs = sorted((pared, pared + hacia * 4))
                G.rect(xs[0], r + 3, xs[1], r + 3)                           # umbral
                self.reservar(xs[0], r - 2, xs[1] + (1 if hacia > 0 else 0), r + 2)
                self.reservar(min(pared, pared + hacia * 6), r - 1, max(pared, pared + hacia * 6), r + 2)
                self.anclas.append((pared, r + 2))
                if r + 3 < H - 2:
                    self.sillas.append((xs[0], xs[1], r + 3, hacia, (pared, r + 2)))
                tile = {"iai": "B", "jefe": "G", "minijefe": "G", "secreto": "X", "sombra": "K"}.get(pt) if madre else None
                if tile:
                    G.rect(pared, r, pared, r + 2, tile)
                    self.anclas[-1] = (pared + hacia, r + 2)
                if pt == "kappa":
                    for x in range(xs[0], xs[1] + 1):
                        if x != pared or True:
                            G.rect(x, r, x, r + 2, "W")
                    G.rect(pared, r, pared, r + 2, "W")
                    # el ancla de este lado queda antes del agua
                    self.anclas[-1] = (pared + hacia * 5, r + 2)
                    G.rect(min(pared + hacia * 5, pared + hacia * 7), r + 3, max(pared + hacia * 5, pared + hacia * 7), r + 3)
                    if r + 3 < H - 2:
                        self.sillas[-1] = (min(pared, pared + hacia * 7), max(pared, pared + hacia * 7), r + 3, hacia, self.anclas[-1])
            else:
                lc = c.c0 - s.tx
                arriba = o.cy < s.cy        # la otra está arriba: yo soy la de abajo
                if not arriba:
                    # soy la de arriba: agujero en el piso
                    if pt == "palanca":
                        continue   # a mano
                    if pt == "unavia":
                        G.abrir(lc, H - 2, lc + 2, H - 1)
                        self.reservar(lc - 1, H - 8, lc + 3, H - 1)
                        self.anclas.append((lc - 1, H - 3))
                        self.bajo_agujero.append((lc, lc + 2))
                        continue
                    G.abrir(lc, H - 1, lc + 2, H - 1)
                    G.abrir(lc - 3, H - 2, lc + 5, H - 2)       # borde hundido: se pisa la fila h-1
                    if pt == "secreto" and madre:
                        G.rect(lc, H - 1, lc + 2, H - 1, "X")
                    self.reservar(lc - 3, H - 8, lc + 5, H - 1)
                    self.anclas.append((lc - 3, H - 2))
                    self.anclas.append((lc + 5, H - 2))
                    self.bajo_agujero.append((lc, lc + 2))
                else:
                    if pt == "palanca":
                        continue
                    G.abrir(lc, 0, lc + 2, 0)
                    if pt == "unavia":
                        self.reservar(lc - 1, 0, lc + 3, 4)
                        continue
                    if not (pt == "grulla" and madre):                # sin tapón: subir pide doble salto
                        G.g[1][lc + 1] = "#"                           # tapón
                    izq = lc - 5 >= 2 and (lc + 7 > W - 3 or self.rng.random() < .5)
                    if izq:
                        G.rect(lc - 4, 3, lc, 3); x0, x1, ancla = lc - 4, lc, (lc, 2)
                    else:
                        G.rect(lc + 2, 3, lc + 6, 3); x0, x1, ancla = lc + 2, lc + 6, (lc + 2, 2)
                    self.reservar(lc - 5, 0, lc + 7, 2)
                    self.anclas.append(ancla)
                    self.sillas.append((x0, x1, 3, 1 if izq else -1, ancla))

    # ---------------- escaleras ----------------
    def unida(self, ancla):
        """¿la boca ya se une (ida y vuelta) con el piso de abajo o con otra ancla del piso?"""
        if ancla is None:
            return False
        pies, ady = grafo(self.g)
        if ancla not in pies:
            return False
        H = self.s.H
        refs = [a for a in self.anclas if a != ancla and a[1] >= H - 3] or [(x, H - 3) for x in range(2, self.s.W - 2) if (x, H - 3) in pies][:1]
        if not refs:
            return False
        ida = alcance(ady, [ancla])
        return any(r in ida and ancla in alcance(ady, [r]) for r in refs)

    def escalera(self, x0, x1, y, hacia, ancla=None):
        G, W, H = self.g, self.s.W, self.s.H
        piso = H - 2
        dirn = hacia if hacia else (1 if x0 < W / 2 else -1)
        while piso - y > 3:
            if self.unida(ancla):
                return True
            L = self.rng.randint(4, 6)
            ny = y + 3
            puesto = False
            for intento in range(2):
                if dirn > 0:
                    nx0, nx1 = x1 + 2, x1 + 1 + L
                else:
                    nx0, nx1 = x0 - 1 - L, x0 - 2
                if nx0 >= 1 and nx1 <= W - 2 and not any((x, ny) in self.reservado or (x, ny - 1) in self.reservado for x in range(nx0, nx1 + 1)):
                    puesto = True
                    break
                dirn = -dirn
            if not puesto:
                # sin lugar al costado: repisa angosta pegada abajo
                nx0, nx1 = (x1 + 2, x1 + 4) if x1 + 4 <= W - 2 else (x0 - 4, x0 - 2)
                if nx0 < 1 or nx1 > W - 2:
                    return False
            G.rect(nx0, ny, nx1, ny)
            x0, x1, y = nx0, nx1, ny
            if self.rng.random() < .25:
                dirn = -dirn
        return True

    # ---------------- validación ----------------
    def valida(self, g=None):
        g = g or self.g
        pies, ady = grafo(g, *HAB_PIE)
        anclas = [a for a in self.anclas]
        for a in anclas:
            if a not in pies:
                return False
        if not anclas:
            return True
        v0 = alcance(ady, [anclas[0]])
        if any(a not in v0 for a in anclas):
            return False
        for a in anclas[1:]:
            if anclas[0] not in alcance(ady, [a]):
                return False
        for v in self.vedadas:
            if v in v0:
                return False
        self._pies = pies
        self._v0 = v0
        return True

    def probar(self, fn):
        """Aplica un adorno; si rompe algo, lo deshace."""
        antes = [f[:] for f in self.g.g]
        fn()
        if not self.valida():
            self.g.g = antes
            return False
        return True

    # ---------------- adornos por bioma ----------------
    def adornos(self):
        s, G, rng = self.s, self.g, self.rng
        W, H = s.W, s.H
        tema = TEMA[s.zona]
        if s.tipo == "jefe" or s.zona == "camino":   # el Camino es el tutorial: sólo lo puesto a mano
            return
        libre_piso = lambda x: all((x, y) not in self.reservado for y in range(H - 6, H)) and not any(a <= x <= b for a, b in self.bajo_agujero)
        n = max(1, W // 14)
        # montículos / escalones en el piso
        for _ in range(n):
            x0 = rng.randint(3, W - 10); L = rng.randint(4, 9); k = rng.choice([1, 1, 1, 2])
            if all(libre_piso(x) for x in range(x0 - 1, x0 + L + 1)):
                self.probar(lambda: G.rect(x0, H - 2 - k, x0 + L - 1, H - 3))
        # fosos con estacas (no en arrozal/dojo; menos en la ciudad)
        if tema not in ("dojo",):
            for _ in range(n // 2 + (1 if tema in ("torii", "minas", "nieve", "bambu") else 0)):
                x0 = rng.randint(4, W - 8); L = rng.randint(2, 3)
                if all(libre_piso(x) and G.g[H - 2][x] == "#" and G.g[H - 3][x] == "." for x in range(x0 - 1, x0 + L + 1)):
                    ch = "W" if tema in ("arrozal", "sumergida") else "^"
                    self.probar(lambda: G.rect(x0, H - 2, x0 + L - 1, H - 2, ch))
        # techo: estalactitas, vigas, aleros
        for _ in range(n + (2 if tema in ("cueva", "minas", "sumergida") else 0)):
            x0 = rng.randint(2, W - 6); L = rng.randint(2, 5 if tema in ("castillo", "ciudad", "templo", "dojo") else 3)
            k = rng.randint(1, 3 if tema in ("cueva", "minas") else 2)
            if all((x, y) not in self.reservado for x in range(x0 - 1, x0 + L + 1) for y in range(0, k + 3)):
                self.probar(lambda: G.rect(x0, 1, x0 + L - 1, k))
        # paredes engrosadas (cuevas y minas: irregulares)
        if tema in ("cueva", "minas", "sumergida", "tinta"):
            # paredes escalonadas: cada escalón baja hasta el piso (no quedan salientes sueltas)
            for _ in range(H // 6):
                pared = rng.choice((0, W - 1))
                y0 = rng.randint(max(2, H - 12), H - 4); k = rng.randint(1, 2)
                xs = (1, k) if pared == 0 else (W - 1 - k, W - 2)
                if all((x, y) not in self.reservado for x in range(xs[0] - 1, xs[1] + 2) for y in range(y0 - 2, H - 2)):
                    self.probar(lambda: G.rect(xs[0], y0, xs[1], H - 3))

    # ---------------- contenido ----------------
    def piso_libre(self, cerca=None, evitar=()):
        """Un piso del suelo de abajo, lejos de bocas, para linterna/premio."""
        G, W, H = self.g, self.s.W, self.s.H
        cand = []
        for x in range(3, W - 3):
            y = H - 3
            while y > 1 and G.g[y][x] != ".":
                y -= 1
            if G.g[y][x] == "." and G.g[y + 1][x] == "#" and (x, y) not in self.reservado and all(abs(x - e) > 3 for e in evitar):
                if getattr(self, "_v0", None) is None or (x, y) in self._v0:
                    cand.append((x, y))
        if not cand:
            return None
        if cerca is not None:
            cand.sort(key=lambda c: abs(c[0] - cerca))
            return cand[0]
        return self.rng.choice(cand)

    def contenido(self):
        s, G = self.s, self.g
        usados = []
        if s.props.get("linterna"):
            c = self.piso_libre(cerca=s.W // 2)
            if c:
                G.g[c[1]][c[0]] = "S"; usados.append(c[0])
        hab = s.props.get("habilidad")
        if hab in ("iai", "grulla"):
            c = self.piso_libre(cerca=s.W * 3 // 4, evitar=usados)
            if c:
                G.g[c[1]][c[0]] = "H" if hab == "iai" else "D"; usados.append(c[0])
        # la espada del maestro (R) ya no va en el piso: la da el maestro al perder (49-jefes-zonas.js)
        if s.premio:
            c = self.piso_libre(cerca=s.W // 2 + self.rng.randint(-6, 6), evitar=usados)
            if c:
                cant = 30 if s.tipo in ("secreto", "vuelta") else 15
                s.objs.append({"t": "vasija", "id": str(cant), "x": c[0] * 16 + 8, "y": (c[1] + 1) * 16})
                if s.tipo in ("secreto",) and s.zona not in ("aldea",):
                    c2 = self.piso_libre(cerca=c[0] + 4, evitar=usados + [c[0]])
                    if c2:
                        G.g[c2[1]][c2[0]] = "M"

    # ---------------- forma orgánica (como Hollow Knight: ninguna sala es una caja) ----------------
    def protegidas(self):
        """Celdas que tienen que seguir libres: bocas, anclas y el aire arriba de cada repisa/piso pisable."""
        G, W, H = self.g, self.s.W, self.s.H
        prot = set(self.reservado)
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if G.g[y][x] in SOLIDO and G.g[y - 1][x] not in SOLIDO:
                    for k in range(1, 4):
                        prot.add((x, y - k))
                if G.g[y][x] not in ".#":
                    for dx in (-1, 0, 1):
                        for dy in (-2, -1, 0, 1):
                            prot.add((x + dx, y + dy))
        for (x, y) in self.anclas + self.vedadas:
            for dx in range(-2, 3):
                for dy in range(-3, 1):
                    prot.add((x + dx, y + dy))
        return prot

    def rellenar(self, celdas):
        """Pone terreno en las celdas libres no protegidas; valida; si rompe algo, deshace. True si quedó."""
        G = self.g
        prot = self.protegidas()
        poner = [(x, y) for (x, y) in celdas if 0 < x < G.w - 1 and 0 < y < G.h - 1 and G.g[y][x] == "." and (x, y) not in prot]
        if not poner:
            return False
        antes = [f[:] for f in G.g]
        for (x, y) in poner:
            G.g[y][x] = "#"
        if not self.valida():
            G.g = antes
            return False
        return True

    def ruido(self, n, amp, suave=1.0):
        """Una curva suave de n valores en [0, amp]: suma de senos con fases al azar."""
        rng = self.rng
        ondas = [(rng.uniform(.05, .16) / suave, rng.uniform(0, 6.3), rng.uniform(.5, 1)) for _ in range(3)]
        vals = [sum(a * math.sin(f * i + ph) for (f, ph, a) in ondas) for i in range(n)]
        lo, hi = min(vals), max(vals)
        return [round((v - lo) / ((hi - lo) or 1) * amp) for v in vals]

    def organico(self):
        s, G, rng = self.s, self.g, self.rng
        W, H = s.W, s.H
        perfil = PERFIL.get(TEMA[s.zona], PERFIL["aldea"])
        if s.tipo == "jefe" or s.zona == "camino":
            perfil = dict(perfil, piso=0, pilares=0, tunel=0)
        intentos = lambda fn: any(fn(k) for k in (1, .6, .35))
        self.formas_de_sala(perfil)
        self.abrazar_camino(perfil)
        # 1. túnel: un pasillo de una celda de alto con bocas al ras del piso baja el techo
        bocas_altas = any(a[1] < H - 4 for a in self.anclas)
        if s.ch == 1 and not bocas_altas and not any(c.tipo == "vert" for c in s.cons) and rng.random() < perfil["tunel"]:
            alto = rng.randint(5, 7)
            curva = self.ruido(W, 3)
            intentos(lambda k: self.rellenar([(x, y) for x in range(1, W - 1) for y in range(1, H - 2 - alto - round(curva[x] * k))]))
        # 2. techo: ondulado o en cúpula
        if perfil["domo"] and s.ch >= 1:
            cx, r = W / 2, W / 2
            prof = [round(perfil["techo"] * (1 - math.sqrt(max(0, 1 - ((x - cx) / r) ** 2))) + 1) for x in range(W)]
        else:
            prof = self.ruido(W, perfil["techo"] * (1 + .4 * (s.ch - 1)), perfil["suave"])
        intentos(lambda k: self.rellenar([(x, y) for x in range(1, W - 1) for y in range(1, 1 + round(prof[x] * k))]))
        # 3. paredes de espesor irregular (las dos)
        for lado in (0, 1):
            esp = self.ruido(H, perfil["paredes"], perfil["suave"])
            intentos(lambda k: self.rellenar([((x if lado == 0 else W - 1 - x), y) for y in range(1, H - 1) for x in range(1, 1 + round(esp[y] * k))]))
        # 4. piso con lomas: mesetas de 4 a 9 tiles, saltos de 1 o 2 entre ellas
        if perfil["piso"]:
            x, alt = 1, 0
            celdas = []
            while x < W - 1:
                largo = rng.randint(5, 12)
                alt = max(0, min(perfil["piso"], alt + rng.choice([-1, -1, 0, 1, 1] if perfil["piso"] < 3 or TEMA[s.zona] != "arrozal" else [-2, -1, 0, 1, 2])))
                for xx in range(x, min(W - 1, x + largo)):
                    for y in range(H - 2 - alt, H - 2):
                        celdas.append((xx, y))
                x += largo
            intentos(lambda k: self.rellenar([c for c in celdas if c[1] >= H - 2 - round(perfil["piso"] * k)]))
        # 5. repisas que se pegan a la pared: salientes de roca (con el apoyo en cuña)
        if perfil["salientes"]:
            for y in range(2, H - 3):
                for (x0, paso) in ((1, 1), (W - 2, -1)):
                    x = x0
                    while 0 < x < W - 1 and G.g[y][x] == "." and abs(x - x0) < 4:
                        x += paso
                    if 0 < x < W - 1 and abs(x - x0) < 4 and G.g[y][x] == "#" and G.g[y - 1][x] == "." and G.g[y + 1][x] == "." and rng.random() < perfil["salientes"]:
                        cuña = [(xx, y) for xx in range(min(x0, x), max(x0, x) + 1)] + [(xx, y + 1) for xx in range(min(x0, x - paso), max(x0, x - paso) + 1)]
                        self.rellenar(cuña)
        # 6. estalactitas bajo las repisas y columnas colgantes
        for y in range(2, H - 4):
            for x in range(2, W - 2):
                if G.g[y][x] == "#" and G.g[y - 1][x] == "." and G.g[y + 1][x] == "." and G.g[y][x - 1] == "#" and G.g[y][x + 1] == "#" and rng.random() < perfil["gotas"]:
                    self.rellenar([(x, y + 1)])
        self.repisas_roca()
        self.alisar()
        self.sellar_bolsas()
        for _ in range(perfil["pilares"]):
            x = rng.randint(3, W - 4); largo = rng.randint(2, 4 + s.ch * 2)
            y0 = next((y for y in range(1, H - 1) if G.g[y][x] == "."), None)
            if y0:
                self.rellenar([(xx, y) for y in range(y0, y0 + largo) for xx in (x, x + (1 if y - y0 < largo // 2 else 0))])

    def formas_de_sala(self, perfil):
        """Salas en L, en T y túneles: las celdas por las que no pasa nada se vuelven roca; los pozos se angostan."""
        s, G, rng = self.s, self.g, self.rng
        W, H = s.W, s.H
        if s.cw * s.ch >= 2 and s.tipo not in ("jefe",):
            usadas = set()
            for (x, y) in self.anclas + self.vedadas:
                usadas.add((min(s.cw - 1, x // CW), min(s.ch - 1, y // CH)))
            for c in s.cons:
                if c.tipo == "lado":
                    r = c.r0 - s.ty
                    usadas.add((0 if c.otra(s).cx < s.cx else s.cw - 1, min(s.ch - 1, r // CH)))
                else:
                    usadas.add((min(s.cw - 1, (c.c0 - s.tx) // CW), 0 if c.otra(s).cy < s.cy else s.ch - 1))
            libres = [(i, j) for i in range(s.cw) for j in range(s.ch) if (i, j) not in usadas]
            rng.shuffle(libres)
            for (i, j) in libres[: max(0, s.cw * s.ch - 1 - (1 if s.cw * s.ch > 2 else 0))]:
                if rng.random() > perfil.get("macizo", .75):
                    continue
                x0, y0 = i * CW, j * CH
                celda = [(x, y) for y in range(max(1, y0), min(H - 1, y0 + CH)) for x in range(max(1, x0), min(W - 1, x0 + CW))]
                if all(G.g[y][x] == "." for (x, y) in celda if 1 < x < W - 2 and 1 < y < H - 2):   # sólo celdas de puro aire
                    # un borde ondulado hacia el resto de la sala (no un corte recto)
                    borde = self.ruido(max(CW, CH), 3)
                    adentro = [(x, y) for (x, y) in celda
                               if (x - x0 >= borde[(y - y0) % len(borde)] or i == 0) and (x0 + CW - 1 - x >= borde[(y - y0) % len(borde)] or i == s.cw - 1)
                               and (y - y0 >= borde[(x - x0) % len(borde)] or j == 0) and (y0 + CH - 1 - y >= borde[(x - x0) % len(borde)] or j == s.ch - 1)]
                    self.rellenar(adentro)
        # pozos: una columna de celdas se angosta alrededor de su escalera
        if s.cw == 1 and s.ch >= 2 and rng.random() < perfil.get("pozo", .6):
            xs = [x for y in range(2, H - 2) for x in range(2, W - 2) if G.g[y][x] == "#"] + [a[0] for a in self.anclas]
            if xs:
                lo, hi = max(1, min(xs) - 3), min(W - 2, max(xs) + 3)
                curva = self.ruido(H, 2)
                self.rellenar([(x, y) for y in range(1, H - 1) for x in range(1, W - 1) if x < lo - curva[y] + 2 or x > hi + curva[y] - 2])

    def abrazar_camino(self, perfil):
        """La roca abraza el camino (como Hollow Knight): el aire lejos de donde se pisa o se salta se vuelve roca."""
        d0 = perfil.get("abrazo")
        if not d0 or self.s.tipo == "jefe":
            return
        G, W, H = self.g, self.s.W, self.s.H
        if getattr(self, "_v0", None) is None:
            self.valida()
        v0 = getattr(self, "_v0", None) or set()
        fuentes = set(v0) | set(self.anclas) | set(self.reservado)
        for (x, y) in list(v0):   # el aire de los saltos: hasta 4 arriba de cada piso
            for k in range(1, 5):
                fuentes.add((x, y - k))
        dist = {c: 0 for c in fuentes if 0 <= c[0] < W and 0 <= c[1] < H}
        q = deque(dist)
        while q:
            x, y = q.popleft()
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    n = (x + dx, y + dy)
                    if 0 <= n[0] < W and 0 <= n[1] < H and n not in dist:
                        dist[n] = dist[(x, y)] + 1; q.append(n)
        onda_x, onda_y = self.ruido(W, 3, .8), self.ruido(H, 3, .8)
        for k in (1, 1.5, 2.2):
            celdas = [(x, y) for y in range(1, H - 1) for x in range(1, W - 1)
                      if G.g[y][x] == "." and dist.get((x, y), 99) > d0 * k + (onda_x[x] + onda_y[y]) / 2]
            if not celdas or self.rellenar(celdas):
                return

    def repisas_roca(self):
        """Las repisas sueltas (barras de 1 tile) se vuelven rocas: más gruesas en el medio, con una punta abajo."""
        G, W, H = self.g, self.s.W, self.s.H
        for y in range(2, H - 4):
            x = 1
            while x < W - 1:
                if G.g[y][x] == "#" and G.g[y - 1][x] == "." and G.g[y + 1][x] == ".":
                    x0 = x
                    while x + 1 < W - 1 and G.g[y][x + 1] == "#" and G.g[y + 1][x + 1] == ".":
                        x += 1
                    x1 = x
                    if x1 - x0 >= 3:
                        celdas = [(xx, y + 1) for xx in range(x0 + 1, x1)]
                        m = (x0 + x1) // 2
                        celdas += [(m, y + 2)] + ([(m + 1, y + 2)] if x1 - x0 >= 5 else [])
                        self.rellenar(celdas)
                x += 1

    def alisar(self):
        """Borde más orgánico: rellena muescas de aire (≥5 vecinos sólidos) y saca los dientes de 1 tile."""
        G, W, H = self.g, self.s.W, self.s.H
        sol = lambda x, y: not (0 <= x < W and 0 <= y < H) or G.g[y][x] in SOLIDO
        for _ in range(2):
            muescas = [(x, y) for y in range(1, H - 1) for x in range(1, W - 1)
                       if G.g[y][x] == "." and sum(sol(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy) >= 5]
            if muescas:
                self.rellenar(muescas)
        # dientes: columnas de 1 tile colgando del techo (aire a los dos lados): se recortan
        antes = [f[:] for f in G.g]
        for y in range(2, H - 2):
            for x in range(2, W - 2):
                if G.g[y][x] == "#" and not sol(x - 1, y) and not sol(x + 1, y) and sol(x, y - 1) and not sol(x, y + 1):
                    G.g[y][x] = "."
        if not self.valida():
            G.g = antes

    def sellar_bolsas(self):
        """Rellena el aire encerrado que no se comunica con el espacio de la sala (quedan feos y no sirven)."""
        G, W, H = self.g, self.s.W, self.s.H
        abierto = lambda x, y: G.g[y][x] not in SOLIDO
        semillas = [(x, y) for y in range(H) for x in range(W) if (x in (0, W - 1) or y in (0, H - 1)) and abierto(x, y)]
        semillas += [a for a in self.anclas if abierto(*a)]
        vis = set(semillas)
        q = deque(semillas)
        while q:
            x, y = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                n = (x + dx, y + dy)
                if 0 <= n[0] < W and 0 <= n[1] < H and n not in vis and abierto(*n):
                    vis.add(n); q.append(n)
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if G.g[y][x] == "." and (x, y) not in vis:
                    G.g[y][x] = "#"

    def podar(self):
        """Saca las repisas sueltas (1 tile de grosor, aire arriba y abajo) que no hacen falta para unir las bocas."""
        G, W, H = self.g, self.s.W, self.s.H
        tramos = []
        for y in range(2, H - 3):
            x = 1
            while x < W - 1:
                if G.g[y][x] == "#" and G.g[y - 1][x] == "." and G.g[y + 1][x] == ".":
                    x0 = x
                    while x + 1 < W - 1 and G.g[y][x + 1] == "#" and G.g[y - 1][x + 1] == "." and G.g[y + 1][x + 1] == ".":
                        x += 1
                    if not any((xx, y) in self.reservado or (xx, y - 1) in self.reservado for xx in range(x0, x + 1)):
                        tramos.append((x0, x, y))
                x += 1
        self.rng.shuffle(tramos)
        for (x0, x1, y) in tramos:
            self.probar(lambda: G.abrir(x0, y, x1, y))

    def lugar(self, modo="alto"):
        """Un piso alcanzable, lejos de bocas y de otros objetos. modo: «alto» (lo más alto) o «suelo»."""
        G, W, H = self.g, self.s.W, self.s.H
        if getattr(self, "_v0", None) is None:
            self.valida()
        v0 = getattr(self, "_v0", None) or set()
        ocup = [(int(o["x"] // 16), int(o["y"] // 16) - 1) for o in self.s.objs] + [(x, y) for y in range(H) for x in range(W) if G.g[y][x] in "SMDHRpL"]
        lejos = lambda x, y: all(abs(x - a) + abs(y - b2) > 4 for (a, b2) in ocup)
        cands = [(x, y) for (x, y) in v0 if 2 <= x <= W - 3 and G.g[y][x] == "." and (x, y) not in self.reservado and lejos(x, y)
                 and all(abs(x - a) > 3 or abs(y - b2) > 2 for (a, b2) in self.anclas)]
        if not cands:
            return None
        if modo == "alto":
            cands.sort(key=lambda c: (c[1], self.rng.random()))
            return self.rng.choice(cands[:6])
        piso = max(c[1] for c in cands)
        cerca = [c for c in cands if c[1] >= piso - 1]
        return self.rng.choice(cerca)

    def objetos_zona(self):
        s = self.s
        for (attr, t, modo) in (("omamori", "omamori", "alto"), ("hierro", "hierro", "alto"), ("mirador", "lectura", "alto"), ("lectura", "lectura", "suelo")):
            v = getattr(s, attr, None)
            if v:
                c = self.lugar(modo)
                if c:
                    obj(s, t, v, c[0], c[1])
        for nid in getattr(s, "npcs", []):
            c = self.lugar("suelo")
            if c:
                obj(s, "npc", nid, c[0], c[1])
        if getattr(s, "tesoro", None):
            c = self.lugar("suelo")
            if c:
                obj(s, "vasija", str(s.tesoro), c[0], c[1])
        if getattr(s, "vasija", None):
            c = self.lugar("alto")
            if c:
                obj(s, "vasija", str(s.vasija), c[0], c[1])

    def poblar(self, lista, n):
        """Pone n enemigos de la lista [(id, peso, lugar)] en pisos/aires alcanzables, lejos de las bocas y entre sí."""
        s, G, rng = self.s, self.g, self.rng
        W, H = s.W, s.H
        if n <= 0 or not lista:
            return
        if getattr(self, "_v0", None) is None:
            self.valida()
        v0 = getattr(self, "_v0", None) or set()
        ocupado = [(int(o["x"] // 16), int(o["y"] // 16) - 1) for o in s.objs]
        ocupado += [(x, y) for y in range(H) for x in range(W) if G.g[y][x] in "SefDHRMpL"]
        lejos = lambda x, y, d: all(abs(x - a) + abs(y - b2) > d for (a, b2) in ocupado)
        seguro = lambda x, y: all(abs(x - a) > 6 or abs(y - b2) > 4 for (a, b2) in self.anclas)
        libre = lambda x, y: 0 < x < W - 1 and 0 < y < H - 1 and G.g[y][x] == "."
        suelo = [(x, y) for (x, y) in v0 if G.g[y][x] == "." and (x, y) not in self.reservado and seguro(x, y)
                 and all((xx, y) in v0 for xx in (x - 2, x - 1, x + 1, x + 2))]
        aire = []
        for (x, y) in v0:
            for k in (3, 4, 5, 6):
                yy = y - k
                if yy > 1 and all(libre(x + dx, yy + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)) and (x, yy) not in self.reservado and seguro(x, yy):
                    aire.append((x, yy))
        techo = []
        for (x, y) in v0:
            yy = y
            while yy > 1 and libre(x, yy - 1):
                yy -= 1
            if y - yy >= 5 and G.g[yy - 1][x] in SOLIDO and seguro(x, yy) and (x, yy) not in self.reservado:
                techo.append((x, yy))
        lugares = {"suelo": suelo, "aire": list(set(aire)), "techo": list(set(techo))}
        for _ in range(n):
            id_, _, lugar = rng.choices(lista, [q[1] for q in lista])[0]
            cands = [c for c in lugares[lugar] if lejos(c[0], c[1], 7)]
            if not cands and lugar != "suelo":
                cands = [c for c in suelo if lejos(c[0], c[1], 7)]
            if not cands:
                break
            x, y = rng.choice(cands)
            for k in range(ENJAMBRE.get(id_, 1)):
                xx = x + (k - 1) * 2 if k else x
                if id_ in ("e", "f"):
                    if G.g[y][xx] == ".":
                        G.g[y][xx] = id_
                else:
                    obj(s, "enemigo", id_, xx, y)
            ocupado.append((x, y))

    def armar(self):
        for intento in range(40):
            self.g = Grid(self.s.W, self.s.H)
            self.anclas, self.vedadas, self.reservado, self.bajo_agujero, self.sillas = [], [], set(), [], []
            self.bocas()
            ok = True
            # las bocas de portón (B, G, X, K) dejan el ancla un tile adentro: la escalera se mide desde ahí
            for (x0, x1, y, hacia, ancla) in sorted(self.sillas, key=lambda q: -q[2]):
                ancla = next((a for a in self.anclas if a[1] == ancla[1] and abs(a[0] - ancla[0]) <= 5), ancla)
                if not self.escalera(x0, x1, y, hacia, ancla):
                    ok = False
            if ok and self.valida():
                self.podar()
                self.organico()
                self.adornos()
                self.valida()
                self.contenido()
                return self.g
            self.rng = random.Random(self.rng.random())
        print(f"  ✗ {self.s.key}: no se pudo validar (queda como está)")
        self.contenido()
        return self.g


# =====================================================================================================
# La Aldea a mano (geometría o detalles) — viene de art-lab/diseno/aldea.py
# =====================================================================================================
def obj(s: Sala, t, id_, tx, ty, w=0, h=0):
    if t == "escena":
        s.objs.append({"t": t, "id": id_, "x": tx * 16, "y": ty * 16, "w": w * 16, "h": h * 16})
    else:
        s.objs.append({"t": t, "id": id_, "x": tx * 16 + 8, "y": (ty + 1) * 16})


def suelo(b, x0):
    """(x, y) del piso de abajo más cercano a la columna x0 que no esté en una boca ni sobre un agujero."""
    G, H = b.g, b.s.H
    for d in sorted(range(-12, 13), key=abs):
        x = x0 + d
        if not (2 <= x <= b.s.W - 3) or any(a - 1 <= x <= c + 1 for a, c in b.bajo_agujero):
            continue
        y = H - 3
        while y > 1 and G.g[y][x] != ".":
            y -= 1
        if G.g[y][x] == "." and G.g[y + 1][x] == "#" and (x, y) not in b.reservado:
            return x, y
    return x0, H - 3


def ent(b, x, ch):
    x, y = suelo(b, x)
    b.g.g[y][x] = ch


def ob(b, t, id_, x):
    x, y = suelo(b, x)
    obj(b.s, t, id_, x, y)


def aire(b, x, y, ch):
    if b.g.g[y][x] == ".":
        b.g.g[y][x] = ch


def mano_aldea():
    A = ALDEA

    # ---- Acantilado (primera sala: aprender a moverse; sin secretos) ----
    def acantilado(b: Construccion):
        ent(b, 3, "p")
        ob(b, "lectura", "lapida-exilio", 7)
        b.g.rect(13, 15, 15, 15, "^")
        b.g.rect(20, 12, 23, 14)                   # una roca: subir 3
    A["acantilado"].extra = acantilado

    def torii(b):
        ent(b, 17, "e"); b.g.rect(9, 15, 10, 15, "^")
    A["torii-caido"].extra = torii

    def cementerio(b):
        aire(b, 15, 5, "f")
    A["cementerio"].extra = cementerio

    def entrada(b):
        ent(b, 12, "S")
    A["entrada"].extra = entrada

    def plaza(b):
        ob(b, "puerta", "casa-del-farol", 12)
        ob(b, "npc", "tetsu", 18)
        ob(b, "lectura", "bando", 15)
        obj(b.s, "escena", "tetsu-plaza", 0, 11, 4, 4)
        aire(b, 23, 5, "f")
    A["plaza"].extra = plaza

    def templo(b):
        ent(b, 16, "S")
        aire(b, 10, 8, "f"); aire(b, 20, 12, "f")
    A["templo"].extra = templo

    def mercado(b):
        G = b.g
        lc = A["molino"].tx + 10 - b.s.tx
        G.abrir(lc - 2, 15, lc + 4, 15)             # zanja
        G.rect(lc, 16, lc + 2, 16, "G")              # portón del piso: lo abre la palanca del Molino
        ent(b, 12, "e"); ent(b, 50, "e")
    A["mercado"].extra = mercado

    def calle(b):
        ob(b, "lectura", "herreria", 12)
        ob(b, "puerta", "tienda-kosuke", 24)
        ob(b, "lectura", "mirador-calle", 40)
        ent(b, 8, "e"); ent(b, 34, "e")
    A["calle"].extra = calle

    def huerto(b):
        ent(b, 15, "S")
    A["huerto"].extra = huerto

    def antepuente(b):
        ent(b, 10, "S")
    A["antepuente"].extra = antepuente

    A["guardia"].props["minijefe"] = "Sargento del tambor 太鼓"

    def barracas(b):
        ent(b, 8, "e"); ent(b, 22, "e")
    A["barracas"].extra = barracas

    def desvan(b):
        ent(b, 6, "M")
        ob(b, "lectura", "carta-maestro", 10)
        ob(b, "vasija", "40", 16)
    A["desvan"].extra = desvan

    def cem_templo(b):
        ob(b, "npc", "mame", 12)
    A["cem-templo"].extra = cem_templo

    def armeria(b):
        ent(b, 20, "M")
    A["armeria"].extra = armeria

    def campanario(b):
        # la campana: una repisa alta a la que sólo se llega con grulla (vuelta)
        G = b.g
        pies, ady = grafo(G)
        v = alcance(ady, b.anclas[:1])
        for y in range(3, 12):
            for x0 in range(6, 20):
                xs = range(x0, x0 + 5)
                if any(G.g[y][x] != "." or G.g[y - 1][x] != "." or G.g[y - 2][x] != "." for x in xs):
                    continue
                if any((x, yy) in b.reservado for x in xs for yy in (y - 2, y - 1, y)):
                    continue
                prueba = G.copia(); prueba.rect(x0, y, x0 + 4, y)
                pp, aa = grafo(prueba)
                vv = alcance(aa, b.anclas[:1])
                if any((x, y - 1) in vv for x in xs):
                    continue          # se llega a pie: no sirve
                pg, ag = grafo(prueba, 6, 6)
                if not any((x, y - 1) in alcance(ag, b.anclas[:1]) for x in xs):
                    continue
                G.rect(x0, y, x0 + 4, y)
                obj(b.s, "lectura", "campana", x0 + 2, y - 1)
                obj(b.s, "vasija", "25", x0 + 4, y - 1)
                obj(b.s, "omamori", "campana", x0, y - 1)
                aire(b, x0 + 2, y - 6, "f")
                return
        print("  ! campanario: no encontré lugar para la campana")
    A["campanario"].extra = campanario

    # ---- geometría entera a mano ----
    def pozo(b: Construccion):
        G = b.g = Grid(30, 34)
        G.rect(1, 32, 28, 32)
        G.abrir(20, 0, 22, 0)                         # ← Plaza (caída de una sola vía)
        G.abrir(29, 29, 29, 31)                       # → Bodegas
        G.abrir(0, 29, 0, 31); G.rect(0, 29, 0, 31, "B")   # ← Cuevas: barricada (iai)
        G.rect(14, 8, 18, 8)
        G.rect(1, 14, 12, 14)
        G.rect(1, 1, 6, 10); G.rect(6, 11, 6, 13, "X")
        obj(b.s, "lectura", "pozo-nombres", 3, 13)
        obj(b.s, "vasija", "20", 5, 13)
        G.g[18][22] = "f"
        G.rect(8, 31, 10, 31, "^")
    A["pozo"].mano = pozo

    def bodegas(b):
        G = b.g = Grid(30, 17)
        G.rect(1, 15, 28, 16)
        G.abrir(0, 12, 0, 14); G.abrir(29, 12, 29, 14)
        obj(b.s, "puerta", "escondite-gonbei", 4, 14)
        G.rect(10, 12, 13, 12); G.rect(16, 9, 19, 9); G.rect(22, 6, 26, 6)
        G.g[5][25] = "M"
        obj(b.s, "lectura", "libro-bodega", 23, 5)
        obj(b.s, "vasija", "15", 22, 5)
        G.g[14][12] = "e"; G.g[14][20] = "e"
    A["bodegas"].mano = bodegas

    def molino(b):
        G = b.g = Grid(30, 34)
        G.rect(1, 32, 28, 32)
        G.abrir(0, 29, 0, 31)                         # ← Bodegas
        G.abrir(29, 29, 29, 31); G.rect(27, 29, 29, 31, "W"); G.rect(25, 32, 28, 32)   # → Rueda: agua honda (kappa)
        G.abrir(10, 0, 12, 0)                         # ↑ zanja del Mercado (portón)
        for (x0, x1, y) in [(5, 9, 29), (11, 15, 26), (17, 21, 23), (22, 26, 20), (16, 20, 17), (10, 14, 14), (4, 8, 11), (10, 14, 8), (15, 19, 5)]:
            G.rect(x0, y, x1, y)
        G.rect(8, 3, 14, 3); G.g[1][11] = "#"         # repisa de arriba + tapón bajo el agujero
        G.g[2][14] = "L"                              # palanca: abre el portón del Mercado
        G.rect(6, 23, 10, 23)
        G.rect(1, 23, 5, 23); G.rect(1, 1, 5, 19); G.rect(5, 20, 5, 22, "B")
        obj(b.s, "lectura", "molinero", 2, 22)
        G.abrir(1, 8, 4, 10); G.rect(5, 8, 5, 10, "X")
        G.g[10][1] = "M"
        obj(b.s, "lectura", "ofrenda-camino", 2, 10)
        obj(b.s, "vasija", "20", 3, 10)
        obj(b.s, "omamori", "arroz", 4, 10)
        obj(b.s, "vasija", "30", 4, 22)
        obj(b.s, "omamori", "filo", 3, 22)
        G.g[31][20] = "e"; G.g[9][22] = "f"
    A["molino"].mano = molino

    def tejados(b):
        G = b.g = Grid(60, 17)
        G.abrir(0, 7, 0, 9); G.rect(1, 10, 4, 15)
        for (x0, x1, y) in [(5, 9, 12), (12, 17, 10), (20, 24, 12), (27, 33, 9), (36, 40, 11), (43, 48, 8), (51, 54, 6)]:
            G.rect(x0, y, x1, y + 1)
        G.rect(55, 4, 58, 4)
        G.g[3][57] = "M"
        obj(b.s, "lectura", "vista-montana", 55, 3)
        obj(b.s, "vasija", "30", 58, 3)
        G.g[9][15] = "e"; G.g[8][30] = "e"; G.g[4][40] = "f"
        G.rect(5, 14, 58, 14, "^")
    A["tejados"].mano = tejados

    def puente(b):
        G = b.g = Grid(60, 17)
        G.abrir(0, 12, 0, 14); G.abrir(59, 12, 59, 14)
        G.rect(29, 1, 30, 11)                         # la torre del portón: la arena se cierra en la 29
        obj(b.s, "escena", "capitan", 16, 11, 2, 4)
        G.rect(19, 11, 21, 11); G.rect(25, 11, 27, 11)
        G.g[14][52] = "f"
    A["puente"].mano = puente
    A["puente"].props["jefe"] = "El Capitán de lanceros 槍"


# =====================================================================================================
# Escritura de los .tmj
# =====================================================================================================
def escribir(plantilla, s: Sala, g: Grid, props):
    TS = json.loads((MAPS / "tiles.tsj").read_text())
    gid = {(t.get("type") or t.get("class")): t["id"] for t in TS["tiles"]}
    m = json.loads(json.dumps(plantilla))
    fg = m["tilesets"][0]["firstgid"]
    ter, ent = [], []
    for fila in g.g:
        for ch in fila:
            if ch == ".":
                ter.append(0); ent.append(0)
            elif ch in TERRENO:
                ter.append(gid[CLASE[ch]] + fg); ent.append(0)
            else:
                ter.append(0); ent.append(gid[CLASE[ch]] + fg)
    m["width"], m["height"] = g.w, g.h
    m["layers"] = [L for L in m["layers"] if L["type"] == "tilelayer"]
    for L in m["layers"]:
        L["width"], L["height"] = g.w, g.h
        L["data"] = ter if L["name"] == "terreno" else ent
    m["properties"] = props
    objs = []
    for i, o in enumerate(s.objs, 1):
        d = {"id": i, "name": o["id"], "type": o["t"], "x": o["x"], "y": o["y"], "width": o.get("w", 0), "height": o.get("h", 0), "rotation": 0, "visible": True}
        if o["t"] != "escena":
            d["point"] = True
        objs.append(d)
    lid = max(L["id"] for L in m["layers"]) + 1
    m["layers"].append({"id": lid, "name": "objetos", "type": "objectgroup", "draworder": "topdown", "objects": objs, "opacity": 1, "visible": True, "x": 0, "y": 0})
    m["nextlayerid"], m["nextobjectid"] = lid + 1, len(objs) + 1
    (MAPS / f"{s.key}.tmj").write_text(json.dumps(m, ensure_ascii=False, indent=1))


# forma orgánica por bioma: techo (cuánto baja), paredes (espesor), piso (alto de las lomas), suave (largo de
# las ondas), domo (cúpula), túnel (prob. de que un pasillo sea túnel), salientes, gotas (estalactitas), pilares
ABIERTOS = {"bambu", "arrozal", "nieve", "torii", "ciudad"}   # al aire libre: bocas altas entre salas
PERFIL = {
    "aldea":     dict(techo=3, paredes=1, piso=1, suave=1.4, domo=False, tunel=0, salientes=.2, gotas=0, pilares=0),
    "bambu":     dict(techo=4, paredes=2, piso=2, suave=1.2, domo=False, tunel=.15, salientes=.35, gotas=.05, pilares=0, abrazo=8),
    "cueva":     dict(techo=6, paredes=5, piso=2, suave=.8, domo=False, tunel=.45, salientes=.6, gotas=.35, pilares=3, abrazo=4),
    "arrozal":   dict(techo=3, paredes=1, piso=3, suave=1.8, domo=False, tunel=0, salientes=.2, gotas=0, pilares=0, abrazo=9),
    "ciudad":    dict(techo=2, paredes=1, piso=2, suave=2.5, domo=False, tunel=.1, salientes=.1, gotas=0, pilares=0, abrazo=9),
    "dojo":      dict(techo=3, paredes=0, piso=0, suave=3, domo=True, tunel=0, salientes=0, gotas=0, pilares=0),
    "castillo":  dict(techo=2, paredes=2, piso=1, suave=3, domo=False, tunel=.2, salientes=.15, gotas=0, pilares=0, abrazo=6),
    "minas":     dict(techo=5, paredes=4, piso=2, suave=.9, domo=False, tunel=.4, salientes=.5, gotas=.3, pilares=2, abrazo=4),
    "nieve":     dict(techo=3, paredes=3, piso=3, suave=1.1, domo=False, tunel=.15, salientes=.45, gotas=.2, pilares=0, abrazo=8),
    "templo":    dict(techo=5, paredes=1, piso=1, suave=2, domo=True, tunel=.1, salientes=.2, gotas=0, pilares=0, abrazo=7),
    "sumergida": dict(techo=6, paredes=4, piso=2, suave=.8, domo=False, tunel=.35, salientes=.5, gotas=.4, pilares=2, abrazo=5),
    "tinta":     dict(techo=7, paredes=5, piso=1, suave=.7, domo=False, tunel=.2, salientes=.3, gotas=.5, pilares=3, abrazo=5),
    "torii":     dict(techo=3, paredes=1, piso=1, suave=2, domo=False, tunel=.1, salientes=.2, gotas=0, pilares=0, abrazo=7),
}

# minijefes y jefes (src/js/49-jefes-zonas.js): el nombre del boceto → id del jefe
JEFE_IDS = [("Sargento del tambor", "sargento"), ("Gran tanuki", "gran-tanuki"), ("Tetsu, duelo 2", "tetsu2"), ("Tsuchigumo", "tsuchigumo"),
            ("La Madre de los onibi", "madre-onibi"), ("El Kappa del dique", "kappa-dique"), ("Hermanos ninja", "hermanos-ninja"),
            ("Capitán de los arcabuces", "capitan-arcabuces"), ("Maestro de armas", "maestro-armas"), ("El Halconero", "halconero"),
            ("El señor del castillo", "daimyo"), ("El Oni de la fragua", "oni-fragua"), ("Yuki-onna", "yuki-onna"), ("El Gran tengu", "gran-tengu"),
            ("Tetsu, duelo 3", "tetsu3"), ("El maestro", "maestro"), ("Umibōzu", "umibozu"), ("Lo que sellaba", "sellado"), ("Kitsune", "kitsune")]


def jefe_de(s: Sala):
    nom = s.props.get("jefe") or s.props.get("minijefe") or ""
    return next((i for (pre, i) in JEFE_IDS if nom.startswith(pre)), None)


def poblar_sala(s: Sala, b: Construccion):
    b.objetos_zona()
    j = jefe_de(s)
    if j:   # disparador de la pelea: una franja en el medio de la sala
        obj(s, "escena", "jefe-" + j, s.W // 2 - 2, 1, 4, s.H - 2)
    if s.zona in ("aldea", "camino"):
        lst = ENEMIGOS_ALDEA.get(s.key, [])
        for (id_, lugar) in lst:
            b.poblar([(id_, 1, lugar)], 1)
        return
    if s.tipo in ("jefe", "minijefe") or "minijefe" in s.props or getattr(s, "pacifica", False):
        return
    celdas = s.cw * s.ch
    dens = 1.5 if s.zona == "torii" else 1.25
    n = round(celdas * dens + b.rng.uniform(-.6, .7))
    if s.props.get("linterna") or s.tipo == "entrada":
        n = min(n, 1)
    if s.tipo in ("secreto", "vuelta"):
        n = b.rng.choice([0, 1])
    b.poblar(ENEMIGOS[s.zona], max(0, n))


def main():
    armar_mundo()
    mano_aldea()
    plantilla = json.loads((MAPS / "plaza-del-mercado.tmj").read_text())
    plantilla["properties"] = []
    mundo = json.loads((MAPS / "sasurai.world").read_text())
    interiores = [m for m in mundo["maps"] if m["fileName"] in ("casa-del-farol.tmj", "escondite-gonbei.tmj", "tienda-kosuke.tmj")]
    viejas = {Path(m["fileName"]).stem for m in mundo["maps"]} - {Path(m["fileName"]).stem for m in interiores}
    nuevas = []
    rng = random.Random(SEMILLA * 31)
    fallas = 0
    for s in SALAS:
        b = Construccion(s, random.Random(rng.random()))
        if s.mano:
            s.mano(b)
            b.contenido() if s.premio else None
            g = b.g
        else:
            g = b.armar()
            if s.extra:
                s.extra(b)
            poblar_sala(s, b)
        if s.zona in ("aldea", "camino"):
            zona_n = "Camino del exilio" if s.zona == "camino" else "Aldea quemada"
        else:
            zona_n = ZONA[s.zona]["nombre"]
        props = [{"name": "nombre", "type": "string", "value": s.nombre},
                 {"name": "tema", "type": "string", "value": TEMA[s.zona]},
                 {"name": "zona", "type": "string", "value": zona_n}]
        for k, v in s.props.items():
            if k == "linterna":
                continue
            props.append({"name": k, "type": "bool" if isinstance(v, bool) else "string", "value": v})
        sin = []
        if s.key == "molino-de-agua":
            sin.append("arriba")
        if sin:
            props.append({"name": "analisis_sin_entrada", "type": "string", "value": ",".join(sin)})
        escribir(plantilla, s, g, props)
        nuevas.append({"fileName": f"{s.key}.tmj", "x": s.tx * 16, "y": s.ty * 16, "width": g.w * 16, "height": g.h * 16})
    for k in viejas - {s.key for s in SALAS}:
        (MAPS / f"{k}.tmj").unlink(missing_ok=True)
        print(f"  borrada la sala vieja {k}")
    mundo["maps"] = nuevas + interiores
    (MAPS / "sasurai.world").write_text(json.dumps(mundo, ensure_ascii=False, indent=2))
    # resumen
    por = {}
    for s in SALAS:
        por.setdefault(s.zona, []).append(s)
    for z, rs in por.items():
        print(f"{z:10s} {len(rs):3d} salas · jefe: {sum(1 for s in rs if s.tipo == 'jefe')} · minijefes: {sum(1 for s in rs if s.tipo == 'minijefe' or 'minijefe' in s.props)}"
              f" · linternas: {sum(1 for s in rs if s.props.get('linterna'))} · secretos: {sum(1 for s in rs if s.props.get('secreta'))}")
    print(f"total: {len(SALAS)} salas")


if __name__ == "__main__":
    main()
