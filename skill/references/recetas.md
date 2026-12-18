# Recetas de escenas

Combinaciones de lo que ya existe que salieron bien en un vídeo. Se añaden al terminar cada uno (`planos_a_medida.md`, paso 3). Solo entran las que se han visto funcionar.

Formato:
```
## Nombre corto
- Para: qué cuenta la voz · Nació en: <slug>, fecha
- Órdenes de planos.txt: …
- Prompt que funcionó (completo) y modelo de Flow: …
- Duración, sonido y qué evitar: …
- Qué dijo el usuario: …
```

## Dos veces el mismo sitio
- Para: un revés que se repite o se revierte («volverá al mismo circuito») · Nació en: lewis-hamilton, 2026-12-17
- Órdenes: la imagen del golpe (`E c3_punto`) se repite en la frase «lo peor» y corta en seco al circuito vacío de noche.
- Evitar: rótulos; la imagen repetida ya lo cuenta.

## Los coches en medio
- Para: explicar una polémica de coches doblados · Nació en: lewis-hamilton, 2026-12-17
- Órdenes: `Z cinco_coches` (rezagados, no pasan) → escena del director de carrera → `Z cinco_pasan` (rezagados, pasan).

## Remontada en la parrilla
- Para: «cae al 18 y remonta» · Nació en: lewis-hamilton, 2026-12-17
- Órdenes: escena del coche parado → `Z` de tipo `parrilla` con de, a, total y `cambia` en la palabra «Remonta».

## El objeto que vuelve
- Para: resumir a la persona sin decirlo · Nació en: michael-schumacher, 2026-12-17
- Órdenes: la misma escena (`E c1_saca`, la rueda de la basura) en el capítulo 1, otra vez al final del 4 cuando elige el peor equipo, y en el cierre. Con `FX recuerdo` en las repeticiones.
- Evitar: explicarlo con un rótulo.

## Cortar una escena larga sin generar otra
- Para: los avisos RITMO de más de 5 s · Nació en: michael-schumacher, 2026-12-17
- Órdenes: un `@` nuevo a mitad de frase y una imagen ya hecha que cuente esa mitad (el póster de Senna cuando «lo tenía colgado en su cuarto»), o la misma con el movimiento contrario.

## Coches como protagonistas (Carlos Sainz)
En rallies el coche sale en decenas de escenas: dale ficha de protagonista en imagenes.json (nombre tipo «Celica Rally Car», retrato sobre verde hecho con 2-3 fotos de referencia) y nómbralo con un marcador en planos_base.txt ({K}, {O}…). Sin eso, cada escena inventa otro coche (salieron Lancias, Escorts y Focus donde iba un Celica o un Corolla). Los coches que salen una o dos veces, con texto: «a white and red 1980s three-door Ford Sierra rally car with a big rear wing».
Revisa también lo que rodea: coches de calle, policía, datáfonos o rascacielos de otra época delatan la escena.

## La llave que vuelve (Carlos Sainz)
Un objeto que cierra la historia: el contacto que no arranca en 1991, el que no arranca a 500 m de la meta en 1998 y el que por fin arranca al final. El mismo plano (`contacto`) tres veces es intencionado; el aviso de «sale 3 veces» se puede dejar.

## Fotos de coches por título exacto
Si fotos.py da 0 candidatas en Commons, baja las fotos por el título exacto del archivo (fuentes/fotos_fijas.py del vídeo de Sainz) y apunta autor y licencia para la descripción.

## Logos de época
El logo de la marca tiene que ser el de esos años: Toyota Gazoo Racing es de 2017 en adelante; para los 90, `toyota_clasico`. Mira la hoja de planos con eso en mente.

## Golpes de cámara automáticos para los huecos de RITMO
- Nació en: carlos-sainz, 2026-12-18. `videos/carlos-sainz/fuentes/golpes.py` busca en publico/video.json las escenas con un hueco de más de 4,6 s (2,8 en el gancho), elige la palabra más cercana al centro del hueco y añade `T palabra` bajo su `E` en planos_base.txt. Bajó los huecos de 32 a 5 sin generar imágenes.
