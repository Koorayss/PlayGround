// Story template: builds a whole Fasulye Evren short from a script.json scene spec + its word timeline.
// Every on-screen character comes from the original cast (cast.ts) or generic townsfolk.
import { FrontOpts, Pen, fxBurst, Outfit, rrect } from "./toon";
import { ActorDef, CamKey, Shot, Video, V3, Tag, Counter, PropDef, Timeline } from "./types";
import { Env } from "./world";
import { ALIEN, YOU, CIVIL } from "./heroes";
import { PROF, BIP, VIDA, GOLGE, KAH_A, KAH_B, KAH_C, KID_FIRE, KID_ICE, KID_METAL, KID_MIND, KRAL, DEMIR, KAH_DARK } from "./cast";

export const CAST: Record<string, Outfit> = {
  PROF, BIP, VIDA, GOLGE, KAH_A, KAH_B, KAH_C, KID_FIRE, KID_ICE, KID_METAL, KID_MIND, ALIEN, YOU, KRAL, DEMIR, KAH_DARK,
  CIV0: CIVIL(0), CIV1: CIVIL(1), CIV2: CIVIL(2),
};
const SEED: Record<string, number> = { PROF: 90, BIP: 91, VIDA: 92, GOLGE: 93, KAH_A: 94, KAH_B: 95, KAH_C: 96, KID_FIRE: 97, KID_ICE: 98, KID_METAL: 99, KID_MIND: 100, ALIEN: 101, YOU: 102, KRAL: 103, DEMIR: 104, KAH_DARK: 105, CIV0: 40, CIV1: 41, CIV2: 42 };

type Expr = FrontOpts["expr"];
export type CastSpec = { c: string; x?: number; z?: number; s?: number; mirror?: boolean; expr?: Expr; arm?: [number, number]; armL?: [number, number];
  then?: { w: string; expr?: Expr; arm?: [number, number]; armL?: [number, number]; tilt?: number }; grey?: string; hide?: string; show?: string; walk?: boolean; sit?: boolean };
export type FxSpec = { k: "burst" | "waves" | "suck" | "portal" | "zzz" | "bolt" | "lightning" | "card" | "news" | "shield" | "crack";
  col?: string; x?: number; y?: number; z?: number; size?: number; w?: string; dur?: number; text?: string; sub?: string; until?: string };
export type TagSpec = { t: string; color?: Tag["color"]; w?: string; y?: number; size?: number; rot?: number; until?: string };
export type ShotSpec = { from?: string; env: Env; cam?: "wide" | "mid" | "close" | "low" | "sky" | "group"; cast?: CastSpec[]; fx?: FxSpec[]; tags?: TagSpec[];
  counter?: { label: string; from: number; steps?: [string, number][]; color?: "red" | "green"; unit?: string }; kick?: string[] };
export type SegSpec = { id: string; scene: string; caption: string; tts: string; caption_yt?: string; tts_yt?: string; shots: ShotSpec[] };
export type Script = { key: string; title: string; series?: string; segments: SegSpec[]; flash?: string[]; cta?: { shareLabel: string };
  outro?: { typed: string }; drop?: [string, string] };

