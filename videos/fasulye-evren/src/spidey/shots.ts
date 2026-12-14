// "Ya Spider-Man Venom'u hiç bırakmasaydı?" — shot plan. Times come from the word timings (timeline.json),
// so re-recording the voice keeps every cut, tag and counter step in sync.
import { FrontOpts, Pen, fxBurst, fxStars } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag } from "../types";
import { SPIDEY as RED, BLACK, PETER_BLACK, PETER, GOO, VENOM, MJ, MAY, GOBLIN, THUG, THOR, IRON, CAP } from "../heroes";
import TL from "./timeline.json";

const tl = TL as any;
const seg = (id: string) => tl.segments.find((s: any) => s.id === id);
/** start of segment id */
const S = (id: string) => seg(id).start as number;
/** end of segment id (start of the next one) */
const E = (id: string) => { const i = tl.segments.findIndex((s: any) => s.id === id); return i + 1 < tl.segments.length ? tl.segments[i + 1].start - 0.02 : tl.total; };
/** time of the first caption word in segment id that starts with `w` (k-th match) */
const W = (id: string, w: string, k = 0) => {
  const m = seg(id).words.filter((x: any) => x.w.toLowerCase().startsWith(w.toLowerCase()));
  return (m[k] ?? m[m.length - 1] ?? seg(id).words[0]).t as number;
};

const C = (pos: V3, look: V3, fov = 38, roll = 0): CamKey => ({ pos, look, fov, roll });
const stand = (expr: FrontOpts["expr"], extra: Partial<FrontOpts> = {}) => (): FrontOpts => ({ mode: "stand", expr, ...extra });
const at = (t0: number, before: Partial<FrontOpts>, after: Partial<FrontOpts>) => (_lt: number, t: number): FrontOpts => ({ mode: "stand", ...(t < t0 ? before : after) } as FrontOpts);
const swap = (t0: number, a: ActorDef, b: Partial<ActorDef>): ActorDef[] => [{ ...a, hide: (t) => t >= t0 }, { ...a, ...b, hide: (t) => t < t0 } as ActorDef];

// ---------------- effect cards ----------------
const goo = (p: Pen, lt: number) => { // black symbiote splash
  const k = Math.min(1, lt * 2.5);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = 60 + 150 * k * (0.6 + 0.4 * ((i * 37) % 10) / 10); p.ell(250 + Math.cos(a) * r, 250 + Math.sin(a) * r, 34 * (1 - 0.4 * k), 26 * (1 - 0.4 * k), "#121218", 5); }
  p.ell(250, 250, 90 * (1 - 0.5 * k), 80 * (1 - 0.5 * k), "#121218", 6);
};
const web = (p: Pen) => { p.stroke([[10, 20], [990, 20]], 10, "#f4f4f8"); };
const zzz = (p: Pen, lt: number) => { for (let i = 0; i < 3; i++) { const k = (lt * 0.6 + i / 3) % 1; p.g.globalAlpha = 1 - k; p.g.font = `900 ${60 + 30 * i}px Inter`; p.g.fillStyle = "#ffffff"; p.g.fillText("Z", 60 + i * 70, 260 - k * 160 - i * 40); } p.g.globalAlpha = 1; };
const crossZ = (p: Pen) => { p.stroke([[40, 40], [260, 260]], 26, "#e0303a"); p.stroke([[260, 40], [40, 260]], 26, "#e0303a"); };
const waves = (p: Pen, lt: number) => { for (let i = 0; i < 4; i++) { const r = 40 + ((lt * 260 + i * 70) % 280); p.g.globalAlpha = Math.max(0, 1 - r / 320); p.arc(300, 300, r, r * 0.8, 0, 360, 14, "#ffe28a"); } p.g.globalAlpha = 1; };
const flame = (p: Pen, lt: number) => { for (let i = 0; i < 3; i++) { const x = 90 + i * 70, h = 170 + 40 * Math.sin(lt * 10 + i * 2); p.poly([[x - 50, 300], [x - 14, 300 - h * 0.6], [x, 300 - h], [x + 16, 300 - h * 0.55], [x + 50, 300]], "#ff7a2a", 6); p.poly([[x - 24, 300], [x, 300 - h * 0.45], [x + 24, 300]], "#ffd84a", 0); } };
const door = (p: Pen) => { p.poly([[20, 10], [380, 10], [380, 990], [20, 990]], "#7a4a2a", 14); p.poly([[60, 60], [340, 60], [340, 460], [60, 460]], "#8a5a34", 8); p.poly([[60, 540], [340, 540], [340, 940], [60, 940]], "#8a5a34", 8); p.dot(320, 520, 22, "#e8c45a"); };
const blob = (p: Pen, lt: number) => { const w = 1 + 0.05 * Math.sin(lt * 6); p.ell(250, 160, 200 * w, 70 / w, "#121218", 8); p.ell(170, 120, 40, 22, "#ffffff", 5, 0, 360, -20); p.ell(320, 120, 40, 22, "#ffffff", 5, 0, 360, 20); };
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);

