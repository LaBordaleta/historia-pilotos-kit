"""Monta el vídeo: prepara video.json, dibuja con Remotion y mezcla voz, música y efectos.

  python montar.py --proyecto <P>                       # vídeo completo -> <P>/final.mp4
  python montar.py --proyecto <P> --muestra 0-40        # solo de 0 a 40 s -> <P>/montaje/muestra_0-40.mp4
  python montar.py --proyecto <P> --hojas [--de 0 --a 300]   # un fotograma por plano, en hojas -> <P>/montaje/hoja_planos_N.jpg
  python montar.py --proyecto <P> --miniatura           # <P>/miniatura.png (y .jpg 1280×720) desde <P>/miniatura.json
Opciones: --sin-musica, --nueva-musica, --sin-efectos
"""
import json
import random
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, config, ejecutar, fin, leer_json  # noqa: E402
import musica  # noqa: E402

SKILL = Path(__file__).resolve().parent.parent
FREC = 48000
FPS = 30
EFECTOS = {  # tipo de suceso -> (familia de archivos, ganancia en dB)
    "pop": ("pop", 0), "entra": ("sube", -4), "burbuja": ("pop2", -3), "sello": ("sello", -2), "viaje": ("sube", 0),
    "pin": ("tic", -2), "ruta": ("sube", -6), "golpe": ("golpe", 0), "rotulo": ("papel", -3), "cifra": ("impacto", -4),
    "luz": ("tic", -3), "salida": ("sube", -2), "copa": ("ding", -5), "puesto": ("sube", -5), "motor": ("sube", -3),
    "acierto": ("acierto", -5), "fallo": ("error", -6), "foto": ("obturador", 0),
    "galeria": ("click", -2), "clic": ("click", 2), "campana": ("campana", -3),
    "arranque": ("arranque", 2), "encendido": ("encendido", 4),
}


def nodo(cfg, args):
    motor = Path(cfg["motor"])
    r = subprocess.run(["node", str(motor / "render.mjs"), *[str(a) for a in args]], cwd=motor)
    if r.returncode:
        fin("Falló el render de Remotion (mira el mensaje de arriba).")


def leer_audio(f):
    crudo = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(FREC), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(crudo, np.float32)


