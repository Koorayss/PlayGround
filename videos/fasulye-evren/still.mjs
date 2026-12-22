// contact sheet stills: node still.mjs <Comp> <key> <n workers> -> one frame at 60% of every shot
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, openBrowser } from "@remotion/renderer"; import fs from "fs";
const [comp, key, extra] = process.argv.slice(2); const ev = JSON.parse(fs.readFileSync("../en-shorts/build/events.json"))[key]; fs.mkdirSync(`out/${key}`, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/en/index.ts" }); const o = { chromiumOptions: { gl: "swangle" }, browserExecutable: "/opt/pw-browsers/chromium" };
const br = await openBrowser("chrome", o); const c = await selectComposition({ serveUrl, id: comp, puppeteerInstance: br, ...o });
const ts = extra ? extra.split(",").map((x) => [x, +x]) : ev.shots.map(([id, a, b], i) => [String(i).padStart(2, "0") + id, a + (Math.min(b, ev.total) - a) * 0.72]);
for (const [n, t] of ts) await renderStill({ composition: c, serveUrl, output: `out/${key}/${n}.png`, frame: Math.min(c.durationInFrames - 1, Math.round(t * 30)), scale: 0.4, puppeteerInstance: br, ...o, onBrowserLog: (l) => l.type === "error" && console.log(l.text) });
await br.close({ silent: true }); process.exit(0);
