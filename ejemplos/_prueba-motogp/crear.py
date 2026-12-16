"""Prueba de categoría: MotoGP. Caras de prueba; voz muda."""
import json
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / "_catalogo-planos"))
import crear as c1  # noqa: E402

R, G2, D = "repsol_honda", "gresini", "ducati_lenovo"
LOGOS = {
    R: {"nombre": "Repsol Honda", "anios": "hasta 2024", "color": "#F36F21", "color2": "#E4002B", "color3": "#14256B", "origen": "enwiki:Repsol Honda Team.png", "recorte": [0, 0.42, 1, 0.58]},
    G2: {}, D: {}, "yamaha": {}, "honda": {}, "ducati": {}, "motogp": {},
}
G = {
    "vestuario": {"tipo": "vestuario", "titulo": "Una vida, tres monos", "equipos": [{"equipo": R, "anios": "2013 – 2023", "en": 0}, {"equipo": G2, "anios": "2024", "en": 2}, {"equipo": D, "anios": "2025 – hoy", "en": 4}]},
    "tabla": {"tipo": "tabla_pilotos", "sub": "Final de 2013", "filas": [{"nombre": "Márquez", "pais": "es", "equipo": R, "puntos": 334, "destaca": True}, {"nombre": "Lorenzo", "pais": "es", "equipo": "yamaha", "puntos": 330}, {"nombre": "Pedrosa", "pais": "es", "equipo": R, "puntos": 300}, {"nombre": "Rossi", "pais": "it", "equipo": "yamaha", "puntos": 237}]},
    "marcas": {"tipo": "tabla_constructores", "sub": "Final de 2013", "filas": [{"equipo": "honda", "puntos": 389}, {"equipo": "yamaha", "puntos": 381}, {"equipo": "ducati", "puntos": 155}]},
    "mercado": {"tipo": "mercado", "titulo": "Adiós a Honda", "equipos": [{"equipo": R, "pilotos": [{"nombre": "Márquez"}, {"nombre": "Mir"}]}, {"equipo": G2, "pilotos": [{"nombre": "Álex"}]}], "movimientos": [{"piloto": "Márquez", "a": G2, "en": 2}]},
    "moto": {"tipo": "coche", "equipo": R, "nombre": "RC213V", "anio": "2013", "notas": [{"texto": "Motor V4", "valor": "1000 cc", "x": 0.45, "y": 0.6}, {"texto": "Dorsal", "valor": "93", "x": 0.66, "y": 0.3}]},
    "foto": {"tipo": "fotofinish", "titulo": "Ejemplo de llegada", "diferencia": "0,023 segundos", "delante": {"nombre": "Piloto A", "color": "#E4002B"}, "detras": {"nombre": "Piloto B", "color": "#1F5FBF"}, "cambia": 2},
    "caida": {"tipo": "maniobra", "accion": "fuera", "a": {"nombre": "Piloto A", "color": "#F36F21"}, "texto": "A la grava", "cambia": 2},
    "campeon": {"tipo": "campeon", "anio": "2013", "nombre": "Márquez", "equipo": R, "puntos": 334},
}
if __name__ == "__main__":
    c1.crear(P, G, [], "motogp")
    (P / "logos.json").write_text(json.dumps(LOGOS, ensure_ascii=False, indent=1), encoding="utf-8")
