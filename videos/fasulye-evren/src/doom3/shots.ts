// "Doomsday — Bölüm 3": Doom judges the Avengers and takes them down one by one; Thanos arrives at the end.
// Shot times come from the word timings (timeline.json), so re-recording the voice keeps every cut in sync.
import { FrontOpts, Pen, fxBurst } from "../toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter } from "../types";
import { DOOM, IRON, THOR, HAWK, CAP, CAP_BROKEN, THANOS, CIVIL } from "../heroes";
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
/** a hero that gets frozen to a grey "statue" at t0 */
const fall = (t0: number, a: ActorDef, after: Partial<FrontOpts> = {}): ActorDef[] => [
  { ...a, hide: (t) => t >= t0 },
  { ...a, hide: (t) => t < t0, fade: () => 0.55, opts: () => ({ mode: "stand", expr: "dazed", tilt: -10, ...after }) },
];
const statue = (a: ActorDef): ActorDef => ({ ...a, fade: () => 0.5, opts: () => ({ mode: "stand", expr: "dazed", tilt: -8 }) });

// ---------------- effect cards ----------------
/** jagged green energy bolt drawn left -> right across the card, grows in over 0.15 s */
const bolt = (col: string) => (p: Pen, lt: number) => {
  const k = Math.min(1, lt / 0.15), pts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) pts.push([20 + i * 68 * k, 60 + (i % 2 ? -1 : 1) * (14 + 18 * Math.abs(Math.sin(i * 1.7 + lt * 30)))]);
  p.stroke(pts, 30, "#0d0b10"); p.stroke(pts, 20, col); p.stroke(pts, 7, "#ffffff");
};
/** vertical lightning from the top of the card */
const lightning = (p: Pen, lt: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) pts.push([150 + (i % 2 ? -1 : 1) * (30 + 25 * Math.abs(Math.sin(i * 2.3 + lt * 25))), i * 95]);
  p.stroke(pts, 30, "#0d0b10"); p.stroke(pts, 20, "#7ad8ff"); p.stroke(pts, 7, "#ffffff");
};
const arrow = (p: Pen) => {
  p.stroke([[20, 50], [330, 50]], 10, "#3a2a20");
  p.poly([[330, 28], [395, 50], [330, 72]], "#8e4fd8", 6);
  p.poly([[20, 50], [60, 22], [70, 50], [60, 78]], "#e8e0f0", 5);
};
const halo = (p: Pen, lt: number) => { // green telekinetic grip around the arrow
  for (let i = 0; i < 3; i++) { const r = 60 + ((lt * 120 + i * 40) % 120); p.g.globalAlpha = Math.max(0, 1 - r / 190); p.arc(200, 200, r, r * 0.7, 0, 360, 10, "#5aff9a"); }
  p.g.globalAlpha = 1;
};
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const portal = (p: Pen, lt: number) => { // purple swirl in the sky
  const k = Math.min(1, lt / 0.8);
  for (let i = 0; i < 6; i++) { const r = (40 + i * 38) * k; p.arc(300, 300, r, r * 0.8, lt * 90 + i * 40, lt * 90 + i * 40 + 260, 16 - i * 1.5, i % 2 ? "#b070ff" : "#e0b0ff"); }
  p.ell(300, 300, 34 * k, 28 * k, "#1a0630", 6);
};

// ---------------- helpers ----------------
const g = (text: string, at: number, rot = -4, until?: number, y?: number): Tag => ({ text, color: "green", at, rot, until, y });
const r = (text: string, at: number, rot = 4, until?: number, y?: number): Tag => ({ text, color: "red", at, rot, until, y });
const gold = (text: string, at: number, rot = -3, until?: number, y?: number): Tag => ({ text, color: "gold", at, rot, until, y });
const pur = (text: string, at: number, rot = -3, until?: number, size?: number, y?: number): Tag => ({ text, color: "purple", at, rot, until, size, y });
const AV = (from: number, steps: [number, number][], at: number): Counter => ({ label: "KALAN AVENGER", from, steps, at, unit: "" });
const machineSpin = (G: any, lt: number) => { const m = G?.getObjectByName("machine"); if (m) { m.rotation.z = lt * 0.4; const c = m.getObjectByName("core"); if (c) c.material.opacity = 0.45 + 0.15 * Math.sin(lt * 6); } };
const machineFlicker = (G: any, lt: number) => { const m = G?.getObjectByName("machine"); if (m) { m.rotation.z = lt * 0.4; const c = m.getObjectByName("core"); if (c) c.material.opacity = Math.sin(lt * 23) > 0.2 ? 0.6 : 0.08; } };

