# Guion: la historia entera de un piloto en 15 minutos

**Se cuenta la historia de una persona, no su palmarés.** El espectador se queda por saber qué le pasa a alguien que le importa. Los datos son la prueba de lo que se cuenta, nunca el motivo de una frase.

Orden de trabajo: columna → gancho → mapa de hilos → escaleta → guion → repaso en frío → `revisar_guion.py`.

## 1. La columna (`<P>/historia.md`, antes de escribir una línea)
Con `datos.md` delante, contesta en una o dos frases cada una. Si alguna no sale, falta investigar (entrevistas, autobiografía, documentales, gente que estuvo allí).
1. **Qué quiere**, desde niño y con palabras sencillas. «Que su padre pueda dejar un trabajo.» No «ser campeón»: eso lo quieren todos.
2. **Qué se lo impide**: dinero, un rival, un jefe, el cuerpo, él mismo.
3. **Qué arriesga o paga**: amistad, familia, salud, reputación.
4. **Su defecto**, documentado: orgullo, prisa, desconfianza. Un héroe perfecto aburre.
5. **Quién más importa**: 3-4 personas que vuelven en varios capítulos (el que cree en él, el que le traiciona, el espejo). Cada una con su propia escena al aparecer.
6. **Cómo cambia**: quién es en el primer capítulo y quién en el último.
7. **La pregunta del vídeo**: una, se abre en el gancho y se contesta en el cierre. «¿Qué le costó de verdad?» vale más que «¿es el mejor?».
8. **El objeto o la imagen que vuelve**: un kart, un casco, una frase del padre, un número. Sale al principio, en el peor momento y al final, y cada vez significa otra cosa.

## 2. El gancho (35-50 s, 110-160 palabras)
Es lo que más se trabaja. Una **escena concreta** de su vida, en presente y empezada por la mitad.

| Segundos | Qué pasa |
|---|---|
| 0-3 | El hecho más fuerte, en 4-12 palabras. Sin saludo, nombre ni contexto. Se entiende sin saber de carreras |
| 3-10 | Qué está en juego y qué puede perder **una persona** |
| 10-25 | 3-5 golpes, cada uno peor o más increíble. Un dato exacto y un detalle humano (una mano, una madre en la grada) |
| 25-32 | **Corte** justo antes del desenlace. No se resuelve: se promete |
| 32-45 | Quién es, la contradicción de su vida y la pregunta del vídeo |
| 45-50 | «Esta es la historia entera de X en quince minutos.» Semáforo |

**Elegir la escena.** Propón 2-3 de distinto tipo (final de infarto, golpe personal, traición, detalle raro de la infancia) y puntúalas de 0 a 2: se entiende sin saber de carreras · hay algo que perder · se puede dibujar · emociona, no solo impresiona · la mayoría no la conoce o la recuerda mal. Con 7 o más, vale. A igualdad, la que caiga más tarde en la cronología: sostiene la espera.

**Escribir tres arranques distintos** de la elegida (por la acción, por la persona, por la contradicción), leerlos en voz alta y quedarse con uno. Al usuario se le enseña el gancho recomendado entero y los otros dos primeros golpes.

No son ganchos: una fecha de nacimiento, un récord, «está considerado uno de los mejores», «imagina que…», «hoy te voy a contar…». Tampoco vale exagerar ni prometer algo que el vídeo no da: el corte se paga, entero y mejor contado, en su sitio cronológico.

Ejemplo de la diferencia:
- Dato: «En dos mil ocho, Lewis Hamilton ganó su primer mundial con noventa y ocho puntos.»
- Historia: «En el garaje de Ferrari ya se están abrazando. El padre de Massa lo celebra. Su hijo es campeón del mundo. Pero en la pista, bajo la lluvia, todavía queda un coche. Y le falta una curva.» (Muestra de tono: comprueba cada detalle antes de usarlo.)

