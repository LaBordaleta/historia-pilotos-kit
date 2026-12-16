"""Catálogo de todos los planos del motor, con voz muda. Sirve de muestra y de ejemplo de formato de graficos.json.
  python crear.py   y luego   montar.py --proyecto <esta carpeta> --hojas
Las imágenes son las de prueba (Senna): no corresponden a los nombres."""
import json
import shutil
import wave
from pathlib import Path

P = Path(__file__).resolve().parent
OTRO = P.parent / "_prueba-graficos"
SEG = 6.0
S = "senna_retrato"
HAM = {"nombre": "Hamilton", "equipo": "mercedes"}
G = {
    "vestuario": {"tipo": "vestuario", "titulo": "Una vida, tres monos", "equipos": [
        {"equipo": "mclaren_mercedes", "nombre": "McLaren", "anios": "2007 – 2012", "en": 0}, {"equipo": "mercedes_2013", "anios": "2013 – 2024", "en": 2}, {"equipo": "ferrari_escudo", "anios": "2025 – hoy", "en": 4}]},
    "taquilla": {"tipo": "taquilla", "titulo": "Todos sus equipos", "equipos": [
        {"equipo": "minardi", "anios": "2001"}, {"equipo": "renault", "anios": "2003 – 2006"}, {"equipo": "mclaren_mercedes", "nombre": "McLaren", "anios": "2007"}, {"equipo": "ferrari_escudo", "anios": "2010 – 2014"}, {"equipo": "alpine", "anios": "2021 – 2022"}, {"equipo": "astonmartin", "anios": "2023 – hoy"}]},
    "fichaje": {"tipo": "fichaje", "de": {"equipo": "mercedes_2013"}, "a": {"equipo": "ferrari_escudo"}, "anio": "2025", "cambia": 2},
    "escuderia": {"tipo": "escuderia", "equipo": "ferrari_escudo", "datos": [{"texto": "Año de fundación", "valor": "1929"}, {"texto": "Debut en Fórmula 1", "valor": "1950"}, {"texto": "Mundiales de constructores", "valor": "16"}]},
    "coche": {"tipo": "coche", "equipo": "mclaren_mercedes", "nombre": "MP4-23", "anio": "2008", "notas": [
        {"texto": "Motor Mercedes V8", "valor": "2.4 L", "x": 0.28, "y": 0.35}, {"texto": "Dorsal", "valor": "22", "x": 0.88, "y": 0.72}, {"texto": "Campeón del mundo", "valor": "2008", "x": 0.52, "y": 0.35}, {"texto": "Neumáticos con canales", "x": 0.21, "y": 0.75}]},
    "dorsal": {"tipo": "dorsal", "equipo": "mercedes", "numero": "44", "nombre": "Hamilton", "img": S, "en": 0.6},
    "vitrina": {"tipo": "vitrina", "titulo": "Sus cascos", "objetos": [{"img": "casco_senna", "anio": "1984", "texto": "Toleman", "color": "#14256B"}, {"img": "casco_senna", "anio": "1985", "texto": "Lotus", "color": "#C9A13B"}, {"img": "casco_senna", "anio": "1988", "texto": "McLaren", "color": "#E4002B"}, {"equipo": "williams_clasico", "anio": "1994", "texto": "Williams"}]},
    "comparativa": {"tipo": "comparativa", "titulo": "Frente a frente", "izq": HAM, "der": {"nombre": "Schumacher", "equipo": "ferrari_escudo"}, "metricas": [
        {"texto": "Mundiales", "izq": 7, "der": 7}, {"texto": "Victorias", "izq": 105, "der": 91}, {"texto": "Poles", "izq": 104, "der": 68}]},
    "companeros": {"tipo": "companeros", "titulo": "Victorias contra su compañero", "nombre": "Hamilton", "equipo": "mclaren", "img": S, "rivales": [
        {"nombre": "Alonso", "anios": "2007", "gana": 4, "pierde": 4, "color": "#0078C1"}, {"nombre": "Kovalainen", "anios": "2008 – 2009", "gana": 7, "pierde": 1, "color": "#8A9097"}, {"nombre": "Button", "anios": "2010 – 2012", "gana": 10, "pierde": 8, "color": "#E4002B"}, {"nombre": "Rosberg", "anios": "2013 – 2016", "gana": 32, "pierde": 22, "color": "#00A19B"}]},
    "barras": {"tipo": "barras", "titulo": "Victorias por temporada", "barras": [{"anio": a, "valor": v, "equipo": e} for a, v, e in
        [("07", 4, "mclaren_mercedes"), ("08", 5, "mclaren_mercedes"), ("09", 2, "mclaren_mercedes"), ("10", 3, "mclaren_mercedes"), ("11", 3, "mclaren_mercedes"), ("12", 4, "mclaren_mercedes"), ("13", 1, "mercedes_2013"), ("14", 11, "mercedes_2013"), ("15", 10, "mercedes_2013"),
         ("16", 10, "mercedes_2013"), ("17", 9, "mercedes_2013"), ("18", 11, "mercedes_2013"), ("19", 11, "mercedes_2013"), ("20", 11, "mercedes_2013"), ("21", 8, "mercedes_2013"), ("22", 0, "mercedes_2013"), ("23", 0, "mercedes_2013"), ("24", 2, "mercedes_2013")]]},
    "carrera_barras": {"tipo": "carrera_barras", "titulo": "Victorias en la historia", "etiquetas": ["2006", "2010", "2014", "2018", "2020", "2024"], "series": [
        {"nombre": "Hamilton", "equipo": "mercedes_2013", "valores": [0, 14, 33, 73, 95, 105], "destaca": True}, {"nombre": "Schumacher", "equipo": "ferrari_escudo", "valores": [91] * 6}, {"nombre": "Vettel", "equipo": "redbull_2005", "valores": [0, 10, 39, 52, 53, 53]}, {"nombre": "Prost", "color": "#1F5FBF", "valores": [51] * 6}, {"nombre": "Senna", "color": "#E4002B", "img": S, "valores": [41] * 6}]},
    "temporada": {"tipo": "temporada", "titulo": "Mundial 2008", "carreras": [{"nombre": a, "puesto": b} for a, b in [("Australia", 1), ("Malasia", 5), ("Baréin", 13), ("España", 3), ("Turquía", 2), ("Mónaco", 1), ("Canadá", "AB"), ("Francia", 10), ("G. Bretaña", 1), ("Alemania", 1), ("Hungría", 5), ("Europa", 2), ("Bélgica", 3), ("Italia", 7), ("Singapur", 3), ("Japón", 12), ("China", 1), ("Brasil", 5)]]},
    "dinero": {"tipo": "dinero", "titulo": "Ejemplo de sueldos", "unidad": "M$", "filas": [{"equipo": "mclaren_mercedes", "nombre": "McLaren", "valor": 10}, {"equipo": "mercedes_2013", "valor": 30}, {"equipo": "ferrari_escudo", "valor": 60}]},
    "cifras": {"tipo": "cifras", "titulo": "Una bestia", "cifras": [{"valor": 7, "texto": "Mundiales", "color": "#FFC93C"}, {"valor": 105, "texto": "Victorias", "color": "#00A19B"}, {"valor": 104, "texto": "Poles", "color": "#E4002B"}]},
    "porcentaje": {"tipo": "porcentaje", "titulo": "Temporada 2020", "parte": 11, "total": 17, "texto": "11 de 17 carreras"},
    "podio": {"tipo": "podio", "titulo": "Brasil 2008", "puestos": [{"puesto": 3, "nombre": "Räikkönen", "equipo": "ferrari_escudo"}, {"puesto": 2, "nombre": "Alonso", "equipo": "renault"}, {"puesto": 1, "nombre": "Massa", "equipo": "ferrari_escudo", "img": S}]},
    "tiempos": {"tipo": "tiempos", "titulo": "Ejemplo de clasificación", "filas": [{"nombre": "Hamilton", "equipo": "mclaren", "tiempo": "1:12.458", "destaca": True, "diferencia": "POLE"}, {"nombre": "Massa", "equipo": "ferrari_letras", "tiempo": "1:12.503", "diferencia": "+0,045"}, {"nombre": "Alonso", "equipo": "renault", "tiempo": "1:12.967", "diferencia": "+0,509"}]},
    "fotofinish": {"tipo": "fotofinish", "titulo": "Monza 1971", "diferencia": "0,010 segundos", "delante": {"nombre": "Gethin", "color": "#C9CDD3"}, "detras": {"nombre": "Peterson", "color": "#E4002B"}, "cambia": 2},
    "estrategia": {"tipo": "estrategia", "titulo": "Ejemplo de paradas", "vueltas": 58, "filas": [{"nombre": "Hamilton", "color": "#00A19B", "tandas": [{"goma": "blando", "vueltas": 14}, {"goma": "duro", "vueltas": 44}]}, {"nombre": "Verstappen", "color": "#1E2A5A", "tandas": [{"goma": "medio", "vueltas": 13}, {"goma": "duro", "vueltas": 23}, {"goma": "duro", "vueltas": 17}, {"goma": "blando", "vueltas": 5}]}]},
    "radio": {"tipo": "radio", "equipo": "mercedes_2013", "nombre": "Ingeniero", "texto": "Aquí va la frase de la radio, traducida y con su fuente, palabra a palabra."},
    "portada": {"tipo": "portada", "cabecera": "LA CARRERA", "titular": "Campeón en la última curva", "entradilla": "El mundial se decide a segundos de la meta", "dia": "3 de noviembre de 2008", "img": "senna_bandera"},
    "cuentas": {"tipo": "cuentas", "titulo": "Para ser campeón", "img": S, "condiciones": [{"texto": "Acabar quinto o mejor", "ok": True, "en": 0.6, "resuelve": 4.2}, {"texto": "O que Massa no gane", "ok": False, "en": 1.4, "resuelve": 3}]},
    "relaciones": {"tipo": "relaciones", "centro": {"nombre": "Hamilton", "equipo": "mclaren", "img": S}, "personas": [{"nombre": "Anthony", "rol": "Su padre"}, {"nombre": "Ron Dennis", "rol": "El jefe", "equipo": "mclaren"}, {"nombre": "Alonso", "rol": "El rival en casa", "rival": True}, {"nombre": "Rosberg", "rol": "De amigo a enemigo", "rival": True}]},
    "vinetas": {"tipo": "vinetas", "vinetas": [{"img": "senna_bandera", "texto": "La salida"}, {"img": "imola_vista", "texto": "La curva"}, {"img": "senna_bandera", "texto": "La meta"}]},
    "antes_despues": {"tipo": "antes_despues", "antes": {"img": "imola_vista", "texto": "1994"}, "despues": {"img": "senna_bandera", "texto": "Hoy"}, "cambia": 2},
    "cronometro": {"tipo": "cronometro", "titulo": "Parada en boxes", "segundos": 1.8, "decimales": 2, "texto": "Récord mundial", "color": "#FF8000"},
    "bandera": {"tipo": "bandera", "bandera": "roja", "texto": "Carrera parada"},
    "bandera2": {"tipo": "bandera", "bandera": "cuadros", "texto": "Fin de carrera"},
    "duelo": {"tipo": "duelo", "izq": {"nombre": "Senna", "equipo": "mclaren_simbolo", "color": "#E4002B", "img": S}, "der": {"nombre": "Schumacher", "equipo": "benetton"}, "datos": [{"texto": "Poles", "izq": 65, "der": 68}, {"texto": "Mundiales", "izq": 3, "der": 7}]},
    "trayectoria": {"tipo": "trayectoria", "titulo": "Su carrera", "hitos": [{"anio": "2007", "texto": "McLaren", "equipo": "mclaren_mercedes", "color": "#8A9097"}, {"anio": "2008", "texto": "Campeón", "equipo": "mclaren_mercedes", "color": "#E4002B", "campeon": True}, {"anio": "2013", "texto": "Mercedes", "equipo": "mercedes_2013"}, {"anio": "2025", "texto": "Ferrari", "equipo": "ferrari_escudo"}]},
    "clasificacion": {"tipo": "clasificacion", "titulo": "Mundial 2008", "cambia": 2, "filas": [{"nombre": "Hamilton", "equipo": "mclaren_simbolo", "puntos": 98, "antes": 94, "destaca": True}, {"nombre": "Massa", "equipo": "ferrari_escudo", "puntos": 97, "antes": 97}, {"nombre": "Räikkönen", "equipo": "ferrari_escudo", "puntos": 75}, {"nombre": "Kubica", "equipo": "bmw_sauber", "color": "#14256B", "puntos": 75}]},
}
FX = ["lluvia", "humo", "velocidad", "confeti", "chispas", "flashes", "recuerdo"]


