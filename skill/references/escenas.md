# Escenas: del guion al vídeo

**Se escribe en `planos.txt`** (órdenes en la cabecera de `scripts/construir_planos.py`) y `construir_planos.py <P>` genera los JSON que se describen abajo. Ejemplo corto:
```
== gancho
@ Quedan dos curvas
E g_lluvia acerca | night rain, last corner of the circuit, two racing cars side by side, huge spray
V clips/g_lluvia.mp4
== ninez
@ Su padre tenía
K
@ En un piso pequeño
E piso_ninez izq | Kid Lewis Hamilton sitting on the floor of a small flat playing with a radio control car
@ A los ocho años
P
+ ham_nino_kart p | kart | Kid Lewis Hamilton standing proudly next to an old scratched kart
+ padre r | padre
@ La primera curva
Z rye_house
```
`L <equipo> | <palabra>` = logo real, `FX <capa>` = ambiente (lluvia, humo, velocidad, confeti, chispas, flashes, recuerdo), `K` = separador de capítulo, `Z` = gráfico de carreras (`references/graficos.md`), `V` = clip animado, `T` = golpe de cámara, `S` = suscripción, `M` = mapa, `F` = fecha, `R` = rótulo, `C`/`A`/`X` = marcas. `R texto | en | estilo | x,y`: si en la hoja tapa una cara, muévelo con x,y (píxeles de 1920×1080).

Los capítulos son **etapas de su vida** (`capitulos.json`), no personas. La cabecera muestra el título, los años y la cara de esa época. Los planos van a corte seco.

Un archivo por bloque del guion en `<P>/escenas/`, en orden (`00_gancho.json`, `01_selena.json`, … `17_cierre.json`).
`preparar.py` los traduce a `publico/video.json`. Todo se ancla a **palabras del guion**: no se escriben tiempos.

```json
{
 "capitulo": "mclaren",           // id de capitulos.json. null en gancho, suscribir y cierre
 "planos": [ { … }, { … } ]
}
```

## El plano sigue a la emoción
- **Escena ilustrada** cuando la historia se vive; **gráfico** cuando se entiende; **foto real** cuando hace falta creérselo. Un gráfico nunca interrumpe el clímax: va antes, para saber qué se juega, o después.
- **Las caras cuentan**: en cada capítulo, al menos dos primeros planos con una expresión clara (miedo, rabia, alivio) y una escena de la persona sin casco, lejos de la pista.
- **Continuidad**: el objeto o la imagen que vuelve (`historia.md`) se dibuja igual las tres veces.
- **Aceleración**: hacia el giro, planos cada vez más cortos (3 s, 2 s, 1,5 s); después, uno largo que respire con la cámara lenta y sin rótulos.
- **Gancho**: primer fotograma con una cara o una acción, nunca un rótulo ni un fondo vacío. Un cambio cada 1,5-3 s, un clip animado solo en el primer plano y un `T` en el golpe más fuerte.
- El movimiento tiene motivo: acerca cuando crece la tensión, aleja cuando se queda solo. No todo a la vez.

## Anclajes
- `"frase"`: las primeras palabras (3-5) del trozo de guion donde **empieza** el plano. Se busca a partir del plano anterior, así que no hace falta que sea única en todo el guion.
- `"en"`: palabra(s) dentro del plano donde entra una pieza. También vale un número (segundos desde el inicio del plano).
- Se comparan sin tildes, mayúsculas ni signos. **Escribe los números como los dice la voz** («mil novecientos ochenta», no «1980»), salvo que `palabras.json` los traiga en cifra (mira el archivo si falla un anclaje).
- El plano dura hasta que empieza el siguiente. Si `preparar.py` no encuentra un anclaje, dice cuál y qué palabras hay alrededor.

