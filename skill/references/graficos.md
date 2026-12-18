# Gráficos de carreras: catálogo de planos

Se definen en `<P>/graficos.json` por id y se ponen en `planos.txt` con `Z <id>`. **Ejemplo que funciona de cada uno**: `PILOTOS/videos/_catalogo-planos/graficos.json` y `_catalogo-planos-2/graficos.json` (tablas, fichajes, vida y maniobras). Cómo se ven: su `montaje/hoja_planos_*.jpg`. Copia de ahí el formato.

- `"en"`: palabra del guion, dentro de ese plano, en la que aparece la pieza (o segundos). Sin `en`, entran escalonadas.
- `"img"`: id de una imagen de `imagenes.json`. Sin busto sale la inicial: vale para una prueba, no para el vídeo.
- `"equipo"`: id de la biblioteca de escuderías (abajo). **Rellena nombre, colores y logo real.** Lo que se escriba a mano (`nombre`, `color`…) manda sobre la biblioteca.
- `"color"`: hexadecimal, si no hay `equipo`.
- `"pais"`: código (`es`, `gb`, `br`…) que pone la bandera. Están en `PILOTOS/logos/hoja_banderas.jpg`; otra, `logos.py --banderas <código>`.
- Título y datos los dice la voz. Nada de cifras «de relleno»: todo con fuente en `datos.md`.

## ¿De qué habla la frase? → qué plano usar
Lista larga de los 64 temas de una biografía y secuencias ya pensadas: `que_contar.md`.

| La voz cuenta… | Plano |
|---|---|
| sus etapas en varios equipos | `vestuario` (cambia de mono en pantalla), `taquilla` (todos los monos), `trayectoria` |
| que deja un equipo por otro | `fichaje` |
| qué es una escudería, quién la lleva | `escuderia`, o `L <equipo>` junto a los personajes |
| cómo era el coche, qué lo hacía bueno o malo | `coche` |
| su número | `dorsal` |
| sus cascos, coches o trofeos por años | `vitrina` |
| él contra otro piloto | `duelo` (presentarlos, 2-4 datos), `comparativa` (datos a fondo), `tiempos` (una clasificación), `fotofinish` (por cuánto) |
| él contra sus compañeros de equipo | `companeros` |
| cómo va el mundial de pilotos | `tabla_pilotos` (completa); `clasificacion` si solo importan 3-4 |
| cómo va el de constructores | `tabla_constructores` |
| cuántos puntos les separan | `distancia` |
| cuánto vale ese puesto | `reparto_puntos` |
| que gana el mundial | `campeon` |
| que varios cambian de asiento | `mercado` |
| la negociación y la firma | `llamada`, `contrato` |
| el anuncio del fichaje | `oficial` |
| por qué se va o se queda | `balanza` |
| dónde nace, quién es | `carnet` |
| las categorías que sube | `escalera` |
| qué se rompió | `lesiones` |
| una sanción | `sancion` |
| la carrera que empieza | `gran_premio` |
| su primera victoria, su carrera cien | `hito` |
| presentar a los pilotos de esa época | `cromos` |
| un adelantamiento, un choque, un trompo, una salida de pista | `maniobra` |
| un récord histórico, a quién supera | `carrera_barras` |
| cuánto ganó cada año | `barras` |
| una temporada entera | `temporada`, `evolucion`, `clasificacion` |
| el mundial que se decide hoy | `cuentas` (qué necesita), `clasificacion` con `cambia`, `circuito` |
| una remontada, una salida, una caída de puestos | `parrilla` |
| paradas, neumáticos, la jugada del equipo | `estrategia`, `cronometro` |
| sueldo, contrato, multa | `dinero` |
| 2-4 cifras que resumen | `cifras` |
| «una de cada tres», un dominio | `porcentaje` |
| quién ganó, quién le acompaña | `podio`, `palmares` (títulos) |
| lo que se dijo por radio o en una entrevista | `radio` |
| el escándalo, la noticia | `portada` |
| accidente, carrera parada, sanción, final | `bandera` |
| su familia, sus aliados y enemigos | `relaciones` |
| tres cosas rápidas seguidas | `vinetas` |
| «de aquel niño a…», el sitio entonces y hoy | `antes_despues` |
| una velocidad | `velocimetro` |

## Campos
`coche`, `fotofinish`, `maniobra`, `distancia`, `mercado` y `circuito` dibujan el vehículo de la categoría. `estrategia` (paradas) no sirve para MotoGP; `cronometro` sí, para vueltas. `vestuario` y los demás con mono valen para todas.

