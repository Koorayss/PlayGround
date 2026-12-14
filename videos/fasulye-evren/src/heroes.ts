// Parody bean-head versions of the heroes, drawn with the Pen API (own drawings, no official art).
import { Pen, Outfit, HERO_HOOKS, HeroCtx, INK, P2, mul, shade, ellPts, rrect } from "./toon";

const star = (cx: number, cy: number, r: number, rot = -90): P2[] => {
  const pts: P2[] = [];
  for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.42 : r, b = ((k * 36 + rot) * Math.PI) / 180; pts.push([cx + rr * Math.cos(b), cy + rr * Math.sin(b)]); }
  return pts;
};
const SH: [number, number, number] = [0.7, 0.7, 0.78];
const shadeFill = (p: Pen, pts: P2[], col: string, c: HeroCtx, R: number) => p.shadedFill(pts, col, mul(col, SH), c.light, R, 0.35);

/** a cap that covers the crown down to `cut` (fraction of head height from the crown) */
const helm = (p: Pen, c: HeroCtx, col: string, cut: number, widen = 1.06) => {
  const cx = 300, top = c.hc - c.Hb, y1 = top + cut * 2 * c.Hb, pts: P2[] = [];
  const a = (c.W / 2) * widen, b = c.Hb * widen;
  for (let i = 0; i <= 40; i++) {
    const t = Math.PI + (Math.PI * i) / 40, x = cx + a * Math.cos(t), y = c.hc + b * Math.sin(t) * 1.02;
    pts.push([x, Math.min(y, y1)]);
  }
  const P = pts.filter(([, y]) => y < y1);
  const ex = a * Math.sqrt(Math.max(0, 1 - ((y1 - c.hc) / (b * 1.02)) ** 2));
  P.push([cx + ex, y1]); P.push([cx, y1 + 4 * c.u]); P.push([cx - ex, y1]);
  shadeFill(p, P, col, c, a);
  p.poly(P, null, c.ow);
  return y1;
};

// ---------------- Captain America ----------------
HERO_HOOKS.cap = {
  torso: (p, c) => {
    const y = c.chin + 0.42 * c.HH;
    p.poly(star(c.tcx + 3 * c.u * c.facing, y - 0.12 * c.HH, 15 * c.u), "#ffffff", 2 * c.u);
    for (let i = 0; i < 3; i++) p.band([[c.tcx - 2 * c.Ta, y + (0.2 + i * 0.11) * c.HH], [c.tcx + 2 * c.Ta, y + (0.2 + i * 0.11) * c.HH]], i % 2 ? "#ffffff" : "#d8333a", 0.055 * c.HH, 0);
  },
  head: (p, c) => {
    const y1 = helm(p, c, "#2f5fc9", 0.42);
    const u = c.u, cx = 300 + 6 * u * c.facing, ay = c.hc - c.Hb * 0.62;
    p.poly([[cx - 11 * u, ay + 14 * u], [cx, ay - 16 * u], [cx + 11 * u, ay + 14 * u], [cx + 6 * u, ay + 14 * u], [cx + 3.5 * u, ay + 6 * u],
      [cx - 3.5 * u, ay + 6 * u], [cx - 6 * u, ay + 14 * u]], "#ffffff", 1.8 * u);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) // little wings
      p.stroke([[300 + s * (c.W / 2 - 4 * u), y1 - (14 + k * 7) * u], [300 + s * (c.W / 2 + 9 * u), y1 - (18 + k * 7) * u]], 3.2 * u, "#ffffff");
  },
  prop: (p, c) => { // round shield on the left hand
    const [hx, hy] = c.hands[0], r = 0.36 * c.HH;
    const x = hx - 0.05 * c.HH, y = hy - 0.1 * c.HH;
    for (const [k, col] of [[1, "#d8333a"], [0.78, "#f2f2f2"], [0.56, "#d8333a"], [0.36, "#2f5fc9"]] as const) p.ell(x, y, r * k, r * k, col, k === 1 ? c.ow : 1.5 * c.u);
    p.poly(star(x, y, r * 0.3), "#ffffff", 1.5 * c.u);
  },
};
export const CAP: Outfit = { jacket: "#2f5fc9", pants: "#2f4f9f", boots: "#b8282e", hero: "cap", hat: null };
/** broken shield (two halves) as a separate prop drawing */
export const brokenShield = (p: Pen) => {
  const r = 120;
  for (const [s, dx, rot] of [[-1, -30, -14], [1, 30, 18]] as const) {
    p.rot = [(rot * Math.PI) / 180, 300 + dx, 300];
    const half = (k: number): P2[] => ellPts(300 + dx, 300, r * k, r * k, s < 0 ? 90 : -90, s < 0 ? 270 : 90);
    for (const [k, col] of [[1, "#d8333a"], [0.78, "#f2f2f2"], [0.56, "#d8333a"], [0.36, "#2f5fc9"]] as const) {
      const h = half(k); const zz: P2[] = [];
      for (let i = 0; i <= 6; i++) zz.push([300 + dx + (i % 2 ? 9 : -4) * s, 300 + r * k - (2 * r * k * i) / 6]);
      p.poly([...h, ...zz], col, k === 1 ? 8 : 3);
    }
  }
  p.rot = null;
};

