// "Doctor Doom ne kadar güçlü?" — countdown of five comic-book feats, each with its source on screen.
// Shot times come from the word timings (timeline.json).
import { FrontOpts, Pen, fxBurst, Outfit } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter } from "../types";
import { DOOM, DOOM_SORC, DOOM_GOD, PURPLE, SURFER, STRANGE, MEPHISTO, THANOS, CAP, IRON, THOR, CIVIL } from "../heroes";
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
const fade = (t0: number, a: ActorDef): ActorDef[] => [{ ...a, hide: (t) => t >= t0 }, { ...a, hide: (t) => t < t0, fade: () => 0.5, opts: () => ({ mode: "stand", expr: "dazed", tilt: -10 }) }];

const BEYONDER: Outfit = { jacket: "#f4f0ff", pants: "#e2dcff", boots: "#d0c8ff", skin: "#ffffff", hat: null, belt: null };

// ---------------- effect cards ----------------
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const waves = (col: string) => (p: Pen, lt: number) => { for (let i = 0; i < 4; i++) { const r = 40 + ((lt * 260 + i * 70) % 280); p.g.globalAlpha = Math.max(0, 1 - r / 320); p.arc(300, 300, r, r * 0.8, 0, 360, 14, col); } p.g.globalAlpha = 1; };
const comic = (title: string, col: string) => (p: Pen) => { // a little comic-book cover
  p.poly([[10, 10], [290, 10], [290, 410], [10, 410]], "#f6efe0", 8);
  p.poly([[10, 10], [290, 10], [290, 90], [10, 90]], col, 6);
  p.g.font = "900 54px Inter"; p.g.fillStyle = "#ffffff"; p.g.textAlign = "center"; p.g.fillText(title, 150, 72);
  p.ell(150, 250, 90, 110, "#2a6b3e", 6); p.ell(150, 220, 60, 62, "#a9b1bb", 5);
  for (const s of [-1, 1]) p.poly([[150 + s * 34, 210], [150 + s * 12, 210], [150 + s * 12, 220], [150 + s * 34, 220]], "#120d14", 0);
};
const prism = (p: Pen, lt: number) => { // the mind-control machine: a purple crystal with rings
  p.poly([[150, 20], [250, 150], [150, 290], [50, 150]], "#9a5ad8", 8);
  p.poly([[150, 20], [180, 150], [150, 290], [120, 150]], "#c89af0", 0);
  for (let i = 0; i < 3; i++) { const r = 110 + ((lt * 90 + i * 40) % 120); p.g.globalAlpha = Math.max(0, 1 - r / 240); p.arc(150, 150, r, r * 0.35, 0, 360, 8, "#d8a0ff"); } p.g.globalAlpha = 1;
};
const soul = (p: Pen, lt: number) => { // a pale ghost rising
  p.g.globalAlpha = 0.85; p.ell(150, 120 - lt * 10, 60, 70, "#e8f4ff", 5);
  p.poly([[90, 130], [210, 130], [200, 280], [170, 250], [150, 290], [130, 250], [100, 280]], "#e8f4ff", 5);
  p.dot(128, 112, 7); p.dot(172, 112, 7); p.g.globalAlpha = 1;
};
const battleworld = (p: Pen, lt: number) => { // patchwork planet
  const cols = ["#4a8a3a", "#c46a3a", "#3a6ac4", "#d8b45a", "#8a3ac4", "#3ac4a8", "#c43a5a"];
  p.clip([[0, 0], [600, 0], [600, 600], [0, 600]], () => {});
  p.ell(300, 300, 270, 270, "#2a2a3a", 10);
  p.g.save(); p.g.beginPath(); p.g.ellipse(300, 300, 262, 262, 0, 0, 7); p.g.clip();
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { p.g.fillStyle = cols[(i * 3 + j * 5) % 7]; p.g.fillRect(40 + i * 75 + (j % 2) * 30 - lt * 6, 40 + j * 75, 72, 72); }
  p.g.restore(); p.ell(300, 300, 270, 270, null, 10);
};

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number): Tag => ({ text, color: "red", at, rot, until, y });
const grn = (text: string, at: number, rot = -4, until?: number, y?: number): Tag => ({ text, color: "green", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
/** on-screen source label just above the captions */
const src = (text: string, at: number): Tag => ({ text: "📖 " + text, color: "grey", at, rot: 0, y: 0.585, size: 0.62 });
const rank = (n: number, at: number): Tag => gold("#" + n, at, -6, undefined, 0.26, 1.3);
const POW = (from: number, steps: [number, number][], at: number): Counter => ({ label: "DOOM GÜÇ SEVİYESİ", from, steps, at, color: "green" });
const spin = (G: any, lt: number) => { const m = G?.getObjectByName("machine"); if (m) m.rotation.z = lt * 0.4; };
const D = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: DOOM, x, z, seed: 31, opts, ...extra });

