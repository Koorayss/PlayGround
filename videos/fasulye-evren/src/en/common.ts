import { FrontOpts, Pen } from "../toon";
import { ActorDef, CamKey, PropDef, Tag, Timeline, V3 } from "../types";
import { YOU } from "../heroes";
const n = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
export const clockOf = (tl: Timeline) => {
  const seg = (id: string) => { const s = tl.segments.find((x) => x.id === id); if (!s) throw new Error("no segment " + id); return s; };
  const S = (id: string) => seg(id).start;
  const E = (id: string) => { const i = tl.segments.findIndex((s) => s.id === id); return i + 1 < tl.segments.length ? tl.segments[i + 1].start : tl.total; };
  /** time of the k-th word of a segment that equals w */
  const W = (id: string, w: string, k = 0) => { const m = seg(id).words.filter((x) => n(x.w) === n(w)); if (!m[k]) throw new Error(`no word ${id}/${w}`); return m[k].t; };
  return { S, E, W };
};
export const C = (pos: V3, look: V3, fov = 42, roll = 0): CamKey => ({ pos, look, fov, roll });
export const CAM = {
  mid: (r = 1): [CamKey, CamKey] => [C([0, 1.5, 5.6], [0, 1.35, 0], 44, 3 * r), C([0, 1.5, 4.8], [0, 1.4, 0], 42, 4 * r)],
  wide: (r = 1): [CamKey, CamKey] => [C([0, 1.7, 7.0], [0, 1.4, 0], 46, -2 * r), C([0, 1.6, 6.0], [0, 1.4, 0], 45, -3 * r)],
  close: (r = 1): [CamKey, CamKey] => [C([0, 1.6, 3.3], [0, 1.5, 0], 40, -4 * r), C([0, 1.6, 2.6], [0, 1.55, 0], 38, -6 * r)],
  low: (r = 1): [CamKey, CamKey] => [C([0, 0.5, 4.6], [0, 1.1, 0], 44, 3 * r), C([0, 0.45, 3.8], [0, 1.1, 0], 43, 5 * r)],
};
export const st = (expr: FrontOpts["expr"], x: Partial<FrontOpts> = {}) => (): FrontOpts => ({ mode: "stand", expr, ...x });
export const at = (t0: number, a: Partial<FrontOpts>, b: Partial<FrontOpts>) => (_l: number, t: number): FrontOpts => ({ mode: "stand", ...(t < t0 ? a : b) });
export const ME = (x: number, z: number, opts: ActorDef["opts"], e: Partial<ActorDef> = {}): ActorDef => ({ o: YOU, x, z, seed: 77, opts, ...e });
export const tag = (color: Tag["color"], text: string, a: number, e: Partial<Tag> = {}): Tag => ({ color, text, at: a, rot: -3, ...e });
/** animated card: width in metres, height from the canvas aspect */
export const P = (key: string, draw: (p: Pen, lt: number) => void, cw: number, ch: number, x: number, y: number, z: number, w: number, anim?: PropDef["anim"], dynamic = true): PropDef =>
  ({ key, draw, cw, ch, x, y, z, w, h: (w * ch) / cw, anim, dynamic });
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);
