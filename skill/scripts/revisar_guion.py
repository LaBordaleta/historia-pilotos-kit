"""Comprueba que el guion es una historia que se sostiene y no una lista de datos. No gasta nada.

  python revisar_guion.py --proyecto <P>     # lee guion.md y hilos.json ({"hilos": [{"pregunta", "abre", "cierra"}], "giros": ["frase textual", …]})
"""
import re
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from comun import argumentos, carpeta, leer, leer_json  # noqa: E402

PPM = 200  # palabras por minuto de la voz
NUM = set("dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintiun veintidos veintitres veinticuatro veinticinco veintiseis veintisiete "
          "veintiocho veintinueve treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos mil millon millones".split())
MALOS = ["a lo largo de su carrera", "marcó un antes y un después", "considerado uno de los mejores", "considerado por muchos", "cosechó", "se alzó con", "en conclusión", "en definitiva", "cabe destacar", "sin lugar a dudas", "no es solo", "en este vídeo",
         "hoy te voy a contar", "hoy vamos a", "bienvenidos", "imagina que", "dejó huella", "hizo historia"]
PROMESA = ["vendrá después", "más adelante", "lo veremos", "ya llegaremos", "pero eso es otra historia", "quédate hasta el final"]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.findall(r"[a-z0-9ñ]+", "".join(c for c in s if not unicodedata.combining(c) or c == "̃").replace("ñ", "ñ"))


def frases(t):
    return [f.strip() for f in re.split(r"(?<=[.!?…])[»”\"]?\s+", t.strip()) if norm(f)]


def cifras(f):
    """Números de una frase; «noventa y ocho» o «dos mil ocho» cuentan como uno."""
    n, dentro = 0, False
    for w in norm(f):
        if w in NUM or w.isdigit():
            n += not dentro
            dentro = True
        elif not (w == "y" and dentro):
            dentro = False
    return n


def buscar(trozo, ws, desde=0):
    q = norm(trozo)
    return next((i for i in range(desde, len(ws) - len(q) + 1) if q and ws[i:i + len(q)] == q), None)


