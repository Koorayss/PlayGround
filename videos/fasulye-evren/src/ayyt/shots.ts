// YouTube version (abone ol). "Doğum ayına göre hangi Marvel karakterisin?" — one hero per month, December (Doctor Doom) held back as the twist.
// Shot times come from the word timings (timeline.json), so re-recording the voice keeps every cut in sync.
import { FrontOpts, Pen, fxBurst, Outfit } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter } from "../types";
import { Env } from "../world";
import { CAP, SPIDEY, THOR, IRON, HULK, STRANGE, VENOM, HAWK, FURY, HELA, THANOS, DOOM } from "../heroes";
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

// ---------------- effect cards ----------------
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const waves = (col: string) => (p: Pen, lt: number) => { for (let i = 0; i < 4; i++) { const r = 40 + ((lt * 260 + i * 70) % 280); p.g.globalAlpha = Math.max(0, 1 - r / 320); p.arc(300, 300, r, r * 0.8, 0, 360, 14, col); } p.g.globalAlpha = 1; };
const zzz = (p: Pen, lt: number) => { // floating sleep letters
  p.g.textAlign = "center"; p.g.font = "900 90px Inter"; p.g.lineWidth = 12; p.g.strokeStyle = "#0d0b10"; p.g.fillStyle = "#ffffff";
  for (let i = 0; i < 3; i++) { const k = (lt * 0.6 + i / 3) % 1, x = 80 + i * 70 + 20 * Math.sin(lt * 3 + i), y = 330 - k * 280; p.g.globalAlpha = 1 - k; p.g.strokeText("Z", x, y); p.g.fillText("Z", x, y); }
  p.g.globalAlpha = 1;
};
const cosmic = (p: Pen, lt: number) => { // Doom reveal: green rings + white flash
  fxBurst(p, Math.min(1, lt * 2), "#5aff9a", 14, 30, 260);
};

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number, size?: number): Tag => ({ text, color: "red", at, rot, until, y, size });
const grn = (text: string, at: number, rot = -4, until?: number, y?: number, size?: number): Tag => ({ text, color: "green", at, rot, until, y, size });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
const grey = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "grey", at, rot, until, y, size });
const AYC = (n: number, at: number): Counter => ({ label: "DOĞUM AYI", from: n, steps: [], at, unit: "", color: "green" });
const spin = (G: any, lt: number) => { const m = G?.getObjectByName("machine"); if (m) m.rotation.z = lt * 0.4; };

/** one month: the hero, the month (big gold), the hero's name, then a gag tag on the punchline word */
type Month = { id: string; n: number; month: string; name: string; o: Outfit; env: Env; seed: number; s?: number;
  opts: ActorDef["opts"]; gag: Tag; extra?: Partial<Shot>; nameWord: string };
const month = (m: Month, k: number): Shot => ({
  id: m.id, a: E(`s${String(m.n).padStart(2, "0")}`), b: E(m.id), env: m.env,
  cam: k % 2 ? [C([0, 1.55, 4.8], [0, 1.45, 0], 42, -3), C([0, 1.6, 3.9], [0, 1.55, 0], 40, -5)]
             : [C([0.3, 1.5, 4.6], [0, 1.45, 0], 42, 3), C([0.2, 1.6, 3.8], [0, 1.55, 0], 40, 5)],
  actors: [{ o: m.o, x: 0, z: 0, s: m.s, seed: m.seed, opts: m.opts }],
  tags: [gold(m.month, S(m.id) + 0.05, -4, undefined, 0.27, 1.35), pur(m.name, W(m.id, m.nameWord) + 0.05, 3, undefined, 0.4, 0.95), m.gag],
  counter: AYC(m.n, S(m.id)), kicks: [S(m.id) + 0.05],
  ...m.extra,
});

