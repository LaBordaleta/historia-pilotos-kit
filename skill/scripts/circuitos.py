"""Trazados reales de circuitos desde OpenStreetMap (© OpenStreetMap contributors, ODbL: el crédito sale en pantalla y va en la descripción).

  python circuitos.py --proyecto <P>                       # busca los que falten de <P>/circuitos.json
  python circuitos.py --proyecto <P> --solo silverstone    # repite uno
  python circuitos.py --proyecto <P> --elegir silverstone=2   # otra de las variantes encontradas
Hoja para comprobarlos: <P>/montaje/hoja_circuitos.jpg  → MÍRALA: muchos circuitos tienen varias variantes.

circuitos.json:
 {"silverstone": {"nombre": "Silverstone", "centro": [52.0733, -1.0147], "km": 5.891, "salida": "Hamilton Straight",
                  "pasa_por": ["Copse", "Stowe"], "evita": ["Stowe Circuit"], "radio": 3000}}
  km        longitud oficial (la de la época que se cuenta): se elige la vuelta cerrada cuya longitud más se acerca
  salida    nombre de la recta de meta, o [lat, lon] de la línea
  pasa_por  curvas por las que tiene que pasar; evita: tramos que no debe usar
  invertir  true si sale en el sentido contrario (solo en pistas sin sentido marcado)
  puntos_gps  lista [[lat, lon], …] a mano: urbanos (Mónaco, Singapur) que no están como pista en OpenStreetMap, o trazados antiguos
  curvas_gps  con puntos_gps: {"Loews": [lat, lon]}
El script añade «puntos» (metros), «curvas» (nombre y fracción de la vuelta) y «medido_km».
"""
import json
import math
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, guardar_json, leer_json, normal_simple  # noqa: E402

SERVIDORES = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]
CREDITO = "Trazado: © OpenStreetMap contributors"
FUERA = ("pit lane", "pitlane", "circuit pit", "circuitpit", "pit entry", "pit exit", "kart", "rally", "motocross", "escape road", "paddock")
PUNTOS = 260


def pedir(centro, radio):
    q = f'[out:json][timeout:60];way(around:{radio},{centro[0]},{centro[1]})["highway"="raceway"];out body geom;'
    fallo = None
    for intento in range(6):
        u = SERVIDORES[intento % len(SERVIDORES)]
        try:
            req = urllib.request.Request(u, data=urllib.parse.urlencode({"data": q}).encode(), headers={"User-Agent": "video-maker/1.0"})
            with urllib.request.urlopen(req, timeout=80) as r:
                return json.load(r)["elements"]
        except Exception as e:  # noqa: BLE001
            fallo = e
            time.sleep(4 + 3 * intento)
    raise RuntimeError(f"OpenStreetMap no responde: {fallo}")


def a_metros(centro):
    k = math.cos(math.radians(centro[0])) * 111320
    return lambda la, lo: ((lo - centro[1]) * k, -(la - centro[0]) * 110574)


