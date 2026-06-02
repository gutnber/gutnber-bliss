import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TARGETS = [
  { id: "01-identidad", out: "01.mp4" },
  { id: "02-redes", out: "02.mp4" },
  { id: "03-crm", out: "03.mp4" },
  { id: "04-ai-voice", out: "04.mp4" },
  { id: "05-webmaster", out: "05.mp4" },
  { id: "06-video", out: "06.mp4" },
  { id: "07-estrategia", out: "07.mp4" },
];

const outDir = path.resolve(__dirname, "../../public/discipline-videos");
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling…");
const bundled = await bundle({
  entryPoint: path.resolve(__dirname, "../src/index.ts"),
  webpackOverride: (c) => c,
});

const browser = await openBrowser("chrome", {
  browserExecutable: process.env.PUPPETEER_EXECUTABLE_PATH ?? "/bin/chromium",
  chromiumOptions: { args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] },
  chromeMode: "chrome-for-testing",
});

const only = process.argv[2];
const list = only ? TARGETS.filter((t) => t.id === only) : TARGETS;

for (const t of list) {
  console.log(`Rendering ${t.id}…`);
  const composition = await selectComposition({ serveUrl: bundled, id: t.id, puppeteerInstance: browser });
  await renderMedia({
    composition,
    serveUrl: bundled,
    codec: "h264",
    outputLocation: path.join(outDir, t.out),
    puppeteerInstance: browser,
    muted: true,
    concurrency: 1,
  });
  console.log(`  → ${t.out}`);
}

await browser.close({ silent: false });
console.log("Done.");
