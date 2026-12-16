"""Guarda la clave de ElevenLabs que el usuario tenga copiada en el portapapeles. Lo ejecuta el usuario."""
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import voz  # noqa: E402


def portapapeles():
    r = subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"], capture_output=True, text=True, errors="replace")
    return r.stdout.strip().strip("\"'")


def main():
    k = portapapeles()
    if not re.fullmatch(r"sk_[A-Za-z0-9]{20,}", k):
        print("En el portapapeles no hay una clave de ElevenLabs (empieza por sk_).")
        print("Copia la clave y vuelve a hacer doble clic en este archivo.")
        sys.exit(1)
    voz.ARCHIVO_CLAVE.parent.mkdir(parents=True, exist_ok=True)
    if voz.ARCHIVO_CLAVES.exists():  # con varias cuentas, voz.py solo lee la lista: la clave nueva va al final
        lista = [x.strip() for x in voz.ARCHIVO_CLAVES.read_text(encoding="utf-8-sig").split() if x.strip()]
        if k not in lista:
            lista.append(k)
            voz.ARCHIVO_CLAVES.write_text("\n".join(lista) + "\n", encoding="utf-8")
        print(f"Clave guardada como cuenta {lista.index(k) + 1}. Comprobando con ElevenLabs...")
        voz.comprobar_clave()
        return
    voz.ARCHIVO_CLAVE.write_text(k, encoding="ascii")
    print("Clave guardada. Comprobando con ElevenLabs...")
    voz.comprobar_clave()


if __name__ == "__main__":
    main()
