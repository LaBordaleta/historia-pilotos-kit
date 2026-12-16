"""Añade gráficos a planos.txt a partir de un parche, sin reescribir el plan a mano.

  python enriquecer.py <P> <parche.txt>

Parche (una línea por cambio; N = número de plano, contando los '@' de planos.txt desde 1):
  N R <texto> | <en> | <estilo>      añade un rótulo al plano (en vacío = al empezar)
  N C|A|X <x> <y> [r] | <texto> | <en>   añade una marca (círculo, flecha, cruz)
  N ++ <img> <tipo> | <en> | | <opts>  añade un elemento ya existente (tipo r) al plano
  N +<img> <opts>                     añade opciones al elemento <img> del plano (n=, t=, f=, ...)
  NOMBRE <img> = <Nombre>             nombre de la persona de esa imagen (cartel automático)
Las líneas que ya estén en planos.txt no se duplican.
"""
import json
import sys
from pathlib import Path

P = Path(sys.argv[1])
parche = Path(sys.argv[2]).read_text(encoding="utf-8").splitlines()
lineas = (P / "planos.txt").read_text(encoding="utf-8").splitlines()

# índice: plano N → (línea del '@', última línea del plano)
inicio = [i for i, l in enumerate(lineas) if l.startswith("@")]
def rango(n):
    a = inicio[n - 1]
    b = inicio[n] if n < len(inicio) else len(lineas)
    while b - 1 > a and (not lineas[b - 1].strip() or lineas[b - 1].startswith("==")):
        b -= 1
    return a, b

nombres, extra = {}, {}
for l in parche:
    l = l.strip()
    if not l or l.startswith("#"):
        continue
    if l.startswith("NOMBRE "):
        img, _, nom = l[7:].partition("=")
        nombres[img.strip()] = nom.strip()
        continue
    n, _, resto = l.partition(" ")
    extra.setdefault(int(n), []).append(resto.strip())

# de abajo arriba para no mover los índices
for n in sorted(extra, reverse=True):
    a, b = rango(n)
    nuevas = []
    for cmd in extra[n]:
        if cmd.startswith("++"):  # elemento nuevo: "++ img tipo | en | prompt | opts"
            nuevas.append("+ " + cmd[2:].strip())
        elif cmd.startswith("+"):
            img, _, opts = cmd[1:].partition(" ")
            for i in range(a, b):
                if lineas[i].startswith("+ ") and lineas[i][2:].split()[0] == img:
                    partes = [x.strip() for x in lineas[i][2:].split("|")]
                    while len(partes) < 4:
                        partes.append("")
                    previas = [o.strip() for o in partes[3].split(",") if o.strip()]
                    nuevas_o = [o.strip() for o in opts.split(",") if o.strip() and o.strip() not in previas]
                    partes[3] = ", ".join(previas + nuevas_o)
                    lineas[i] = "+ " + " | ".join(partes)
                    break
            else:
                print(f"plano {n}: no está el elemento {img}")
        elif cmd not in lineas[a:b]:
            nuevas.append(cmd)
    lineas[b:b] = nuevas

(P / "planos.txt").write_text("\n".join(lineas) + "\n", encoding="utf-8")
if nombres:
    f = P / "imagenes.json"
    d = json.loads(f.read_text(encoding="utf-8"))
    for i in d["imagenes"]:
        if i["id"] in nombres:
            i["nombre"] = nombres[i["id"]]
    f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{sum(len(v) for v in extra.values())} cambios en {len(extra)} planos; {len(nombres)} nombres")
