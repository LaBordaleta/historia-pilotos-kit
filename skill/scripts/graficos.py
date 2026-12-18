"""Gráficos de carreras (<P>/graficos.json) → datos del motor, y control de la variedad del vídeo. Lo usa preparar.py.

Formato de cada tipo: references/graficos.md. En cualquier pieza, «en» es la palabra del guion en la que aparece.
"""
import math
from collections import Counter
from pathlib import Path

from comun import config, leer_json

TIPOS = {  # tipo -> campos obligatorios
    "circuito": ["circuito"], "clasificacion": ["filas"], "evolucion": ["series"], "duelo": ["izq", "der"], "trayectoria": ["hitos"],
    "palmares": ["copas"], "velocimetro": ["valor"], "parrilla": ["de", "a"],
    # escuderías
    "vestuario": ["equipos"], "taquilla": ["equipos"], "fichaje": ["de", "a"], "escuderia": [], "coche": ["notas"], "dorsal": ["numero"], "vitrina": ["objetos"],
    # comparativas y datos
    "comparativa": ["izq", "der", "metricas"], "companeros": ["nombre", "rivales"], "barras": ["barras"], "carrera_barras": ["series", "etiquetas"], "temporada": ["carreras"],
    "dinero": ["filas"], "cifras": ["cifras"], "porcentaje": ["parte", "total", "texto"],
    # carrera y relato
    "podio": ["puestos"], "tiempos": ["filas"], "fotofinish": ["delante", "detras", "diferencia"], "estrategia": ["filas", "vueltas"], "radio": ["nombre", "texto"], "portada": ["titular"],
    "cuentas": ["condiciones"], "relaciones": ["centro", "personas"], "vinetas": ["vinetas"], "antes_despues": ["antes", "despues"], "cronometro": ["segundos"], "bandera": ["bandera"],
    # el mundial y los fichajes
    "tabla_pilotos": ["filas"], "tabla_constructores": ["filas"], "distancia": ["izq", "der", "etapas"], "reparto_puntos": ["sistema"], "campeon": ["anio", "nombre"],
    "mercado": ["equipos", "movimientos"], "contrato": ["nombre", "clausulas"], "oficial": ["nombre", "titular"], "llamada": ["nombre"],
    # la vida y los momentos de pista
    "carnet": ["nombre", "datos"], "escalera": ["peldanos"], "lesiones": ["zonas"], "sancion": ["nombre", "motivo", "castigo"], "balanza": ["izq", "der"], "gran_premio": ["nombre"],
    "hito": ["grande", "texto"], "cromos": ["cromos"], "maniobra": ["accion", "a"],
}
ZONAS = ("cabeza cuello hombro_der hombro_izq clavicula_der clavicula_izq pecho costillas espalda brazo_der brazo_izq mano_der mano_izq cadera pierna_der pierna_izq "
         "rodilla_der rodilla_izq tobillo_der tobillo_izq pie_der pie_izq").split()
CON_COLOR = {  # piezas que necesitan color (propio o de «equipo»): así no llega al motor un dato a medias
    "vestuario": ["equipos"], "taquilla": ["equipos"], "fichaje": ["de", "a"], "comparativa": ["izq", "der"], "podio": ["puestos"], "tiempos": ["filas"], "fotofinish": ["delante", "detras"],
    "estrategia": ["filas"], "carrera_barras": ["series"], "relaciones": ["centro"], "duelo": ["izq", "der"], "clasificacion": ["filas"],
    "tabla_pilotos": ["filas"], "tabla_constructores": ["filas"], "distancia": ["izq", "der"], "mercado": ["equipos"], "cromos": ["cromos"], "maniobra": ["a"],
}
LISTAS = {"curvas": "rotulo", "tramos": "rotulo", "coches": None, "datos": "rotulo", "hitos": "rotulo", "copas": "copa", "marcas_x": "rotulo",
          "equipos": "puesto", "notas": "pin", "objetos": "puesto", "metricas": "rotulo", "rivales": "rotulo", "barras": "pin", "carreras": "pin", "cifras": "cifra", "puestos": "puesto",
          "condiciones": "rotulo", "personas": "rotulo", "vinetas": "puesto",
          "etapas": "puesto", "movimientos": "puesto", "clausulas": "rotulo", "peldanos": "puesto", "zonas": "golpe", "razones": "rotulo", "cromos": "puesto"}
