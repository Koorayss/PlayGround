// "Doomsday — Bölüm 4": Thanos wants Doom's machine, Doom becomes God Emperor and rips out Thanos's spine
// (the Secret Wars #8 (2015) scene); the twist is Reed Richards.
// Shot times come from the word timings (timeline.json), so re-recording the voice keeps every cut in sync.
import { FrontOpts, Pen, fxBurst, Outfit, HERO_HOOKS, rrect, bodyFront } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter } from "../types";
import { DOOM, DOOM_GOD, THANOS, CAP, IRON, THOR, HAWK } from "../heroes";
import TL from "./timeline.json";

const tl = TL as any;
const seg = (id: string) => tl.segments.find((s: any) => s.id === id);
const S = (id: string) => seg(id).start as number;
const E = (id: string) => { const i = tl.segments.findIndex((s: any) => s.id === id); return i + 1 < tl.segments.length ? tl.segments[i + 1].start - 0.02 : tl.total; };
const W = (id: string, w: string, k = 0) => {
  const m = seg(id).words.filter((x: any) => x.w.toLowerCase().startsWith(w.toLowerCase()));
  return (m[k] ?? m[m.length - 1] ?? seg(id).words[0]).t as number;
};
const C = (pos: V3, look: V3, fov = 38, roll = 0): CamKey => ({ pos, look, fov, roll });
const stand = (expr: FrontOpts["expr"], extra: Partial<FrontOpts> = {}) => (): FrontOpts => ({ mode: "stand", expr, ...extra });
const at = (t0: number, before: Partial<FrontOpts>, after: Partial<FrontOpts>) => (_lt: number, t: number): FrontOpts => ({ mode: "stand", ...(t < t0 ? before : after) } as FrontOpts);
const swap = (t0: number, a: ActorDef, b: Partial<ActorDef>): ActorDef[] => [{ ...a, hide: (t) => t >= t0 }, { ...a, ...b, hide: (t) => t < t0 } as ActorDef];
const statue = (a: ActorDef): ActorDef => ({ ...a, fade: () => 0.5, opts: () => ({ mode: "stand", expr: "dazed", tilt: -8 }) });

// ---------------- cast ----------------
/** Thanos without the Infinity Gauntlet (as in Secret Wars #8) */
HERO_HOOKS.thanosBare = { head: HERO_HOOKS.thanos.head };
const THANOS_BARE: Outfit = { ...THANOS, hero: "thanosBare" };
const REED: Outfit = { jacket: "#2f5fc9", pants: "#24489a", boots: "#1c1c24", hat: "hair", hair: "#3a2a22", belt: "#1c1c24" };
const D = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: DOOM, x, z, seed: 31, opts, ...extra });
const G = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: DOOM_GOD, x, z, seed: 31, opts, ...extra });
const T = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: THANOS_BARE, x, z, s: 1.3, seed: 50, mirror: true, opts, ...extra });

