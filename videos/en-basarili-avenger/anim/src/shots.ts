// Shot plan: times in seconds (from timeline.json word times). Each shot: place, camera move, actors, props, overlays.
import { Env } from "./world";
import { Outfit, FrontOpts, Pen } from "./toon";
import { CAP, IRON, THOR, HAWK, THANOS, HELA, ULTRON, BUCKY, CIVIL, brokenShield } from "./heroes";
import { fxBurst, fxPuff, fxStars } from "./toon";

export type V3 = [number, number, number];
export type CamKey = { pos: V3; look: V3; fov: number; roll?: number };
export type ActorDef = { o: Outfit; x: number; z: number; y?: number; s?: number; mirror?: boolean; seed: number;
  opts?: (lt: number, t: number) => FrontOpts; move?: (lt: number) => [number, number]; hide?: (t: number) => boolean; fade?: (t: number) => number };
export type PropDef = { key: string; draw: (p: Pen, lt: number) => void; cw: number; ch: number; x: number; y: number; z: number; w: number; h: number;
  anim?: (lt: number) => { x?: number; y?: number; z?: number; s?: number; on?: boolean }; dynamic?: boolean };
export type Tag = { text: string; color: "green" | "red" | "grey" | "gold"; at: number; until?: number; y?: number; rot?: number; size?: number };
export type Counter = { label: string; from: number; steps: [number, number][]; color?: "red" | "green"; at: number };
export type Shot = { id: string; a: number; b: number; env: Env; cam: [CamKey, CamKey]; actors: ActorDef[]; props?: PropDef[];
  tags?: Tag[]; counter?: Counter; kicks?: number[]; ui?: "cta" | "outro" | "tease" };

const stand = (expr: FrontOpts["expr"], extra: Partial<FrontOpts> = {}) => (): FrontOpts => ({ mode: "stand", expr, ...extra });
const at = (t0: number, before: Partial<FrontOpts>, after: Partial<FrontOpts>, base: Partial<FrontOpts> = { mode: "stand" }) =>
  (_lt: number, t: number): FrontOpts => ({ ...base, ...(t < t0 ? before : after) } as FrontOpts);
const C = (pos: V3, look: V3, fov = 38, roll = 0): CamKey => ({ pos, look, fov, roll });

const shield = (p: Pen) => brokenShield(p);
const burst = (col: string) => (p: Pen, lt: number) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230);
const arrow = (p: Pen) => {
  p.line([[20, 60], [440, 60]], "#3a2a22", 8); p.poly([[440, 40], [490, 60], [440, 80]], "#8e4fd8", 6);
  p.poly([[20, 60], [-10, 36], [40, 60], [-10, 84]], "#e8e0f0", 4);
};
const snapFx = (p: Pen, lt: number) => { fxPuff(p, (lt * 1.4) % 1); };
const stars = (p: Pen, lt: number) => fxStars(p, lt % 1);
const fireFx = (p: Pen, lt: number) => {
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 90, h = 160 + 60 * Math.sin(lt * 9 + i * 2);
    p.poly([[x - 40, 300], [x - 10, 300 - h * 0.6], [x, 300 - h], [x + 14, 300 - h * 0.55], [x + 40, 300]], "#ff8a2a", 6);
    p.poly([[x - 22, 300], [x, 300 - h * 0.5], [x + 22, 300]], "#ffd84a", 0);
  }
};
const dust = (p: Pen, lt: number) => { // a person turning to dust
  for (let i = 0; i < 14; i++) { const k = (lt * 0.8 + i / 14) % 1; p.ell(300 + k * 260 + Math.sin(i) * 30, 500 - k * 220 + i * 18, 14 * (1 - k), 10 * (1 - k), "#8a6a4a", 0); }
};
const cardPhone = (p: Pen) => { // "comment" phone card
  p.poly([[40, 20], [560, 20], [560, 980], [40, 980]], "#1d1b26", 14);
  p.poly([[70, 60], [530, 60], [530, 940], [70, 940]], "#f4f2f8", 0);
};

