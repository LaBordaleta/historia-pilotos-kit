---
name: historia-pilotos
description: Fábrica de vídeos en español del formato «La historia entera de [piloto] en 15 minutos»: la vida de una estrella de las carreras (Fórmula 1, MotoGP, rallies, IndyCar…) desde la infancia hasta hoy, en caricatura estilo Detective Explica con muchos gráficos. Gancho y guion (los aprueba el usuario), voz en ElevenLabs, bustos y escenas en Google Flow, fotos libres y montaje en Remotion con 53 tipos de gráfico (tablas de pilotos y constructores, monos y logos reales de cada equipo, fichajes, comparativas, duelos, circuitos, maniobras, estrategia…), música y efectos suaves. También miniatura, título y descripción. Úsala cuando el usuario pida «la historia de Hamilton», «la vida de Alonso, Senna, Rossi, Márquez…», un vídeo de un piloto, del canal de pilotos o de carreras, temas o planos para ese canal, o retomar o corregir uno de estos vídeos, aunque no nombre la skill. Para grupos de pilotos y cómo murió cada uno, usa como-murio-cada-uno.
---

# «La historia entera de X en N minutos»

**Duración variable, de 12 a 18 minutos** (lo pidió el usuario el 2026-12-17): la que pida la historia, y distinta de la de los vídeos anteriores (Hamilton y Schumacher, 15). Se decide con la escaleta y se le dice. El título lleva los minutos reales. Donde estos textos digan 15, vale la duración elegida.

Las carpetas de este PC están en `config.local.json`: `carpeta_videos` (cada vídeo en `<slug>`, aquí `<P>`), `motor` (Remotion, propio de esta skill) y `carpeta_musica`. La carpeta que las contiene se llama aquí `PILOTOS`. Scripts: `scripts/` de esta skill, con ruta completa. Todos retoman donde se quedaron.

El usuario escribe en español y va rápido: sé directo, haz tú lo técnico y para solo en los puntos de control (la pregunta, al final del mensaje).

## Lo que más le importa
- **Una historia, no datos**: la de una persona que quiere algo, lo que se lo impide y lo que paga. Que enganche hasta el final a quien no sabe de carreras. Si un capítulo se puede resumir en cifras, está mal escrito (`references/guion.md`).
- **Un gancho con cariño**: es lo que más se trabaja. Una escena real de su vida, con una persona y algo que perder, contada en caliente y cortada antes de resolverse. Tres arranques distintos antes de elegir uno.
- **Retención**: siempre hay una pregunta abierta y algo cambia cada 60-90 s (`hilos.json`, lo mide `revisar_guion.py`).
- **Dinamismo constante, al servicio de la historia**: algo nuevo cada 2-4 s, nunca más de 5 s quieto (3 s en el gancho); lo mide `preparar.py` con «RITMO». La excepción es el silencio de un momento duro: ahí, parar es lo fuerte.
- **Un popurrí dinámico**: caricatura a pantalla completa, personajes sobre fondo neutro, gráficos de carreras, fotos reales, mapas y un clip animado al arrancar, mezclados. `preparar.py` mide el reparto y avisa con «VARIEDAD» si se vuelve monótono; esos avisos se arreglan, no se ignoran.
- **Variedad de planos**: hay un catálogo de 53 gráficos y 7 ambientes en `references/graficos.md`, con una tabla de «qué cuenta la voz → qué plano». **Es un menú, no una lista que cumplir.**
- **Gráficos, los justos** (lo pidió el usuario): unos 8-12 en 15 minutos, cada uno porque cuenta algo mejor que una escena, creativo y sin repetirse. Nada de abusar de carteles, y menos rojos: el rojo, solo para lo decisivo. Ante la duda, escena.
- **La skill crece con cada vídeo**: cada uno aporta 2-4 planos o recetas hechos a medida de su historia, que se guardan y quedan para los siguientes (`references/planos_a_medida.md`).
- **Escuderías con su logo real y el piloto con el mono de cada etapa**: biblioteca `PILOTOS/logos`.
- **Los bustos primero**: no se genera ninguna escena hasta que aprueba el parecido de cada persona.
- **Lo que se ve es lo que se dice**: ningún nombre, dato o resultado en pantalla que el narrador no diga. En el gancho, sin destripar el final.
- **Datos comprobados**: es un público que se los sabe. Puntos, puestos, vueltas y fechas, con fuente en `datos.md`. Un gráfico con un dato mal hunde el vídeo.
- **Efectos discretos** (-17 dB) y música 22 dB por debajo de la voz, que cambia en cada semáforo.
- **Anatomía**: contar brazos, manos y piernas en todas las imágenes, en grande. Tres brazos es inadmisible.
- **Dos avisos de suscripción en cada vídeo**: botón pequeño de like y suscríbete a mitad del capítulo 1, sin voz, y pausa de 8-12 s con voz a la mitad del vídeo, entre dos capítulos. `preparar.py` avisa si falta alguno.
- El narrador nunca dice su nombre.

