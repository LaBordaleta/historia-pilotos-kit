# Versiones en otros idiomas

Se traduce un vídeo ya aprobado: mismas imágenes, mismo montaje y mismos gráficos. Cambian la voz, el guion y los textos en pantalla. Primer caso: `videos/leyendas-motogp-en` (inglés, voz **Bill**, elegida por el usuario en un casting de 6 voces).

## Pasos
1. **Proyecto nuevo** `<P>-en`. Copia todo de `<P>` excepto `voz.wav`, `palabras.json`, `audio/`, `montaje/` (trozos), `final.mp4` y `musica.wav`. Las imágenes se reutilizan; no se gasta Flow.
2. **`<P>-en/config.json`** se mezcla sobre el `config.json` de la skill (`comun.config()`): `{"voz_id": "<id>", "voz_nombre": "Bill", "idioma": "en", "ajustes_voz": {"speed": 1.05}}`. El español no se toca.
3. **Guion**: traduce `guion.md` de forma natural, no literal: frases cortas, cifras escritas como se dicen ("two thousand eleven", "two hundred miles an hour"; las millas, en vez de km/h). Los títulos `## Nombre` / `## Gancho` / `## Suscríbete` / `## Cierre` se quedan como están (el texto de `## Suscríbete` sí se traduce, y la línea `S` de `planos.txt` toma las palabras nuevas, p. ej. `subscribe | bell`), porque ahí se cortan los bloques.
4. **Voz**: `voz.py --proyecto <P>-en`. Bill en inglés salió lento (unas 139 palabras por minuto, 21:47). Para acelerarlo sin gastar créditos:
   - `ffmpeg -i voz_lenta.wav -filter:a atempo=1.1 voz.wav`
   - Divide entre 1.1 todos los `ini`/`fin` de `palabras.json` (y `inicio`/`fin` de los `bloques`, y la `duracion`). Guarda los originales como `voz_lenta.wav` y `palabras_lentas.json`.
5. **Textos en pantalla**:
   - `traducir_planos.py --proyecto <P>-en --extraer` → `montaje/trad_es.tsv`.
   - Escribe `montaje/trad_en.txt` (`id ::: texto`).
   - `--aplicar` → `planos.txt`.
   - Las anclas (`@`, el «en» de cada `+ img`, `k=`) tienen que ser palabras que dice la nueva voz: tradúcelas mirando el guion traducido. Evita las cifras en las anclas.
   - Traduce también `fichas.json` (país, título, dorsal…).
6. **Detalles del idioma**:
   - `tema.json` → `{"comillas": ["“", "”"]}` (las citas en inglés llevan comillas inglesas).
   - Fechas como «OCT 23» y «BORN 1981»; «35 years old».
   - Si el vídeo original llevaba `ajustes.json` `{"nombres_antiguos": true}`, cópialo, para que los carteles de nombre salgan igual que en la versión aprobada.
7. **Gancho sin spoiler**, otra vez: comprueba que no quede ningún nombre que el narrador inglés no diga (`references/escenas.md`).
8. `enriquecer.py` / `preparar.py` → `montar.py --hojas`. Mira **todas** las hojas buscando texto en español y anclas que no se encuentran. Después lanza el render completo.
9. **Miniatura**:
   - Cambia el `texto` en `<P>-en/miniatura.json` **y en `publico/miniatura.json`**, que es el que lee el render. En inglés: "HOW DID EACH ONE DIE?".
   - Mismas imágenes y misma banda blanca.
10. **Descripción en inglés** (`descripcion.txt`):
    - Capítulos con los tiempos nuevos, sacados de `palabras.json → bloques`; no valen los del vídeo en español.
    - Fuentes y créditos traducidos («via Wikimedia Commons»).
    - Etiquetas en inglés, hasta 500 caracteres.

## Créditos de ElevenLabs
Un vídeo de unos 20 minutos en inglés gasta unos 22-23k caracteres. Mira el saldo con `voz.py --comprobar-clave` antes de empezar.

## Lo aprendido con el francés (MotoGP, voz `aQROLel5sQbj1vuIVi6B`)
- **Copia el proyecto desde la primera versión traducida** (`<P>-en`), que ya tiene `montaje/planos_es.txt`. Copia también `publico/miniatura.json`.
- Traduce desde el guion en español, no desde el inglés. Las velocidades en km/h.
- **Comillas francesas**: `tema.json` → `{"comillas": ["« ", " »"]}`.
- La voz francesa salió a 205 palabras/min (16:11), así que no hizo falta atempo. Mira siempre las palabras/min antes de acelerar.
- **Comprueba la cobertura de ids** antes de aplicar: los de `trad_fr.txt` tienen que estar todos en `trad_es.tsv` (ni sobra ni falta ninguno).
- **Repasa los `nombre` de `imagenes.json`**: los carteles de grupo llevan «y» («Gelete y Pablo Nieto»). Tradúcelos («et», «and»). En la versión inglesa ya renderizada se quedó «Gelete y Pablo Nieto».
- **Lista todos los textos de `video.json`** (campos texto/nombre/…) y busca palabras del idioma original antes de renderizar.
- **Miniatura**: si el texto es más largo («COMMENT CHACUN EST-IL MORT ?»), baja `bandaLetra` en `miniatura.json`. Con 102 px cabe en una línea.
