# Imágenes: qué pedir a Flow y qué buscar fuera

## Bustos: el piloto, sus épocas y los secundarios
En `<P>/imagenes.json`, cada persona va en `protagonistas` con su retrato en `imagenes`:
```json
{"protagonistas": {
  "ham":         {"nombre": "Lewis Hamilton", "aspecto": "…el de hoy o el más reconocible…"},
  "ham_nino":    {"nombre": "Kid Lewis Hamilton", "cartel": "Lewis Hamilton", "base": "ham", "aspecto": "8 year old boy, …"},
  "ham_mclaren": {"nombre": "McLaren Lewis Hamilton", "cartel": "Lewis Hamilton", "base": "ham", "aspecto": "22 years old, very short hair, … plain orange and silver racing suit"},
  "ron":         {"nombre": "Ron Dennis", "aspecto": "…"}},
 "imagenes": [{"id": "ham_retrato", "tipo": "retrato", "prot": "ham", "prompt": "confident half smile"}, {"id": "ham_nino_retrato", "tipo": "retrato", "prot": "ham_nino", "prompt": "shy smile"}]}
```
- Una persona cambia mucho en 30 años: pelo, barba, tatuajes, mono. **Una época por cambio visible** (3-5 por piloto). Los secundarios que salen en varias décadas, igual.
- `base`: el busto ya aprobado del que sale la época. `cartel`: el nombre que se ve en pantalla.
- `nombre` tiene que ser distinto en cada época, porque **el nombre escrito en el prompt decide qué busto se usa**: «Kid Lewis Hamilton driving a kart…».
- El mono se describe por colores y **con el pecho liso** («plain chest, no logos»); el logo real se estampa después (`logos` en imagenes.json, ver `graficos.md`).
- **Un cuerpo entero por etapa**: además del busto, una `pegatina` del piloto de pie, de frente, en la misma postura, con el mono de cada equipo (`ham_mclaren_pie`, `ham_mercedes_pie`, `ham_ferrari_pie`). Son las de `vestuario` y `fichaje`: si la postura es la misma, parece que se cambia de ropa delante del espectador.
- Una vez aprobada la etapa, en todas las escenas de esos años lleva **ese** mono.
- Flow no acepta fotos reales de personas como referencia (la subida no termina): se mira la foto y se pasan sus rasgos al `aspecto`.
- Casco puesto = no se le reconoce. En pista, visera subida o casco con su diseño y sus colores, y su cara en el plano anterior.

## Coches y motos
Di año, forma y colores («1988 Formula 1 car, low nose, wide rear wing, white and red»), nunca la marca del patrocinador. Los coches de F1 cambian mucho: sin halo antes de 2018, morros altos hacia 2012, ruedas lisas o con canales (1998-2008). Comprueba una foto de ese año. Cuatro ruedas y un solo piloto.
Si un coche sale a menudo, hazlo primero como `objeto` y reutilízalo.

## Tipos
| tipo | Para qué | Formato | Cuántas por capítulo |
|---|---|---|---|
| `retrato` | cara y hombros de la persona: semáforo, cabecera, gráficos y **referencia** para que salga igual en todas | 1:1, fondo verde | 1 por protagonista (+ secundarios importantes: el asesino, la mujer, el mánager) |
| `pegatina` | personas de cuerpo entero haciendo algo (cantando, huyendo, en la cama del hospital, esposado) | 1:1, fondo verde | 6-10 |
| `objeto` | cosas sueltas: reloj, ambulancia, mazo de juez, disco de oro, pastillas, pistola, avión, ataúd, corona de flores | 1:1, fondo verde | 4-8 |
| `escena` | ilustración completa con fondo: el lugar y el momento clave | 16:9 | 3-6 |
| `foto` | foto **real** de un lugar o edificio (hotel, estadio, hospital, casa, cementerio) | Commons o archivo del usuario | 0-2 |

Un vídeo de 15 min sale en unas **180-230 imágenes** de Flow (en 1k, lotes de 20, 0 créditos).

## Cómo escribir cada prompt
- **Una acción clara y legible de lejos**: «Selena running out of a motel room holding her chest, scared», no una descripción de ambiente.
- Nombra al protagonista con su nombre: el script añade su aspecto (`aspecto` en protagonistas) y su retrato como referencia.
- `aspecto`: lo más fiel posible a la persona real (el usuario lo pide así). Busca fotos de la época en que se le recuerda y apunta en inglés, 35-60 palabras, sin opiniones:
  - Cara y cuerpo reales: forma de la cara, nariz, ojos, cejas, pelo (corte y color en esa época), barba o bigote, cicatrices, complexión, altura relativa.
  - **Su rasgo característico, siempre**: el tupé, el diente de oro, el tatuaje, la nariz rota, las gafas, el pañuelo, la bata o calzón de sus colores, su gesto o pose famosa (la guardia baja, el puño en alto, la sonrisa pícara).
  - Carisma: la expresión y la actitud que tenía de verdad (chulería, timidez, mirada dura, sonrisa de showman), no una cara neutra.
  - Al empezar, enseña el retrato junto a lo que has apuntado: si falta el rasgo característico, se rehace antes de aprobarlo.