// cast at their marks in the courtyard (Doom left/centre, Avengers on the right)
const doomAt = (x: number, z: number, opts: ActorDef["opts"], extra: Partial<ActorDef> = {}): ActorDef => ({ o: DOOM, x, z, seed: 31, opts, ...extra });
const ironA: ActorDef = { o: IRON, x: 1.0, z: 0.1, seed: 12, mirror: true, opts: stand("stern") };
const thorA: ActorDef = { o: THOR, x: 2.1, z: -0.3, seed: 11, mirror: true, opts: stand("stern") };
const hawkA: ActorDef = { o: HAWK, x: 3.1, z: -0.6, seed: 14, mirror: true, opts: stand("stern") };
const capA: ActorDef = { o: CAP, x: 0.2, z: -0.9, seed: 13, mirror: true, opts: stand("stern") };

const t01 = W("s01", "yok");
const SHOTS: Shot[] = [
  // s01 hook: Doom in front of four grey Avengers, counter 4 -> 0
  { id: "hook", a: 0, b: W("s01", "Ve"), env: "latveria", envAnim: machineSpin,
    cam: [C([0, 1.2, 6.6], [0.6, 1.4, 0], 44, -4), C([0, 1.15, 5.4], [0.6, 1.45, 0], 42, -5)],
    actors: [doomAt(-1.0, 0.6, stand("stern", { armR: [0.6, -0.3] })),
      ...fall(t01, { ...capA, x: 0.4, z: -1.2 }), ...fall(t01 + 0.1, { ...ironA, x: 1.3, z: -0.8 }), ...fall(t01 + 0.2, { ...thorA, x: 2.2, z: -1.2 }), ...fall(t01 + 0.3, { ...hawkA, x: 3.0, z: -1.6 })],
    props: [{ key: "hookBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 1.6, y: 0.4, z: -0.9, w: 3.2, h: 3.2, dynamic: true, anim: (lt) => ({ on: lt > t01 && lt < t01 + 0.5 }) }],
    tags: [pur("DOOMSDAY • BÖLÜM 3", 0.15, -3, W("s01", "teker"), 0.9)],
    counter: AV(4, [[t01, 3], [t01 + 0.1, 2], [t01 + 0.2, 1], [t01 + 0.3, 0]], W("s01", "teker")), kicks: [t01] },
  { id: "hook2", a: W("s01", "Ve"), b: E("s01"), env: "latveria", envAnim: machineSpin,
    cam: [C([-0.3, 1.6, 2.6], [-0.3, 1.45, 0], 36, 4), C([-0.3, 1.6, 1.9], [-0.3, 1.5, 0], 34, 5)],
    actors: [doomAt(0, 0, stand("stern"))],
    tags: [gold("HAKLI MIYDI?", W("s01", "haklıydı"), -4)], kicks: [W("s01", "haklıydı")] },
  // s02 recap: Doom on the throne, the machine humming
  { id: "recap", a: E("s01"), b: E("s02"), env: "latveria", envAnim: machineSpin,
    cam: [C([-1.4, 2.1, -3.6], [-0.6, 1.9, -8.5], 46, 3), C([-0.3, 1.35, -5.7], [-0.1, 1.2, -8], 40, 4)],
    actors: [doomAt(0, -7.9, () => ({ mode: "sit", expr: "stern" }), { y: 0.55 })],
    tags: [{ text: "GEÇEN BÖLÜM", color: "grey", at: S("s02") + 0.1, rot: -3, until: W("s02", "Incursion") }, g("INCURSION DURDU ✔", W("s02", "durdurdu"), -4, W("s02", "lordu")), gold("EVRENİN LORDU 👑", W("s02", "lordu"), 3)] },
  // s03 the Avengers walk in
  { id: "arrive", a: E("s02"), b: W("s03", "Özgürlük"), env: "latveria", envAnim: machineSpin,
    cam: [C([0.6, 1.5, 7.4], [1.2, 1.3, 0], 46, -3), C([0.6, 1.45, 6.4], [1.2, 1.3, 0], 46, -4)],
    actors: [capA, ironA, thorA, hawkA].map((A, i) => ({ ...A, mirror: false, opts: (lt: number) => ({ mode: "stroll" as const, phase: lt * 2.2 + i * 0.25, expr: "stern" as const }),
      move: (lt: number): [number, number] => [A.x - 3.4 + Math.min(lt, 1.6) * 2.1, A.z + 0.6] })),
    tags: [r("KRAL İSTEMİYORUZ", W("s03", "istemedi"), -4)] },
  { id: "target", a: W("s03", "Özgürlük"), b: E("s03"), env: "latveria", envAnim: machineSpin,
    cam: [C([2.6, 1.6, 4.6], [-3.5, 2.6, -8], 50, 3), C([2.2, 1.7, 3.4], [-4.5, 3.2, -9], 50, 4)],
    actors: [{ ...capA, x: 1.4, z: 0.2, mirror: true, opts: stand("stern", { armL: [-0.9, -0.5] }) }, { ...ironA, x: 2.4, z: -0.1, mirror: true, opts: stand("stern", { armR: [-0.9, -0.4] }) }],
    tags: [gold("HEDEF: MAKİNE 🎯", W("s03", "makinesini"), -4)] },
  // s04 the threat: the machine flickers, then the city panics
  { id: "machine", a: E("s03"), b: W("s04", "Milyonlarca"), env: "latveria", envAnim: machineFlicker,
    cam: [C([-4.2, 3.2, -3.2], [-7.5, 4.4, -10.2], 44, -3), C([-5.0, 3.6, -5.3], [-7.5, 4.4, -10.2], 42, -5)], actors: [],
    tags: [r("MAKİNE DURURSA → ÇÖKÜŞ", W("s04", "durursa"), -3)] },
  { id: "city", a: W("s04", "Milyonlarca"), b: E("s04"), env: "sokovia",
    cam: [C([0, 1.6, 6.0], [0, 2.4, -10], 46, 3), C([0, 1.5, 5.0], [0, 2.8, -10], 46, 5)],
    actors: [0, 1, 2, 3].map((i) => ({ o: CIVIL(i), x: -1.8 + i * 1.2, z: -0.4 * (i % 2), seed: 40 + i, opts: stand(i % 2 ? "shock" : "nervous", { headTilt: -6 }) })),
    tags: [r("MİLYONLARCA HAYAT ✘", W("s04", "Milyonlarca") + 0.2, 4)], kicks: [W("s04", "yok")] },
  // s05 Doom accuses
  { id: "accuse", a: E("s04"), b: W("s05", "Özgürlüğünüz"), env: "latveria", envAnim: machineSpin,
    cam: [C([-0.4, 1.4, 3.4], [0, 1.6, 0], 40, -4), C([-0.4, 1.5, 2.6], [0, 1.7, 0], 38, -5)],
    actors: [doomAt(0, 0, stand("stern", { armR: [0.95, -0.15] }))] },
  { id: "accuse2", a: W("s05", "Özgürlüğünüz"), b: E("s05"), env: "latveria", envAnim: machineSpin,
    cam: [C([-1.2, 1.6, 4.8], [1.4, 1.3, -0.4], 46, 3), C([-1.0, 1.6, 4.0], [1.4, 1.3, -0.4], 44, 4)],
    actors: [doomAt(-1.6, 0.8, stand("stern", { armR: [0.95, -0.15] })), { ...capA, x: 0.4, z: -0.2, opts: stand("nervous") }, { ...ironA, x: 1.4, z: -0.4, opts: stand("nervous") },
      { ...thorA, x: 2.4, z: -0.7, opts: stand("stern") }, { ...hawkA, x: 3.3, z: -1.0, opts: stand("nervous") }],
    tags: [pur("ÖZGÜRLÜK > HAYATLAR?", W("s05", "değerli"), -3)] },
  // s06 Iron Man
  { id: "iron", a: E("s05"), b: E("s06"), env: "latveria", envAnim: machineSpin,
    cam: [C([0, 1.5, 5.6], [0, 1.3, 0], 44, -3), C([0, 1.45, 4.6], [0, 1.3, 0], 42, -5)],
    actors: [doomAt(-1.2, 0, at(W("s06", "Doom"), { expr: "neutral" }, { expr: "stern", armR: [0.95, -0.1] })),
      ...fall(W("s06", "kapattı"), { ...ironA, x: 1.2, z: 0, opts: stand("stern", { armR: [0.95, -0.15] }) }, { tilt: -14 })],
    props: [{ key: "repulsor", draw: bolt("#ffe28a"), cw: 1000, ch: 120, x: 0, y: 1.55, z: 0.05, w: 2.0, h: 0.24, dynamic: true, anim: (lt) => ({ on: lt > W("s06", "saldırdı") - E("s05") && lt < W("s06", "Doom") - E("s05") }) },
      { key: "doomBolt1", draw: bolt("#5aff9a"), cw: 1000, ch: 120, x: 0, y: 1.6, z: 0.05, w: 2.2, h: 0.28, dynamic: true, anim: (lt) => ({ on: lt > W("s06", "hamlede") - E("s05") && lt < W("s06", "kapattı") - E("s05") + 0.3 }) },
      { key: "ironBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 1.2, y: 0.5, z: 0.1, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > W("s06", "kapattı") - E("s05") && lt < W("s06", "kapattı") - E("s05") + 0.5 }) }],
    tags: [r("IRON MAN ✘", W("s06", "kapattı") + 0.1, 4)], counter: AV(4, [[W("s06", "kapattı"), 3]], S("s06")), kicks: [W("s06", "kapattı")] },
  // s07 Thor: the lightning comes back to him
  { id: "thor", a: E("s06"), b: E("s07"), env: "latveria", envAnim: machineSpin,
    cam: [C([0, 1.6, 5.8], [0, 1.6, 0], 46, 3), C([0, 1.7, 4.8], [0, 1.7, 0], 44, 5)],
    actors: [doomAt(-1.2, 0, at(W("s07", "Doom"), { expr: "neutral" }, { expr: "stern", armR: [0.2, -1.0] })),
      ...fall(W("s07", "gönderdi"), { ...thorA, x: 1.2, z: 0, opts: stand("stern", { armR: [0.3, -1.0] }) }, { tilt: 12 })],
    props: [{ key: "lightning1", draw: lightning, cw: 300, ch: 950, x: 1.4, y: 2.2, z: -0.1, w: 0.7, h: 2.2, dynamic: true, anim: (lt) => ({ on: lt > W("s07", "çağırdı") - E("s06") && lt < W("s07", "Doom") - E("s06") }) },
      { key: "lightning2", draw: lightning, cw: 300, ch: 950, x: -1.0, y: 2.2, z: -0.1, w: 0.7, h: 2.2, dynamic: true, anim: (lt) => ({ on: lt > W("s07", "Doom") - E("s06") && lt < W("s07", "geri") - E("s06") }) },
      { key: "doomBolt2", draw: bolt("#7ad8ff"), cw: 1000, ch: 120, x: 0, y: 1.6, z: 0.05, w: 2.2, h: 0.28, dynamic: true, anim: (lt) => ({ on: lt > W("s07", "geri") - E("s06") && lt < W("s07", "gönderdi") - E("s06") + 0.3 }) },
      { key: "thorBurst", draw: burst("#7ad8ff"), cw: 500, ch: 500, x: 1.2, y: 0.5, z: 0.1, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > W("s07", "gönderdi") - E("s06") && lt < W("s07", "gönderdi") - E("s06") + 0.5 }) }],
    tags: [r("THOR ✘", W("s07", "gönderdi") + 0.1, -4)], counter: AV(3, [[W("s07", "gönderdi"), 2]], S("s07")), kicks: [W("s07", "çağırdı"), W("s07", "gönderdi")] },
  // s08 Hawkeye: the arrow freezes in mid-air
  { id: "hawk", a: E("s07"), b: E("s08"), env: "latveria", envAnim: machineSpin,
    cam: [C([0.1, 1.5, 5.2], [0.05, 1.4, 0], 48, -4), C([0.05, 1.5, 4.4], [0.05, 1.4, 0], 46, -5)],
    actors: [doomAt(-1.3, 0, at(W("s08", "Doom"), { expr: "neutral" }, { expr: "stern", armR: [0.9, -0.4] })),
      ...fall(E("s08") - 0.45, { ...hawkA, x: 1.4, z: 0, opts: at(W("s08", "durdurdu"), { expr: "stern" }, { expr: "shock" }) }, { tilt: -12 })],
    props: [{ key: "arrow", draw: arrow, cw: 400, ch: 100, x: 0.9, y: 1.45, z: 0.1, w: 0.8, h: 0.2, anim: (lt) => {
        const t0 = W("s08", "fırlattı") - E("s07"), t1 = W("s08", "havada") - E("s07");
        return { on: lt > t0, x: 0.9 - Math.min(lt - t0, t1 - t0) / Math.max(0.2, t1 - t0) * 1.0 }; } },
      { key: "halo", draw: halo, cw: 400, ch: 400, x: -0.1, y: 1.15, z: 0.12, w: 0.9, h: 0.9, dynamic: true, anim: (lt) => ({ on: lt > W("s08", "havada") - E("s07") }) },
      { key: "hawkBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 1.4, y: 0.5, z: 0.1, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > E("s08") - 0.45 - E("s07") && lt < E("s08") + 0.05 - E("s07") }) }],
    tags: [g("HAVADA DURDU", W("s08", "durdurdu"), -3, E("s08") - 0.45), r("HAWKEYE ✘", E("s08") - 0.4, 4)], counter: AV(2, [[E("s08") - 0.45, 1]], S("s08")), kicks: [E("s08") - 0.45] },
  // s09 Captain America, last one standing
  { id: "cap", a: E("s08"), b: E("s09"), env: "latveria", envAnim: machineSpin,
    cam: [C([1.6, 1.0, 3.6], [1.0, 1.5, 0], 40, 4), C([1.3, 1.05, 2.8], [1.0, 1.55, 0], 38, 5)],
    actors: [{ ...capA, o: CAP_BROKEN, x: 1.0, z: 0, opts: stand("stern", { armL: [0.55, -0.05] }) }, doomAt(-1.6, -0.6, stand("stern"))],
    tags: [gold("SON AVENGER", W("s09", "Captain"), -3, W("s09", "Kalkanı")), g("GERİ ADIM YOK ✔", W("s09", "atmadı"), -4)], counter: AV(1, [], S("s09")) },
  // s10 CTA: Doom charging the last blow
  { id: "cta", a: E("s09"), b: E("s10"), env: "latveria", ui: "cta", envAnim: machineSpin,
    cam: [C([0, 1.3, 4.8], [0, 1.2, 0], 40, -3), C([0, 1.25, 4.0], [0, 1.2, 0], 40, -4)],
    actors: [doomAt(0, 0, (lt) => ({ mode: "stand", expr: "stern", armR: [0.25, -1.0], tilt: 3 * Math.sin(lt * 9) }))],
    props: [{ key: "charge", draw: halo, cw: 400, ch: 400, x: 0.35, y: 2.0, z: 0.1, w: 1.0, h: 1.0, dynamic: true }] },
  // s11 the last blow
  { id: "lastblow", a: E("s10"), b: W("s11", "Avengerlar"), env: "latveria", envAnim: machineSpin,
    cam: [C([0, 1.6, 5.0], [0, 1.3, 0], 44, 4), C([0, 1.55, 4.2], [0, 1.3, 0], 42, 6)],
    actors: [doomAt(-1.2, 0, stand("stern", { armR: [0.95, -0.1] })), ...fall(W("s11", "vurdu"), { ...capA, o: CAP_BROKEN, x: 1.2, z: 0, opts: stand("stern", { armL: [0.55, -0.05] }) }, { tilt: -14 })],
    props: [{ key: "doomBolt3", draw: bolt("#5aff9a"), cw: 1000, ch: 120, x: 0, y: 1.6, z: 0.05, w: 2.2, h: 0.28, dynamic: true, anim: (lt) => ({ on: lt < W("s11", "vurdu") - E("s10") + 0.3 }) },
      { key: "capBurst", draw: burst("#5aff9a"), cw: 500, ch: 500, x: 1.2, y: 0.5, z: 0.1, w: 2.6, h: 2.6, dynamic: true, anim: (lt) => ({ on: lt > W("s11", "vurdu") - E("s10") && lt < W("s11", "vurdu") - E("s10") + 0.5 }) }],
    tags: [r("CAPTAIN AMERICA ✘", W("s11", "vurdu") + 0.1, 4)], counter: AV(1, [[W("s11", "vurdu"), 0]], S("s11")), kicks: [W("s11", "vurdu")] },
  { id: "gone", a: W("s11", "Avengerlar"), b: E("s11"), env: "latveria", envAnim: machineSpin,
    cam: [C([0, 2.6, 7.6], [0.8, 1.0, 0], 46, -3), C([0, 2.4, 6.6], [0.8, 1.0, 0], 46, -4)],
    actors: [doomAt(-1.2, 0.6, stand("stern")), statue({ ...capA, x: 0.4, z: -0.6 }), statue({ ...ironA, x: 1.3, z: -0.9 }), statue({ ...thorA, x: 2.2, z: -1.2 }), statue({ ...hawkA, x: 3.0, z: -1.5 })],
    tags: [r("AVENGERS ✘", W("s11", "yoktu"), -4)], counter: AV(0, [], W("s11", "Avengerlar")) },
  // s12 twist: purple sky, Thanos
  { id: "purple", a: E("s11"), b: W("s12", "Thanos"), env: "latveriaPurple", envAnim: machineSpin,
    cam: [C([0, 1.0, 5.0], [0, 1.6, 0], 44, 3), C([0, 0.9, 4.4], [0, 5.0, -8], 50, 5)],
    actors: [doomAt(0, 0, stand("shock", { headTilt: -8 }))],
    props: [{ key: "portal", draw: portal, cw: 600, ch: 600, x: 0, y: 5.2, z: -6, w: 6, h: 6, dynamic: true, anim: (lt) => ({ on: lt > W("s12", "mora") - E("s11") - 0.2 }) }],
    tags: [pur("GÖKYÜZÜ MOR?!", W("s12", "mora"), -4)] },
  { id: "thanos", a: W("s12", "Thanos"), b: E("s12"), env: "latveriaPurple", envAnim: machineSpin,
    cam: [C([0, 1.9, 4.4], [0, 2.0, 0], 40, -4), C([0, 1.95, 3.6], [0, 2.05, 0], 38, -5)],
    actors: [{ o: THANOS, x: 0, z: 0, s: 1.35, seed: 50, opts: stand("grin", { armR: [0.5, -0.7] }) }],
    tags: [pur("THANOS", W("s12", "Thanos") + 0.05, -4, undefined, 1.4)], kicks: [W("s12", "Thanos")] },
  // s13 outro: face-off
  { id: "outro", a: E("s12"), b: tl.total + 1, env: "latveriaPurple", ui: "outro", envAnim: machineSpin,
    cam: [C([0, 1.4, 6.2], [0, 1.6, 0], 46, -3), C([0, 1.35, 5.4], [0, 1.6, 0], 46, -4)],
    actors: [doomAt(-1.3, 0, stand("stern", { armR: [0.7, -0.4] })), { o: THANOS, x: 1.4, z: -0.2, s: 1.3, seed: 50, mirror: true, opts: stand("grin") }],
    tags: [gold("BÖLÜM 4 • BU AKŞAM 20.30", W("s13", "video") + 0.6, -3, undefined, 0.58)] },
];

export const DOOM3: Video = {
  shots: SHOTS, tl, flashAt: [E("s01"), E("s10"), W("s12", "Thanos")],
  ui: {
    follow: true,
    cta: { sub: W("s10", "takip") - 0.1, like: W("s10", "like"), share: W("s10", "arkadaşına"), shareLabel: "MARVEL FANI" },
    outro: { card: W("s13", "Yorumlara") - 0.1, typed: "Doom kazanır, kesin 😤", typeAt: W("s13", "Yorumlara") + 0.2, likesAt: W("s13", "takip"),
      sub: W("s13", "takip") - 0.2, subPress: W("s13", "edenlerin"), video: W("s13", "video") },
  },
};