## Puntos de control
| Cuándo | Qué aprueba el usuario |
|---|---|
| 1. Al empezar | El gancho escrito entero, la escaleta de capítulos y la lista de personas con busto |
| 2. Antes de la voz | El guion completo (gasta créditos de ElevenLabs) |
| 3. Antes de cualquier otra imagen | Los bustos, uno a uno: primero el piloto y los secundarios; después las épocas del piloto |
| 4. Antes del montaje completo | Gancho y primer capítulo en vídeo (`--muestra`) |
| 5. Al final | Miniatura (elige por número) y título |

## 0. Al empezar
- `python scripts/voz.py --comprobar-clave` (saldo de cada cuenta; rota sola). No leas ni escribas claves.
- `node scripts/generar_imagenes.mjs --estado`. Sin sesión: `npm --prefix "$HOME\flow-mcp" run login`.
- Crea `<P>`. `<P>/tema.json` = `{"categoria": "motogp"}` (`f1`, `motogp`, `indycar`, `nascar`, `rally`, `resistencia`): de ahí salen el vehículo, los títulos y qué logos se admiten. **El canal no es solo de F1.**

## 1. Investigación, gancho y escaleta
**Busca también a la persona**, no solo al piloto: entrevistas, autobiografía, lo que contaron su familia, rivales y mecánicos, detalles pequeños que solo son suyos. Sin eso no hay historia. Apúntalo en `datos.md`, en «Escenas», con fuente.

Investiga con WebSearch, siempre hasta **hoy**: equipo actual, última temporada, retirada. No te fíes de la memoria para los últimos dos años. Apunta en `<P>/datos.md`, con fuente, todo lo que luego alimenta los planos:
- Cronología y equipos: años, coche de cada temporada, compañeros, jefe, dorsal y colores del mono.
- Por temporada: victorias, podios, poles, puntos, puesto final y resultado carrera a carrera de las decisivas.
- Contra cada compañero y cada gran rival: victorias, poles, puntos, títulos.
- Carreras clave: parrilla, llegada, diferencia, paradas y gomas, tiempo, banderas, qué necesitaba cada uno.
- Frases textuales (radio, entrevistas), titulares, sueldos publicados y circuitos (longitud de **esa** época).
- Récords: cómo evolucionó la lista histórica.

Repasa `references/que_contar.md` (64 temas posibles de una biografía, cada uno con sus planos) y marca los que tiene este piloto. Lee `references/guion.md` y escribe `historia.md` (la columna: qué quiere, qué se lo impide, qué paga, cómo cambia, la pregunta). Puntúa 2-3 escenas para el gancho y recomienda una. Enseña la historia en tres frases, el gancho escrito entero con otros dos arranques, la escaleta (6-8 capítulos, con el giro de cada uno) y la lista de bustos → aprobación. Para elegir piloto, `references/temas.md`.

