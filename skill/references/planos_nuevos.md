# Planos nacidos en cada vídeo

Lo escribe `scripts/planos_nuevos.py --cerrar`: no lo edites a mano. Se usan igual que los de `graficos.md` (`Z <id>` y su ficha en `graficos.json`). Cómo crear otro: `planos_a_medida.md`.

| Plano | La voz cuenta… | Campeonatos | Nació en |
|---|---|---|---|
| `pizarra_boxes` | lo que el equipo le enseña desde el muro: puesto, ventaja, vueltas que quedan | motogp, f1, indycar, resistencia | biblioteca (2026-12-16) |
| `manada` | un padre (o un rival) busca a un piloto entre muchos iguales y, de pronto, lo distingue | todos | lewis-hamilton (2026-12-17) |
| `reloj_partido` | lo que pasa en dos sitios a la vez mientras corren unos segundos decisivos | todos | lewis-hamilton (2026-12-17) |
| `rezagados` | unos coches doblados separan al líder de su rival y, de pronto, los apartan | todos | lewis-hamilton (2026-12-17) |
| `visera` | se baja la visera para esconder el miedo, o se vuelve transparente y deja ver lo que hay debajo | todos | michael-schumacher (2026-12-17) |
| `salida_boxes` | sale de boxes sin saber si llegará delante de su rival, que viene lanzado por la recta | todos | michael-schumacher (2026-12-17) |
| `contacto` | gira la llave y el motor no arranca (o arranca) | todos | carlos-sainz (2026-12-17) |
| `notas_copiloto` | el copiloto va leyendo la carretera: derecha, izquierda, frena, a fondo | rally | carlos-sainz (2026-12-17) |
| `tramo` | un coche recorre un tramo de rally y se queda parado antes de la meta | rally | carlos-sainz (2026-12-17) |

## `pizarra_boxes`
- `nombre`: a quién va dirigida
- `equipo`: logo y colores (o `color`)
- `lineas` (obligatorio): [{texto, rotulo, color, en}], 1-4. Corto, como en una pizarra real: «P2», «+1.4», «L5»
- `cambia`: palabra en la que el piloto pasa por delante
```json
{"pizarra_boxes": {"nombre": "Márquez", "equipo": "repsol_honda", "lineas": [{"rotulo": "Puesto", "texto": "P2"}, {"rotulo": "Distancia", "texto": "+0.4"}, {"rotulo": "Vueltas", "texto": "L3"}]}}
```
- **Aprendido**: De 4 a 6 s. Como mucho 4 líneas y textos muy cortos; el piloto pasa al final, cuando ya se ha leído todo.

## `manada`
- `color` (obligatorio): color del casco que se distingue
- `encuentra`: false: los prismáticos buscan y no dan con él (todos iguales); true: en `cambia` se enciende su casco y se centran en él
- `cambia`: palabra en la que lo ve
- `nombre`: cartel opcional al encontrarlo
```json
{"manada": {"color": "#FFC400", "encuentra": true}}
```
- **Aprendido**: Prismáticos que buscan entre karts iguales y encienden el casco: sirve para «no sabe cuál es». Dos usos, pregunta y respuesta.

## `reloj_partido`
- `izq` (obligatorio): {img, texto}: lo que se ve primero, a pantalla completa
- `der` (obligatorio): {img, texto}: lo que pasa a la vez en otro sitio
- `segundos` (obligatorio): hasta dónde cuenta el reloj
- `cambia`: palabra en la que se parte la pantalla
```json
{"reloj_partido": {"izq": {"img": "senna_bandera", "texto": "Ferrari"}, "der": {"img": "imola_vista", "texto": "Última curva"}, "segundos": 39}}
```
- **Aprendido**: Funciona con dos escenas a pantalla completa de ambientes opuestos (garaje rojo de fiesta / coche blanco bajo la lluvia). La segunda imagen entra cuando la voz la nombra. Necesita 6-9 s.