| tipo | Campos |
|---|---|
| `vestuario` | `equipos` [{equipo, anios, texto, img, en}], 2-6. `img`: el piloto de cuerpo entero con ese mono; sin ella, un piloto con casco dibujado con los colores y el logo del equipo |
| `taquilla` | `equipos` [{equipo, anios, en}], 3-6 |
| `fichaje` | `de` y `a` {equipo, img}, `anio`, `cambia` (palabra en la que cruza) |
| `escuderia` | `equipo`, `datos` [{texto, valor, en}] hasta 4, `img` (el jefe; con 2 datos o menos) |
| `coche` | `equipo`, `nombre`, `anio`, `img` (el coche de lado, tipo objeto), `notas` [{texto, valor, x, y, en}] con x, y en fracciones de la imagen; hasta 6 |
| `dorsal` | `equipo`, `numero`, `nombre`, `img`, `en` |
| `vitrina` | `titulo`, `objetos` [{img o equipo, anio, texto, color, en}]; con más de 4 la cámara se desplaza |
| `comparativa` | `titulo`, `izq` y `der` {nombre, equipo, img}, `metricas` [{texto, izq, der, unidad, menos_es_mejor, en}], 2-5. La estrella marca quién gana cada dato |
| `companeros` | `titulo`, `nombre`, `equipo`, `img`, `rivales` [{nombre, anios, gana, pierde, img, color, en}], 2-6 |
| `barras` | `titulo`, `barras` [{anio, valor, equipo, destaca}], hasta 20; los años seguidos en un equipo comparten logo |
| `carrera_barras` | `titulo`, `etiquetas` [años], `series` [{nombre, equipo o color, img, valores (uno por etiqueta), destaca}], `dibuja` [de, a]. Salen los 7 primeros |
| `temporada` | `titulo`, `carreras` [{nombre, puesto (número, o «AB», «DSQ»), en}], hasta 24. Cuenta sola victorias, podios y abandonos |
| `dinero` | `titulo`, `unidad` (M$), `filas` [{equipo o nombre, valor, img, en}], 1-4 |
| `cifras` | `titulo`, `cifras` [{valor, texto, antes, unidad, color, equipo, en}], 2-4 |
| `porcentaje` | `titulo`, `parte`, `total`, `texto`, `en` |
| `podio` | `titulo`, `puestos` [{puesto 1-3, nombre, equipo, img, en}]. Mejor del 3.º al 1.º |
| `tiempos` | `titulo`, `filas` [{nombre, equipo, tiempo «1:12.458», diferencia, destaca, en}], 2-5 |
| `fotofinish` | `titulo`, `delante` y `detras` {nombre, equipo o color, img}, `diferencia` «0,010 segundos», `cambia` (palabra de la llegada) |
| `estrategia` | `titulo`, `vueltas`, `filas` [{nombre, color, tandas [{goma: blando, medio, duro, intermedio o lluvia, vueltas}]}], `dibuja` |
| `radio` | `equipo`, `nombre`, `img`, `texto`, `en` |
| `portada` | `cabecera`, `titular`, `entradilla`, `dia`, `img` |
| `cuentas` | `titulo`, `img`, `condiciones` [{texto, ok, en, resuelve}]: en la palabra `resuelve` se marca en verde o rojo |
| `relaciones` | `centro` {nombre, equipo, img}, `personas` [{nombre, rol, rival, img, equipo, en}], hasta 6. Con `rival: true` la línea es roja y en zigzag |
| `vinetas` | `vinetas` [{img, texto, en}], 2-4 escenas o fotos |
| `antes_despues` | `antes` y `despues` {img, texto}, `cambia` |
| `cronometro` | `titulo`, `segundos`, `decimales`, `texto`, `color`, `en` |
| `bandera` | `bandera` (amarilla, roja, verde, azul, negra, blanca, cuadros), `texto`, `en` |
| `tabla_pilotos` | `titulo`, `sub`, `filas` [{nombre, pais, equipo, puntos, antes, victorias, img, destaca}], 2-11, `cambia`: en esa palabra pasan de `antes` a `puntos` y se adelantan |
| `tabla_constructores` | `titulo`, `sub`, `filas` [{equipo, puntos, antes, destaca, pilotos [{nombre, puntos}]}], 2-11, `cambia`. Los puntos de cada piloto salen hasta con 9-10 filas |
| `distancia` | `titulo`, `izq` y `der` {nombre, equipo, color, img}, `etapas` [{texto, izq, der, en}], `desde_puntos` (dónde empieza el carril, para que se note la diferencia) |
| `reparto_puntos` | `titulo`, `sistema` [10, 8, 6…], `marca` (puesto), `nombre`, `en` |
| `campeon` | `anio`, `nombre`, `equipo`, `puntos`, `img`, `texto` |
| `mercado` | `titulo`, `equipos` [{equipo, pilotos [{nombre, img}]}], 2-4, `nuevos` [{nombre, img}] (llegan de fuera), `movimientos` [{piloto, a: id del equipo o «fuera», en}] en orden |
| `contrato` | `nombre`, `equipo`, `img`, `clausulas` [{texto, valor, en}], 2-4, `firma` (palabra), `sello` |
| `oficial` | `nombre`, `equipo`, `titular`, `img`, `sello`, `cinta`, `en` |
| `llamada` | `nombre` (quien llama), `equipo`, `img`, `contesta` (palabra), `texto`, `en` |
| `carnet` | `titulo`, `nombre`, `pais`, `color` o `equipo`, `img`, `datos` [{texto, valor, en}], 2-4 |
| `escalera` | `titulo`, `nombre`, `img`, `peldanos` [{texto, anio, color o equipo, en}], 3-6 |
| `lesiones` | `titulo`, `zonas` [{zona, texto, en}], hasta 6. Zonas: cabeza, cuello, pecho, costillas, espalda, cadera, y con `_der` o `_izq`: hombro, clavicula, brazo, mano, pierna, rodilla, tobillo, pie (del lado que se ve en pantalla: `_der` queda a la izquierda, como en una radiografía) |
| `sancion` | `nombre`, `equipo`, `img`, `motivo`, `castigo`, `sella` (palabra) |
| `balanza` | `titulo`, `izq` y `der` {nombre, equipo o color, razones [{texto, peso, en}]}, hasta 3 por lado |
| `gran_premio` | `nombre`, `pais`, `dia`, `clima` (sol, nubes, lluvia, noche), `datos` [{texto, valor}], hasta 3 |
| `hito` | `grande` («1.ª», «100»), `texto`, `detalle`, `equipo`, `img`, `confeti` |
| `cromos` | `titulo`, `cromos` [{nombre, equipo, pais, dorsal, img, oro, datos [{texto, valor}] hasta 4, en}], 1-3 |
| `maniobra` | `accion` (adelanta, choque, trompo, fuera), `a` y `b` {nombre, color}: `a` va detrás y actúa; `texto`, `titulo`, `cambia` (palabra del momento) |
| `circuito` | `circuito` (id de circuitos.json), `datos`, `curvas` [{texto, curva, en}], `tramos` [{curva, margen 0.03, en, color}], `coches` [{color, texto, en, desde_pista, vueltas_por_segundo}], `girar` (90 en trazados altos y estrechos) |
| `clasificacion` | `titulo`, `filas` [{nombre, puntos, antes, equipo o color, img, destaca}], 3-8, `cambia` (palabra en la que se adelantan), `unidad`, `menos_es_mejor` |
| `evolucion` | `titulo`, `series` [{nombre, color, valores}], `etiquetas` (una por valor; «» para saltar), `marcas_x` [{i, texto, en}], `invertir: true` si son posiciones |
| `duelo` | `izq` y `der` {nombre, equipo, img}, `datos` [{texto, izq, der, en, menos_es_mejor}], 2-4 |
| `parrilla` | `de`, `a`, `total`, `nombre`, `color`, `titulo`, `cambia` |
| `trayectoria` | `titulo`, `hitos` [{anio, texto, equipo, img, campeon, en}] (logo o cara; las dos, si hay sitio) |
| `palmares` | `titulo`, `copas` [{anio, texto, color, en}], hasta 16 |
| `velocimetro` | `valor`, `max` (380), `unidad`, `titulo`, `en` |