## Campos comunes a todos los planos
| Campo | Qué hace |
|---|---|
| `elementos` | piezas que entran (ver abajo) |
| `fecha` | hoja de calendario arriba a la izquierda: `{"grande": "1980", "peque": "8 dic", "en": "ocho de diciembre"}` |
| `rotulos` | textos: `{"texto": "Hospital Roosevelt", "en": "hospital", "estilo": "cartel"}`. Estilos: `cartel` (banda oscura arriba; máximo uno por minuto), `cifra` (número enorme, con `x`,`y`), `cita` (frase entre comillas; no pongas comillas en el texto), `dato` (franja oscura abajo a la izquierda con un dato corto: «Repsol Honda», «Covid-19 · Bolonia»), `ficha` (tarjeta a la derecha con título y `lineas`; normalmente la pone sola preparar.py). Opcional `sale` |
| `marcas` | dibujos encima de la imagen, en fracciones 0-1 del cuadro: `[{"tipo": "circulo", "x": 0.55, "y": 0.62, "r": 0.15, "texto": "Simoncelli", "en": "cae"}]`. Tipos: `circulo` (rotulador amarillo que rodea algo), `flecha` (señala el punto desde arriba), `cruz`. En una escena se mueven con la cámara |
| `cabecera` | `false` para quitar la ficha del protagonista en ese plano |

## Tipos de plano

### `pegatinas` (la base del formato)
Fondo liso del tema. Las piezas entran cuando se nombran y **se recolocan solas en fila**, centradas: con una, va al centro; al entrar otra, se apartan. Si no caben, encogen.

### `escena`
Ilustración a pantalla completa (`"img": "dakota_noche"`, tipo escena o foto) con movimiento lento: `"mov": "acerca" | "aleja" | "izq" | "der" | "sube" | "baja"`, `"foco": [x, y]` (0-1) hacia donde se acerca. Encima puede llevar elementos, rótulos y fecha.

### `mapa`
Satélite con viaje de zoom. `"mapa": "<id de mapas.json>"`.
- `zoom_en` (anclaje, por defecto al empezar) y `zoom_dura` (segundos; por defecto 1,6 por nivel).
- `puntos`: `[{"lugar": [lat, lon], "texto": "Dakota", "en": "dakota"}]`. Sin `lugar`, el centro del mapa.
- `rutas`: `[{"de": [lat, lon], "a": [lat, lon], "en": "viajó", "dura": 2.4, "icono": "avion"}]` (flecha curva que se dibuja; el icono es una imagen tipo objeto).
- Los puntos y rutas tienen que caer dentro del último nivel: para un viaje largo usa un mapa de un solo nivel con zoom bajo (3-4).

Imágenes: Sentinel-2 cloudless **2016** de EOX (CC BY 4.0, uso comercial con crédito: el crédito sale en la esquina del mapa y va en la descripción). No cambies a las capas de años posteriores: son de uso no comercial.

`mapas.json`: `{"nyc": {"centro": [40.776, -73.976], "zoom": 13, "niveles": 4}}`. Zoom de la imagen más cercana: 3 continente, 5 país grande, 7 región, 10 área, 12 ciudad, 14 barrio. Cada nivel es 2 zooms más lejos que el siguiente.

### Botón discreto (`B`)
`B <palabra> | <izq|der>` dentro de un plano del capítulo 1: sale en una esquina de abajo, por encima de los planos que vengan, pulsa el like y «Suscríbete» y se va a los 5,5 s. Ponlo en un momento alegre (nunca en uno triste o tenso) y en el lado donde no tape caras ni rótulos: míralo en las hojas.

### `suscribir`
Es la pausa de suscripción de la mitad del vídeo, el único plano del bloque `## Suscríbete`. En `planos.txt`:
```
== suscribir
@ Antes de seguir
S suscríbete | campanita
```
Muestra un titular («¿TE ESTÁ GUSTANDO?», o «ENJOYING THE VIDEO?» si `idioma` es `en`; un tercer campo lo cambia), una tarjeta con el botón rojo SUSCRIBIRSE y una campana, y debajo la fila de bustos de los protagonistas. Un cursor entra, pulsa el botón en la palabra del primer campo (pasa a «✓ SUSCRITO», con confeti y sonido de clic) y toca la campana en la del segundo (se balancea y suena). No lleva cabecera ni pertenece a ningún capítulo. En la descripción de YouTube no es un capítulo.

