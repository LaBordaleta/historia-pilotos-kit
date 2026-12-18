"""Recorta las imágenes de Flow y las deja listas para el motor en <P>/publico/img/.

  python recortar.py --proyecto <P>            # las que falten
  python recortar.py --proyecto <P> --rehacer  # todas
  python recortar.py --proyecto <P> --hoja     # además, hoja de revisión en <P>/montaje/hoja_recortes_N.jpg

retrato, pegatina y objeto: quita el fondo verde, añade un borde blanco de pegatina y guarda PNG (máx. 1000 px).
  Los retratos salen además cuadrados (para la galería y la cabecera).
escena: JPG 1920 × 1080.  foto (real, de fotos.py): JPG de hasta 1920 px, sin recortar.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, fin, guardar_json, imagen_de, leer_json  # noqa: E402

MAX_LADO = 1000
BORDE = 9  # px del borde blanco (a tamaño final)


def quitar_verde(ruta):
    rgb = np.array(Image.open(ruta).convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    exceso = g - np.maximum(r, b)
    alfa = np.clip((90 - exceso) / (90 - 18), 0, 1).astype(np.float32)
    alfa = cv2.erode(alfa, np.ones((3, 3), np.uint8))
    alfa = cv2.GaussianBlur(alfa, (0, 0), 0.8)
    # quita el reflejo verde de los bordes
    g[:] = np.minimum(g, np.maximum(r, b) + 4)
    borde = cv2.dilate((alfa < 0.98).astype(np.uint8), np.ones((17, 17), np.uint8)).astype(bool)
    g[borde] = np.minimum(g, 0.58 * r + 0.42 * b)[borde]
    # fuera motas: se quedan las piezas de al menos un 2 % de la mayor
    n, et, st, _ = cv2.connectedComponentsWithStats((alfa > 0.1).astype(np.uint8))
    if n > 2:
        mayor = st[1:, cv2.CC_STAT_AREA].max()
        buenas = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= mayor * 0.02]
        alfa *= cv2.dilate(np.isin(et, buenas).astype(np.uint8), np.ones((9, 9), np.uint8))
    ys, xs = np.where(alfa > 0.05)
    if not len(xs):
        fin(f"{ruta}: el recorte queda vacío (¿el fondo no es verde?)")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    out = np.dstack([np.clip(rgb, 0, 255), alfa * 255]).astype(np.uint8)[y0:y1, x0:x1]
    toca = (x0 <= 2, y0 <= 2, x1 >= rgb.shape[1] - 2, y1 >= rgb.shape[0] - 2)
    return Image.fromarray(out, "RGBA"), any(toca)


def con_borde(im):
    f = min(1.0, MAX_LADO / max(im.size))
    if f < 1:
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    pad = BORDE + 4
    lienzo = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    lienzo.alpha_composite(im, (pad, pad))
    a = np.array(lienzo.split()[3])
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (BORDE * 2 + 1, BORDE * 2 + 1))
    gordo = cv2.GaussianBlur(cv2.dilate(a, k), (0, 0), 1.0)
    blanco = Image.new("RGBA", lienzo.size, (255, 255, 255, 0))
    blanco.putalpha(Image.fromarray(gordo))
    blanco.alpha_composite(lienzo)
    return blanco


def cuadrado(im):
    lado = max(im.size)
    c = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    c.alpha_composite(im, ((lado - im.width) // 2, lado - im.height))  # pegado abajo: hombros en el borde
    return c


def escena(ruta):
    im = Image.open(ruta).convert("RGB")
    f = max(1920 / im.width, 1080 / im.height)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
    x, y = (im.width - 1920) // 2, (im.height - 1080) // 2
    return im.crop((x, y, x + 1920, y + 1080))


def hoja(d, hechos, fondo):
    fuente = ImageFont.truetype("arialbd.ttf", 22)
    lado, cols = 300, 8
    por_hoja = cols * 5
    for h in range(0, len(hechos), por_hoja):
        trozo = hechos[h:h + por_hoja]
        filas = (len(trozo) + cols - 1) // cols
        lienzo = Image.new("RGB", (cols * lado, filas * (lado + 30)), fondo)
        dib = ImageDraw.Draw(lienzo)
        for k, (iid, f) in enumerate(trozo):
            im = Image.open(f).convert("RGBA")
            im.thumbnail((lado - 16, lado - 16))
            x, y = (k % cols) * lado, (k // cols) * (lado + 30)
            lienzo.paste(im, (x + (lado - im.width) // 2, y + (lado - im.height) // 2), im)
            dib.text((x + 6, y + lado + 2), iid[:26], fill=(0, 0, 0), font=fuente)
        salida = d / "montaje" / f"hoja_recortes_{h // por_hoja + 1}.jpg"
        salida.parent.mkdir(exist_ok=True)
        lienzo.save(salida, quality=85)
        print(f"  Hoja: {salida}")


def main():
    p = argumentos(__doc__)
    p.add_argument("--rehacer", action="store_true")
    p.add_argument("--hoja", action="store_true")
    a = p.parse_args()
    d = carpeta(a.proyecto)
    datos = leer_json(d / "imagenes.json")
    nums = leer_json(d / "numeros.json")
    dest = d / "publico" / "img"
    dest.mkdir(parents=True, exist_ok=True)
    avisos, hechos, medidas = [], [], {}
    # huella de cada original: la fecha no vale, las imágenes de Flow llegan con la hora del zip
    huellas_f = d / "montaje" / "huellas_recorte.json"
    huellas = json.loads(huellas_f.read_text(encoding="utf-8")) if huellas_f.exists() else {}
    for i in datos["imagenes"]:
        iid, tipo = i["id"], i["tipo"]
        if tipo == "foto":
            origen = d / "imagenes" / "fotos" / f"{iid}.jpg"
            origen = origen if origen.exists() else None
        else:
            origen = imagen_de(d / "imagenes", nums.get(iid, 0))
        salida = dest / (f"{iid}.jpg" if tipo in ("escena", "foto") else f"{iid}.png")
        if not origen:
            continue
        huella = [origen.stat().st_size, round(origen.stat().st_mtime)]
        if a.rehacer or not salida.exists() or huellas.get(iid) != huella:
            huellas[iid] = huella
            huellas_f.parent.mkdir(exist_ok=True)
            huellas_f.write_text(json.dumps(huellas), encoding="utf-8")
            if tipo == "escena":
                escena(origen).save(salida, quality=90)
            elif tipo == "foto":
                im = Image.open(origen).convert("RGB")
                im.thumbnail((1920, 1920))
                im.save(salida, quality=90)
            else:
                im, toca = quitar_verde(origen)
                if toca:
                    avisos.append(f"{iid}: la figura toca el borde de la imagen (puede salir cortada)")
                if not iid.startswith("mini_"):  # el busto de la miniatura va sin borde blanco y a tamaño completo
                    im = con_borde(im)
                if tipo == "retrato":
                    im = cuadrado(im)
                im.save(salida, optimize=True)
        with Image.open(salida) as im:
            medidas[salida.name] = [im.width, im.height]
        hechos.append((iid, salida))
    guardar_json(d / "publico" / "medidas.json", medidas)
    print(f"{len(hechos)} imágenes listas en {dest}")
    for x in avisos:
        print("  AVISO " + x)
    if a.hoja:
        hoja(d, hechos, (243, 231, 211))


if __name__ == "__main__":
    main()