// ---------------- effect cards ----------------
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const waves = (col: string) => (p: Pen, lt: number) => { for (let i = 0; i < 4; i++) { const r = 40 + ((lt * 260 + i * 70) % 280); p.g.globalAlpha = Math.max(0, 1 - r / 320); p.arc(300, 300, r, r * 0.8, 0, 360, 14, col); } p.g.globalAlpha = 1; };
const suck = (col: string) => (p: Pen, lt: number) => { for (let i = 0; i < 5; i++) { const r = 280 - ((lt * 300 + i * 56) % 280); p.g.globalAlpha = Math.min(1, r / 120); p.arc(300, 300, r, r * 0.85, 0, 360, 12, col); } p.g.globalAlpha = 1; };
const portal = (p: Pen, lt: number) => {
  const k = Math.min(1, lt / 0.8);
  for (let i = 0; i < 6; i++) { const r = (40 + i * 38) * k; p.arc(300, 300, r, r * 0.8, lt * 90 + i * 40, lt * 90 + i * 40 + 260, 16 - i * 1.5, i % 2 ? "#b070ff" : "#e0b0ff"); }
  p.ell(300, 300, 34 * k, 28 * k, "#1a0630", 6);
};
/** cartoon spine: a column of bone vertebrae with a green Doom glow (no gore) */
const spine = (p: Pen, lt: number) => {
  for (let i = 0; i < 3; i++) { const r = 70 + ((lt * 110 + i * 30) % 90); p.g.globalAlpha = Math.max(0, 0.7 - r / 220); p.arc(110, 330, r * 0.8, r * 2.4, 0, 360, 8, "#5aff9a"); }
  p.g.globalAlpha = 1;
  p.stroke([[110, 40], [110, 620]], 14, "#241726");
  for (let i = 0; i < 11; i++) {
    const y = 50 + i * 52, w = 34 - Math.abs(i - 4) * 1.8;
    p.poly([[110 - w - 22, y + 14], [110 - w, y + 6], [110 - w, y + 22]], "#e9dfc6", 4);
    p.poly([[110 + w + 22, y + 14], [110 + w, y + 6], [110 + w, y + 22]], "#e9dfc6", 4);
    p.poly(rrect(110 - w, y, 110 + w, y + 36, 12), "#f4ecd8", 5);
    p.stroke([[110 - w + 8, y + 10], [110 + w - 8, y + 10]], 4, "#d8ccb0");
  }
};
/** God Emperor Doom holding the spine up in his raised right hand */
HERO_HOOKS.doomGodSpine = { ...HERO_HOOKS.doomGod, prop: (p, c) => {
  const [hx, hy] = c.hands[1], k = (4.4 * c.HH) / 660, g = p.g;
  g.save(); g.translate(hx - 110 * k, hy - 45 * k); g.scale(k, k); spine(new Pen(g), c.t); g.restore();
} };
const DOOM_GOD_SPINE: Outfit = { ...DOOM_GOD, hero: "doomGodSpine" };
/** Thanos lying on the ground, greyed out: the standing body drawn rotated 90 degrees on a landscape card */
const lying = (p: Pen) => {
  const g = p.g; g.save(); g.filter = "grayscale(0.8) brightness(0.8)";
  g.translate(500, 300); g.rotate(-Math.PI / 2); g.translate(-300, -520);
  bodyFront(new Pen(g), THANOS_BARE, { mode: "stand", expr: "dazed", seed: 50, armL: [-0.9, 0.3], armR: [0.9, 0.4] });
  g.restore();
};
const LYING = (x: number, z: number, from = -1): import("../types").PropDef =>
  ({ key: "lying", draw: lying, cw: 1000, ch: 600, x, y: -0.45, z, w: 2.8, h: 1.68, anim: (lt) => ({ on: lt >= from }) });