## Elementos
```json
{"img": "lennon_guitarra", "en": "guitarra", "alto": 560, "anim": "pop",
 "sale": "años después", "atenua": ["mientras", "volvió"], "sacudida": "disparó",
 "burbuja": {"img": "corazon", "en": "obsesión", "sale": "un día"},
 "rotulo": {"texto": "Mark Chapman", "en": "chapman"}}
```
| Campo | |
|---|---|
| `img` | id de imagenes.json (pegatina, objeto, retrato, escena o foto; escena y foto salen como **tarjeta** con marco blanco) |
| `en` / `sale` | cuándo entra / sale. Sin `en`, entra al empezar el plano (escalonadas de 0,23 s en 0,23 s). La primera pieza de un plano de pegatinas entra siempre al empezar, salvo con `"espera": true` |
| `anim` | `pop` (por defecto), `izq`, `der`, `arriba`, `abajo`, `aparece` |
| `alto` | píxeles en pantalla. Personas 600-700, objetos 300-420, tarjetas 380-460 |
| `ancla` | `suelo` (personas, por defecto) o `centro` (objetos y tarjetas) |
| `x`, `y` | posición fija (centro) en 1920 × 1080: la pieza deja de ir en la fila. Útil encima de una escena o un mapa |
| `voltear`, `giro` | espejo y grados |
| `atenua` | `[desde, hasta]`: se queda medio transparente (flashback, alguien que «desaparece» de la historia) |
| `sacudida` | tiembla en ese momento (disparo, golpe, choque) y suena un golpe |
| `burbuja` | bocadillo de pensamiento con una imagen (`img`) o un texto corto (`texto`) |
| `rotulo` | pastilla oscura encima de la pieza: `{"texto": "¿Gripaje?", "en": "…"}` (o solo el texto). Para nombrar objetos: «Oro», «El pasaporte de Bison» |
| `nombre` | cartel con el nombre a los pies de una persona. **Sale solo**: la primera vez que aparece cada persona en un bloque (o siempre que haya dos o más personas juntas), con el nombre del protagonista (`prot`) o el `"nombre"` de la imagen en imagenes.json (secundarios: «Valentino Rossi»). `"nombre": "El vecino"` lo fuerza; `"nombre": false` lo quita |
| `senal` | flecha dibujada que señala la pieza desde un lado, con un texto: `{"texto": "Fémur roto", "en": "fémur"}`. Para detalles: una lesión, quién es quién, «Dormía con el balón» |
| `sonido` | `true`: suena un pop al entrar. Solo en momentos importantes (el protagonista al presentarse, el arma, el objeto clave, el giro de la historia), 1-3 por capítulo. Sin él la pieza entra en silencio |

## Escenas largas y golpes
- Ninguna imagen fija mucho rato: si una frase pasa de ~4 s, pártela en varios planos (una escena por cada idea: «Aguantó un asalto» / «Y otro» / «Y otro»).
- En una escena de pelea, `"golpes": ["palabra", …]` da un golpe fuerte de cámara (tirón de zoom, temblor, destello y sonido de golpe) en esas palabras.