// ---------------- effect cards ----------------
const FX: Record<string, (col: string, f: FxSpec) => (p: Pen, lt: number) => void> = {
  burst: (col) => (p, lt) => fxBurst(p, Math.min(1, lt * 2.2), col, 12, 30, 230),
  waves: (col) => (p, lt) => { for (let i = 0; i < 4; i++) { const r = 40 + ((lt * 260 + i * 70) % 280); p.g.globalAlpha = Math.max(0, 1 - r / 320); p.arc(300, 300, r, r * 0.8, 0, 360, 14, col); } p.g.globalAlpha = 1; },
  suck: (col) => (p, lt) => { for (let i = 0; i < 5; i++) { const r = 280 - ((lt * 300 + i * 56) % 280); p.g.globalAlpha = Math.min(1, r / 120); p.arc(300, 300, r, r * 0.85, 0, 360, 12, col); } p.g.globalAlpha = 1; },
  portal: (col) => (p, lt) => { const k = Math.min(1, lt / 0.8);
    for (let i = 0; i < 6; i++) { const r = (40 + i * 38) * k; p.arc(300, 300, r, r * 0.8, lt * 90 + i * 40, lt * 90 + i * 40 + 260, 16 - i * 1.5, i % 2 ? col : "#ffffff"); }
    p.ell(300, 300, 34 * k, 28 * k, "#1a0630", 6); },
  zzz: () => (p, lt) => { p.g.textAlign = "center"; p.g.font = "900 90px Inter"; p.g.lineWidth = 12; p.g.strokeStyle = "#0d0b10"; p.g.fillStyle = "#ffffff";
    for (let i = 0; i < 3; i++) { const k = (lt * 0.6 + i / 3) % 1, x = 80 + i * 70 + 20 * Math.sin(lt * 3 + i), y = 330 - k * 280; p.g.globalAlpha = 1 - k; p.g.strokeText("Z", x, y); p.g.fillText("Z", x, y); }
    p.g.globalAlpha = 1; },
  bolt: (col) => (p, lt) => { const k = Math.min(1, lt / 0.15), pts: [number, number][] = [];
    for (let i = 0; i <= 14; i++) pts.push([20 + i * 68 * k, 60 + (i % 2 ? -1 : 1) * (14 + 18 * Math.abs(Math.sin(i * 1.7 + lt * 30)))]);
    p.stroke(pts, 30, "#0d0b10"); p.stroke(pts, 20, col); p.stroke(pts, 7, "#ffffff"); },
  lightning: (col) => (p, lt) => { const pts: [number, number][] = [];
    for (let i = 0; i <= 10; i++) pts.push([150 + (i % 2 ? -1 : 1) * (30 + 25 * Math.abs(Math.sin(i * 2.3 + lt * 25))), i * 95]);
    p.stroke(pts, 30, "#0d0b10"); p.stroke(pts, 20, col); p.stroke(pts, 7, "#ffffff"); },
  /** a floating sign: big text on a rounded panel */
  card: (col, f) => (p) => { p.poly(rrect(14, 14, 586, 286, 40), col, 10); p.g.textAlign = "center"; p.g.fillStyle = "#ffffff"; p.g.lineWidth = 14; p.g.strokeStyle = "#0d0b10";
    p.g.font = "900 110px Inter"; p.g.strokeText(f.text ?? "", 300, f.sub ? 150 : 190); p.g.fillText(f.text ?? "", 300, f.sub ? 150 : 190);
    if (f.sub) { p.g.font = "900 54px Inter"; p.g.lineWidth = 9; p.g.strokeText(f.sub, 300, 240); p.g.fillText(f.sub, 300, 240); } },
  /** a newspaper front page with a headline */
  news: (col, f) => (p) => { p.poly([[14, 14], [586, 14], [586, 400], [14, 400]], "#f6efe0", 8); p.poly([[14, 14], [586, 14], [586, 86], [14, 86]], col, 6);
    p.g.textAlign = "center"; p.g.fillStyle = "#ffffff"; p.g.font = "900 46px Inter"; p.g.fillText("GÜNLÜK FASULYE", 300, 66);
    p.g.fillStyle = "#1a1420"; p.g.font = "900 64px Inter"; p.g.fillText(f.text ?? "", 300, 170); if (f.sub) { p.g.font = "800 40px Inter"; p.g.fillText(f.sub, 300, 230); }
    for (let i = 0; i < 4; i++) p.stroke([[60, 280 + i * 28], [540 - (i % 2) * 120, 280 + i * 28]], 8, "#b9b0a0"); },
  shield: (col) => (p, lt) => { const r = 230 + 8 * Math.sin(lt * 8); p.g.globalAlpha = 0.35; p.ell(300, 300, r, r, col, 0); p.g.globalAlpha = 1; p.arc(300, 300, r, r, 0, 360, 12, col); },
  crack: () => (p) => { const pts: [number, number][] = [[40, 20], [95, 70], [70, 105], [130, 150], [110, 190], [165, 250]]; p.stroke(pts, 16, "#0d0b10"); p.stroke(pts, 5, "#ffffff"); },
};
const FXSIZE: Record<string, [number, number, number]> = { // canvas w, canvas h, world height (default size)
  burst: [500, 500, 2.6], waves: [600, 600, 2.6], suck: [600, 600, 3.0], portal: [600, 600, 4.5], zzz: [300, 360, 0.7], bolt: [1000, 120, 0.26],
  lightning: [300, 950, 2.2], card: [600, 300, 0.8], news: [600, 414, 1.0], shield: [600, 600, 2.6], crack: [200, 270, 0.42],
};
const DEFCOL: Record<string, string> = { burst: "#ffe28a", waves: "#5aff9a", suck: "#5aff9a", portal: "#b070ff", bolt: "#7ad8ff", lightning: "#7ad8ff", card: "#c3242b", news: "#c3242b", shield: "#7ad8ff" };

