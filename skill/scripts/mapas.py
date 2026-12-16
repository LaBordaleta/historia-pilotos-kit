"""Mapas de satélite con zoom: descarga teselas de Sentinel-2 cloudless 2016 (EOX, CC BY 4.0) y compone los niveles.

  python mapas.py --proyecto <P>            # genera los que falten de <P>/mapas.json
  python mapas.py --proyecto <P> --rehacer  # todos de nuevo

mapas.json: {"liverpool": {"centro": [53.41, -2.98], "zoom": 11, "niveles": 4}}
  zoom   = nivel de la imagen más cercana (3 continente, 6 país, 9 región, 11 ciudad, 13 barrio, 15 calle)
  niveles= cuántas imágenes del viaje: cada una 2 zooms más lejos que la siguiente (4 veces más ancha)
Salida: <P>/publico/mapas/<id>_<k>.jpg (k = 0 el más lejano), 2400 × 1350.
"""
import io
import math
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageEnhance

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, fin, leer_json  # noqa: E402

URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
CACHE = Path.home() / ".cache" / "como-murio" / "teselas"
ANCHO, ALTO = 2400, 1350
MAX_ZOOM = 15


def mundo_px(lat, lon, z):
    """Píxel global (Web Mercator, teselas de 256) de una coordenada."""
    n = 256 * 2 ** z
    lat = max(-85.0, min(85.0, lat))
    x = (lon + 180) / 360 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


def px_en_imagen(centro, z, punto):
    """Píxel de `punto` (lat, lon) en la imagen de nivel z centrada en `centro`."""
    cx, cy = mundo_px(*centro, z)
    px, py = mundo_px(*punto, z)
    n = 256 * 2 ** z
    dx = (px - cx + n / 2) % n - n / 2  # el camino corto alrededor del mundo
    return ANCHO / 2 + dx, ALTO / 2 + (py - cy)


def tesela(z, x, y):
    n = 2 ** z
    if y < 0 or y >= n:
        return None
    x %= n
    f = CACHE / str(z) / f"{y}_{x}.jpg"
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        for intento in range(4):
            try:
                req = urllib.request.Request(URL.format(z=z, x=x, y=y), headers={"User-Agent": "video-maker/1.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    datos = r.read()
                break
            except Exception as e:  # noqa: BLE001
                if intento == 3:
                    fin(f"No se pudo descargar la tesela {z}/{y}/{x}: {e}")
                time.sleep(2 * (intento + 1))
        f.write_bytes(datos)
    try:
        return Image.open(io.BytesIO(f.read_bytes())).convert("RGB")
    except Exception:  # noqa: BLE001
        return None


def componer(centro, z):
    cx, cy = mundo_px(*centro, z)
    x0, y0 = cx - ANCHO / 2, cy - ALTO / 2
    lienzo = Image.new("RGB", (ANCHO, ALTO), (11, 42, 61))
    for ty in range(math.floor(y0 / 256), math.floor((y0 + ALTO) / 256) + 1):
        for tx in range(math.floor(x0 / 256), math.floor((x0 + ANCHO) / 256) + 1):
            im = tesela(z, tx, ty)
            if im:
                lienzo.paste(im, (round(tx * 256 - x0), round(ty * 256 - y0)))
    # el satélite sale apagado: más color, luz y contraste
    lienzo = ImageEnhance.Color(lienzo).enhance(1.35)
    lienzo = ImageEnhance.Brightness(lienzo).enhance(1.18)
    return ImageEnhance.Contrast(lienzo).enhance(1.12)


def niveles_de(m):
    zf = min(MAX_ZOOM, int(m["zoom"]))
    n = int(m.get("niveles", 3))
    return [max(1, zf - 2 * (n - 1 - k)) for k in range(n)]


def main():
    p = argumentos(__doc__)
    p.add_argument("--rehacer", action="store_true")
    a = p.parse_args()
    d = carpeta(a.proyecto)
    if not (d / "mapas.json").exists():
        print("No hay mapas.json: nada que hacer.")
        return
    salida = d / "publico" / "mapas"
    salida.mkdir(parents=True, exist_ok=True)
    for mid, m in leer_json(d / "mapas.json").items():
        for k, z in enumerate(niveles_de(m)):
            f = salida / f"{mid}_{k}.jpg"
            if f.exists() and not a.rehacer:
                continue
            componer(m["centro"], z).save(f, quality=90)
            print(f"  {mid} nivel {k} (zoom {z}) listo")
    print("Mapas listos.")


if __name__ == "__main__":
    main()