## Ambiente encima de las escenas (`FX`)
En un plano `E`: `FX lluvia`, o varios: `FX lluvia humo`. `lluvia` (carreras en mojado), `humo` (salida, motor roto), `velocidad` (adelantamientos), `chispas` (fondo del coche, golpes), `confeti` (títulos), `flashes` (prensa), `recuerdo` (infancia y saltos atrás). Uno de cada 5-6 escenas, cuando lo pide la historia. Cambia la sensación de la misma ilustración sin gastar otra.

## Logos: huecos que rellena cada vídeo
**El canal no es solo de Fórmula 1.** Los gráficos llevan huecos de logo y cada vídeo los rellena con los de su campeonato. Los ejemplos de este archivo usan equipos de F1 porque sí: en un vídeo de Márquez van Honda, Gresini y Ducati; en uno de Palou, Ganassi y Penske.

**Dónde hay hueco**: todo lo que acepta `"equipo"` (tablas, fichajes, monos, duelos, trayectoria, semáforo…), `L <equipo>` en planos.txt y `logos` en imagenes.json.

**1. Categoría** en `<P>/tema.json`: `{"categoria": "motogp"}`. Obligatoria: `f1`, `motogp`, `indycar`, `nascar`, `rally` o `resistencia`. Decide el vehículo que se dibuja (monoplaza, moto o turismo) y los títulos («Mundial de constructores», «Campeonato de equipos»). Si el piloto corrió en dos, `"otras": ["indycar"]` (Montoya, Alonso en Indianápolis y Le Mans). Un equipo de otra categoría **da error**: no se puede colar un Ferrari en un vídeo de motos.