EN_LISTA = {"dinero": {"filas": "cifra"}, "tiempos": {"filas": "puesto"}}  # «filas» entra pieza a pieza solo en estos


# Planos nacidos en cada vídeo (scripts/planos_nuevos.py): su ficha dice los campos, los sonidos y los momentos
_f = Path(config()["motor"]) / "src" / "nuevos" / "nuevos.json"
NUEVOS = leer_json(_f) if _f.exists() else {}
for _k, _v in NUEVOS.items():
    TIPOS[_k] = _v.get("obligatorios", [])
    EN_LISTA[_k] = _v.get("listas", {})


class ErrorGrafico(Exception):
    pass


def convertir(defin, dura, momento, img, circuitos, norm, equipo=None, bandera=None):
    """(datos para el motor, [(fotograma, sonido)])."""
    g, sons = dict(defin), []
    tipo = g.get("tipo")
    if tipo not in TIPOS:
        raise ErrorGrafico(f"tipo '{tipo}' desconocido ({', '.join(TIPOS)})")
    for c in TIPOS[tipo]:
        if c not in g:
            raise ErrorGrafico(f"falta «{c}»")

    if tipo == "circuito":
        base = circuitos.get(g["circuito"])
        if not base or "puntos" not in base:
            raise ErrorGrafico(f"el circuito '{g['circuito']}' no tiene trazado en circuitos.json (ejecuta circuitos.py)")
        donde = {"".join(norm(c["nombre"])): c["en_pista"] for c in base.get("curvas", [])}

        def en_pista(nombre):
            k = "".join(norm(nombre))
            if k not in donde:
                raise ErrorGrafico(f"la curva '{nombre}' no está en el trazado; pon «en_pista» (0-1) o usa una de: {', '.join(c['nombre'] for c in base.get('curvas', []))}")
            return donde[k]
        g = {"nombre": base["nombre"], "km": base.get("km"), **{k: v for k, v in g.items() if k != "circuito"}, "puntos": base["puntos"], "credito": base.get("credito", "")}
        if g.get("girar"):  # grados: tumba los trazados altos y estrechos para que llenen la pantalla
            w = math.radians(float(g.pop("girar")))
            g["puntos"] = [[round(px * math.cos(w) - py * math.sin(w), 1), round(px * math.sin(w) + py * math.cos(w), 1)] for px, py in g["puntos"]]
        g["curvas"] = [{**c, "en_pista": c["en_pista"] if "en_pista" in c else en_pista(c.get("curva", c["texto"]))} for c in g.get("curvas", [])]
        tramos = []
        for s in g.get("tramos", []):
            s = dict(s)
            if "curva" in s:
                m, ancho = en_pista(s.pop("curva")), float(s.pop("margen", 0.03))
                s["de"], s["a"] = max(0, m - ancho), min(1, m + ancho)
            tramos.append(s)
        g["tramos"] = tramos

    listas = {**LISTAS, **EN_LISTA.get(tipo, {})}

    def pasar(v, clave=None):
        if isinstance(v, dict):
            o = {}
            if "equipo" in v:  # nombre, colores y logo real salen de la biblioteca; lo que se escriba a mano manda
                base_eq = equipo(v["equipo"]) if equipo else None
                if base_eq is None:
                    raise ErrorGrafico(f"el equipo '{v['equipo']}' no está en PILOTOS/logos/equipos.json (logos.py --anadir)")
                o.update(base_eq)
                o["escuderia"] = base_eq["nombre"]
            for k, w in v.items():
                if k == "equipo":
                    continue
                if k == "pais":
                    o["bandera"] = bandera(w) if bandera else None
                    if not o["bandera"]:
                        raise ErrorGrafico(f"no hay bandera para el país '{w}' (logos.py --banderas {w})")
                    continue
                if k == "en":
                    o["entra"] = momento(w, 8)
                elif k == "resuelve":
                    o["resuelve"] = momento(w, round(dura * 0.6))
                elif k == "img" and isinstance(w, str):
                    o["img"] = img(w)
                else:
                    o[k] = pasar(w, k)
            return o
        if isinstance(v, list):
            res = [pasar(x) for x in v]
            if clave in listas:
                paso = min(14, dura * 0.6 / max(1, len(res)))
                for n, x in enumerate(res):
                    if isinstance(x, dict):
                        x.setdefault("entra", min(10 + round(n * paso), max(0, dura - 20)))
                        if listas[clave] and (len(res) <= 9 or n % 3 == 0):
                            sons.append((x["entra"], listas[clave]))
            return res
        return v

    sal = pasar(g)
    if tipo == "vinetas" and sal["vinetas"]:  # la primera llena la pantalla desde el corte; su letrero espera a la palabra
        v = sal["vinetas"][0]
        v["texto_entra"], v["entra"] = v["entra"], 0
    if tipo in ("circuito", "evolucion"):
        fin_d = min(60, round(dura * 0.5)) if tipo == "circuito" else round(dura * 0.8)
        d = g.get("dibuja", [None, None])
        a = momento(d[0], 6)
        sal["dibuja"] = [a, max(a + 12, momento(d[1], fin_d))]
        sons.append((a, "ruta"))
    if tipo == "evolucion":
        n = max(len(s["valores"]) for s in g["series"])
        if n < 2:
            raise ErrorGrafico("cada serie necesita al menos 2 valores")
        if g.get("etiquetas") and len(g["etiquetas"]) != n:
            raise ErrorGrafico(f"hay {len(g['etiquetas'])} etiquetas y {n} valores")
    if tipo == "clasificacion" and "cambia" in g:
        sal["cambia"] = momento(g["cambia"], round(dura * 0.45))
        sons.append((sal["cambia"], "puesto"))
        if not any("antes" in r for r in g["filas"]):
            raise ErrorGrafico("con «cambia» hace falta «antes» en las filas")
    if tipo == "parrilla":
        sal["cambia"] = momento(g.get("cambia"), 24)
        sal.setdefault("dura_remontada", max(30, min(90, dura - sal["cambia"] - 20)))
        sons.append((sal["cambia"], "motor"))
    if tipo == "velocimetro":
        sal.setdefault("entra", 10)
        sons.append((sal["entra"], "motor"))
    if tipo == "duelo":
        sons.append((4, "golpe"))
    if tipo in ("tabla_pilotos", "tabla_constructores"):
        if not 2 <= len(g["filas"]) <= 11:
            raise ErrorGrafico("la tabla admite de 2 a 11 filas: pon las de arriba y la del protagonista")
        if "cambia" in g:
            sal["cambia"] = momento(g["cambia"], round(dura * 0.45))
            sons.append((sal["cambia"], "puesto"))
            if not any("antes" in r for r in g["filas"]):
                raise ErrorGrafico("con «cambia» hace falta «antes» en las filas")
        for r in g["filas"]:
            suma = sum(q["puntos"] for q in r.get("pilotos", []))
            if suma > r["puntos"]:
                raise ErrorGrafico(f"{r.get('equipo', r.get('nombre'))}: sus pilotos suman {suma} y el equipo tiene {r['puntos']}")
        sons.append((6, "ruta"))
    if tipo == "mercado":
        ids = [q.get("equipo") or q.get("nombre") for q in g["equipos"]]
        gente = [q["nombre"] for e in g["equipos"] for q in e.get("pilotos", [])] + [q["nombre"] for q in g.get("nuevos", [])]
        for m, o in zip(g["movimientos"], sal["movimientos"]):
            if m["piloto"] not in gente:
                raise ErrorGrafico(f"'{m['piloto']}' no está en ningún equipo ni en «nuevos»")
            if m["a"] != "fuera" and m["a"] not in ids:
                raise ErrorGrafico(f"movimiento a '{m['a']}': usa uno de {ids} o «fuera»")
            o["a"] = -1 if m["a"] == "fuera" else ids.index(m["a"])
    if tipo == "contrato":
        sal["firma"] = momento(g.get("firma"), round(dura * 0.6))
        sons.append((sal["firma"], "rotulo"))
        if g.get("sello"):
            sons.append((sal["firma"] + 33, "sello"))
    if tipo == "sancion":
        sal.setdefault("entra", 14)
        sal["sella"] = momento(g.get("sella"), round(dura * 0.55))
        sons.append((sal["sella"] + 5, "sello"))
    if tipo == "maniobra":
        if g["accion"] not in ("adelanta", "choque", "trompo", "fuera"):
            raise ErrorGrafico("accion: adelanta, choque, trompo o fuera")
        if g["accion"] in ("adelanta", "choque") and not g.get("b"):
            raise ErrorGrafico("falta «b», el otro coche")
        sal["cambia"] = momento(g.get("cambia"), round(dura * 0.5))
        sons += [(4, "motor"), (sal["cambia"], {"choque": "golpe", "adelanta": "puesto"}.get(g["accion"], "ruta"))]
    if tipo == "lesiones":
        malas = [z["zona"] for z in g["zonas"] if z["zona"] not in ZONAS]
        if malas:
            raise ErrorGrafico(f"zonas desconocidas {malas}: {', '.join(ZONAS)}")
    if tipo == "llamada":
        if "contesta" in g:
            sal["contesta"] = momento(g["contesta"], round(dura * 0.5))
        sons.append((0, "campana"))
    if tipo in ("oficial", "hito", "llamada", "reparto_puntos"):
        sal.setdefault("entra", {"oficial": 4, "hito": 6, "llamada": round(dura * 0.5), "reparto_puntos": round(dura * 0.5)}[tipo])
        if tipo in ("oficial", "hito"):
            sons.append((sal["entra"] + (16 if tipo == "oficial" else 0), "sello" if tipo == "oficial" else "cifra"))
    if tipo == "campeon":
        sons += [(10, "cifra"), (28, "copa")]
    if tipo in ("campeon", "contrato", "oficial", "llamada", "carnet", "sancion", "hito") and not sal.get("color"):
        raise ErrorGrafico("necesita «equipo» o «color»")
    for c in CON_COLOR.get(tipo, []):
        for x in sal[c] if isinstance(sal[c], list) else [sal[c]]:
            if not x.get("color"):
                raise ErrorGrafico(f"en «{c}», '{x.get('nombre', '?')}' necesita «equipo» o «color»")
    if tipo in ("fichaje", "fotofinish", "antes_despues"):
        sal["cambia"] = momento(g.get("cambia"), round(dura * 0.45))
        sons.append((sal["cambia"], {"fichaje": "puesto", "fotofinish": "foto", "antes_despues": "ruta"}[tipo]))
        if tipo == "fotofinish":
            sons.append((max(0, sal["cambia"] - 30), "motor"))
    if tipo in ("carrera_barras", "estrategia"):
        d = g.get("dibuja", [None, None])
        a = momento(d[0], 12)
        sal["dibuja"] = [a, max(a + 20, momento(d[1], round(dura * 0.85)))]
        sons.append((a, "ruta"))
        if tipo == "estrategia":
            for r in g["filas"]:
                if sum(t["vueltas"] for t in r["tandas"]) > g["vueltas"]:
                    raise ErrorGrafico(f"las tandas de {r.get('nombre')} suman más de {g['vueltas']} vueltas")
        else:
            for x in g["series"]:
                if len(x["valores"]) != len(g["etiquetas"]) or len(g["etiquetas"]) < 2:
                    raise ErrorGrafico(f"{x.get('nombre')}: {len(x['valores'])} valores y {len(g['etiquetas'])} etiquetas")
    if tipo == "dorsal":
        sal["numero"] = str(sal["numero"])
    if tipo in ("dorsal", "porcentaje", "radio", "portada", "cronometro", "bandera"):
        sal.setdefault("entra", {"radio": 14, "portada": 0, "bandera": 12}.get(tipo, 8))
        sons.append((sal["entra"], {"dorsal": "golpe", "porcentaje": "cifra", "radio": "luz", "portada": "puesto", "cronometro": "luz", "bandera": "puesto"}[tipo]))
    if tipo == "cuentas":
        for x in sal["condiciones"]:
            x.setdefault("resuelve", 10 ** 6)  # sin «resuelve» se queda en el aire
            if x["resuelve"] < dura:
                sons.append((x["resuelve"], "acierto" if x["ok"] else "fallo"))
    if tipo in ("vestuario", "taquilla", "escuderia"):
        sons.append((0, "puesto"))
        if tipo == "vestuario" and len(g["equipos"]) < 2:
            raise ErrorGrafico("el vestuario necesita al menos 2 equipos (para uno solo, «escuderia»)")
    if tipo in NUEVOS:
        n = NUEVOS[tipo]
        for c, parte in n.get("momentos", {}).items():
            sal[c] = momento(g.get("en" if c == "entra" else c), round(dura * parte))
            if n.get("sonidos", {}).get(c):
                sons.append((sal[c], n["sonidos"][c]))
        if tipo == "contacto" and g.get("arranca"):
            sons += [(max(0, sal["cambia"] - 12), "arranque"), (sal["cambia"], "encendido")]
        for c in n.get("color_en", []):
            for x in [sal] if c == "." else sal[c] if isinstance(sal[c], list) else [sal[c]]:
                if not x.get("color"):
                    raise ErrorGrafico(f"'{x.get('nombre', c)}' necesita «equipo» o «color»")
    if tipo in ("escuderia", "companeros", "radio", "coche", "dorsal") and not sal.get("color"):
        raise ErrorGrafico("necesita «equipo» o «color»")
    return sal, sons