// ---------------- Iron Man ----------------
HERO_HOOKS.iron = {
  torso: (p, c) => {
    const x = c.tcx + 3 * c.u * c.facing, y = c.chin + 0.3 * c.HH;
    p.poly([[c.tcx - 0.5 * c.Ta, c.chin], [c.tcx + 0.5 * c.Ta, c.chin], [c.tcx + 0.25 * c.Ta, c.torsoBot], [c.tcx - 0.25 * c.Ta, c.torsoBot]], "#e8b93a", 0);
    p.ell(x, y, 13 * c.u, 13 * c.u, "#d9f6ff", 2.5 * c.u); p.ell(x, y, 7 * c.u, 7 * c.u, "#ffffff", 0);
  },
  head: (p, c) => {
    const u = c.u;
    // red helmet frame around a gold faceplate: the face stays readable
    const top = c.hc - c.Hb, P: P2[] = [];
    for (let i = 0; i <= 40; i++) { const t = Math.PI + (Math.PI * i) / 40; P.push([300 + c.W * 0.53 * Math.cos(t), c.hc + c.Hb * 1.07 * Math.sin(t)]); }
    const y1 = top + 0.3 * 2 * c.Hb;
    const crown = P.filter(([, y]) => y < y1);
    p.poly([...crown, [300 + c.W * 0.53, y1], [300 + c.W * 0.53, c.hc + c.Hb * 0.7], [300 + c.W * 0.43, c.hc + c.Hb * 0.7], [300 + c.W * 0.4, y1 + 4 * u],
      [300 - c.W * 0.4, y1 + 4 * u], [300 - c.W * 0.43, c.hc + c.Hb * 0.7], [300 - c.W * 0.53, c.hc + c.Hb * 0.7], [300 - c.W * 0.53, y1]], "#c8262c", c.ow);
  },
  prop: (p, c) => { for (const [hx, hy] of c.hands) { p.ell(hx, hy, 9 * c.u, 9 * c.u, "#c8262c", 2 * c.u); p.ell(hx, hy, 4 * c.u, 4 * c.u, "#d9f6ff", 0); } },
};
export const IRON: Outfit = { jacket: "#c8262c", pants: "#b52328", boots: "#e8b93a", hero: "iron", hat: null, skin: "#f0c24c" };

// ---------------- Thor ----------------
HERO_HOOKS.thor = {
  behind: (p, c) => { // red cape
    p.poly([[c.tcx - 0.9 * c.Ta, c.chin + 0.05 * c.HH], [c.tcx + 0.9 * c.Ta, c.chin + 0.05 * c.HH], [c.tcx + 1.4 * c.Ta, c.torsoBot + 0.7 * c.HH],
      [c.tcx - 1.4 * c.Ta, c.torsoBot + 0.7 * c.HH]], "#c3242b", c.ow);
  },
  torso: (p, c) => {
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.ell(c.tcx + s * 0.32 * c.Ta, c.chin + (0.2 + k * 0.18) * c.HH, 6 * c.u, 6 * c.u, "#c9ced6", 1.5 * c.u);
  },
  headBack: (p, c) => { // long blond hair falling behind the shoulders
    p.poly(rrect(300 - c.W * 0.58, c.hc - c.Hb * 0.4, 300 + c.W * 0.58, c.hc + c.Hb * 1.35, c.W * 0.22), "#f1c94e", c.ow);
  },
  head: (p, c) => {
    const y1 = helm(p, c, "#f1c94e", 0.3, 1.05);
    p.ell(300 - c.W * 0.47, y1 + 18 * c.u, 9 * c.u, 26 * c.u, "#f1c94e", c.ow * 0.8);
    p.ell(300 + c.W * 0.47, y1 + 18 * c.u, 9 * c.u, 26 * c.u, "#f1c94e", c.ow * 0.8);
    // short beard
    p.arc(300 + 6 * c.u * c.facing, c.hc + c.Hb * 0.55, c.W * 0.3, c.Hb * 0.35, 20, 160, 7 * c.u, "#e0b440");
  },
  prop: (p, c) => { // hammer in the right hand
    const [hx, hy] = c.hands[1], u = c.u;
    p.band([[hx, hy + 16 * u], [hx, hy - 30 * u]], "#7a4a2a", 6 * u, 1.6 * u, "round");
    p.poly(rrect(hx - 26 * u, hy - 62 * u, hx + 26 * u, hy - 30 * u, 4 * u), "#aab1bb", 2.6 * u);
    p.dot(hx, hy, 5.5 * u);
  },
};
export const THOR: Outfit = { jacket: "#3a3f4a", pants: "#2c2f38", boots: "#2a2a30", hero: "thor", hat: null };