// ---------------- cameras ----------------
const C = (pos: V3, look: V3, fov = 38, roll = 0): CamKey => ({ pos, look, fov, roll });
const CAMS: Record<string, (r: number) => [CamKey, CamKey]> = {
  wide: (r) => [C([0, 1.5, 6.2], [0, 1.3, 0], 46, -3 * r), C([0, 1.45, 5.3], [0, 1.35, 0], 46, -4 * r)],
  group: (r) => [C([0, 1.9, 6.8], [0, 1.15, 0], 46, -3 * r), C([0, 1.8, 6.0], [0, 1.2, 0], 46, -4 * r)],
  mid: (r) => [C([0.2, 1.45, 4.2], [0, 1.4, 0], 42, 3 * r), C([0.1, 1.5, 3.5], [0, 1.45, 0], 40, 5 * r)],
  close: (r) => [C([0, 1.6, 2.8], [0, 1.62, 0], 36, -4 * r), C([0, 1.65, 2.25], [0, 1.68, 0], 34, -6 * r)],
  low: (r) => [C([0, 0.85, 4.4], [0, 1.65, 0], 44, 3 * r), C([0, 0.9, 3.7], [0, 1.75, 0], 42, 5 * r)],
  sky: (r) => [C([0, 1.0, 4.4], [0, 1.55, 0], 44, 3 * r), C([0, 0.9, 3.9], [0, 5.0, -8], 50, 5 * r)],
};

