"""Utilidades compartidas por los scripts de la skill."""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent

for _s in (sys.stdout, sys.stderr):
    _s.reconfigure(encoding="utf-8", errors="replace")


def config():
    cfg = json.loads((SKILL / "config.json").read_text(encoding="utf-8-sig"))
    # config.local.json: carpetas y cuenta de este PC. No se comparte (lo escribe el instalador del kit)
    local = SKILL / "config.local.json"
    if local.exists():
        cfg.update(json.loads(local.read_text(encoding="utf-8-sig")))
    # <P>/config.json (opcional) cambia lo que haga falta para ese vídeo: voz, idioma… (versiones en otros idiomas)
    if "--proyecto" in sys.argv[:-1]:
        propio = Path(sys.argv[sys.argv.index("--proyecto") + 1]) / "config.json"
        if propio.exists():
            for k, v in json.loads(propio.read_text(encoding="utf-8-sig")).items():
                cfg[k] = {**cfg[k], **v} if isinstance(v, dict) and isinstance(cfg.get(k), dict) else v
    for clave in ("carpeta_musica", "carpeta_videos"):
        if cfg.get(clave):
            cfg[clave] = os.path.expanduser(cfg[clave])  # admite rutas que empiezan por ~
    return cfg


def fin(msg):
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def argumentos(descripcion, proyecto_obligatorio=True):
    p = argparse.ArgumentParser(description=descripcion)
    p.add_argument("--proyecto", required=proyecto_obligatorio, help="carpeta del vídeo")
    return p


def carpeta(ruta):
    d = Path(ruta).resolve()
    if not d.is_dir():
        fin(f"No existe la carpeta {d}")
    return d


def leer(ruta):
    ruta = Path(ruta)
    if not ruta.exists():
        fin(f"Falta {ruta}")
    datos = ruta.read_bytes()
    try:
        return datos.decode("utf-8-sig")
    except UnicodeDecodeError:
        return datos.decode("cp1252", errors="replace")


def leer_json(ruta):
    try:
        return json.loads(leer(ruta))
    except json.JSONDecodeError as e:
        fin(f"{ruta} no es un JSON válido: {e}")


def guardar_json(ruta, datos):
    ruta = Path(ruta)
    tmp = ruta.with_name(ruta.name + ".tmp")
    tmp.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, ruta)


def bloques_guion(texto):
    """[(titulo, [párrafos])] del guion. Los títulos y separadores no se leen en voz alta."""
    bloques, titulo, parrafos, actual = [], "Inicio", [], []

    def cerrar_parrafo():
        if actual:
            parrafos.append(" ".join(actual))
            actual.clear()

    for linea in texto.splitlines() + ["## "]:
        s = linea.strip()
        if s.startswith("#"):
            cerrar_parrafo()
            if parrafos:
                bloques.append((titulo, parrafos))
                parrafos = []
            if s.startswith("##"):
                titulo = s.lstrip("#").strip()
        elif not s or re.fullmatch(r"[-*_]{3,}", s):
            cerrar_parrafo()
        else:
            actual.append(s.replace("**", "").replace("__", ""))
    return bloques


def ejecutar(cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise RuntimeError(f"{cmd[0]} falló:\n{r.stderr[-1500:]}")
    return r.stdout


def imagen_de(dir_imagenes, n):
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        f = Path(dir_imagenes) / f"{n:04d}{ext}"
        if f.exists():
            return f
    return None


def reloj(s):
    return f"{int(s // 60):02d}:{s % 60:04.1f}"


# ---------- Formato del canal: tipos de bloque del guion ----------
# ## Gancho · ## Presentación · ## #10 COMANCHE | RAH-66 Comanche | EE. UU. | 1996 · ## Cierre
def puesto_de(titulo):
    """Datos del puesto si el título es '#N NOMBRE | MODELO | PAÍS | AÑO'; si no, None."""
    m = re.match(r"\s*#\s*(\d+)\s+(.+)", titulo or "")
    if not m:
        return None
    partes = [p.strip() for p in m.group(2).split("|")]
    partes += [""] * (4 - len(partes))
    anio = re.sub(r"\D", "", partes[3])
    return {"numero": int(m.group(1)), "nombre": partes[0].upper(), "modelo": partes[1], "pais": partes[2],
            "anio": int(anio) if anio else 0}


def tipo_bloque(titulo):
    t = normal_simple(titulo)
    if puesto_de(titulo):
        return "puesto"
    for clave in ("gancho", "presentacion", "cierre"):
        if t.startswith(clave):
            return clave
    return "otro"


def normal_simple(texto):
    import unicodedata
    t = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn").strip()


def puestos_guion(d):
    """[puesto] en el orden del guion, leídos de los títulos de guion.md."""
    return [p for p in (puesto_de(t) for t, _ in bloques_guion(leer(Path(d) / "guion.md"))) if p]