- Ropa de la época del momento que se cuenta (Elvis joven ≠ Elvis de Las Vegas): si cambia mucho, ponlo en el prompt.
- Violencia **sin gore**: «collapsing», «wounded», «lying on the floor», humo, un poco de sangre de dibujo si hace falta. Nada explícito: Flow lo rechaza y YouTube lo limita.
- Nada verde en las pegatinas (el fondo verde se recorta): cambia el verde de la ropa por otro color o avisa con «dark teal».
- Objetos sin texto: «a gold record award», no «a gold record that says…».
- Las escenas: plano general, el lugar reconocible (Wembley, el Dakota, un motel de carretera, un hospital de los 90), luz que cuente el momento (noche para el crimen, sol para el éxito).

## Personas reales
Son caricaturas de figuras públicas para contar su historia: está bien. Si Flow rechaza a alguien o lo dibuja mal:
1. Rehaz el retrato con más rasgos en `aspecto`.
2. Si no sale, describe sin nombre («a slim rock singer with round glasses and long hair…»).

## Fotos reales (`fotos.py`)
Para que el espectador vea **el sitio de verdad**: el circuito, la fábrica del equipo, su barrio, el coche de aquel año en un museo.
```json
{"id": "hotel_x", "tipo": "foto", "buscar": "Hotel Nombre Ciudad", "buscar2": "Nombre edificio"}
```
- Busca en **Wikimedia Commons** solo fotos con licencia libre (CC0, dominio público, CC BY, CC BY-SA). Baja 6 candidatas, primero las horizontales, y hace la hoja `montaje/hoja_fotos.jpg`: **mírala** y elige con `--elegir id=N` si la 1 no es la mejor.
- Los créditos se guardan en `creditos_fotos.json` y **van en la descripción** del vídeo (la licencia lo exige): «Foto: Autor, CC BY-SA 4.0, vía Wikimedia Commons».
- **Aquí sí valen fotos reales del piloto, del coche y del circuito** (el usuario lo pidió), pero solo las de Commons: «Lewis Hamilton 2008 Formula One», «McLaren MP4-23», «Silverstone aerial». De 6 a 12 por vídeo: el momento real justo después de la caricatura funciona muy bien. Comprueba que año, persona y coche son los que dice la voz.
- No se usan fotos de Google Imágenes, de prensa, de agencias ni capturas de televisión: traen reclamaciones de copyright.
- Si en Commons no hay nada y el usuario tiene una foto que puede usar, la pone en una carpeta y se apunta con `"archivo": "C:/ruta/foto.jpg"`.
- En pantalla: como tarjeta junto a los personajes (`pegatinas`) o a pantalla completa (`escena`).

## Revisar
`recortar.py --hoja` hace las hojas `montaje/hoja_recortes_N.jpg`. Mira todas: recortes limpios (sin halo verde), nada cortado por el borde (el script avisa), el protagonista reconocible y parecido en todas. Para rehacer una: borra `imagenes/NNNN.png` (número en `numeros.json`), ajusta el prompt y vuelve a lanzar la fase.

## Errores que se repiten (Hamilton, 2026-12-17)
- Coches anteriores a 2018: pedir siempre «open cockpit, no halo». Desde 2018, «with halo».
- Garajes: «Formula 1 pit garage, no road cars»; si no, salen talleres con turismos o interiores de coche de calle.
- Color del casco en cada época, escrito en cada prompt: Flow lo inventa cuando no se dice.
- Quien va de calle: «He is NOT wearing a racing suit».
- El mono liso de un color no gusta: describir hombros, franjas y detalles del equipo.

## Lo que enseñó Schumacher (2026-12-17)
- **Nunca exageres la mandíbula o la barbilla** en el aspecto («long prominent chin»): Flow estira la cara entera. Al usuario le salió «súper alargada». Escribe «wide square face, NOT a long face» y describe los rasgos sin adjetivos de tamaño.
- **Del protagonista, 3 opciones** en la primera hoja (`msc_a`, `msc_b`, `msc_c`) y que elija por número. De los demás, una.
- **El casco, en todos los prompts donde se ve un coche**, también en los planos lejanos y en los de los rivales. Es lo que más hubo que rehacer (8 de 18).
- La época de la oficina también se escribe: «year 1991, corded telephone, no computers, no screens, no tablet».
- Personas reales secundarias sin busto: describe también el tono de piel y el pelo, o Flow los inventa.
- Pantallas de televisión en bares: di qué se ve («racing cars on a track, no football»).

## Lo que enseñó Sainz (2026-12-17)
- Con fotos que pasa el usuario sale a la segunda: **pídeselas al empezar**, una por persona, y compara cada busto al lado de su foto antes de enseñarlo.
- Pelo: di si tapa las orejas, el largo en centímetros y el tono exacto; «thick grey silver hair» salió largo y blanco. «Very short» acaba en casquete: «three centimetres long, visible strands».
- Empieza el aspecto con «faithful realistic likeness, natural human proportions, only very mild caricature».
- Barba corta: «three-day stubble, close to the skin, NOT a full beard».
- **Si a la segunda no convence, no lo describas otra vez desde cero**: coge el dibujo que más se acerca como referencia (`flow_agent_images`, Nano Banana 2.1) y pide «Correct his looks:» con los fallos uno a uno (pelo, cejas, nariz, ancho de cara), en 4 versiones, y «Ordinary friendly man, NOT a handsome model». Flow tiende a hacer galanes.
- **Famosos: prueba primero solo con el nombre** («Cartoon portrait of Carlos Sainz Sr., the Spanish rally driver…, recognizable true likeness»), sin referencia ni descripción de rasgos. Idea del usuario en Sainz: salió mejor que tres tandas describiéndolo. Pide el verde exacto «#00FF00» o sale oscuro.
