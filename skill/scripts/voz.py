"""Voz con ElevenLabs: un audio por bloque con tiempos por palabra, unidos en voz.wav."""
import base64
import hashlib
import json
import os
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, bloques_guion, carpeta, config, ejecutar, fin, guardar_json, leer, leer_json

API = "https://api.elevenlabs.io/v1"
ARCHIVO_CLAVE = Path.home() / ".fabrica-videos" / "elevenlabs_key.txt"
# Varias cuentas: una clave por línea, en el orden en que se gastan (la primera hasta dejarla a 0, luego la siguiente).
ARCHIVO_CLAVES = Path.home() / ".fabrica-videos" / "elevenlabs_keys.txt"
CLAVE_ACTIVA = None
AGOTADAS = set()
MAX_CHARS = 4000
FREC = 44100


def claves():
    if ARCHIVO_CLAVES.exists():
        ks = [x.strip() for x in ARCHIVO_CLAVES.read_text(encoding="utf-8-sig").split() if x.strip()]
        if ks:
            return ks
    return [clave_unica()]


def saldo(k):
    req = urllib.request.Request(f"{API}/user/subscription", headers={"xi-api-key": k})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            s = json.load(r)
        return s["character_limit"] - s["character_count"]
    except Exception:
        return None


def elegir_clave(necesarios):
    """La primera cuenta (en orden) con saldo para este trozo. Así cada cuenta se apura antes de pasar a la siguiente."""
    global CLAVE_ACTIVA
    for n, k in enumerate(claves(), 1):
        if k in AGOTADAS:
            continue
        q = saldo(k)
        if q is None or q >= necesarios:
            if CLAVE_ACTIVA != k:
                print(f"  Usando la cuenta {n} de ElevenLabs ({q if q is not None else '?'} caracteres).", flush=True)
            CLAVE_ACTIVA = k
            return k
    fin(f"Ninguna cuenta de ElevenLabs tiene {necesarios} caracteres. Lo ya generado se conserva.")


def clave():
    return CLAVE_ACTIVA or claves()[0]


def clave_unica():
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not k and ARCHIVO_CLAVE.exists():
        k = ARCHIVO_CLAVE.read_text(encoding="utf-8-sig").strip().strip("\"'")
    if not k:
        fin(f"Falta la clave de ElevenLabs. Pégala en {ARCHIVO_CLAVE} y guarda.")
    if any(c.isspace() for c in k) or not k.isascii():
        fin(f"El contenido de {ARCHIVO_CLAVE} no parece una clave: debe ser solo la clave, en una línea.")
    return k


