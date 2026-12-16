"""Biblioteca de escuderías del canal: logo real, colores y mono de cada época. Carpeta: PILOTOS/logos (equipos.json + <id>.png).

  python logos.py --descargar [id …]                    # baja de Wikimedia/Wikipedia los que falten («origen» en equipos.json)
  python logos.py --anadir id C:/ruta/logo.png --nombre "Escudería" --color "#00A19B" [--color2 "#16141a"]   # logo que da el usuario
  python logos.py --buscar "Repsol Honda" ["otra"…]     # candidatos en Commons y Wikipedia, con hoja para elegir
  python logos.py --proyecto <P> --revisar              # la base de logos de ESE vídeo (<P>/logos.json): baja, recoge los del usuario y lista los que faltan
  python logos.py --banderas [es gb …]                  # PILOTOS/logos/banderas/<código>.png y hoja_banderas.jpg
  python logos.py --hoja                                # PILOTOS/logos/hoja_logos.jpg con todos: mírala
  python logos.py --proyecto <P> --poner                # estampa los logos en los monos y coches de imagenes.json («logos»)
"""
import io
import json
import shutil
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import config, fin, guardar_json, leer_json  # noqa: E402

# qué dibuja el motor y cómo se llaman las cosas en cada campeonato
CATEGORIAS = {
    "f1": {"vehiculo": "coche", "pilotos": "Mundial de pilotos", "equipos": "Mundial de constructores", "campeon": "Campeón del mundo"},
    "motogp": {"vehiculo": "moto", "pilotos": "Mundial de pilotos", "equipos": "Mundial de constructores", "campeon": "Campeón del mundo"},
    "indycar": {"vehiculo": "coche", "pilotos": "Campeonato de pilotos", "equipos": "Campeonato de equipos", "campeon": "Campeón"},
    "nascar": {"vehiculo": "turismo", "pilotos": "Campeonato de pilotos", "equipos": "Campeonato de equipos", "campeon": "Campeón"},
    "rally": {"vehiculo": "turismo", "pilotos": "Mundial de pilotos", "equipos": "Mundial de marcas", "campeon": "Campeón del mundo"},
    "resistencia": {"vehiculo": "turismo", "pilotos": "Mundial de pilotos", "equipos": "Mundial de marcas", "campeon": "Campeón del mundo"},
}
UA = {"User-Agent": "logo-fetch/1.0 (generic script)"}


def dir_logos(cfg=None):
    cfg = cfg or config()
    return Path(cfg.get("carpeta_logos") or Path(cfg["motor"]).parent / "logos")


def equipos(cfg=None):
    f = dir_logos(cfg) / "equipos.json"
    return leer_json(f) if f.exists() else {}


def pedir(url, intentos=5):
    for i in range(intentos):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            err = e
            if i + 1 < intentos:
                time.sleep(6 * (i + 1))
    raise err


def limpiar(im):
    """Recorta los márgenes vacíos y, si el fondo es blanco opaco, lo hace transparente solo desde los bordes."""
    im = im.convert("RGBA")
    if im.getchannel("A").getextrema()[0] > 250:
        esquinas = [im.getpixel(p)[:3] for p in ((0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1))]
        if all(min(c) > 240 for c in esquinas):
            rgb = im.convert("RGB")
            for p in ((0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)):
                ImageDraw.floodfill(rgb, p, (255, 0, 255), thresh=24)
            m = np.array(rgb)
            im.putalpha(Image.fromarray(np.where((m == (255, 0, 255)).all(axis=2), 0, 255).astype("uint8")))
    caja = im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    return im.crop(caja) if caja else im


def claro(im):
    """True si el logo es casi blanco: necesita placa oscura detrás."""
    p = im.copy()
    p.thumbnail((120, 120))
    m = np.array(p).reshape(-1, 4).astype(float)
    m = m[m[:, 3] > 128]
    return bool(len(m)) and bool(((m[:, :3] @ [0.299, 0.587, 0.114]) > 225).mean() > 0.6)


