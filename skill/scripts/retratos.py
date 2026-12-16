"""Retratos de los protagonistas: se generan PRIMERO y el usuario aprueba el parecido de cada uno antes de seguir.

  python retratos.py --proyecto <P> --hoja                      # hoja grande con nombre: montaje/hoja_retratos.jpg
  python retratos.py --proyecto <P> --rehacer ali,lennon        # aparta esos retratos para generarlos otra vez
  python retratos.py --proyecto <P> --rehacer ali --nota "more grey hair, thinner face, 1974 look"
  python retratos.py --proyecto <P> --aprobar todos             # o --aprobar ali,lennon
  python retratos.py --proyecto <P> --estado

Con --rehacer, la imagen vieja va a <P>/apartadas/ (no se pierde) y la nota se añade al «aspecto» del protagonista
en imagenes.json. Luego: imagenes.py --fase retratos + vigilante.py, y otra vez --hoja.
imagenes.py --fase resto se niega a arrancar si falta algún retrato por aprobar (retratos_aprobados.json):
así ninguna escena se hace con una cara que no se parece.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, fin, guardar_json, imagen_de, leer_json  # noqa: E402


def datos(d):
    img = leer_json(d / "imagenes.json")
    nums = leer_json(d / "numeros.json") if (d / "numeros.json").exists() else {}
    ret = {}
    for i in img["imagenes"]:
        if i["tipo"] == "retrato":
            p = i["prot"] if isinstance(i["prot"], str) else i["prot"][0]
            ret[p] = i["id"]
    return img, nums, ret


def aprobados(d):
    f = d / "retratos_aprobados.json"
    return leer_json(f) if f.exists() else {}


def hoja(d, img, nums, ret):
    ap = aprobados(d)
    fuente = ImageFont.truetype("arialbd.ttf", 30)
    peque = ImageFont.truetype("arialbd.ttf", 22)
    lado, cols = 420, 5
    lista = list(ret.items())
    filas = (len(lista) + cols - 1) // cols
    lienzo = Image.new("RGB", (cols * lado, filas * (lado + 80)), (243, 231, 211))
    dib = ImageDraw.Draw(lienzo)
    for k, (p, iid) in enumerate(lista):
        x, y = (k % cols) * lado, (k // cols) * (lado + 80)
        f = imagen_de(d / "imagenes", nums.get(iid, 0))
        if f:
            im = Image.open(f).convert("RGB")
            im.thumbnail((lado - 20, lado - 20))
            lienzo.paste(im, (x + (lado - im.width) // 2, y + 10))
        else:
            dib.text((x + 20, y + lado // 2), "SIN GENERAR", fill=(180, 0, 0), font=fuente)
        nombre = img["protagonistas"][p]["nombre"]
        estado = "APROBADO" if p in ap else "por aprobar"
        dib.text((x + 12, y + lado + 4), f"{nombre}", fill=(20, 20, 20), font=fuente)
        dib.text((x + 12, y + lado + 42), f"{p} · {estado}", fill=(0, 120, 0) if p in ap else (180, 60, 0), font=peque)
    salida = d / "montaje" / "hoja_retratos.jpg"
    salida.parent.mkdir(exist_ok=True)
    lienzo.save(salida, quality=90)
    print(f"Hoja: {salida}")


def main():
    p = argumentos(__doc__)
    p.add_argument("--hoja", action="store_true")
    p.add_argument("--rehacer", default="")
    p.add_argument("--nota", default="")
    p.add_argument("--aprobar", default="")
    p.add_argument("--estado", action="store_true")
    a = p.parse_args()
    d = carpeta(a.proyecto)
    img, nums, ret = datos(d)
    ap = aprobados(d)

    if a.rehacer:
        for pid in filter(None, a.rehacer.split(",")):
            if pid not in ret:
                fin(f"'{pid}' no tiene retrato en imagenes.json")
            f = imagen_de(d / "imagenes", nums.get(ret[pid], 0))
            if f:
                (d / "apartadas").mkdir(exist_ok=True)
                n = len(list((d / "apartadas").glob(f"{ret[pid]}_*"))) + 1
                shutil.move(str(f), d / "apartadas" / f"{ret[pid]}_{n}{f.suffix}")
            ap.pop(pid, None)
            if a.nota:
                prot = img["protagonistas"][pid]
                prot["aspecto"] = f"{prot['aspecto'].rstrip('. ')}. {a.nota}"
            print(f"  {pid}: apartado para rehacer{' (nota añadida al aspecto)' if a.nota else ''}")
        guardar_json(d / "imagenes.json", img)
        guardar_json(d / "retratos_aprobados.json", ap)
        print("Ahora: imagenes.py --fase retratos, vigilante.py y retratos.py --hoja")

    if a.aprobar:
        ids = list(ret) if a.aprobar == "todos" else [x for x in a.aprobar.split(",") if x]
        for pid in ids:
            if pid not in ret:
                fin(f"'{pid}' no tiene retrato")
            f = imagen_de(d / "imagenes", nums.get(ret[pid], 0))
            if not f:
                fin(f"'{pid}' aún no tiene imagen: no se puede aprobar")
            ap[pid] = f.name
        guardar_json(d / "retratos_aprobados.json", ap)

    if a.hoja:
        hoja(d, img, nums, ret)
    faltan = [x for x in ret if x not in ap]
    print(f"Retratos aprobados: {len(ret) - len(faltan)} de {len(ret)}." + (f" Por aprobar: {', '.join(faltan)}" if faltan else " Todo listo para la fase resto."))


if __name__ == "__main__":
    main()
