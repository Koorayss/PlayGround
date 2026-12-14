// "Avengerlar seni 1 günlüğüne işe alsaydı?" — POV day with the Avengers; A/B choices; twist: you replace Hawkeye.
// Shot times come from the word timings (timeline.json).
import { FrontOpts, Pen, fxBurst, fxStars, rrect } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter, PropDef } from "../types";
import { CAP, IRON, THOR, HAWK, FURY, HULK, YOU, YOU_RED, YOU_BLACK, ALIEN } from "../heroes";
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

// ---------------- cards ----------------
const label = (text: string, bg: string, fg = "#ffffff") => (p: Pen) => { // a floating name badge
  p.poly(rrect(10, 10, 290, 130, 30), bg, 8);
  p.g.font = "900 78px Inter"; p.g.fillStyle = fg; p.g.textAlign = "center"; p.g.fillText(text, 150, 98);
};
const hammer = (p: Pen) => { // Mjolnir standing on its head
  p.poly(rrect(138, 20, 162, 190, 10), "#7a5236", 6);
  p.poly(rrect(126, 6, 174, 34, 8), "#5a3a26", 5);
  p.poly(rrect(50, 180, 250, 290, 18), "#9aa4b2", 8);
  p.poly(rrect(62, 192, 238, 206, 6), "#c4ccd6", 0);
};
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const stars = (p: Pen, lt: number) => fxStars(p, lt % 1);
const ship = (p: Pen, lt: number) => { // alien saucer
  const y = 150 + 12 * Math.sin(lt * 3);
  p.ell(300, y, 250, 60, "#6a5a8a", 8); p.ell(300, y - 40, 110, 70, "#8ad07a", 7);
  for (let i = 0; i < 5; i++) p.dot(140 + i * 80, y + 10, 12, ["#ff4fa8", "#4ff2ff", "#ffe34f"][i % 3]);
};
const badge = (key: string, text: string, bg: string, x: number, y: number, z: number, on?: (lt: number) => boolean, fg?: string): PropDef =>
  ({ key, draw: label(text, bg, fg), cw: 300, ch: 140, x, y, z, w: 0.75, h: 0.35, anim: (lt) => ({ on: on ? on(lt) : true, y: y + 0.04 * Math.sin(lt * 4) }) });
const SEN = (x: number, y: number, z: number, on?: (lt: number) => boolean) => badge("sen" + x, "SEN", "#ff8a2c", x, y, z, on);

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number, size?: number): Tag => ({ text, color: "red", at, rot, until, y, size });
const grn = (text: string, at: number, rot = -4, until?: number, y?: number): Tag => ({ text, color: "green", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
const clock = (hhmm: string, t: number): Tag => ({ text: "🕐 " + hhmm, color: "grey", at: t, rot: 0, y: 0.585, size: 0.9 });
const HRS = (from: number, steps: [number, number][], at: number): Counter => ({ label: "KALAN SAAT", from, steps, at, unit: "" });
const ME = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: YOU, x, z, seed: 77, opts, ...extra });
const choiceA = (text: string, t: number) => gold("A) " + text, t, -3, undefined, 0.2);
const choiceB = (text: string, t: number) => pur("B) " + text, t, 3, undefined, 0.27);