/** jagged crack across Doom's mask */
const crack = (p: Pen) => {
  const pts: [number, number][] = [[40, 20], [95, 70], [70, 105], [130, 150], [110, 190], [165, 250]];
  p.stroke(pts, 16, "#0d0b10"); p.stroke(pts, 5, "#ffffff");
  p.stroke([[95, 70], [150, 60]], 10, "#0d0b10"); p.stroke([[130, 150], [180, 140]], 9, "#0d0b10");
};
/** the Infinity Gauntlet, crossed out */
const gauntlet = (p: Pen) => {
  p.poly(rrect(90, 120, 290, 330, 40), "#e6b630", 9);
  for (let i = 0; i < 4; i++) p.poly(rrect(95 + i * 48, 40, 135 + i * 48, 140, 18), "#e6b630", 8);
  p.poly(rrect(40, 170, 100, 280, 24), "#e6b630", 8);
  ["#e83b3b", "#3b7de8", "#f2d73b", "#9b3be8", "#3be86b"].forEach((col, i) => p.dot(115 + i * 38, 80 + (i === 4 ? 140 : 0), 13, col));
  p.dot(190, 225, 22, "#f28a3b");
  for (const [a, b] of [[[30, 30], [330, 370]], [[330, 30], [30, 370]]] as [[number, number], [number, number]][]) { p.stroke([a, b], 46, "#0d0b10"); p.stroke([a, b], 32, "#e0303a"); }
};
const comic = (title: string, sub: string, col: string) => (p: Pen) => {
  p.poly([[10, 10], [290, 10], [290, 410], [10, 410]], "#f6efe0", 8);
  p.poly([[10, 10], [290, 10], [290, 110], [10, 110]], col, 6);
  p.g.textAlign = "center"; p.g.fillStyle = "#ffffff";
  p.g.font = "900 44px Inter"; p.g.fillText(title, 150, 58); p.g.font = "900 36px Inter"; p.g.fillText(sub, 150, 98);
  p.ell(150, 270, 95, 110, "#f2efe6", 6); p.ell(150, 235, 58, 60, "#a9b1bb", 5);
  for (const s of [-1, 1]) p.poly([[150 + s * 32, 228], [150 + s * 12, 228], [150 + s * 12, 238], [150 + s * 32, 238]], "#120d14", 0);
  p.stroke([[235, 330], [235, 180]], 12, "#241726"); for (let i = 0; i < 6; i++) p.poly(rrect(224, 185 + i * 24, 246, 203 + i * 24, 6), "#f4ecd8", 3);
};
const fist = (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 3), "#ffe28a", 9, 20, 200);

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number, size?: number): Tag => ({ text, color: "red", at, rot, until, y, size });
const grn = (text: string, at: number, rot = -4, until?: number, y?: number): Tag => ({ text, color: "green", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
const src = (text: string, at: number): Tag => ({ text: "📖 " + text, color: "grey", at, rot: 0, y: 0.585, size: 0.62 });
const POW = (from: number, steps: [number, number][], at: number): Counter => ({ label: "DOOM GÜÇ SEVİYESİ", from, steps, at, color: "green" });
const spin = (Gr: any, lt: number) => { const m = Gr?.getObjectByName("machine"); if (m) { m.rotation.z = lt * 0.4; const c = m.getObjectByName("core"); if (c) c.material.opacity = 0.45 + 0.15 * Math.sin(lt * 6); } };
const drain = (Gr: any, lt: number) => { const m = Gr?.getObjectByName("machine"); if (m) { m.rotation.z = lt * 2.5; const c = m.getObjectByName("core"); if (c) c.material.opacity = Math.sin(lt * 23) > 0 ? 0.75 : 0.15; } };
const on = (t0: number, t1: number, base: number) => (lt: number) => ({ on: lt > t0 - base && lt < t1 - base });

// key moments
const tPunch1 = W("s01", "yumruk"), tSpine1 = W("s01", "omuriliğini");
const tPunch = W("s05", "yumruğu"), tCrack = W("s05", "çatladı");
const tGod = W("s06", "Tanrı");
const tBehind = W("s09", "geçti"), tRip = W("s09", "söküp");
const tFall = W("s10", "yığıldı");

const SHOTS: Shot[] = [
  // s01 hook: one punch... then the spine
  { id: "hook", a: 0, b: W("s01", "Sonra"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.5, 5.4], [0, 1.5, 0], 44, -3), C([0, 1.5, 4.6], [0, 1.55, 0], 42, -5)],
    actors: [D(-1.1, 0, at(tPunch1 + 0.05, { expr: "stern" }, { expr: "stern", tilt: -7, headTilt: -10 })),
      T(1.0, 0, at(tPunch1 - 0.2, { expr: "grin" }, { expr: "grin", armR: [0.95, -0.2] }))],
    props: [{ key: "hookFist", draw: fist, cw: 400, ch: 400, x: -0.75, y: 1.25, z: 0.2, w: 1.2, h: 1.2, dynamic: true, anim: on(tPunch1, tPunch1 + 0.4, 0) }],
    tags: [pur("DOOMSDAY • BÖLÜM 4", 0.15, -3, W("s01", "tek"), 0.9), gold("1 YUMRUK", tPunch1 + 0.05, 4)], kicks: [tPunch1] },
  { id: "hook2", a: W("s01", "Sonra"), b: E("s01"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.2, 5.0], [0, 1.6, 0], 44, 3), C([0, 1.15, 4.2], [0, 1.7, 0], 42, 5)],
    actors: [G(-0.9, -0.3, stand("stern", { armR: [0.35, -1.0] }), { o: DOOM_GOD_SPINE })],
    props: [LYING(0.9, 0.3)],
    tags: [red("OMURİLİK ✘", tSpine1 + 0.1, 4)], kicks: [tSpine1] },
  // s02 recap: the grey Avengers, then the purple sky
  { id: "recap", a: E("s01"), b: W("s02", "Sonra"), env: "latveria", envAnim: spin,
    cam: [C([0, 2.6, 7.6], [0.8, 1.0, 0], 46, -3), C([0, 2.4, 6.6], [0.8, 1.0, 0], 46, -4)],
    actors: [D(-1.2, 0.6, stand("stern")), ...[CAP, IRON, THOR, HAWK].map((o, i) => statue({ o, x: 0.4 + i * 0.9, z: -0.6 - i * 0.3, seed: 13 - i, mirror: true }))],
    tags: [{ text: "GEÇEN BÖLÜM", color: "grey", at: S("s02") + 0.1, rot: -3, until: W("s02", "Avengerları") }, red("AVENGERS ✘", W("s02", "yendi"), 4)] },
  { id: "sky", a: W("s02", "Sonra"), b: E("s02"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.0, 5.0], [0, 1.6, 0], 44, 3), C([0, 0.9, 4.4], [0, 5.0, -8], 50, 5)],
    actors: [D(0, 0, stand("shock", { headTilt: -8 }))],
    props: [{ key: "portal", draw: portal, cw: 600, ch: 600, x: 0, y: 5.2, z: -6, w: 6, h: 6, dynamic: true }],
    tags: [pur("GÖKYÜZÜ MOR", W("s02", "mora"), -4)] },
  // s03 Thanos wants the machine
  { id: "want", a: E("s02"), b: W("s03", "Onunla"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.9, 4.4], [0, 2.0, 0], 40, -4), C([0, 1.95, 3.6], [0, 2.05, 0], 38, -5)],
    actors: [T(0, 0, stand("grin", { armR: [0.5, -0.7] }), { mirror: false })],
    tags: [pur("THANOS", S("s03") + 0.05, -4, W("s03", "makinesini"), undefined, 1.4), gold("HEDEF: MAKİNE 🎯", W("s03", "makinesini"), 4)], kicks: [S("s03") + 0.05] },
  { id: "machine", a: W("s03", "Onunla"), b: E("s03"), env: "latveriaPurple", envAnim: spin,
    cam: [C([-4.2, 3.2, -3.2], [-7.5, 4.4, -10.2], 44, -3), C([-5.0, 3.6, -5.3], [-7.5, 4.4, -10.2], 42, -5)], actors: [],
    tags: [pur("TÜM EVRENLER 🌌", W("s03", "evrenlere"), -3)] },
  // s04 "Kneel."
  { id: "kneel", a: E("s03"), b: E("s04"), env: "latveriaPurple", envAnim: spin,
    cam: [C([-0.4, 1.4, 3.4], [0, 1.6, 0], 40, -4), C([-0.4, 1.5, 2.4], [0, 1.7, 0], 36, -6)],
    actors: [D(0, 0, at(W("s04", "Diz"), { expr: "stern" }, { expr: "stern", armR: [0.7, 0.35] }))],
    tags: [red("DİZ ÇÖK", W("s04", "Diz"), -5, undefined, undefined, 1.4)], kicks: [W("s04", "Diz")] },
  // s05 Thanos laughs, punches; Doom's mask cracks
  { id: "punch", a: E("s04"), b: E("s05"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.5, 5.4], [0, 1.5, 0], 44, 3), C([0, 1.5, 4.4], [0, 1.6, 0], 42, 5)],
    actors: [D(-1.1, 0, at(tPunch + 0.05, { expr: "stern" }, { expr: "pained", tilt: -8, headTilt: -12 })),
      T(1.0, 0, (lt, t) => ({ mode: "stand", expr: t < tPunch - 0.25 ? "laugh" : "grin", ...(t >= tPunch - 0.25 ? { armR: [0.95, -0.2] as [number, number] } : {}) }))],
    props: [{ key: "punchFist", draw: fist, cw: 400, ch: 400, x: -0.75, y: 1.25, z: 0.2, w: 1.3, h: 1.3, dynamic: true, anim: on(tPunch, tPunch + 0.45, E("s04")) },
      { key: "crack", draw: crack, cw: 200, ch: 270, x: -1.05, y: 1.5, z: 0.12, w: 0.3, h: 0.42, anim: (lt) => ({ on: lt > tCrack - E("s04") }) }],
    tags: [gold("HAHAHA", W("s05", "güldü"), -4, tPunch), red("MASKE ÇATLADI", tCrack + 0.05, 4)], kicks: [tPunch, tCrack] },
  // s06 Doom drains the machine -> God Emperor
  { id: "drain", a: E("s05"), b: tGod, env: "latveriaPurple", envAnim: drain,
    cam: [C([0, 1.3, 6.0], [0, 2.0, -2], 46, -3), C([0, 1.3, 5.0], [0, 1.9, -2], 44, -4)],
    actors: [D(0, 0, stand("stern", { armR: [0.4, -0.9], armL: [0.4, -0.9] }), { o: DOOM })],
    props: [{ key: "suck", draw: suck("#5aff9a"), cw: 600, ch: 600, x: 0, y: 0.3, z: 0.1, w: 3.2, h: 3.2, dynamic: true }],
    tags: [grn("MAKİNENİN GÜCÜ", W("s06", "gücünü"), -4)], counter: POW(70, [[W("s06", "çekti"), 90]], S("s06")) },
  { id: "god", a: tGod, b: E("s06"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.3, 5.2], [0, 2.3, 0], 48, -3), C([0, 1.25, 4.4], [0, 2.4, 0], 46, -4)],
    actors: [G(0, 0, stand("stern", { armR: [0.4, -0.9], armL: [0.4, -0.9] }), { s: 1.35 })],
    props: [{ key: "godBurst", draw: burst("#ffffff"), cw: 500, ch: 500, x: 0, y: 0.6, z: -0.3, w: 4.5, h: 4.5, dynamic: true, anim: (lt) => ({ on: lt < 0.7 }) },
      { key: "godWaves", draw: waves("#f1c94e"), cw: 600, ch: 600, x: 0, y: 0.3, z: -0.2, w: 3.4, h: 3.4, dynamic: true }],
    tags: [gold("TANRI İMPARATOR DOOM", tGod + 0.1, -3, undefined, undefined, 1.1)], counter: POW(90, [[tGod, 999]], S("s06")), kicks: [tGod] },
  // s07 no gauntlet this time
  { id: "gauntlet", a: E("s06"), b: E("s07"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0.2, 1.9, 4.2], [0.2, 1.9, 0], 40, 3), C([0.2, 1.95, 3.4], [0.2, 2.0, 0], 38, 5)],
    actors: [T(0, 0, at(W("s07", "Sonsuzluk"), { expr: "stern" }, { expr: "shock", armR: [0.6, -0.8] }), { mirror: false })],
    props: [{ key: "gaunt", draw: gauntlet, cw: 360, ch: 400, x: 1.1, y: 1.7, z: 0.3, w: 0.75, h: 0.83, anim: (lt) => ({ on: lt > W("s07", "Sonsuzluk") - E("s06"), y: 1.7 + 0.04 * Math.sin(lt * 5) }) }],
    tags: [red("SONSUZLUK ELDİVENİ ✘", W("s07", "yoktu"), 4)], kicks: [W("s07", "yoktu")] },
  // s08 CTA: Doom staring Thanos down, power humming
  { id: "cta", a: E("s07"), b: E("s08"), env: "latveriaPurple", ui: "cta", envAnim: spin,
    cam: [C([0, 1.3, 4.8], [0, 1.4, 0], 40, -3), C([0, 1.25, 4.0], [0, 1.45, 0], 40, -4)],
    actors: [G(0, 0, (lt) => ({ mode: "stand", expr: "stern", armR: [0.25, -1.0], tilt: 2 * Math.sin(lt * 9) }))],
    props: [{ key: "ctaWaves", draw: waves("#5aff9a"), cw: 600, ch: 600, x: 0, y: 0.3, z: -0.2, w: 2.8, h: 2.8, dynamic: true }] },
  // s09 Doom appears behind Thanos ...
  { id: "behind", a: E("s08"), b: W("s09", "omuriliğini"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.6, 5.8], [0, 1.6, 0], 44, -3), C([0, 1.6, 5.0], [0, 1.7, 0], 42, -4)],
    actors: [G(-1.4, 0.3, stand("stern"), { hide: (t) => t >= tBehind }), G(0.45, -0.7, stand("stern"), { hide: (t) => t < tBehind }),
      T(0.15, 0, at(W("s09", "arkasına"), { expr: "stern" }, { expr: "shock" }), { mirror: false })],
    props: [{ key: "tp1", draw: burst("#5aff9a"), cw: 500, ch: 500, x: -1.4, y: 0.5, z: 0.35, w: 2.2, h: 2.2, dynamic: true, anim: on(tBehind, tBehind + 0.45, E("s08")) },
      { key: "tp2", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 0.45, y: 0.7, z: -0.75, w: 2.4, h: 2.4, dynamic: true, anim: on(tBehind, tBehind + 0.45, E("s08")) }],
    tags: [grn("IŞINLANDI", tBehind + 0.05, -4)], kicks: [tBehind] },
  // ... and rips the spine out (Secret Wars #8)
  { id: "rip", a: W("s09", "omuriliğini"), b: E("s09"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0.2, 1.9, 4.2], [0.2, 1.9, 0], 40, 4), C([0.2, 2.0, 3.5], [0.2, 2.1, 0], 38, 6)],
    actors: [G(0.45, -0.7, (lt, t) => ({ mode: "stand", expr: "stern", armR: t < tRip ? [0.1, 0.2] : [0.25, -1.0] })),
      T(0.15, 0, at(tRip, { expr: "shock" }, { expr: "pained", tilt: 10, headTilt: 14 }), { mirror: false })],
    props: [{ key: "ripSpine", draw: spine, cw: 220, ch: 660, x: 0.75, y: 1.2, z: -0.65, w: 0.45, h: 1.35, dynamic: true,
        anim: (lt) => { const k = Math.min(1, Math.max(0, (lt - (tRip - W("s09", "omuriliğini"))) / 0.35)); return { on: k > 0, y: 1.1 + k * 1.2 }; } },
      { key: "ripBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 0.4, y: 1.0, z: 0.2, w: 2.6, h: 2.6, dynamic: true, anim: on(tRip, tRip + 0.5, W("s09", "omuriliğini")) }],
    tags: [red("TEK HAMLE", tRip + 0.05, 4)], kicks: [tRip] },
  // s10 the Mad Titan falls; the source on screen
  { id: "fallen", a: E("s09"), b: W("s10", "Ve"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.4, 5.6], [0.1, 1.4, 0], 44, -3), C([0, 1.35, 4.8], [0.1, 1.45, 0], 42, -5)],
    actors: [T(0.9, 0.3, stand("dazed", { tilt: 14, headTilt: 12 }), { hide: (t) => t >= tFall }),
      G(-0.9, -0.3, stand("stern", { armR: [0.35, -1.0] }), { o: DOOM_GOD_SPINE })],
    props: [LYING(0.9, 0.3, tFall - E("s09"))],
    tags: [red("THANOS ✘", tFall + 0.05, 4)], kicks: [tFall] },
  { id: "source", a: W("s10", "Ve"), b: E("s10"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.5, 5.0], [0, 1.5, 0], 44, 3), C([0, 1.5, 4.2], [0, 1.5, 0], 42, 4)],
    actors: [G(-0.7, 0, stand("stern", { armR: [0.35, -1.0] }), { o: DOOM_GOD_SPINE })],
    props: [{ key: "sw8", draw: comic("SECRET WARS", "#8", "#c3242b"), cw: 300, ch: 420, x: 0.75, y: 1.0, z: 0.3, w: 0.85, h: 1.19, anim: (lt) => ({ on: lt > 0.15, y: 1.0 + 0.05 * Math.sin(lt * 4) }) }],
    tags: [grn("GERÇEK SAHNE ✔", W("s10", "gerçekten"), -4), src("Secret Wars #8 (2015)", W("s10", "Secret"))] },
  // s11 twist: the one man Doom fears
  { id: "fear", a: E("s10"), b: W("s11", "Reed"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.5, 3.4], [0, 1.65, 0], 38, 4), C([0, 1.55, 2.4], [0, 1.7, 0], 34, 6)],
    actors: [G(0, 0, at(W("s11", "korktuğu"), { expr: "stern" }, { expr: "nervous", headTilt: -6 }))],
    tags: [pur("KORKTUĞU TEK KİŞİ", W("s11", "korktuğu"), -3)] },
  { id: "reed", a: W("s11", "Reed"), b: E("s11"), env: "nycNight",
    cam: [C([0, 1.7, 4.0], [0, 1.6, 0], 40, -3), C([0, 1.7, 3.3], [0, 1.65, 0], 38, -5)],
    actors: [{ o: REED, x: 0, z: 0, seed: 80, opts: stand("smile", { armR: [0.3, -0.8] }) }],
    props: [{ key: "reedBurst", draw: burst("#7ab0ff"), cw: 500, ch: 500, x: 0, y: 0.5, z: -0.3, w: 3.6, h: 3.6, dynamic: true, anim: (lt) => ({ on: lt < 0.6 }) }],
    tags: [gold("REED RICHARDS 🧠", W("s11", "Reed") + 0.05, -4, undefined, undefined, 1.2)], kicks: [W("s11", "Reed")] },
  // s12 outro: face-off
  { id: "outro", a: E("s11"), b: tl.total + 1, env: "latveriaPurple", ui: "outro", envAnim: spin,
    cam: [C([0, 1.4, 6.2], [0, 1.6, 0], 46, -3), C([0, 1.35, 5.4], [0, 1.6, 0], 46, -4)],
    actors: [G(-1.2, 0, stand("stern", { armR: [0.7, -0.4] })), { o: REED, x: 1.2, z: -0.2, seed: 80, mirror: true, opts: stand("stern") }],
    tags: [gold("BÖLÜM 5 • YARIN", W("s12", "video") + 0.6, -3, undefined, 0.58)] },
];

export const DOOM4: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), tGod, tRip],
  ui: {
    follow: true,
    cta: { sub: W("s08", "takip") - 0.1, like: W("s08", "like"), share: W("s08", "arkadaşına"), shareLabel: "MARVEL FANI" },
    outro: { card: W("s12", "Yorumlara") - 0.1, typed: "Doom'u sadece Reed yener 🧠", typeAt: W("s12", "Yorumlara") + 0.2, likesAt: W("s12", "takip"),
      sub: W("s12", "takip") - 0.2, subPress: W("s12", "edenlerin"), video: W("s12", "video") },
  },
};
