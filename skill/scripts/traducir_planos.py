"""Traduce planos.txt de un vídeo a otro idioma (versiones en inglés, etc.).

  python traducir_planos.py --proyecto <P> --extraer   # montaje/planos_es.txt (copia) + montaje/trad_es.tsv (id<TAB>texto)
  (traduce: montaje/trad_en.txt con líneas «id ::: texto traducido», mismos ids; lo que no se traduce se omite)
  python traducir_planos.py --proyecto <P> --aplicar   # reescribe planos.txt desde planos_es.txt + trad_en.txt

Campos: anclas «@», textos de R/C/A/X/F/M, el «en» de cada «+ img» (ancla), y las opciones t=, f=, k=.
Las anclas deben ser palabras EXACTAS de la nueva voz (palabras.json): tradúcelas mirando el guion traducido.
"""
import argparse, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")


def campos(L):
    out = []
    for i, l in enumerate(L):
        if l.startswith("@ "):
            out.append((f"{i}.@", l[2:]))
        elif l[:2] in ("R ", "C ", "A ", "X ", "F ", "M ", "S "):
            head, _, rest = l.partition(" ")
            p = [x.strip() for x in rest.split("|")]
            for k in ([0, 1] if head == "R" else [0, 1, 2] if head == "S" else [1, 2]):
                if k < len(p) and p[k]:
                    out.append((f"{i}.{k}", p[k]))
        elif l.startswith("+ "):
            p = [x.strip() for x in l[2:].split("|")]
            if len(p) > 1 and p[1]:
                out.append((f"{i}.1", p[1]))
            if len(p) > 3:
                for k, x in enumerate(s.strip() for s in p[3].split(",")):
                    if x[:2] in ("t=", "f=", "k="):
                        out.append((f"{i}.o{k}", x))
    return out


def aplicar(L, trad):
    L = list(L)
    for ident, nuevo in trad.items():
        i, _, campo = ident.partition(".")
        i = int(i)
        l = L[i]
        if campo == "@":
            L[i] = "@ " + nuevo
        elif campo.startswith("o"):
            p = [x.strip() for x in l[2:].split("|")]
            o = [s.strip() for s in p[3].split(",")]
            o[int(campo[1:])] = nuevo
            p[3] = ", ".join(o)
            L[i] = "+ " + " | ".join(p)
        elif campo.isdigit():
            head, _, rest = l.partition(" ")
            p = [x.strip() for x in rest.split("|")]
            p[int(campo)] = nuevo
            L[i] = head + " " + " | ".join(p)
    return L


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--proyecto", required=True)
    ap.add_argument("--extraer", action="store_true")
    ap.add_argument("--aplicar", action="store_true")
    ap.add_argument("--trad", default="montaje/trad_en.txt")
    a = ap.parse_args()
    d = Path(a.proyecto)
    (d / "montaje").mkdir(exist_ok=True)
    orig = d / "montaje" / "planos_es.txt"
    if a.extraer:
        if not orig.exists():
            orig.write_text((d / "planos.txt").read_text(encoding="utf-8"), encoding="utf-8")
        L = orig.read_text(encoding="utf-8").splitlines()
        c = campos(L)
        (d / "montaje" / "trad_es.tsv").write_text("".join(f"{x}\t{y}\n" for x, y in c), encoding="utf-8")
        print(f"{len(c)} textos en montaje/trad_es.tsv")
    if a.aplicar:
        L = orig.read_text(encoding="utf-8").splitlines()
        trad = {}
        for l in (d / a.trad).read_text(encoding="utf-8").splitlines():
            if " ::: " in l:
                k, _, v = l.partition(" ::: ")
                trad[k.strip()] = v.strip()
        (d / "planos.txt").write_text("\n".join(aplicar(L, trad)) + "\n", encoding="utf-8")
        print(f"planos.txt: {len(trad)} textos traducidos")