## `rezagados`
- `lider` (obligatorio): {nombre, color}
- `rival` (obligatorio): {nombre, color}
- `cuantos` (obligatorio): coches en medio (1-7)
- `pasan`: true: en `cambia` se van y el rival se pega al líder; sin él, están en medio y numerados
- `cambia`: palabra en la que los apartan
```json
{"rezagados": {"lider": {"nombre": "Lewis", "color": "#00A19B"}, "rival": {"nombre": "Max", "color": "#1E2A5A"}, "cuantos": 5, "pasan": true}}
```
- **Aprendido**: Se usa dos veces a propósito: primero los coches en medio y luego cuando los quitan. Entre las dos, una escena. Se entiende sin saber de F1.

## `visera`
- `img` (obligatorio): primer plano de los ojos del piloto (escena)
- `color` (obligatorio): color del casco
- `franja`: color de la franja del casco (opcional)
- `abre`: true: empieza bajada y en `cambia` se ve lo que hay detrás; sin él, en `cambia` baja y lo tapa
- `cambia`: palabra en la que baja o se abre
```json
{"visera": {"img": "senna_bandera", "color": "#F4F4F4", "franja": "#1F6FB5"}}
```
- **Aprendido**: Dos veces en el vídeo: bajada tapa el miedo, levantada lo enseña. Funciona si la segunda vez la voz no lo explica.

## `salida_boxes`
- `sale` (obligatorio): {nombre, color}: quien sale de boxes
- `rival` (obligatorio): {nombre, color}: quien viene por la recta
- `limite`: velocidad en boxes, para la señal (opcional)
- `radio`: frase real de la radio (opcional)
- `en`: palabra en la que entra la radio
- `cambia`: palabra en la que se juntan; el de boxes queda delante
```json
{"salida_boxes": {"sale": {"nombre": "Michael", "color": "#D11F26"}, "rival": {"nombre": "Mika", "color": "#B9BEC6"}, "limite": "80", "radio": "«Pinta bien»"}}
```
- **Aprendido**: Se entiende a la primera quién sale delante; acompañar con la frase de radio real y nada más en pantalla.

## `contacto`
- `titulo`: lugar y año, corto
- `color`: color de la llave (opcional)
- `giros` (obligatorio): [{en, texto}]: cada intento que falla; texto corto debajo del cuentavueltas (opcional)
- `arranca`: true: en `cambia` el motor arranca de verdad
- `cambia`: palabra en la que arranca
```json
{"contacto": {"titulo": "Cataluña, 1991", "giros": [{"texto": "Nada"}, {"texto": "Nada"}]}}
```
- **Aprendido**: La llave que vuelve: el mismo contacto en tres momentos (no arranca en 1991, no arranca a 500 m de la meta en 1998, arranca en el Dakar 2027). Con arranca:true suena el motor.

## `notas_copiloto`
- `notas` (obligatorio): [{texto, giro, en}], 2-5. giro: derecha, izquierda, frena o fondo
- `color`: centro del volante
- `noche`: true: de noche
```json
{"notas_copiloto": {"notas": [{"texto": "Derecha", "giro": "derecha"}, {"texto": "Izquierda", "giro": "izquierda"}, {"texto": "¡Frena!", "giro": "frena"}, {"texto": "A fondo", "giro": "fondo"}]}}
```
- **Aprendido**: Notas del copiloto como carteles sobre la carretera: sirve para explicar qué hace el copiloto a quien no sabe de rallies.

## `tramo`
- `titulo`: carrera y tramo
- `km` (obligatorio): longitud del tramo
- `color` (obligatorio): color del coche
- `inicio`: km en el que empieza el plano (0)
- `para` (obligatorio): km en el que acaba o se para
- `resta`: lo que le faltaba: «500 metros»
- `llega`: palabra en la que llega a ese km, si no se para
- `cambia`: palabra en la que se rompe y sale humo
```json
{"tramo": {"titulo": "Gran Bretaña 1998, último tramo", "km": 27, "para": 26.3, "color": "#1F9A55", "resta": "500 metros"}}
```
- **Aprendido**: Tramo visto desde arriba con km; el coche se para a 500 m. El km de inicio se llama inicio, nunca desde (choca con el tiempo del plano).