## 3. El mapa de hilos (`<P>/hilos.json`)
La retención sale de que **siempre haya algo sin contestar**. Cada hilo es una pregunta que se abre y se cierra; antes de cerrar una, ya hay otra abierta.
```json
{"hilos": [
  {"pregunta": "¿Qué pasa en esa última curva?", "abre": "le falta una curva", "cierra": "adelanta a Glock"},
  {"pregunta": "¿Quién va a traicionarle?", "abre": "uno de los dos no iba a perdonarlo", "cierra": "no volvieron a hablarse"}],
 "giros": ["lo que nadie sabe es", "y entonces suena el teléfono"]}
```
`abre`, `cierra` y `giros` son trozos textuales del guion.
- **1 hilo largo** (gancho → cierre), **2-3 medianos** (duran 2-4 capítulos) y uno corto por capítulo.
- Un **giro** cada 60-90 s: algo cambia de signo (gana y lo pierde, el amigo se vuelve rival, la buena noticia sale cara). Un giro es un hecho, no una frase de relleno.
- Las preguntas las abre la historia. Como mucho dos «pero eso vendrá después» en todo el vídeo.
- Los momentos fuertes se reparten: uno hacia el minuto 4, otro hacia el 8 (justo antes o después de Suscríbete) y el mayor hacia el 12-13.

## 4. Capítulos (6-8, de 1:15 a 2:30)
Se enlazan con **«por eso»** y **«pero»**, nunca con «y después». Si un capítulo se puede quitar sin que el siguiente cojee, sobra o está mal enlazado.

Cada uno:
1. **Frase de impacto** (hasta 12 palabras, unos 3 s: suena sobre el semáforo).
2. **Qué quiere ahora** y qué se le pone delante.
3. **Una escena principal** contada despacio, en un sitio y un momento: qué se ve, qué se oye, qué hace cada uno. Lo demás, resumido en dos frases.
4. **El giro**.
5. **Qué le cuesta o qué cambia**, y una puerta abierta al siguiente.

| | Capítulo habitual | Qué tiene que sentir quien mira |
|---|---|---|
| 1 | Los orígenes | Cariño: este crío me cae bien |
| 2 | La puerta | Esperanza, y miedo a que se cierre |
| 3 | El debut | Asombro, o vergüenza ajena |
| 4 | El primer título, o perderlo | Tensión |
| — | Suscríbete | 8-12 s, a la mitad, con un hilo abierto |
| 5 | La guerra | Rabia: ¿de qué lado estoy? |
| 6 | El dominio o el desierto | Admiración, o pena |
| 7 | La caída | Que duela |
| 8 | Hoy | Paz, o ganas de más |

Adáptalo a cada vida; no hace falta que salgan todos. Dos capítulos seguidos no pueden sentirse igual. Títulos de 1-4 palabras que no destripen: «El niño del kart», «Enemigo en casa».

Los orígenes son donde más gente se va: se cuentan con **una escena con conflicto**, no con fecha, pueblo y padres. El carné con los datos sale mientras la voz ya cuenta algo.

## 5. Escribir
- Tono de alguien que te lo cuenta con ganas. Frases cortas, de largo distinto; presente en las escenas.
- **Persona antes que cifra**: quién, qué quiere, qué pasa; luego el número, si hace falta. Como máximo dos cifras por frase y nunca tres frases seguidas con cifras. Las tablas las enseña el gráfico; la voz dice qué significan para él («un punto. Un año entero, por un punto»).
- **Cosas que se pueden ver** en vez de adjetivos: no «era muy humilde», sino el sofá donde dormía.
- **Para quien no sabe de carreras**: lo técnico, en media frase la primera vez («la pole, salir el primero»).
- Números como se dicen («noventa y ocho puntos»), para que voz y anclajes funcionen.
- Silencio: una frase de 3-5 palabras después de lo más fuerte, y nada más durante un segundo.
- Humor, una pizca por capítulo, nunca en un accidente.
- Escribe pensando en los planos: si hay circuito, nombra las curvas en orden; si hay remontada, de qué puesto a cuál; si hay duelo, los dos datos. Alterna escena, dato y reacción.
- Prohibidas las frases de enciclopedia: «a lo largo de su carrera», «marcó un antes y un después», «considerado uno de los mejores», «cosechó», «se alzó con».

