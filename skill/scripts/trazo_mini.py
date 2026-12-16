"""Trazo blanco nítido para el busto de la miniatura.

  python trazo_mini.py <busto sin borde.png> <salida.png> [--alto 980] [--grosor 11]

--alto: píxeles de alto con los que sale el busto en la miniatura de 1920x1080 (1080 - centroTop + centroSobra).
--grosor: px del trazo a 1920 (11 = 7 px a 1280). El PNG debe venir a tamaño completo, sin ampliarlo después.
"""
import argparse

import cv2
import numpy as np
from PIL import Image


def trazo(im, alto=980, grosor=11):
    esc = alto / im.height
    g = grosor / esc
    pad = round(g) + 6
    lienzo = Image.new("RGBA", (im.width + 2 * pad, im.height + pad), (0, 0, 0, 0))
    lienzo.paste(im, (pad, pad))
    m = (np.array(lienzo.split()[3]) > 127).astype(np.uint8)
    m = cv2.copyMakeBorder(m, 60, 60, 60, 60, cv2.BORDER_REPLICATE)
    # une mechones sueltos para que el contorno quede limpio
    c = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    d = cv2.distanceTransform(1 - c, cv2.DIST_L2, 5)
    d = np.where(d > g * .5, cv2.GaussianBlur(d, (0, 0), 5), d)  # suaviza la curva, no el borde
    a = np.clip((g - d) * esc + .5, 0, 1)[60:-60, 60:-60]
    b = Image.new("RGBA", lienzo.size, (255, 255, 255, 0))
    b.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    b.alpha_composite(lienzo)
    return b


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("busto")
    p.add_argument("salida")
    p.add_argument("--alto", type=float, default=980)
    p.add_argument("--grosor", type=float, default=11)
    a = p.parse_args()
    r = trazo(Image.open(a.busto).convert("RGBA"), a.alto, a.grosor)
    r.save(a.salida)
    print(a.salida, r.size)
