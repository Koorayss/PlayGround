// "Ya Thanos evrenin diğer yarısını da silseydi?" — the second snap wipes out everyone who was left, Thanos included.
// Shot times come from the word timings (timeline.json).
import { FrontOpts, Pen, fxBurst, rrect } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter } from "../types";
import { THANOS, CAP, IRON, THOR, HAWK, CIVIL } from "../heroes";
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

// ---------------- effects ----------------
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const dust = (p: Pen, lt: number) => { // a body blowing away as brown flakes
  for (let i = 0; i < 22; i++) {
    const k = Math.min(1, Math.max(0, lt * 0.9 - (i % 6) * 0.04)), y0 = 620 - (i * 29) % 520;
    p.g.globalAlpha = Math.max(0, 1 - k);
    p.ell(300 + Math.sin(i * 2.3) * 60 + k * (240 + (i % 5) * 40), y0 - k * (120 + (i % 4) * 40), 16 * (1 - 0.6 * k), 12 * (1 - 0.6 * k), i % 3 ? "#8a6a4a" : "#6a4e36", 0);
  }
  p.g.globalAlpha = 1;
};
const gauntlet = (p: Pen) => { // the Infinity Gauntlet lying on its side
  p.poly(rrect(40, 120, 260, 250, 40), "#e6b630", 8);
  p.poly(rrect(230, 140, 290, 230, 18), "#c9961e", 7);
  for (let i = 0; i < 4; i++) p.poly(rrect(70 + i * 44, 40, 106 + i * 44, 140, 16), "#e6b630", 7);
  p.poly(rrect(10, 170, 70, 230, 18), "#e6b630", 7);
  ["#e83b3b", "#3b7de8", "#f2d73b", "#9b3be8"].forEach((col, i) => p.dot(88 + i * 44, 85, 11, col));
  p.dot(40, 200, 11, "#3be86b");
  p.dot(150, 190, 22, "#f28a3b");
};
const glow = (p: Pen, lt: number) => { for (let i = 0; i < 3; i++) { const r = 60 + ((lt * 120 + i * 60) % 180); p.g.globalAlpha = Math.max(0, 0.7 - r / 260); p.arc(300, 300, r, r * 0.5, 0, 360, 10, "#ffd84a"); } p.g.globalAlpha = 1; };

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number): Tag => ({ text, color: "red", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
const LIFE = (from: number, steps: [number, number][], at: number): Counter => ({ label: "KALAN CANLI", from, steps, at });
/** an actor that turns to dust at t0: normal before, fading ghost for 0.9 s, then gone; plus a dust cloud card */
const dusted = (t0: number, a: ActorDef): ActorDef[] => [{ ...a, hide: (t) => t >= t0 },
  { ...a, hide: (t) => t < t0 || t > t0 + 0.9, fade: (t) => Math.max(0, 0.8 - (t - t0)), opts: () => ({ mode: "stand", expr: "dazed", tilt: -10 }) }];
const cloud = (key: string, t0: number, shotA: number, x: number, z: number, s = 1) =>
  ({ key, draw: dust, cw: 600, ch: 700, x: x + 0.4 * s, y: 0, z: z + 0.05, w: 2.2 * s, h: 2.6 * s, dynamic: true, anim: (lt: number) => ({ on: lt > t0 - shotA && lt < t0 - shotA + 2.2 }) });
const flashAt = (key: string, t0: number, shotA: number, x: number, y: number, z: number, w = 0.9) =>
  ({ key, draw: burst("#fff3b0"), cw: 500, ch: 500, x, y, z, w, h: w, dynamic: true, anim: (lt: number) => ({ on: lt > t0 - shotA && lt < t0 - shotA + 0.6 }) });
const T = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: THANOS, x, z, s: 1.2, seed: 50, opts, ...extra });
const SNAP = { armR: [0.35, -1.05] as [number, number] }; // gauntlet raised high