## 2. Guion
`<P>/guion.md`: `## Gancho`, un `## <Título>` por capítulo, `## Suscríbete` a la mitad y `## Cierre`. Unas 190-200 palabras por minuto de la duración elegida (2.900 para 15 min, 3.400 para 17), unos 17.000 caracteres de voz. Números escritos como se dicen. Con él, `hilos.json`. Haz el repaso en frío (apartado 8 de `guion.md`), `python scripts/revisar_guion.py --proyecto <P>` y arregla los avisos **antes** de enseñarlo. Enlace al guion → aprobación.

## 3. Voz
`python scripts/voz.py --proyecto <P>` → `voz.wav` y `palabras.json`. Informa de duración y créditos restantes. Si se aparta más de 30 s de los minutos elegidos, cambia los minutos del título o, si conviene,, `ajustar_pausas.py --proyecto <P> --objetivo 15:25` encoge los silencios sin gastar créditos (Luca va a 185 palabras/min con muchas frases cortas, no a 200: con guion de 3.080 salió 16:39). Si aun así pasa, o no llega a 14, dilo: el título promete 15 minutos. Busca restos de voz sueltos (<0,2 s) entre bloques. Si graba él: `voz_propia.py`.

## 4. Bustos (antes que ninguna otra imagen)
Lee `references/imagenes.md`. En `<P>/imagenes.json`, el piloto y todos los que tengan peso en la historia (jefe, padre, compañero, rivales): 6-10 personas.
1. `imagenes.py --proyecto <P> --fase retratos` → `vigilante.py --proyecto <P>` (en segundo plano) → `retratos.py --proyecto <P> --hoja`. **Enseña la hoja** y pregunta por cada uno.
2. Los que no: `retratos.py --rehacer ron --nota "thinner face, slicked-back hair"` y repetir. Los que sí: `--aprobar`.
3. Con el piloto aprobado, repite `--fase retratos`: salen sus **épocas** (niño, cada equipo) usando su busto como referencia. Hoja y aprobación otra vez.

`--fase resto` no arranca hasta que estén todos aprobados. Esos bustos son la referencia de personaje de todas las escenas.

## 5. Diseño de planos
Lee `references/graficos.md`, `references/planos_nuevos.md`, `references/recetas.md` y `references/escenas.md`. Escribe:
- **`escaleta_visual.md`** antes que nada: recorre el guion frase a frase y apunta qué dato, equipo, rival, lugar o frase textual sale y qué plano le toca (tabla de `graficos.md`). De ahí sale la lista de datos que faltan: búscalos y apúntalos en `datos.md` con su fuente antes de seguir.
- **`planos_medida.md`**: lo que el catálogo no cuenta bien. Lee `references/planos_a_medida.md`, mira `planos_nuevos.md` y `recetas.md` por si ya se hizo, y crea lo que falte (`planos_nuevos.py --crear`, `--probar`).
- `logos.json`: los equipos y campeonatos de **este** vídeo. Búscalos (`logos.py --buscar`), revísalos (`--revisar`) y pide al usuario, juntos, los que falten. Ver «Logos» en `graficos.md`.
- `capitulos.json`: **etapa de su vida** («Infancia», «El debut», «Años difíciles»…), título, `imagen` (escena para el separador), años, **color y `equipo` (logo)**, cara de esa época y ánimo de la música. El color tiñe todo el capítulo.
- `graficos.json` y `circuitos.json` (`circuitos.py` → mira `montaje/hoja_circuitos.jpg`).
- `planos.txt` → `construir_planos.py <P>`.
- `fichas.json` (piloto y rivales principales: país, títulos, dorsal).

Reparto objetivo: escenas 50-60 %, gráficos 10-15 % (8-12 en total), fondo neutro 10-20 %, fotos reales 5-10 %, mapas y clips lo demás. Algo nuevo cada 2-4 s.