def vueltas(vias, met, km, pasa, evita):
    """Vueltas cerradas sobre el grafo de la pista, de la longitud más parecida a la oficial a la menos."""
    pos, sal = {}, {}
    for v in vias:
        t = v.get("tags", {})
        nombre = normal_simple(t.get("name", ""))
        if t.get("service") or t.get("surface") in ("dirt", "unpaved", "gravel", "grass") or "karting" in t.get("sport", "") or "motocross" in t.get("sport", ""):
            continue
        if any(x in nombre for x in FUERA) or any(normal_simple(x) in nombre for x in evita):
            continue
        ns = v["nodes"]
        for n, g in zip(ns, v["geometry"]):
            pos[n] = met(g["lat"], g["lon"])
        for a, b in zip(ns, ns[1:]):
            sentido = t.get("oneway")
            if sentido != "-1":
                sal.setdefault(a, {})[b] = t.get("name", "")
            if sentido not in ("yes", "true", "1"):
                sal.setdefault(b, {})[a] = t.get("name", "")
    ent = {}
    for a, ds in sal.items():
        for b in ds:
            ent.setdefault(b, set()).add(a)
    # quita lo que no puede formar parte de una vuelta
    cola = [n for n in pos if not sal.get(n) or not ent.get(n)]
    while cola:
        n = cola.pop()
        for b in sal.pop(n, {}):
            ent.get(b, set()).discard(n)
            if not ent.get(b):
                cola.append(b)
        for a in ent.pop(n, set()):
            if a in sal:
                sal[a].pop(n, None)
                if not sal[a]:
                    cola.append(a)
    # contrae en aristas entre cruces
    cruces = {n for n in sal if len(sal[n]) > 1 or len(ent.get(n, ())) > 1} or set(list(sal)[:1])
    dist = lambda a, b: math.dist(pos[a], pos[b])  # noqa: E731
    ar = {}
    for c in cruces:
        for s in sal[c]:
            cam, l, ant = [c, s], dist(c, s), c
            while cam[-1] not in cruces:
                sig = [x for x in sal.get(cam[-1], {}) if x != ant]
                if not sig or len(cam) > 5000:
                    break
                ant = cam[-1]
                cam.append(sig[0])
                l += dist(ant, sig[0])
            if cam[-1] in cruces:
                ar.setdefault(c, []).append((cam[-1], l, cam))
    meta, tope, res, t0 = km * 1000, km * 1000 * 1.05, {}, time.time()
    ordenados = sorted(cruces)
    for idx, ini in enumerate(ordenados):
        permitidos = set(ordenados[idx:])  # cada vuelta se cuenta una sola vez, desde su cruce menor
        pila = [(ini, 0.0, [], frozenset([ini]))]
        while pila and time.time() - t0 < 60:
            n, l, cams, vis = pila.pop()
            for b, la, cam in ar.get(n, []):
                if l + la > tope or b not in permitidos:
                    continue
                if b == ini:
                    if l + la > meta * 0.93:
                        nodos = [x for c in cams + [cam] for x in c[:-1]]
                        res[tuple(sorted(nodos))] = (l + la, nodos)
                elif b not in vis and l + la + math.dist(pos[b], pos[ini]) <= tope:
                    pila.append((b, l + la, cams + [cam], vis | {b}))
    lista = []
    for l, ns in res.values():
        noms = [sal[a].get(b, "") for a, b in zip(ns, ns[1:] + ns[:1])]
        tiene = [normal_simple(x) for x in noms]
        faltan = [p for p in pasa if not any(normal_simple(p) in x for x in tiene)]
        lista.append((len(faltan), abs(l - meta), l, [pos[n] for n in ns], noms, faltan))
    lista.sort(key=lambda x: x[:2])
    unicas = []
    for o in lista:  # fuera las repetidas (misma vuelta por el carril de al lado)
        if all(abs(o[2] - u[2]) > 4 for u in unicas):
            unicas.append(o)
    return unicas


def remuestrear(pts, noms, n=PUNTOS):
    c = pts + pts[:1]
    ac = [0.0]
    for a, b in zip(c, c[1:]):
        ac.append(ac[-1] + math.dist(a, b))
    out, i = [], 0
    for k in range(n):
        s = ac[-1] * k / n
        while i < len(ac) - 2 and ac[i + 1] <= s:
            i += 1
        u = (s - ac[i]) / max(1e-9, ac[i + 1] - ac[i])
        out.append([round(c[i][0] + (c[i + 1][0] - c[i][0]) * u, 1), round(c[i][1] + (c[i + 1][1] - c[i][1]) * u, 1)])
    # cada nombre, en el centro de su tramo
    curvas, j = [], 0
    while j < len(noms):
        e = j
        while e + 1 < len(noms) and noms[e + 1] == noms[j]:
            e += 1
        if noms[j] and noms[j] not in [x["nombre"] for x in curvas]:
            curvas.append({"nombre": noms[j], "en_pista": round((ac[j] + ac[e + 1]) / 2 / ac[-1], 4)})
        j = e + 1
    return out, curvas, ac[-1] / 1000