// ---------------- Hawkeye ----------------
HERO_HOOKS.hawk = {
  behind: (p, c) => { // quiver over the right shoulder
    const u = c.u, x = c.tcx + 0.55 * c.Ta, y = c.chin - 0.25 * c.HH;
    p.rot = [0.35, x, y + 40 * u];
    p.poly(rrect(x - 14 * u, y, x + 14 * u, y + 0.75 * c.HH, 6 * u), "#5b3a26", c.ow * 0.7);
    for (let k = -1; k <= 1; k++) { p.stroke([[x + k * 7 * u, y + 4 * u], [x + k * 7 * u, y - 20 * u]], 3 * u, "#2a1f2a"); p.poly([[x + k * 7 * u - 6 * u, y - 18 * u], [x + k * 7 * u, y - 32 * u], [x + k * 7 * u + 6 * u, y - 18 * u]], "#8e4fd8", 1.5 * u); }
    p.rot = null;
  },
  torso: (p, c) => {
    p.poly([[c.tcx - 2 * c.Ta, c.chin], [c.tcx - 0.1 * c.Ta, c.chin], [c.tcx + 0.4 * c.Ta, c.torsoBot], [c.tcx - 2 * c.Ta, c.torsoBot]], "#2c2533", 0);
    p.band([[c.tcx + 0.9 * c.Ta, c.chin], [c.tcx - 0.9 * c.Ta, c.torsoBot - 0.1 * c.HH]], "#5b3a26", 5 * c.u, 1.4 * c.u);
  },
  head: (p, c) => { // short brown hair
    helm(p, c, "#6b4a32", 0.28, 1.04);
  },
  prop: (p, c) => { // bow in the left hand
    const [hx, hy] = c.hands[0], u = c.u, R = 0.62 * c.HH;
    const pts: P2[] = []; for (let i = 0; i <= 20; i++) { const a = -1.0 + (2.0 * i) / 20; pts.push([hx - R * 0.35 + R * 0.35 * Math.cos(a) * 1.0, hy + R * Math.sin(a)]); }
    p.line(pts, "#8e4fd8", 6 * u);
    p.stroke([pts[0], [hx - R * 0.15, hy], pts[pts.length - 1]], 1.6 * u, "#f2f2f2");
    p.dot(hx, hy, 5.5 * u);
  },
};
export const HAWK: Outfit = { jacket: "#6b3fb0", pants: "#2c2533", boots: "#2a2430", hero: "hawk", hat: null };

// ---------------- Thanos ----------------
HERO_HOOKS.thanos = {
  head: (p, c) => {
    const u = c.u;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.stroke([[300 + s * (8 + k * 9) * u, c.hc + c.Hb * 0.62], [300 + s * (10 + k * 9) * u, c.hc + c.Hb * 0.88]], 2.4 * u);
  },
  prop: (p, c) => { // gold gauntlet with stones on the right hand
    const [hx, hy] = c.hands[1], u = c.u;
    p.poly(rrect(hx - 16 * u, hy - 18 * u, hx + 16 * u, hy + 16 * u, 6 * u), "#e6b630", 2.6 * u);
    ["#e83b3b", "#3b7de8", "#f2d73b", "#9b3be8", "#3be86b", "#f28a3b"].forEach((col, i) => p.dot(hx - 10 * u + (i % 3) * 10 * u, hy - 8 * u + Math.floor(i / 3) * 12 * u, 3.6 * u, col));
  },
};
export const THANOS: Outfit = { jacket: "#3f4a8c", pants: "#2d3466", boots: "#c9a22e", hero: "thanos", hat: null, skin: "#9a7cc4", build: "stout", belt: null };

// ---------------- Hela ----------------
HERO_HOOKS.hela = {
  head: (p, c) => {
    helm(p, c, "#1f3a2c", 0.36, 1.06);
    const u = c.u, top = c.hc - c.Hb;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++)
      p.poly([[300 + s * (14 + k * 26) * u, top + (12 + k * 6) * u], [300 + s * (30 + k * 34) * u, top - (60 - k * 12) * u], [300 + s * (30 + k * 26) * u, top + (16 + k * 6) * u]], "#2a4d3a", 2.4 * u);
  },
};
export const HELA: Outfit = { jacket: "#1d3328", pants: "#16241d", boots: "#101614", hero: "hela", hat: null, skin: "#e9e4ea" };

// ---------------- Ultron ----------------
HERO_HOOKS.ultron = {
  torso: (p, c) => { p.ell(c.tcx, c.chin + 0.32 * c.HH, 10 * c.u, 10 * c.u, "#ff4a3a", 2 * c.u); },
};
export const ULTRON: Outfit = { jacket: "#8d96a3", pants: "#6f7884", boots: "#55606c", hero: "ultron", hat: null, skin: "#b9c1cc" };

// ---------------- Bucky (runs off with Cap) ----------------
export const BUCKY: Outfit = { jacket: "#2d3440", pants: "#252a33", boots: "#1c1f26", hat: "hair", hair: "#3a2a22" };
export const CIVIL = (v: number): Outfit => ({ jacket: ["#3f6fb5", "#8c3b4a", "#5d7a3a"][v % 3], pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: ["#5a3b2a", "#2a201a", "#c99a50"][v % 3] });
export { INK, shade };
HERO_HOOKS.capNoShield = { ...HERO_HOOKS.cap, prop: undefined };

// ================= Spider-Man video cast =================
import type { Expr } from "./toon";
type EyeStyle = "norm" | "angry" | "shock" | "happy" | "venom";
const eyeStyle = (e: Expr): EyeStyle =>
  e === "stern" || e === "pained" ? "angry" : e === "shock" || e === "nervous" || e === "dazed" ? "shock" : e === "grin" || e === "laugh" || e === "relief" || e === "relief_open" || e === "smile_closed" ? "happy" : "norm";
