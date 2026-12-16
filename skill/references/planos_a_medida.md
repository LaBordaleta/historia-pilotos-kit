# Planos a medida: cada vídeo hace crecer la skill

Cada vida tiene algo que ninguna otra tiene, y eso pide un plano propio. **Cada vídeo aporta 2-4 cosas nuevas** entre planos programados y recetas; al acabar quedan guardadas para todos los siguientes. El catálogo es el suelo, no el techo.

## 1. Idear (con la escaleta visual hecha)
Recorre `escaleta_visual.md` y marca:
- frases a las que no les va bien ningún plano del catálogo, o que se resuelven con «una escena y ya»;
- los **3 momentos más fuertes** de la historia: merecen algo que no se haya visto;
- el objeto que vuelve (`historia.md`), el mundo propio del piloto (su país, su deporte, su época, su manía) y lo que solo pasa en ese campeonato: un óvalo de Indianápolis, una caída en moto, las notas de un copiloto;
- lo que ya está muy visto: `planos_nuevos.py --balance --proyecto <P>`.

Saca 6-8 ideas y quédate con 2-4. Una idea vale si **cuenta mejor esa frase** que lo que hay, se entiende en un segundo sin leer y servirá en otros vídeos. Si solo es bonita, fuera.

Escríbelas en `<P>/planos_medida.md`: frase del guion, qué se ve, qué se mueve, qué datos pide, si es plano o receta. Enséñaselas al usuario en una línea cada una con la escaleta visual, sin parar a esperar salvo que cuesten créditos.

## 2. Hacer
**¿Plano programado o receta?**
- **Programado** (Remotion): lleva datos, texto, logos o movimiento exacto y se podrá rellenar con otros.
- **Receta**: se consigue combinando lo que ya hay (ilustración de Flow, `P`, `E`, `FX`, `T`, marcas, clip animado). No se programa: se apunta.

Programado:
1. `planos_nuevos.py --crear <id> --para "qué cuenta la voz" --proyecto <P>` → esqueleto que ya funciona y su ficha.
2. Escribe el componente en `motor/src/nuevos/<Componente>.tsx` y completa la ficha en `nuevos.json` (campos, sonidos, momentos, ejemplo con datos reales). No toques `index.ts` ni los archivos del catálogo.
3. `planos_nuevos.py --probar <id>` → **mira la hoja**. Repite hasta que esté bien.

Reglas: nombres **genéricos** y datos por campos (`pizarra_boxes`, no `pizarra_marquez`). Usa `useTema()`, `Titulo`, `Escudo`, `Cara`, `Mono` y `VehiculoLado`/`Vehiculo`, que ya dibujan moto o coche. Se mueve durante todo el plano y cada pieza entra con su palabra. Solo depende de `f`: ni `Math.random` ni fechas. No uses los campos `fecha`, `elementos`, `rotulos`, `marcas` ni `fx`. Lo hecho se **amplía sin romper**: un campo nuevo es siempre opcional, porque lo usan otros vídeos.

**Listo cuando**: se lee en un móvil, aguanta un nombre largo y uno corto, sin logo y sin busto, sin textos que se pisen, y parece de la misma familia que el resto.

## 3. Guardar (al terminar el vídeo; sin esto el vídeo no está acabado)
1. Cada plano: `planos_nuevos.py --cerrar <id> --proyecto <P> --aprendido "qué funcionó, qué no, cuánto debe durar"`. Reescribe solo `planos_nuevos.md`. Si no llegó al vídeo, dilo en «aprendido» o bórralo.
2. Cada receta que haya salido bien: en `recetas.md`, con el formato de allí.
3. `planos_nuevos.py --balance --proyecto <P>`.
4. **Lo que diga el usuario** de un plano («este me encanta», «este quítalo») se apunta en el mismo sitio, con sus palabras.
5. Lo que haya fallado en cualquier otro paso (un script, Flow, la voz) se arregla en la skill, no solo en ese vídeo.

Dile al usuario en dos líneas qué ha aprendido la skill con este vídeo.

## Banco de ideas (por hacer; tacha al crearlas)
- **Cualquiera**: grupo de mensajes del móvil (con mensajes reales), álbum de cromos que se completa, mapa de viajes por circuitos, línea de vida partida en dos (lo que se veía / lo que pasaba), habitación del niño que va cambiando, marcador de puntos que gira como en un aeropuerto, rueda de prensa con micrófonos, tuit o comentario real enmarcado, calendario al que se le arrancan hojas, pasillo de trofeos.
- **F1**: volante con sus luces y ajustes, telemetría de dos vueltas superpuestas, túnel de viento, muro de ingenieros.
- **MotoGP**: ángulo de inclinación comparado, caída paso a paso, casco abierto por dentro, la valla de la celebración.
- **IndyCar y NASCAR**: óvalo con las vueltas y el peralte, vaso de leche y trofeo de las 500 Millas, tren de coches a rebufo.
- **Rallies**: notas del copiloto que se van leyendo, tramo con cortes de tiempo, coche por capas de barro.
- **Resistencia**: reloj de 24 horas con relevos y noche.