def girar(pts, noms, salida, met):
    """Empieza la lista en la línea de meta."""
    if isinstance(salida, str) and salida:
        idx = [i for i, x in enumerate(noms) if normal_simple(salida) in normal_simple(x)]
        if not idx:
            print(f"    AVISO: no encuentro la recta de meta «{salida}». Nombres: {', '.join(dict.fromkeys(x for x in noms if x))}")
            return pts, noms
        k = idx[len(idx) // 2] if 0 not in idx or len(idx) < 2 else idx[0]
    elif salida:
        s = met(*salida)
        k = min(range(len(pts)), key=lambda i: math.dist(pts[i], s))
    else:
        print("    AVISO: sin «salida»: la meta queda en un punto cualquiera.")
        return pts, noms
    return pts[k:] + pts[:k], noms[k:] + noms[:k]


def hoja(d, cs):
    f = ImageFont.truetype("arialbd.ttf", 20)
    L, cols = 620, 3
    ids = [i for i in cs if cs[i].get("puntos")]
    if not ids:
        return
    im = Image.new("RGB", (cols * L, ((len(ids) + cols - 1) // cols) * L), (245, 242, 236))
    dib = ImageDraw.Draw(im)
    for k, i in enumerate(ids):
        c, ox, oy = cs[i], (k % cols) * L, (k // cols) * L
        xs, ys = [p[0] for p in c["puntos"]], [p[1] for p in c["puntos"]]
        e = min((L - 170) / max(1, max(xs) - min(xs)), (L - 170) / max(1, max(ys) - min(ys)))
        P = [(ox + L / 2 + (x - (max(xs) + min(xs)) / 2) * e, oy + L / 2 + 20 + (y - (max(ys) + min(ys)) / 2) * e) for x, y in c["puntos"]]
        dib.line(P + P[:1], fill=(40, 38, 48), width=9)
        dib.line(P[:12], fill=(225, 6, 0), width=9)  # en rojo, la meta y hacia dónde se corre
        dib.ellipse([P[0][0] - 11, P[0][1] - 11, P[0][0] + 11, P[0][1] + 11], fill=(225, 6, 0))
        for cu in c.get("curvas", []):
            x, y = P[int(cu["en_pista"] * len(P)) % len(P)]
            dib.text((x + 8, y - 8), cu["nombre"], fill=(0, 70, 160), font=f)
        dib.text((ox + 12, oy + 10), f"{i}: {c['medido_km']:.3f} km (oficial {c.get('km', '?')})", fill=(0, 0, 0), font=f)
    s = d / "montaje" / "hoja_circuitos.jpg"
    s.parent.mkdir(exist_ok=True)
    im.save(s, quality=90)
    print(f"Hoja: {s}")


def main():
    p = argumentos(__doc__)
    p.add_argument("--solo", default="")
    p.add_argument("--elegir", default="")
    a = p.parse_args()
    d = carpeta(a.proyecto)
    cs = leer_json(d / "circuitos.json")
    elegir = dict(x.split("=") for x in a.elegir.split(",") if "=" in x)
    solo = set(filter(None, a.solo.split(","))) | set(elegir)
    fallos = []
    for i, c in cs.items():
        if (solo and i not in solo) or (not solo and c.get("puntos")):
            continue
        centro = c.get("centro") or (c["puntos_gps"][0] if c.get("puntos_gps") else None)
        if not centro:
            fallos.append(f"{i}: falta «centro»")
            continue
        met = a_metros(centro)
        if c.get("puntos_gps"):
            pts = [met(*q) for q in c["puntos_gps"]]
            puntos, _, km = remuestrear(pts, [""] * len(pts))
            curvas = [{"nombre": n, "en_pista": round(min(range(PUNTOS), key=lambda k: math.dist(puntos[k], met(*q))) / PUNTOS, 4)} for n, q in c.get("curvas_gps", {}).items()]
            credito = ""
        else:
            print(f"  {i}: buscando el trazado…")
            try:
                opciones = vueltas(pedir(centro, int(c.get("radio", 3000))), met, float(c["km"]), c.get("pasa_por", []), c.get("evita", []))
            except RuntimeError as e:
                fallos.append(f"{i}: {e}")
                continue
            if not opciones:
                fallos.append(f"{i}: ninguna vuelta cerrada de ~{c['km']} km. ¿Circuito urbano o «centro»/«radio» mal? Si no está como pista, usa «puntos_gps».")
                continue
            for k, o in enumerate(opciones[:5], 1):
                print(f"    {k}) {o[2] / 1000:.3f} km" + (f"  (no pasa por {', '.join(o[5])})" if o[5] else ""))
            n = min(int(elegir.get(i, 1)), len(opciones))
            _, _, _, pts, noms, _ = opciones[n - 1]
            if c.get("invertir"):
                pts, noms = pts[::-1], noms[::-1][1:] + noms[::-1][:1]
            pts, noms = girar(pts, noms, c.get("salida"), met)
            puntos, curvas, km = remuestrear(pts, noms)
            credito = CREDITO
        c.update({"puntos": puntos, "curvas": curvas, "medido_km": round(km, 3), "credito": credito})
        if c.get("km") and abs(km - c["km"]) / c["km"] > 0.02:
            fallos.append(f"{i}: mide {km:.3f} km y el oficial es {c['km']}: puede ser otra variante. Mira la hoja.")
        guardar_json(d / "circuitos.json", cs)
    hoja(d, cs)
    for x in fallos:
        print("  AVISO " + x)


if __name__ == "__main__":
    main()
