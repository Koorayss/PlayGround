// src/stories/index.ts -> <key>/events{,_yt}.json (cuts, tags, kicks, flashes, ui times) for mix.py
import { build } from "../fasulye-evren/node_modules/esbuild/lib/main.js";
import fs from "fs";
const here = new URL(".", import.meta.url).pathname;
const r = await build({ entryPoints: [here + "../fasulye-evren/src/stories/index.ts"], bundle: true, format: "esm", write: false, platform: "node", loader: { ".json": "json" }, external: ["three"] });
fs.mkdirSync(here + "build", { recursive: true }); const tmp = here + "build/_stories.mjs"; fs.writeFileSync(tmp, r.outputFiles[0].text);
const { STORIES } = await import(tmp + "?" + Date.now());
for (const { id, v } of STORIES) {
  const key = id.replace(/^WI-/, "").replace(/-YT$/, ""), yt = id.endsWith("-YT");
  if (!fs.existsSync(here + key)) continue;
  const ev = { cuts: v.shots.map((s) => s.a), shots: v.shots.map((s) => [s.id, s.a]), tags: v.shots.flatMap((s) => (s.tags ?? []).map((t) => [t.color, t.at, t.text])),
    kicks: v.shots.flatMap((s) => s.kicks ?? []), counterSteps: v.shots.flatMap((s) => s.counter?.steps.map((x) => x[0]) ?? []), flash: v.flashAt, ui: v.ui, total: v.tl.total };
  fs.writeFileSync(here + key + (yt ? "/events_yt.json" : "/events.json"), JSON.stringify(ev));
  console.log(id, ev.cuts.length, "cuts", ev.total);
}