// ---------------- shots ----------------
const CNT = (from: number, steps: [number, number][], at: number) => ({ label: "SİMBİYOT BİRLEŞMESİ", from, steps, at });
const g = (text: string, at: number, rot = -4, until?: number): Tag => ({ text, color: "green", at, rot, until });
const r = (text: string, at: number, rot = 4, until?: number): Tag => ({ text, color: "red", at, rot, until });

const t01 = W("s01", "Venom");
const SHOTS: Shot[] = [
  // s01 hook: red suit on a night roof, the goo lands on "Venom'u"
  { id: "hook", a: 0, b: E("s01"), env: "nycNight", cam: [C([0, 1.7, 3.6], [0, 1.45, 0], 36, -4), C([0, 1.65, 2.8], [0, 1.45, 0], 34, -5)],
    actors: swap(t01 + 0.25, { o: RED, x: 0, z: 0, seed: 1, opts: at(t01, { expr: "neutral" }, { expr: "shock" }) }, { o: BLACK, opts: stand("stern") }),
    props: [{ key: "goo", draw: goo, cw: 500, ch: 500, x: 0, y: 0.6, z: 0.3, w: 2.2, h: 2.2, dynamic: true, anim: (lt) => ({ on: lt > t01 && lt < t01 + 0.5 }) }],
    tags: [{ text: "VENOM'U HİÇ BIRAKMASAYDI?", color: "purple", at: t01 + 0.25, rot: -3, size: 0.8 }], kicks: [t01 + 0.25] },
  // s02 suit: stronger, faster, automatic webs
  { id: "suit_pose", a: E("s01"), b: W("s02", "Daha"), env: "nycNight", cam: [C([0, 0.8, 4.4], [0, 1.4, 0], 40, 4), C([0, 0.85, 3.6], [0, 1.45, 0], 38, 5)],
    actors: [{ o: BLACK, x: 0, z: 0, seed: 1, opts: stand("grin", { armR: [0.55, -0.6] }) }],
    tags: [g("İLK GÜN: MÜKEMMEL", W("s02", "mükemmel"), -3)], counter: CNT(10, [], S("s02") + 0.3) },
  { id: "suit_swing", a: W("s02", "Daha"), b: E("s02"), env: "nycNight", cam: [C([-2.2, 1.9, 1.6], [-2.2, 2.1, -2], 42, -4), C([0.4, 2.0, 1.4], [0.2, 2.1, -2], 42, -5)],
    actors: [{ o: BLACK, x: -3, z: -2, y: 1.2, seed: 1, opts: (lt) => ({ mode: "stand", expr: "grin", armR: [0.3, -0.95], armL: [0.6, 0.2], tilt: 10 * Math.sin(lt * 3) }), move: (lt) => [-3 + lt * 2.0, -2] }],
    props: [{ key: "web", draw: web, cw: 1000, ch: 40, x: 0, y: 3.2, z: -2.05, w: 4, h: 0.16, anim: (lt) => ({ x: -1.6 + lt * 2.0, on: true }) }],
    tags: [g("DAHA GÜÇLÜ ✔", W("s02", "güçlü"), -4, W("s02", "hızlı")), g("DAHA HIZLI ✔", W("s02", "hızlı"), 4, W("s02", "ağlar")), g("OTOMATİK AĞ ✔", W("s02", "ağlar"), -3)],
    counter: CNT(10, [[W("s02", "güçlü"), 15], [W("s02", "ağlar"), 20]], W("s02", "Daha")) },
  // s03 no sleep
  { id: "nosleep", a: E("s02"), b: E("s03"), env: "room", cam: [C([-1.5, 1.6, 2.2], [-2.6, 1.1, -3.2], 40, 4), C([-1.7, 1.55, 1.4], [-2.6, 1.1, -3.2], 40, 5)],
    actors: [{ o: PETER_BLACK, x: -2.4, z: -2.2, y: 1.0, seed: 2, opts: at(W("s03", "Ama"), { mode: "sit", expr: "grin" }, { mode: "sit", expr: "dazed" }) }],
    props: [{ key: "zzz", draw: crossZ, cw: 300, ch: 300, x: -1.7, y: 2.2, z: -2.5, w: 0.5, h: 0.5, anim: (lt) => ({ on: lt > W("s03", "uyumuyordu") - S("s03") }) },
      { key: "zz", draw: zzz, cw: 300, ch: 300, x: -1.7, y: 2.2, z: -2.55, w: 0.5, h: 0.5, dynamic: true }],
    tags: [g("YORGUNLUK: 0 ✔", W("s03", "yorulmuyordu"), -3, W("s03", "Ama")), r("UYKU: 0 SAAT ✘", W("s03", "uyumuyordu"), 4)], counter: CNT(20, [[W("s03", "uyumuyordu"), 30]], S("s03")) },
  // s04 changing: angry, rude, ruthless
  { id: "change", a: E("s03"), b: E("s04"), env: "nycNight", cam: [C([0.6, 1.5, 5.6], [0, 1.2, 0], 40, -4), C([0.4, 1.45, 4.6], [0, 1.2, 0], 40, -5)],
    actors: [{ o: PETER_BLACK, x: -1.1, z: 0, seed: 2, opts: at(W("s04", "Daha"), { expr: "neutral" }, { expr: "stern", armR: [0.6, -0.2] }) },
      { o: THUG, x: 1.2, z: 0.1, seed: 9, mirror: true, opts: at(W("s04", "acımasız"), { expr: "nervous" }, { expr: "shock", tilt: 12 }) }],
    tags: [r("SİNİRLİ", W("s04", "sinirli"), -4, W("s04", "kaba")), r("KABA", W("s04", "kaba"), 4, W("s04", "acımasız")), r("ACIMASIZ", W("s04", "acımasız"), -3)],
    counter: CNT(30, [[W("s04", "sinirli"), 40], [W("s04", "kaba"), 50], [W("s04", "acımasız"), 60]], S("s04")), kicks: [W("s04", "acımasız")] },
  // s05 losing MJ and Aunt May
  { id: "mj", a: E("s04"), b: W("s05", "Sonra"), env: "home", cam: [C([0, 1.6, 4.6], [0, 1.2, -2], 42, 4), C([0, 1.55, 3.8], [0, 1.2, -2], 42, 5)],
    actors: [{ o: PETER_BLACK, x: -1.0, z: -2, seed: 2, opts: stand("stern") },
      { o: MJ, x: 1.0, z: -2, seed: 3, opts: (lt) => ({ mode: lt > 0.6 ? "stroll" : "stand", phase: lt * 2, expr: "nervous", facing: 1 }), move: (lt) => [1.0 + Math.max(0, lt - 0.6) * 2.4, -2 + Math.max(0, lt - 0.6) * 0.4] }],
    tags: [r("MARY JANE ✘", W("s05", "gitti"), 4)], counter: CNT(60, [[W("s05", "gitti"), 65]], S("s05")) },
  { id: "may", a: W("s05", "Sonra"), b: E("s05"), env: "home", cam: [C([0, 1.6, 2.6], [0.2, 1.3, -2], 40, -4), C([0, 1.58, 2.1], [0.2, 1.3, -2], 40, -5)],
    actors: [{ o: MAY, x: 0, z: -2.2, seed: 4, opts: stand("stern"), hide: (t) => t > W("s05", "kapattı") + 0.15 }],
    props: [{ key: "door", draw: door, cw: 400, ch: 1000, x: 0, y: 0, z: -1.9, w: 1.2, h: 2.6, anim: (lt) => { const k = Math.min(1, Math.max(0, (lt - (W("s05", "kapattı") - W("s05", "Sonra"))) / 0.18)); return { on: k > 0, s: 1, x: -0.9 + 0.9 * k }; } }],
    tags: [r("MAY HALA ✘", W("s05", "kapattı") + 0.1, -4)], counter: CNT(65, [[W("s05", "kapattı"), 70]], W("s05", "Sonra")), kicks: [W("s05", "kapattı") + 0.15] },
  // s06 tease: the suit is not a suit any more
  { id: "tease", a: E("s05"), b: E("s06"), env: "nycNight", cam: [C([0, 0.7, 5.2], [0, 1.5, 0], 40, 3), C([0, 0.9, 3.0], [0, 1.55, 0], 36, 5)],
    actors: swap(W("s06", "kostüm"), { o: BLACK, x: 0, z: 0, seed: 1, opts: stand("stern") }, { o: GOO, opts: (lt) => ({ mode: "stand", expr: "stern", t: lt }) }),
    counter: CNT(70, [[W("s06", "kostüm"), 85], [W("s06", "değildi"), 99]], S("s06")) },
  // s07 CTA
  { id: "cta", a: E("s06"), b: E("s07"), env: "nycNight", ui: "cta", cam: [C([0, 1.5, 4.8], [0, 1.2, 0], 38, -3), C([0, 1.45, 4.0], [0, 1.2, 0], 38, -4)],
    actors: [{ o: GOO, x: 0, z: 0, seed: 1, opts: (lt) => ({ mode: "stand", expr: "shock", t: 2, wave: Math.sin(lt * 7) }) }] },
  // s08 reveal: Venom
  { id: "reveal", a: E("s07"), b: W("s08", "Artık"), env: "nycNight", cam: [C([0, 1.9, 4.2], [0, 1.8, 0], 38, -4), C([0, 1.85, 3.4], [0, 1.8, 0], 36, -5)],
    actors: [{ o: VENOM, x: 0, z: 0, s: 1.3, seed: 5, opts: stand("laugh") }],
    counter: { label: "SİMBİYOT BİRLEŞMESİ", from: 100, steps: [], at: S("s08") + 0.1, color: "red" }, kicks: [S("s08") + 0.05] },
  { id: "noSpidey", a: W("s08", "Artık"), b: E("s08"), env: "nycNight", cam: [C([0, 2.2, 5.0], [0, 1.8, 0], 40, 4), C([0, 2.0, 3.8], [0, 1.9, 0], 38, 5)],
    actors: [{ o: VENOM, x: 0, z: 0, s: 1.3, seed: 5, opts: at(W("s08", "Venom"), { expr: "grin" }, { expr: "laugh" }) }],
    tags: [r("SPIDER-MAN ✘", W("s08", "Spider"), 4, W("s08", "Sadece")), { text: "VENOM", color: "purple", at: W("s08", "Venom"), rot: -4, size: 1.4 }], kicks: [W("s08", "Venom")] },
  // s09 villains run, Avengers arrive
  { id: "villains", a: E("s08"), b: W("s09", "Avengers"), env: "nycNight", cam: [C([0, 1.8, 6.5], [0, 1.2, 0], 44, -3), C([0, 1.7, 5.6], [0, 1.2, 0], 44, -4)],
    actors: [{ o: VENOM, x: -2.2, z: -0.6, s: 1.3, seed: 5, opts: stand("laugh") },
      { o: GOBLIN, x: 0.6, z: 0, seed: 6, mirror: true, opts: (lt) => ({ mode: "stroll", phase: lt * 2.6, expr: "shock" }), move: (lt) => [0.6 + lt * 2.2, 0.2 * lt] },
      { o: THUG, x: 1.6, z: -0.5, seed: 7, mirror: true, opts: (lt) => ({ mode: "stroll", phase: lt * 2.6 + 0.3, expr: "shock" }), move: (lt) => [1.6 + lt * 2.4, -0.5] }],
    tags: [g("KÖTÜLER BİLE KAÇIYOR", W("s09", "kaçıyordu"), -3)] },
  { id: "avengers", a: W("s09", "Avengers"), b: E("s09"), env: "nycNight", cam: [C([-1.2, 1.6, 6.8], [0.6, 1.3, 0], 44, 4), C([-0.8, 1.55, 5.8], [0.6, 1.3, 0], 44, 5)],
    actors: [{ o: VENOM, x: -2.0, z: -0.6, s: 1.3, seed: 5, opts: stand("grin") },
      { o: THOR, x: 0.7, z: 0, seed: 11, mirror: true, opts: stand("stern", { armR: [0.55, -0.6] }) }, { o: IRON, x: 1.8, z: 0.3, seed: 12, mirror: true, opts: stand("stern", { armR: [0.7, -0.4] }) },
      { o: CAP, x: 2.9, z: -0.2, seed: 13, mirror: true, opts: stand("stern") }],
    tags: [{ text: "AVENGERS GELDİ", color: "gold", at: W("s09", "durdurmaya"), rot: 3 }] },
  // s10 weaknesses + the bell
  { id: "weak", a: E("s09"), b: W("s10", "Ve", 1), env: "nycNight", cam: [C([0, 1.9, 4.2], [0, 1.8, 0], 40, -4), C([0, 1.85, 3.6], [0, 1.8, 0], 38, -5)],
    actors: [{ o: VENOM, x: 0, z: 0, s: 1.3, seed: 5, opts: at(W("s10", "ateş"), { expr: "grin" }, { expr: "shock" }) }],
    props: [{ key: "flame", draw: flame, cw: 300, ch: 300, x: -1.1, y: 0, z: 0.4, w: 1.2, h: 1.2, dynamic: true, anim: (lt) => ({ on: lt > W("s10", "ateş") - E("s09") }) },
      { key: "waves1", draw: waves, cw: 600, ch: 600, x: 1.1, y: 1.0, z: 0.4, w: 1.4, h: 1.4, dynamic: true, anim: (lt) => ({ on: lt > W("s10", "ses") - E("s09") }) }],
    tags: [r("ATEŞ 🔥", W("s10", "ateş"), -4), r("SES 🔊", W("s10", "ses"), 4)] },
  { id: "bell", a: W("s10", "Ve", 1), b: E("s10"), env: "bell", cam: [C([0, 1.8, 4.6], [0, 3.2, -2.5], 46, 3), C([0, 1.9, 3.4], [0, 3.6, -2.5], 46, 4)],
    envAnim: (G, lt) => { const b = G?.getObjectByName("bell"); if (b) b.rotation.z = lt > 0.9 ? 0.35 * Math.sin((lt - 0.9) * 5) : 0; },
    actors: [{ o: VENOM, x: 0, z: -1.6, s: 1.3, seed: 5, opts: at(W("s10", "çanı"), { expr: "grin" }, { expr: "pained", tilt: -8 }) }],
    props: [{ key: "waves2", draw: waves, cw: 600, ch: 600, x: 0, y: 3.6, z: -2.2, w: 5, h: 5, dynamic: true, anim: (lt) => ({ on: lt > 0.9 }) }],
    tags: [{ text: "DONG!", color: "gold", at: W("s10", "çanı") + 0.2, rot: -6, size: 1.3 }], kicks: [W("s10", "çanı") + 0.2] },
  // s11 outro
  { id: "outro", a: E("s10"), b: tl.total + 1, env: "bell", ui: "outro", cam: [C([0.4, 1.7, 1.6], [0.5, 0.9, -1.6], 40, -4), C([0.4, 1.55, 0.9], [0.5, 0.9, -1.6], 40, -3)],
    envAnim: (G, lt) => { const b = G?.getObjectByName("bell"); if (b) b.rotation.z = 0.12 * Math.sin(lt * 3) * Math.exp(-lt * 0.3); },
    actors: [{ o: PETER_BLACK, x: 0, z: -1.6, seed: 2, opts: stand("dazed", { mode: "sit" }) }],
    props: [{ key: "blob", draw: blob, cw: 500, ch: 260, x: 1.2, y: 0, z: -1.4, w: 1.4, h: 0.72, dynamic: true }] },
];

const o = seg("s11");
export const SPIDEY: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), E("s07")],
  ui: {
    cta: { sub: W("s07", "abone") - 0.1, like: W("s07", "like"), share: W("s07", "arkadaşına"), shareLabel: "VENOM FANI" },
    outro: { card: W("s11", "Yorumlara") - 0.1, typed: "Kesin kurtulurdu 🕷️", typeAt: W("s11", "Yorumlara") + 0.2, likesAt: W("s11", "abone"),
      sub: W("s11", "abone") - 0.2, subPress: W("s11", "olanların"), video: W("s11", "video") },
  },
};
export const SPIDEY_EVENTS = { o };
