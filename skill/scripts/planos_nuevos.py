"""Planos que nacen con cada vídeo: se crean, se prueban, se guardan y quedan para los siguientes.

  python planos_nuevos.py --lista                                    # los que ya hay, para qué sirve cada uno y en qué vídeo nació
  python planos_nuevos.py --balance --proyecto <P>                   # qué planos repite este vídeo respecto a los anteriores y cuáles no se han usado nunca
  python planos_nuevos.py --crear <id> --para "la voz cuenta…" [--proyecto <P>]   # esqueleto: motor/src/nuevos/<Componente>.tsx y su ficha en nuevos.json
  python planos_nuevos.py --probar <id> [<id>…]                      # compila y saca 6 fotogramas de su «ejemplo»: mira la hoja
  python planos_nuevos.py --cerrar <id> --proyecto <P> --aprendido "qué funcionó y qué no"   # lo da por bueno y reescribe references/planos_nuevos.md

Ficha (motor/src/nuevos/nuevos.json): componente, para, campos {campo: explicación}, obligatorios, listas {campo: sonido de cada pieza}, momentos {campo: fracción del plano por defecto},
sonidos {momento: sonido}, color_en [piezas que necesitan color; «.» es el propio gráfico], cabecera (true = deja ver la cabecera del capítulo), se_mueve (true = movimiento continuo), categorias, ejemplo.
"""
import argparse
import datetime
import json
import re
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import SKILL, carpeta, config, fin, guardar_json, leer_json  # noqa: E402

ESQUELETO = '''// {para}
import React from 'react';
import {{AbsoluteFill}} from 'remotion';
import {{Fondo, H, LETRA, TITULAR, W, muelle, suave, useTema}} from '../comun';
import {{Cara, Escudo, ORO, Titulo, cabe}} from '../Piezas';
import {{Img, PlanoBase}} from '../tipos';

type P = PlanoBase & {{titulo?: string; color?: string; logo?: Img; piezas: {{texto: string; entra: number}}[]}};

// f = fotograma desde que empieza el plano (30 por segundo). Nada de azar ni de fechas: solo f.
const {comp}: React.FC<{{p: P; f: number}}> = ({{p, f}}) => {{
  const t = useTema();
  return (
    <AbsoluteFill style={{{{overflow: 'hidden'}}}}>
      <Fondo />
      <Titulo texto={{p.titulo}} f={{f}} />
      {{p.piezas.map((x, i) => <div key={{i}} style={{{{position: 'absolute', left: W / 2 - 400, width: 800, top: 300 + i * 150, transform: `scale(${{muelle(f, x.entra)}})`, fontFamily: TITULAR, fontSize: cabe(x.texto, 800, 90), color: t.tinta, textAlign: 'center'}}}}>{{x.texto}}</div>)}}
    </AbsoluteFill>
  );
}};
export default {comp};
'''


def sitio():
    motor = Path(config()["motor"])
    return motor, motor / "src" / "nuevos"


def indice(d, fichas):
    """motor/src/nuevos/index.ts se genera solo: no se toca a mano."""
    t = ["// Generado por scripts/planos_nuevos.py: no lo edites.", "import React from 'react';"]
    t += [f"import {f['componente']} from './{f['componente']}';" for f in fichas.values()]
    t += ["", "// eslint-disable-next-line @typescript-eslint/no-explicit-any", "export const NUEVOS: Record<string, React.FC<{p: any; f: number}>> = {"]
    t += [f"  {k}: {f['componente']}," for k, f in fichas.items()] + ["};"]
    t += ["export const CON_CABECERA = new Set<string>([" + ", ".join(f"'{k}'" for k, f in fichas.items() if f.get("cabecera")) + "]);", ""]
    (d / "index.ts").write_text("\n".join(t), encoding="utf-8")


