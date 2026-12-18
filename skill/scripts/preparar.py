"""Traduce <P>/escenas/*.json (escritos a mano, anclados a frases del guion) a <P>/publico/video.json para el motor.

  python preparar.py --proyecto <P>

Cada plano empieza en la palabra donde arranca su «frase» y dura hasta el siguiente. Los elementos entran en
la palabra «en». Los anclajes se buscan en palabras.json (sin tildes, mayúsculas ni signos). Escribe además
<P>/publico/sonidos.json con los efectos (pop solo en las piezas marcadas con "sonido": true, sello en las fechas, viaje en los mapas…).
Formato completo: references/escenas.md y references/graficos.md.
"""
import re
import shutil
import sys
import unicodedata
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, config, fin, guardar_json, leer_json  # noqa: E402
import mapas  # noqa: E402
import graficos  # noqa: E402
import logos  # noqa: E402

FPS = 30
ADELANTO = 4  # fotogramas: la imagen llega un poco antes que la palabra


UNI = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte".split()
VEINTI = "veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve".split()
DEC = {3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa"}
CEN = {1: "ciento", 2: "doscientos", 3: "trescientos", 4: "cuatrocientos", 5: "quinientos", 6: "seiscientos", 7: "setecientos", 8: "ochocientos", 9: "novecientos"}


def en_letra(n):
    """Número (0-9999) dicho en español, sin tildes: 1718 -> 'mil setecientos dieciocho'."""
    if n <= 20:
        return UNI[n]
    if n < 30:
        return VEINTI[n - 20]
    if n < 100:
        return DEC[n // 10] + ("" if n % 10 == 0 else " y " + UNI[n % 10])
    if n < 1000:
        if n == 100:
            return "cien"
        return CEN[n // 100] + ("" if n % 100 == 0 else " " + en_letra(n % 100))
    if n < 10000:
        mil = "mil" if n // 1000 == 1 else en_letra(n // 1000) + " mil"
        return mil + ("" if n % 1000 == 0 else " " + en_letra(n % 1000))
    return str(n)


def norm(t):
    t = unicodedata.normalize("NFD", str(t).lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"\d+", lambda m: f" {en_letra(int(m.group()))} ", t)  # «22» y «veintidós» valen igual
    return re.sub(r"[^a-z0-9ñ ]+", " ", t).split()


class Anclas:
    def __init__(self, palabras):
        self.p = palabras
        # fichas sueltas (una palabra del audio puede dar dos: «pop-rock», «1718») con el índice de su palabra
        self.fichas, self.de = [], []
        for i, w in enumerate(palabras):
            for f in norm(w["t"]):
                self.fichas.append(f)
                self.de.append(i)

    def buscar(self, frase, desde, hasta=None):
        """Índice de la palabra donde empieza `frase`, buscando entre las palabras [desde, hasta).
        Compara letra a letra sin espacios, así «barbanegra» encuentra «barba negra» y al revés."""
        objetivo = "".join(norm(frase))
        if not objetivo:
            return None
        hasta = len(self.p) if hasta is None else hasta
        for j in range(len(self.fichas)):
            i = self.de[j]
            if i < desde:
                continue
            if i >= hasta:
                break
            if not objetivo.startswith(self.fichas[j]):
                continue
            s, k = "", j
            while k < len(self.fichas) and len(s) < len(objetivo):
                s += self.fichas[k]
                k += 1
            if s == objetivo:
                return i
        # sin coincidencia exacta: la más parecida. Dentro de un plano (pocas palabras) se tolera más;
        # buscando el inicio de un plano se miran solo las ~80 palabras siguientes.
        dentro = hasta - desde < 80
        return self.parecida(objetivo, desde, hasta if dentro else desde + 80, 0.7 if dentro else 0.78)

    def parecida(self, objetivo, desde, hasta, umbral):
        """Si la transcripción oyó mal alguna letra («pilota» por «pirata»), la más parecida."""
        from difflib import SequenceMatcher
        mejor, donde = 0.0, None
        for j in range(len(self.fichas)):
            i = self.de[j]
            if i < desde:
                continue
            if i >= hasta:
                break
            s, k = "", j
            while k < len(self.fichas) and len(s) < len(objetivo):
                s += self.fichas[k]
                k += 1
            r = SequenceMatcher(None, s, objetivo).ratio()
            if r > mejor:
                mejor, donde = r, i
        return donde if mejor >= umbral else None

    def t(self, i):
        return self.p[i]["ini"]


class Error(Exception):
    pass


def main():
    p = argumentos(__doc__)
    a = p.parse_args()
    d, cfg = carpeta(a.proyecto), config()
    pal = leer_json(d / "palabras.json")
    anc = Anclas(pal["palabras"])
    datos_img = leer_json(d / "imagenes.json")
    prots = datos_img.get("protagonistas", {})
    # etapas de la vida del piloto: {"mclaren": {"titulo": "McLaren", "anios": "2007 – 2012", "color": "#FF8000", "cara": "ham_mclaren_retrato", "animo": "accion"}}
    defs_caps = leer_json(d / "capitulos.json") if (d / "capitulos.json").exists() else {}
    defs_graf = leer_json(d / "graficos.json") if (d / "graficos.json").exists() else {}
    circuitos = leer_json(d / "circuitos.json") if (d / "circuitos.json").exists() else {}
    tipos = {i["id"]: i["tipo"] for i in datos_img["imagenes"]}
    # nombre de la persona que sale en cada imagen (para el cartel con el nombre): "nombre" o un único "prot"
    quien = {}
    for i in datos_img["imagenes"]:
        pr = i.get("prot")
        pr = [pr] if isinstance(pr, str) else (pr or [])
        if i.get("nombre"):
            quien[i["id"]] = i["nombre"]
        elif len(pr) == 1 and pr[0] in prots and i["tipo"] in ("retrato", "pegatina"):
            quien[i["id"]] = prots[pr[0]].get("cartel") or prots[pr[0]]["nombre"]  # «cartel»: el nombre sin la época
    fichas = leer_json(d / "fichas.json") if (d / "fichas.json").exists() else {}
    ajustes = leer_json(d / "ajustes.json") if (d / "ajustes.json").exists() else {}
    vistos, con_ficha = set(), set()  # personas ya presentadas con cartel; capítulos que ya tienen ficha
    medidas = leer_json(d / "publico" / "medidas.json") if (d / "publico" / "medidas.json").exists() else {}
    defs_mapas = leer_json(d / "mapas.json") if (d / "mapas.json").exists() else {}
    categoria, cats = logos.permitidas(d)
    cate = logos.CATEGORIAS[categoria]
    tema = {**cfg["tema"], "vehiculo": cate["vehiculo"], **(leer_json(d / "tema.json") if (d / "tema.json").exists() else {})}
    errores, avisos, sonidos, sin_logo = [], [], [], set()
    botones = []

    def img(iid, donde):
        if iid not in tipos:
            errores.append(f"{donde}: la imagen '{iid}' no está en imagenes.json")
            return None
        nombre = f"{iid}.jpg" if tipos[iid] in ("escena", "foto") else f"{iid}.png"
        if nombre not in medidas:
            errores.append(f"{donde}: falta el recorte de '{iid}' (¿falta la imagen o recortar.py?)")
            return {"src": f"img/{nombre}", "w": 1000, "h": 1000}
        w, h = medidas[nombre]
        return {"src": f"img/{nombre}", "w": w, "h": h}

    eqs, dir_l = logos.equipos(cfg), logos.dir_logos(cfg)

    def equipo(cid):
        """Nombre, colores y logo de una escudería de la biblioteca; copia el logo al proyecto."""
        e = eqs.get(cid)
        if not e:
            return None
        if logos.ajeno(e, cats):
            errores.append(f"equipo '{cid}' es de {', '.join(e['categoria'])} y este vídeo es de {categoria}: usa uno de su campeonato (o añade esa categoría en «otras» de tema.json)")
        o = {c: e[c] for c in ("nombre", "color", "color2", "color3") if e.get(c)}
        f = dir_l / f"{cid}.png"
        if f.exists():
            dest = d / "publico" / "logos" / f.name
            dest.parent.mkdir(parents=True, exist_ok=True)
            if not dest.exists() or dest.stat().st_mtime_ns != f.stat().st_mtime_ns or dest.stat().st_size != f.stat().st_size:
                shutil.copy2(f, dest)
            with Image.open(f) as im:
                o["logo"] = {"src": f"logos/{f.name}", "w": im.width, "h": im.height, "oscura": bool(e.get("oscura"))}
        else:
            sin_logo.add(cid)
        return o

    def bandera(cod):
        f = dir_l / "banderas" / f"{cod}.png"
        if not f.exists():
            return None
        dest = d / "publico" / "logos" / f"pais_{cod}.png"
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            shutil.copy2(f, dest)
        with Image.open(f) as im:
            return {"src": f"logos/{dest.name}", "w": im.width, "h": im.height}

    archivos = sorted((d / "escenas").glob("*.json"))
    if not archivos:
        fin("No hay escenas en <P>/escenas/")
    # 1) localizar el inicio de cada plano
    planos, cursor = [], 0
    for f in archivos:
        esc = leer_json(f)
        for k, pl in enumerate(esc["planos"]):
            donde = f"{f.name} plano {k + 1}"
            i = anc.buscar(pl["frase"], cursor)
            if i is None:
                errores.append(f"{donde}: no encuentro la frase «{pl['frase']}» después de «{' '.join(w['t'] for w in pal['palabras'][max(0, cursor - 3):cursor + 6])}»")
                continue
            cursor = i + 1
            planos.append({"archivo": f.name, "cap": esc.get("capitulo"), "datos": pl, "i": i, "donde": donde})
    if errores:
        fin("\n".join(errores))

    total_s = pal["duracion"] + float(cfg.get("final_segundos", 3))
    total = round(total_s * FPS)
    salida, caps = [], {}
    inicios = [0 if k == 0 else max(0, round(anc.t(pl["i"]) * FPS) - ADELANTO) for k, pl in enumerate(planos)] + [total]
    # la galería se queda ~2 s entera antes de acercarse al protagonista: si el nombre dura poco, retrasa el plano siguiente
    minimo_gal = round(float(cfg.get("galeria_segundos", 3.6)) * FPS)
    for k, pl in enumerate(planos[:-1]):
        minimo = {"galeria": minimo_gal, "capitulo": round(float(cfg.get("semaforo_segundos", 3.0)) * FPS)}.get(pl["datos"].get("tipo"), 0)
        if inicios[k + 1] - inicios[k] < minimo and k + 2 < len(inicios):
            inicios[k + 1] = max(inicios[k + 1], min(inicios[k] + minimo, inicios[k + 2] - 45))
    for k, pl in enumerate(planos):
        desde = inicios[k]
        i_fin = planos[k + 1]["i"] if k + 1 < len(planos) else len(pal["palabras"])
        hasta = total if k + 1 == len(planos) else max(desde + 1, inicios[k + 1])
        x, donde = pl["datos"], pl["donde"]

        def momento(ancla, defecto):
            """Fotograma (relativo al plano) de una palabra del plano, o segundos si es un número."""
            if ancla is None:
                return defecto
            if isinstance(ancla, (int, float)):
                return round(ancla * FPS)
            j = anc.buscar(ancla, pl["i"], i_fin)
            if j is None:
                errores.append(f"{donde}: no encuentro «{ancla}» dentro del plano")
                return defecto
            v = round(anc.t(j) * FPS) - desde - 2
            return 0 if v < 6 else v  # lo que se nombra al empezar el plano ya está en el primer fotograma

        dura = hasta - desde
        if dura < 20:
            avisos.append(f"{donde}: dura solo {dura / FPS:.1f} s")
        sal = {"tipo": x.get("tipo", "pegatinas"), "desde": desde, "dura": dura}
        if x.get("cabecera") is False:
            sal["cabecera"] = False
        # elementos
        elems = []
        for n, e in enumerate(x.get("elementos", [])):
            if "equipo" in e:  # logo real como tarjeta blanca: «L mclaren | palabra»
                im = (equipo(e["equipo"]) or {}).get("logo")
                if not im:
                    errores.append(f"{donde}: no hay logo de '{e['equipo']}'")
                    continue
                e = {"tarjeta": True, "nombre": False, "img": "", **e}
                if e.get("alto", 100) > 160:
                    avisos.append(f"{donde}: «a=» en un logo es un porcentaje (100 = normal), no píxeles")
                    e["alto"] = 160
            else:
                im = img(e["img"], donde)
            if not im:
                continue
            el = {"img": im, "entra": momento(e.get("en"), n * 7)}
            if n == 0 and x.get("tipo", "pegatinas") == "pegatinas" and not e.get("espera"):
                el["entra"] = 0  # nunca fondo vacío al cambiar de plano ("espera": true lo desactiva)
            for clave in ("alto", "anim", "ancla", "voltear", "tarjeta", "x", "y", "giro"):
                if clave in e:
                    el[clave] = e[clave]
            if tipos.get(e["img"]) in ("escena", "foto") and "tarjeta" not in e:
                el["tarjeta"] = True
            if "sale" in e:
                el["sale"] = momento(e["sale"], dura)
            if "atenua" in e:
                el["atenua"] = [momento(e["atenua"][0], 0), momento(e["atenua"][1], dura)]
            if "sacudida" in e:
                el["sacudida"] = momento(e["sacudida"], 0)
                sonidos.append({"t": (desde + el["sacudida"]) / FPS, "tipo": "golpe"})
            if "burbuja" in e:
                b = e["burbuja"]
                el["burbuja"] = {"entra": momento(b.get("en"), el["entra"] + 15)}
                if "img" in b:
                    el["burbuja"]["img"] = img(b["img"], donde)
                if "texto" in b:
                    el["burbuja"]["texto"] = b["texto"]
                if "sale" in b:
                    el["burbuja"]["sale"] = momento(b["sale"], dura)
                sonidos.append({"t": (desde + el["burbuja"]["entra"]) / FPS, "tipo": "burbuja"})
            if "rotulo" in e:
                r = e["rotulo"] if isinstance(e["rotulo"], dict) else {"texto": e["rotulo"]}
                el["rotulo"] = {"texto": r["texto"], "entra": momento(r.get("en"), el["entra"] + 10)}
            if "senal" in e:
                r = e["senal"] if isinstance(e["senal"], dict) else {"texto": e["senal"]}
                el["senal"] = {"texto": r["texto"], "entra": momento(r.get("en"), el["entra"] + 12)}
                if "lado" in r:
                    el["senal"]["lado"] = r["lado"]
                sonidos.append({"t": (desde + el["senal"]["entra"]) / FPS, "tipo": "rotulo"})
            # cartel con el nombre (pedido del usuario: lo que se ve, se dice; y no destripar):
            # - explícito ("nombre": "Valentino Rossi") siempre; "nombre": false lo quita.
            # - en el gancho, solo si el narrador dice ese nombre en este plano.
            # - fuera del gancho, la primera vez que sale la persona en todo el vídeo, y nunca al protagonista
            #   de su propio capítulo (ya lo dicen la cabecera y la ficha).
            # ajustes.json → "nombres_antiguos": true conserva la regla vieja fuera del gancho (vídeos ya montados).
            nom = e.get("nombre", quien.get(e["img"]))
            if nom and not el.get("tarjeta"):
                en_gancho = pl["archivo"].startswith("00_")
                if en_gancho:
                    dicho = set(sum((norm(w["t"]) for w in pal["palabras"][pl["i"]:i_fin]), []))
                    poner = nom not in vistos and any(t in dicho for t in norm(nom) if len(t) > 3)
                    if poner:
                        vistos.add(nom)
                elif ajustes.get("nombres_antiguos"):
                    personas = sum(1 for o in x.get("elementos", []) if o.get("nombre", quien.get(o.get("img"))))
                    poner = (pl["archivo"], nom) not in vistos or personas >= 2
                    vistos.add((pl["archivo"], nom))
                else:
                    poner = nom not in vistos
                    vistos.add(nom)
                if "nombre" in e or poner:
                    el["nombre"] = {"texto": nom, "entra": el["entra"] + 8}
            elems.append(el)
            # pop solo en momentos importantes: "sonido": true en el elemento (o "pop_cada_pieza": true en config.json)
            if e.get("sonido", cfg.get("pop_cada_pieza", False)):
                sonidos.append({"t": (desde + el["entra"]) / FPS, "tipo": "pop" if el.get("anim", "pop") == "pop" else "entra"})
        if elems:
            sal["elementos"] = elems
        if (sal["tipo"] == "pegatinas" and len(elems) <= 1 and not x.get("rotulos") and not x.get("marcas") and "fecha" not in x
                and not any(k in el for el in elems for k in ("nombre", "rotulo", "senal", "burbuja"))):
            avisos.append(f"{donde}: pegatina sola sin gráficos (añade dato, rótulo, señal o nombre)")
        if "fecha" in x:
            fe = x["fecha"]
            sal["fecha"] = {"grande": str(fe["grande"]), "peque": fe.get("peque", ""), "entra": momento(fe.get("en"), 8)}
            if "sale" in fe:
                sal["fecha"]["sale"] = momento(fe["sale"], dura)
            sonidos.append({"t": (desde + sal["fecha"]["entra"]) / FPS, "tipo": "sello"})
        # ficha del protagonista: en el primer plano de su capítulo donde sale él solo
        # (fichas.json va por id de protagonista; sale la primera vez que esa persona está sola en pantalla fuera del gancho)
        solo = x["elementos"][0].get("img") if len(x.get("elementos", [])) == 1 else None
        pid = next((q for q in fichas if solo and quien.get(solo) == (prots.get(q, {}).get("cartel") or prots.get(q, {}).get("nombre"))), None)
        if (pid and pl["cap"] and pid not in con_ficha and sal["tipo"] == "pegatinas" and not x.get("rotulos")):
            con_ficha.add(pid)
            lineas = fichas[pid]
            elems[0].pop("nombre", None)  # el nombre ya es el título de la ficha
            elems[0].setdefault("x", 620)
            x = {**x, "rotulos": [{"texto": quien[solo], "estilo": "ficha", "lineas": [l for l in lineas if l], "en": 0.7}]}
        if "boton" in x:  # like + suscríbete discreto, en una esquina y por encima de los planos siguientes
            ini = desde + momento(x["boton"].get("en"), 0)
            botones.append({"desde": ini, "dura": 165, "like": 40, "clic": 75, "lado": x["boton"].get("lado", "der"),
                            "boton": ["SUBSCRIBE", "SUBSCRIBED"] if str(cfg.get("idioma", "es")).lower().startswith("en") else ["SUSCRÍBETE", "SUSCRITO"]})
            sonidos += [{"t": ini / FPS, "tipo": "pop"}, {"t": (ini + 40) / FPS, "tipo": "clic"}, {"t": (ini + 75) / FPS, "tipo": "clic"}]
        if "rotulos" in x:
            sal["rotulos"] = []
            for r in x["rotulos"]:
                ro = {"texto": r["texto"], "entra": momento(r.get("en"), 10)}
                for clave in ("estilo", "x", "y", "lineas"):
                    if clave in r:
                        ro[clave] = r[clave]
                if "sale" in r:
                    ro["sale"] = momento(r["sale"], dura)
                sal["rotulos"].append(ro)
                sonidos.append({"t": (desde + ro["entra"]) / FPS, "tipo": "cifra" if r.get("estilo") == "cifra" else "rotulo"})
        if "marcas" in x:  # círculos, flechas y cruces dibujados encima
            sal["marcas"] = []
            for m in x["marcas"]:
                mm = {"tipo": m.get("tipo", "circulo"), "x": m["x"], "y": m["y"], "entra": momento(m.get("en"), 10)}
                for clave in ("r", "texto"):
                    if clave in m:
                        mm[clave] = m[clave]
                if "sale" in m:
                    mm["sale"] = momento(m["sale"], dura)
                sal["marcas"].append(mm)
                sonidos.append({"t": (desde + mm["entra"]) / FPS, "tipo": "rotulo"})
        if x.get("fx"):
            sal["fx"] = x["fx"]
        # por tipo
        if sal["tipo"] == "escena":
            sal["img"] = img(x["img"], donde)
            sal["mov"] = x.get("mov", ["acerca", "izq", "aleja", "der"][k % 4])
            if "golpes" in x:  # golpes fuertes de cámara en esas palabras
                sal["golpes"] = [momento(g, 0) for g in x["golpes"]]
                for g in sal["golpes"]:
                    sonidos.append({"t": (desde + g) / FPS, "tipo": "golpe"})
            if "video" in x:  # clip animado en publico/ en vez de la imagen fija
                sal["video"] = x["video"]
            if "foco" in x:
                sal["foco"] = x["foco"]
            sonidos.append({"t": desde / FPS, "tipo": "escena"})
        elif sal["tipo"] == "mapa":
            mid = x.get("mapa")
            if mid not in defs_mapas:
                errores.append(f"{donde}: el mapa '{mid}' no está en mapas.json")
                continue
            m = defs_mapas[mid]
            zs = mapas.niveles_de(m)
            sal["niveles"] = [{"src": f"mapas/{mid}_{n}.jpg", "w": mapas.ANCHO, "h": mapas.ALTO} for n in range(len(zs))]
            if not all((d / "publico" / "mapas" / f"{mid}_{n}.jpg").exists() for n in range(len(zs))):
                errores.append(f"{donde}: faltan las imágenes del mapa '{mid}' (ejecuta mapas.py)")
            z0 = momento(x.get("zoom_en"), 0)
            sal["zoom"] = [z0, z0 + round(float(x.get("zoom_dura", 1.6 * (len(zs) - 1))) * FPS)]
            if len(zs) > 1:
                sonidos.append({"t": (desde + z0) / FPS, "tipo": "viaje"})
            zf = zs[-1]
            sal["puntos"] = []
            for pt in x.get("puntos", []):
                px, py = mapas.px_en_imagen(m["centro"], zf, pt.get("lugar", m["centro"]))
                sal["puntos"].append({"x": round(px), "y": round(py), "texto": pt.get("texto", ""), "entra": momento(pt.get("en"), sal["zoom"][1])})
                sonidos.append({"t": (desde + sal["puntos"][-1]["entra"]) / FPS, "tipo": "pin"})
            sal["rutas"] = []
            for r in x.get("rutas", []):
                de = mapas.px_en_imagen(m["centro"], zf, r["de"])
                aa = mapas.px_en_imagen(m["centro"], zf, r["a"])
                ru = {"de": [round(de[0]), round(de[1])], "a": [round(aa[0]), round(aa[1])], "entra": momento(r.get("en"), sal["zoom"][1]),
                      "dura": round(float(r.get("dura", 2.2)) * FPS)}
                if "icono" in r:
                    ru["icono"] = img(r["icono"], donde)
                sal["rutas"].append(ru)
                sonidos.append({"t": (desde + ru["entra"]) / FPS, "tipo": "ruta"})
            sal["credito"] = cfg.get("credito_mapas", "")
        elif sal["tipo"] == "suscribir":
            # Pausa de suscripción a mitad de vídeo: titular, botón que el cursor pulsa en «clic» y campana en «campana»
            ingles = str(cfg.get("idioma", "es")).lower().startswith("en")
            sal["clic"] = momento(x.get("clic"), 45)
            sal["campana"] = max(sal["clic"] + 30, momento(x.get("campana"), sal["clic"] + 60))
            sal["titular"] = x.get("titular") or ("ENJOYING THE VIDEO?" if ingles else "¿TE ESTÁ GUSTANDO?")
            sal["boton"] = ["SUBSCRIBE", "SUBSCRIBED"] if ingles else ["SUSCRIBIRSE", "SUSCRITO"]
            orden = [c for c in leer_json(d / "orden.json")] if (d / "orden.json").exists() else list(prots)
            sal["caras"] = [im for im in (img(f"{c}_retrato", donde) for c in orden if f"{c}_retrato" in tipos) if im][:9]
            sonidos.append({"t": desde / FPS, "tipo": "pop"})
            sonidos.append({"t": (desde + sal["clic"]) / FPS, "tipo": "clic"})
            sonidos.append({"t": (desde + sal["campana"]) / FPS, "tipo": "campana"})
        elif sal["tipo"] == "capitulo":
            c = defs_caps.get(pl["cap"] or "")
            if not c:
                errores.append(f"{donde}: el capítulo '{pl['cap']}' no está en capitulos.json")
                continue
            sal.update({"numero": list(defs_caps).index(pl["cap"]) + 1, "titulo": c["titulo"], "color": c.get("color", tema["acento"]), "apaga": min(50, round(dura * 0.45))})
            sal["total"] = len(defs_caps)
            if c.get("etapa"):
                sal["etapa"] = c["etapa"]
            else:
                avisos.append(f"{donde}: falta «etapa» en capitulos.json (Infancia, Debut…)")
            if c.get("imagen"):
                sal["fondo"] = img(c["imagen"], donde)
                if c.get("foco"):
                    sal["foco"] = c["foco"]
            if c.get("anios"):
                sal["anios"] = c["anios"]
            if c.get("cara"):
                sal["img"] = img(c["cara"], donde)
            if c.get("equipo"):
                eq = equipo(c["equipo"])
                if not eq:
                    errores.append(f"{donde}: el equipo '{c['equipo']}' de capitulos.json no está en la biblioteca")
                elif eq.get("logo"):
                    sal["logo"] = eq["logo"]
            sonidos.append({"t": desde / FPS, "tipo": "salida"})
        elif sal["tipo"] == "grafico":
            gid = x.get("grafico")
            if gid not in defs_graf:
                errores.append(f"{donde}: el gráfico '{gid}' no está en graficos.json")
                continue
            try:
                graf, sons = graficos.convertir(defs_graf[gid], dura, momento, lambda i: img(i, donde), circuitos, norm, equipo, bandera)
            except graficos.ErrorGrafico as e:
                errores.append(f"{donde}: gráfico '{gid}': {e}")
                continue
            sal.update(graf)
            if sal["tipo"] in ("tabla_pilotos", "tabla_constructores"):
                sal.setdefault("titulo", cate["pilotos" if sal["tipo"] == "tabla_pilotos" else "equipos"])
            if sal["tipo"] == "campeon":
                sal.setdefault("texto", cate["campeon"].upper())
            sonidos += [{"t": (desde + t) / FPS, "tipo": k2} for t, k2 in sons]
        elif sal["tipo"] == "galeria":
            orden = [c for c in leer_json(d / "orden.json")] if (d / "orden.json").exists() else list(prots)
            sal["retratos"] = [{"img": img(f"{c}_retrato", donde), "nombre": prots[c]["nombre"]} for c in orden]
            foco = x.get("foco")
            sal["foco"] = orden.index(foco) if foco in orden else -1
            if foco in orden:
                sal["numero"] = f"Nº {orden.index(foco) + 1}"
                sal["anios"] = prots[foco].get("anios", "")
            sonidos.append({"t": (desde + 60) / FPS, "tipo": "galeria"})
        salida.append(sal)
        cap = pl["cap"]
        if cap:
            if cap not in defs_caps:
                errores.append(f"{pl['archivo']}: el capítulo '{cap}' no está en capitulos.json")
            else:
                q = defs_caps[cap]
                c = caps.setdefault(cap, {"nombre": q["titulo"], "anios": " · ".join(s for s in (q.get("etapa"), q.get("anios")) if s), "desde": desde, "hasta": hasta})
                if q.get("color"):
                    c["color"] = q["color"]
                c["hasta"] = hasta
                if q.get("cara"):
                    c["avatar"] = img(q["cara"], pl["archivo"])

    # planos estáticos demasiado largos
    for s, pl in zip(salida, planos):
        if s["dura"] > 9 * FPS and len(s.get("elementos", [])) <= 1 and s["tipo"] == "pegatinas":
            avisos.append(f"{pl['donde']}: {s['dura'] / FPS:.1f} s con una sola pieza: añade algo que entre")
    if len(salida) > 60:  # vídeo entero: los dos avisos de suscripción que quiere el usuario
        if len(botones) != 1:
            avisos.append(f"SUSCRÍBETE: {len(botones)} botones discretos; va uno a mitad del capítulo 1 (orden B en planos.txt)")
        pausa = next((s["desde"] / total for s in salida if s["tipo"] == "suscribir"), None)
        if pausa is None or not 0.4 <= pausa <= 0.6:
            avisos.append("SUSCRÍBETE: falta la pausa de mitad de vídeo" if pausa is None else f"SUSCRÍBETE: la pausa cae al {pausa:.0%}; tiene que ir a la mitad, entre dos capítulos")
    errores = list(dict.fromkeys(errores))
    if errores:
        fin("\n".join(errores))
    if sin_logo:
        print(f"HUECOS DE LOGO SIN RELLENAR (sale el nombre escrito): {', '.join(sorted(sin_logo))}. logos.py --proyecto <P> --revisar")
    video = {"fps": FPS, "total": total, "tema": tema, "capitulos": list(caps.values()), "planos": salida, "avisos": botones}
    guardar_json(d / "publico" / "video.json", video)
    guardar_json(d / "publico" / "sonidos.json", sorted(sonidos, key=lambda s: s["t"]))
    n_el = sum(len(s.get("elementos", [])) for s in salida)
    print(f"video.json: {len(salida)} planos, {n_el} piezas, {total / FPS / 60:.1f} min, plano medio {total / FPS / max(1, len(salida)):.1f} s.")
    por_tipo = {}
    for s in salida:
        por_tipo[s["tipo"]] = por_tipo.get(s["tipo"], 0) + 1
    print("Planos por tipo: " + ", ".join(f"{k} {v}" for k, v in por_tipo.items()))
    avisos += graficos.variedad(salida, FPS, tipos) + graficos.ritmo(salida, FPS)
    for x in avisos:
        print("  AVISO " + x)


if __name__ == "__main__":
    main()
