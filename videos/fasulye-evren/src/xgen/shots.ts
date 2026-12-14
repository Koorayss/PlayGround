// "Ya X-genin aktifleşseydi?" — three powers, each with a catch; "hangisini isterdin?" in the comments.
// Shot times come from the word timings (timeline.json). Cuts sit on word times so there is no dead air.
import { FrontOpts, Pen, fxBurst, fxPuff, fxStars, rrect } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter, PropDef } from "../types";
import { YOU, THANOS, CIVIL } from "../heroes";
import { Outfit } from "../toon";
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

const YOU_OLD: Outfit = { ...YOU, hair: "#dcdce2", moustache: "#dcdce2" };

// ---------------- cards ----------------
const label = (text: string, bg: string, fg = "#ffffff", font = 78) => (p: Pen) => {
  p.poly(rrect(10, 10, 290, 130, 30), bg, 8);
  p.g.font = `900 ${font}px Inter`; p.g.fillStyle = fg; p.g.textAlign = "center"; p.g.fillText(text, 150, 70 + font * 0.36);
};
const bubble = (text: string) => (p: Pen) => { // thought bubble
  p.dot(70, 250, 14, "#ffffff"); p.dot(100, 215, 20, "#ffffff");
  p.ell(300, 110, 230, 90, "#ffffff", 7);
  p.g.font = "800 64px Inter"; p.g.fillStyle = "#241726"; p.g.textAlign = "center"; p.g.fillText(text, 300, 132);
};
const helix = (p: Pen, lt: number) => { // glowing X + DNA strands
  for (let i = 0; i < 14; i++) { const y = 40 + i * 37, a = Math.sin(lt * 5 + i * 0.6) * 110; p.dot(300 + a, y, 13, "#4ff2ff"); p.dot(300 - a, y, 13, "#ffd84a"); p.stroke([[300 + a, y], [300 - a, y]], 4, "rgba(255,255,255,.5)"); }
  p.g.font = "900 260px Inter"; p.g.globalAlpha = 0.85; p.g.fillStyle = "#ffd84a"; p.g.textAlign = "center"; p.g.fillText("X", 300, 390); p.g.globalAlpha = 1;
};
const ball = (p: Pen) => { p.ell(150, 150, 120, 120, "#e8642c", 8); p.stroke([[30, 150], [270, 150]], 6, "#241726"); p.stroke([[150, 30], [150, 270]], 6, "#241726"); };
const puff = (p: Pen, lt: number) => fxPuff(p, Math.min(1, lt * 1.6));
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const stars = (p: Pen, lt: number) => fxStars(p, lt % 1);
const tele = (key: string, t0: number, a: number, x: number, z: number): PropDef =>
  ({ key, draw: puff, cw: 600, ch: 600, x, y: 0.2, z: z + 0.2, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > t0 - a && lt < t0 - a + 0.7 }) });
const card = (key: string, draw: (p: Pen, lt: number) => void, x: number, y: number, z: number, w: number, h: number, on: (lt: number) => boolean, shake = 0): PropDef =>
  ({ key, draw, cw: 600, ch: 300, x, y, z, w, h, anim: (lt) => ({ on: on(lt), x: x + shake * Math.sin(lt * 37 + x * 9), y: y + 0.05 * Math.sin(lt * 3 + x) }) });

// ---------------- helpers ----------------
const gold = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "gold", at, rot, until, y, size });
const red = (text: string, at: number, rot = 4, until?: number, y?: number, size?: number): Tag => ({ text, color: "red", at, rot, until, y, size });
const grn = (text: string, at: number, rot = -4, until?: number, y?: number): Tag => ({ text, color: "green", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, y?: number, size?: number): Tag => ({ text, color: "purple", at, rot, until, y, size });
const POW = (n: number, at: number): Counter => ({ label: "GÜÇ", from: n, steps: [], at, unit: "#", color: "green" });
const ME = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: YOU, x, z, seed: 77, opts, ...extra });
const frozen = (a: ActorDef, t0: number): ActorDef[] => [{ ...a, hide: (t) => t >= t0 }, { ...a, hide: (t) => t < t0, fade: () => 0.75 }];

