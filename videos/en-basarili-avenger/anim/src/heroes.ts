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