**2. Lista de logos del vídeo** en `<P>/logos.json`, al terminar la escaleta: todos los equipos y campeonatos que se nombran, también los de las categorías inferiores que tengan plano. Los que ya están en la biblioteca, vacíos:
```json
{"ducati_lenovo": {}, "motogp": {},
 "repsol_honda": {"nombre": "Repsol Honda", "anios": "hasta 2024", "color": "#F36F21", "color2": "#E4002B", "color3": "#14256B", "origen": "enwiki:Repsol Honda Team.png"}}
```
**3. Buscarlos**: `logos.py --buscar "Pramac Racing" "Team Penske"` enseña candidatos numerados en `PILOTOS/logos/hoja_busqueda.jpg`. Míralos, elige el de la época y pon su nombre en `origen` (`"recorte": [izq, arriba, dcha, abajo]` en fracciones, si sobra fondo). Busca tú primero, varias formas del nombre.
**4. Revisar**: `logos.py --proyecto <P> --revisar` los baja, avisa de los que faltan o son de otra categoría y crea `montaje/hoja_logos.jpg`. Mírala: legibles en pequeño, de la época y sin cuadros de fondo.
**5. Los que falten o salgan mal**, pídeselos al usuario **todos juntos en un mensaje**. Los deja en `<P>/logos/<id>.png` (o los adjunta y los pones tú ahí), `--revisar` otra vez. Los suyos mandan sobre los de internet.

Sin logo, el hueco enseña el nombre escrito con los colores del equipo y `preparar.py` lo recuerda. Vale para un equipo secundario, no para los del protagonista.

Todo queda en la biblioteca común (`PILOTOS/logos`, `hoja_logos.jpg`) con su categoría, y el siguiente vídeo lo aprovecha. F1 está casi completa; de MotoGP hay lo básico, y de IndyCar, NASCAR, rallies y resistencia muy poco.

- **Elige el logo de la época**: `mercedes_2013` y no `mercedes` para 2014; `mclaren_mercedes` para 2007-2013; `williams_clasico`, `renault`/`renault_2016`… Para Ferrari, `ferrari_escudo` (el `ferrari` completo lleva el patrocinador HP).
- Sin logo hoy: Toleman, el Lotus clásico y Andretti.
- Usa el de su época también en equipos pequeños: `toyota_f1` para 2002-2009, no `toyota`.
- Pequeños, no los amplíes a pantalla completa: `mclaren_honda`, `williams_bmw`, `williams_clasico`, `brabham`, `benetton`, `renault_2016`, `honda_hrc`.
- Los colores de la biblioteca son aproximados: comprueba el mono de **ese año** en una foto y corrige con `color`/`color2`/`color3` en el gráfico si cambió.
- Suelto, junto a los personajes o sobre una escena: `L mclaren | <palabra>` en planos.txt (opción `sale=`; `a=120` = 20 % más grande; se coloca solo).

**En los monos y coches de Flow**: Flow deforma los logos, así que se pide el mono liso («plain chest, no logos») y el real se estampa después de recortar:
```json
{"id": "ham_mclaren_pie", "tipo": "pegatina", "prot": "ham_mclaren", "prompt": "…", "logos": [{"equipo": "mclaren_mercedes", "x": 0.52, "y": 0.5, "ancho": 0.2, "giro": -3, "placa": true}]}
```
`x`, `y`: centro del logo; `ancho`: en fracciones de la imagen ya recortada. `placa`: fondo blanco, para monos oscuros. Mira la imagen para situarlo, ejecuta `logos.py --proyecto <P> --poner` y vuelve a mirarla. Se puede repetir (guarda el original) y hay que repetirlo tras `recortar.py`. No lo pongas sobre un brazo, una mano o un casco que tape el pecho.

Los logos identifican al equipo del que se habla: nunca en la imagen del canal, en la miniatura como si fuera un vídeo oficial, ni alterados. `kick_sauber` y `alfaromeo` llevan una marca de apuestas: usa el nombre escrito o consúltalo con el usuario.