/** big mask eyes (white with a thick black rim) */
const maskEyes = (p: Pen, c: HeroCtx, style: EyeStyle, rim = INK, fill = "#ffffff") => {
  const u = c.u, cy = c.hc - 4 * u, fx = 6 * u * c.facing;
  for (const s of [-1, 1]) {
    const cx = 300 + fx + s * 24 * u;
    let pts: P2[];
    if (style === "shock") pts = ellPts(cx, cy, 17 * u, 20 * u);
    else if (style === "happy") { pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + (Math.PI * i) / 16; pts.push([cx + 18 * u * Math.cos(a), cy + 4 * u + 13 * u * Math.sin(a)]); } pts.push([cx + 18 * u, cy + 8 * u], [cx - 18 * u, cy + 8 * u]); }
    else if (style === "angry") pts = [[cx - s * 4 * u, cy - 2 * u], [cx + s * 20 * u, cy - 14 * u], [cx + s * 18 * u, cy + 10 * u], [cx + s * 2 * u, cy + 12 * u]].map(([x, y]) => [x, y] as P2);
    else if (style === "venom") pts = [[cx - s * 8 * u, cy + 4 * u], [cx + s * 16 * u, cy - 20 * u], [cx + s * 20 * u, cy + 2 * u], [cx + s * 12 * u, cy + 14 * u], [cx - s * 2 * u, cy + 14 * u]].map(([x, y]) => [x, y] as P2);
    else pts = ellPts(cx + s * 2 * u, cy - 2 * u, 14 * u, 21 * u, 0, 360, s * 32);
    p.poly(pts, fill, 4.5 * u);
    if (rim !== INK) p.poly(pts, null, 4.5 * u);
  }
};
const webLines = (p: Pen, c: HeroCtx, col: string) => {
  const u = c.u, cx = 300, cy = c.hc - 4 * u;
  for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5; p.stroke([[cx, cy], [cx + Math.cos(a) * c.W, cy + Math.sin(a) * c.W]], 1.4 * u, col); }
  for (const r of [0.22, 0.42, 0.62]) p.arc(cx, cy, c.W * r, c.W * r * 0.9, 0, 360, 1.4 * u, col);
};
const fullMask = (p: Pen, c: HeroCtx, col: string, web: string | null, style: EyeStyle) => {
  p.clip(c.hp, () => { p.poly(c.hp, col, 0); if (web) webLines(p, c, web); });
  p.inkRing(c.hp, c.ow, c.thick);
  maskEyes(p, c, style);
};
const spider = (p: Pen, x: number, y: number, s: number, col: string) => {
  p.ell(x, y - 4 * s, 4 * s, 5 * s, col, 0); p.ell(x, y + 6 * s, 5 * s, 8 * s, col, 0);
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const yy = y - 4 * s + k * 4 * s;
    p.stroke([[x, yy], [x + side * 10 * s, yy - 6 * s + k * 3 * s], [x + side * 15 * s, yy + (k - 1.5) * 6 * s]], 1.6 * s, col);
  }
};
const bigSpider = (p: Pen, x: number, y: number, s: number, col: string) => { // the black suit's chest emblem (legs over the shoulders)
  p.ell(x, y - 6 * s, 6 * s, 8 * s, col, 0); p.ell(x, y + 10 * s, 7 * s, 12 * s, col, 0);
  for (const side of [-1, 1]) {
    p.stroke([[x, y - 8 * s], [x + side * 22 * s, y - 26 * s], [x + side * 40 * s, y - 34 * s]], 4 * s, col);
    p.stroke([[x, y - 4 * s], [x + side * 24 * s, y - 12 * s], [x + side * 42 * s, y - 6 * s]], 4 * s, col);
    p.stroke([[x, y + 6 * s], [x + side * 24 * s, y + 14 * s], [x + side * 36 * s, y + 30 * s]], 4 * s, col);
    p.stroke([[x, y + 12 * s], [x + side * 18 * s, y + 30 * s], [x + side * 22 * s, y + 50 * s]], 4 * s, col);
  }
};

HERO_HOOKS.spidey = {
  torso: (p, c) => {
    for (const s of [-1, 1]) p.poly([[c.tcx + s * 0.55 * c.Ta, c.chin + 0.25 * c.HH], [c.tcx + s * 2 * c.Ta, c.chin + 0.1 * c.HH], [c.tcx + s * 2 * c.Ta, c.torsoBot], [c.tcx + s * 0.4 * c.Ta, c.torsoBot]], "#2a4fb5", 0);
    for (let k = 0; k < 4; k++) p.stroke([[c.tcx - 0.55 * c.Ta, c.chin + (0.1 + k * 0.17) * c.HH], [c.tcx + 0.55 * c.Ta, c.chin + (0.1 + k * 0.17) * c.HH]], 1.2 * c.u, "#7a1218");
    spider(p, c.tcx + 3 * c.u * c.facing, c.chin + 0.3 * c.HH, 1.6 * c.u / 2.36, INK);
  },
  head: (p, c) => fullMask(p, c, "#d62a32", "#7a1218", eyeStyle(c.expr)),
};
export const SPIDEY: Outfit = { jacket: "#d62a32", pants: "#2a4fb5", boots: "#d62a32", hero: "spidey", hat: null };

HERO_HOOKS.black = {
  torso: (p, c) => bigSpider(p, c.tcx + 3 * c.u * c.facing, c.chin + 0.32 * c.HH, 1.25 * c.u, "#f4f4f8"),
  head: (p, c) => fullMask(p, c, "#18181f", null, eyeStyle(c.expr) === "norm" ? "angry" : eyeStyle(c.expr)),
};
export const BLACK: Outfit = { jacket: "#18181f", pants: "#18181f", boots: "#18181f", hero: "black", hat: null };

