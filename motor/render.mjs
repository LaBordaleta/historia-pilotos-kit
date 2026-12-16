// Dibuja el vídeo (sin sonido) a partir de <publico>/video.json.
//   node render.mjs --publico <carpeta> --salida <mp4> [--desde F --hasta F] [--trozo 2700]
//   node render.mjs --publico <carpeta> --fotos 10,200,450 --dir <carpeta>     (fotogramas sueltos en PNG)
//   node render.mjs --publico <carpeta> --miniatura <png>                      (usa miniatura.json)
// Renderiza por trozos (retoma los que ya existen) y los une con ffmpeg sin recomprimir.
import {bundle} from '@remotion/bundler';
import {ensureBrowser, openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const op = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const publico = path.resolve(op('--publico'));
const leer = (f) => JSON.parse(fs.readFileSync(path.join(publico, f), 'utf8').replace(/^﻿/, ''));

await ensureBrowser();
console.log('Empaquetando el motor...');
const serveUrl = await bundle({entryPoint: path.join(aqui, 'src', 'index.ts'), publicDir: publico});
const navegador = await openBrowser('chrome');
const hilos = Math.max(2, Math.min(12, os.cpus().length - 2));

if (args.includes('--miniatura')) {
  const props = {m: leer('miniatura.json')};
  const composition = await selectComposition({serveUrl, id: 'Miniatura', inputProps: props, puppeteerInstance: navegador});
  await renderStill({composition, serveUrl, inputProps: props, puppeteerInstance: navegador, output: path.resolve(op('--miniatura')), frame: 0, imageFormat: 'png'});
  console.log('Miniatura lista.');
} else {
  const props = {video: leer('video.json')};
  const composition = await selectComposition({serveUrl, id: 'Video', inputProps: props, puppeteerInstance: navegador});
  const comun = {composition, serveUrl, inputProps: props, puppeteerInstance: navegador};
  if (args.includes('--fotos')) {
    const dir = path.resolve(op('--dir'));
    fs.mkdirSync(dir, {recursive: true});
    const lista = op('--fotos').split(',').map(Number).filter((n) => n >= 0 && n < composition.durationInFrames);
    for (const n of lista) await renderStill({...comun, output: path.join(dir, `f_${String(n).padStart(6, '0')}.png`), frame: n, imageFormat: 'png'});
    console.log(`${lista.length} fotogramas en ${dir}`);
  } else {
    const salida = path.resolve(op('--salida'));
    const desde = Number(op('--desde', 0));
    const hasta = Math.min(Number(op('--hasta', composition.durationInFrames - 1)), composition.durationInFrames - 1);
    const trozo = Number(op('--trozo', 2700));
    const dirTrozos = salida.replace(/\.mp4$/, '_trozos');
    // los trozos ya hechos solo valen si el vídeo (y sus imágenes) no han cambiado
    const huella = crypto.createHash('sha1').update(fs.readFileSync(path.join(publico, 'video.json')))
      .update(JSON.stringify(fs.existsSync(path.join(publico, 'medidas.json')) ? fs.readFileSync(path.join(publico, 'medidas.json'), 'utf8') : '')).digest('hex');
    const archivoHuella = path.join(dirTrozos, 'huella.txt');
    if (fs.existsSync(archivoHuella) && fs.readFileSync(archivoHuella, 'utf8') !== huella) fs.rmSync(dirTrozos, {recursive: true, force: true});
    fs.mkdirSync(dirTrozos, {recursive: true});
    fs.writeFileSync(archivoHuella, huella);
    const partes = [];
    for (let a = desde; a <= hasta; a += trozo) partes.push([a, Math.min(hasta, a + trozo - 1)]);
    const t0 = Date.now();
    for (const [i, [a, b]] of partes.entries()) {
      const archivo = path.join(dirTrozos, `t_${String(a).padStart(6, '0')}_${b}.mp4`);
      if (fs.existsSync(archivo)) continue;
      const parcial = archivo.replace('.mp4', '.parcial.mp4');
      let ultimo = -1;
      await renderMedia({...comun, codec: 'h264', crf: 17, muted: true, outputLocation: parcial, frameRange: [a, b], concurrency: hilos,
        onProgress: ({progress}) => {
          const pc = Math.floor(progress * 10);
          if (pc !== ultimo) { ultimo = pc; process.stdout.write(`\r  Trozo ${i + 1}/${partes.length}: ${pc * 10}%   `); }
        }});
      fs.renameSync(parcial, archivo);
      console.log(`\r  Trozo ${i + 1}/${partes.length} listo (${Math.round((Date.now() - t0) / 1000)} s)`);
    }
    const lista = path.join(dirTrozos, 'lista.txt');
    fs.writeFileSync(lista, partes.map(([a, b]) => `file '${path.join(dirTrozos, `t_${String(a).padStart(6, '0')}_${b}.mp4`).replace(/\\/g, '/')}'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', salida]);
    console.log(`Vídeo sin sonido: ${salida}`);
  }
}
await navegador.close({silent: true});
process.exit(0);
