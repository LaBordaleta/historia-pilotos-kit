// Cambia la cuenta de Google con la que trabaja Flow (las dos cuentas ya tienen la sesión iniciada en el Chrome de Flow).
//   node cuenta_flow.mjs            → dice qué cuenta está usando (/u/0, /u/1...)
//   node cuenta_flow.mjs --cuenta 1 → pasa Flow a la cuenta /u/1/ (la siguiente tanda abre su proyecto nuevo en esa cuenta)
// No lo lances mientras haya una tanda generándose: espera a que acabe.
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const FLOW = join(homedir(), "flow-mcp");
const { chromium } = await import(pathToFileURL(join(FLOW, "node_modules/playwright-core/index.mjs")).href);
const port = Number(process.env.FLOW_MCP_CDP_PORT ?? 9333);
const i = process.argv.indexOf("--cuenta");
const cuenta = i > 0 ? process.argv[i + 1] : null;

const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
const pages = browser.contexts().flatMap((c) => c.pages());
const page = pages.find((p) => p.url().startsWith("https://flow.google.com")) ?? pages[0];
const actual = page.url().match(/flow\.google\.com\/u\/(\d+)/)?.[1] ?? "0";
console.log(`Flow está en la cuenta /u/${actual}/`);
if (cuenta !== null && cuenta !== actual) {
  await page.goto(`https://flow.google.com/u/${cuenta}/?hl=en`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(4000);
  const ahora = page.url().match(/flow\.google\.com\/u\/(\d+)/)?.[1] ?? "0";
  console.log(ahora === cuenta ? `Cambiado a la cuenta /u/${cuenta}/` : `No se pudo: Flow sigue en /u/${ahora}/ (${page.url()})`);
}
// Solo nos desconectamos: el Chrome de Flow sigue abierto
process.exit(0);
