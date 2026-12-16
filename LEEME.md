# Historia de pilotos: kit para Claude Code

Hace vídeos de «La historia entera de [piloto] en 15 minutos»: guion, voz, dibujos, gráficos y montaje. Repositorio **privado**: lleva logos que son marcas registradas, para identificar equipos en los vídeos. No lo hagas público ni lo reenvíes.

## Lo rápido
Abre Claude Code y pega esto, con la dirección del repositorio:

> Clona `https://github.com/LaBordaleta/historia-pilotos-kit.git` en mi carpeta de usuario, lee su LEEME.md e instálame la skill. Dime qué tengo que hacer yo.

## Qué hace falta
- Windows 10 u 11 y Claude Code. En Mac y Linux no está probado.
- Git, Node, Python (3.10 o más) y FFmpeg. Si falta alguno, el instalador dice cuál y cómo ponerlo.
- Una cuenta propia de **ElevenLabs**. Un vídeo de 15 minutos gasta unos 17.000 caracteres.
- Una cuenta propia de **Google Flow**, con créditos para las imágenes.

## 1. Descargarlo
```powershell
git clone https://github.com/LaBordaleta/historia-pilotos-kit.git "$HOME\historia-pilotos-kit"
```

## 2. Instalarlo
```powershell
python "$HOME\historia-pilotos-kit\kit.py" instalar
```
Pone la skill en `.claude\skills\historia-pilotos` y la carpeta de trabajo en `Claude Code\PILOTOS` (otra: `--carpeta "D:\Videos\PILOTOS"`). También prepara el motor y Flow; tarda unos minutos.

## 3. Lo que solo puedes hacer tú
1. **Clave de ElevenLabs**: créala en su web, cópiala y haz doble clic en `.claude\skills\historia-pilotos\Guardar clave ElevenLabs.cmd`. Se queda en tu PC. **No la pegues en el chat ni se la mandes a nadie.**
2. **Voz**: la skill usa «Luca». Puede que tu cuenta no la tenga: búscala en la biblioteca de voces o dile a Claude qué voz tuya quieres usar.
3. **Flow**: entra con tu cuenta de Google y abre un proyecto.
```powershell
npm --prefix "$HOME\flow-mcp" run login
```
4. **Música**: mete tus canciones en `PILOTOS\musica` y pide a Claude que las ordene por ánimo. Solo música que puedas usar en YouTube.

Abre una sesión nueva de Claude Code y pide: «Hazme la historia de Marc Márquez».

## 4. Compartir las mejoras
La skill crece con cada vídeo: planos, logos y lo aprendido. Pídeselo a Claude («trae las mejoras», «manda las mejoras») o hazlo tú desde la carpeta del kit:

| Quiero… | Orden |
|---|---|
| recibir lo nuevo del otro | `python kit.py traer` |
| ver qué cambiaría si envío | `python kit.py enviar "qué he mejorado"` |
| enviarlo | `python kit.py enviar "qué he mejorado" --si` |

- **Trae antes de empezar un vídeo y envía al acabarlo.**
- Si los dos habéis tocado lo mismo, intenta juntarlo; si no puede, no toca nada y lo dice. Claude lo arregla y marca `kit.py resuelto <nombre>`.
- Antes de cambiar un archivo tuyo, guarda copia en `.historia-pilotos\copias`.
- **No viajan** claves, configuración de cada PC, música, voces ni vídeos, y `enviar` se para si ve una clave, un correo o una ruta personal.

**Para Claude**: las mejoras se hacen en la skill y en `PILOTOS`, nunca dentro de este repositorio. Enseña la lista de `enviar` y espera el sí del usuario antes de usar `--si`.

## Contenido
`skill/` la skill · `motor/` gráficos y montaje (Remotion; tiene licencia propia: si lo usa una empresa, miradla) · `logos/` equipos y banderas · `ejemplos/` catálogo de planos · `flow/` arreglos para [flow-mcp](https://github.com/GTAI-1/flow-mcp), que se descarga aparte.
