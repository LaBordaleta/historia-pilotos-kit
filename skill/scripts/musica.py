"""Música de fondo: elige temas al azar de la carpeta del usuario, los iguala de volumen y los encadena bajo la voz."""
import json
import random
import re
import subprocess
from pathlib import Path

from comun import ejecutar, fin, guardar_json, leer_json

EXTENSIONES = {".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"}
HISTORIAL = Path.home() / ".fabrica-videos" / "musica_historial_pilotos.json"
CRUCE = 3.0  # segundos de encadenado entre un tema y el siguiente
FREC = 48000


def duracion(archivo):
    return float(ejecutar(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", archivo]).strip())


def sonoridad(archivo):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(archivo), "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    valores = re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", r.stderr, re.M)
    if r.returncode or not valores:
        fin(f"No se pudo leer el audio de {archivo}")
    return float(valores[-1])


def elegir(carpeta, necesario):
    """Temas al azar hasta cubrir `necesario` segundos, empezando por los menos usados en vídeos anteriores."""
    todos = sorted(f for f in Path(carpeta).iterdir() if f.suffix.lower() in EXTENSIONES)
    if not todos:
        fin(f"No hay música en {carpeta}")
    usos = leer_json(HISTORIAL) if HISTORIAL.exists() else {"turno": 0, "temas": {}}
    elegidos, cubierto = [], 0.0
    while cubierto < necesario:
        cola = todos[:]
        random.shuffle(cola)
        cola.sort(key=lambda f: usos["temas"].get(f.name, 0))  # orden estable: al azar entre los de igual antigüedad
        for f in cola:
            elegidos.append(f)
            cubierto += duracion(f) - CRUCE
            if cubierto >= necesario:
                break
    usos["turno"] += 1
    for f in elegidos:
        usos["temas"][f.name] = usos["turno"]
    HISTORIAL.parent.mkdir(parents=True, exist_ok=True)
    guardar_json(HISTORIAL, usos)
    return elegidos


def preparar(proyecto, cfg, total, voz, nueva=False):
    """Crea musica.wav (de `total` segundos) y devuelve su ruta. La selección se guarda en musica.json."""
    if cfg.get("musica_por_capitulo"):
        return preparar_capitulos(proyecto, cfg, total, voz, nueva)
    ficha = proyecto / "musica.json"
    salida = proyecto / "musica.wav"
    guardado = leer_json(ficha) if ficha.exists() and not nueva else None
    if guardado:
        temas = [Path(t) for t in guardado["temas"]]
        if not all(t.exists() for t in temas) or guardado["duracion"] < total - 0.5:
            guardado = None
    if not guardado:
        temas = elegir(cfg["carpeta_musica"], total)
    # La música queda `musica_bajo_voz_db` decibelios por debajo de la voz.
    objetivo = sonoridad(voz) - cfg["musica_bajo_voz_db"]
    clave = {"temas": [str(t) for t in temas], "duracion": round(total, 3), "objetivo": round(objetivo, 1)}
    if guardado == clave and salida.exists():
        return salida
    entradas, filtros = [], []
    for i, t in enumerate(temas):
        entradas += ["-i", t]
        filtros.append(f"[{i}:a]silenceremove=start_periods=1:start_threshold=-50dB,aresample={FREC},aformat=channel_layouts=stereo,"
                       f"volume={objetivo - sonoridad(t):.2f}dB[m{i}]")
    union = "[m0]"
    for i in range(1, len(temas)):
        filtros.append(f"{union}[m{i}]acrossfade=d={CRUCE}:c1=tri:c2=tri[u{i}]")
        union = f"[u{i}]"
    filtros.append(f"{union}apad,atrim=duration={total:.3f},afade=t=in:d=2,afade=t=out:st={max(total - 4, 0):.3f}:d=4[o]")
    ejecutar(["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(filtros), "-map", "[o]", "-c:a", "pcm_s16le", salida])
    guardar_json(ficha, clave)
    print("Música: " + " | ".join(t.stem for t in temas))
    return salida


# ---------------- Rankings: un tema por sección, elegido por su ánimo ----------------
# Secciones: gancho + presentación, cada puesto y cierre + pantalla final. Al empezar cada sección (en el carrusel)
# entra otro tema con un fundido cruzado corto. El ánimo de cada sección sale de <P>/musica_plan.json si existe
# ({"gancho": "tension", "10": "comica", "1": "epica", "cierre": "epica"}); si no, uno razonable por defecto.
FUNDIDO = 1.4
POR_DEFECTO = {"gancho": "tension", "cierre": "epica"}


def categorias(carpeta):
    f = Path(carpeta) / "categorias.json"
    return {k: v for k, v in (leer_json(f).items() if f.exists() else []) if not k.startswith("_")}


def secciones(segs):
    """[(clave, inicio, fin)] a partir de segmentos.json."""
    res, visto_puesto = [], False
    for s in segs:
        if s.get("puesto"):
            clave, visto_puesto = str(s["puesto"]), True
        else:
            clave = "cierre" if visto_puesto else "gancho"
        if res and res[-1][0] == clave:
            res[-1][2] = s["fin"]
        else:
            res.append([clave, s["inicio"], s["fin"]])
    return [tuple(r) for r in res]


def animo_defecto(clave, n_puestos):
    if clave in POR_DEFECTO:
        return POR_DEFECTO[clave]
    n = int(clave)
    if n == 1:
        return "epica"
    return random.choice(["accion", "accion", "epica", "tension"] + (["comica"] if n >= n_puestos - 3 else []))


def preparar_secciones(proyecto, cfg, segs, total, voz, nueva=False):
    ficha, salida = proyecto / "musica.json", proyecto / "musica.wav"
    carpeta = Path(cfg["carpeta_musica"])
    todos = sorted(f for f in carpeta.iterdir() if f.suffix.lower() in EXTENSIONES)
    if not todos:
        fin(f"No hay música en {carpeta}")
    cats = categorias(carpeta)
    plan_f = proyecto / "musica_plan.json"
    plan = leer_json(plan_f) if plan_f.exists() else {}
    secs = secciones(segs)
    guardado = leer_json(ficha) if ficha.exists() and not nueva else None
    if guardado and (guardado.get("secciones") != [list(x) for x in secs] or not all(Path(t).exists() for x in guardado["temas"] for t in x)):
        guardado = None
    if guardado:
        temas = [[Path(t) for t in x] for x in guardado["temas"]]
    else:
        usos = leer_json(HISTORIAL) if HISTORIAL.exists() else {"turno": 0, "temas": {}}
        usados, temas = set(), []
        n_puestos = sum(1 for c, _, _ in secs if c.isdigit())
        for clave, ini, fin_ in secs:
            animo = plan.get(clave) or animo_defecto(clave, n_puestos)
            lista, cubierto = [], 0.0
            while cubierto < fin_ - ini + FUNDIDO * 2:
                cola = [f for f in todos if f not in usados] or todos[:]
                random.shuffle(cola)
                # primero los de su ánimo, luego los menos usados en vídeos anteriores
                cola.sort(key=lambda f: (cats.get(f.stem, "accion") != animo, usos["temas"].get(f.name, 0)))
                elegido = cola[0]
                usados.add(elegido)
                lista.append(elegido)
                cubierto += duracion(elegido) - CRUCE
            temas.append(lista)
        usos["turno"] += 1
        for f in usados:
            usos["temas"][f.name] = usos["turno"]
        HISTORIAL.parent.mkdir(parents=True, exist_ok=True)
        guardar_json(HISTORIAL, usos)
    objetivo = sonoridad(voz) - cfg["musica_bajo_voz_db"]
    clave = {"secciones": [list(x) for x in secs], "temas": [[str(t) for t in x] for x in temas], "objetivo": round(objetivo, 1), "total": round(total, 3)}
    if guardado == clave and salida.exists():
        return salida
    entradas, filtros, mezcla = [], [], []
    k = 0
    for i, ((sec, ini, fin_), lista) in enumerate(zip(secs, temas)):
        a = max(ini - FUNDIDO / 2, 0)
        b = min(fin_ + FUNDIDO / 2, total)
        largo = b - a
        partes = []
        for t in lista:
            entradas += ["-i", t]
            filtros.append(f"[{k}:a]silenceremove=start_periods=1:start_threshold=-50dB,aresample={FREC},aformat=channel_layouts=stereo,"
                           f"volume={objetivo - sonoridad(t):.2f}dB[t{k}]")
            partes.append(f"[t{k}]")
            k += 1
        union = partes[0]
        for j, p_ in enumerate(partes[1:], 1):
            filtros.append(f"{union}{p_}acrossfade=d={CRUCE}:c1=tri:c2=tri[s{i}_{j}]")
            union = f"[s{i}_{j}]"
        fi = 0.8 if i else 2.0
        fo = FUNDIDO if i + 1 < len(secs) else 4.0
        filtros.append(f"{union}apad,atrim=duration={largo:.3f},afade=t=in:d={fi},afade=t=out:st={max(largo - fo, 0):.3f}:d={fo},"
                       f"adelay={int(a * 1000)}|{int(a * 1000)}[m{i}]")
        mezcla.append(f"[m{i}]")
    filtros.append(f"{''.join(mezcla)}amix=inputs={len(mezcla)}:normalize=0:duration=longest,atrim=duration={total:.3f}[o]")
    ejecutar(["ffmpeg", "-y", "-v", "error", *entradas, "-filter_complex", ";".join(filtros), "-map", "[o]", "-c:a", "pcm_s16le", salida])
    guardar_json(ficha, clave)
    for (sec, ini, fin_), lista in zip(secs, temas):
        print(f"Música {sec:>7}: " + " | ".join(f"{t.stem} ({cats.get(t.stem, 'accion')})" for t in lista))
    return salida


# ---------------- Un tema por capítulo («¿Cómo murió…?») ----------------
# Cada capítulo (empieza en su galería) tiene su propio tema, desde el principio, con un fundido cruzado corto al cambiar.
# Si el capítulo dura más que el tema, el tema vuelve a empezar enlazando su final con su principio (fundido de BUCLE s).
# Nunca suena el mismo tema en dos capítulos seguidos; los repetidos quedan lo más lejos posible.
CAMBIO = 1.5
BUCLE = 2.5


def _leer(archivo):
    import numpy as np
    crudo = subprocess.run(["ffmpeg", "-v", "error", "-i", str(archivo), "-af", "silenceremove=start_periods=1:start_threshold=-50dB",
                            "-ac", "2", "-ar", str(FREC), "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(crudo, np.float32).reshape(-1, 2).copy()
    # quita también el silencio del final, para que el bucle no tenga hueco
    vivo = np.nonzero(np.abs(x).max(1) > 10 ** (-50 / 20))[0]
    return x[: vivo[-1] + 1] if len(vivo) else x


def _tramo(x, n):
    """n muestras del tema; si no llega, vuelve a empezar con un fundido entre el final y el principio."""
    import numpy as np
    if len(x) >= n:
        return x[:n].copy()
    f = int(BUCLE * FREC)
    out = x.copy()
    while len(out) < n:
        rampa = np.linspace(0, 1, f, dtype=np.float32)[:, None]
        cola = out[-f:] * (1 - rampa) + x[:f] * rampa
        out = np.concatenate([out[:-f], cola, x[f:]])
    return out[:n]


# Bloques de música por momento de la vida: subcarpetas «1 Gancho», «2 Infancia»… de carpeta_musica. Los ánimos viejos también valen.
EQUIVALE = {"accion": ["carrera"], "epica": ["gloria", "gancho"], "tension": ["rivalidad"], "emotiva": ["caida", "legado"]}


def biblioteca(cfg):
    """{tema: ánimo} con las subcarpetas de carpeta_musica y, de reserva, los sueltos de carpeta_musica_extra (con su categorias.json)."""
    base, res = Path(cfg["carpeta_musica"]), {}
    for sub in sorted(x for x in base.iterdir() if x.is_dir()):
        animo = re.sub(r"^\d+\s*", "", sub.name).strip().lower()
        res.update({f: animo for f in sorted(sub.iterdir()) if f.suffix.lower() in EXTENSIONES})
    for c in [base] + ([Path(cfg["carpeta_musica_extra"])] if cfg.get("carpeta_musica_extra") else []):
        if c.exists():
            cats = categorias(c)
            res.update({f: cats.get(f.stem, "accion") for f in sorted(c.iterdir()) if f.suffix.lower() in EXTENSIONES})
    return res


def encaje(pedido, tiene):
    """0 = el bloque pedido; 1 = un ánimo equivalente; 2 = no encaja."""
    if pedido == tiene:
        return 0
    return 1 if tiene in EQUIVALE.get(pedido, []) or pedido in EQUIVALE.get(tiene, []) else 2


def preparar_capitulos(proyecto, cfg, total, voz, nueva=False):
    import numpy as np
    ficha, salida = proyecto / "musica.json", proyecto / "musica.wav"
    video = leer_json(proyecto / "publico" / "video.json")
    # cambia de tema en cada semáforo; el ánimo de cada capítulo sale de capitulos.json («animo»: accion, epica, tension, emotiva)
    inicios = [0.0] + [p["desde"] / video["fps"] for p in video["planos"] if p["tipo"] == "capitulo"]
    f_caps = proyecto / "capitulos.json"
    defs = leer_json(f_caps) if f_caps.exists() else {}
    nombres = list(defs)
    animos = [cfg.get("animo_gancho", "gancho")] + [defs[nombres[p["numero"] - 1]].get("animo", "epica") for p in video["planos"] if p["tipo"] == "capitulo"]
    cats = biblioteca(cfg)
    todos = sorted(cats)
    if len(todos) < 2:
        fin(f"Hacen falta al menos 2 temas en {cfg['carpeta_musica']}")
    guardado = leer_json(ficha) if ficha.exists() and not nueva else None
    if guardado and (guardado.get("inicios") != [round(t, 3) for t in inicios] or guardado.get("animos") != animos or not all(Path(t).exists() for t in guardado.get("temas", []))):
        guardado = None
    if guardado and len(guardado["temas"]) == len(inicios):
        temas = [Path(t) for t in guardado["temas"]]
    else:
        usos = leer_json(HISTORIAL) if HISTORIAL.exists() else {"turno": 0, "temas": {}}
        orden = todos[:]
        random.shuffle(orden)
        orden.sort(key=lambda f: usos["temas"].get(f.name, 0))
        temas = []
        for an in animos:  # del ánimo pedido y sin repetir dentro del vídeo mientras se pueda
            temas.append(min(orden, key=lambda f: (temas.count(f), encaje(an, cats[f]), orden.index(f))))
        usos["turno"] += 1
        for f in set(temas):
            usos["temas"][f.name] = usos["turno"]
        HISTORIAL.parent.mkdir(parents=True, exist_ok=True)
        guardar_json(HISTORIAL, usos)
    objetivo = sonoridad(voz) - cfg["musica_bajo_voz_db"]
    clave = {"modo": "capitulos", "temas": [str(t) for t in temas], "inicios": [round(t, 3) for t in inicios], "animos": animos,
             "duracion": round(total, 3), "objetivo": round(objetivo, 1)}
    if guardado == clave and salida.exists():
        return salida
    N = int(round(total * FREC))
    mezcla = np.zeros((N, 2), np.float32)
    cache = {}
    c = int(CAMBIO * FREC)
    for i, (t, a) in enumerate(zip(temas, inicios)):
        b = inicios[i + 1] if i + 1 < len(inicios) else total
        if t not in cache:
            cache[t] = _leer(t) * np.float32(10 ** ((objetivo - sonoridad(t)) / 20))
        ini = int(a * FREC)
        fin_ = min(N, int(b * FREC) + (c if i + 1 < len(inicios) else 0))
        x = _tramo(cache[t], fin_ - ini)
        if i > 0:  # entra con fundido
            x[:c] *= np.linspace(0, 1, c, dtype=np.float32)[:, None]
        if i + 1 < len(inicios):  # sale con fundido mientras entra el siguiente
            x[-c:] *= np.linspace(1, 0, c, dtype=np.float32)[:, None]
        else:
            k = min(len(x), 4 * FREC)
            x[-k:] *= np.linspace(1, 0, k, dtype=np.float32)[:, None]
        mezcla[ini:ini + len(x)] += x
    import wave
    datos = (np.clip(mezcla, -1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(str(salida), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(FREC)
        w.writeframes(datos)
    guardar_json(ficha, clave)
    print("Música por capítulo: " + " | ".join(f"{a}: {t.stem}" for a, t in zip(animos, temas)))
    return salida
