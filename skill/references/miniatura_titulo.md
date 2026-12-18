# Miniatura, título y descripción

## Miniatura: el molde del canal (idea del usuario, 2026-12-17)
Referencia que pasó: un vídeo «VIETNAM 1955 – 1975». Falta que apruebe la primera; apunta aquí la elegida.
- **Piloto a la izquierda**, grande, de pecho para arriba, gesto que cuente algo, en la caricatura del vídeo.
- **Su nombre en grande** arriba a la derecha, **las fechas debajo** en amarillo y un emblema pequeño al lado (su dorsal o su casco, no el logo de un equipo).
- Fondo abierto y limpio de su mundo, con uno o dos elementos pequeños a lo lejos. Nada que compita con la cara y el nombre.
- Si vive, «1985 – HOY»: dos años cerrados parecen una muerte.
- Se **genera** la ilustración (persona y fondo) con hueco a la derecha y se **construye** encima el texto. Enseña 3 versiones numeradas.

El montaje de busto centrado y dos escenas a los lados (abajo) es de Detective: solo si lo pide.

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
Formato de serie: «La Historia Entera De Lewis Hamilton En 15 Minutos». Los minutos son los reales del vídeo (12 a 18), redondeados. Propón 3: el de serie y dos con un giro («Lewis Hamilton: El Niño Que…»). Menos de 60 caracteres.

## Descripción (`<P>/descripcion.txt`)
1. Los 3 títulos.
2. 2-3 líneas de gancho, sin destripar.
3. Capítulos: `00:00 Introducción` y el inicio de cada bloque de `palabras.json` (el de Suscríbete no cuenta).
4. «Si te ha gustado, deja tu like 👍 y suscríbete 🔔» y una pregunta con «Te leo en comentarios 👇».
5. 3-4 hashtags.
6. Fuentes; créditos de fotos (`creditos_fotos.json`: autor, licencia, vía Wikimedia Commons); «Trazados: © OpenStreetMap contributors»; crédito de los mapas (`credito_mapas`); «Ilustraciones de elaboración propia. Canal no oficial, sin relación con Formula 1, MotoGP ni los equipos».
7. Tags, 500 caracteres como máximo (los que llevan espacios cuentan 2 más), de más a menos buscado.

### Mono con logos reales en la miniatura (lo pidió el usuario, 2026-12-17)
Un mono liso «de su color» le parece soso: quiere que se reconozca el equipo. Receta:
1. Prompt con el corte real del mono de ese año (hombros, cuello, franjas, vivos) y «chest and sleeves completely clean flat fabric, NO patches, NO letters, NO logos». El casco, con su color, líneas y visera reales.
2. `scripts/estampar_mini.py` (ejemplo de Hamilton: cambia la lista `P`, coordenadas sobre 1500 px) pone encima escudo y patrocinadores de `PILOTOS/logos` con las sombras de la tela.
3. Molde en Remotion: `miniatura.json` con `"modelo": "piloto"` (fondo, nombre, fechas, dorsal, x, y, letra, zoom, origen). Origen a la derecha (`100% 10%`) corre al piloto a la izquierda sin cortar lo del fondo.

Nombre de 10 letras (SCHUMACHER): `letra` 214 y `x` 735; con 8 (HAMILTON), 298 y 705. Ferrari de los 2000: Shell, escudo, AMD en blanco y Bridgestone en las hombreras (`patro_*.png`; Vodafone no está en Commons). El tabaco, nunca.

**El mono, desde una foto real** (Schumacher, 2026-12-17): el usuario rechazó el mono liso con logos pegados («las publis están mal») y la lágrima («¿por qué le ponemos con lágrimas?»). Funcionó a la primera dando a Flow dos referencias, el busto aprobado y una foto real del mono de esa temporada recortada al cuerpo, con «every patch in the same place and size» y la lista de parches. Busca esa foto (Commons o la que pase él) antes de generar. Expresión seria o media sonrisa, nunca llorando. Tapa en blanco los códigos de barras, eran publicidad de tabaco. `zoom` 1.0 si lleva el casco en la mano.