**Emoción sin inventar.** Todo lo que se cuenta pasó y está en `datos.md`. Los gestos, frases y sentimientos salen de entrevistas, vídeos o testigos («años después contó que…»). Nunca diálogos ni pensamientos imaginados. Si no se sabe, se usa a favor: «de aquella reunión nadie ha querido hablar». Sin tomar partido en polémicas: los hechos, lo que dijo cada lado y qué se decidió. Sin insultos y sin recrearse en accidentes o muertes. Nada copiado de documentales o de otros canales.

## 6. Suscríbete (dos veces)
**Botón discreto, sin voz**: like + suscríbete en una esquina, 5,5 s, hacia la mitad del capítulo 1 (orden `B`, ver `escenas.md`). La historia no se para.

**Pausa a la mitad justa del vídeo (40-60 %), entre dos capítulos, 8-12 s**: la historia se detiene y la voz lo pide.
Bloque `## Suscríbete`, 25-40 palabras, entre dos capítulos y con algo fuerte pendiente. Dice «suscríbete» y «campanita», y que es gratis y ayuda muchísimo a seguir con el proyecto. Frase distinta en cada vídeo. Ejemplo: «Parada en boxes, muy rápida: si te está gustando la historia, suscríbete y dale a la campanita. Es gratis, no cuesta nada y nos ayuda muchísimo a seguir. Volvemos a pista.»

## 7. Cierre (25-40 s)
Contesta la pregunta del gancho. Vuelve el objeto o la imagen del principio, con su significado nuevo. Última frase corta, para recordar. Después, e invitando a suscribirse: «¿De quién hacemos la siguiente?». Sin resumen y sin «en conclusión»: en cuanto suena a final, la gente se va.

## 8. Repaso en frío (obligatorio, antes de enseñarlo)
Lee el guion entero de un tirón como quien no conoce al piloto y apunta en `historia.md`, por capítulo:
- ¿En qué frase me iría? Reescríbela o quítala.
- ¿Qué quiero saber ahora mismo? Si la respuesta es «nada», falta un hilo.
- ¿Qué he sentido? Si es «me he informado», falta una escena.
- ¿Se sostiene sin los gráficos? La historia tiene que funcionar solo de oído.
- ¿Podría ser de otro piloto? Cambia lo genérico por el detalle que solo es suyo.
- Recorta un 10 %: casi siempre mejora.

Luego, `python scripts/revisar_guion.py --proyecto <P>`: mide gancho, cifras, frases, hilos y giros, y enseña juntas la primera y la última frase de cada capítulo. Arregla los avisos. Que no avise no significa que sea bueno: eso lo dice el repaso.

## Datos
Todo sale de `datos.md` con fuente; las cifras de carreras, contrastadas en dos sitios. Ojo con: sistemas de puntos que cambian según el año, resultados descartados (antes de 1991), sanciones posteriores y la longitud del circuito en aquella época.

## Apodos: comprobados, y de esa persona
En Schumacher se usó «el hombre de hielo» como imagen propia, y es el apodo de **Kimi Räikkönen** («Iceman»). El usuario lo llamó «error garrafal»: hubo que rehacer voz, dibujos y título. Antes de escribir el gancho:
- Busca los apodos reales del piloto y apúntalos en `datos.md` con fuente (Schumacher: el Káiser, Schumi, Barón Rojo).
- Cualquier metáfora que suene a apodo («el hombre de…», «el rey de…», «el profesor») se busca junto a la palabra F1/MotoGP, por si ya es de otro.