const MONTHS: Month[] = [
  { id: "s02", n: 1, month: "OCAK", name: "CAPTAIN AMERICA", nameWord: "Captain", o: CAP, env: "hq", seed: 13,
    opts: (_lt, t) => (t < W("s02", "uyuyorsun") ? { mode: "stand", expr: "stern" } : { mode: "stand", expr: "dazed", blink: 1, headTilt: 14 }),
    gag: grey("21:00 😴", W("s02", "dokuzda"), 4, undefined, 0.6),
    extra: { props: [{ key: "zzz", draw: zzz, cw: 300, ch: 360, x: 0.55, y: 1.7, z: 0.2, w: 0.6, h: 0.72, dynamic: true, anim: (lt) => ({ on: lt > W("s02", "uyuyorsun") - S("s02") }) }] } },
  { id: "s03", n: 2, month: "ŞUBAT", name: "SPIDER-MAN", nameWord: "Spider", o: SPIDEY, env: "nyc", seed: 21,
    opts: at(W("s03", "ama"), { expr: "grin", wave: 1 }, { expr: "nervous" }), gag: red("İŞLER YARIM ✘", W("s03", "yarım"), 4, undefined, 0.6) },
  { id: "s04", n: 3, month: "MART", name: "THOR", nameWord: "Thor", o: THOR, env: "asgard", seed: 11,
    opts: at(W("s04", "kırıyorsun"), { expr: "grin" }, { expr: "shock", armR: [0.5, -0.5] }), gag: red("KIRDI 💥", W("s04", "kırıyorsun"), -4, undefined, 0.6),
    extra: { props: [{ key: "thorBurst", draw: burst("#7ad8ff"), cw: 500, ch: 500, x: 0.5, y: 0.6, z: 0.2, w: 2.2, h: 2.2, dynamic: true,
      anim: (lt) => ({ on: lt > W("s04", "kırıyorsun") - S("s04") && lt < W("s04", "kırıyorsun") - S("s04") + 0.5 }) }], kicks: [S("s04") + 0.05, W("s04", "kırıyorsun")] } },
  { id: "s05", n: 4, month: "NİSAN", name: "IRON MAN", nameWord: "Iron", o: IRON, env: "hq", seed: 12,
    opts: at(W("s05", "herkese"), { expr: "neutral" }, { expr: "grin", armR: [0.6, -0.6] }), gag: gold("IQ: 999 🧠", W("s05", "zekisin"), 4, undefined, 0.6) },
  { id: "s06", n: 5, month: "MAYIS", name: "HULK", nameWord: "Hulk", o: HULK, env: "battle", seed: 15, s: 1.15,
    opts: at(W("s06", "acıkınca"), { expr: "smile_closed" }, { expr: "stern", armR: [0.7, -0.9], armL: [0.7, -0.9], tilt: 4 }), gag: red("AÇ HULK 😡", W("s06", "acıkınca"), -4, undefined, 0.6),
    extra: { props: [{ key: "hulkBurst", draw: burst("#8cff5a"), cw: 500, ch: 500, x: 0, y: 0.6, z: -0.2, w: 3.0, h: 3.0, dynamic: true,
      anim: (lt) => ({ on: lt > W("s06", "acıkınca") - S("s06") && lt < W("s06", "acıkınca") - S("s06") + 0.5 }) }], kicks: [S("s06") + 0.05, W("s06", "acıkınca")] } },
  { id: "s07", n: 6, month: "HAZİRAN", name: "DOCTOR STRANGE", nameWord: "Doctor", o: STRANGE, env: "nycNight", seed: 62,
    opts: stand("neutral", { armR: [0.6, -0.6] }), gag: gold("14.000.605 🔮", W("s07", "önceden"), 4, undefined, 0.6),
    extra: { props: [{ key: "strangeW", draw: waves("#ffb347"), cw: 600, ch: 600, x: 0.4, y: 1.0, z: 0.2, w: 1.4, h: 1.4, dynamic: true }] } },
  { id: "s08", n: 7, month: "TEMMUZ", name: "VENOM", nameWord: "Venom", o: VENOM, env: "nycNight", seed: 23,
    opts: at(W("s08", "içeriden"), { expr: "laugh" }, { expr: "smile" }), gag: grn("PAMUK 🤍", W("s08", "pamuk"), -4, undefined, 0.6) },
  { id: "s09", n: 8, month: "AĞUSTOS", name: "HAWKEYE", nameWord: "Hawkeye", o: HAWK, env: "airport", seed: 14,
    opts: at(W("s09", "ama"), { expr: "nervous" }, { expr: "grin" }), gag: grn("HİÇ KAYBETMEDİ ✔", W("s09", "kaybetmiyorsun"), -4, undefined, 0.6) },
  { id: "s10", n: 9, month: "EYLÜL", name: "NICK FURY", nameWord: "Nick", o: FURY, env: "hq", seed: 66,
    opts: stand("stern"), gag: grey("🔒 TOP SECRET", W("s10", "sırrını"), 4, undefined, 0.6) },
  { id: "s11", n: 10, month: "EKİM", name: "HELA", nameWord: "Hela", o: HELA, env: "asgardFire", seed: 64,
    opts: stand("grin", { armR: [0.5, -0.7] }), gag: pur("EFSANE GİRİŞ ✨", W("s11", "girişlerin"), -4, undefined, 0.6),
    extra: { props: [{ key: "helaBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 0, y: 0.5, z: -0.2, w: 3.0, h: 3.0, dynamic: true,
      anim: (lt) => ({ on: lt > W("s11", "girişlerin") - S("s11") && lt < W("s11", "girişlerin") - S("s11") + 0.6 }) }] } },
  { id: "s12", n: 11, month: "KASIM", name: "THANOS", nameWord: "Thanos", o: THANOS, env: "titan", seed: 50, s: 1.25,
    opts: stand("grin", { armR: [0.5, -0.7] }), gag: red("FİKİR DEĞİŞMEZ", W("s12", "değiştiremez"), 4, undefined, 0.6) },
];