MOMENTOS = {"entra", "cambia", "resuelve", "apaga", "firma", "sella", "contesta", "sale"} | {c for v in NUEVOS.values() for c in v.get("momentos", {})}
SIGUEN = {"circuito", "evolucion", "carrera_barras", "parrilla", "estrategia", "cronometro"} | {k for k, v in NUEVOS.items() if v.get("se_mueve")}  # se mueven solos todo el rato


def ritmo(planos, fps):
    """Dinamismo: cuánto se tarda en ver algo nuevo. Cuenta cortes, piezas que entran, rótulos, marcas y golpes de cámara."""
    def momentos(v):
        if isinstance(v, dict):
            for k, w in v.items():
                if k in MOMENTOS and isinstance(w, (int, float)):
                    yield w
                elif k == "golpes":
                    yield from w
                elif k == "dibuja":
                    yield from range(int(w[0]), int(w[1]), fps)
                else:
                    yield from momentos(w)
        elif isinstance(v, list):
            for w in v:
                yield from momentos(w)

    t = []
    for p in planos:
        t.append(p["desde"])
        t += [p["desde"] + m for m in momentos(p) if 0 <= m < p["dura"]]
        if p["tipo"] in SIGUEN or p.get("video"):
            t += range(int(p["desde"]), int(p["desde"] + p["dura"]), fps)
    t = sorted(set(t)) + [planos[-1]["desde"] + planos[-1]["dura"]] if planos else []
    if len(t) < 2:
        return []
    cap = next((p["desde"] for p in planos if p["tipo"] == "capitulo"), 0)
    print(f"Ritmo: algo nuevo cada {(t[-1] - t[0]) / fps / (len(t) - 1):.1f} s de media")
    av, lentos = [], []
    for a, b in zip(t, t[1:]):
        tope = 3 if a < cap else 5
        if b - a > tope * fps:
            lentos.append(f"{int(a / fps // 60)}:{a / fps % 60:04.1f} ({(b - a) / fps:.1f} s{', gancho' if a < cap else ''})")
    if lentos:
        av.append(f"RITMO: {len(lentos)} huecos sin nada nuevo (máximo 5 s; 3 s en el gancho): {', '.join(lentos[:15])}{'…' if len(lentos) > 15 else ''}. Corta, haz entrar algo con «en» o da un golpe de cámara")
    mins = {}
    for x in t[:-1]:
        mins[int(x / fps // 60)] = mins.get(int(x / fps // 60), 0) + 1
    flojos = [m for m in range(int(t[-1] / fps // 60)) if mins.get(m, 0) < 15]
    if flojos:
        av.append(f"RITMO: minutos flojos, con menos de 15 cambios: {', '.join(map(str, flojos))}")
    return av


def variedad(planos, fps, tipos_img):
    """Avisos si el vídeo se vuelve monótono: el usuario quiere un popurrí dinámico."""
    av = []

    def clase(p):
        if p["tipo"] in TIPOS:
            return "gráfico"
        if p["tipo"] == "escena":
            iid = p["img"]["src"].split("/")[-1].rsplit(".", 1)[0]
            return "animación" if p.get("video") else "foto real" if tipos_img.get(iid) == "foto" else "escena"
        if p["tipo"] == "pegatinas" and any(e.get("tarjeta") for e in p.get("elementos", [])):
            return "foto real" if any(tipos_img.get(e["img"]["src"].split("/")[-1].rsplit(".", 1)[0]) == "foto" for e in p["elementos"]) else "fondo neutro"
        return {"pegatinas": "fondo neutro"}.get(p["tipo"], p["tipo"])

    total = sum(p["dura"] for p in planos) or 1
    tiempo = Counter()
    for p in planos:
        tiempo[clase(p)] += p["dura"]
    print("Reparto del tiempo: " + ", ".join(f"{k} {100 * v / total:.0f} %" for k, v in tiempo.most_common()))
    av += [f"el plano «{k}» es un borrador: --probar y --cerrar en planos_nuevos.py" for k in {p["tipo"] for p in planos} if NUEVOS.get(k, {}).get("estado") == "borrador"]
    if total < 120 * fps:
        return av  # en una prueba corta no tiene sentido exigir el reparto
    if tiempo["fondo neutro"] / total > 0.30:
        av.append(f"VARIEDAD: {100 * tiempo['fondo neutro'] / total:.0f} % de fondo neutro (máximo 30 %): pasa planos a escena, foto o gráfico")
    if tiempo["gráfico"] / total > 0.18:
        av.append(f"GRÁFICOS: {100 * tiempo['gráfico'] / total:.0f} % del vídeo (máximo 18 %): deja los justos y pasa el resto a escena")
    if not tiempo["foto real"]:
        av.append("VARIEDAD: ninguna foto real")
    graf = [p["tipo"] for p in planos if p["tipo"] in TIPOS]
    for k, n in Counter(graf).items():
        if n > 2:
            av.append(f"GRÁFICOS: «{k}» sale {n} veces (máximo 2): quita alguno o cuéntalo con una escena")
    for a, b in zip(graf, graf[1:]):
        if a == b:
            av.append(f"VARIEDAD: dos gráficos «{a}» seguidos")
    minutos = total / fps / 60
    if len(graf) > max(3, 0.85 * minutos):
        av.append(f"GRÁFICOS: {len(graf)} en {minutos:.0f} min (unos {0.7 * minutos:.0f} como mucho): quédate con los que cuentan algo que la escena no puede")
    carteles = sum(1 for p in planos for r in p.get("rotulos") or [] if r.get("estilo", "cartel") in ("cartel", "ficha", "dato"))
    carteles += sum(1 for p in planos for m in p.get("marcas") or [] if m.get("texto"))
    if carteles > max(3, 1.2 * minutos):
        av.append(f"CARTELES: {carteles} en {minutos:.0f} min (máximo uno por minuto): quita los que repiten lo que ya dice la voz")
    racha = 1
    for a, b in zip(planos, planos[1:]):
        racha = racha + 1 if clase(a) == clase(b) else 1
        if racha == 5:
            av.append(f"VARIEDAD: más de 4 planos seguidos de «{clase(b)}» hacia {b['desde'] / fps:.0f} s")
    for p in planos:
        if p["tipo"] == "escena" and p["dura"] > 6 * fps and not any(p.get(k) for k in ("elementos", "rotulos", "marcas", "fecha", "video")):
            av.append(f"VARIEDAD: escena de {p['dura'] / fps:.1f} s sin nada encima hacia {p['desde'] / fps:.0f} s: pártela en dos")
    return av