def guardar(im, cid, eqs, d):
    im = limpiar(im)
    if im.width > 1400:
        im = im.resize((1400, max(1, round(im.height * 1400 / im.width))), Image.LANCZOS)
    im.save(d / f"{cid}.png")
    eqs[cid].setdefault("oscura", claro(im))
    print(f"  {cid}: {im.width}×{im.height}{' (claro: placa oscura)' if eqs[cid]['oscura'] else ''}")


def descargar(ids, eqs, d):
    for cid, e in eqs.items():
        if (ids and cid not in ids) or not e.get("origen") or ((d / f"{cid}.png").exists() and not ids):
            continue
        host, _, archivo = e["origen"].partition(":")
        api = {"commons": "commons.wikimedia.org", "enwiki": "en.wikipedia.org"}[host]
        q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": "File:" + archivo, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280})
        try:
            pag = next(iter(json.loads(pedir(f"https://{api}/w/api.php?{q}"))["query"]["pages"].values()))
            info = pag["imageinfo"][0]
            e["licencia"] = info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "?")
            url = info.get("thumburl") or info["url"]
            if not url.startswith(("https://upload.wikimedia.org/", "https://thumb.wikimedia.org/")):
                raise ValueError("dirección inesperada")
            im = Image.open(io.BytesIO(pedir(url)))
            if e.get("recorte"):  # fracciones: izquierda, arriba, derecha, abajo
                r = e["recorte"]
                im = im.convert("RGBA").crop((round(im.width * r[0]), round(im.height * r[1]), round(im.width * r[2]), round(im.height * r[3])))
            guardar(im, cid, eqs, d)
        except Exception as x:
            print(f"  {cid}: NO se pudo bajar ({x})")
        time.sleep(1.5)


