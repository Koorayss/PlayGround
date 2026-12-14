// shots.ts -> events.json (cuts, tags, kicks, flashes, ui times) for mix.py
import { build } from "../fasulye-evren/node_modules/esbuild/lib/main.js";
import fs from "fs";
const r = await build({ entryPoints: [new URL("../fasulye-evren/src/doomguc/shots.ts", import.meta.url).pathname], bundle: true, format: "esm", write: false, platform: "node",
  loader: { ".json": "json" }, external: ["three"] });
const tmp = new URL("./build/_shots.mjs", import.meta.url).pathname; fs.mkdirSync(new URL("./build", import.meta.url).pathname, { recursive: true });
fs.writeFileSync(tmp, r.outputFiles[0].text);
const { DOOMGUC: v } = await import(tmp);
const ev = { cuts: v.shots.map((s) => s.a), shots: v.shots.map((s) => [s.id, s.a]),
  tags: v.shots.flatMap((s) => (s.tags ?? []).map((t) => [t.color, t.at, t.text])), kicks: v.shots.flatMap((s) => s.kicks ?? []),
  counterSteps: v.shots.flatMap((s) => s.counter?.steps.map((x) => x[0]) ?? []), flash: v.flashAt, ui: v.ui, total: v.tl.total };
fs.writeFileSync(new URL("./events.json", import.meta.url).pathname, JSON.stringify(ev));
console.log(ev.cuts.length, "cuts", ev.tags.length, "tags", ev.total);