const doomShadow: ActorDef = { o: DOOM, x: 0, z: 0, s: 1.1, seed: 31, fade: () => 0.4, opts: stand("stern") };
const SHOTS: Shot[] = [
  // s01 hook: four heroes, then everyone looks at December's empty spot
  { id: "hook", a: 0, b: E("s01"), env: "nyc",
    cam: [C([0, 1.5, 7.0], [0, 1.4, 0], 46, -3), C([0, 1.5, 6.0], [0, 1.45, 0], 44, -4)],
    actors: [CAP, IRON, SPIDEY, THOR].map((o, i) => ({ o, x: -2.1 + i * 1.4, z: -0.3 * (i % 2), seed: 11 + i, mirror: i > 1, opts: stand(i % 2 ? "grin" : "neutral") })),
    tags: [gold("DOĞUM AYIN = KARAKTERİN", 0.15, -3, W("s01", "Aralık"), 0.22), red("ARALIK → SONA KADAR İZLE", W("s01", "Aralık") + 0.05, 3, undefined, 0.22)],
    kicks: [W("s01", "Aralık")] },
  ...MONTHS.map(month),
  // s13 tease: a shadow in the purple courtyard
  { id: "tease", a: E("s12"), b: E("s13"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 0.9, 5.6], [0, 1.6, 0], 42, 3), C([0, 1.0, 3.6], [0, 1.7, 0], 36, 5)],
    actors: [doomShadow], tags: [gold("ARALIK", S("s13") + 0.05, -4, undefined, 0.27, 1.35), pur("???", W("s13", "hepsinden"), 4, undefined, 0.42, 1.4)],
    counter: AYC(12, S("s13")) },
  // s14 CTA over the shadow
  { id: "cta", a: E("s13"), b: E("s14"), env: "latveriaPurple", ui: "cta", envAnim: spin,
    cam: [C([0, 1.3, 4.8], [0, 1.3, 0], 40, -3), C([0, 1.25, 4.0], [0, 1.3, 0], 40, -4)], actors: [doomShadow] },
  // s15 December: Doctor Doom
  { id: "aralik", a: E("s14"), b: W("s15", "Avengers"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.4, 4.6], [0, 1.5, 0], 42, 3), C([0, 1.45, 3.6], [0, 1.6, 0], 38, 5)],
    actors: [{ o: DOOM, x: 0, z: 0, s: 1.1, seed: 31, opts: stand("stern", { armR: [0.4, -0.9] }) }],
    props: [{ key: "doomRing", draw: cosmic, cw: 500, ch: 500, x: 0, y: 0.5, z: -0.3, w: 3.6, h: 3.6, dynamic: true, anim: (lt) => ({ on: lt < 0.8 }) }],
    tags: [gold("ARALIK", S("s15") + 0.05, -4, undefined, 0.27, 1.35), pur("DOCTOR DOOM", W("s15", "Doctor") + 0.05, 3, undefined, 0.4, 1.1), grn("EVRENLER TİTRİYOR", W("s15", "titriyor"), -4, undefined, 0.6)],
    counter: AYC(12, S("s15")), kicks: [S("s15") + 0.05, W("s15", "Doctor")] },
  { id: "doomsday", a: W("s15", "Avengers"), b: E("s15"), env: "latveriaPurple", envAnim: spin,
    cam: [C([0, 1.4, 6.4], [0.6, 1.4, 0], 46, -3), C([0, 1.4, 5.4], [0.6, 1.4, 0], 44, -4)],
    actors: [{ o: DOOM, x: -1.2, z: 0.4, s: 1.1, seed: 31, opts: stand("stern") }, ...[CAP, THOR, SPIDEY].map((o, i) => ({ o, x: 0.4 + i * 1.1, z: -0.4 - 0.3 * i, seed: 11 + i, mirror: true, opts: stand("shock") }))],
    tags: [red("AVENGERS: DOOMSDAY 🎬", W("s15", "Avengers") + 0.05, -3, undefined, 0.27, 1.05), gold("BU AY VİZYONDA", W("s15", "geliyor"), 3, undefined, 0.42)], kicks: [W("s15", "Avengers")] },
  // s16 outro: line-up
  { id: "outro", a: E("s15"), b: tl.total + 1, env: "nyc", ui: "outro",
    cam: [C([0, 1.5, 8.6], [0, 1.3, 0], 46, -3), C([0, 1.45, 7.8], [0, 1.3, 0], 46, -4)],
    actors: [HULK, IRON, CAP, DOOM, THOR, SPIDEY, VENOM].map((o, i) => ({ o, x: -3.0 + i * 1.0, z: -0.25 * (i % 2), seed: 11 + i, mirror: i > 3, s: o === HULK || o === VENOM ? 1.1 : 1, opts: stand(i === 3 ? "stern" : "grin") })) },
];

export const AYYT: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), E("s14")],
  ui: {
    follow: false,
    cta: { sub: W("s14", "abone") - 0.1, like: W("s14", "like"), share: W("s14", "arkadaşına"), shareLabel: "ARALIK DOĞUMLU" },
    outro: { card: W("s16", "Yorumlara") - 0.1, typed: "Aralık 😈 Doom benim", typeAt: W("s16", "Yorumlara") + 0.2, likesAt: W("s16", "abone"),
      sub: W("s16", "abone") - 0.2, subPress: W("s16", "olanların"), video: W("s16", "video") },
  },
};
