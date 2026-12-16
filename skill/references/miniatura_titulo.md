# Miniatura, título y descripción

El estilo de miniatura de este canal **aún no está aprobado**: en el primer vídeo, enseña 4-6 opciones numeradas y apunta aquí la elegida.

## Miniatura: punto de partida
Busto del piloto en el centro y dos momentos de **su** vida a los lados, con contraste: el niño del kart / el campeón, o el triunfo / la caída. Banda superior con 3-5 palabras que no repitan el título («DE LA NADA A LA CIMA»).

Lo que ya sabemos que le gusta o rechaza (de Detective):
- Banda blanca con texto negro, nunca amarilla.
- Busto de frente, con cuello, hombros y pecho con su mono, cara tranquila o media sonrisa, centrado, y sobresaliendo por abajo.
- Proporciones naturales: «NORMAL realistic head-to-body proportions (not a bobblehead)». Nunca estirar ni ampliar un busto ya hecho: se genera otro.
- Trazo blanco fino y nítido (`scripts/trazo_mini.py`, 7 px a 1280).
- Las escenas de los lados, con la cara visible y reconocible, centradas en su hueco y con luz distinta cada una. Nada de fondos genéricos.

Imágenes: `mini_busto_a`, `mini_busto_b` (tipo `pegatina`) y cuatro `mini_<momento>` (tipo `escena`), con el busto aprobado de esa época como referencia; salen con Nano Banana 3. Pruebas: `python scripts/probar_minis.py <P> <busto>.png "izq|der" …`. La elegida, en `<P>/miniatura.json` y en `publico/miniatura.json`:
```json
{"texto": "DE LA NADA A LA CIMA", "centro": {"src": "img/mini_busto_a.png", "w": 751, "h": 1011},
 "izq": {"src": "img/mini_kart.jpg", "w": 1920, "h": 1080}, "der": {"src": "img/mini_titulo.jpg", "w": 1920, "h": 1080},
 "banda": "#FFFFFF", "tinta": "#1F1B24", "centroTop": 145, "centroDx": 0, "centroSobra": 75}
```
`montar.py --proyecto <P> --miniatura`. Mírala a 1280 × 720 antes de enseñarla.

## Título
Formato de serie: «La Historia Entera De Lewis Hamilton En 15 Minutos». La duración real tiene que redondear a 15. Propón 3: el de serie y dos con un giro («Lewis Hamilton: El Niño Que…»). Menos de 60 caracteres.

## Descripción (`<P>/descripcion.txt`)
1. Los 3 títulos.
2. 2-3 líneas de gancho, sin destripar.
3. Capítulos: `00:00 Introducción` y el inicio de cada bloque de `palabras.json` (el de Suscríbete no cuenta).
4. «Si te ha gustado, deja tu like 👍 y suscríbete 🔔» y una pregunta con «Te leo en comentarios 👇».
5. 3-4 hashtags.
6. Fuentes; créditos de fotos (`creditos_fotos.json`: autor, licencia, vía Wikimedia Commons); «Trazados: © OpenStreetMap contributors»; crédito de los mapas (`credito_mapas`); «Ilustraciones de elaboración propia. Canal no oficial, sin relación con Formula 1, MotoGP ni los equipos».
7. Tags, 500 caracteres como máximo (los que llevan espacios cuentan 2 más), de más a menos buscado.