def guia(fichas):
    t = ["# Planos nacidos en cada vídeo", "", "Lo escribe `scripts/planos_nuevos.py --cerrar`: no lo edites a mano. Se usan igual que los de `graficos.md` (`Z <id>` y su ficha en `graficos.json`). Cómo crear otro: `planos_a_medida.md`.", "",
         "| Plano | La voz cuenta… | Campeonatos | Nació en |", "|---|---|---|---|"]
    ok = {k: f for k, f in fichas.items() if f.get("estado") == "listo"}
    t += [f"| `{k}` | {f['para']} | {', '.join(f.get('categorias') or ['todos'])} | {f.get('nacio_en', '?')} ({f.get('fecha', '?')}) |" for k, f in ok.items()]
    for k, f in ok.items():
        t += ["", f"## `{k}`"] + [f"- `{c}`{' (obligatorio)' if c in f.get('obligatorios', []) else ''}: {v}" for c, v in f.get("campos", {}).items()]
        t += ["```json", json.dumps({k: f["ejemplo"]}, ensure_ascii=False), "```"]
        t += [f"- **Aprendido**: {x}" for x in f.get("aprendido", [])]
    (SKILL / "references" / "planos_nuevos.md").write_text("\n".join(t) + "\n", encoding="utf-8")


def probar(ids, fichas, motor):
    import graficos
    for i in ids:
        if i not in fichas:
            fin(f"no existe el plano '{i}'")
        if not fichas[i].get("ejemplo"):
            fin(f"'{i}' no tiene «ejemplo» en nuevos.json")
    r = subprocess.run("npx tsc -p .", cwd=motor, shell=True, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        fin("no compila:\n" + r.stdout[-3000:])
    videos = Path(config()["carpeta_videos"])
    sys.path.insert(0, str(videos / "_catalogo-planos"))
    import crear as base
    P = videos / "_catalogo-nuevos"
    base.crear(P, {i: {"tipo": i, **fichas[i]["ejemplo"]} for i in ids}, [], fichas[ids[0]].get("categorias", ["f1"])[0] if fichas[ids[0]].get("categorias") else "f1")
    import logos
    tema = leer_json(P / "tema.json")
    guardar_json(P / "tema.json", {**tema, "otras": list(logos.CATEGORIAS)})
    aqui = Path(__file__).resolve().parent
    for orden in (["construir_planos.py", str(P)], ["preparar.py", "--proyecto", str(P)]):
        r = subprocess.run([sys.executable, str(aqui / orden[0]), *orden[1:]], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode:
            fin(r.stdout + r.stderr)
    planos = leer_json(P / "publico" / "video.json")["planos"]
    fr = []
    for p in planos:  # entrada, centro, final y justo después de cada momento clave
        claves = {p[c] + s for c in fichas[p["tipo"]].get("momentos", {}) for s in (5, 12)}
        resto = [round(p["dura"] * k) for k in (0.05, 0.2, 0.45, 0.97, 0.7, 0.85)]
        fr += [p["desde"] + min(p["dura"] - 1, x) for x in sorted(list(claves)[:4] + resto[:6 - min(4, len(claves))])]
    tmp = P / "montaje" / "tmp"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    subprocess.run(["node", str(motor / "render.mjs"), "--publico", str(P / "publico"), "--fotos", ",".join(map(str, fr)), "--dir", str(tmp)], cwd=motor, check=True, stdout=subprocess.DEVNULL)
    from PIL import Image
    fs = sorted(tmp.glob("*.png"))
    hoja = Image.new("RGB", (3 * 646, (len(fs) + 2) // 3 * 366))
    for k, f in enumerate(fs):
        with Image.open(f) as im:
            hoja.paste(im.convert("RGB").resize((640, 360)), (k % 3 * 646, k // 3 * 366))
    hoja.save(P / "montaje" / "hoja_nuevos.jpg", quality=90)
    shutil.rmtree(tmp, ignore_errors=True)
    for i in ids:
        fichas[i]["probado"] = datetime.datetime.now().isoformat(timespec="seconds")
    print(P / "montaje" / "hoja_nuevos.jpg")


def balance(P, fichas):
    import graficos
    def usados(d):
        f, t = d / "graficos.json", d / "planos.txt"
        if not (f.exists() and t.exists()):
            return Counter()
        g = leer_json(f)
        return Counter(g[i]["tipo"] for i in re.findall(r"^Z (\S+)", t.read_text(encoding="utf-8"), flags=re.M) if i in g)
    este = usados(P)
    otros = {d.name: usados(d) for d in P.parent.iterdir() if d.is_dir() and not d.name.startswith("_") and d != P}
    antes = sum(otros.values(), Counter())
    nacidos = [k for k, f in fichas.items() if f.get("nacio_en") == P.name]
    print(f"{P.name}: {len(este)} tipos de gráfico. Vídeos anteriores con planos: {sum(1 for v in otros.values() if v)}")
    print("Nuevos de este vídeo: " + (", ".join(nacidos) or "ninguno"))
    print("Nunca usados en ningún vídeo: " + ", ".join(t for t in graficos.TIPOS if t not in este and t not in antes))
    if antes:
        print("Más vistos en los anteriores: " + ", ".join(f"{k} {v}" for k, v in antes.most_common(10)))
        rep = [k for k in este if all(k in v for v in otros.values() if v)]
        if este and len(rep) > 0.7 * len(este):
            print(f"  AVISO: {len(rep)} de {len(este)} tipos ya salieron en todos los anteriores: cambia alguno o crea uno a medida")
    if len(nacidos) < 2:
        print(f"  AVISO: este vídeo aporta {len(nacidos)} planos nuevos (objetivo, 2-4): repasa planos_a_medida.md")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--lista", action="store_true")
    p.add_argument("--balance", action="store_true")
    p.add_argument("--crear")
    p.add_argument("--probar", nargs="+")
    p.add_argument("--cerrar")
    for c in ("para", "proyecto", "aprendido"):
        p.add_argument("--" + c)
    a = p.parse_args()
    import graficos
    motor, d = sitio()
    d.mkdir(parents=True, exist_ok=True)
    reg = d / "nuevos.json"
    fichas = leer_json(reg) if reg.exists() else {}
    if a.lista:
        for k, f in fichas.items():
            print(f"{k} [{f.get('estado')}] {f['para']}  ({f.get('nacio_en')}, {f.get('fecha')})")
    if a.balance:
        if not a.proyecto:
            fin("--balance necesita --proyecto")
        balance(carpeta(a.proyecto), fichas)
    if a.crear:
        k = a.crear
        if not re.fullmatch(r"[a-z][a-z0-9_]*", k) or not a.para:
            fin('--crear id_en_minusculas --para "cuándo se usa"')
        if k in graficos.TIPOS or k in fichas:
            fin(f"ya existe el plano '{k}'")
        comp = "".join(w.capitalize() for w in k.split("_"))
        (d / f"{comp}.tsx").write_text(ESQUELETO.format(para=a.para, comp=comp), encoding="utf-8")
        fichas[k] = {"componente": comp, "estado": "borrador", "para": a.para, "nacio_en": Path(a.proyecto).name if a.proyecto else "biblioteca", "fecha": datetime.date.today().isoformat(), "categorias": [],
                     "campos": {"titulo": "cartel de arriba", "piezas": "[{texto, en}]"}, "obligatorios": ["piezas"], "listas": {"piezas": "rotulo"}, "momentos": {}, "sonidos": {}, "color_en": [],
                     "cabecera": False, "se_mueve": False, "ejemplo": {"titulo": "Ejemplo", "piezas": [{"texto": "Uno"}, {"texto": "Dos"}]}}
        print(d / f"{comp}.tsx", reg, sep="\n")
    if a.probar:
        indice(d, fichas)
        probar(a.probar, fichas, motor)
    if a.cerrar:
        f = fichas.get(a.cerrar) or fin(f"no existe el plano '{a.cerrar}'")
        tsx = d / f"{f['componente']}.tsx"
        if not f.get("probado") or datetime.datetime.fromtimestamp(tsx.stat().st_mtime) > datetime.datetime.fromisoformat(f["probado"]) + datetime.timedelta(seconds=1):
            fin("pruébalo antes (--probar) y mira la hoja: ha cambiado desde la última prueba")
        if not a.aprendido:
            fin('falta --aprendido "qué funcionó y qué no"')
        f["estado"] = "listo"
        f.setdefault("aprendido", []).append(a.aprendido)
        print(f"{a.cerrar}: guardado. references/planos_nuevos.md al día")
    if a.crear or a.probar or a.cerrar:
        guardar_json(reg, fichas)
        indice(d, fichas)
        guia(fichas)


if __name__ == "__main__":
    main()