## Molde nuevo (Schumacher, 2026-12-17; el usuario lo prueba aquí y luego va en todos)
Por capas en `miniatura.json`: `fondo` sin piloto, `piloto` (recorte, `x` de su centro, `alto`), `pila` (nombre de pila pequeño encima del apellido), `bandera` del país a su lado, `nombre`, `dorsal` con `colorDorsal` propio del piloto (Schumacher rojo, Hamilton morado), y `fechas` para la línea amarilla. Ejemplo: `mini3.py` del proyecto.
- Piloto centrado en el bloque izquierdo (x 370) y coche centrado en el derecho, debajo del nombre (x 1300).
- **Línea amarilla: años en la categoría** («1991 – 2012»). En activo, el año actual (2026), nunca «HOY».
- `frase`: debajo, 3-5 palabras que **definan al piloto**, como un título o apodo («EL KÁISER DE LA FÓRMULA 1», «EL REY DE…»). No le gustan las frases de misterio ni las que resumen la trama. Propón tres, con el apodo comprobado.
- **Dorsal: `dorsalEn: "arriba"`**, pequeño, a la derecha, encima del final del apellido (lo eligió el usuario; ni junto a los años ni junto al coche).
- El número es siempre el dorsal, no otra cifra. Se comprueba: el 7 fijo es de Räikkönen; Schumacher no tuvo número propio.
- Flow no mueve objetos de una imagen: pide el fondo sin piloto y al piloto en verde, y compón. Cuenta las ruedas.
- Segundo ejemplo: `mini_capas.py` de lewis-hamilton (piloto, fondo y coche pedidos a Flow por separado, piloto y coche en verde). Apellido de 8 letras: `letra` 280, `y` 48; de 10: 214 y 70. El fondo, un circuito suyo (Silverstone, Monza). Si el lote de Flow falla al emparejar, las imágenes suelen estar hechas: `flow_assets` y `flow_download`.
- **El coche del fondo es el más icónico de su carrera**, no el actual (Hamilton: Mercedes, aunque lleve el mono de Ferrari), y **el ángulo y la escena cambian en cada miniatura** (duelo, rueda pinchada, curva con agua, de espaldas de noche). Fondo tranquilo: cielo liso detrás del texto, coche en el cuarto inferior derecho. Cada fondo, un momento real suyo, con los colores de casco y coche de ese año. Propón 3-4. Ejemplo: `mini_fondos.py` de lewis-hamilton (`encaja()` encoge el fondo para que el coche no toque la frase).
- Schumacher quedó aprobada con «EL KÁISER DE LA FÓRMULA 1» y el dorsal arriba.
- **Script general: `scripts/mini_capas.py --proyecto <P> --config <P>/mini_config.json`** (recorte del verde, `encaja` del fondo sin costuras, bandera por franjas, variantes y hoja `montaje/minis.jpg`). Úsalo en vez de copiar los de otros vídeos.
- **El dorsal solo si tiene sentido**: si el piloto no tuvo un número propio reconocible (rallies y Dakar, donde cambia cada año), se quita (Sainz quedó sin dorsal).
- **Repartir el espacio**: con un apellido corto (5 letras) el texto deja la derecha hueca; corre el texto (`x` ~880) y el piloto (`piloto_x` ~450) a la derecha hasta que el texto casi toque el coche, sin taparlo. Sainz aprobada así: fondo del Audi saltando duna con `escala` 0.62 y `dx` 120, «EL MATADOR», letra 300.
- Al encoger el fondo, mira que no quede una línea vertical en el suelo: `encaja` funde el borde izquierdo en 300 px.
- Guarda siempre la versión anterior en `montaje/guardadas/` antes de moverla (lo pidió el usuario).
- Hamilton aprobada («me encanta»): Mercedes de 2015 en curva con agua, cielo morado a juego con el 44, «EL REY DE LOS RÉCORDS». Mirar en Commons el casco del año del coche: amarillo hasta 2013, blanco con amarillo en 2014-2015.
