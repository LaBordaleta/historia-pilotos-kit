"""Convierte un plan compacto de planos (planos.txt) en escenas/*.json, imagenes.json y mapas.json de un vídeo.

  python construir_planos.py <P>            # lee <P>/planos.txt, comprueba anclajes contra <P>/guion.md y escribe

Formato de planos.txt (una orden por línea; '#' al principio de línea = comentario):
  == <id_capitulo | gancho | suscribir | cierre>  empieza un bloque (en el orden del guion)
  @ <frase>                                    plano nuevo, anclado a las primeras palabras de esa frase
  G [foco]                                     plano de galería (foco = id del protagonista; vacío = sin foco)
  E <img> <mov> | <prompt>                     plano de escena a pantalla completa (img nueva de tipo escena)
  E <img> <mov>                                escena ya definida (o foto)
  M <mapa> | <texto del punto> | <en>          plano de mapa (mapa definido con MAPA)
  P                                            plano de pegatinas (los elementos van con '+')
  + <img> <tipo> | <en> | <prompt> | <opts>    elemento (tipo: p pegatina, o objeto, e escena-tarjeta, f foto, r ya existe)
                                               opts separadas por coma: s (sonido), k=palabra (sacudida), a=alto,
                                               sale=palabra, x=, y=, voltear, centro,
                                               n=Nombre (cartel con el nombre; n=no lo quita), t=texto[~palabra] (pastilla encima),
                                               f=texto[~palabra] (flecha que la señala desde un lado con ese texto)
  C <x> <y> [r] | <texto> | <en>               círculo dibujado alrededor de (x, y) en fracciones 0-1 del cuadro
  A <x> <y> | <texto> | <en>                   flecha que señala (x, y)
  X <x> <y> | <texto> | <en>                   cruz sobre (x, y)
  F <grande> | <peque> | <en>                  hoja de calendario
  R <texto> | <en> | <estilo>                  rótulo (cartel, cifra, cita, dato = franja abajo a la izquierda)
  S <clic> | <campana> | <titular>             pausa de suscripción a mitad de vídeo (bloque «== suscribir»): botón animado,
                                               el cursor lo pulsa en la palabra <clic> y toca la campana en <campana>
  B <en> | <izq|der>                           botón pequeño de like y suscríbete en una esquina de abajo, encima de los planos (5,5 s). Uno por
                                               vídeo, hacia la mitad del capítulo 1; <en> vacío = al empezar el plano; der si no se dice
  K                                            semáforo que abre el capítulo (título, años y color salen de capitulos.json)
  Z <id>                                       gráfico de carreras a pantalla completa, definido en graficos.json (references/graficos.md)
  L <equipo> | <en> | <opts>                   logo real de una escudería (PILOTOS/logos) como tarjeta, en un plano P o E; opts: x=, y=, a=, sale=
  FX <capa> [<capa>]                           ambiente encima de la imagen: lluvia, humo, velocidad, confeti, chispas, flashes, recuerdo
  V <clips/archivo.mp4>                        en un plano E: clip animado en vez de la imagen fija
  T <palabra> | <palabra>                      en un plano E: golpe de cámara en esas palabras (choques, adelantamientos)
  MAPA <id> <lat> <lon> <zoom> <niveles>       define un mapa
  FOTO <id> | <buscar> | <buscar2>             define una foto de Commons
"""
import json
import re
import sys
import unicodedata
from pathlib import Path


FX = ("lluvia", "humo", "velocidad", "confeti", "chispas", "flashes", "recuerdo")


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ ]+", " ", t).split()


def quienes(prompt, prots):
    """Personas nombradas en el prompt. Manda el nombre más largo: «Kid Lewis Hamilton» no cuenta además como «Lewis Hamilton»."""
    resto, res = prompt.lower(), []
    for k, v in sorted(prots.items(), key=lambda kv: -len(kv[1]["nombre"])):
        n = v["nombre"].lower()
        if n in resto:
            res.append(k)
            resto = resto.replace(n, " ")
    return [k for k in prots if k in res]