export const SHOTS: Shot[] = [
  // ---- s01 hook ----
  { id: "hook_wide", a: 0, b: 2.3, env: "hq", cam: [C([0, 5.6, 6.6], [0, 0.7, 0.8], 44, -4), C([0, 4.4, 5.4], [0, 0.8, 0.8], 44, -2)],
    actors: [
      { o: THOR, x: -2.2, z: 0.8, seed: 1, opts: stand("stern") }, { o: IRON, x: -0.8, z: 2.4, seed: 2, opts: stand("smile") },
      { o: CAP, x: 1.0, z: 2.4, seed: 3, opts: stand("neutral") }, { o: HAWK, x: 2.4, z: 0.6, seed: 4, opts: stand("neutral", { armL: [0.5, 0.1] }) }] },
  { id: "hook_line", a: 2.3, b: 5.45, env: "hq", cam: [C([0, 1.5, 6.4], [0, 1.2, 0], 36, 3), C([0, 1.45, 5.4], [0, 1.2, 0], 36, 4)],
    actors: [
      { o: THOR, x: -1.4, z: 0.6, seed: 1, opts: stand("grin", { armR: [0.55, -0.6] }) }, { o: IRON, x: 0, z: 0.8, seed: 2, opts: stand("smile") },
      { o: CAP, x: 1.4, z: 0.6, seed: 3, opts: stand("smile") },
      { o: HAWK, x: 3.2, z: -3.5, seed: 4, opts: at(3.1, { expr: "neutral", armL: [0.5, 0.1] }, { expr: "nervous", armL: [0.5, 0.1], look: -1 }) }] },
  // ---- s02 thor ----
  { id: "thor_cu", a: 5.45, b: 6.65, env: "hq", cam: [C([0.4, 1.7, 3.2], [0, 1.5, 0], 34, -4), C([0.3, 1.65, 2.6], [0, 1.5, 0], 34, -4)],
    actors: [{ o: THOR, x: 0, z: 0, seed: 1, opts: stand("grin", { armR: [0.55, -0.7] }) }],
    tags: [{ text: "THOR?", color: "gold", at: 5.9, rot: -4 }], counter: { label: "THOR KAZANMA ORANI", from: 100, steps: [], at: 6.45 } },
  { id: "thor_hela", a: 6.65, b: 8.25, env: "asgard", cam: [C([0, 1.5, 6], [0, 1.2, 0], 38, 4), C([0, 1.4, 5.2], [0, 1.2, 0], 38, 4.5)],
    actors: [{ o: THOR, x: -1.2, z: 0, seed: 1, opts: at(7.71, { expr: "stern", armR: [0.55, -0.6] }, { expr: "dazed", tilt: -14 }) },
      { o: HELA, x: 1.3, z: 0, seed: 5, mirror: true, opts: at(7.71, { expr: "stern" }, { expr: "smile", armR: [0.6, -0.2] }) }],
    props: [{ key: "stars", draw: stars, cw: 420, ch: 220, x: -1.25, y: 2.25, z: 0.1, w: 1.0, h: 0.5, dynamic: true, anim: (lt) => ({ on: lt > 1.1 }) }],
    tags: [{ text: "HELA ✘", color: "red", at: 7.71, rot: 4 }], counter: { label: "THOR KAZANMA ORANI", from: 100, steps: [[7.75, 75]], at: 6.65 }, kicks: [7.71] },
  { id: "thor_asgard", a: 8.25, b: 9.35, env: "asgardFire", cam: [C([0, 1.6, 5.5], [0, 1.6, -4], 40, -4), C([0, 1.5, 4.8], [0, 1.6, -4], 40, -4.5)],
    actors: [{ o: THOR, x: 0, z: 0.5, seed: 1, opts: stand("shock") }],
    props: [{ key: "fire", draw: fireFx, cw: 500, ch: 320, x: 0, y: 0.1, z: -6, w: 9, h: 5.6, dynamic: true }],
    tags: [{ text: "ASGARD ✘", color: "red", at: 8.73, rot: -4 }], counter: { label: "THOR KAZANMA ORANI", from: 75, steps: [[8.78, 50]], at: 8.25 } },
  { id: "thor_wakanda", a: 9.35, b: 13.12, env: "wakanda", cam: [C([1.2, 1.5, 6.2], [0, 1.3, 0], 38, 4), C([0.8, 1.45, 5.0], [0, 1.3, 0], 38, 4.5)],
    actors: [{ o: THANOS, x: -1.2, z: 0, seed: 6, s: 1.18, opts: at(10.45, { expr: "smile", armR: [0.55, 0.1] }, { expr: "smile", armR: [0.6, -0.55] }) },
      { o: THOR, x: 1.3, z: 0.3, seed: 1, mirror: true, opts: at(10.15, { expr: "grin", armR: [0.6, -0.2] }, { expr: "shock", armR: [0.6, -0.2] }) },
      { o: CIVIL(0), x: 3.4, z: -3, seed: 11, opts: stand("nervous"), hide: (t) => t > 11.3 }, { o: CIVIL(1), x: -3.6, z: -3.2, seed: 12, opts: stand("nervous"), hide: (t) => t > 11.4 }],
    props: [{ key: "dust1", draw: dust, cw: 600, ch: 700, x: 3.4, y: 0, z: -3, w: 2.2, h: 2.6, dynamic: true, anim: (lt) => ({ on: lt > 1.4 }) },
      { key: "dust2", draw: dust, cw: 600, ch: 700, x: -3.6, y: 0, z: -3.2, w: 2.2, h: 2.6, dynamic: true, anim: (lt) => ({ on: lt > 1.5 }) },
      { key: "snap", draw: burst("#fff3b0"), cw: 500, ch: 500, x: -0.45, y: 1.75, z: 0.2, w: 0.9, h: 0.9, dynamic: true, anim: (lt) => ({ on: lt > 1.12 && lt < 1.7 }) }],
    tags: [{ text: "WAKANDA ✘", color: "red", at: 10.15, rot: 3 }], counter: { label: "THOR KAZANMA ORANI", from: 50, steps: [[10.5, 33]], at: 9.35 }, kicks: [10.5] },
  // ---- s03 iron man ----
  { id: "iron_ultron", a: 13.12, b: 15.25, env: "hq", cam: [C([0, 1.5, 6], [0, 1.2, 0], 36, -4), C([0, 1.45, 5.0], [0, 1.2, 0], 36, -4.5)],
    actors: [{ o: IRON, x: -1.1, z: 0, seed: 2, opts: at(14.1, { expr: "grin", armR: [0.55, -0.5] }, { expr: "nervous", look: 1 }) },
      { o: ULTRON, x: 1.2, z: 0, seed: 7, mirror: true, hide: (t) => t < 14.06, opts: stand("grin", { armR: [0.6, -0.5] }) }],
    props: [{ key: "pop", draw: burst("#d9f6ff"), cw: 500, ch: 500, x: 1.2, y: 1.1, z: -0.1, w: 2.4, h: 2.4, dynamic: true, anim: (lt) => ({ on: lt > 0.92 && lt < 1.35 }) }],
    tags: [{ text: "ULTRON ✘", color: "red", at: 14.84, rot: -3 }], counter: { label: "IRON MAN KAZANMA ORANI", from: 100, steps: [[14.88, 67]], at: 13.4 } },
  { id: "iron_siberia", a: 15.25, b: 16.0, env: "siberia", cam: [C([0, 1.2, 5], [0, 0.8, 0], 40, 4), C([0, 1.1, 4.3], [0, 0.8, 0], 40, 4.5)],
    actors: [{ o: IRON, x: 0, z: 0, seed: 2, opts: stand("dazed", { mode: "fall" }) },
      { o: CAP, x: -1.6, z: -0.8, seed: 3, opts: stand("stern") }, { o: BUCKY, x: 1.6, z: -0.8, seed: 8, mirror: true, opts: stand("stern") }],
    props: [{ key: "stars2", draw: stars, cw: 420, ch: 220, x: 0, y: 1.25, z: 0.2, w: 1.0, h: 0.5, dynamic: true }],
    tags: [{ text: "SİBERYA ✘", color: "red", at: 15.72, rot: 4 }], counter: { label: "IRON MAN KAZANMA ORANI", from: 67, steps: [[15.75, 50]], at: 15.25 }, kicks: [15.72] },
  { id: "iron_titan", a: 16.0, b: 18.87, env: "titan", cam: [C([-1, 1.6, 6], [0, 1.3, 0], 38, -4), C([-0.6, 1.5, 5.0], [0, 1.3, 0], 38, -4.5)],
    actors: [{ o: THANOS, x: 1.2, z: 0, seed: 6, s: 1.18, mirror: true, opts: stand("smile", { armR: [0.6, -0.4] }) },
      { o: IRON, x: -1.2, z: 0.2, seed: 2, opts: at(16.86, { expr: "stern", armR: [0.6, -0.4] }, { expr: "pained", tilt: -10 }) }],
    tags: [{ text: "TİTAN ✘", color: "red", at: 16.86, rot: -3 }], counter: { label: "IRON MAN KAZANMA ORANI", from: 50, steps: [[16.9, 40]], at: 16.0 }, kicks: [16.86] },
  // ---- s04 cap ----
  { id: "cap_cu", a: 18.87, b: 19.95, env: "hq", cam: [C([-0.3, 1.65, 3.2], [0, 1.5, 0], 34, 4), C([-0.2, 1.62, 2.6], [0, 1.5, 0], 34, 4)],
    actors: [{ o: CAP, x: 0, z: 0, seed: 3, opts: stand("smile") }], counter: { label: "CAP KAZANMA ORANI", from: 100, steps: [], at: 19.3 } },
  { id: "cap_airport", a: 19.95, b: 21.75, env: "airport", cam: [C([0, 2.0, 8], [0, 1.0, 0], 40, -4), C([0, 1.8, 6.6], [0, 1.0, 0], 40, -4.5)],
    actors: [{ o: CAP, x: -1.4, z: 0, seed: 3, opts: at(21.07, { expr: "stern" }, { expr: "nervous" }) }, { o: BUCKY, x: -2.6, z: -0.5, seed: 8, opts: stand("nervous") },
      { o: IRON, x: 1.4, z: 0, seed: 2, mirror: true, opts: stand("smile", { armR: [0.6, -0.4] }) }, { o: CIVIL(2), x: 2.6, z: -0.6, seed: 13, mirror: true, opts: stand("stern") }],
    tags: [{ text: "HAVALİMANI ✘", color: "red", at: 21.07, rot: 3 }], counter: { label: "CAP KAZANMA ORANI", from: 100, steps: [[21.1, 75]], at: 19.95 } },
  { id: "cap_wakanda", a: 21.75, b: 22.9, env: "wakanda", cam: [C([0, 1.6, 4.2], [0, 1.4, 0], 36, 4), C([0, 1.55, 3.6], [0, 1.4, 0], 36, 4)],
    actors: [{ o: CAP, x: 0, z: 0, seed: 3, opts: stand("shock") }],
    tags: [{ text: "WAKANDA ✘", color: "red", at: 22.33, rot: -3 }], counter: { label: "CAP KAZANMA ORANI", from: 75, steps: [[22.36, 60]], at: 21.75 } },
  { id: "cap_shield", a: 22.9, b: 25.38, env: "battle", cam: [C([0, 1.5, 6], [0, 1.2, 0], 38, -4), C([0, 1.45, 5], [0, 1.2, 0], 38, -4.5)],
    actors: [{ o: THANOS, x: 1.2, z: 0, seed: 6, s: 1.18, mirror: true, opts: stand("smile", { armR: [0.6, -0.4] }) },
      { o: { ...CAP, hero: "capNoShield" }, x: -1.2, z: 0.2, seed: 3, opts: at(24.1, { expr: "stern" }, { expr: "shock" }) }],
    props: [{ key: "shieldBroken", draw: shield, cw: 600, ch: 600, x: 0, y: 0.6, z: 0.4, w: 1.3, h: 1.3, anim: (lt) => ({ on: lt > 1.15, y: 0.6 + Math.max(0, 0.4 - (lt - 1.15)) }) }],
    tags: [{ text: "KALKAN ✘", color: "red", at: 24.1, rot: 4 }], counter: { label: "CAP KAZANMA ORANI", from: 60, steps: [[24.15, 50]], at: 22.9 }, kicks: [24.1] },
  // ---- s05 tease ----
  { id: "tease", a: 25.38, b: 30.21, env: "hq", ui: "tease", cam: [C([0, 1.6, 7.5], [0, 1.2, 0], 40, 3), C([1.0, 1.55, 4.6], [1.8, 1.2, -2.5], 38, 4.5)],
    actors: [{ o: THOR, x: -1.8, z: 0.2, seed: 1, opts: stand("nervous") }, { o: IRON, x: -0.6, z: 0.4, seed: 2, opts: stand("nervous") },
      { o: CAP, x: 0.6, z: 0.4, seed: 3, opts: stand("nervous") }, { o: HAWK, x: 2.0, z: -2.6, seed: 4, opts: stand("smile"), fade: () => 0.15 }] },
  // ---- s06 cta ----
  { id: "cta", a: 30.21, b: 37.45, env: "hq", ui: "cta", cam: [C([0, 1.5, 5.6], [0, 1.15, 0], 38, -3), C([0, 1.45, 4.8], [0, 1.15, 0], 38, -4)],
    actors: [{ o: THOR, x: -1.4, z: 0.3, seed: 1, opts: (lt) => ({ mode: "stand", expr: "grin", wave: Math.sin(lt * 7) }) },
      { o: IRON, x: 0, z: 0.5, seed: 2, opts: (lt) => ({ mode: "stand", expr: "smile", wave: Math.sin(lt * 7 + 1) }) },
      { o: CAP, x: 1.4, z: 0.3, seed: 3, opts: (lt) => ({ mode: "stand", expr: "grin", wave: Math.sin(lt * 7 + 2) }) }] },
  // ---- s07 reveal ----
  { id: "reveal", a: 37.45, b: 39.25, env: "hq", cam: [C([0, 1.65, 3.4], [0, 1.5, 0], 34, -4), C([0, 1.62, 2.4], [0, 1.5, 0], 32, -5)],
    actors: [{ o: HAWK, x: 0, z: 0, seed: 4, opts: at(38.3, { expr: "smile", armL: [0.5, 0.1] }, { expr: "grin", armL: [0.6, -0.3] }) }],
    tags: [{ text: "HAWKEYE", color: "gold", at: 38.3, rot: -4, size: 1.3 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 38.35 }, kicks: [38.3] },
  // ---- s08 list ----
  { id: "h_nyc", a: 39.25, b: 40.4, env: "nyc", cam: [C([0, 1.8, 5.4], [0, 1.6, -2], 40, 4), C([0, 1.75, 4.6], [0, 1.6, -2], 40, 4)],
    actors: [{ o: HAWK, x: 0, z: 0, seed: 4, opts: stand("grin", { armL: [0.7, -0.35] }) }],
    props: [{ key: "arrow", draw: arrow, cw: 520, ch: 120, x: 1, y: 1.6, z: -1, w: 1.6, h: 0.37, anim: (lt) => ({ x: 0.6 + lt * 7, z: -0.5 - lt * 6 }) }],
    tags: [{ text: "NEW YORK ✔", color: "green", at: 39.7, rot: -4 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 39.25 } },
  { id: "h_sokovia", a: 40.4, b: 41.45, env: "sokovia", cam: [C([-0.5, 1.7, 4.6], [0, 1.4, 0], 38, -4), C([-0.4, 1.65, 4.0], [0, 1.4, 0], 38, -4)],
    actors: [{ o: HAWK, x: 0, z: 0, seed: 4, opts: stand("laugh", { armL: [0.55, -0.2] }) }],
    tags: [{ text: "SOKOVIA ✔", color: "green", at: 41.0, rot: 4 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 40.4 } },
  { id: "h_airport", a: 41.45, b: 44.05, env: "airport", cam: [C([0, 1.9, 7], [0, 1.1, 0], 40, 3), C([0.6, 1.8, 6], [0.5, 1.1, 0], 40, 4)],
    actors: [{ o: HAWK, x: -1.6, z: 0.4, seed: 4, opts: stand("grin", { wave: 0.6 }) },
      { o: CAP, x: 0.4, z: -1, seed: 3, opts: (lt) => ({ mode: "stroll", phase: lt * 2.2, expr: "grin" }), move: (lt) => [0.4 + Math.max(0, lt - 1) * 3.2, -1 - Math.max(0, lt - 1) * 2.5] },
      { o: BUCKY, x: 1.2, z: -1.4, seed: 8, opts: (lt) => ({ mode: "stroll", phase: lt * 2.2 + 0.3, expr: "grin" }), move: (lt) => [1.2 + Math.max(0, lt - 1) * 3.2, -1.4 - Math.max(0, lt - 1) * 2.5] }],
    tags: [{ text: "CAP KAÇTI ✔", color: "green", at: 43.5, rot: -4 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 41.45 } },
  { id: "h_home", a: 44.05, b: 46.75, env: "home", cam: [C([0, 1.6, 0.6], [0, 1.2, -3.8], 44, -4), C([0, 1.55, -0.2], [0, 1.2, -3.8], 44, -4.5)],
    actors: [{ o: HAWK, x: 0, z: -3.3, y: 0.32, seed: 4, opts: at(45.5, { mode: "sit", expr: "smile_closed" }, { mode: "sit", expr: "smile", look: 1 }) }],
    tags: [{ text: "INFINITY WAR: KATILMADI", color: "grey", at: 44.3, rot: 3, size: 0.8 }, { text: "= KAYBETMEDİ ✔", color: "green", at: 45.8, y: 1.32, rot: -3 }],
    counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 44.05 } },
  { id: "h_tokyo", a: 46.75, b: 47.0, env: "tokyo", cam: [C([0, 1.7, 4.2], [0, 1.5, 0], 38, 4), C([0, 1.68, 3.9], [0, 1.5, 0], 38, 4)],
    actors: [{ o: { ...HAWK, jacket: "#22202a", hat: null }, x: 0, z: 0, seed: 4, opts: stand("stern", { armL: [0.6, -0.3] }) }],
    tags: [{ text: "TOKYO ✔", color: "green", at: 46.78, rot: -4 }] },
  { id: "h_vormir", a: 47.0, b: 47.5, env: "vormir", cam: [C([0, 1.7, 4.2], [0, 1.4, 0], 38, -4), C([0, 1.66, 3.8], [0, 1.4, 0], 38, -4)],
    actors: [{ o: HAWK, x: 0, z: 0, seed: 4, opts: stand("pained") }],
    tags: [{ text: "VORMİR ✔", color: "green", at: 47.03, rot: 4 }] },
  { id: "h_endgame", a: 47.5, b: 48.4, env: "battle", cam: [C([0, 2.4, 8], [0, 1.2, 0], 42, 3), C([0, 2.2, 7], [0, 1.2, 0], 42, 3.5)],
    actors: [{ o: HAWK, x: 0, z: 0.5, seed: 4, opts: stand("grin", { armL: [0.6, -0.4] }) }, { o: THOR, x: -1.8, z: -0.6, seed: 1, opts: stand("grin", { armR: [0.6, -0.6] }) },
      { o: IRON, x: 1.6, z: -0.6, seed: 2, opts: stand("grin") }, { o: CAP, x: -3.2, z: -1.6, seed: 3, opts: stand("grin") }, { o: CIVIL(1), x: 3.2, z: -1.8, seed: 14, opts: stand("grin") }],
    tags: [{ text: "ENDGAME ✔", color: "green", at: 47.55, rot: -3 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 47.5 } },
  { id: "h_xmas", a: 48.4, b: 51.46, env: "xmas", cam: [C([1.0, 1.6, 3.6], [1.0, 1.1, -3.2], 40, 4), C([1.0, 1.55, 2.9], [1.0, 1.1, -3.2], 40, 4.5)],
    actors: [{ o: HAWK, x: 1.0, z: -3.0, seed: 4, opts: stand("relief", { wave: 0.5 }) }, { o: { ...CIVIL(0), build: "kid" }, x: -0.5, z: -2.9, seed: 15, opts: stand("grin") }],
    tags: [{ text: "NOEL'E YETİŞTİ ✔", color: "green", at: 49.4, rot: 3 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 48.4 } },
  // ---- s09 punch ----
  { id: "punch_line", a: 51.46, b: 54.0, env: "hq", cam: [C([-1.6, 1.5, 4.4], [-1.6, 1.25, 0], 36, -4), C([1.6, 1.5, 4.4], [1.6, 1.25, 0], 36, -4)],
    actors: [{ o: THOR, x: -1.6, z: 0, seed: 1, opts: at(51.6, { expr: "grin" }, { expr: "nervous" }) }, { o: IRON, x: 0, z: 0, seed: 2, opts: at(52.3, { expr: "smile" }, { expr: "nervous" }) },
      { o: CAP, x: 1.6, z: 0, seed: 3, opts: at(52.9, { expr: "smile" }, { expr: "nervous" }) }],
    tags: [{ text: "TANRI ✘", color: "red", at: 51.6, until: 52.3, rot: -4 }, { text: "ZIRH ✘", color: "red", at: 52.3, until: 52.9, rot: 4 }, { text: "SÜPER SERUM ✘", color: "red", at: 52.9, rot: -3 }] },
  { id: "punch_hawk", a: 54.0, b: 57.77, env: "nyc", cam: [C([0, 0.9, 4.6], [0, 1.5, 0], 38, 4), C([0, 0.95, 3.4], [0, 1.55, 0], 36, 5)],
    actors: [{ o: HAWK, x: 0, z: 0, seed: 4, opts: stand("smile", { armL: [0.7, -0.35] }) }],
    tags: [{ text: "SADECE BİR YAY", color: "gold", at: 54.3, rot: -3 }], counter: { label: "HAWKEYE KAZANMA ORANI", from: 100, steps: [], color: "green", at: 55.2 } },
  // ---- s10 outro ----
  { id: "outro", a: 57.77, b: 66.0, env: "hq", ui: "outro", cam: [C([0, 4.8, 6.0], [0, 0.6, 0.4], 46, -4), C([0, 3.6, 4.8], [0, 0.7, 0.4], 46, -2)],
    actors: [
      { o: THOR, x: -2.2, z: 0.8, seed: 1, opts: stand("nervous") }, { o: IRON, x: -0.8, z: 2.4, seed: 2, opts: stand("nervous") },
      { o: CAP, x: 1.0, z: 2.4, seed: 3, opts: stand("nervous") }, { o: HAWK, x: 0, z: -2.0, seed: 4, opts: stand("grin", { wave: 0.6 }) }] },
];

export const FLASH_AT = [37.45, 5.45];
export const shotAt = (t: number) => SHOTS.find((s) => t >= s.a && t < s.b) ?? SHOTS[SHOTS.length - 1];
