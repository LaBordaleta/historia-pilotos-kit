// Genera en Flow las imágenes que faltan, lote a lote, y las guarda como imagenes/0001.ext, 0002.ext...
//   node generar_imagenes.mjs --estado
//   node generar_imagenes.mjs --proyecto <carpeta> [--lotes N]
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const FLOW = process.env.FLOW_MCP_DIR ?? join(homedir(), "flow-mcp");
const args = process.argv.slice(2);
const opcion = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const salir = (msg) => {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
};

if (!existsSync(join(FLOW, "dist", "index.js"))) salir(`No encuentro Flow MCP compilado en ${FLOW}`);
const sdk = (f) => import(pathToFileURL(join(FLOW, "node_modules/@modelcontextprotocol/sdk/dist/esm/client", f)).href);
const { Client } = await sdk("index.js");
const { StdioClientTransport } = await sdk("stdio.js");
const client = new Client({ name: "fabrica-videos", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(FLOW, "dist", "index.js")], env: { ...process.env } }));

async function llamar(name, argumentos) {
  const r = await client.callTool({ name, arguments: argumentos }, undefined, { timeout: 120_000 });
  const texto = r.content.map((c) => c.text ?? "").join("\n");
  if (r.isError) throw new Error(`${name}: ${texto}`);
  return JSON.parse(texto);
}

async function terminar(codigo) {
  await client.close().catch(() => {});
  process.exit(codigo);
}

const estado = await llamar("flow_status", {});
const flow = estado.flow ?? {};
console.log(`Flow: sesión ${flow.signedIn ? "iniciada" : "SIN iniciar"}, proyecto ${flow.inProject ? "abierto" : "SIN abrir"}, créditos ${flow.credits_remaining ?? "?"}`);
// Con sesión pero sin proyecto abierto, la generación abre uno nuevo ella sola (flow_new_project), así que no se para.
const abriraProyecto = flow.signedIn && !flow.inProject && !args.includes("--estado") && !args.includes("--mismo-proyecto");
if (!flow.signedIn || (!flow.inProject && !abriraProyecto)) {
  console.error(JSON.stringify(estado.flow ?? estado, null, 1));
  console.error('Abre Flow con: npm --prefix "$HOME\\flow-mcp" run login ; inicia sesión y abre un proyecto.');
  await terminar(1);
}
if (args.includes("--estado")) await terminar(0);

const proyecto = resolve(opcion("--proyecto") ?? salir("Indica --proyecto"));
// "2k": Flow amplía y descarga cada imagen una a una (más lento). "1k": un ZIP por lote.
const config = JSON.parse(readFileSync(new URL("../config.json", import.meta.url), "utf8").replace(/^﻿/, ""));
// --calidad 1k|2k cambia la calidad solo en esta ejecución, sin tocar config.json.
const en2k = String(opcion("--calidad") ?? process.env.CALIDAD_IMAGEN ?? config.calidad_imagen ?? "1k").toLowerCase() === "2k";
const dirLotes = join(proyecto, "lotes");
if (!existsSync(dirLotes)) salir("No hay lotes: ejecuta antes imagenes.py --fase ...");
const dirImg = join(proyecto, "imagenes");
mkdirSync(dirImg, { recursive: true });
const slug = basename(proyecto).replace(/[^\w.-]+/g, "_");
const num = (n) => String(n).padStart(4, "0");
const tengo = (n) => [".png", ".jpg", ".jpeg", ".webp"].some((e) => existsSync(join(dirImg, num(n) + e)));

// Calidad por lote: se intenta 2k y, si un lote falla, sale incompleto, tarda demasiado o el proceso muere a mitad,
// ese lote pasa a 1k (lotes/calidad.json). Los demás lotes siguen intentando 2k.
const archivoCalidad = join(dirLotes, "calidad.json");
const archivoEnCurso = join(dirLotes, "en_curso.json");
const calidadLotes = existsSync(archivoCalidad) ? JSON.parse(readFileSync(archivoCalidad, "utf8")) : {};
const guardarCalidad = () => writeFileSync(archivoCalidad, JSON.stringify(calidadLotes, null, 1));
const bajarA1k = (id, motivo) => {
  if (calidadLotes[id] === "1k") return;
  calidadLotes[id] = "1k";
  guardarCalidad();
  console.log(`  Lote ${id}: ${motivo}. Se repite en 1k.`);
};
if (existsSync(archivoEnCurso)) {
  const previo = JSON.parse(readFileSync(archivoEnCurso, "utf8"));
  if (previo.calidad === "2k") bajarA1k(previo.lote, "la ejecución anterior se cortó a mitad en 2k");
  unlinkSync(archivoEnCurso);
}
const calidadDe = (id) => (en2k && calidadLotes[id] !== "1k" ? "2k" : "1k");
const MAX_MIN_2K = Number(config.minutos_max_lote_2k ?? 18);