def main():
    P = Path(sys.argv[1])
    lineas = (P / "planos.txt").read_text(encoding="utf-8").splitlines()
    datos = json.loads((P / "imagenes.json").read_text(encoding="utf-8"))
    prots = datos["protagonistas"]
    imgs = {i["id"]: i for i in datos["imagenes"]}
    orden_imgs = [i["id"] for i in datos["imagenes"]]
    mapas = json.loads((P / "mapas.json").read_text(encoding="utf-8")) if (P / "mapas.json").exists() else {}

    guion = (P / "guion.md").read_text(encoding="utf-8")
    bloques = re.split(r"^## .*$", guion, flags=re.M)[1:]
    titulos = re.findall(r"^## (.*)$", guion, flags=re.M)

    def nueva(iid, tipo, prompt):
        # Las imágenes del gancho son de alto impacto: imagenes.py las manda a Flow con config.modelo_alto_impacto
        en_gancho = bool(actual) and actual["id"] == "gancho"
        if iid in imgs:
            if en_gancho and imgs[iid].get("tipo") != "foto":
                imgs[iid]["alto_impacto"] = True
            # Si se ha cambiado el prompt en planos.txt, manda el nuevo (sirve para la próxima vez que se genere)
            if prompt and prompt != imgs[iid].get("prompt") and imgs[iid].get("tipo") not in ("foto", "retrato"):
                imgs[iid]["prompt"] = prompt
                quien = quienes(prompt, prots)
                if quien:
                    imgs[iid]["prot"] = quien
                else:
                    imgs[iid].pop("prot", None)
            return
        if not prompt:
            sys.exit(f"Imagen '{iid}' sin prompt y no definida antes")
        quien = quienes(prompt, prots)
        d = {"id": iid, "tipo": tipo, "prompt": prompt}
        if quien:
            d["prot"] = quien
        if en_gancho:
            d["alto_impacto"] = True
        imgs[iid] = d
        orden_imgs.append(iid)

    TIPOS = {"p": "pegatina", "o": "objeto", "e": "escena", "f": "foto"}
    bloques_out, actual, plano = [], None, None
    errores = []
    for n, l in enumerate(lineas, 1):
        l = l.rstrip()
        if not l.strip() or l.lstrip().startswith("#"):
            continue
        if l.startswith("MAPA "):
            _, i, la, lo, z, nv = l.split()
            mapas[i] = {"centro": [float(la), float(lo)], "zoom": int(z), "niveles": int(nv)}
            continue
        if l.startswith("FOTO "):
            parts = [x.strip() for x in l[5:].split("|")]
            if parts[0] not in imgs:
                imgs[parts[0]] = {"id": parts[0], "tipo": "foto", "buscar": parts[1], "buscar2": parts[2] if len(parts) > 2 else parts[1]}
                orden_imgs.append(parts[0])
            else:
                imgs[parts[0]].update(buscar=parts[1], buscar2=parts[2] if len(parts) > 2 else parts[1])
            continue
        if l.startswith("=="):
            cid = l[2:].strip()
            actual = {"id": cid, "capitulo": None if cid in ("gancho", "presentacion", "cierre", "suscribir") else cid, "planos": []}
            bloques_out.append(actual)
            continue
        if l.startswith("@"):
            plano = {"frase": l[1:].strip()}
            actual["planos"].append(plano)
            continue
        cmd, _, resto = l.partition(" ")
        resto = resto.strip()
        if cmd == "G":
            plano.update({"tipo": "galeria", "foco": resto or None})
        elif cmd == "E":
            cab, _, prompt = resto.partition("|")
            img, mov = (cab.split() + ["acerca"])[:2]
            nueva(img, "escena", prompt.strip())
            plano.update({"tipo": "escena", "img": img, "mov": mov})
        elif cmd == "M":
            parts = [x.strip() for x in resto.split("|")]
            plano.update({"tipo": "mapa", "mapa": parts[0]})
            if len(parts) > 1 and parts[1]:
                pt = {"texto": parts[1]}
                if len(parts) > 2 and parts[2]:
                    pt["en"] = parts[2]
                plano["puntos"] = [pt]
        elif cmd == "K":
            plano["tipo"] = "capitulo"
        elif cmd == "Z":
            plano.update({"tipo": "grafico", "grafico": resto})
        elif cmd == "FX":
            malos = [v for v in resto.split() if v not in FX]
            if malos:
                errores.append(f"línea {n}: FX desconocido {malos} ({', '.join(FX)})")
            plano["fx"] = resto.split()
        elif cmd == "L":
            parts = [x.strip() for x in resto.split("|")] + ["", ""]
            el = {"equipo": parts[0]}
            if parts[1]:
                el["en"] = parts[1]
            for o in [x.strip() for x in parts[2].split(",") if x.strip()]:
                k, _, v = o.partition("=")
                el[{"a": "alto"}.get(k, k)] = v if k == "sale" else int(v)
            plano.setdefault("elementos", []).append(el)
            plano.setdefault("tipo", "pegatinas")
        elif cmd == "V":
            plano["video"] = resto
        elif cmd == "T":
            plano["golpes"] = [v.strip() for v in resto.split("|") if v.strip()]
        elif cmd == "P":
            plano["tipo"] = "pegatinas"
        elif cmd == "+":
            parts = [x.strip() for x in resto.split("|")]
            img, t = parts[0].split()
            en = parts[1] if len(parts) > 1 else ""
            prompt = parts[2] if len(parts) > 2 else ""
            opts = parts[3] if len(parts) > 3 else ""
            if t != "r":
                nueva(img, TIPOS[t], prompt)
            el = {"img": img}
            if en:
                el["en"] = en
            tipo_img = imgs.get(img, {}).get("tipo", "retrato")
            if tipo_img in ("objeto", "escena", "foto"):
                el["ancla"] = "centro"
                el["alto"] = 400 if tipo_img != "objeto" else 360
            for o in [x.strip() for x in opts.split(",") if x.strip()]:
                k, _, v = o.partition("=")
                if k == "s":
                    el["sonido"] = True
                elif k == "k":
                    el["sacudida"] = v
                elif k == "a":
                    el["alto"] = int(v)
                elif k == "sale":
                    el["sale"] = v
                elif k in ("x", "y"):
                    el[k] = int(v)
                elif k == "voltear":
                    el["voltear"] = True
                elif k == "centro":
                    el["ancla"] = "centro"
                elif k == "n":
                    el["nombre"] = False if v == "no" else v
                elif k in ("t", "f"):
                    txt, _, a = v.partition("~")
                    d = {"texto": txt.strip()}
                    if a.strip():
                        d["en"] = a.strip()
                    el["rotulo" if k == "t" else "senal"] = d
            plano.setdefault("elementos", []).append(el)
            plano.setdefault("tipo", "pegatinas")
        elif cmd in ("C", "A", "X"):
            parts = [x.strip() for x in resto.split("|")]
            nums = [float(v) for v in parts[0].split()]
            m = {"tipo": {"C": "circulo", "A": "flecha", "X": "cruz"}[cmd], "x": nums[0], "y": nums[1]}
            if len(nums) > 2:
                m["r"] = nums[2]
            if len(parts) > 1 and parts[1]:
                m["texto"] = parts[1]
            if len(parts) > 2 and parts[2]:
                m["en"] = parts[2]
            plano.setdefault("marcas", []).append(m)
        elif cmd == "S":
            parts = [x.strip() for x in resto.split("|")] + ["", "", ""]
            plano.update({"tipo": "suscribir", "cabecera": False})
            for clave, v in zip(("clic", "campana", "titular"), parts[:3]):
                if v:
                    plano[clave] = v
        elif cmd == "B":
            parts = [x.strip() for x in resto.split("|")] + [""]
            plano["boton"] = {"lado": parts[1] or "der", **({"en": parts[0]} if parts[0] else {})}
        elif cmd == "F":
            g, p, e = [x.strip() for x in resto.split("|")]
            plano["fecha"] = {"grande": g, "peque": p, "en": e}
        elif cmd == "R":
            parts = [x.strip() for x in resto.split("|")]
            r = {"texto": parts[0], "estilo": parts[2] if len(parts) > 2 and parts[2] else "cartel"}
            if len(parts) > 1 and parts[1]:
                r["en"] = parts[1]
            if r["estilo"] == "cifra":
                r.update({"x": 960, "y": 200})
            if len(parts) > 3 and parts[3]:  # R texto | en | estilo | x,y  (para no tapar una cara)
                r["x"], r["y"] = (int(v) for v in parts[3].split(","))
            plano.setdefault("rotulos", []).append(r)
        else:
            errores.append(f"línea {n}: orden desconocida '{cmd}'")

    # Comprobación de anclajes contra el guion (frases en orden dentro de su bloque; 'en' dentro del bloque)
    if len(bloques_out) != len(bloques):
        errores.append(f"El guion tiene {len(bloques)} bloques ({titulos}) y planos.txt {len(bloques_out)}")
    for b, texto in zip(bloques_out, bloques):
        pal = norm(texto)
        pos = 0
        for pl in b["planos"]:
            f = norm(pl["frase"])
            hallado = -1
            for i in range(pos, len(pal) - len(f) + 1):
                if pal[i:i + len(f)] == f:
                    hallado = i
                    break
            if hallado < 0:
                errores.append(f"[{b['id']}] frase no encontrada tras la anterior: «{pl['frase']}»")
                continue
            pos = hallado
            subs = [el[k] for el in pl.get("elementos", []) for k in ("rotulo", "senal") if isinstance(el.get(k), dict)]
            for el in [pl] + pl.get("elementos", []) + pl.get("rotulos", []) + pl.get("marcas", []) + ([pl["boton"]] if "boton" in pl else []) + subs + ([pl["fecha"]] if "fecha" in pl else []):
                for campo in ("en", "sale", "sacudida", "clic", "campana"):
                    v = el.get(campo)
                    if isinstance(v, str) and v:
                        w = norm(v)
                        if not any(pal[i:i + len(w)] == w for i in range(hallado, len(pal))):
                            errores.append(f"[{b['id']}] '{campo}: {v}' no aparece tras «{pl['frase']}»")
            pl.setdefault("tipo", "pegatinas")
    if errores:
        print("\n".join(errores))
        sys.exit(1)

    esc = P / "escenas"
    esc.mkdir(exist_ok=True)
    for f in esc.glob("*.json"):
        f.unlink()
    for k, b in enumerate(bloques_out):
        (esc / f"{k:02d}_{b['id']}.json").write_text(json.dumps({"capitulo": b["capitulo"], "planos": b["planos"]}, ensure_ascii=False, indent=1), encoding="utf-8")
    datos["imagenes"] = [imgs[i] for i in orden_imgs]
    (P / "imagenes.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    (P / "mapas.json").write_text(json.dumps(mapas, ensure_ascii=False, indent=1), encoding="utf-8")
    from collections import Counter
    c = Counter(i["tipo"] for i in imgs.values())
    print(f"{len(bloques_out)} bloques, {sum(len(b['planos']) for b in bloques_out)} planos. Imágenes: {dict(c)}. Mapas: {len(mapas)}")


if __name__ == "__main__":
    main()