const SHOTS: Shot[] = [
  // s01 hook: Fury at your door
  { id: "door", a: 0, b: W("s01", "Ama"), env: "home", cam: [C([0, 1.3, 5.2], [0, 1.2, 0], 38, -3), C([0, 1.3, 4.4], [0, 1.25, 0], 37, -4)],
    actors: [ME(-1.1, 0, at(W("s01", "bugün"), { expr: "neutral" }, { expr: "shock" })), { o: FURY, x: 1.1, z: 0, s: 1.1, seed: 80, mirror: true, opts: stand("stern", { armR: [0.6, -0.3] }) }],
    props: [SEN(-1.1, 1.95, 0.1)], tags: [pur("NICK FURY", W("s01", "Nick") + 0.1, -4, W("s01", "bugün")), gold("SEN = AVENGER?!", W("s01", "Avengerlar"), 3)], kicks: [W("s01", "bugün")] },
  { id: "24h", a: W("s01", "Ama"), b: E("s01"), env: "home", cam: [C([0, 1.9, 3.4], [0, 1.85, 0], 38, 4), C([0, 1.9, 2.7], [0, 1.9, 0], 36, 5)],
    actors: [ME(0, 0, stand("nervous"))], counter: HRS(24, [], W("s01", "yirmi")), tags: [red("SADECE 24 SAAT", W("s01", "saatin"), 4)] },
  // s02 08:00 Tony's armor: A or B
  { id: "tony", a: E("s01"), b: W("s02", "Kırmızı"), env: "hq", cam: [C([0, 1.5, 5.6], [0, 1.4, 0], 44, 3), C([0, 1.5, 4.8], [0, 1.45, 0], 42, 4)],
    actors: [{ o: IRON, x: -1.1, z: 0, seed: 12, opts: stand("grin", { armR: [0.7, -0.3] }) }, ME(1.1, 0, stand("smile"), { mirror: true })],
    props: [SEN(1.1, 2.2, 0.1)], tags: [clock("08:00", S("s02"))], counter: HRS(24, [[S("s02") + 0.2, 16]], S("s02")) },
  { id: "armors", a: W("s02", "Kırmızı"), b: E("s02"), env: "hq", cam: [C([0, 1.5, 5.6], [0, 1.4, 0], 44, -3), C([0, 1.5, 4.8], [0, 1.45, 0], 42, -4)],
    actors: [{ ...ME(-1.1, 0, stand("grin", { armR: [0.4, -0.9] })), o: YOU_RED }, { ...ME(1.1, 0, stand("stern")), o: YOU_BLACK, mirror: true }],
    props: [badge("ba", "A", "#e8b93a", -1.1, 2.2, 0.1, undefined, "#241726"), badge("bb", "B", "#7a3ac4", 1.1, 2.2, 0.1)],
    tags: [choiceA("KIRMIZI-ALTIN", W("s02", "Kırmızı")), choiceB("GİZLİ SİYAH", W("s02", "gizli"))], counter: HRS(16, [], S("s02")) },
  // s03 12:00 Thor puts the hammer down
  { id: "thor", a: E("s02"), b: E("s03"), env: "asgard", cam: [C([0, 1.4, 5.6], [0, 1.2, 0], 44, 3), C([0, 1.4, 4.8], [0, 1.2, 0], 42, 4)],
    actors: [{ o: THOR, x: -1.0, z: 0, seed: 13, opts: at(W("s03", "yere"), { expr: "grin", armR: [0.55, -0.6] }, { expr: "grin", armR: [0.6, 0.2] }) }, ME(1.2, 0, stand("neutral"), { mirror: true })],
    props: [{ key: "h1", draw: hammer, cw: 300, ch: 300, x: 0.1, y: 0, z: 0.3, w: 0.7, h: 0.7, anim: (lt) => ({ on: lt > W("s03", "yere") - E("s02") }) }, SEN(1.2, 2.2, 0.1)],
    tags: [clock("12:00", S("s03")), gold("KALDIRABİLİR MİSİN?", W("s03", "kaldırabilirsen"), -3)], counter: HRS(16, [[S("s03") + 0.2, 12]], S("s03")), kicks: [W("s03", "yere")] },
  // s04 you pull with all your might
  { id: "lift", a: E("s03"), b: E("s04"), env: "asgard", cam: [C([0, 1.1, 4.0], [0, 0.9, 0], 40, -4), C([0, 1.0, 3.2], [0, 0.9, 0], 38, -5)],
    actors: [ME(-0.35, 0, (lt) => ({ mode: "stand", expr: "pained", armR: [0.35, 0.55], armL: [0.45, 0.55], tilt: 4 * Math.sin(lt * 14) })),
      { o: THOR, x: 1.6, z: -1.6, seed: 13, mirror: true, opts: at(W("s04", "kalkmıyor"), { expr: "grin" }, { expr: "laugh" }) }],
    props: [{ key: "h2", draw: hammer, cw: 300, ch: 300, x: 0.15, y: 0, z: 0.35, w: 0.7, h: 0.7, dynamic: true, anim: (lt) => ({ x: 0.15 + 0.03 * Math.sin(lt * 40) * (lt > 0.6 ? 1 : 0) }) }],
    tags: [red("LAYIK DEĞİL ✘", W("s04", "kalkmıyor"), 4, undefined, 0.3)],
    counter: { label: "LAYIKLIK", from: 0, steps: [[S("s04") + 0.6, 40], [S("s04") + 1.3, 80], [W("s04", "kıpırdıyor"), 99]], at: S("s04"), color: "green" } },
  // s05 15:00 Hulk is angry: run or hug
  { id: "hulk", a: E("s04"), b: E("s05"), env: "nyc", cam: [C([0, 1.6, 6.4], [0, 1.6, 0], 46, 3), C([0, 1.6, 5.4], [0, 1.7, 0], 44, 4)],
    actors: [{ o: HULK, x: 0.7, z: -0.4, s: 1.55, seed: 81, mirror: true, opts: (lt) => ({ mode: "stand", expr: "stern", armR: [0.7, -0.2], armL: [0.7, -0.2], tilt: 2 * Math.sin(lt * 12) }) },
      ME(-1.3, 0.4, stand("nervous"))],
    props: [SEN(-1.3, 2.2, 0.5)],
    tags: [clock("15:00", S("s05")), choiceA("KAÇ 🏃", W("s05", "Kaçar")), choiceB("SARIL 🤗", W("s05", "sarılır"))], counter: HRS(12, [[S("s05") + 0.2, 9]], S("s05")), kicks: [W("s05", "sinirlendi")] },
  // s06 18:00 aliens; you lead the team
  { id: "aliens", a: E("s05"), b: E("s06"), env: "battle", cam: [C([0, 1.7, 7.4], [0, 1.6, 0], 48, -3), C([0, 1.7, 6.4], [0, 1.65, 0], 46, -4)],
    actors: [ME(0, 0.8, stand("stern", { armR: [0.9, -0.5] })), ...[CAP, THOR, IRON, HULK].map((o, i) => ({ o, x: -2.4 + i * 1.6 + (i > 1 ? 0.0 : 0), z: -0.6, seed: 11 + i, opts: stand("stern") })),
      ...[0, 1, 2].map((i) => ({ o: ALIEN, x: -1.6 + i * 1.6, z: -3.2, seed: 90 + i, mirror: i % 2 === 1, opts: stand("grin") }))],
    props: [{ key: "ship", draw: ship, cw: 600, ch: 300, x: 0, y: 3.0, z: -6, w: 4.4, h: 2.2, dynamic: true }, SEN(0, 2.1, 0.9)],
    tags: [clock("18:00", S("s06")), gold("LİDER: SEN 👑", W("s06", "takımı"), -3)], counter: HRS(9, [[S("s06") + 0.2, 6]], S("s06")) },
  // s07 tease 23:59: Fury is back
  { id: "tease", a: E("s06"), b: E("s07"), env: "hq", cam: [C([0, 1.4, 5.0], [0, 1.6, 0], 40, 3), C([0, 1.5, 3.4], [0, 1.8, 0], 34, 5)],
    actors: [{ o: FURY, x: 0, z: 0, s: 1.15, seed: 80, opts: stand("stern") }],
    tags: [{ ...clock("23:59", S("s07")), color: "red" }, pur("???", W("s07", "kararını"), 4, undefined, 0.42, 1.4)], counter: HRS(6, [[S("s07") + 0.2, 1]], S("s07")) },
  // s08 CTA
  { id: "cta", a: E("s07"), b: E("s08"), env: "hq", ui: "cta", cam: [C([0, 1.4, 5.0], [0, 1.4, 0], 42, -3), C([0, 1.4, 4.2], [0, 1.4, 0], 42, -4)],
    actors: [{ o: FURY, x: 0, z: 0, s: 1.1, seed: 80, opts: (lt) => ({ mode: "stand", expr: "stern", armR: [0.5, -0.5], tilt: 3 * Math.sin(lt * 8) }) }] },
  // s09 twist: you replace Hawkeye
  { id: "twist", a: E("s08"), b: E("s09"), env: "hq", cam: [C([0, 1.5, 5.4], [0, 1.4, 0], 44, 3), C([0, 1.5, 4.6], [0, 1.45, 0], 42, 4)],
    actors: [{ o: FURY, x: 1.1, z: 0, s: 1.1, seed: 80, mirror: true, opts: stand("smile", { armR: [0.7, -0.2] }) }, ME(-1.1, 0, at(W("s09", "Seni"), { expr: "grin" }, { expr: "shock" }))],
    props: [SEN(-1.1, 2.2, 0.1), { key: "cf", draw: burst("#ffd84a"), cw: 500, ch: 500, x: -1.1, y: 1.2, z: -0.2, w: 2.6, h: 2.6, dynamic: true, anim: (lt) => ({ on: lt < 0.7 }) }],
    tags: [gold("TEBRİKLER 🎉", S("s09") + 0.1, -4, W("s09", "Seni")), red("HAWKEYE'IN YERİNE?!", W("s09", "Hawkeye"), 4, undefined, undefined, 1.1)], kicks: [W("s09", "Hawkeye")] },
  // s10 Hawkeye at home, no idea
  { id: "hawk", a: E("s09"), b: E("s10"), env: "home", cam: [C([0, 1.4, 0.8], [0, 1.2, -3.6], 42, -3), C([0, 1.4, 0.2], [0, 1.25, -3.6], 40, -4)],
    actors: [{ o: HAWK, x: 0, z: -3.6, y: 0.55, seed: 4, opts: at(W("s10", "haberi"), { mode: "sit", expr: "whistle" }, { mode: "sit", expr: "shock" }) as ActorDef["opts"] }],
    props: [{ key: "st", draw: stars, cw: 420, ch: 220, x: 0, y: 2.3, z: -3.5, w: 1.0, h: 0.5, dynamic: true, anim: (lt) => ({ on: lt > W("s10", "haberi") - E("s09") }) }],
    tags: [grn("HAWKEYE 😌", S("s10") + 0.1, -4, W("s10", "haberi")), red("HABERİ YOK ✘", W("s10", "haberi"), 4)], kicks: [W("s10", "haberi")] },
  // s11 outro
  { id: "outro", a: E("s10"), b: tl.total + 1, env: "hq", ui: "outro", cam: [C([0, 1.4, 6.0], [0, 1.2, 0], 46, -3), C([0, 1.35, 5.2], [0, 1.2, 0], 46, -4)],
    actors: [{ ...ME(-0.4, 0, stand("grin")), o: YOU_RED }, { o: HAWK, x: 1.3, z: -1.0, seed: 4, mirror: true, opts: stand("nervous") }],
    props: [SEN(-0.4, 2.2, 0.1)] },
];

export const BIRGUN: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), E("s08"), W("s09", "Hawkeye")],
  ui: {
    follow: true,
    cta: { sub: W("s08", "takip") - 0.1, like: W("s08", "like"), share: W("s08", "arkadaşına"), shareLabel: "AVENGER ADAYI" },
    outro: { card: W("s11", "Yorumlara") - 0.1, typed: "A, B, B 🦸 ama Hawkeye'ın yerini istemem 😭", typeAt: W("s11", "Yorumlara") + 0.2, likesAt: W("s11", "takip"),
      sub: W("s11", "takip") - 0.2, subPress: W("s11", "edenlerin"), video: W("s11", "video") },
  },
};
