// Shared shot / video description types for every Fasulye Evren short.
import { Env } from "./world";
import { Outfit, FrontOpts, Pen } from "./toon";

export type V3 = [number, number, number];
export type CamKey = { pos: V3; look: V3; fov: number; roll?: number };
export type ActorDef = { o: Outfit; x: number; z: number; y?: number; s?: number; mirror?: boolean; seed: number;
  opts?: (lt: number, t: number) => FrontOpts; move?: (lt: number) => [number, number]; hide?: (t: number) => boolean; fade?: (t: number) => number };
export type PropDef = { key: string; draw: (p: Pen, lt: number) => void; cw: number; ch: number; x: number; y: number; z: number; w: number; h: number;
  anim?: (lt: number) => { x?: number; y?: number; z?: number; s?: number; on?: boolean; r?: number; flip?: boolean }; dynamic?: boolean };
export type Tag = { text: string; color: "green" | "red" | "grey" | "gold" | "purple"; at: number; until?: number; y?: number; rot?: number; size?: number };
export type Counter = { label: string; from: number; steps: [number, number][]; color?: "red" | "green"; at: number; unit?: string; suffix?: string };
export type Shot = { id: string; a: number; b: number; env: Env; cam: [CamKey, CamKey]; actors: ActorDef[]; props?: PropDef[];
  tags?: Tag[]; counter?: Counter; kicks?: number[]; ui?: "cta" | "outro" | "tease"; envAnim?: (g: any, lt: number, t: number) => void };
export type Timeline = { segments: { id: string; scene: string; start: number; dur: number; words: { w: string; t: number }[] }[]; total: number };
export type UI = {
  /** TikTok wording: "TAKİP ET" instead of "ABONE OL" */
  follow?: boolean;
  cta?: { sub: number; like: number; share: number; shareLabel?: string };
  outro?: { card: number; typed: string; typeAt: number; likesAt: number; sub: number; subPress: number; video: number };
  bars?: { title: string; rows: [string, number, string][] };
};
/** pattern interrupts (English shorts): all times are absolute seconds */
export type FX = {
  mono?: [number, number][]; freeze?: [number, number][]; flip?: number[]; punch?: number[];
  crack?: { a: number; b: number; x: number; y: number }[]; black?: [number, number][];
  circle?: { a: number; b: number; x: number; y: number; r: number }[];
  pick?: { at: number; until: number; opts: [string, string, string][]; three: number; two: number; one: number; lock: number };
  thrown?: { at: number; text: string };
};
export type Video = { shots: Shot[]; tl: Timeline; flashAt: number[]; ui: UI; en?: boolean; fx?: FX };
export const shotAt = (v: Video, t: number) => v.shots.find((s) => t >= s.a && t < s.b) ?? v.shots[v.shots.length - 1];