const pendientes = readdirSync(dirLotes)
  .filter((f) => /^lote_\d+\.json$/.test(f))
  .sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)))
  .map((f) => ({ id: f.slice(5, -5), ...JSON.parse(readFileSync(join(dirLotes, f), "utf8")) }))
  .filter((l) => l.numeros.some((n) => !tengo(n)));
const limite = Number(opcion("--lotes") ?? pendientes.length);
console.log(`${pendientes.length} lotes con imágenes pendientes; se procesan ${Math.min(limite, pendientes.length)}.`);

// Flow MCP falla si la ventana está minimizada o abierta dentro de una colección: las imágenes de un lote acaban en la
// colección del anterior (visto en el primer vídeo). Se restaura la ventana y, antes de cada lote, se vuelve a la rejilla.
let navegador;
async function prepararVentana(volverARejilla) {
  try {
    const { chromium } = await import(pathToFileURL(join(FLOW, "node_modules/playwright-core/index.mjs")).href);
    if (!navegador?.isConnected()) navegador = await chromium.connectOverCDP(`http://127.0.0.1:${process.env.FLOW_MCP_CDP_PORT ?? 9333}`);
    const pagina = navegador.contexts()[0].pages().find((p) => p.url().startsWith("https://flow.google.com/"));
    if (!pagina) return;
    const cdp = await pagina.context().newCDPSession(pagina);
    const { windowId, bounds } = await cdp.send("Browser.getWindowForTarget");
    if (bounds.windowState === "minimized") {
      await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "normal" } });
      console.log("  La ventana de Flow estaba minimizada: se ha restaurado.");
    }
    await cdp.detach();
    const raiz = pagina.url().match(/^https:\/\/[^/]+(\/u\/\d+)?\/project\/[0-9a-f-]{36}/)?.[0];
    if (volverARejilla && raiz) {
      await pagina.goto(`${raiz}?hl=en`, { waitUntil: "domcontentloaded" });
      await new Promise((ok) => setTimeout(ok, 4000));
    }
  } catch (e) {
    console.log(`  Aviso: no se pudo preparar la ventana de Flow (${e.message.split("\n")[0]}).`);
  }
}

// Con más de ~100 imágenes en el mismo proyecto de Flow, el agente no consigue emparejarlas (clic en «Reuse prompt» de
// una tesela que no se ve) y el lote falla. Por eso cada ejecución empieza en un proyecto nuevo y cambia cada N lotes.
const lotesPorProyecto = Number(config.lotes_por_proyecto ?? 4);
let lotesEnProyecto = lotesPorProyecto;