## Separador de capítulo (`K`)
Separador de capítulo (`Separador.tsx`): la etapa de su vida en grande, el título entre comillas debajo, una escena al lado y, al pie, la pista de su vida con una parada por capítulo por la que avanza su cara de esa época. Sale de `capitulos.json`; `etapa` e `imagen` (id de una escena del capítulo; `foco` «50% 30%» recorta) son lo que le da sentido. La etapa no destripa el capítulo:
```json
{"mclaren": {"etapa": "El debut", "titulo": "Enemigo en casa", "imagen": "c3_garaje", "anios": "2007", "color": "#E4002B", "equipo": "mclaren_mercedes", "cara": "ham_mclaren_retrato", "animo": "accion"}}
```

`imagen` del separador: solo se ve el centro-derecha y recortada; elige una con la cara centrada y que no destripe cómo acaba el capítulo. Míralo en las hojas.
El id es el del bloque de `planos.txt` (`== mclaren`) y el orden es el del vídeo. `animo`: el bloque de música (subcarpetas de `carpeta_musica`): `infancia`, `ascenso`, `carrera`, `rivalidad`, `caida`, `gloria` o `legado` (el gancho usa solo `gancho`). El `color` tiñe todo el capítulo: que se lea sobre blanco.

## Ritmo y variedad
- **Los justos, con sentido y creativos** (norma del usuario): 8-12 en 15 minutos, 4-8 s cada uno. Ninguno más de 2 veces, y la segunda con otro aspecto. `preparar.py` avisa si te pasas.
- Antes de poner uno: ¿se entiende peor sin él? Si la voz ya lo deja claro, va una escena. Puede haber un capítulo entero sin gráficos.
- Nunca dos seguidos. Como mucho uno o dos por capítulo, en su momento decisivo, no un resumen después.
- Prefiere el que nace de la historia (un objeto, un gesto, un lugar) a la tabla o el panel. Comparativas, una o dos en todo el vídeo.
- El rojo, solo para lo decisivo: carteles y rótulos van en oscuro o blanco.
- Al repetir un tema (otro fichaje, otro rival) cambia de plano: primer rival con `duelo`, el segundo con `comparativa`, el tercero con `companeros`.
- En el gancho, ningún gráfico que revele el resultado: `cuentas` sin `resuelve`, `circuito`, `radio`, `bandera`.

## Honestidad
- `radio`: solo frases reales, con fuente en `datos.md`, traducidas sin adornar. Nunca una frase inventada en boca de alguien real.
- `portada`: cabecera inventada («LA CARRERA»), nunca la de un periódico real, salvo que el titular sea auténtico y la voz lo atribuya.
- `maniobra` es un esquema: la curva no es la real. Si importa cuál fue, ponla junto a `circuito`.
- `contrato` y `llamada`: solo cláusulas y hechos publicados; si se rumoreó, la voz lo dice.
- `lesiones` y `sancion`: con parte médico o decisión oficial como fuente.
- Tablas: puntos **reales de ese momento** del mundial, con las reglas de ese año. Comprueba que los pilotos suman lo del equipo (puede faltar un tercer piloto o un descuento por sanción).
- `dinero`: los sueldos casi siempre son estimaciones: la voz dice «según…».
- `fotofinish`: la distancia dibujada no está a escala; la cifra sí tiene que ser exacta.

## Circuitos (`circuitos.json` + `circuitos.py`)
```json
{"interlagos": {"nombre": "Interlagos", "centro": [-23.7014, -46.6975], "km": 4.309, "radio": 1500, "salida": "Arquibancadas"}}
```
Saca de OpenStreetMap la vuelta cerrada que más se acerca a la longitud oficial, con los nombres de las curvas. **Mira `montaje/hoja_circuitos.jpg`** y compárala con el plano oficial: forma, meta (punto rojo) y sentido (tramo rojo). Comprobados: Silverstone, Interlagos y Jerez.
- Otra variante: `--elegir interlagos=2`, o `pasa_por` / `evita`.
- `salida`: nombre de la recta o `[lat, lon]` de la línea de meta.
- **Urbanos** (Mónaco, Singapur, Bakú) y **trazados antiguos**: no suelen estar como pista. Pon `puntos_gps` a mano (40-80 puntos siguiendo las calles) y `curvas_gps`.
- El crédito «© OpenStreetMap contributors» sale en pantalla y va también en la descripción.

## ¿Ninguno encaja?
Mira los que han nacido en otros vídeos (`planos_nuevos.md`) y, si tampoco, hazlo: `planos_a_medida.md`.