/** unmasked Peter in the black suit (tired / angry faces readable) */
HERO_HOOKS.blackPeter = { torso: HERO_HOOKS.black.torso,
  head: (p, c) => { if (c.t >= 0 && c.expr === "stern") for (const s of [-1, 1]) p.ell(300 + s * 13 * c.u, c.hc + 9 * c.u, 9 * c.u, 3 * c.u, "rgba(80,60,110,.45)", 0); } };
export const PETER_BLACK: Outfit = { jacket: "#18181f", pants: "#18181f", boots: "#18181f", hero: "blackPeter", hat: "hair", hair: "#4a3022" };
export const PETER: Outfit = { jacket: "#4a6fa5", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#4a3022" };

/** halfway: red suit with black goo creeping over it, one venom eye */
HERO_HOOKS.goo = {
  torso: (p, c) => {
    HERO_HOOKS.spidey.torso!(p, c);
    const k = Math.min(1, Math.max(0, c.t / 2));
    for (let i = 0; i < 7; i++) p.ell(c.tcx - 0.8 * c.Ta + (i % 3) * 0.7 * c.Ta, c.chin + (0.05 + 0.2 * i / 2) * c.HH, (20 + 14 * k) * c.u, (16 + 10 * k) * c.u, "#121218", 0);
  },
  head: (p, c) => {
    p.clip(c.hp, () => { p.poly(c.hp, "#d62a32", 0); webLines(p, c, "#7a1218"); p.ell(300 - 30 * c.u, c.hc - 10 * c.u, 70 * c.u, 90 * c.u, "#121218", 0); });
    p.inkRing(c.hp, c.ow, c.thick);
    maskEyes(p, c, "venom");
  },
};
export const GOO: Outfit = { jacket: "#d62a32", pants: "#121218", boots: "#121218", hero: "goo", hat: null };

HERO_HOOKS.venom = {
  torso: (p, c) => bigSpider(p, c.tcx, c.chin + 0.32 * c.HH, 1.3 * c.u, "#f4f4f8"),
  head: (p, c) => {
    p.clip(c.hp, () => p.poly(c.hp, "#121218", 0));
    p.inkRing(c.hp, c.ow, c.thick);
    maskEyes(p, c, "venom");
    const u = c.u, my = c.hc + 30 * u, w = 46 * u, h = (c.expr === "laugh" || c.expr === "grin" ? 22 : 14) * u;
    const top: P2[] = [], bot: P2[] = [];
    for (let i = 0; i <= 12; i++) { const x = 300 - w + (2 * w * i) / 12, f = 1 - ((2 * i) / 12 - 1) ** 2; top.push([x, my - 4 * u * f]); bot.push([x, my + h * f]); }
    p.poly([...top, ...bot.reverse()], "#5a0f1e", 3 * u);
    for (let i = 0; i < 9; i++) { const x = 300 - w * 0.85 + (1.7 * w * i) / 8; p.poly([[x - 4.5 * u, my - 2 * u], [x + 4.5 * u, my - 2 * u], [x, my + 9 * u]], "#ffffff", 1.2 * u); p.poly([[x - 4 * u, my + h - 1 * u], [x + 4 * u, my + h - 1 * u], [x + 2 * u, my + h - 9 * u]], "#ffffff", 1.2 * u); }
    if (c.expr === "laugh") p.line([[300 + 10 * u, my + h * 0.6], [300 + 30 * u, my + h + 18 * u], [300 + 18 * u, my + h + 34 * u]], "#e05a78", 9 * u);
  },
};
export const VENOM: Outfit = { jacket: "#121218", pants: "#121218", boots: "#121218", hero: "venom", hat: null, skin: "#121218", build: "stout" };

export const MJ: Outfit = { jacket: "#2f8a5a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#c0452a", dress: "#2f8a5a" };
HERO_HOOKS.may = { head: (p, c) => { for (const s of [-1, 1]) p.ell(300 + 6 * c.u * c.facing + s * 13 * c.u, c.hc, 11 * c.u, 10 * c.u, null, 2.2 * c.u); p.stroke([[300 - 2 * c.u, c.hc], [300 + 2 * c.u, c.hc]], 2.2 * c.u); } };
export const MAY: Outfit = { jacket: "#8a6aa8", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#cfcfd6", dress: "#8a6aa8", hero: "may" };
HERO_HOOKS.goblin = {
  head: (p, c) => { const u = c.u, top = c.hc - c.Hb; p.poly([[300 - c.W * 0.5, c.hc - 10 * u], [300, top - 50 * u], [300 + c.W * 0.5, c.hc - 10 * u], [300 + c.W * 0.3, top + 20 * u], [300 - c.W * 0.3, top + 20 * u]], "#6a3a9a", c.ow); },
};
export const GOBLIN: Outfit = { jacket: "#4f8a3a", pants: "#3f6a2e", boots: "#6a3a9a", hero: "goblin", hat: null, skin: "#8cc152" };
export const THUG: Outfit = { jacket: "#5a5a66", pants: "#2e2e36", boots: "#1c1c22", hat: "cap", cap: "#2e2e36" };

// ================= Doomsday cast =================
/** Doctor Doom parody: green hood + cape, steel mask with slit eyes (glow orange when `t` < 0 is not used; glow via expr) */
HERO_HOOKS.doom = {
  behind: (p, c) => { // long green cape
    p.poly([[c.tcx - 1.0 * c.Ta, c.chin - 0.02 * c.HH], [c.tcx + 1.0 * c.Ta, c.chin - 0.02 * c.HH], [c.tcx + 1.55 * c.Ta, c.torsoBot + 1.25 * c.HH],
      [c.tcx - 1.55 * c.Ta, c.torsoBot + 1.25 * c.HH]], "#1f5a32", c.ow);
  },
  torso: (p, c) => { // steel chest plate edges + green tunic panel + belt with a round buckle
    for (const s of [-1, 1]) p.poly([[c.tcx + s * 0.45 * c.Ta, c.chin - 0.1 * c.HH], [c.tcx + s * 2 * c.Ta, c.chin - 0.1 * c.HH], [c.tcx + s * 2 * c.Ta, c.chin + 0.28 * c.HH], [c.tcx + s * 0.45 * c.Ta, c.chin + 0.16 * c.HH]], "#9aa3ad", 0);
    const by = c.torsoBot - 0.32 * c.HH;
    p.band([[c.tcx - 2 * c.Ta, by], [c.tcx + 2 * c.Ta, by]], "#4a3a26", 0.09 * c.HH, 1.6 * c.u);
    p.ell(c.tcx, by, 9 * c.u, 9 * c.u, "#d9b84a", 1.8 * c.u);
  },
  headBack: (p, c) => { // hood behind the head
    p.poly(rrect(300 - c.W * 0.62, c.hc - c.Hb * 1.12, 300 + c.W * 0.62, c.hc + c.Hb * 1.25, c.W * 0.3), "#1f5a32", c.ow);
  },
  head: (p, c) => {
    const u = c.u, fx = 5 * u * c.facing, glow = c.expr === "stern" || c.expr === "laugh" || c.expr === "grin";
    p.clip(c.hp, () => {
      p.poly(c.hp, "#a9b1bb", 0);
      p.ell(300 - 26 * u, c.hc - 20 * u, 26 * u, 40 * u, "#c9d0d8", 0); // sheen
      p.stroke([[300 + fx, c.hc - c.Hb], [300 + fx, c.hc + c.Hb]], 2 * u, "#6f7884"); // centre seam
      // brow ridge + cheek plates
      p.poly([[300 - c.W * 0.5, c.hc - 22 * u], [300 + c.W * 0.5, c.hc - 22 * u], [300 + c.W * 0.5, c.hc - 14 * u], [300 - c.W * 0.5, c.hc - 14 * u]], "#7d8692", 0);
      for (const s of [-1, 1]) p.stroke([[300 + fx + s * 34 * u, c.hc + 12 * u], [300 + fx + s * 22 * u, c.hc + 40 * u]], 2.4 * u, "#6f7884");
      for (const s of [-1, 1]) for (const k of [0, 1]) p.dot(300 + fx + s * (44 - k * 6) * u, c.hc + (8 + k * 30) * u, 2.6 * u, "#5d6570");
    });
    p.inkRing(c.hp, c.ow, c.thick);
    // hood rim framing the mask
    const top = c.hc - c.Hb;
    p.poly([[300 - c.W * 0.62, c.hc + c.Hb * 0.6], [300 - c.W * 0.58, c.hc - c.Hb * 0.5], [300 - c.W * 0.3, top - 10 * u], [300 + c.W * 0.3, top - 10 * u],
      [300 + c.W * 0.58, c.hc - c.Hb * 0.5], [300 + c.W * 0.62, c.hc + c.Hb * 0.6], [300 + c.W * 0.46, c.hc + c.Hb * 0.4], [300 + c.W * 0.4, c.hc - c.Hb * 0.55],
      [300, top + 8 * u], [300 - c.W * 0.4, c.hc - c.Hb * 0.55], [300 - c.W * 0.46, c.hc + c.Hb * 0.4]], "#24683a", c.ow * 0.8);
    // eye slits
    for (const s of [-1, 1]) {
      const cx = 300 + fx + s * 22 * u, cy = c.hc - 6 * u;
      const pts: P2[] = [[cx - 15 * u, cy - (s < 0 ? 4 : 0) * u], [cx + 15 * u, cy - (s > 0 ? 4 : 0) * u], [cx + 13 * u, cy + 5 * u], [cx - 13 * u, cy + 5 * u]];
      p.poly(pts, "#120d14", 2 * u);
      if (glow) { p.ell(cx, cy + 1 * u, 7 * u, 3 * u, "#ff9a2a", 0); p.ell(cx, cy + 1 * u, 3.5 * u, 1.6 * u, "#fff0b0", 0); }
    }
    // mouth grille
    const my = c.hc + 30 * u;
    p.poly(rrect(300 + fx - 20 * u, my - 6 * u, 300 + fx + 20 * u, my + 6 * u, 3 * u), "#2a2630", 2 * u);
    for (let k = -1; k <= 1; k++) p.stroke([[300 + fx + k * 9 * u, my - 6 * u], [300 + fx + k * 9 * u, my + 6 * u]], 2 * u, "#6f7884");
  },
};
export const DOOM: Outfit = { jacket: "#2a6b3e", pants: "#6f7884", boots: "#5d6570", hero: "doom", hat: null, skin: "#a9b1bb", belt: null };
/** Cap with a broken shield (last stand) */
HERO_HOOKS.capBroken = { ...HERO_HOOKS.cap, prop: (p, c) => {
  const [hx, hy] = c.hands[0], r = 0.36 * c.HH, x = hx - 0.05 * c.HH, y = hy - 0.1 * c.HH;
  p.clip([[x - r - 10, y - r - 10], [x + r * 0.35, y - r - 10], [x - r * 0.1, y], [x + r * 0.5, y + r + 10], [x - r - 10, y + r + 10]], () => {
    for (const [k, col] of [[1, "#d8333a"], [0.78, "#f2f2f2"], [0.56, "#d8333a"], [0.36, "#2f5fc9"]] as const) p.ell(x, y, r * k, r * k, col, k === 1 ? c.ow : 1.5 * c.u);
  });
  p.line([[x + r * 0.35, y - r], [x - r * 0.1, y], [x + r * 0.5, y + r]], "#241726", 4 * c.u);
} };
export const CAP_BROKEN: Outfit = { ...CAP, hero: "capBroken" };

// ================= "Doom ne kadar güçlü?" cast =================
/** Purple Man: purple skin, purple suit */
export const PURPLE: Outfit = { jacket: "#5a2a8a", pants: "#4a2272", boots: "#2a1440", hat: "hair", hair: "#2a1440", skin: "#b07ad8" };
/** Silver Surfer: chrome skin and body, surfboard behind */
HERO_HOOKS.surfer = {
  behind: (p, c) => { // board standing behind him
    p.ell(c.tcx + 1.6 * c.Ta, c.chin + 0.6 * c.HH, 0.22 * c.HH, 1.05 * c.HH, "#d9e2ec", c.ow * 0.8);
    p.ell(c.tcx + 1.6 * c.Ta - 0.05 * c.HH, c.chin + 0.4 * c.HH, 0.08 * c.HH, 0.6 * c.HH, "#ffffff", 0);
  },
  head: (p, c) => { p.clip(c.hp, () => { p.ell(300 - 26 * c.u, c.hc - 26 * c.u, 24 * c.u, 36 * c.u, "#ffffff", 0); }); },
  torso: (p, c) => { p.ell(c.tcx - 0.6 * c.Ta, c.chin + 0.3 * c.HH, 0.35 * c.Ta, 0.3 * c.HH, "#f2f6fa", 0); },
};
export const SURFER: Outfit = { jacket: "#b9c4d0", pants: "#a9b4c0", boots: "#a9b4c0", hero: "surfer", hat: null, skin: "#c9d3de", belt: null };
/** Doctor Strange: blue tunic, red cloak, grey temples, goatee, amulet */
const cloak = (col: string) => (p: Pen, c: HeroCtx) => {
  p.poly([[c.tcx - 1.0 * c.Ta, c.chin - 0.05 * c.HH], [c.tcx + 1.0 * c.Ta, c.chin - 0.05 * c.HH], [c.tcx + 1.5 * c.Ta, c.torsoBot + 1.1 * c.HH],
    [c.tcx - 1.5 * c.Ta, c.torsoBot + 1.1 * c.HH]], col, c.ow);
  for (const s of [-1, 1]) p.poly([[c.tcx + s * 0.5 * c.Ta, c.chin - 0.05 * c.HH], [c.tcx + s * 1.45 * c.Ta, c.chin - 0.55 * c.HH], [c.tcx + s * 1.25 * c.Ta, c.chin + 0.1 * c.HH]], col, c.ow * 0.8);
};
const amulet = (p: Pen, c: HeroCtx) => { const y = c.chin + 0.15 * c.HH; p.ell(c.tcx, y, 11 * c.u, 11 * c.u, "#e8c45a", 2 * c.u); p.ell(c.tcx, y, 6 * c.u, 4 * c.u, "#5aff9a", 1.4 * c.u); };
HERO_HOOKS.strange = {
  behind: cloak("#c3242b"),
  torso: (p, c) => { p.band([[c.tcx - 2 * c.Ta, c.torsoBot - 0.35 * c.HH], [c.tcx + 2 * c.Ta, c.torsoBot - 0.35 * c.HH]], "#e8c45a", 0.08 * c.HH, 1.4 * c.u); amulet(p, c); },
  head: (p, c) => {
    const u = c.u; helm(p, c, "#2a2228", 0.3, 1.04);
    for (const s of [-1, 1]) p.ell(300 + s * c.W * 0.47, c.hc - c.Hb * 0.35, 7 * u, 14 * u, "#e8e8ee", 1.6 * u);
    p.poly([[300 - 12 * u, c.hc + c.Hb * 0.62], [300 + 12 * u, c.hc + c.Hb * 0.62], [300, c.hc + c.Hb * 1.0]], "#2a2228", 1.6 * u);
  },
};
export const STRANGE: Outfit = { jacket: "#2a3f8a", pants: "#1f2a5a", boots: "#2a2030", hero: "strange", hat: null, belt: null };
/** Mephisto: red skin, horns, dark cape */
HERO_HOOKS.mephisto = {
  behind: cloak("#2a0a14"),
  head: (p, c) => {
    const u = c.u, top = c.hc - c.Hb;
    for (const s of [-1, 1]) p.poly([[300 + s * 22 * u, top + 16 * u], [300 + s * 62 * u, top - 46 * u], [300 + s * 44 * u, top + 24 * u]], "#1a0a10", 2.2 * u);
    p.poly([[300 - 14 * u, c.hc + c.Hb * 0.6], [300 + 14 * u, c.hc + c.Hb * 0.6], [300, c.hc + c.Hb * 1.05]], "#1a0a10", 1.6 * u);
  },
};
export const MEPHISTO: Outfit = { jacket: "#8a1424", pants: "#5a0a16", boots: "#2a0a10", hero: "mephisto", hat: null, skin: "#e0303a", build: "stout", belt: null };
/** Doom as Sorcerer Supreme: red cloak + amulet over the usual armour */
HERO_HOOKS.doomSorc = { ...HERO_HOOKS.doom, behind: cloak("#c3242b"), torso: (p, c) => { HERO_HOOKS.doom.torso!(p, c); amulet(p, c); } };
export const DOOM_SORC: Outfit = { ...DOOM, hero: "doomSorc" };
/** God Emperor Doom: white robe, gold mask trim */
HERO_HOOKS.doomGod = { ...HERO_HOOKS.doom, behind: cloak("#f2efe6"),
  headBack: (p, c) => { HERO_HOOKS.doom.headBack!(p, c); const u = c.u, top = c.hc - c.Hb; for (let k = -2; k <= 2; k++) p.poly([[300 + k * 22 * u - 9 * u, top - 4 * u], [300 + k * 24 * u, top - (40 - Math.abs(k) * 8) * u], [300 + k * 22 * u + 9 * u, top - 4 * u]], "#f1c94e", 2 * u); } };
export const DOOM_GOD: Outfit = { ...DOOM, jacket: "#f2efe6", pants: "#d8d2c0", boots: "#e8c45a", hero: "doomGod" };

// ---------------- Nick Fury ----------------
HERO_HOOKS.fury = {
  behind: (p, c) => { // long black coat tails
    p.poly([[c.tcx - 0.62 * c.Ta, c.chin + 0.1 * c.HH], [c.tcx + 0.62 * c.Ta, c.chin + 0.1 * c.HH], [c.tcx + 0.95 * c.Ta, c.torsoBot + 0.75 * c.HH], [c.tcx - 0.95 * c.Ta, c.torsoBot + 0.75 * c.HH]], "#15151b", c.ow);
  },
  head: (p, c) => { // eye patch with strap
    const u = c.u, ex = 300 - 22 * u + 7 * u * c.facing, ey = c.hc - 4 * u;
    p.stroke([[300 - c.W * 0.5, c.hc - 22 * u], [300 + c.W * 0.5, c.hc + 2 * u]], 3.2 * u, INK);
    p.ell(ex, ey, 13 * u, 11 * u, "#121216", 2 * u);
  },
};
export const FURY: Outfit = { jacket: "#1d1d24", pants: "#1d1d24", boots: "#121216", hero: "fury", hat: null, skin: "#8a5a3c", belt: null };

// ---------------- Hulk ----------------
HERO_HOOKS.hulk = {
  torso: (p, c) => { for (const s of [-1, 1]) p.arc(c.tcx + s * 0.22 * c.Ta, c.chin + 0.28 * c.HH, 0.2 * c.Ta, 0.12 * c.HH, 20, 160, 2.2 * c.u, "#3f7a28"); },
};
export const HULK: Outfit = { jacket: "#5fae3e", pants: "#6a3a9a", boots: "#5fae3e", hero: "hulk", hat: "hair", hair: "#1c1c1c", skin: "#5fae3e", build: "stout", belt: null };

// ---------------- "SEN": the viewer, in a hoodie or in a Stark suit ----------------
export const YOU: Outfit = { jacket: "#ff8a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22" };
HERO_HOOKS.suit = { torso: HERO_HOOKS.iron.torso, prop: HERO_HOOKS.iron.prop };
HERO_HOOKS.suitBlack = { torso: (p, c) => { const x = c.tcx + 3 * c.u * c.facing, y = c.chin + 0.3 * c.HH; p.ell(x, y, 13 * c.u, 13 * c.u, "#9b5aff", 2.5 * c.u); p.ell(x, y, 7 * c.u, 7 * c.u, "#ffffff", 0); },
  prop: (p, c) => { for (const [hx, hy] of c.hands) { p.ell(hx, hy, 9 * c.u, 9 * c.u, "#2a2a33", 2 * c.u); p.ell(hx, hy, 4 * c.u, 4 * c.u, "#c9a0ff", 0); } } };
export const YOU_RED: Outfit = { ...YOU, jacket: "#c8262c", pants: "#b52328", boots: "#e8b93a", hero: "suit" };
export const YOU_BLACK: Outfit = { ...YOU, jacket: "#26262e", pants: "#1d1d24", boots: "#3a3a46", hero: "suitBlack" };

// ---------------- alien invader ----------------
HERO_HOOKS.alien = {
  headBack: (p, c) => { for (const s of [-1, 1]) { const top = c.hc - c.Hb; p.stroke([[300 + s * 20 * c.u, top + 10 * c.u], [300 + s * 38 * c.u, top - 40 * c.u]], 3 * c.u, INK); p.ell(300 + s * 38 * c.u, top - 44 * c.u, 8 * c.u, 8 * c.u, "#ff4fa8", 2 * c.u); } },
};
export const ALIEN: Outfit = { jacket: "#4a3a6a", pants: "#3a2a5a", boots: "#2a1a40", hero: "alien", hat: null, skin: "#8ad07a", belt: null };
