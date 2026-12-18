"""Fotos reales (lugares, edificios, objetos) de Wikimedia Commons, con licencia libre y su crédito.

  python fotos.py --proyecto <P>                  # busca las fotos que falten y baja 6 candidatas de cada una
  python fotos.py --proyecto <P> --elegir hotel_x=3,estadio=1   # elige otra candidata (por defecto la 1)
  python fotos.py --proyecto <P> --solo hotel_x   # repite la búsqueda solo de esa

En imagenes.json, una foto es: {"id": "hotel_x", "tipo": "foto", "buscar": "Hotel Nombre Ciudad"}
  o con un archivo que pone el usuario: {"id": "hotel_x", "tipo": "foto", "archivo": "C:/ruta/foto.jpg"}
Las candidatas quedan en <P>/fotos/<id>_N.jpg y en la hoja <P>/montaje/hoja_fotos.jpg (míralas y elige).
La elegida va a <P>/imagenes/fotos/<id>.jpg; los créditos, a <P>/creditos_fotos.json (van en la descripción).
"""
import json
import shutil
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, fin, guardar_json, leer_json  # noqa: E402

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "video-maker/1.0 (personal documentary project)"}
CANDIDATAS = 6
LIBRES = ("cc0", "public domain", "pd", "cc by", "cc-by", "cc by-sa", "cc-by-sa", "attribution", "gfdl", "no restrictions")


def pedir(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json"})
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return json.load(r)


def limpiar(html):
    import re
    return re.sub(r"<[^>]+>", "", html or "").strip()


def buscar(q):
    r = pedir({"action": "query", "generator": "search", "gsrsearch": f"{q} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 20,
               "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 1600})
    paginas = sorted(r.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    res = []
    for p in paginas:
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = limpiar(meta.get("LicenseShortName", {}).get("value", ""))
        if ii.get("mime") not in ("image/jpeg", "image/png") or ii.get("width", 0) < 700:
            continue
        if not any(x in lic.lower() for x in LIBRES) or "nc" in lic.lower().split("-"):
            continue
        res.append({"horizontal": ii.get("width", 0) >= ii.get("height", 1), "titulo": p["title"], "url": ii.get("thumburl") or ii["url"], "pagina": ii.get("descriptionurl", ""),
                    "licencia": lic, "autor": limpiar(meta.get("Artist", {}).get("value", ""))[:120]})
        if len(res) >= CANDIDATAS * 2:
            break
    res.sort(key=lambda c: not c["horizontal"])  # primero las horizontales (estable: respeta el orden de Commons)
    return res[:CANDIDATAS]


def bajar(url, destino):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        destino.write_bytes(r.read())
    Image.open(destino).convert("RGB").save(destino, quality=92)


def hoja(d, ids):
    fuente = ImageFont.truetype("arialbd.ttf", 20)
    filas = [(i, sorted((d / "fotos").glob(f"{i}_*.jpg"))) for i in ids]
    filas = [f for f in filas if f[1]]
    if not filas:
        return
    lienzo = Image.new("RGB", (CANDIDATAS * 330, len(filas) * 230), (30, 30, 30))
    dib = ImageDraw.Draw(lienzo)
    for y, (iid, archivos) in enumerate(filas):
        for x, f in enumerate(archivos):
            im = Image.open(f).convert("RGB")
            im.thumbnail((320, 190))
            lienzo.paste(im, (x * 330 + 5, y * 230 + 5))
            dib.text((x * 330 + 8, y * 230 + 200), f"{iid} = {f.stem.rsplit('_', 1)[1]}", fill=(255, 255, 255), font=fuente)
    salida = d / "montaje" / "hoja_fotos.jpg"
    salida.parent.mkdir(exist_ok=True)
    lienzo.save(salida, quality=85)
    print(f"Hoja de candidatas: {salida}")


def main():
    p = argumentos(__doc__)
    p.add_argument("--elegir", default="")
    p.add_argument("--solo", default="")
    a = p.parse_args()
    d = carpeta(a.proyecto)
    fotos = [i for i in leer_json(d / "imagenes.json")["imagenes"] if i["tipo"] == "foto"]
    if not fotos:
        print("No hay fotos en imagenes.json.")
        return
    (d / "fotos").mkdir(exist_ok=True)
    (d / "imagenes" / "fotos").mkdir(parents=True, exist_ok=True)
    creditos_f = d / "creditos_fotos.json"
    creditos = leer_json(creditos_f) if creditos_f.exists() else {}
    elegir = dict(x.split("=") for x in a.elegir.split(",") if "=" in x)
    solo = set(filter(None, a.solo.split(",")))
    buscadas = []
    for f in fotos:
        iid = f["id"]
        final = d / "imagenes" / "fotos" / f"{iid}.jpg"
        if f.get("archivo"):
            origen = Path(f["archivo"])
            if not origen.exists():
                fin(f"{iid}: no existe {origen}")
            Image.open(origen).convert("RGB").save(final, quality=92)
            creditos[iid] = {"titulo": origen.name, "licencia": "aportada por el usuario", "autor": "", "pagina": ""}
            continue
        lista_f = d / "fotos" / f"{iid}.json"
        if (solo and iid in solo) or not lista_f.exists() or not leer_json(lista_f):
            for viejo in (d / "fotos").glob(f"{iid}_*.jpg"):
                viejo.unlink()
            cands = buscar(f["buscar"])
            if not cands and f.get("buscar2"):
                cands = buscar(f["buscar2"])
            for k, c in enumerate(cands, 1):
                try:
                    bajar(c["url"], d / "fotos" / f"{iid}_{k}.jpg")
                except Exception as e:  # noqa: BLE001
                    print(f"  {iid}: no se pudo bajar la candidata {k} ({e})")
            guardar_json(lista_f, cands)
            buscadas.append(iid)
            print(f"  {iid}: {len(cands)} candidatas para «{f['buscar']}»")
            if not cands:
                print(f"  AVISO {iid}: nada con licencia libre. Prueba otra búsqueda ('buscar'/'buscar2') o pide la foto al usuario ('archivo').")
        cands = leer_json(lista_f)
        k = int(elegir.get(iid, creditos.get(iid, {}).get("n", 1)))
        cand = d / "fotos" / f"{iid}_{k}.jpg"
        if cands and cand.exists() and (iid in elegir or not final.exists()):
            shutil.copyfile(cand, final)
            creditos[iid] = {**cands[k - 1], "n": k}
    guardar_json(creditos_f, creditos)
    hoja(d, [f["id"] for f in fotos if not f.get("archivo")])
    print(f"Fotos elegidas: {sum(1 for f in fotos if (d / 'imagenes' / 'fotos' / (f['id'] + '.jpg')).exists())} de {len(fotos)}.")


if __name__ == "__main__":
    main()
