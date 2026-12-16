# Planos nacidos en cada vídeo

Lo escribe `scripts/planos_nuevos.py --cerrar`: no lo edites a mano. Se usan igual que los de `graficos.md` (`Z <id>` y su ficha en `graficos.json`). Cómo crear otro: `planos_a_medida.md`.

| Plano | La voz cuenta… | Campeonatos | Nació en |
|---|---|---|---|
| `pizarra_boxes` | lo que el equipo le enseña desde el muro: puesto, ventaja, vueltas que quedan | motogp, f1, indycar, resistencia | biblioteca (2026-12-16) |

## `pizarra_boxes`
- `nombre`: a quién va dirigida
- `equipo`: logo y colores (o `color`)
- `lineas` (obligatorio): [{texto, rotulo, color, en}], 1-4. Corto, como en una pizarra real: «P2», «+1.4», «L5»
- `cambia`: palabra en la que el piloto pasa por delante
```json
{"pizarra_boxes": {"nombre": "Márquez", "equipo": "repsol_honda", "lineas": [{"rotulo": "Puesto", "texto": "P2"}, {"rotulo": "Distancia", "texto": "+0.4"}, {"rotulo": "Vueltas", "texto": "L3"}]}}
```
- **Aprendido**: De 4 a 6 s. Como mucho 4 líneas y textos muy cortos; el piloto pasa al final, cuando ya se ha leído todo.