def main():
    P = carpeta(argumentos(__doc__).parse_args().proyecto)
    trozos = re.split(r"^## *(.+)$", leer(P / "guion.md"), flags=re.M)
    bloques = [(t.strip(), re.sub(r"^#.*$", "", x, flags=re.M).strip()) for t, x in zip(trozos[1::2], trozos[2::2])]
    av, ws, ini = [], [], []
    for _, x in bloques:
        ini.append(len(ws))
        ws += norm(x)
    minuto = lambda i: f"{int(i / PPM)}:{int(i / PPM * 60 % 60):02d}"  # noqa: E731
    caps = [k for k, (t, _) in enumerate(bloques) if norm(t)[0] not in ("gancho", "suscribete", "cierre")]
    print(f"{len(ws)} palabras, unos {len(ws) / PPM:.1f} min\n")
    if not 2300 <= len(ws) <= 3600:
        av.append(f"DURACIÓN: {len(ws)} palabras; el vídeo debe durar de 12 a 18 minutos (2.300-3.600)")

    # gancho
    if not bloques or norm(bloques[0][0])[0] != "gancho":
        av.append("GANCHO: el guion no empieza por «## Gancho»")
    else:
        g = bloques[0][1]
        fs, n = frases(g), len(norm(g))
        if not 110 <= n <= 160:
            av.append(f"GANCHO: {n} palabras ({n / PPM * 60:.0f} s); lo ideal son 110-160")
        if len(norm(fs[0])) > 12:
            av.append(f"GANCHO: la primera frase tiene {len(norm(fs[0]))} palabras (máximo 12): «{fs[0]}»")
        if re.match(r"(hola|bienvenid|hoy|en este v|naci|en (mil|dos mil)|imagina|sabias)", " ".join(norm(fs[0]))):
            av.append(f"GANCHO: arranca como una introducción, no como una escena: «{fs[0]}»")
        if "?" not in g:
            av.append("GANCHO: no plantea ninguna pregunta")
        if sum(map(cifras, fs)) > 4:
            av.append(f"GANCHO: {sum(map(cifras, fs))} cifras; con 1-3 basta")
    if not 6 <= len(caps) <= 8:
        av.append(f"CAPÍTULOS: hay {len(caps)} (lo ideal son 6-8)")

    # frases y cifras
    for k, (t, x) in enumerate(bloques):
        fs = frases(x)
        if not fs:
            continue
        n, nc = len(norm(x)), sum(map(cifras, fs))
        if k in caps:
            if not 200 <= n <= 520:
                av.append(f"«{t}»: {n} palabras ({minuto(n)}); entre 1:00 y 2:35")
            if len(norm(fs[0])) > 12:
                av.append(f"«{t}»: la frase del semáforo tiene {len(norm(fs[0]))} palabras (máximo 12)")
            if nc >= 6 and 100 * nc / n > 5:
                av.append(f"«{t}»: {nc} cifras en {n} palabras: suena a lista de datos. Pasa cifras al gráfico")
        racha = 0
        for f in fs:
            racha = racha + 1 if cifras(f) else 0
            if racha == 3:
                av.append(f"«{t}»: tres frases seguidas con cifras, hasta «{f[:60]}»")
            if cifras(f) > 2:
                av.append(f"«{t}»: más de dos cifras en una frase: «{f[:70]}»")
            if len(norm(f)) > 28:
                av.append(f"«{t}»: frase de {len(norm(f))} palabras: «{f[:60]}…»")
        crono = [f for f in fs if re.match(r"(despues|luego|mas tarde|al ano siguiente|ese ano|en (el )?(mil|dos mil))\b", " ".join(norm(f)))]
        if len(crono) >= 3:
            av.append(f"«{t}»: {len(crono)} frases empiezan por fecha o «después»: es un calendario. Enlaza con «por eso» y «pero»")
        bajo = x.lower()
        av += [f"«{t}»: frase hecha, «{m}»" for m in MALOS if m in bajo]
    promesas = sum(x.lower().count(m) for _, x in bloques for m in PROMESA)
    if promesas > 2:
        av.append(f"HILOS: {promesas} promesas del tipo «más adelante» (máximo 2): que la pregunta la abra la historia")

    # hilos y giros
    if not (P / "hilos.json").exists():
        av.append("HILOS: falta hilos.json (guion.md, apartado 3): sin él no se puede comprobar la retención")
    else:
        h = leer_json(P / "hilos.json")
        tramos = []
        for q in h.get("hilos", []):
            a = buscar(q["abre"], ws)
            b = buscar(q["cierra"], ws, a or 0)
            if a is None or b is None:
                av.append(f"HILOS: «{q['pregunta']}»: no encuentro «{q['abre'] if a is None else q['cierra']}» en el guion" + ("" if a is None else " después de abrirlo"))
            else:
                tramos.append((a, b, q["pregunta"]))
        print("Hilos:")
        for a, b, q in sorted(tramos):
            print(f"  {minuto(a)} → {minuto(b)}  {q}")
        fin_h = ini[-1] if bloques and norm(bloques[-1][0])[0] == "cierre" else len(ws)
        hueco = None
        for i in range(0, fin_h, 20):
            if any(a <= i < b for a, b, _ in tramos):
                hueco = None
            elif hueco is None:
                hueco = i
            if hueco is not None and i - hueco == 60:
                av.append(f"HILOS: hacia {minuto(hueco)} no hay ninguna pregunta abierta")
        for k in caps:
            f = ini[k + 1] if k + 1 < len(ini) else len(ws)
            if k != caps[-1] and not any(a < f < b for a, b, _ in tramos):
                av.append(f"HILOS: «{bloques[k][0]}» termina sin nada pendiente")
        if tramos and caps and not any(a < (ini[1] if len(ini) > 1 else 0) and b >= ini[caps[-1]] for a, b, _ in tramos):
            av.append("HILOS: ningún hilo va del gancho hasta el último capítulo o el cierre")
        pos = []
        for g in h.get("giros", []):
            i = buscar(g, ws)
            av.append(f"GIROS: no encuentro «{g}»") if i is None else pos.append(i)
        puntos = [ini[caps[0]] if caps else 0, *sorted(pos), fin_h]
        for a, b in zip(puntos, puntos[1:]):
            if b - a > 1.6 * PPM:
                av.append(f"GIROS: de {minuto(a)} a {minuto(b)} no cambia nada (máximo, minuto y medio)")

    print("\nEl esqueleto, leído seguido (¿dan ganas de seguir? ¿cada final empuja al siguiente principio?):")
    for k, (t, x) in enumerate(bloques):
        fs = frases(x)
        if fs:
            print(f"  {minuto(ini[k])} {t}\n      ▸ {fs[0]}\n      ◂ {fs[-1]}")
    print()
    for a in av:
        print("  AVISO " + a)
    print(f"{len(av)} avisos." if av else "Sin avisos. Falta lo importante: el repaso en frío (guion.md, apartado 8).")


if __name__ == "__main__":
    main()
