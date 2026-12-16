"""Prepara los lotes de Flow a partir de <P>/imagenes.json.

  python imagenes.py --proyecto <P> --fase retratos   # 1.º: retratos de los protagonistas (sirven de referencia)
  python imagenes.py --proyecto <P> --fase resto      # 2.º: pegatinas, objetos y escenas, con los retratos de referencia
  python imagenes.py --proyecto <P> --estado          # qué falta

imagenes.json:
{
 "protagonistas": {"lennon": {"nombre": "John Lennon", "anios": "1940 – 1980",
                               "aspecto": "thin man, long brown hair parted in the middle, round wire glasses, ..."}},
 "imagenes": [
   {"id": "lennon_retrato", "tipo": "retrato", "prot": "lennon", "prompt": "calm half smile"},
   {"id": "lennon_guitarra", "tipo": "pegatina", "prot": ["lennon"], "prompt": "John Lennon standing, playing an acoustic guitar"},
   {"id": "reloj", "tipo": "objeto", "prompt": "a round wall clock"},
   {"id": "dakota_noche", "tipo": "escena", "prot": ["lennon"], "prompt": "night, John Lennon walking under the arch of the Dakota building..."}
 ]
}
Épocas: un protagonista puede llevar "base": "hamilton" (mismo piloto con otra edad o equipo). Su retrato se genera después de
aprobar el de la base y usándolo de referencia. Su "nombre" tiene que ser distinto ("Kid Lewis Hamilton") y "cartel" es el nombre que se ve.
tipos: retrato (cara y hombros, 1:1) · pegatina (figura entera, 1:1) · objeto (cosa suelta, 1:1) · escena (16:9, con fondo)
Cada imagen recibe un número fijo (numeros.json) y se guarda como imagenes/NNNN.png.
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, config, fin, guardar_json, imagen_de, leer_json  # noqa: E402

FORMATO = {"retrato": "1:1", "pegatina": "1:1", "objeto": "1:1", "escena": "16:9"}


def alto_impacto(i):
    """Bustos (retratos), imágenes del gancho (construir_planos las marca) y las de la miniatura (mini_*)."""
    return i["tipo"] == "retrato" or bool(i.get("alto_impacto")) or i["id"].startswith("mini_")


def modelo_de(cfg, i):
    """Modelo de Flow para la imagen: el bueno (con límite diario) solo para lo de alto impacto."""
    return (cfg.get("modelo_alto_impacto") if alto_impacto(i) else None) or cfg.get("modelo_imagen") or ""


def cargar(d):
    datos = leer_json(d / "imagenes.json")
    prots = datos.get("protagonistas", {})
    imgs = [i for i in datos.get("imagenes", []) if i.get("tipo") != "foto"]  # las fotos reales van por fotos.py
    ids = [i["id"] for i in imgs]
    dup = {x for x in ids if ids.count(x) > 1}
    if dup:
        fin(f"ids repetidos en imagenes.json: {', '.join(sorted(dup))}")
    for i in imgs:
        if i.get("tipo") not in FORMATO:
            fin(f"{i['id']}: tipo '{i.get('tipo')}' desconocido (retrato, pegatina, objeto, escena)")
        for p in lista_prots(i):
            if p not in prots:
                fin(f"{i['id']}: el protagonista '{p}' no está en 'protagonistas'")
    return prots, imgs


def lista_prots(i):
    p = i.get("prot") or []
    return [p] if isinstance(p, str) else list(p)


def numeros(d, imgs):
    f = d / "numeros.json"
    nums = leer_json(f) if f.exists() else {}
    sig = max(nums.values(), default=0) + 1
    for i in imgs:
        if i["id"] not in nums:
            nums[i["id"]] = sig
            sig += 1
    guardar_json(f, nums)
    return nums


# Posturas escritas en el aspecto (valen para el retrato). En otra imagen se suman a la acción y salen tres brazos.
POSTURA = re.compile(r",?\s*(?:with\s+)?(?:(?:both\s+)?hands on (?:his |her |the )?hips|(?:both\s+)?arms (?:crossed|folded)|"
                     r"(?:both\s+)?(?:fists?|arms?|hands?) (?:raised|clenched)[^,;]*)", re.I)
ANATOMIA = (" Every person has exactly two arms, two hands and two legs, correct natural anatomy, no extra or duplicated limbs,"
            " no floating objects; follow the pose described here, not the pose of the reference image.")


def prompt_de(cfg, prots, i):
    tipo = i["tipo"]
    quien = "; ".join(f"{prots[p]['nombre']}: {prots[p]['aspecto'] if tipo == 'retrato' else POSTURA.sub('', prots[p]['aspecto'])}" for p in lista_prots(i))
    if tipo == "retrato":
        p = prots[lista_prots(i)[0]]
        ref = " Use the reference photo only for his real face likeness (face shape, hair, eyes, smile); redraw it in the cartoon style, no photo realism, no logos or text from the photo." if p.get("foto_ref") else (
            " The reference image is this same person in the same cartoon style: keep exactly the same face, skin tone and line style, changing only the age, hair and clothes described here." if p.get("base") else "")
        return f"Caricature of {p['nombre']} ({p['aspecto']}). {i.get('prompt', '')}.{ref} {cfg['estilo_retrato']}"
    estilo = {"escena": cfg["estilo_escena"], "objeto": cfg.get("estilo_objeto", cfg["estilo_pegatina"])}.get(tipo, cfg["estilo_pegatina"])
    extra = f" Characters: {quien}.{ANATOMIA}" if quien else ""
    return f"{i['prompt'].rstrip('.')}.{extra} {estilo}"


def main():
    p = argumentos(__doc__)
    p.add_argument("--fase", choices=["retratos", "resto"])
    p.add_argument("--estado", action="store_true")
    a = p.parse_args()
    d, cfg = carpeta(a.proyecto), config()
    prots, imgs = cargar(d)
    nums = numeros(d, imgs)
    dir_img = d / "imagenes"
    faltan = [i for i in imgs if not imagen_de(dir_img, nums[i["id"]])]
    print(f"{len(imgs)} imágenes en imagenes.json, {len(imgs) - len(faltan)} hechas, {len(faltan)} por hacer.")
    if a.estado or not a.fase:
        por_tipo = {}
        for i in faltan:
            por_tipo[i["tipo"]] = por_tipo.get(i["tipo"], 0) + 1
        print("Faltan: " + (", ".join(f"{k} {v}" for k, v in por_tipo.items()) or "ninguna"))
        return

    retrato_de = {lista_prots(i)[0]: i for i in imgs if i["tipo"] == "retrato"}
    if a.fase == "retratos":
        elegidas = [i for i in faltan if i["tipo"] == "retrato"]
        ap = leer_json(d / "retratos_aprobados.json") if (d / "retratos_aprobados.json").exists() else {}
        for i in elegidas:
            b = prots[lista_prots(i)[0]].get("base")
            if b and b not in retrato_de:
                fin(f"{i['id']}: la base '{b}' no tiene retrato en imagenes.json")
        espera = [i for i in elegidas if prots[lista_prots(i)[0]].get("base") and prots[lista_prots(i)[0]]["base"] not in ap]
        elegidas = [i for i in elegidas if i not in espera]
        if espera:
            print(f"Épocas que esperan a que se apruebe su busto base: {', '.join(i['id'] for i in espera)}. Luego repite --fase retratos.")
    else:
        sin = [p for p in prots if p not in retrato_de or not imagen_de(dir_img, nums[retrato_de[p]["id"]])]
        if sin:
            fin(f"Faltan los retratos de: {', '.join(sin)}. Haz antes la fase 'retratos'.")
        # El usuario aprueba el parecido de cada cara antes de generar nada más (retratos.py --aprobar)
        ap = leer_json(d / "retratos_aprobados.json") if (d / "retratos_aprobados.json").exists() else {}
        pendientes = [p for p in prots if ap.get(p) != imagen_de(dir_img, nums[retrato_de[p]["id"]]).name]
        if pendientes:
            fin(f"Retratos sin aprobar (o cambiados después de aprobarlos): {', '.join(pendientes)}. "
                f"Enséñale al usuario la hoja (retratos.py --hoja) y apruébalos con retratos.py --aprobar.")
        elegidas = [i for i in faltan if i["tipo"] != "retrato"]

    dir_lotes = d / "lotes"
    dir_lotes.mkdir(exist_ok=True)
    for f in dir_lotes.glob("lote_*.json"):
        f.unlink()  # se rehacen con lo que falta
    tam = int(cfg.get("imagenes_por_lote", 20))
    # Agrupa por formato y por protagonista principal, para que cada lote lleve pocas referencias
    grupos = {}
    for i in elegidas:
        clave = (FORMATO[i["tipo"]], modelo_de(cfg, i), (lista_prots(i) or ["_"])[0])
        grupos.setdefault(clave, []).append(i)
    lotes, actual, formato_actual, modelo_actual = [], [], None, None
    for (formato, modelo, _), lista in sorted(grupos.items(), key=lambda kv: (kv[0][1] == (cfg.get("modelo_imagen") or ""), kv[0][0], min(nums[x["id"]] for x in kv[1]))):
        for i in lista:
            refs = {r for x in actual + [i] for r in lista_prots(x)} if a.fase == "resto" else set()
            if actual and (formato != formato_actual or modelo != modelo_actual or len(actual) >= tam or len(refs) > 8):
                lotes.append((formato_actual, modelo_actual, actual))
                actual = []
            actual.append(i)
            formato_actual, modelo_actual = formato, modelo
    if actual:
        lotes.append((formato_actual, modelo_actual, actual))

    for k, (formato, modelo, lista) in enumerate(lotes, 1):
        lote = {"formato": formato, "modelo": modelo, "numeros": [nums[i["id"]] for i in lista], "ids": [i["id"] for i in lista],
                "escenas": [prompt_de(cfg, prots, i) for i in lista]}
        if a.fase == "resto":
            usados = sorted({r for i in lista for r in lista_prots(i)})
            if usados:
                lote["referencias"] = [{"image": str(imagen_de(dir_img, nums[retrato_de[r]["id"]])), "name": prots[r]["nombre"][:40]} for r in usados]
                lote["referencias_por_escena"] = [[prots[r]["nombre"][:40] for r in lista_prots(i)] for i in lista]
        if a.fase == "retratos":
            # Foto real del protagonista (aspecto "foto_ref", ruta relativa a <P>): Flow la usa de referencia de la cara
            # ... y las épocas del piloto («base»), el busto ya aprobado
            def ref(r):
                if prots[r].get("foto_ref"):
                    return str((d / prots[r]["foto_ref"]).resolve())
                return str(imagen_de(dir_img, nums[retrato_de[prots[r]["base"]]["id"]])) if prots[r].get("base") else None
            con = [lista_prots(i)[0] for i in lista if ref(lista_prots(i)[0])]
            if con:
                lote["referencias"] = [{"image": ref(r), "name": prots[r]["nombre"][:40]} for r in con]
                lote["referencias_por_escena"] = [[prots[lista_prots(i)[0]]["nombre"][:40]] if ref(lista_prots(i)[0]) else [] for i in lista]
        guardar_json(dir_lotes / f"lote_{k:03d}.json", lote)
    altas = sum(1 for i in elegidas if alto_impacto(i))
    if altas and cfg.get("modelo_alto_impacto"):
        print(f"{altas} de alto impacto (gancho, bustos, miniatura) van con {cfg['modelo_alto_impacto']}; límite ~{cfg.get('limite_diario_alto_impacto', 150)}/día.")
    print(f"{len(lotes)} lotes para la fase '{a.fase}' ({len(elegidas)} imágenes). Siguiente: python vigilante.py --proyecto {d}")


if __name__ == "__main__":
    main()