export const buildStory = (sc: Script, tl: Timeline, follow: boolean): Video => {
  const seg = (id: string) => tl.segments.find((s) => s.id === id)!;
  const S = (id: string) => seg(id).start;
  const E = (id: string) => { const i = tl.segments.findIndex((s) => s.id === id); return i + 1 < tl.segments.length ? tl.segments[i + 1].start - 0.02 : tl.total; };
  const W = (id: string, w: string, k = 0) => {
    const m = seg(id).words.filter((x) => x.w.toLocaleLowerCase("tr").startsWith(w.toLocaleLowerCase("tr")));
    return (m[k] ?? m[m.length - 1] ?? seg(id).words[0]).t;
  };
  /** a word reference inside segment id; "+0.3" style offsets allowed: "kaybetti+0.2"; "@start" = segment start */
  const T = (id: string, w?: string) => {
    if (!w) return S(id);
    const m = w.match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/)!; const base = m[1] === "@start" || m[1] === "" ? S(id) : m[1] === "@end" ? E(id) : W(id, m[1]);
    return base + (m[2] ? parseFloat(m[2]) : 0);
  };

  const shots: Shot[] = [];
  let k = 0, tags_k = 0;
  sc.segments.forEach((sg, si) => {
    const starts = sg.shots.map((sh, i) => (i === 0 ? (si === 0 ? 0 : E(sc.segments[si - 1].id)) : T(sg.id, sh.from)));
    sg.shots.forEach((sh, i) => {
      const a = starts[i], b = i + 1 < sg.shots.length ? starts[i + 1] : si + 1 < sc.segments.length ? E(sg.id) : tl.total + 1;
      const r = k++ % 2 ? 1 : -1;
      const n = (sh.cast ?? []).length;
      const actors: ActorDef[] = (sh.cast ?? []).map((cs, j) => {
        const x = cs.x ?? (n <= 1 ? 0 : -1.2 * (n - 1) / 2 + j * 1.2);
        const tThen = cs.then ? T(sg.id, cs.then.w) : Infinity, tGrey = cs.grey ? T(sg.id, cs.grey) : Infinity;
        const tHide = cs.hide ? T(sg.id, cs.hide) : Infinity, tShow = cs.show ? T(sg.id, cs.show) : -Infinity;
        const base = (t: number): FrontOpts => {
          const th = t >= tThen && cs.then ? cs.then : null;
          const o: FrontOpts = { mode: cs.sit ? "sit" : "stand", expr: (th?.expr ?? cs.expr ?? "neutral") };
          const arm = th?.arm ?? cs.arm, armL = th?.armL ?? cs.armL; if (arm) o.armR = arm; if (armL) o.armL = armL; if (th?.tilt) o.tilt = th.tilt;
          if (t >= tGrey) Object.assign(o, { expr: "dazed", tilt: -10 });
          return o;
        };
        const def: ActorDef = { o: CAST[cs.c] ?? YOU, x, z: cs.z ?? -0.25 * (j % 2), s: cs.s, seed: (SEED[cs.c] ?? 50) + j * 7, mirror: cs.mirror ?? (n > 1 && x > 0.05),
          opts: cs.walk ? (lt: number, t: number) => ({ ...base(t), mode: "stroll", phase: lt * 2.2 + j * 0.3 }) : (_lt: number, t: number) => base(t),
          hide: (t: number) => t >= tHide || t < tShow };
        if (cs.walk) def.move = (lt: number): [number, number] => [x - 2.2 + Math.min(lt, 1.4) * 1.6, def.z];
        return def;
      });
      // grey-out: second copy faded after the grey time
      (sh.cast ?? []).forEach((cs, j) => { if (!cs.grey) return; const tg = T(sg.id, cs.grey); const d = actors[j];
        actors[j] = { ...d, hide: (t) => t >= tg || (d.hide ? d.hide(t) : false) } as ActorDef;
        actors.push({ ...d, hide: (t) => t < tg, fade: () => 0.5, opts: () => ({ mode: "stand", expr: "dazed", tilt: -10 }) }); });
      const props: PropDef[] = (sh.fx ?? []).map((f, j) => {
        const [cw, ch, hh] = FXSIZE[f.k]; const h = (f.size ?? 1) * hh, w = h * cw / ch;
        const t0 = f.w ? T(sg.id, f.w) - a : -1, t1 = f.until ? T(sg.id, f.until) - a : f.dur ? t0 + f.dur : 1e9;
        const dyn = !["card", "news", "crack"].includes(f.k);
        return { key: `${sg.id}_${i}_${j}_${f.k}`, draw: FX[f.k](f.col ?? DEFCOL[f.k] ?? "#ffffff", f), cw, ch, x: f.x ?? 0, y: f.y ?? (f.k === "card" || f.k === "news" ? 1.9 : 0.4), z: f.z ?? 0.2, w, h,
          dynamic: dyn, anim: (lt: number) => ({ on: lt > t0 && lt < t1, y: (f.k === "card" || f.k === "news") ? (f.y ?? 1.9) + 0.04 * Math.sin(lt * 4) : undefined }) };
      });
      const tags: Tag[] = (sh.tags ?? []).map((tg) => ({ text: tg.t, color: tg.color ?? "gold", at: T(sg.id, tg.w) + 0.05, rot: tg.rot ?? (tags_k++ % 2 ? 3 : -4),
        y: tg.y, size: tg.size, until: tg.until ? T(sg.id, tg.until) : undefined }));
      const counter: Counter | undefined = sh.counter ? { label: sh.counter.label, from: sh.counter.from, color: sh.counter.color, unit: sh.counter.unit ?? "", at: S(sg.id),
        steps: (sh.counter.steps ?? []).map(([w, v]) => [T(sg.id, w), v] as [number, number]) } : undefined;
      shots.push({ id: i === 0 ? sg.scene : `${sg.scene}_${i}`, a, b, env: sh.env, cam: CAMS[sh.cam ?? "mid"](r), actors, props, tags, counter,
        kicks: (sh.kick ?? []).map((w) => T(sg.id, w)), ui: sg.scene === "cta_mid" ? "cta" : sg.scene === "outro" ? "outro" : undefined,
        envAnim: (G: any, lt: number) => { const m = G?.getObjectByName("machine"); if (m) m.rotation.z = lt * 0.4; } });
    });
  });
  const segOf = (scene: string) => sc.segments.find((s) => s.scene === scene)!.id;
  const cta = segOf("cta_mid"), out = segOf("outro");
  const sub = follow ? "takip" : "abone", subPress = follow ? "edenlerin" : "olanların";
  return {
    shots, tl, flashAt: (sc.flash ?? []).map((ref) => { const [id, w] = ref.split(":"); return T(id, w); }),
    ui: {
      follow,
      cta: { sub: W(cta, sub) - 0.1, like: W(cta, "like"), share: W(cta, "arkadaşına"), shareLabel: sc.cta?.shareLabel ?? "MARVEL FANI" },
      outro: { card: W(out, "Yorumlara") - 0.1, typed: sc.outro?.typed ?? "Kesinlikle 🔥", typeAt: W(out, "Yorumlara") + 0.2, likesAt: W(out, sub),
        sub: W(out, sub) - 0.2, subPress: W(out, subPress), video: W(out, "video") },
    },
  };
};