const SHOTS: Shot[] = [
  // s01 hook: not Thanos -> Doom -> the comics prove it
  { id: "thanos", a: 0, b: W("s01", "Doctor"), env: "titan", cam: [C([0, 1.9, 4.6], [0, 1.9, 0], 40, -4), C([0, 1.9, 3.8], [0, 1.95, 0], 38, -5)],
    actors: [{ o: THANOS, x: 0, z: 0, s: 1.3, seed: 50, opts: at(W("s01", "değil"), { expr: "grin" }, { expr: "shock" }) }],
    tags: [red("THANOS ✘", W("s01", "değil"), 4)], kicks: [W("s01", "değil")] },
  { id: "doom", a: W("s01", "Doctor"), b: W("s01", "Ve"), env: "latveria", envAnim: spin, cam: [C([-0.3, 1.6, 2.8], [-0.3, 1.45, 0], 36, 4), C([-0.3, 1.6, 2.0], [-0.3, 1.5, 0], 34, 5)],
    actors: [D(0, 0, stand("stern"))], tags: [pur("DOCTOR DOOM", W("s01", "Doctor") + 0.1, -4, undefined, undefined, 1.3)], kicks: [W("s01", "Doctor")] },
  { id: "proof", a: W("s01", "Ve"), b: E("s01"), env: "latveria", envAnim: spin, cam: [C([0, 1.4, 5.0], [0, 1.4, 0], 44, -3), C([0, 1.4, 4.2], [0, 1.4, 0], 42, -4)],
    actors: [D(0, 0, stand("stern", { armR: [0.5, -0.6] }))],
    props: [{ key: "c1", draw: comic("DOOM", "#c3242b"), cw: 300, ch: 420, x: -1.3, y: 1.0, z: 0.3, w: 0.75, h: 1.05, anim: (lt) => ({ on: lt > 0.15, y: 1.0 + 0.05 * Math.sin(lt * 4) }) },
      { key: "c2", draw: comic("FF", "#2a6fc4"), cw: 300, ch: 420, x: 1.3, y: 1.2, z: 0.3, w: 0.75, h: 1.05, anim: (lt) => ({ on: lt > 0.45, y: 1.2 + 0.05 * Math.sin(lt * 4 + 1) }) }],
    tags: [gold("📖 KANIT VAR", W("s01", "kanıtlıyor"), -4)] },
  // s02 intro: top five
  { id: "intro", a: E("s01"), b: E("s02"), env: "latveria", envAnim: spin, cam: [C([-0.3, 1.35, -5.7], [-0.1, 1.2, -8], 42, 3), C([-0.3, 1.3, -6.2], [-0.1, 1.2, -8], 40, 4)],
    actors: [D(0, -7.9, () => ({ mode: "sit", expr: "stern" }), { y: 0.55 })],
    tags: [gold("EN ÇILGIN 5 ŞEY", W("s02", "beş"), -3)], counter: POW(0, [], S("s02") + 0.2) },
  // s03 #5 Emperor Doom: Purple Man + the machine -> the world -> the Avengers
  { id: "n5a", a: E("s02"), b: W("s03", "bütün"), env: "latveria", envAnim: spin, cam: [C([0, 1.5, 5.4], [0, 1.4, 0], 44, -3), C([0, 1.5, 4.6], [0, 1.45, 0], 42, -4)],
    actors: [D(-1.2, 0, stand("stern", { armR: [0.6, -0.5] })), { o: PURPLE, x: 1.2, z: 0, seed: 60, mirror: true, opts: stand("nervous") }],
    props: [{ key: "prism", draw: prism, cw: 300, ch: 300, x: 0, y: 1.6, z: -0.4, w: 1.0, h: 1.0, dynamic: true, anim: (lt) => ({ on: lt > W("s03", "makineyle") - E("s02") - 0.1 }) }],
    tags: [rank(5, S("s03") + 0.1), grn("GÜÇ x1000", W("s03", "büyüttü"), 4)], counter: POW(0, [[W("s03", "büyüttü"), 20]], S("s03")) },
  { id: "n5b", a: W("s03", "bütün"), b: W("s03", "Avengerlar"), env: "nyc", cam: [C([0, 1.6, 6.0], [0, 1.5, 0], 46, 3), C([0, 1.6, 5.0], [0, 1.6, 0], 46, 4)],
    actors: [0, 1, 2, 3].map((i) => ({ o: CIVIL(i), x: -1.8 + i * 1.2, z: -0.4 * (i % 2), seed: 40 + i, opts: stand("dazed", { headTilt: -6 }) })),
    props: [{ key: "pw", draw: waves("#c87aff"), cw: 600, ch: 600, x: 0, y: 0.4, z: -1, w: 6, h: 6, dynamic: true }],
    tags: [pur("DÜNYA ELE GEÇTİ", W("s03", "aklını"), -3)], counter: POW(20, [], S("s03")) },
  { id: "n5c", a: W("s03", "Avengerlar"), b: E("s03"), env: "nyc", cam: [C([0, 1.4, 5.6], [0.6, 1.3, 0], 46, -3), C([0, 1.4, 4.8], [0.6, 1.3, 0], 44, -4)],
    actors: [D(-1.6, 0.4, stand("stern")), ...[CAP, IRON, THOR].map((o, i) => ({ o, x: 0 + i * 1.1, z: -0.3 * i, seed: 11 + i, mirror: true, opts: stand("dazed", { headTilt: 12, tilt: 8 }) }))],
    props: [{ key: "pw2", draw: waves("#c87aff"), cw: 600, ch: 600, x: 1.1, y: 0.6, z: -1, w: 5, h: 5, dynamic: true }],
    tags: [red("AVENGERS DİZ ÇÖKTÜ", W("s03", "eğdi"), 4), src("Emperor Doom (1987)", W("s03", "Avengerlar") + 0.2)], counter: POW(20, [], S("s03")) },
  // s04 #4 Fantastic Four #57-60: the Power Cosmic
  { id: "n4", a: E("s03"), b: E("s04"), env: "latveria", envAnim: spin, cam: [C([0, 1.5, 5.4], [0, 1.4, 0], 44, 3), C([0, 1.5, 4.4], [0, 1.45, 0], 42, 5)],
    actors: [...swap(W("s04", "çaldı"), D(-1.2, 0, stand("neutral")), { opts: stand("stern", { armR: [0.3, -1.0] }) }),
      ...fade(W("s04", "çaldı"), { o: SURFER, x: 1.2, z: 0, seed: 61, mirror: true, opts: stand("neutral") })],
    props: [{ key: "cos", draw: burst("#e8f4ff"), cw: 500, ch: 500, x: -1.2, y: 0.6, z: 0.2, w: 2.8, h: 2.8, dynamic: true, anim: (lt) => ({ on: lt > W("s04", "çaldı") - E("s03") && lt < W("s04", "çaldı") - E("s03") + 0.6 }) },
      { key: "cosw", draw: waves("#e8f4ff"), cw: 600, ch: 600, x: -1.2, y: 0.3, z: 0.1, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > W("s04", "çaldı") - E("s03") }) }],
    tags: [rank(4, S("s04") + 0.1), grn("KOZMİK GÜÇ ✔", W("s04", "çaldı") + 0.1, -4), src("Fantastic Four #57-60 (1966)", W("s04", "kozmik"))],
    counter: POW(20, [[W("s04", "çaldı"), 40]], S("s04")), kicks: [W("s04", "çaldı")] },
  // s05 #3 Triumph and Torment: into hell with Strange
  { id: "n3", a: E("s04"), b: W("s05", "annesinin"), env: "titan", cam: [C([0, 1.6, 6.2], [0, 1.6, 0], 46, -3), C([0, 1.6, 5.2], [0, 1.6, 0], 44, -4)],
    actors: [D(-1.7, 0.3, stand("stern", { armR: [0.8, -0.4] })), { o: STRANGE, x: -0.6, z: 0.5, seed: 62, opts: stand("stern", { armR: [0.7, -0.5] }) },
      { o: MEPHISTO, x: 1.5, z: -0.4, s: 1.25, seed: 63, mirror: true, opts: at(W("s05", "alt"), { expr: "grin" }, { expr: "shock", tilt: 10 }) }],
    tags: [rank(3, S("s05") + 0.1), red("MEPHISTO ✘", W("s05", "alt") + 0.1, 4)], counter: POW(40, [[W("s05", "alt"), 60]], S("s05")), kicks: [W("s05", "alt")] },
  { id: "n3b", a: W("s05", "annesinin"), b: E("s05"), env: "titan", cam: [C([0, 1.6, 4.2], [0, 1.9, 0], 42, 3), C([0, 1.7, 3.4], [0, 2.1, 0], 40, 4)],
    actors: [D(0, 0, stand("neutral", { headTilt: -6 }))],
    props: [{ key: "soul", draw: soul, cw: 300, ch: 300, x: 0.9, y: 1.4, z: 0.2, w: 0.9, h: 0.9, dynamic: true, anim: (lt) => ({ y: 1.2 + lt * 0.35 }) }],
    tags: [grn("RUH KURTARILDI ✔", W("s05", "kurtardı"), -4), src("Doctor Strange & Doctor Doom: Triumph and Torment (1989)", W("s05", "annesinin"))], counter: POW(60, [], S("s05")) },
  // s06 #2 Blood Hunt / One World Under Doom: Sorcerer Supreme, then emperor of Earth
  { id: "n2", a: E("s05"), b: W("s06", "Sonra"), env: "vormir", cam: [C([0, 1.5, 5.4], [0, 1.4, 0], 44, -3), C([0, 1.5, 4.4], [0, 1.45, 0], 42, -4)],
    actors: [...swap(W("s06", "oldu"), D(-1.1, 0, stand("neutral")), { o: DOOM_SORC, opts: stand("stern", { armR: [0.4, -0.9] }) }),
      { o: STRANGE, x: 1.2, z: 0, seed: 62, mirror: true, opts: at(W("s06", "oldu"), { expr: "neutral" }, { expr: "nervous" }) }],
    props: [{ key: "mag", draw: waves("#5aff9a"), cw: 600, ch: 600, x: -1.1, y: 0.4, z: 0.1, w: 2.6, h: 2.6, dynamic: true, anim: (lt) => ({ on: lt > W("s06", "oldu") - E("s05") }) }],
    tags: [rank(2, S("s06") + 0.1), gold("YÜCE BÜYÜCÜ ✨", W("s06", "oldu") + 0.1, 4)], counter: POW(60, [[W("s06", "oldu"), 70]], S("s06")), kicks: [W("s06", "oldu")] },
  { id: "n2b", a: W("s06", "Sonra"), b: E("s06"), env: "nycNight", cam: [C([0, 1.2, 6.4], [0, 1.6, 0], 46, 3), C([0, 1.1, 5.4], [0, 1.7, 0], 44, 5)],
    actors: [{ o: DOOM_SORC, x: 0, z: -0.8, s: 1.3, seed: 31, opts: stand("stern", { armR: [0.5, -0.7] }) },
      ...[0, 1, 2].map((i) => ({ o: CIVIL(i), x: -1.6 + i * 1.6, z: 0.8, seed: 44 + i, opts: () => ({ mode: "sit" as const, expr: "nervous" as const }) }))],
    tags: [gold("DÜNYA İMPARATORU 👑", W("s06", "imparatoru"), -3), src("Blood Hunt (2024) • One World Under Doom (2025)", W("s06", "Sonra") + 0.2)], counter: POW(70, [[W("s06", "imparatoru"), 80]], S("s06")) },
  // s07 tease
  { id: "tease", a: E("s06"), b: E("s07"), env: "latveriaPurple", envAnim: spin, cam: [C([0, 0.8, 5.2], [0, 1.5, 0], 42, 3), C([0, 1.0, 3.0], [0, 1.6, 0], 36, 5)],
    actors: [D(0, 0, stand("stern"))], tags: [rank(1, W("s07", "birinci") + 0.1), pur("???", W("s07", "büyük"), 4, undefined, 0.42, 1.4)], counter: POW(80, [], S("s07")) },
  // s08 CTA
  { id: "cta", a: E("s07"), b: E("s08"), env: "latveriaPurple", ui: "cta", envAnim: spin, cam: [C([0, 1.3, 4.8], [0, 1.2, 0], 40, -3), C([0, 1.25, 4.0], [0, 1.2, 0], 40, -4)],
    actors: [D(0, 0, (lt) => ({ mode: "stand", expr: "stern", armR: [0.25, -1.0], tilt: 3 * Math.sin(lt * 9) }))] },
  // s09 #1 Secret Wars (2015): the Beyonders
  { id: "n1", a: E("s08"), b: E("s09"), env: "vormir", cam: [C([0, 1.8, 7.0], [0.4, 1.6, 0], 48, 3), C([0, 1.8, 6.0], [0.4, 1.6, 0], 46, 4)],
    actors: [D(-2.0, 0.6, stand("stern", { armR: [0.9, -0.3] })),
      ...[0, 1, 2].flatMap((i) => fade(W("s09", "öldürdü") + i * 0.12, { o: BEYONDER, x: 0.2 + i * 1.3, z: -0.4 * i, s: 1.35, seed: 70 + i, mirror: true, opts: stand("neutral") }))],
    props: [{ key: "bb", draw: burst("#ffffff"), cw: 500, ch: 500, x: 1.5, y: 0.6, z: -0.3, w: 4.5, h: 4.5, dynamic: true, anim: (lt) => ({ on: lt > W("s09", "öldürdü") - E("s08") && lt < W("s09", "öldürdü") - E("s08") + 0.7 }) }],
    tags: [rank(1, S("s09") + 0.1), red("BEYONDERS ✘", W("s09", "öldürdü") + 0.2, 4), src("Secret Wars (2015)", W("s09", "gücünü"))],
    counter: POW(80, [[W("s09", "gücünü"), 100]], S("s09")), kicks: [W("s09", "öldürdü")] },
  // s10 God Emperor Doom and Battleworld
  { id: "god", a: E("s09"), b: E("s10"), env: "latveriaPurple", envAnim: spin, cam: [C([0, 1.3, 5.2], [0, 2.5, 0], 48, -3), C([0, 1.25, 4.4], [0, 2.6, 0], 46, -4)],
    actors: [{ o: DOOM_GOD, x: 0, z: 0, s: 1.35, seed: 31, opts: stand("stern", { armR: [0.4, -0.9], armL: [0.4, -0.9] }) }],
    props: [{ key: "bw", draw: battleworld, cw: 600, ch: 600, x: 0, y: 3.4, z: -3, w: 3.2, h: 3.2, dynamic: true, anim: (lt) => ({ on: lt > W("s10", "dünyasını") - E("s09") - 0.1, s: Math.min(1, (lt - (W("s10", "dünyasını") - E("s09") - 0.1)) * 3) }) }],
    tags: [grn("BATTLEWORLD 🌍", W("s10", "dünyasını") + 0.1, -4, W("s10", "Tanrı")), gold("TANRI İMPARATOR DOOM", W("s10", "Tanrı") + 0.1, -3, undefined, undefined, 1.1), { ...src("Secret Wars (2015)", S("s10") + 0.1), until: W("s10", "Tanrı") }],
    counter: POW(100, [[W("s10", "Tanrı"), 999]], S("s10")), kicks: [W("s10", "Tanrı")] },
  // s11 outro
  { id: "outro", a: E("s10"), b: tl.total + 1, env: "latveriaPurple", ui: "outro", envAnim: spin, cam: [C([0, 1.4, 6.0], [0, 1.6, 0], 46, -3), C([0, 1.35, 5.2], [0, 1.6, 0], 46, -4)],
    actors: [{ o: DOOM_GOD, x: 0, z: 0, s: 1.2, seed: 31, opts: stand("stern") }] },
];

export const DOOMGUC: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), E("s08"), W("s10", "Tanrı")],
  ui: {
    follow: true,
    cta: { sub: W("s08", "takip") - 0.1, like: W("s08", "like"), share: W("s08", "arkadaşına"), shareLabel: "MARVEL FANI" },
    outro: { card: W("s11", "Yorumlara") - 0.1, typed: "Sadece Reed Richards 🧠", typeAt: W("s11", "Yorumlara") + 0.2, likesAt: W("s11", "takip"),
      sub: W("s11", "takip") - 0.2, subPress: W("s11", "edenlerin"), video: W("s11", "video") },
  },
};