def llamar(url, cuerpo=None):
    req = urllib.request.Request(
        url,
        data=None if cuerpo is None else json.dumps(cuerpo).encode(),
        headers={"xi-api-key": clave(), "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.load(r)


def comprobar_clave():
    if ARCHIVO_CLAVES.exists():
        for n, k in enumerate(claves(), 1):
            q = saldo(k)
            print(f"Cuenta {n}: {q if q is not None else 'sin acceso al saldo'} caracteres")
        return
    try:
        s = llamar(f"{API}/user/subscription")
        print(f"Clave correcta. Caracteres disponibles: {s['character_limit'] - s['character_count']}")
    except urllib.error.HTTPError as e:
        detalle = e.read().decode("utf-8", "replace")
        if "missing_permissions" in detalle:
            print("Clave presente. No tiene permiso para consultar el saldo, así que no se sabe cuántos caracteres quedan.")
        else:
            fin(f"ElevenLabs rechaza la clave ({e.code}): {detalle[:300]}")
    except urllib.error.URLError as e:
        fin(f"No se pudo conectar con ElevenLabs: {e.reason}")


def pedir_tts(cfg, texto, antes, despues):
    cuerpo = {"text": texto, "model_id": cfg["modelo_tts"]}
    if antes:
        cuerpo["previous_text"] = antes[-600:]
    if despues:
        cuerpo["next_text"] = despues[:600]
    if cfg.get("ajustes_voz"):
        cuerpo["voice_settings"] = cfg["ajustes_voz"]
    return llamar(f"{API}/text-to-speech/{cfg['voz_id']}/with-timestamps?output_format=mp3_44100_128", cuerpo)


def partes(bloques):
    """Un trozo por bloque; los bloques muy largos se dividen entre párrafos."""
    salida = []
    for b, (titulo, parrafos) in enumerate(bloques, 1):
        trozos, actual = [], ""
        for p in parrafos:
            if len(p) > MAX_CHARS:
                fin(f"Un párrafo del bloque {b} supera {MAX_CHARS} caracteres: divídelo.")
            if actual and len(actual) + len(p) + 2 > MAX_CHARS:
                trozos.append(actual)
                actual = ""
            actual = f"{actual}\n\n{p}" if actual else p
        trozos.append(actual)
        for t, texto in enumerate(trozos, 1):
            salida.append({"bloque": b, "titulo": titulo, "nombre": f"bloque_{b:02d}_{t}", "texto": texto})
    return salida


def huella(cfg, texto):
    base = json.dumps([cfg["voz_id"], cfg["modelo_tts"], cfg.get("ajustes_voz"), texto], ensure_ascii=False)
    return hashlib.sha1(base.encode()).hexdigest()


def palabras_de(alineacion):
    res, actual = [], None
    for c, ini, fin_c in zip(alineacion["characters"], alineacion["character_start_times_seconds"], alineacion["character_end_times_seconds"]):
        if c.isspace():
            actual = None
        elif actual is None:
            actual = {"t": c, "ini": ini, "fin": fin_c}
            res.append(actual)
        else:
            actual["t"] += c
            actual["fin"] = fin_c
    return res


def main():
    p = argumentos(__doc__, proyecto_obligatorio=False)
    p.add_argument("--comprobar-clave", action="store_true")
    p.add_argument("--contar", action="store_true", help="solo decir qué falta por generar, sin llamar a la API")
    args = p.parse_args()
    if args.comprobar_clave:
        return comprobar_clave()
    if not args.proyecto:
        fin("Indica --proyecto")
    d, cfg = carpeta(args.proyecto), config()
    lista = partes(bloques_guion(leer(d / "guion.md")))
    if not lista:
        fin("guion.md no tiene texto")
    audio = d / "audio"
    audio.mkdir(exist_ok=True)

    def hecho(x):
        meta = audio / f"{x['nombre']}.json"
        return meta.exists() and (audio / f"{x['nombre']}.mp3").exists() and leer_json(meta).get("huella") == huella(cfg, x["texto"])

    faltan = [x for x in lista if not hecho(x)]
    chars = sum(len(x["texto"]) for x in faltan)
    print(f"{len(lista)} audios en total, {len(faltan)} por generar ({chars} caracteres).")
    if args.contar:
        return

    for i, x in enumerate(lista):
        if x not in faltan:
            continue
        r = None
        while r is None:
            elegir_clave(len(x["texto"]))
            print(f"  Generando {x['nombre']} ({len(x['texto'])} caracteres)...", flush=True)
            try:
                r = pedir_tts(cfg, x["texto"], lista[i - 1]["texto"] if i else "", lista[i + 1]["texto"] if i + 1 < len(lista) else "")
            except urllib.error.HTTPError as e:
                detalle = e.read().decode("utf-8", "replace")[:400]
                if "quota" in detalle and len(claves()) > len(AGOTADAS) + 1:
                    print("  Esta cuenta no tiene saldo para este trozo: paso a la siguiente.", flush=True)
                    AGOTADAS.add(CLAVE_ACTIVA)
                    continue
                pista = "Se han acabado los créditos de todas las cuentas." if "quota" in detalle else "Revisa la clave, la voz y el plan de ElevenLabs."
                fin(f"ElevenLabs respondió {e.code}: {detalle} {pista} Lo ya generado se conserva.")
            except (urllib.error.URLError, TimeoutError) as e:
                fin(f"Fallo de conexión con ElevenLabs: {e}. Vuelve a ejecutar; lo ya generado se conserva.")
        if not r.get("alignment"):
            fin("ElevenLabs no devolvió los tiempos de las palabras.")
        (audio / f"{x['nombre']}.mp3").write_bytes(base64.b64decode(r["audio_base64"]))
        guardar_json(audio / f"{x['nombre']}.json", {"huella": huella(cfg, x["texto"]), "texto": x["texto"], "alignment": r["alignment"]})

    palabras, bloques, muestras = [], {}, 0
    silencio = int(cfg["pausa_entre_bloques"] * FREC)
    tmp = audio / "_tmp.wav"
    with wave.open(str(d / "voz.wav"), "wb") as salida:
        salida.setnchannels(1)
        salida.setsampwidth(2)
        salida.setframerate(FREC)
        for i, x in enumerate(lista):
            ejecutar(["ffmpeg", "-y", "-v", "error", "-i", audio / f"{x['nombre']}.mp3", "-ac", "1", "-ar", FREC, "-c:a", "pcm_s16le", tmp])
            with wave.open(str(tmp), "rb") as w:
                datos, n = w.readframes(w.getnframes()), w.getnframes()
            inicio = muestras / FREC
            for pal in palabras_de(leer_json(audio / f"{x['nombre']}.json")["alignment"]):
                palabras.append({"t": pal["t"], "ini": round(inicio + pal["ini"], 3), "fin": round(inicio + pal["fin"], 3), "bloque": x["bloque"]})
            salida.writeframes(datos)
            muestras += n
            b = bloques.setdefault(x["bloque"], {"n": x["bloque"], "titulo": x["titulo"], "inicio": round(inicio, 3)})
            b["fin"] = round(muestras / FREC, 3)
            if i + 1 < len(lista):
                salida.writeframes(b"\0\0" * silencio)
                muestras += silencio
    tmp.unlink()
    dur = muestras / FREC
    guardar_json(d / "palabras.json", {"duracion": round(dur, 3), "bloques": list(bloques.values()), "palabras": palabras})
    print(f"voz.wav listo: {int(dur // 60)} min {int(dur % 60)} s, {len(palabras)} palabras, {len(palabras) * 60 / dur:.0f} palabras/min.")


if __name__ == "__main__":
    main()
