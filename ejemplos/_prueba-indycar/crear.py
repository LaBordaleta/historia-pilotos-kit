"""Prueba de categoría: IndyCar, con un hueco de logo sin rellenar (Andretti). Caras de prueba; voz muda."""
import json
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parent / "_catalogo-planos"))
import crear as c1  # noqa: E402

GA, PE = "ganassi", "penske"
LOGOS = {
    GA: {"nombre": "Chip Ganassi", "anios": "antiguo (con Felix Sabates)", "color": "#1F5FBF", "color2": "#E4002B", "color3": "#FFFFFF", "origen": "commons:CHANCLETA.png"},
    PE: {"nombre": "Team Penske", "anios": "IndyCar", "color": "#E4002B", "color2": "#16141A", "color3": "#FFFFFF", "origen": "commons:Team Penske logo.svg"},
    "andretti": {"nombre": "Andretti", "anios": "IndyCar", "color": "#14256B", "color2": "#E4002B"}, "mclaren": {}, "indycar": {},
}
G = {
    "tabla": {"tipo": "tabla_pilotos", "sub": "Final de 2021", "filas": [{"nombre": "Palou", "pais": "es", "equipo": GA, "puntos": 549, "destaca": True}, {"nombre": "Newgarden", "pais": "us", "equipo": PE, "puntos": 511}, {"nombre": "O'Ward", "pais": "mx", "equipo": "mclaren", "puntos": 487}]},
    "hueco": {"tipo": "escuderia", "equipo": "andretti", "datos": [{"texto": "Hueco de logo sin rellenar", "valor": "?"}]},
    "campeon": {"tipo": "campeon", "anio": "2021", "nombre": "Palou", "equipo": GA, "puntos": 549},
}
if __name__ == "__main__":
    c1.crear(P, G, [], "indycar")
    (P / "logos.json").write_text(json.dumps(LOGOS, ensure_ascii=False, indent=1), encoding="utf-8")
