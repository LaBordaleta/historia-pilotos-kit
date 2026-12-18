"""Acorta los silencios de voz.wav hasta una duración objetivo, sin gastar créditos ni acelerar la voz.

  python ajustar_pausas.py --proyecto <P> --objetivo 15:20

Solo toca los silencios de más de 0,35 s y los encoge en proporción: los largos (dramáticos) siguen siendo los más
largos. Corrige los tiempos de palabras.json. El original queda en voz_original.wav y palabras_original.json, y
siempre se parte de él: se puede repetir con otro objetivo. Si vuelves a generar la voz, borra antes esos dos.
"""
import argparse
import json
import shutil
import wave
from pathlib import Path

import numpy as np

BASE, UMBRAL, MIN_FACTOR = 0.35, -45, 0.3


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--proyecto", required=True)
    ap.add_argument("--objetivo", default="15:20")
    a = ap.parse_args()
    d = Path(a.proyecto)
    m, s = a.objetivo.split(":")
    objetivo = int(m) * 60 + float(s)
    for n in ("voz.wav", "palabras.json"):
        copia = d / n.replace(".", "_original.")
        if not copia.exists():
            shutil.copy2(d / n, copia)
    with wave.open(str(d / "voz_original.wav")) as w:
        par, sr = w.getparams(), w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    assert par.nchannels == 1
    h = sr // 100
    n = len(x) // h
    nivel = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h).astype(float) ** 2).mean(1)) / 32768 + 1e-9)
    callado = np.concatenate(([0], (nivel < UMBRAL).astype(int), [0]))
    ini, fin = np.where(np.diff(callado) == 1)[0], np.where(np.diff(callado) == -1)[0]
    huecos = [(i * h, f * h) for i, f in zip(ini, fin) if (f - i) / 100 > BASE]
    sobra = sum((f - i) / sr - BASE for i, f in huecos)
    quitar = max(0, len(x) / sr - objetivo)
    factor = 1 - quitar / sobra if sobra else 1
    if factor < MIN_FACTOR:
        print(f"AVISO: para llegar a {a.objetivo} habría que dejar las pausas en nada; me quedo en el mínimo. Recorta guion.")
        factor = MIN_FACTOR
    f5 = int(sr * 0.005)
    trozos, cortes, pos = [], [], 0
    for i, f in huecos:
        q = int(((f - i) / sr - BASE) * (1 - factor) * sr)
        if q <= 2 * f5:
            continue
        c = (i + f - q) // 2  # se corta en mitad del silencio
        tr = x[pos:c].astype(np.float32)
        r = np.linspace(0, 1, f5, dtype=np.float32)
        tr[-f5:] = tr[-f5:] * (1 - r) + x[c + q - f5:c + q] * r  # fundido de 5 ms: sin chasquidos
        trozos.append(tr)
        cortes.append((c / sr, q / sr))
        pos = c + q
    trozos.append(x[pos:].astype(np.float32))
    y = np.concatenate(trozos).astype(np.int16)
    en = np.array([c for c, _ in cortes])
    ac = np.concatenate(([0], np.cumsum([q for _, q in cortes])))

    def t(v):
        k = int(np.searchsorted(en, v, side="right"))
        if k and v < en[k - 1] + cortes[k - 1][1]:
            return round(float(en[k - 1] - ac[k - 1]), 3)
        return round(float(v - ac[k]), 3)

    def rec(o):
        if isinstance(o, dict):
            return {k: t(v) if k in ("inicio", "ini", "fin", "duracion") and isinstance(v, (int, float)) else rec(v) for k, v in o.items()}
        return [rec(v) for v in o] if isinstance(o, list) else o

    pal = rec(json.loads((d / "palabras_original.json").read_text(encoding="utf8")))
    (d / "palabras.json").write_text(json.dumps(pal, ensure_ascii=False, indent=1), encoding="utf8")
    with wave.open(str(d / "voz.wav"), "wb") as w:
        w.setparams(par)
        w.writeframes(y.tobytes())
    dur = len(y) / sr
    print(f"{len(x) / sr:.0f} s -> {int(dur // 60)}:{dur % 60:04.1f}; {len(cortes)} pausas al {factor * 100:.0f} % de lo que pasaba de {BASE} s")


if __name__ == "__main__":
    main()
