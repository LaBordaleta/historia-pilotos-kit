import json, shutil, subprocess, sys
from pathlib import Path
from PIL import Image
P = Path(sys.argv.pop(1)).resolve() if len(sys.argv) > 1 and Path(sys.argv[1]).is_dir() else Path(__file__).resolve().parent.parent
centro = sys.argv[1]
combos = [x.split("|") for x in sys.argv[2:]]
w, h = Image.open(P / "publico/img" / centro).size
base = json.load(open(P / "miniatura.json", encoding="utf-8"))
for k, (izq, der) in enumerate(combos, 1):
    m = dict(base, centro={"src": f"img/{centro}", "w": w, "h": h}, izq={"src": f"img/{izq}.jpg", "w": 1920, "h": 1080},
             der={"src": f"img/{der}.jpg", "w": 1920, "h": 1080}, centroTop=145, centroDx=0, centroSobra=75)
    json.dump(m, open(P / "publico/miniatura.json", "w", encoding="utf-8"), ensure_ascii=False)
    subprocess.run([sys.executable, str(Path.home() / ".claude/skills/historia-pilotos/scripts/montar.py"), "--proyecto", str(P), "--miniatura"], capture_output=True)
    shutil.copy(P / "miniatura.jpg", P / f"montaje/prueba_mini_{Path(centro).stem}_{k}.jpg")
    print(k, izq, der)
