"""Miniatura por capas: recorta al piloto del verde, encaja el fondo para dejar cielo liso, dibuja la bandera y monta variantes.

python mini_capas.py --proyecto <P> --config <P>/mini_config.json

mini_config.json:
{
  "pilotos": {"a": "C:/.../piloto-01.jpeg", "b": "..."},      # piloto sobre verde (Flow)
  "fondos":  {"1": {"img": "C:/.../fondo-01.jpeg", "escala": 0.62, "dx": 120}},  # escala <1 encoge el coche a la esquina
  "bandera": [[170,21,27],[241,191,0],[170,21,27]],           # franjas horizontales (o "img": ruta a un png)
  "base": {"modelo":"piloto","pila":"CARLOS","nombre":"SAINZ","fechas":"1980 – 2026","x":880,"y":48,"letra":300,"zoom":1.0},
  "piloto_x": 450, "piloto_alto": 1035,
  "variantes": [["1","a","EL MATADOR"], ["1","b","EL MATADOR DEL DESIERTO"]]
}
Sale montaje/mini_N.jpg, mini_N.json y montaje/minis.jpg (todas juntas). Para la elegida: copia mini_N.json a publico/miniatura.json y montar.py --miniatura.
"""
import argparse, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
W, H = 1920, 1080

def verde(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    t = 1 - np.clip((g - np.maximum(r, b) - 25) / 90, 0, 1); a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
    q = Image.fromarray(np.dstack([a, t * 255]).clip(0, 255).astype('uint8'), 'RGBA')
    q.putalpha(q.split()[3].filter(ImageFilter.MinFilter(3)))
    return q.crop(q.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())

def encaja(src, dst, e=1.0, dx=0, R=300):
    """Encoge el fondo hacia la esquina inferior derecha y rellena arriba y a la izquierda sin costuras."""
    a = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
    if e >= 1: a.save(dst, quality=95); return
    q = a.resize((int(W * e), int(H * e)), Image.LANCZOS); x = W - q.width + dx; y = H - q.height
    o = Image.new('RGB', (W, H))
    c = q.crop((0, 4, q.width, 10)).resize((24, 1), Image.BOX).resize((q.width, y + 30), Image.BICUBIC); o.paste(c, (x, 0))
    o.paste(c.crop((0, 0, 40, c.height)).resize((x + R, c.height), Image.BICUBIC), (0, 0))
    o.paste(q.crop((0, 0, 80, q.height)).resize((x + R, q.height), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10)), (0, y))
    M = Image.new('L', q.size, 255); M.paste(Image.linear_gradient('L').resize((q.width, 30)), (0, 0))
    L = Image.new('L', q.size, 255); L.paste(Image.linear_gradient('L').rotate(90, expand=True).resize((R, q.height)), (0, 0))
    o.paste(q, (x, y), ImageChops.multiply(M, L)); o.save(dst, quality=95)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--proyecto', required=True); ap.add_argument('--config', required=True)
    a = ap.parse_args(); P = a.proyecto; c = json.load(open(a.config, encoding='utf8'))
    img = os.path.join(P, 'publico', 'img'); os.makedirs(img, exist_ok=True); os.makedirs(os.path.join(P, 'montaje'), exist_ok=True)
    pil = {}
    for k, ruta in c['pilotos'].items():
        p = verde(ruta); p.save(os.path.join(img, f'mini_piloto_{k}.png'))
        pil[k] = {'img': {'src': f'img/mini_piloto_{k}.png', 'w': p.width, 'h': p.height}, 'x': c.get('piloto_x', 370), 'alto': c.get('piloto_alto', 1035)}
    for k, f in c['fondos'].items():
        encaja(f['img'], os.path.join(img, f'mini_f{k}.jpg'), f.get('escala', 1.0), f.get('dx', 0))
    b = c.get('bandera')
    if isinstance(b, list):
        u = Image.new('RGB', (900, 600)); d = ImageDraw.Draw(u); h = 600 / len(b)
        for i, col in enumerate(b): d.rectangle((0, i * h, 900, (i + 1) * h), fill=tuple(col))
        u.save(os.path.join(img, 'bandera.png')); band = {'src': 'img/bandera.png', 'w': 900, 'h': 600}
    elif isinstance(b, dict):
        shutil.copy(b['img'], os.path.join(img, 'bandera.png')); w, h = Image.open(b['img']).size; band = {'src': 'img/bandera.png', 'w': w, 'h': h}
    else: band = None
    S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'montar.py'); salen = []
    for n, (f, k, fr) in enumerate(c['variantes'], 1):
        m = {**c['base'], 'fondo': {'src': f'img/mini_f{f}.jpg', 'w': W, 'h': H}, 'piloto': pil[k], 'frase': fr}
        if band: m['bandera'] = band
        json.dump(m, open(os.path.join(P, 'publico', 'miniatura.json'), 'w', encoding='utf8'), ensure_ascii=False)
        subprocess.run([sys.executable, S, '--proyecto', P, '--miniatura'], check=True, capture_output=True)
        o = os.path.join(P, 'montaje', f'mini_{n}.jpg'); shutil.copy(os.path.join(P, 'miniatura.jpg'), o)
        shutil.copy(os.path.join(P, 'publico', 'miniatura.json'), os.path.join(P, 'montaje', f'mini_{n}.json')); salen.append(o)
    ims = [Image.open(s) for s in salen]; cols = 2; filas = (len(ims) + 1) // 2
    t = Image.new('RGB', (cols * 1300 - 20, filas * 740 - 20), 'white')
    for i, x in enumerate(ims): t.paste(x, ((i % cols) * 1300, (i // cols) * 740))
    t.save(os.path.join(P, 'montaje', 'minis.jpg'), quality=88); print(os.path.join(P, 'montaje', 'minis.jpg'))

if __name__ == '__main__': main()