## 6. Imágenes
1. `imagenes.py --fase resto` + `vigilante.py` en segundo plano (180-230 imágenes para 15 min, lotes de 20 en 1k). Gancho, bustos y miniatura con Nano Banana 3; el resto con 2.1. El vigilante reinicia Flow solo.
2. **Un solo clip animado, en el arranque del gancho** (Flow, con la ilustración como primer fotograma, 4 s, 12 créditos). El usuario no quiere más vídeos generados: el resto, imagen fija con movimiento de cámara. Va en `publico/clips/` y se pone con `V clips/x.mp4`, sin audio.
3. Fotos reales: `fotos.py` → mira la hoja y elige. Mapas: `mapas.py`.
4. `recortar.py --hoja` y mira todas: parecido, época y mono correctos, anatomía (máximo 9 por hoja, en grande), coches con cuatro ruedas y sin texto inventado.
5. Logos reales en monos y coches: campo `logos` en imagenes.json y `logos.py --proyecto <P> --poner`. Repítelo si vuelves a recortar.

## 7. Montaje
1. `montar.py --proyecto <P> --hojas` → mira **todas** las hojas. Arregla avisos y textos que se pisen.
2. `montar.py --proyecto <P> --muestra 0-<fin del capítulo 1>` → envíasela.
3. Completo en segundo plano: `montar.py --proyecto <P>` → `final.mp4`. Comprueba la duración con `ffprobe` y di lo que no has podido comprobar (no oyes el audio). Antes de renderizar mira si hay otro montaje en marcha en el PC.

## 8. Miniatura, título y descripción
`references/miniatura_titulo.md`.

## 9. Guardar lo aprendido (siempre; sin esto el vídeo no está acabado)
Paso 3 de `references/planos_a_medida.md`: cerrar cada plano nuevo (`planos_nuevos.py --cerrar`), apuntar recetas y lo que dijo el usuario, `--balance`, y arreglar en la skill lo que falló. Cuéntale en dos líneas qué ha ganado la skill.

**Compartida con más gente**: si el usuario pide «sincroniza la skill» o «manda las mejoras», usa `kit.py` del repositorio (su carpeta está en `~/.historia-pilotos/estado.json`; instrucciones en su `LEEME.md`). Enviar publica cambios para otros: enséñale antes la lista y espera su sí.

## Herramientas
Flow para ilustraciones y clips, Remotion para gráficos y montaje, ElevenLabs (Luca por defecto), OpenStreetMap para circuitos, Wikimedia Commons para fotos, Sentinel-2 para mapas. **HyperFrames no hace falta**: cubre lo mismo que Remotion y obligaría a mantener dos motores.

## Derechos
- **Nada de imágenes de televisión** de F1 o MotoGP, ni de agencias: las carreras se cuentan con caricatura y gráficos. Fotos, solo las de Commons con licencia libre, con crédito en la descripción.
- Logos de escuderías: sí, para identificar al equipo del que se habla (lo pidió el usuario). Nunca en la marca del canal ni de forma que el vídeo parezca oficial o patrocinado. Son marcas registradas: que estén en Commons no las hace libres.
- Vidas de personas reales: hechos publicados con fuente. Rumores, acusaciones y temas familiares o de salud, solo si están bien documentados y atribuidos («según…»).

## Archivos de un vídeo
```
datos.md  historia.md  guion.md  hilos.json  escaleta_visual.md  planos_medida.md  capitulos.json  graficos.json  circuitos.json  mapas.json  fichas.json  imagenes.json  planos.txt  tema.json  logos.json  logos/ (los que pasa el usuario)
voz.wav  palabras.json  escenas/  imagenes/  fotos/  creditos_fotos.json  publico/  montaje/  final.mp4  miniatura.jpg  descripcion.txt
```
`videos/_catalogo-planos` y `_catalogo-planos-2` tienen todos los planos (`crear.py` los regenera). Úsalo tras tocar el motor (`npx tsc -p .` y `montar.py --hojas`) y como ejemplo de formato. `videos/_prueba-motogp` y `_prueba-indycar`: ejemplo de `logos.json` en otra categoría. `videos/_prueba-graficos`: circuito, parrilla, evolución, palmarés y velocímetro.

Otros idiomas: `references/traduccion.md` (escrita para Detective). Aquí, además, hay que traducir a mano los textos y anclas de `graficos.json` y `capitulos.json`.
