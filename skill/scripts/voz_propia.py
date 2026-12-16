"""Usa una grabación del usuario en vez de ElevenLabs: la limpia y saca los tiempos de cada palabra con Whisper.

  python voz_propia.py --proyecto <P> --audio "C:/ruta/grabacion.mp3"

Hace: quita el silencio del principio y del final, filtra graves, reduce el ruido de fondo, comprime un poco y
deja la voz a -17 LUFS -> <P>/voz.wav. Luego transcribe con Whisper (modelo small, con el guion como pista) ->
<P>/palabras.json, el mismo formato que voz.py. La grabación original se guarda en <P>/voz_original.<ext>.
preparar.py tolera lo que Whisper oye distinto (palabras juntas/separadas, cifras, alguna letra).
"""
import json
import re
import shutil
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, bloques_guion, carpeta, ejecutar, fin, guardar_json, leer  # noqa: E402


def silencios(audio):
    import subprocess
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(audio), "-af", "silencedetect=n=-40dB:d=0.4", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", p.stderr)]
    fin_ = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    return ini, fin_


def duracion(f):
    return float(ejecutar(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).strip())


def main():
    p = argumentos(__doc__)
    p.add_argument("--audio", required=True)
    a = p.parse_args()
    d = carpeta(a.proyecto)
    origen = Path(a.audio)
    if not origen.exists():
        fin(f"No existe {origen}")
    copia = d / f"voz_original{origen.suffix.lower()}"
    if origen.resolve() != copia.resolve():
        shutil.copyfile(origen, copia)
    total = duracion(copia)
    ini, fin_ = silencios(copia)
    desde = max(0.0, fin_[0] - 0.15) if ini and ini[0] < 0.05 and fin_ else 0.0
    hasta = min(total, ini[-1] + 0.3) if ini and (not fin_ or len(ini) > len(fin_) or fin_[-1] >= total - 0.05) else total
    ejecutar(["ffmpeg", "-v", "error", "-y", "-ss", f"{desde:.3f}", "-to", f"{hasta:.3f}", "-i", copia, "-af",
              "highpass=f=80,afftdn=nf=-30,acompressor=threshold=-24dB:ratio=3:attack=10:release=150,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=44100",
              "-ac", "1", d / "voz.wav"])
    print(f"voz.wav: de {desde:.1f} s a {hasta:.1f} s de la grabación, limpia y a -17 LUFS. Transcribiendo...")

    import whisper  # tarda en cargar: solo aquí
    pista = " ".join(" ".join(par) for _, par in bloques_guion(leer(d / "guion.md"))) if (d / "guion.md").exists() else None
    modelo = whisper.load_model("small")
    # Whisper a veces se inventa o repite frases según la pista: se prueban varias formas y se queda
    # la transcripción que más se parece al guion.
    from difflib import SequenceMatcher
    from preparar import norm
    objetivo = " ".join(norm(pista)) if pista else ""
    nombres = " ".join(sorted({w for w in re.findall(r"[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+", pista or "")}))
    intentos = [{"initial_prompt": pista}, {}, {"initial_prompt": nombres or None}]
    mejor, r = -1.0, None
    for k, extra in enumerate(intentos):
        res = modelo.transcribe(str(d / "voz.wav"), language="es", word_timestamps=True, **extra)
        texto = " ".join(norm(" ".join(w["word"] for s in res["segments"] for w in s["words"])))
        parecido = SequenceMatcher(None, texto, objetivo).ratio() if objetivo else 1.0
        print(f"  intento {k + 1}: {parecido:.0%} parecido al guion")
        if parecido > mejor:
            mejor, r = parecido, res
        if parecido >= 0.93 or not objetivo:
            break
    if objetivo and mejor < 0.8:
        print("  AVISO: la transcripción se parece poco al guion; ¿la grabación lee otro texto?")
    palabras = [{"t": w["word"].strip(), "ini": round(w["start"], 3), "fin": round(w["end"], 3), "bloque": 1}
                for s in r["segments"] for w in s["words"]]
    with wave.open(str(d / "voz.wav")) as w:
        dur = w.getnframes() / w.getframerate()
    # bloques del guion: se sitúa el inicio de cada uno buscando su primera frase
    bloques = [{"n": 1, "titulo": "Todo", "inicio": 0, "fin": round(dur, 3)}]
    if (d / "guion.md").exists():
        from preparar import Anclas
        anc, cursor, bloques = Anclas(palabras), 0, []
        for n, (titulo, pars) in enumerate(bloques_guion(leer(d / "guion.md")), 1):
            i = anc.buscar(" ".join(pars[0].split()[:5]), cursor) if pars else None
            if i is None:
                print(f"  AVISO: no encuentro dónde empieza el bloque «{titulo}»")
                continue
            cursor = i
            bloques.append({"n": n, "titulo": titulo, "inicio": palabras[i]["ini"]})
        for k, b in enumerate(bloques):
            b["fin"] = bloques[k + 1]["inicio"] if k + 1 < len(bloques) else round(dur, 3)
        for w_ in palabras:
            w_["bloque"] = max((b["n"] for b in bloques if b["inicio"] <= w_["ini"]), default=1)
    guardar_json(d / "palabras.json", {"duracion": round(dur, 3), "bloques": bloques, "palabras": palabras})
    (d / "transcripcion_voz.txt").write_text(" ".join(w_["t"] for w_ in palabras), encoding="utf-8")
    print(f"palabras.json: {len(palabras)} palabras, {dur:.1f} s, {len(palabras) * 60 / dur:.0f} palabras/min. "
          f"Revisa transcripcion_voz.txt si algún anclaje falla.")


if __name__ == "__main__":
    main()