for (const lote of pendientes.slice(0, limite)) {
  if (lotesEnProyecto >= lotesPorProyecto && !args.includes("--mismo-proyecto")) {
    const nuevo = await llamar("flow_new_project", { title: `${slug}-${Date.now().toString(36)}` });
    console.log(`Proyecto de Flow nuevo: ${nuevo.url ?? nuevo.id}`);
    lotesEnProyecto = 0;
    await new Promise((ok) => setTimeout(ok, 4000));
  }
  lotesEnProyecto++;
  // Dos intentos: el segundo pide solo las que sigan faltando.
  for (let intento = 1; intento <= 2; intento++) {
    const faltan = lote.numeros.map((n, i) => ({ n, i })).filter((x) => !tengo(x.n));
    if (!faltan.length) break;
    // Carpeta nueva en cada petición, para que Flow numere desde scene-01.
    const nombre = `${slug}-L${lote.id}-${Date.now().toString(36)}`;
    const pedido = { project: nombre, scenes: faltan.map((x) => lote.escenas[x.i]), aspect_ratio: lote.formato };
    const calidad = calidadDe(lote.id);
    if (calidad === "2k") pedido.download_quality = "upscaled";
    // Modelo del lote (imagenes.py): Nano Banana 3 para gancho, bustos y miniatura; el de siempre para el resto.
    // Sin modelo, Flow coge el Nano Banana más nuevo, que gastaría el cupo diario del bueno en todo el vídeo.
    const modelo = lote.modelo || config.modelo_imagen || "";
    if (modelo) pedido.model = modelo;
    if (lote.referencias) {
      pedido.references = lote.referencias;
      pedido.scene_references = faltan.map((x) => lote.referencias_por_escena[x.i]);
    }
    console.log(`Lote ${lote.id}, intento ${intento}: ${faltan.length} imágenes en ${calidad}${modelo ? ` con ${modelo}` : ""} (carpeta ${nombre})`);
    writeFileSync(archivoEnCurso, JSON.stringify({ lote: lote.id, calidad }));
    const t0 = Date.now();
    await prepararVentana(true);
    const alta = await llamar("flow_agent_images", pedido);
    const id = alta.jobs[0].id;
    let trabajo, anterior = "";
    for (;;) {
      const r = await llamar("flow_wait", { job_ids: [id], timeout_seconds: 40 });
      trabajo = r.jobs?.[0];
      if (!trabajo) salir(`Flow ha perdido el trabajo ${id}. Revisa Flow antes de repetirlo.`);
      if (trabajo.progress && trabajo.progress !== anterior) console.log(`  ${(anterior = trabajo.progress)}`);
      if (r.finished) break;
      if (calidad === "2k" && Date.now() - t0 > MAX_MIN_2K * 60_000) {
        // Un trabajo en marcha no se puede cancelar: se marca el lote para 1k y se sale para que el vigilante
        // reinicie Flow (código 3 = «cambio de calidad», no cuenta como error).
        bajarA1k(lote.id, `más de ${MAX_MIN_2K} min en 2k`);
        unlinkSync(archivoEnCurso);
        await terminar(3);
      }
      await prepararVentana(false);
      await new Promise((ok) => setTimeout(ok, 5000));
    }
    let copiadas = 0;
    for (const archivo of trabajo.files ?? []) {
      const m = basename(archivo).match(/^scene-(\d+)\.\w+$/);
      const x = m && faltan[Number(m[1]) - 1];
      if (!x || !existsSync(archivo)) continue;
      copyFileSync(archivo, join(dirImg, num(x.n) + extname(archivo).toLowerCase()));
      copiadas++;
    }
    console.log(`  Guardadas ${copiadas} de ${faltan.length}.${trabajo.note ? ` Nota: ${trabajo.note}` : ""}`);
    if (existsSync(archivoEnCurso)) unlinkSync(archivoEnCurso);
    if (calidad === "2k" && (trabajo.status === "failed" || copiadas < faltan.length)) {
      bajarA1k(lote.id, trabajo.status === "failed" ? "falló en 2k" : `en 2k llegaron ${copiadas} de ${faltan.length}`);
      intento--; // el reintento en 1k no gasta uno de los dos intentos
      if (intento < 0) break;
      continue;
    }
    // Si el modelo de alto impacto falla (cupo diario agotado), el lote se repite con el modelo normal.
    const normal = config.modelo_imagen || (config.modelos_reserva ?? [])[0] || "";
    if (lote.modelo && lote.modelo === config.modelo_alto_impacto && lote.modelo !== normal && (trabajo.status === "failed" || copiadas < faltan.length)) {
      console.log(`  ${lote.modelo} no ha dado todas (¿cupo diario agotado?): se repite con ${normal || "el modelo por defecto"}.`);
      lote.modelo = normal;
      intento--;
      continue;
    }
    // Un trabajo fallido o sin ninguna imagen no se repite solo: podrían estar ya hechas en Flow.
    if (trabajo.status === "failed" || !copiadas) {
      console.error(`Parado en el lote ${lote.id}. ${trabajo.error ?? trabajo.note ?? "No llegó ninguna imagen."}`);
      await terminar(1);
    }
  }
}

const todas = readdirSync(dirLotes)
  .filter((f) => /^lote_\d+\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join(dirLotes, f), "utf8")).numeros);
const sinImagen = todas.filter((n) => !tengo(n));
console.log(`Imágenes: ${todas.length - sinImagen.length} de ${todas.length}.${sinImagen.length ? ` Faltan: ${sinImagen.slice(0, 60).join(", ")}` : ""}`);
await terminar(0);