def crear(P, G, resto, categoria="f1"):
    P.mkdir(exist_ok=True)
    (P / "tema.json").write_text(json.dumps({"categoria": categoria}), encoding="utf-8")
    NUM = "uno dos tres cuatro cinco seis siete ocho nueve diez".split()
    palabras, bloques, txt, guion, t = [], [], [], [], 0.0
    lista = [("Z", g) for g in G] + list(resto)
    for n, (o, v) in enumerate(lista):
        clave = f"{v.replace('_', '')}{'plano' if o == 'Z' else 'capa' if o == 'FX' else 'logo' if o == 'L' else 'semaforo'}"
        ws = [clave] + NUM * 2
        for i, w in enumerate(ws):
            palabras.append({"t": w, "ini": round(t + i * SEG / len(ws), 3), "fin": round(t + (i + 1) * SEG / len(ws) - 0.02, 3)})
        t += SEG
        if o == "K":
            txt += ["== mclaren"]
            guion += ["## Capítulo"]
        txt.append("@ " + clave)
        txt += {"Z": [f"Z {v}"], "FX": ["E senna_bandera acerca", f"FX {v}"], "K": ["K"], "L": ["P", "+ senna_mclaren r", "L mclaren | cuatro", "L ferrari_escudo | ocho"]}[o]
        guion.append(" ".join(ws))
    (P / "guion.md").write_text("## Gancho\n" + "\n".join(guion), encoding="utf-8")
    (P / "planos.txt").write_text("== gancho\n" + "\n".join(txt) + "\n", encoding="utf-8")
    (P / "palabras.json").write_text(json.dumps({"duracion": t, "bloques": [{"n": 1, "titulo": "Gancho", "inicio": 0.0, "fin": t - SEG}, {"n": 2, "titulo": "Capítulo", "inicio": t - SEG, "fin": t}], "palabras": palabras}, ensure_ascii=False), encoding="utf-8")
    (P / "graficos.json").write_text(json.dumps(G, ensure_ascii=False, indent=1), encoding="utf-8")
    (P / "capitulos.json").write_text(json.dumps({"mclaren": {"titulo": "Enemigo en casa", "anios": "2007", "color": "#E4002B", "equipo": "mclaren_mercedes", "cara": S, "animo": "accion"}}, ensure_ascii=False, indent=1), encoding="utf-8")
    (P / "mapas.json").write_text("{}", encoding="utf-8")
    ims = json.loads((OTRO / "imagenes.json").read_text(encoding="utf-8"))
    for i in ims["imagenes"]:  # ejemplo de logo real estampado (logos.py --poner)
        if i["id"] == "senna_mclaren":
            i["logos"] = [{"equipo": "mclaren", "x": 0.585, "y": 0.50, "ancho": 0.19, "placa": True}]
    (P / "imagenes.json").write_text(json.dumps(ims, ensure_ascii=False, indent=1), encoding="utf-8")
    shutil.copytree(OTRO / "publico" / "img", P / "publico" / "img", dirs_exist_ok=True)
    shutil.copy2(OTRO / "publico" / "medidas.json", P / "publico" / "medidas.json")
    with wave.open(str(P / "voz.wav"), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(44100)
        w.writeframes(b"\0\0" * int(44100 * t))
    print(len(lista), "planos,", t, "s")


if __name__ == "__main__":
    crear(P, G, [("FX", f) for f in FX] + [("L", "mclaren"), ("K", "mclaren")])