## Gráficos encima (lo pidió el usuario: «más trabajo de Remotion»)
**Ningún plano de fondo liso con un sticker solo y nada más.** Pero la solución es **otra pieza, un objeto, un gesto o un ambiente**, no un cartel: los rótulos, los justos y nunca para repetir lo que ya dice la voz. Cuando sí hagan falta:
- **Personas**: cartel con su nombre **solo la primera vez en todo el vídeo** (automático; pon `"nombre"` a los secundarios en imagenes.json). Nada de repetir nombres: al protagonista de su capítulo no se le pone (ya está en la cabecera y la ficha). El usuario se quejó de que se repetían demasiado.
- **Fichas** (`<P>/fichas.json`, por id de persona: `{"ham": ["Reino Unido", "7 mundiales", "Dorsal 44"]}`): salen solas la primera vez que esa persona está sola sobre fondo neutro, fuera del gancho. Para el piloto y 2-3 rivales; los datos, dichos por la voz en ese plano.
- **Golpes y accidentes en escena**: un `circulo` con el nombre sobre quien cae, o una `flecha` sobre el coche, el camión, el arma, el lugar. Mira la imagen (con una rejilla) para poner x, y.
- **Planos de cifra** («noventa y ocho puntos»): con el busto de la época y una franja `dato` con la carrera y el año.
- **Objetos sueltos** (un trofeo, una bici, un reloj): `rotulo` que diga de quién o qué es, o una franja `dato` con el hecho («Medalla George», «Contrato con Reebok»).
- **Lo que se ve, se dice; lo que se dice, se ve** (regla del usuario, sobre todo en el gancho): ningún texto en pantalla nombra a alguien o algo que el narrador no dice en ese momento. Si la voz dice «una niña de trece años y su padre», el rótulo dice eso, no «Kobe y su hija Gianna». Si la voz dice «Ese padre se llamaba Kobe Bryant», ahí sí va el cartel con su nombre.
- **El gancho, sin destripar** («no vendas la piel del oso antes de cazarlo»): los momentos que se adelantan sin decir cómo acaban («un genio que predijo su muerte», «uno que se perdió en el mar») llevan la imagen y una franja `dato` con lo que dice la voz («Predijo su propia muerte», «Nunca lo encontraron»), nunca el nombre ni una etiqueta `t=` que lo delate. preparar.py pone el cartel automático en el gancho solo si el narrador dice el nombre en ese plano.
- **Sin sobrecargar**: un gráfico por cosa. Si basta con una flecha, una flecha sola (sin círculo, sin etiqueta con el modelo exacto). Nada de datos técnicos que la voz no dice («Sikorsky S-76» cuando la voz solo dice «un helicóptero»).
- Textos cortos (2-6 palabras), datos comprobados; lo dudoso con «¿…?».

## Ritmo (lo que hace funcionar el formato)
- Algo nuevo en pantalla **cada 2-4 s**: un cambio de plano, un movimiento de cámara, una pieza que entra. El ritmo **no** se consigue a base de carteles: uno por minuto como mucho.
- Plano medio de 5-7 s; nunca más de 9 s con una sola pieza (preparar.py avisa).
- Cada capítulo mezcla: 50-60 % escenas, 10-15 % gráficos de carreras (solo los que hagan falta), 10-20 % fondo neutro, 1-2 fotos reales y algún mapa. Nunca más de 4 planos seguidos del mismo tipo. `preparar.py` lo mide y avisa.
- Las escenas a pantalla completa, para los **momentos fuertes**: la carrera decisiva, el accidente, la bronca en el garaje, el abrazo con su padre.
- Los mapas, para situar: dónde nació, la mudanza, el viaje a otro país, dónde está el circuito (zoom de 3-4 niveles y, detrás, su trazado con `Z`).
- Lo que se ve tiene que ser lo que se dice en ese momento.

## Fallos que ya pilló el usuario
- **Pantalla vacía esperando a la palabra**: ningún plano puede empezar sin nada. `--hojas` fotografía el principio y el final de cada plano construido y avisa con «VACÍO».
- **Logo gigante encima de una cara**: los logos (`L`) van todos con el mismo peso visual y se colocan solos en la fila. No les pongas `x`, `y` ni píxeles; `a=120` es un 20 % más.