def efectos(d, cfg, total):
    sucesos = leer_json(d / "publico" / "sonidos.json")
    banco = {}
    for f in sorted((SKILL / "assets" / "efectos").glob("*.ogg")):
        banco.setdefault(f.stem.rsplit("_", 1)[0], []).append(f)
    pista = np.zeros(int(total * FREC) + FREC, np.float32)
    cache, ultimo, rnd = {}, -1.0, random.Random(7)
    base = 10 ** (float(cfg.get("efectos_db", -14)) / 20)
    for s in sucesos:
        fam, db = EFECTOS.get(s["tipo"], (None, 0))
        if not fam or fam not in banco or s["t"] - ultimo < 0.14:
            continue
        ultimo = s["t"]
        f = rnd.choice(banco[fam])
        if f not in cache:
            cache[f] = leer_audio(f)
        a = cache[f] * base * 10 ** (db / 20)
        i = int(s["t"] * FREC)
        n = min(len(a), len(pista) - i)
        if n > 0:
            pista[i:i + n] += a[:n]
    salida = d / "montaje" / "efectos.wav"
    pcm = (np.clip(pista, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(str(salida), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(FREC)
        w.writeframes(pcm.tobytes())
    return salida


def hojas(d, cfg, de, a):
    video = leer_json(d / "publico" / "video.json")
    marcas = [p["desde"] + min(p["dura"] - 1, max(12, int(p["dura"] * 0.7))) for p in video["planos"]
              if de * FPS <= p["desde"] <= a * FPS]
    # los planos que se construyen pieza a pieza se miran también al empezar (¿vacío?) y al acabar (¿algo tapado?)
    marcas = sorted(set(marcas) | {m for p in video["planos"] if p["tipo"] != "escena" and de * FPS <= p["desde"] <= a * FPS
                                   for m in (p["desde"] + min(9, p["dura"] - 1), p["desde"] + p["dura"] - 2)})
    dir_f = d / "montaje" / "fotos"
    for f in dir_f.glob("f_*.png"):
        f.unlink()
    nodo(cfg, ["--publico", d / "publico", "--fotos", ",".join(map(str, marcas)), "--dir", dir_f])
    fotos = sorted(dir_f.glob("f_*.png"))
    for f in fotos:
        im = Image.open(f).convert("L").resize((96, 54))
        if im.getextrema()[1] - im.getextrema()[0] < 40:
            print(f"  AVISO VACÍO: pantalla sin nada en el segundo {int(f.stem[2:]) / FPS:.1f}")
    cols, por = 4, 20
    for h in range(0, len(fotos), por):
        trozo = fotos[h:h + por]
        filas = (len(trozo) + cols - 1) // cols
        lienzo = Image.new("RGB", (cols * 480 + (cols - 1) * 6, filas * 270 + (filas - 1) * 6), (20, 20, 20))
        for k, f in enumerate(trozo):
            im = Image.open(f).convert("RGB").resize((480, 270))
            lienzo.paste(im, ((k % cols) * 486, (k // cols) * 276))
        salida = d / "montaje" / f"hoja_planos_{h // por + 1}.jpg"
        lienzo.save(salida, quality=85)
        print(f"  {salida}  (de {int(int(trozo[0].stem[2:]) / FPS)} s a {int(int(trozo[-1].stem[2:]) / FPS)} s)")


def main():
    p = argumentos(__doc__)
    p.add_argument("--muestra")
    p.add_argument("--hojas", action="store_true")
    p.add_argument("--de", type=float, default=0)
    p.add_argument("--a", type=float, default=1e9)
    p.add_argument("--miniatura", action="store_true")
    p.add_argument("--sin-musica", action="store_true")
    p.add_argument("--nueva-musica", action="store_true")
    p.add_argument("--sin-efectos", action="store_true")
    args = p.parse_args()
    d, cfg = carpeta(args.proyecto), config()
    (d / "montaje").mkdir(exist_ok=True)

    if args.miniatura:
        nodo(cfg, ["--publico", d / "publico", "--miniatura", d / "miniatura.png"])
        Image.open(d / "miniatura.png").convert("RGB").resize((1280, 720), Image.LANCZOS).save(d / "miniatura.jpg", quality=92)
        print(f"Miniatura: {d / 'miniatura.jpg'}")
        return

    r = subprocess.run([sys.executable, str(Path(__file__).parent / "preparar.py"), "--proyecto", str(d)])
    if r.returncode:
        fin("Corrige las escenas y repite.")
    if args.hojas:
        return hojas(d, cfg, args.de, args.a)

    video = leer_json(d / "publico" / "video.json")
    total = video["total"] / FPS
    a, b = 0.0, total
    if args.muestra:
        a, b = (float(x) for x in args.muestra.split("-"))
        b = min(b, total)
        mudo = d / "montaje" / f"muestra_{args.muestra}_mudo.mp4"
        final = d / "montaje" / f"muestra_{args.muestra}.mp4"
        if mudo.exists():
            mudo.unlink()
        import shutil
        shutil.rmtree(mudo.with_name(mudo.stem + "_trozos"), ignore_errors=True)
    else:
        mudo = d / "montaje" / "mudo.mp4"
        final = d / "final.mp4"
    nodo(cfg, ["--publico", d / "publico", "--salida", mudo, "--desde", round(a * FPS), "--hasta", round(b * FPS) - 1])

    voz = d / "voz.wav"
    entradas = ["-i", mudo, "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", voz]
    filtros = ["[1:a]aresample=48000,aformat=channel_layouts=stereo,apad[v]"]
    mezcla = ["[v]"]
    k = 2
    if not args.sin_musica and cfg.get("carpeta_musica") and Path(cfg["carpeta_musica"]).exists():
        fondo = musica.preparar(d, cfg, total, voz, args.nueva_musica)
        entradas += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", fondo]
        filtros.append(f"[{k}:a]aformat=channel_layouts=stereo[m]")
        mezcla.append("[m]")
        k += 1
    if not args.sin_efectos:
        fx = efectos(d, cfg, total)
        entradas += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", fx]
        filtros.append(f"[{k}:a]aformat=channel_layouts=stereo,lowpass=f=9000[e]")
        mezcla.append("[e]")
    filtros.append(f"{''.join(mezcla)}amix=inputs={len(mezcla)}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]")
    ejecutar(["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[a]",
              "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", final])
    dur = float(ejecutar(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", final]).strip())
    print(f"Listo: {final} ({int(dur // 60)} min {dur % 60:.0f} s)")


if __name__ == "__main__":
    main()