const tTele = W("s02", "ışınlanma"), tOkul = W("s02", "Okula");
const tOda = W("s03", "Mesela");
const tSnap = W("s08", "şıklatıyorsun"), tDon = W("s08", "donup");
const tOld = W("s09", "yaşlanmaya");
const walkers = [[-2.2, -0.8], [-0.9, -2.4], [1.4, -1.6], [2.6, -0.4]] as const;

const SHOTS: Shot[] = [
  // s01 hook: wake up, the X-gene switches on
  { id: "wake", a: 0, b: W("s01", "Ama"), env: "room", cam: [C([0, 1.5, 5.4], [0, 1.4, 0], 42, -3), C([0, 1.5, 4.4], [0, 1.45, 0], 40, -4)],
    actors: [ME(0, 0, at(W("s01", "X-genin"), { expr: "dazed", headTilt: -8 }, { expr: "shock", armL: [0.5, -0.8], armR: [0.5, -0.8] }))],
    props: [card("dna", helix, 0, 1.4, -0.6, 3.0, 3.0, (lt) => lt > W("s01", "X-genin") - 0.15)],
    tags: [grn("X-GEN AKTİF ✔", W("s01", "aktifleşti"), -4)], kicks: [W("s01", "X-genin")] },
  { id: "one", a: W("s01", "Ama"), b: E("s01"), env: "room", cam: [C([0.2, 1.9, 3.2], [0, 1.85, 0], 38, 4), C([0.2, 1.9, 2.6], [0, 1.9, 0], 36, 5)],
    actors: [ME(0, 0, stand("nervous", { armR: [0.6, -0.9] }))], tags: [red("SADECE 1 GÜÇ", W("s01", "tek"), 4)] },
  // s02 power 1: teleport — vanish from the bedroom, pop up at school
  { id: "tele", a: E("s01"), b: tOkul, env: "room", cam: [C([0, 1.5, 5.0], [0, 1.4, 0], 42, 3), C([0, 1.5, 4.3], [0, 1.45, 0], 40, 4)],
    actors: [ME(0, 0, stand("grin", { armR: [0.4, -1.0] }), { hide: (t) => t > tTele + 0.25 })], props: [tele("p1", tTele + 0.15, E("s01"), 0, 0)],
    tags: [gold("#1 IŞINLANMA ⚡", tTele, -3)], counter: POW(1, S("s02")) },
  { id: "school", a: tOkul, b: E("s02"), env: "nyc", cam: [C([0, 1.6, 6.0], [0, 1.5, 0], 44, -3), C([0, 1.6, 5.2], [0, 1.55, 0], 42, -4)],
    actors: [ME(0, 0.3, stand("grin"), { hide: (t) => t < tOkul + 0.15 }), ...walkers.map(([x, z], i) => ({ o: CIVIL(i), x, z, seed: 40 + i, opts: stand(i % 2 ? "shock" : "neutral") }))],
    props: [tele("p2", tOkul, tOkul, 0, 0.3)], tags: [grn("1 SANİYE ✔", W("s02", "saniyede"), -4)], counter: POW(1, S("s02")) },
  // s03 ...but sometimes you land in the teachers' room
  { id: "wrong", a: E("s02"), b: E("s03"), env: "home", cam: [C([0, 1.5, 6.0], [0, 1.4, 0], 44, 3), C([0, 1.5, 5.0], [0, 1.45, 0], 42, 4)],
    actors: [ME(0, 0.6, at(tOda, { expr: "grin" }, { expr: "nervous" }), { hide: (t) => t < S("s03") + 0.1 }),
      ...[0, 1, 2].map((i) => ({ o: CIVIL(i + 3), x: -1.9 + i * 1.9, z: -2.4, seed: 50 + i, opts: at(tOda, { expr: "neutral" }, { expr: "shock" }) }))],
    props: [tele("p3", S("s03") + 0.1, E("s02"), 0, 0.6)], tags: [red("ÖĞRETMENLER ODASI 😱", W("s03", "öğretmenler"), 4)], counter: POW(1, S("s03")), kicks: [tOda] },
  // s04 power 2: mind reading
  { id: "mind", a: E("s03"), b: E("s04"), env: "nyc", cam: [C([0, 1.8, 6.6], [0, 1.8, 0], 46, -3), C([0, 1.8, 5.6], [0, 1.85, 0], 44, -4)],
    actors: [ME(0, 0.5, stand("grin", { armR: [0.3, -1.1] })), ...[-1.9, 1.9].map((x, i) => ({ o: CIVIL(i), x, z: -0.6, seed: 60 + i, opts: stand("neutral") }))],
    props: [card("b1", bubble("Pizza 🍕"), -1.3, 2.75, -0.5, 2.2, 1.1, (lt) => lt > W("s04", "Herkesin") - E("s03")),
      card("b2", bubble("Ödev?! 😩"), 1.3, 3.15, -0.5, 2.2, 1.1, (lt) => lt > W("s04", "düşündüğünü") - E("s03"))],
    tags: [pur("#2 ZİHİN OKUMA 🧠", W("s04", "zihin"), -3, W("s04", "Herkesin"))], counter: POW(2, S("s04")) },
  // s05 ...but the voices never stop
  { id: "noise", a: E("s04"), b: E("s05"), env: "nycNight", cam: [C([0, 1.8, 4.4], [0, 1.9, 0], 40, 3), C([0, 1.8, 3.6], [0, 1.95, 0], 38, 5)],
    actors: [ME(0, 0, (lt) => ({ mode: "stand", expr: "pained", armL: [0.15, -0.95], armR: [0.15, -0.95], tilt: 4 * Math.sin(lt * 11) }))],
    props: [...["BLA BLA", "Acıktım", "Otobüs!", "Ah ah", "Kedi 🐱", "Sınav!"].map((t, i) => card("n" + i, bubble(t), (i % 3 - 1) * 0.95, 2.45 + Math.floor(i / 3) * 0.6, -0.6 - (i % 2) * 0.3, 1.05, 0.52,
      (lt) => lt > i * 0.25, 0.04)), { key: "st", draw: stars, cw: 420, ch: 220, x: 0, y: 2.25, z: 0.2, w: 1.0, h: 0.5, dynamic: true }],
    tags: [red("SESLER SUSMUYOR ✘", W("s05", "susmuyor"), 4, undefined, 0.42)], counter: POW(2, S("s05")), kicks: [W("s05", "bağırıyor")] },
  // s06 tease: power 3 is the most dangerous — even Thanos
  { id: "tease", a: E("s05"), b: E("s06"), env: "titan", cam: [C([0, 1.4, 5.0], [0, 1.9, 0], 42, -3), C([0, 1.5, 3.4], [0, 2.0, 0], 36, -5)],
    actors: [{ o: THANOS, x: 0, z: 0, s: 1.25, seed: 50, opts: at(W("s06", "Thanos"), { expr: "grin" }, { expr: "shock" }) }],
    tags: [gold("#3 ???", W("s06", "Üçüncü") + 0.05, -4, W("s06", "yenemez"), 0.26, 1.3), red("THANOS BİLE ✘", W("s06", "yenemez"), 4)], counter: POW(3, S("s06")), kicks: [W("s06", "yenemez")] },
  // s07 CTA
  { id: "cta", a: E("s06"), b: E("s07"), env: "room", ui: "cta", cam: [C([0, 1.4, 4.8], [0, 1.3, 0], 42, -3), C([0, 1.4, 4.0], [0, 1.3, 0], 42, -4)],
    actors: [ME(0, 0, (lt) => ({ mode: "stand", expr: "grin", armR: [0.25, -1.0], tilt: 3 * Math.sin(lt * 8) }))] },
  // s08 power 3: stop time
  { id: "time", a: E("s07"), b: E("s08"), env: "nyc", cam: [C([0, 1.7, 6.6], [0, 1.6, 0], 46, 3), C([0.6, 1.7, 5.6], [0, 1.6, 0], 44, 4)],
    actors: [ME(0, 0.6, at(tSnap, { expr: "stern", armR: [0.5, -0.5] }, { expr: "grin", armR: [0.3, -1.1] })),
      ...walkers.flatMap(([x, z], i) => frozen({ o: CIVIL(i), x, z, seed: 40 + i, opts: stand(i % 2 ? "laugh" : "smile", { tilt: (i % 2 ? 1 : -1) * 6 }) }, tDon))],
    props: [{ key: "snapb", draw: burst("#9fe8ff"), cw: 500, ch: 500, x: 0.4, y: 1.9, z: 0.8, w: 1.0, h: 1.0, dynamic: true, anim: (lt) => ({ on: lt > tSnap - E("s07") && lt < tSnap - E("s07") + 0.6 }) },
      { key: "ball", draw: ball, cw: 300, ch: 300, x: 1.6, y: 2.0, z: -1.0, w: 0.45, h: 0.45, dynamic: true, anim: (lt) => { const t = E("s07") + lt; return { y: t < tDon ? 2.6 - ((lt * 1.6) % 2) : 1.9 }; } }],
    tags: [{ text: "#3 ZAMANI DURDURMAK ⏸", color: "gold", at: W("s08", "zamanı"), rot: -3, until: tDon }, { text: "❄ DONDU", color: "grey", at: tDon, rot: 3, y: 0.3 }],
    counter: POW(3, S("s08")), kicks: [tSnap] },
  // s09 ...but you keep getting older
  { id: "old", a: E("s08"), b: E("s09"), env: "nyc", cam: [C([0, 1.9, 4.2], [0, 1.9, 0.6], 40, -3), C([0, 1.9, 3.4], [0, 1.95, 0.6], 38, -4)],
    actors: [...[ME(0, 0.6, stand("smile"), { hide: (t) => t >= tOld })], { ...ME(0, 0.6, stand("dazed", { tilt: 8 })), o: YOU_OLD, hide: (t) => t < tOld },
      ...walkers.map(([x, z], i) => ({ o: CIVIL(i), x, z, seed: 40 + i, fade: () => 0.75, opts: stand(i % 2 ? "laugh" : "smile", { tilt: (i % 2 ? 1 : -1) * 6 }) }))],
    props: [{ key: "op", draw: puff, cw: 600, ch: 600, x: 0, y: 0.6, z: 0.8, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > tOld - E("s08") && lt < tOld - E("s08") + 0.7 }) }],
    tags: [red("+60 YAŞ 👴", tOld + 0.1, 4, undefined, 0.3, 1.2)], counter: POW(3, S("s09")), kicks: [tOld] },
  // s10 outro: which one?
  { id: "outro", a: E("s09"), b: tl.total + 1, env: "room", ui: "outro", cam: [C([0, 1.5, 6.0], [0, 1.6, 0], 46, -3), C([0, 1.45, 5.2], [0, 1.6, 0], 46, -4)],
    actors: [ME(0, 0, stand("grin", { armR: [0.5, -0.8] }))],
    props: [["1 ⚡", "#e8b93a", -1.3], ["2 🧠", "#7a3ac4", 0], ["3 ⏸", "#2a8ac4", 1.3]].map(([t, c, x], i) =>
      ({ key: "o" + i, draw: label(t as string, c as string, "#ffffff", 70), cw: 300, ch: 140, x: x as number, y: 2.5 + (i === 1 ? 0.2 : 0), z: -0.3, w: 0.9, h: 0.42,
        anim: (lt: number) => ({ on: lt > 0.2 + i * 0.25, y: 2.5 + (i === 1 ? 0.2 : 0) + 0.05 * Math.sin(lt * 4 + i) }) })) },
];

export const XGEN: Video = {
  shots: SHOTS, tl, flashAt: [W("s01", "X-genin"), E("s07"), tSnap],
  ui: {
    follow: true,
    cta: { sub: W("s07", "takip") - 0.1, like: W("s07", "like"), share: W("s07", "arkadaşına"), shareLabel: "MUTANT ARKADAŞ" },
    outro: { card: W("s10", "Yorumlara") - 0.1, typed: "3! ama yaşlanmasam 😅", typeAt: W("s10", "Yorumlara") + 0.2, likesAt: W("s10", "takip"),
      sub: W("s10", "takip") - 0.2, subPress: W("s10", "edenlerin"), video: W("s10", "video") },
  },
};
