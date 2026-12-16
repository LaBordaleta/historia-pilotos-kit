"""Genera las imágenes en Flow vigilando que no se cuelgue (petición del usuario: que se reinicie solo).

  python vigilante.py --proyecto <P> [--lotes N] [--minutos 25]

Lanza generar_imagenes.mjs y cada 30 s mira si llegan imágenes nuevas a <P>/imagenes. Si pasan --minutos sin ninguna:
  1.ª vez: mata el generador y el proceso de Flow MCP que reparte el trabajo (puerto 8787) y lo vuelve a lanzar.
  2.ª vez seguida: además cierra el Chrome de Flow, lo vuelve a abrir con la sesión guardada y vuelve al proyecto.
Se rinde tras 6 reinicios sin avanzar. Si el generador acaba con error, también lo relanza (hasta 3 veces).
Todo queda en <P>/flow_log.txt.
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, fin  # noqa: E402

AQUI = Path(__file__).resolve().parent
FLOW = Path(os.environ.get("FLOW_MCP_DIR", Path.home() / "flow-mcp"))
CDP = f"http://127.0.0.1:{os.environ.get('FLOW_MCP_CDP_PORT', 9333)}"
PERFIL = "chrome-profile"


def ps(cmd):
    return subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True, encoding="utf-8", errors="replace").stdout.strip()


def cuantas(d):
    return len([f for f in (d / "imagenes").glob("*") if f.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")]) if (d / "imagenes").exists() else 0


def matar_arbol(pid):
    subprocess.run(["taskkill", "/T", "/F", "/PID", str(pid)], capture_output=True)


def matar_reparto():
    """El proceso de Flow MCP que escucha en el puerto 8787 reparte los lotes; si se cuelga, bloquea la cola."""
    pid = ps("(Get-NetTCPConnection -LocalPort 8787 -State Listen -ErrorAction SilentlyContinue).OwningProcess")
    for p in pid.split():
        if p.isdigit():
            subprocess.run(["taskkill", "/F", "/PID", p], capture_output=True)


def url_proyecto():
    try:
        with urllib.request.urlopen(f"{CDP}/json", timeout=5) as r:
            return next((t["url"] for t in json.load(r) if "flow.google.com/" in t.get("url", "") and "/project/" in t.get("url", "")), None)
    except Exception:
        return None


def reiniciar_navegador(log):
    proyecto = url_proyecto()
    log(f"Reinicio el Chrome de Flow (proyecto: {proyecto or 'desconocido'})")
    ps(f"Get-CimInstance Win32_Process -Filter \"name='chrome.exe'\" | Where-Object {{ $_.CommandLine -like '*flow-mcp*{PERFIL}*' }} | "
       "ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }")
    time.sleep(3)
    subprocess.run(["node", str(FLOW / "dist" / "login.js")], capture_output=True, timeout=120)
    if proyecto:
        guion = (f"const {{chromium}} = await import('file:///{(FLOW / 'node_modules/playwright-core/index.mjs').as_posix()}');"
                 f"const b = await chromium.connectOverCDP('{CDP}');"
                 "const p = b.contexts()[0].pages().find(x => x.url().includes('flow.google.com')) ?? await b.contexts()[0].newPage();"
                 f"await p.goto('{proyecto}', {{waitUntil: 'domcontentloaded'}}); await new Promise(r => setTimeout(r, 5000)); process.exit(0);")
        subprocess.run(["node", "--input-type=module", "-e", guion], capture_output=True, timeout=90)


def main():
    p = argumentos(__doc__)
    p.add_argument("--lotes", type=int)
    p.add_argument("--minutos", type=float, default=25)
    args = p.parse_args()
    d = carpeta(args.proyecto)
    registro = open(d / "flow_log.txt", "a", encoding="utf-8")

    def log(m):
        linea = f"[{time.strftime('%H:%M:%S')}] VIGILANTE: {m}"
        print(linea, flush=True)
        registro.write(linea + "\n")
        registro.flush()

    reinicios = errores = atascos_seguidos = 0
    while True:
        cmd = ["node", str(AQUI / "generar_imagenes.mjs"), "--proyecto", str(d)] + (["--lotes", str(args.lotes)] if args.lotes else [])
        proc = subprocess.Popen(cmd, stdout=registro, stderr=subprocess.STDOUT, cwd=AQUI)
        log(f"Generador lanzado (pid {proc.pid}); {cuantas(d)} imágenes en la carpeta")
        ultima, visto = time.time(), cuantas(d)
        while proc.poll() is None:
            time.sleep(30)
            n = cuantas(d)
            if n > visto:
                visto, ultima, atascos_seguidos = n, time.time(), 0
            elif time.time() - ultima > args.minutos * 60:
                break
        if proc.poll() is None:  # atascado
            reinicios += 1
            atascos_seguidos += 1
            log(f"{args.minutos:g} min sin imágenes nuevas: reinicio {reinicios}")
            matar_arbol(proc.pid)
            matar_reparto()
            if atascos_seguidos >= 2:
                reiniciar_navegador(log)
            if reinicios >= 6:
                fin("Flow sigue atascado tras 6 reinicios. Revisa la ventana de Flow (sesión, proyecto abierto).")
            time.sleep(5)
            continue
        if proc.returncode == 3:  # un lote en 2k tardaba demasiado: se pasó a 1k; reinicio limpio sin contar error
            log("Un lote en 2k tardaba demasiado: pasa a 1k y se relanza")
            matar_reparto()
            time.sleep(5)
            continue
        if proc.returncode == 0:
            log(f"Terminado: {cuantas(d)} imágenes en la carpeta")
            return
        errores += 1
        log(f"El generador acabó con error ({proc.returncode}); intento {errores} de 3")
        matar_reparto()
        if errores >= 3:
            fin("El generador falla una y otra vez: mira el final de flow_log.txt")
        if errores == 2:
            reiniciar_navegador(log)
        time.sleep(10)


if __name__ == "__main__":
    main()
