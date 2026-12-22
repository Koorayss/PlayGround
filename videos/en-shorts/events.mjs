// shots -> build/events.json (cut/tag/kick/UI/interrupt times for mix.py)
import { build } from "../fasulye-evren/node_modules/esbuild/lib/main.js";
import fs from "fs";
const D = new URL("./build/", import.meta.url).pathname; fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(D + "e.ts", ["hunter", "snail", "powers"].map((v) => `import ${v}Y from "../../fasulye-evren/src/en/tl/${v}.json"; import ${v}T from "../../fasulye-evren/src/en/tl/${v}_tt.json";`).join("") +
  `import {hunter} from "../../fasulye-evren/src/en/hunter"; import {snailV} from "../../fasulye-evren/src/en/snail"; import {powers} from "../../fasulye-evren/src/en/powers";
export const V = { hunter: hunter(hunterY as any, false), hunter_tt: hunter(hunterT as any, true), snail: snailV(snailY as any, false), snail_tt: snailV(snailT as any, true), powers: powers(powersY as any, false), powers_tt: powers(powersT as any, true) };`);
await build({ entryPoints: [D + "e.ts"], bundle: true, format: "esm", outfile: D + "e.mjs", platform: "node", loader: { ".json": "json" }, external: ["three"], logLevel: "error" });
const { V } = await import(D + "e.mjs"), out = {};
for (const [k, v] of Object.entries(V)) { const bad = v.shots.filter((s, i) => s.b <= s.a || (i && Math.abs(v.shots[i - 1].b - s.a) > 0.06)); if (bad.length) console.log("BAD SHOT", k, bad.map((s) => [s.id, s.a, s.b]));
  out[k] = { cuts: v.shots.map((s) => s.a), shots: v.shots.map((s) => [s.id, s.a, s.b]), tags: v.shots.flatMap((s) => (s.tags ?? []).map((t) => [t.color, t.at])), kicks: v.shots.flatMap((s) => s.kicks ?? []), steps: v.shots.flatMap((s) => s.counter?.steps.map((x) => x[0]) ?? []), flash: v.flashAt, ui: v.ui, fx: v.fx, total: v.tl.total };
  console.log(k, v.tl.total, "longest shot", Math.max(...v.shots.map((s) => Math.min(s.b, v.tl.total) - s.a)).toFixed(1)); }
fs.writeFileSync(D + "events.json", JSON.stringify(out));