// ---------------- shots ----------------
const a1 = 0, snap1 = W("s01", "şıklattı"), toz1 = W("s01", "toz");
const a3 = E("s02"), snap2 = S("s03") + 0.15;
const a4 = E("s03"), tCap = W("s04", "Kaptan") + 0.3, tThor = W("s04", "Thor") + 0.2, tIron = W("s04", "Iron") + 0.3;
const a8b = W("s08", "Yani"), tSelf = W("s08", "kendini");
const civs = [[-2.6, -1.2], [2.6, -1.0], [-1.4, -2.6], [1.6, -2.8]] as const;

const SHOTS: Shot[] = [
  // s01 hook: the first snap, half of everyone turns to dust
  { id: "snap1", a: a1, b: W("s01", "Peki"), env: "titan", cam: [C([0, 1.9, 7.2], [0, 1.6, 0], 46, -3), C([0, 1.8, 6.2], [0, 1.6, 0], 44, -4)],
    actors: [T(0, 0, at(snap1, { expr: "stern", armR: [0.55, -0.4] }, { expr: "grin", ...SNAP })),
      ...civs.flatMap(([x, z], i) => i % 2 === 0 ? dusted(toz1 + i * 0.1, { o: CIVIL(i), x, z, seed: 40 + i, opts: stand("shock") })
        : [{ o: CIVIL(i), x, z, seed: 40 + i, opts: at(toz1, { expr: "nervous" }, { expr: "shock" }) }])],
    props: [flashAt("f1", snap1, a1, 0.55, 2.6, 0.2), ...civs.filter((_, i) => i % 2 === 0).map(([x, z], i) => cloud("d1" + i, toz1 + i * 0.2, a1, x, z))],
    tags: [red("YARISI TOZ OLDU", toz1 + 0.1, 4)], counter: LIFE(100, [[toz1, 50]], 0.3), kicks: [snap1] },
  { id: "q", a: W("s01", "Peki"), b: E("s01"), env: "titan", cam: [C([0.3, 2.3, 3.6], [0, 2.2, 0], 38, 4), C([0.3, 2.3, 2.8], [0, 2.25, 0], 36, 5)],
    actors: [T(0, 0, stand("grin", { armR: [0.55, -0.6] }))],
    tags: [gold("2. ŞIKLATMA?", W("s01", "daha"), -4, undefined, undefined, 1.2)], counter: LIFE(50, [], 0) },
  // s02 nobody can stop him; "let the other half go too"
  { id: "heroes", a: E("s01"), b: W("s02", "Thanos"), env: "battle", cam: [C([0, 1.5, 6.0], [0, 1.4, 0], 44, 3), C([0, 1.5, 5.0], [0, 1.45, 0], 42, 4)],
    actors: [CAP, IRON, THOR].map((o, i) => ({ o, x: -1.3 + i * 1.3, z: -0.3 * (i % 2), seed: 11 + i, opts: stand(i === 1 ? "shock" : "nervous", { tilt: 6 - 6 * i }) })),
    tags: [red("DURDURAMIYORLAR ✘", W("s02", "durduramıyor"), 4)], counter: LIFE(50, [], 0) },
  { id: "wish", a: W("s02", "Thanos"), b: E("s02"), env: "titan", cam: [C([0, 1.0, 5.4], [0, 2.0, 0], 44, -3), C([0, 1.0, 4.4], [0, 2.1, 0], 42, -4)],
    actors: [T(0, 0, at(W("s02", "kaldırıyor"), { expr: "stern" }, { expr: "grin", ...SNAP }), { s: 1.35 })],
    props: [{ key: "gl", draw: glow, cw: 600, ch: 600, x: 0.6, y: 2.0, z: 0.1, w: 2.0, h: 2.0, dynamic: true, anim: (lt) => ({ on: lt > W("s02", "kaldırıyor") - W("s02", "Thanos") }) }],
    tags: [pur("DİĞER YARI DA GİTSİN", W("s02", "diğer"), -3)], counter: LIFE(50, [], 0) },
  // s03 snap #2: the survivors start to vanish one by one
  { id: "snap2", a: a3, b: E("s03"), env: "nycNight", cam: [C([0, 1.7, 7.4], [0, 1.4, 0], 48, 3), C([0, 1.7, 6.4], [0, 1.45, 0], 46, 4)],
    actors: [...[0, 1, 2, 3, 4].flatMap((i) => dusted(snap2 + 0.6 + i * 0.45, { o: CIVIL(i), x: -2.4 + i * 1.2, z: -0.5 * (i % 2), seed: 44 + i, opts: stand(i % 2 ? "shock" : "nervous") }))],
    props: [flashAt("f2", snap2, a3, 0, 2.2, 1.0, 3.0), ...[0, 1, 2, 3, 4].map((i) => cloud("d2" + i, snap2 + 0.6 + i * 0.45, a3, -2.4 + i * 1.2, -0.5 * (i % 2)))],
    tags: [red("ŞAK!", snap2, -6, undefined, 0.3)], counter: LIFE(50, [[snap2 + 0.8, 40], [snap2 + 1.3, 30], [snap2 + 1.8, 20], [snap2 + 2.3, 10]], 0), kicks: [snap2] },
  // s04 Cap, then Thor, then Iron Man
  { id: "avengers", a: a4, b: E("s04"), env: "hq", cam: [C([0, 1.5, 6.2], [0, 1.4, 0], 44, -3), C([0, 1.5, 5.2], [0, 1.45, 0], 42, -4)],
    actors: [...dusted(tCap, { o: CAP, x: -1.4, z: 0, seed: 11, opts: stand("nervous") }), ...dusted(tThor, { o: THOR, x: 0, z: 0.2, seed: 13, opts: stand("shock") }),
      ...dusted(tIron, { o: IRON, x: 1.4, z: 0, seed: 12, opts: stand("nervous") })],
    props: [cloud("dc", tCap, a4, -1.4, 0), cloud("dt", tThor, a4, 0, 0.2), cloud("di", tIron, a4, 1.4, 0)],
    tags: [red("CAP ✘", tCap, 4, undefined, 0.2), red("THOR ✘", tThor, -4, undefined, 0.26), red("IRON MAN ✘", tIron, 3, undefined, 0.32)],
    counter: LIFE(10, [[tCap, 5], [tThor, 3], [tIron, 1]], 0), kicks: [tCap, tThor, tIron] },
  // s05 empty city
  { id: "empty", a: E("s04"), b: E("s05"), env: "nyc", cam: [C([0, 2.4, 8.0], [0, 2.0, 0], 50, 2), C([-1.0, 2.2, 6.6], [0, 2.0, 0], 48, 3)],
    actors: [], props: [cloud("de", S("s05") + 0.2, E("s04"), -1.0, -1.0, 1.4)],
    tags: [gold("BOMBOŞ", W("s05", "bomboş"), -4), { text: "🔇 SESSİZLİK", color: "grey", at: W("s05", "sessizlik"), rot: 3 }], counter: LIFE(1, [], 0) },
  // s06 tease: Thanos smiles... but
  { id: "tease", a: E("s05"), b: E("s06"), env: "titan", cam: [C([0, 1.4, 4.6], [0, 1.9, 0], 40, 3), C([0, 1.5, 3.2], [0, 2.0, 0], 34, 5)],
    actors: [T(0, 0, at(W("s06", "Ama"), { expr: "smile" }, { expr: "smile", look: 1 }))],
    tags: [pur("???", W("s06", "önemli"), 4, undefined, 0.42, 1.4)], counter: LIFE(1, [], 0) },
  // s07 CTA
  { id: "cta", a: E("s06"), b: E("s07"), env: "titan", ui: "cta", cam: [C([0, 1.4, 5.0], [0, 1.4, 0], 42, -3), C([0, 1.4, 4.2], [0, 1.4, 0], 42, -4)],
    actors: [T(0, 0, (lt) => ({ mode: "stand", expr: "grin", armR: [0.55, -0.6], tilt: 3 * Math.sin(lt * 8) }))] },
  // s08 twist: Thanos was in the surviving half too
  { id: "twist", a: E("s07"), b: a8b, env: "titan", cam: [C([0.2, 2.2, 3.4], [0, 2.1, 0], 38, 4), C([0.2, 2.2, 2.6], [0, 2.15, 0], 36, 5)],
    actors: [T(0, 0, at(W("s08", "sağ"), { expr: "neutral", armR: [0.5, -0.7] }, { expr: "shock", armR: [0.5, -0.7] }))],
    tags: [gold("THANOS DA O YARIDAYDI!", W("s08", "yarıdaydı"), -3, undefined, undefined, 1.05)], counter: LIFE(1, [], 0), kicks: [W("s08", "sağ")] },
  { id: "self", a: a8b, b: E("s08"), env: "titan", cam: [C([0, 1.7, 6.0], [0, 1.6, 0], 44, -3), C([0, 1.7, 5.2], [0, 1.6, 0], 42, -4)],
    actors: [...dusted(tSelf, T(0, 0, stand("shock", { armR: [0.5, -0.4] })))],
    props: [cloud("ds", tSelf, a8b, 0, 0, 1.3), { key: "gg", draw: gauntlet, cw: 300, ch: 300, x: 0.5, y: 0.25, z: 0.3, w: 0.6, h: 0.6, anim: (lt) => ({ on: lt > tSelf - a8b + 0.5 }) }],
    tags: [{ ...red("THANOS ✘", tSelf + 0.1, 4, undefined, 0.24), size: 1.3 }], counter: LIFE(1, [[tSelf + 0.3, 0]], 0), kicks: [tSelf] },
  // s09 an empty universe and a gauntlet on the ground
  { id: "end", a: E("s08"), b: E("s09"), env: "titan", cam: [C([0, 0.9, 3.0], [0, 0.4, 0], 40, 3), C([0, 0.7, 2.2], [0, 0.35, 0], 36, 4)],
    actors: [], props: [{ key: "g1", draw: gauntlet, cw: 300, ch: 300, x: 0, y: 0.05, z: 0, w: 0.9, h: 0.9 },
      { key: "g1w", draw: glow, cw: 600, ch: 600, x: 0, y: -0.25, z: -0.05, w: 1.6, h: 1.6, dynamic: true }],
    tags: [gold("SADECE ELDİVEN KALDI", W("s09", "eldiven"), -3)], counter: LIFE(0, [], 0) },
  // s10 outro
  { id: "outro", a: E("s09"), b: tl.total + 1, env: "titan", ui: "outro", cam: [C([0, 1.4, 5.0], [0, 0.6, 0], 44, -3), C([0, 1.3, 4.4], [0, 0.6, 0], 44, -4)],
    actors: [{ o: HAWK, x: 1.1, z: -0.6, seed: 4, mirror: true, opts: stand("grin"), hide: (t) => t < W("s10", "Yorumlara") + 1.0 }],
    props: [{ key: "g2", draw: gauntlet, cw: 300, ch: 300, x: 0, y: 0.05, z: 0, w: 0.9, h: 0.9 }, { key: "g2w", draw: glow, cw: 600, ch: 600, x: 0, y: -0.25, z: -0.05, w: 1.6, h: 1.6, dynamic: true }] },
];

export const THANOS2: Video = {
  shots: SHOTS, tl, flashAt: [snap1, snap2, tSelf],
  ui: {
    follow: true,
    cta: { sub: W("s07", "takip") - 0.1, like: W("s07", "like"), share: W("s07", "arkadaşına"), shareLabel: "MARVEL FANI" },
    outro: { card: W("s10", "Yorumlara") - 0.1, typed: "Hawkeye tabii ki 🏹", typeAt: W("s10", "Yorumlara") + 0.2, likesAt: W("s10", "takip"),
      sub: W("s10", "takip") - 0.2, subPress: W("s10", "edenlerin"), video: W("s10", "video") },
  },
};