def hoja(eqs, d, dest=None):
    dest = dest or d / "hoja_logos.jpg"
    cols, cw, ch = 7, 270, 210
    n = len(eqs)
    s = Image.new("RGB", (cols * cw, ((n + cols - 1) // cols) * ch), (245, 242, 236))
    dr, fu = ImageDraw.Draw(s), ImageFont.truetype("arial.ttf", 17)
    for k, (cid, e) in enumerate(eqs.items()):
        x, y = (k % cols) * cw, (k // cols) * ch
        dr.rectangle([x + 6, y + 6, x + cw - 6, y + 140], fill=(27, 25, 34) if e.get("oscura") else (255, 255, 255))
        f = d / f"{cid}.png"
        if f.exists():
            im = Image.open(f).convert("RGBA")
            im.thumbnail((cw - 50, 110))
            s.paste(im, (x + (cw - im.width) // 2, y + 73 - im.height // 2), im)
        else:
            dr.text((x + 60, y + 60), "FALTA LOGO", fill=(220, 0, 0), font=fu)
        for j, c in enumerate([e.get("color"), e.get("color2"), e.get("color3")]):
            if c:
                dr.rectangle([x + 6 + j * 86, y + 144, x + 90 + j * 86, y + 160], fill=c)
        dr.text((x + 8, y + 166), f"{cid}\n{'/'.join(e.get('categoria', []))} {e.get('anios', '')}", fill=(0, 0, 0), font=fu)
    s.save(dest, quality=88)
    print(dest)


def permitidas(P):
    """Categorías de este vídeo: la suya y las que se pidan en «otras» (un piloto que corrió en dos campeonatos)."""
    t = leer_json(P / "tema.json") if (P / "tema.json").exists() else {}
    cat = t.get("categoria")
    if cat not in CATEGORIAS:
        fin(f"pon la categoría del vídeo en {P / 'tema.json'}: " + '{"categoria": "motogp"}' + f" ({', '.join(CATEGORIAS)})")
    return cat, {cat, *t.get("otras", [])}


def ajeno(e, cats):
    return bool(e.get("categoria")) and not cats & set(e["categoria"])


def revisar(P, eqs, d):
    """<P>/logos.json: {"repsol_honda": {"nombre": "Repsol Honda", "anios": "2013 – 2023", "color": "#…", "color2": "#…", "origen": "enwiki:…"}, "motogp": {}}
    Un id que ya está en la biblioteca va vacío. Los que pase el usuario: <P>/logos/<id>.png (o .jpg, .webp)."""
    cat, cats = permitidas(P)
    f = P / "logos.json"
    if not f.exists():
        fin(f"falta {f}: la lista de logos de este vídeo")
    ids = leer_json(f)
    buzon = P / "logos"
    buzon.mkdir(exist_ok=True)
    for cid, v in ids.items():
        e = eqs.setdefault(cid, {"nombre": cid, "categoria": [cat]})
        e.update(v)
        propio = next((x for x in sorted(buzon.glob(cid + ".*")) if x.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")), None)
        destino = d / f"{cid}.png"
        if propio and (not destino.exists() or propio.stat().st_mtime > destino.stat().st_mtime):  # el del usuario manda
            e.pop("oscura", None)
            e.update({"origen": "", "licencia": "aportado por el usuario"})
            guardar(Image.open(propio), cid, eqs, d)
    pend = [c for c in ids if eqs[c].get("origen") and not (d / f"{c}.png").exists()]
    if pend:
        descargar(pend, eqs, d)
    guardar_json(d / "equipos.json", eqs)
    faltan = [c for c in ids if not (d / f"{c}.png").exists()]
    fuera = [c for c in ids if ajeno(eqs[c], cats)]
    print(f"Categoría {cat}: {len(ids) - len(faltan)} de {len(ids)} logos listos")
    for c in faltan:
        print(f"  FALTA {c} ({eqs[c]['nombre']}): búscalo con --buscar o que el usuario lo deje en {buzon / (c + '.png')}")
    for c in fuera:
        print(f"  DE OTRA CATEGORÍA {c} ({', '.join(eqs[c]['categoria'])}): cámbialo, o añade esa categoría en «otras» de tema.json")
    (P / "montaje").mkdir(exist_ok=True)
    hoja({c: eqs[c] for c in ids}, d, P / "montaje" / "hoja_logos.jpg")


def buscar(textos, dest):
    """Candidatos de Commons y de Wikipedia en inglés, numerados en una hoja."""
    vistos = []
    for t in textos:
        for host, api in (("commons", "commons.wikimedia.org"), ("enwiki", "en.wikipedia.org")):
            q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{t} logo", "gsrnamespace": 6, "gsrlimit": 5, "prop": "imageinfo", "iiprop": "url|mime|extmetadata", "iiurlwidth": 330})
            try:
                pags = json.loads(pedir(f"https://{api}/w/api.php?{q}")).get("query", {}).get("pages", {}).values()
            except Exception as x:
                print(f"  {host}: sin respuesta ({x})")
                continue
            for p in sorted(pags, key=lambda p: p.get("index", 0)):
                info = (p.get("imageinfo") or [{}])[0]
                nombre, url = p["title"].split(":", 1)[1], info.get("thumburl", "")
                if info.get("mime") in ("image/svg+xml", "image/png") and url.startswith(("https://upload.wikimedia.org/", "https://thumb.wikimedia.org/")) and all(v[0] != f"{host}:{nombre}" for v in vistos):
                    vistos.append((f"{host}:{nombre}", url, info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "?")))
            time.sleep(1.2)
    cols, cw, ch = 6, 300, 230
    s = Image.new("RGB", (cols * cw, max(1, (len(vistos) + cols - 1) // cols) * ch), (205, 205, 205))
    dr, fu = ImageDraw.Draw(s), ImageFont.truetype("arial.ttf", 20)
    for k, (o, url, lic) in enumerate(vistos):
        print(f"  {k + 1}. {o}  [{lic}]")
        try:
            im = Image.open(io.BytesIO(pedir(url, 2))).convert("RGBA")
            im.thumbnail((cw - 30, ch - 50))
            s.paste(im, (k % cols * cw + 15, k // cols * ch + 36), im)
        except Exception as x:
            dr.text((k % cols * cw + 15, k // cols * ch + 90), "sin vista previa", fill=(90, 90, 90), font=fu)
        dr.text((k % cols * cw + 8, k // cols * ch + 6), str(k + 1), fill=(200, 0, 0), font=fu)
        time.sleep(0.6)
    s.save(dest, quality=88)
    print(f"{len(vistos)} candidatos: {dest}")


def poner(P, eqs, d):
    """imagenes.json: {"id": "ham_mclaren_pie", …, "logos": [{"equipo": "mclaren_2007", "x": 0.5, "y": 0.42, "ancho": 0.14, "giro": -4, "placa": true}]}
    x, y = centro del logo y «ancho» = su anchura, en fracciones de la imagen recortada. Guarda el original en publico/img_sin_logo."""
    copia = P / "publico" / "img_sin_logo"
    copia.mkdir(parents=True, exist_ok=True)
    marca = copia / "hechos.json"
    hechos = leer_json(marca) if marca.exists() else {}
    _, cats = permitidas(P)
    for i in leer_json(P / "imagenes.json")["imagenes"]:
        if not i.get("logos"):
            continue
        nombre = f"{i['id']}.jpg" if i["tipo"] in ("escena", "foto") else f"{i['id']}.png"
        f, o = P / "publico" / "img" / nombre, copia / nombre
        if not f.exists():
            print(f"  {i['id']}: falta el recorte")
            continue
        if not o.exists() or f.stat().st_mtime_ns != hechos.get(nombre):  # recorte nuevo: ese es el original
            shutil.copy2(f, o)
        im = Image.open(o).convert("RGBA")
        for L in i["logos"]:
            cid = L["equipo"]
            if not (d / f"{cid}.png").exists():
                fin(f"{i['id']}: no hay logo '{cid}' en {d}")
            if ajeno(eqs[cid], cats):
                fin(f"{i['id']}: '{cid}' es de {', '.join(eqs[cid]['categoria'])} y este vídeo no")
            lg = Image.open(d / f"{cid}.png").convert("RGBA")
            w = max(8, round(im.width * L.get("ancho", 0.14)))
            lg = lg.resize((w, max(1, round(lg.height * w / lg.width))), Image.LANCZOS)
            if L.get("placa"):
                m = max(4, w // 12)
                b = Image.new("RGBA", (lg.width + 2 * m, lg.height + 2 * m), (0, 0, 0, 0))
                ImageDraw.Draw(b).rounded_rectangle([0, 0, b.width - 1, b.height - 1], m, fill=(27, 25, 34, 255) if eqs[cid].get("oscura") else (255, 255, 255, 255))
                b.alpha_composite(lg, (m, m))
                lg = b
            if L.get("giro"):
                lg = lg.rotate(-L["giro"], expand=True, resample=Image.BICUBIC)
            im.alpha_composite(lg, (max(0, round(im.width * L["x"] - lg.width / 2)), max(0, round(im.height * L["y"] - lg.height / 2))))
        im.convert("RGB").save(f, quality=93) if nombre.endswith(".jpg") else im.save(f)
        hechos[nombre] = f.stat().st_mtime_ns
        print(f"  {i['id']}: {len(i['logos'])} logo(s)")
    guardar_json(marca, hechos)


PAISES = {  # código -> archivo en Commons
    "es": "Spain", "gb": "the United Kingdom", "it": "Italy", "de": "Germany", "fr": "France", "br": "Brazil", "ar": "Argentina", "mx": "Mexico", "us": "the United States", "ca": "Canada", "nl": "the Netherlands",
    "be": "Belgium (civil)", "at": "Austria", "ch": "Switzerland (Pantone)", "fi": "Finland", "se": "Sweden", "dk": "Denmark", "pl": "Poland", "pt": "Portugal", "mc": "Monaco", "au": "Australia (converted)", "nz": "New Zealand",
    "jp": "Japan", "cn": "the People's Republic of China", "sg": "Singapore", "my": "Malaysia", "bh": "Bahrain", "ae": "the United Arab Emirates", "sa": "Saudi Arabia", "qa": "Qatar", "az": "Azerbaijan", "tr": "Turkey",
    "hu": "Hungary", "ru": "Russia", "in": "India", "za": "South Africa", "co": "Colombia", "ve": "Venezuela", "cl": "Chile", "uy": "Uruguay", "th": "Thailand", "id": "Indonesia", "kr": "South Korea", "gd": "Grenada",
}


def banderas(cods, d):
    dest = d / "banderas"
    dest.mkdir(parents=True, exist_ok=True)
    for c in cods or PAISES:
        if c not in PAISES:
            print(f"  {c}: añádelo a PAISES en logos.py")
            continue
        if (dest / f"{c}.png").exists():
            continue
        q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": f"File:Flag of {PAISES[c]}.svg", "redirects": 1, "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 960})
        try:
            info = next(iter(json.loads(pedir(f"https://commons.wikimedia.org/w/api.php?{q}"))["query"]["pages"].values()))["imageinfo"][0]
            url = info.get("thumburl") or ""
            if not url.startswith(("https://upload.wikimedia.org/", "https://thumb.wikimedia.org/")):
                raise ValueError("dirección inesperada")
            Image.open(io.BytesIO(pedir(url))).convert("RGBA").save(dest / f"{c}.png")
        except Exception as x:
            print(f"  {c}: NO se pudo bajar ({x})")
        time.sleep(1.2)
    fs = sorted(dest.glob("*.png"))
    s = Image.new("RGB", (9 * 170, ((len(fs) + 8) // 9) * 130), (235, 235, 235))
    dr, fu = ImageDraw.Draw(s), ImageFont.truetype("arial.ttf", 18)
    for k, f in enumerate(fs):
        im = Image.open(f).convert("RGBA")
        im.thumbnail((150, 95))
        s.paste(im, (k % 9 * 170 + 10, k // 9 * 130 + 5), im)
        dr.text((k % 9 * 170 + 70, k // 9 * 130 + 104), f.stem, fill=(0, 0, 0), font=fu)
    s.save(d / "hoja_banderas.jpg", quality=88)
    print(f"{len(fs)} banderas: {d / 'hoja_banderas.jpg'}")


def main():
    import argparse
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--descargar", nargs="*")
    p.add_argument("--anadir", nargs=2, metavar=("ID", "ARCHIVO"))
    for c in ("nombre", "color", "color2", "color3", "anios", "categoria", "proyecto"):
        p.add_argument("--" + c)
    p.add_argument("--buscar", nargs="+")
    p.add_argument("--revisar", action="store_true")
    p.add_argument("--hoja", action="store_true")
    p.add_argument("--banderas", nargs="*", help="baja las banderas (códigos: es gb it…)")
    p.add_argument("--poner", action="store_true")
    a = p.parse_args()
    d, eqs = dir_logos(), equipos()
    d.mkdir(parents=True, exist_ok=True)
    if a.buscar:
        buscar(a.buscar, d / "hoja_busqueda.jpg")
    if a.revisar:
        if not a.proyecto:
            fin("--revisar necesita --proyecto")
        revisar(Path(a.proyecto).resolve(), eqs, d)
    if a.descargar is not None:
        descargar(a.descargar, eqs, d)
    if a.anadir:
        e = eqs.setdefault(a.anadir[0], {"nombre": a.nombre or a.anadir[0]})
        e.update({c: getattr(a, c) for c in ("nombre", "color", "color2", "color3", "anios") if getattr(a, c)})
        if a.categoria:
            e["categoria"] = a.categoria.split(",")
        guardar(Image.open(a.anadir[1]), a.anadir[0], eqs, d)
    if a.descargar is not None or a.anadir:
        guardar_json(d / "equipos.json", eqs)
    if a.banderas is not None:
        banderas(a.banderas, d)
    if a.hoja:
        hoja(eqs, d)
    if a.poner:
        if not a.proyecto:
            fin("--poner necesita --proyecto")
        poner(Path(a.proyecto).resolve(), eqs, d)


if __name__ == "__main__":
    main()
