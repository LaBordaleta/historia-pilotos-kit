"""Segunda parte del catálogo: el mundial, los fichajes, la vida y los momentos de pista. Voz muda; ejemplo de formato.
  python crear.py   y luego   construir_planos.py <carpeta> y montar.py --proyecto <carpeta> --hojas
Las caras son las de prueba (Senna): no corresponden a los nombres. `contrato` y `llamada` llevan texto de muestra."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / "_catalogo-planos"))
import crear as c1  # noqa: E402

S = "senna_retrato"
F, M = "ferrari_escudo", "mclaren_mercedes"
PIL = [("Hamilton", "gb", M, 98, 94, 5), ("Massa", "br", F, 97, 87, 6), ("Räikkönen", "fi", F, 75, 69, 2), ("Kubica", "pl", "bmw_sauber", 75, 75, 1), ("Alonso", "es", "renault", 61, 53, 2),
       ("Heidfeld", "de", "bmw_sauber", 60, 60, 0), ("Kovalainen", "fi", M, 53, 51, 1), ("Vettel", "de", "tororosso", 35, 30, 1)]
CON = [(F, 172, 156, [("Massa", 97), ("Räikkönen", 75)]), (M, 151, 145, [("Hamilton", 98), ("Kovalainen", 53)]), ("bmw_sauber", 135, 135, [("Kubica", 75), ("Heidfeld", 60)]), ("renault", 80, 72, [("Alonso", 61), ("Piquet", 19)]),
       ("toyota_f1", 56, 52, [("Trulli", 31), ("Glock", 25)]), ("tororosso", 39, 34, [("Vettel", 35), ("Bourdais", 4)])]
G = {
    "tabla_pilotos": {"tipo": "tabla_pilotos", "sub": "Final de 2008", "cambia": 2.4, "filas": [{"nombre": n, "pais": b, "equipo": e, "puntos": p, "antes": a, "victorias": v, **({"destaca": True, "img": S} if n == "Hamilton" else {})} for n, b, e, p, a, v in PIL]},
    "tabla_constructores": {"tipo": "tabla_constructores", "sub": "Final de 2008", "filas": [{"equipo": e, "puntos": p, "pilotos": [{"nombre": n, "puntos": q} for n, q in r], **({"destaca": True} if e == F else {})} for e, p, _, r in CON]},
    "constructores_corta": {"tipo": "tabla_constructores", "titulo": "Constructores 2025", "filas": [{"equipo": "mclaren", "puntos": 833}, {"equipo": "mercedes", "puntos": 469}, {"equipo": "redbull", "puntos": 451}, {"equipo": F, "puntos": 398}]},
    "distancia": {"tipo": "distancia", "titulo": "Mundial 2008", "desde_puntos": 60, "izq": {"nombre": "Hamilton", "equipo": M, "color": "#E4002B", "img": S}, "der": {"nombre": "Massa", "equipo": F, "color": "#8B0000"}, "etapas": [{"texto": "Antes de Brasil", "izq": 94, "der": 87, "en": 0.3}, {"texto": "Final", "izq": 98, "der": 97, "en": 3}]},
    "reparto_puntos": {"tipo": "reparto_puntos", "titulo": "Puntos en 2008", "sistema": [10, 8, 6, 5, 4, 3, 2, 1], "marca": 5, "nombre": "Hamilton", "en": 2.5},
    "campeon": {"tipo": "campeon", "anio": "2008", "nombre": "Hamilton", "equipo": M, "puntos": 98},
    "mercado": {"tipo": "mercado", "titulo": "El baile de 2013", "equipos": [{"equipo": "sauber", "pilotos": [{"nombre": "Pérez"}, {"nombre": "Kobayashi"}]}, {"equipo": M, "pilotos": [{"nombre": "Hamilton", "img": S}, {"nombre": "Button"}]}, {"equipo": "mercedes_2013", "pilotos": [{"nombre": "Rosberg"}, {"nombre": "Schumacher"}]}],
                "movimientos": [{"piloto": "Schumacher", "a": "fuera", "en": 1.5}, {"piloto": "Hamilton", "a": "mercedes_2013", "en": 2.6}, {"piloto": "Pérez", "a": M, "en": 3.8}]},
    "contrato": {"tipo": "contrato", "nombre": "Lewis Hamilton", "equipo": F, "clausulas": [{"texto": "Desde", "valor": "2025"}, {"texto": "Duración", "valor": "Varios años"}, {"texto": "Dorsal", "valor": "44"}], "firma": 2.8, "sello": "Firmado"},
    "oficial": {"tipo": "oficial", "nombre": "Hamilton", "equipo": F, "titular": "Hamilton ficha por Ferrari", "en": 0.3},
    "llamada": {"tipo": "llamada", "nombre": "Ron Dennis", "equipo": M, "color": "#E4002B", "texto": "Aquí, lo que se sabe de la llamada.", "contesta": 2.2, "en": 3},
    "carnet": {"tipo": "carnet", "nombre": "Lewis Hamilton", "pais": "gb", "color": "#1E2A5A", "img": S, "datos": [{"texto": "Nace", "valor": "7 de enero de 1985"}, {"texto": "En", "valor": "Stevenage, Inglaterra"}, {"texto": "Debut en F1", "valor": "Australia 2007"}]},
    "escalera": {"tipo": "escalera", "titulo": "El camino a la Fórmula 1", "nombre": "Hamilton", "img": S, "peldanos": [{"texto": "Karting", "anio": "1993", "color": "#2E9E5B", "en": 0.4}, {"texto": "F. Renault", "anio": "2003", "color": "#FFC93C", "en": 1.4}, {"texto": "Fórmula 3", "anio": "2005", "color": "#1F5FBF", "en": 2.3}, {"texto": "GP2", "anio": "2006", "color": "#8A4FBF", "en": 3.2}, {"texto": "Fórmula 1", "anio": "2007", "equipo": M, "color": "#E4002B", "en": 4.1}]},
    "lesiones": {"tipo": "lesiones", "titulo": "Marc Márquez", "zonas": [{"zona": "brazo_der", "texto": "Húmero, 2020", "en": 1}, {"zona": "cabeza", "texto": "Visión doble, 2021", "en": 2.5}]},
    "sancion": {"tipo": "sancion", "nombre": "Schumacher", "equipo": F, "motivo": "Choque con Villeneuve en Jerez, 1997", "castigo": "Fuera del mundial", "en": 1, "sella": 3},
    "balanza": {"tipo": "balanza", "titulo": "¿Me quedo o me voy?", "izq": {"nombre": "Seguir", "equipo": M, "razones": [{"texto": "Coche ganador", "peso": 1, "en": 0.6}]}, "der": {"nombre": "Marcharse", "equipo": "mercedes_2013", "razones": [{"texto": "Proyecto nuevo", "peso": 1, "en": 1.8}, {"texto": "Más libertad", "peso": 1.5, "en": 3}]}},
    "gran_premio": {"tipo": "gran_premio", "nombre": "Brasil", "pais": "br", "dia": "2 de noviembre de 2008", "clima": "lluvia", "datos": [{"texto": "Circuito", "valor": "Interlagos"}, {"texto": "Vueltas", "valor": "71"}, {"texto": "Carrera", "valor": "18 de 18"}]},
    "hito": {"tipo": "hito", "grande": "1.ª", "texto": "Victoria", "detalle": "Canadá 2007", "equipo": M, "img": "senna_mclaren", "confeti": True},
    "cromos": {"tipo": "cromos", "titulo": "Los pilotos de 2007", "cromos": [{"nombre": "Alonso", "equipo": M, "color": "#0078C1", "pais": "es", "dorsal": "1", "en": 0.4, "datos": [{"texto": "Mundiales", "valor": "2"}, {"texto": "Edad", "valor": "25"}]}, {"nombre": "Hamilton", "equipo": M, "color": "#E4002B", "pais": "gb", "dorsal": "2", "img": S, "oro": True, "en": 1.8, "datos": [{"texto": "Mundiales", "valor": "0"}, {"texto": "Edad", "valor": "22"}]}]},
    "maniobra_adelanta": {"tipo": "maniobra", "titulo": "Última curva", "accion": "adelanta", "a": {"nombre": "Hamilton", "color": "#E4002B"}, "b": {"nombre": "Glock", "color": "#FFFFFF"}, "texto": "¡Quinto!", "cambia": 3},
    "maniobra_choque": {"tipo": "maniobra", "accion": "choque", "a": {"nombre": "Piloto A", "color": "#1F5FBF"}, "b": {"nombre": "Piloto B", "color": "#FF8000"}, "texto": "Los dos fuera", "cambia": 3},
    "maniobra_trompo": {"tipo": "maniobra", "accion": "trompo", "a": {"nombre": "Piloto A", "color": "#00A19B"}, "texto": "Trompo", "cambia": 3},
    "maniobra_fuera": {"tipo": "maniobra", "accion": "fuera", "a": {"nombre": "Piloto A", "color": "#E4002B"}, "texto": "A la grava", "cambia": 2},
}
if __name__ == "__main__":
    c1.crear(P, G, [])
