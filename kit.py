"""Instala y mantiene al día la skill historia-pilotos en varios ordenadores.

  python kit.py instalar [--carpeta "C:/…/PILOTOS"]   # primera vez: comprueba programas, copia todo, prepara el motor y Flow
  python kit.py traer                                 # baja las mejoras de los demás y las junta con las tuyas
  python kit.py enviar "qué has mejorado"             # trae, junta, enseña lo que cambia. Con --si, además lo sube
  python kit.py resuelto <nombre>                     # tras arreglar a mano un choque
  python kit.py estado                                # qué es distinto entre este PC y el repositorio

Nunca viajan: claves, config.local.json, música, voz, vídeos ni imágenes de vídeos.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    _s.reconfigure(encoding="utf-8", errors="replace")
KIT = Path(__file__).resolve().parent
CASA = Path.home()
DATOS = CASA / ".historia-pilotos"
SKILL = CASA / ".claude" / "skills" / "historia-pilotos"
FLOW = Path(os.environ.get("FLOW_MCP_DIR", CASA / "flow-mcp"))
FLOW_URL, FLOW_VERSION = "https://github.com/GTAI-1/flow-mcp.git", "770e00181390e6a41393be6a185e49e9987fc9c6"
PARTES = ("skill", "motor", "logos", "ejemplos")
FUERA = {"node_modules", "__pycache__", ".remotion", "montaje", ".git", "dist"}
NO_VIAJAN = re.compile(r"(^|/)(config\.local\.json|hoja_busqueda\.jpg|.*\.pyc|.*key.*\.txt|\.env.*)$")
TEXTO = {".py", ".mjs", ".md", ".json", ".ts", ".tsx", ".txt", ".cmd", ".patch"}
EJEMPLOS = ["_catalogo-planos/crear.py", "_catalogo-planos-2/crear.py", "_prueba-motogp/crear.py", "_prueba-indycar/crear.py"] + [
    "_prueba-graficos/" + f for f in ("capitulos.json", "circuitos.json", "fichas.json", "graficos.json", "guion.md", "imagenes.json", "mapas.json", "palabras.json", "planos.txt", "tema.json", "publico/medidas.json", "publico/img/*")]


def fin(msg):
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def orden(*a, cwd=None, ver=False, falla=True):
    exe = shutil.which(a[0]) or a[0]
    r = subprocess.run([exe, *map(str, a[1:])], cwd=cwd, text=True, encoding="utf-8", errors="replace", capture_output=not ver)
    if r.returncode and falla:
        fin(f"{' '.join(map(str, a))}\n{(r.stdout or '')[-1500:]}{(r.stderr or '')[-1500:]}")
    return r


def estado():
    f = DATOS / "estado.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def pares(pilotos):
    return {"skill": SKILL, "motor": pilotos / "motor", "logos": pilotos / "logos", "ejemplos": pilotos / "videos"}


def archivos(raiz, parte):
    if not raiz.exists():
        return set()
    if parte == "ejemplos":
        return {p.relative_to(raiz).as_posix() for g in EJEMPLOS for p in raiz.glob(g) if p.is_file()}
    res = set()
    for d, ds, fs in os.walk(raiz):
        ds[:] = [x for x in ds if x not in FUERA and not (parte == "motor" and x == "public")]
        for f in fs:
            r = (Path(d) / f).relative_to(raiz).as_posix()
            if not NO_VIAJAN.search(r):
                res.add(r)
    return res


def leer(p):
    if not p.exists():
        return None
    b = p.read_bytes()
    return re.sub(rb"\r+\n", b"\n", b) if p.suffix.lower() in TEXTO else b


def escribir(p, b):
    p.parent.mkdir(parents=True, exist_ok=True)
    if p.suffix.lower() == ".cmd":
        b = b.replace(b"\n", b"\r\n")
    p.write_bytes(b)


def juntar(nombre, base, mio, suyo):
    """Los dos han cambiado el mismo archivo. Devuelve el resultado, o None si hay que decidir a mano."""
    if nombre.endswith(".json"):
        try:
            b, m, s = (json.loads(x.decode("utf-8-sig")) if x else {} for x in (base, mio, suyo))
            if all(isinstance(x, dict) for x in (b, m, s)):
                res = {}
                for k in [*m, *[k for k in s if k not in m]]:
                    bv, mv, sv = (x.get(k, Ellipsis) for x in (b, m, s))
                    v = mv if mv == sv or sv == bv else sv if mv == bv else None
                    if v is None:
                        return None
                    if v is not Ellipsis:
                        res[k] = v
                return (json.dumps(res, ensure_ascii=False, indent=1) + "\n").encode("utf-8")
        except ValueError:
            return None
    if base is None or Path(nombre).suffix.lower() not in TEXTO:
        return None
    with tempfile.TemporaryDirectory() as t:
        fs = [Path(t) / n for n in ("mio", "base", "suyo")]
        for f, x in zip(fs, (mio, base, suyo)):
            f.write_bytes(x)
        r = subprocess.run([shutil.which("git"), "merge-file", "-p", *map(str, fs)], capture_output=True)
        return r.stdout if r.returncode == 0 else None


def sincronizar(pilotos, hacer=True):
    """Compara este PC, el repositorio y la última versión común. Cada cambio va hacia donde falta."""
    base, copias = DATOS / "base", DATOS / "copias" / time.strftime("%Y%m%d-%H%M%S")
    aqui, alli, juntos, choques = [], [], [], []
    for parte, local in pares(pilotos).items():
        for r in sorted(archivos(local, parte) | archivos(KIT / parte, parte) | archivos(base / parte, parte)):
            fl, fk, fb = local / r, KIT / parte / r, base / parte / r
            l, k, b = leer(fl), leer(fk), leer(fb)
            n = f"{parte}/{r}"
            if l == k:
                nuevo = l
            elif k == b:
                nuevo = l
                alli.append(("quita " if l is None else "") + n)
            elif l == b:
                nuevo = k
                aqui.append(("quita " if k is None else "") + n)
            else:
                nuevo = juntar(r, b, l, k) if l is not None and k is not None else None
                if nuevo is None:
                    choques.append(n)
                    continue
                juntos.append(n)
            if not hacer:
                continue
            for f, v in ((fl, l), (fk, k), (fb, b)):
                if v == nuevo:
                    continue
                if f == fl and v is not None:  # nada tuyo se pierde: copia antes de tocarlo
                    (copias / parte / r).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(f, copias / parte / r)
                f.unlink(missing_ok=True) if nuevo is None else escribir(f, nuevo)
    for t, x in (("Llega a este PC", aqui), ("Sale de este PC", alli), ("Juntado de los dos", juntos)):
        if x:
            print(f"{t}: {len(x)}\n  " + "\n  ".join(x[:25]) + ("\n  …" if len(x) > 25 else ""))
    if choques:
        print("CHOQUES, los dos habéis cambiado lo mismo. No se ha tocado nada de esto; deja el de este PC con lo bueno de los dos y marca: kit.py resuelto <nombre>")
        for n in choques:
            parte, r = n.split("/", 1)
            print(f"  aquí:        {pares(pilotos)[parte] / r}\n  repositorio: {KIT / n}\n  nombre:      {n}")
    if not (aqui or alli or juntos or choques):
        print("Todo igual.")
    return choques


def programas():
    faltan = []
    for p, w in (("git", "Git.Git"), ("node", "OpenJS.NodeJS.LTS"), ("npm", "OpenJS.NodeJS.LTS"), ("ffmpeg", "Gyan.FFmpeg"), ("ffprobe", "Gyan.FFmpeg")):
        if not shutil.which(p):
            faltan.append((p, w))
    if sys.version_info < (3, 10):
        faltan.append(("python 3.10 o más", "Python.Python.3.12"))
    if faltan:
        fin("faltan programas: " + ", ".join(p for p, _ in faltan) + ". Instálalos, abre una ventana nueva y repite:\n" + "\n".join(f"  winget install {w}" for w in dict.fromkeys(w for _, w in faltan)))


def flow():
    if FLOW.exists():
        print(f"Flow: ya existe {FLOW}; no lo toco")
        return
    orden("git", "clone", FLOW_URL, FLOW)
    orden("git", "checkout", "-q", FLOW_VERSION, cwd=FLOW)
    orden("git", "apply", "--ignore-whitespace", KIT / "flow" / "arreglos.patch", cwd=FLOW)
    orden("npm", "ci", cwd=FLOW, ver=True)
    orden("npm", "run", "build", cwd=FLOW)
    print("Flow: instalado")


def instalar(a):
    programas()
    e = estado()
    pilotos = Path(a.carpeta or e.get("pilotos") or CASA / "Claude Code" / "PILOTOS").resolve()
    if SKILL.exists() and not e and not a.adoptar:
        fin(f"ya hay una skill en {SKILL} que no puso este kit. Con --adoptar se compara con ella sin perder nada")
    DATOS.mkdir(exist_ok=True)
    (DATOS / "estado.json").write_text(json.dumps({"kit": str(KIT), "pilotos": str(pilotos)}, ensure_ascii=False, indent=1), encoding="utf-8")
    choques = sincronizar(pilotos)
    for x in ("videos", "musica", "motor/public"):
        (pilotos / x).mkdir(parents=True, exist_ok=True)
    local = SKILL / "config.local.json"
    if not local.exists():
        local.write_text(json.dumps({"carpeta_videos": (pilotos / "videos").as_posix(), "motor": (pilotos / "motor").as_posix(), "carpeta_musica": (pilotos / "musica").as_posix()}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if not a.sin_dependencias:
        orden(sys.executable, "-m", "pip", "install", "-q", "-r", KIT / "requisitos.txt", ver=True)
        orden("npm", "ci", cwd=pilotos / "motor", ver=True)
        flow()
    print(f"\nInstalado.\n  Skill: {SKILL}\n  Carpeta de trabajo: {pilotos}\nQueda (LEEME.md, paso 3): tu clave de ElevenLabs, entrar en Flow y poner música.")
    return choques


def secretos():
    """No deja subir claves, correos ni rutas personales."""
    malos = []
    for f in orden("git", "ls-files", "-co", "--exclude-standard", cwd=KIT).stdout.splitlines():
        p = KIT / f
        if NO_VIAJAN.search(f):
            malos.append(f"{f}: no debe viajar")
        elif p.exists() and p.suffix.lower() in TEXTO:
            t = p.read_text(encoding="utf-8", errors="ignore")
            for q, r in (("una clave", r"\bsk_[A-Za-z0-9]{16,}|\bAIza[\w-]{30,}|\bgh[pousr]_\w{30,}"), ("un correo", r"[\w.+-]+@(gmail|hotmail|outlook|yahoo|icloud)\.\w+"), ("una ruta personal", r"(?i)[a-z]:[\\/]+Users[\\/]+(?!tu_usuario)\w+")):
                if re.search(r, t):
                    malos.append(f"{f}: lleva {q}")
    return malos


def bajar():
    if orden("git", "remote", cwd=KIT, falla=False).stdout.strip() and orden("git", "ls-remote", "--heads", "origin", cwd=KIT).stdout.strip():
        if orden("git", "status", "--porcelain", "--", *PARTES, cwd=KIT).stdout.strip():
            fin(f"hay cambios sin guardar en {KIT} de un envío a medias. Míralos con «git status»; para seguir: kit.py enviar \"…\" --si --sin-bajar")
        orden("git", "pull", "--ff-only", cwd=KIT)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("que", choices=["instalar", "traer", "enviar", "estado", "resuelto"])
    p.add_argument("mensaje", nargs="?")
    p.add_argument("--carpeta")
    for c in ("--adoptar", "--sin-dependencias", "--si", "--sin-bajar"):
        p.add_argument(c, action="store_true")
    a = p.parse_args()
    if a.que == "instalar":
        sys.exit(1 if instalar(a) else 0)
    e = estado()
    if not e:
        fin("primero: python kit.py instalar")
    pilotos = Path(e["pilotos"])
    if a.que == "estado":
        sincronizar(pilotos, hacer=False)
    elif a.que == "resuelto":
        if not a.mensaje or not (KIT / a.mensaje).exists():
            fin("di el nombre tal como sale en la lista de choques")
        parte, f = a.mensaje.split("/", 1)
        escribir(DATOS / "base" / parte / f, leer(KIT / parte / f))
        print("Hecho: vale el de este PC, y saldrá en el próximo envío.")
    elif a.que == "traer":
        bajar()
        antes = leer(pilotos / "motor" / "package-lock.json")
        # solo hacia aquí: lo tuyo se queda en este PC hasta que hagas «enviar»
        choques = sincronizar(pilotos)
        limpiar(pilotos, choques)
        if antes != leer(pilotos / "motor" / "package-lock.json"):
            orden("npm", "ci", cwd=pilotos / "motor", ver=True)
        sys.exit(1 if choques else 0)
    else:
        if not a.mensaje:
            fin('di qué has mejorado: kit.py enviar "pizarra de boxes"')
        if not a.sin_bajar:
            bajar()
        if not a.si:
            sincronizar(pilotos, hacer=False)
            print("\nNo se ha subido nada. Para subirlo, lo mismo con --si")
            return
        choques = sincronizar(pilotos)
        if choques:
            limpiar(pilotos, choques)
            fin("resuelve los choques antes de enviar")
        malos = secretos()
        if malos:
            limpiar(pilotos, [])
            fin("no se sube, hay datos personales. Quítalos de tu copia y repite:\n  " + "\n  ".join(malos))
        orden("git", "add", "-A", cwd=KIT)
        if not orden("git", "config", "user.email", cwd=KIT, falla=False).stdout.strip():  # Git recién instalado, sin nombre
            orden("git", "config", "user.name", "historia-pilotos", cwd=KIT)
            orden("git", "config", "user.email", "kit@localhost", cwd=KIT)
        if orden("git", "status", "--porcelain", cwd=KIT).stdout.strip():
            orden("git", "commit", "-m", a.mensaje, cwd=KIT)
        rama = orden("git", "branch", "--show-current", cwd=KIT).stdout.strip()
        r = orden("git", "push", "-u", "origin", "HEAD", cwd=KIT, falla=False)
        if r.returncode:
            if orden("git", "rev-parse", "-q", "--verify", f"origin/{rama}", cwd=KIT, falla=False).returncode == 0:
                limpiar(pilotos, [], f"origin/{rama}")  # tus mejoras siguen en este PC, pendientes
            fin("GitHub no lo ha aceptado (¿sin conexión, sin permiso o acaba de subir algo tu compañero?). Repite el envío.\n" + r.stderr[-600:])
        print("Enviado.")


def limpiar(pilotos, choques, donde="HEAD"):
    """Deja la copia del repositorio como está en GitHub. Lo tuyo no se toca: vive en la skill y sigue pendiente de enviar."""
    if orden("git", "rev-parse", "-q", "--verify", "HEAD", cwd=KIT, falla=False).returncode:
        return  # todavía no se ha subido nada
    orden("git", "reset", "-q", donde, cwd=KIT)
    orden("git", "checkout", "-q", "HEAD", "--", *PARTES, cwd=KIT)  # solo lo sincronizado: kit.py y LEEME.md no se tocan
    orden("git", "clean", "-fdq", "--", *PARTES, cwd=KIT)
    rebase(pilotos, choques)


def rebase(pilotos, choques=()):
    """Tras «traer», la versión común es la del repositorio: así lo tuyo sigue contando como pendiente de enviar."""
    for parte in pares(pilotos):
        for r in archivos(KIT / parte, parte) | archivos(DATOS / "base" / parte, parte):
            k, f = leer(KIT / parte / r), DATOS / "base" / parte / r
            if leer(f) != k and f"{parte}/{r}" not in choques:
                f.unlink(missing_ok=True) if k is None else escribir(f, k)


if __name__ == "__main__":
    main()
