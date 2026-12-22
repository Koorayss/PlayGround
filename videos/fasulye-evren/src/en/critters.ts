// Original cartoon animals & objects for the English shorts. Every critter faces RIGHT; canvas sizes noted per function.
import { Pen, P2, INK, rrect, curve, ellPts } from "../toon";
const sn = Math.sin, cs = Math.cos;
type Mood = "sly" | "shock" | "dizzy" | "calm" | "evil";
const eyeAt = (p: Pen, x: number, y: number, r: number, m: Mood, col = "#ffffff") => {
  if (m === "dizzy") { const pts: P2[] = []; for (let i = 0; i < 40; i++) pts.push([x + (r * i / 40) * cs(i * 0.45), y + (r * i / 40) * sn(i * 0.45)]); p.ell(x, y, r * 1.1, r * 1.1, col, 5); p.stroke(pts, 5); return; }
  p.ell(x, y, r, m === "shock" ? r * 1.25 : r, col, 6); p.dot(x + r * 0.25, y + r * 0.1, m === "shock" ? r * 0.28 : r * 0.48);
  if (m === "sly" || m === "evil" || m === "calm") { p.clip(ellPts(x, y, r + 1, r + 1), () => p.poly([[x - r * 1.6, y - r * 1.6], [x + r * 1.6, y - r * 1.6], [x + r * 1.6, y + (m === "evil" ? r * 0.25 : -r * 0.1)], [x - r * 1.6, y - (m === "evil" ? r * 0.75 : r * 0.1)]], INK, 0)); }
};

export type Quad = { body: string; belly: string; mane?: string; spots?: boolean; stripes?: boolean; tail: string; slim?: number; mood?: Mood; mouth?: "open" | "smirk" | "flat"; tear?: boolean; horns?: boolean };
/** four-legged animal, 700 x 460; run = gallop phase in cycles (null = standing) */
export const quad = (o: Quad, runSpeed: number) => (p: Pen, lt: number) => {
  const f = lt * runSpeed * 6.283, run = runSpeed > 0, sl = o.slim ?? 1, by = 235 + (run ? 12 * sn(f) : 0), lg = run ? 60 : 0;
  const leg = (x: number, ph: number, col: string) => { const s = run ? sn(f + ph) : 0, foot: P2 = [x + lg * 1.35 * s, 420 - (run ? Math.max(0, cs(f + ph)) * 60 : 0)];
    const pts = curve([x, by + 30], [x + lg * 0.3 * s + 14, by + 100], foot); p.stroke(pts, 44 * Math.sqrt(sl)); p.stroke(pts, 32 * Math.sqrt(sl), col); p.ell(foot[0] + 8, foot[1] + 4, 26, 15, o.belly, 6); };
  leg(215, 2.2, o.tail); leg(450, 3.6, o.tail);
  const tl = curve([150, by - 10], [70, by - 40 + 30 * sn(lt * 7)], [30, by - 120 + 26 * sn(lt * 7 + 1)]); p.stroke(tl, 30); p.stroke(tl, 18, o.body); p.ell(30, by - 122 + 26 * sn(lt * 7 + 1), 24, 28, o.mane ?? INK, 6);
  const B = ellPts(320, by, 200, 78 * sl); p.poly(B, o.body, 10);
  p.clip(B, () => { p.ell(330, by + 70 * sl, 170, 36, o.belly, 0);
    if (o.spots) for (let i = 0; i < 26; i++) p.dot(140 + (i % 9) * 43 + (i % 2) * 14, by - 52 + Math.floor(i / 9) * 38 + (i % 3) * 7, 8 + (i % 3) * 2);
    if (o.stripes) for (let i = 0; i < 8; i++) p.poly([[150 + i * 46, by - 100], [172 + i * 46, by - 100], [160 + i * 46, by + 40]], INK, 0); });
  p.ol = 10; leg(180, 0, o.body); leg(480, 1.4, o.body);
  const hx = 545, hy = by - 95 + (run ? 6 * sn(f + 1) : 4 * sn(lt * 3));
  const nk: P2[] = [[470, by - 20], [hx - 10, hy + 20]]; p.stroke(nk, 104 * sl); p.stroke(nk, 84 * sl, o.body);
  if (o.mane && !o.stripes) { const m: P2[] = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, r = i % 4 < 2 ? 122 : 104; m.push([hx - 14 + r * cs(a), hy + 6 + r * sn(a)]); } p.poly(m, o.mane, 10); }
  if (o.stripes) p.poly([[430, by - 60], [470, by - 170], [500, hy - 90], [540, hy - 70], [500, by - 40]], INK, 4);
  if (o.horns) for (const s of [-1, 1]) { const h = curve([hx + s * 18, hy - 50], [hx + s * 40 - 10, hy - 110], [hx + s * 22 - 30, hy - 160]); p.stroke(h, 16); }
  for (const s of [-1, 1]) p.ell(hx + s * 48 - 6, hy - 58, 20, o.stripes ? 32 : 22, o.body, 8);
  p.ell(hx, hy, 74, 70, o.body, 10); p.ell(hx + 46, hy + 26, 50, 34, o.belly, 8);
  if (o.stripes) for (const k of [-24, 0, 24]) p.stroke([[hx + k * 0.8, hy - 64], [hx + k * 0.5, hy - 36]], 9);
  if (o.spots) for (const [a, b] of [[-46, -10], [-34, -40], [-50, 20], [-10, -52]]) p.dot(hx + a, hy + b, 7);
  p.ell(hx + 86, hy + 10, 17, 13, INK, 0);
  const m = o.mood ?? "sly"; eyeAt(p, hx - 6, hy - 16, 20, m); eyeAt(p, hx + 40, hy - 18, 19, m);
  if (o.tear) p.stroke([[hx + 30, hy + 2], [hx + 24, hy + 30]], 7);
  if (o.mouth === "open") { p.poly(ellPts(hx + 52, hy + 44, 34, 28), "#5a1e28", 7); p.ell(hx + 50, hy + 58, 18, 10, "#e86e78", 0); for (const k of [30, 68]) p.poly([[hx + k, hy + 22], [hx + k + 14, hy + 22], [hx + k + 7, hy + 44]], "#ffffff", 3); }
  else if (o.mouth === "flat") p.stroke([[hx + 24, hy + 44], [hx + 76, hy + 44]], 7); else p.stroke(curve([hx + 18, hy + 38], [hx + 50, hy + 56], [hx + 84, hy + 32]), 7);
};
export const LION: Quad = { body: "#eea63e", belly: "#fbdc9c", mane: "#9a4a1e", tail: "#c9822a" };
export const CHEETAH: Quad = { body: "#f7c44e", belly: "#fff0c4", tail: "#d09a34", spots: true, slim: 0.68, tear: true };
export const ZEBRA: Quad = { body: "#f7f5ef", belly: "#dedbd2", tail: "#c4c0b6", stripes: true, slim: 0.9, mood: "calm", mouth: "flat" };
export const GAZELLE: Quad = { body: "#cf8a4a", belly: "#fff0dc", tail: "#a86a34", slim: 0.6, horns: true, mood: "calm", mouth: "flat" };

/** lion's face squashed on the lens, 700 x 700 */
export const lionSplat = (p: Pen) => {
  const m: P2[] = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283, r = i % 4 < 2 ? 335 : 285; m.push([350 + r * cs(a), 350 + r * 0.96 * sn(a)]); } p.poly(m, "#9a4a1e", 14);
  for (const s of [-1, 1]) p.ell(350 + s * 190, 170, 52, 52, "#eea63e", 12);
  p.ell(350, 360, 235, 215, "#eea63e", 14); for (const s of [-1, 1]) p.ell(350 + s * 85, 445, 100, 76, "#fbdc9c", 10);
  eyeAt(p, 255, 300, 56, "dizzy"); eyeAt(p, 445, 300, 56, "dizzy"); p.ell(350, 385, 52, 34, INK, 0); p.stroke([[350, 410], [350, 460]], 10);
  p.poly(ellPts(350, 520, 80, 44), "#5a1e28", 10); p.poly(rrect(330, 510, 420, 640, 42), "#e86e78", 9); p.stroke([[376, 530], [376, 600]], 6);
  for (const s of [-1, 1]) for (const k of [0, 1, 2]) p.stroke([[350 + s * 150, 430 + k * 22], [350 + s * 250, 415 + k * 34]], 6);
  for (const s of [-1, 1]) { p.ell(350 + s * 280, 585, 66, 58, "#eea63e", 12); p.ell(350 + s * 280, 598, 28, 22, "#d8707a", 5); }
};

/** 800 x 420 */
export const shark = (mouth: number) => (p: Pen, lt: number) => {
  const w = 14 * sn(lt * 7), top = "#6f8aa0";
  p.poly([[130, 210], [30, 90 + w * 2], [70, 210], [36, 330 + w * 2]], top, 10);
  p.poly([[360, 120], [410, 14], [470, 118]], top, 10);
  const B: P2[] = [...curve([110, 210], [330, 60], [610, 110], 16), ...curve([610, 110], [720, 140], [766, 190], 8), ...curve([766, 190], [600, 330], [420, 320], 14), ...curve([420, 320], [240, 300], [110, 210], 10)];
  p.poly(B, top, 11); p.clip(B, () => p.poly([[60, 420], [60, 262], [400, 250], [800, 214], [800, 420]], "#f1f5f7", 0)); p.poly(B, null, 11);
  p.poly([[430, 270], [360, 390 + w], [510, 290]], top, 10);
  for (let i = 0; i < 4; i++) p.stroke(curve([520 + i * 20, 170], [506 + i * 20, 200], [518 + i * 20, 236]), 6);
  eyeAt(p, 656, 158, 23, "evil");
  const o = mouth * (0.6 + 0.4 * sn(lt * 10)), M: P2[] = [[600, 232], [745, 214], [700, 240 + 74 * o], [630, 246 + 60 * o]]; p.poly(M, "#5a1e28", 8);
  for (let i = 0; i < 5; i++) p.poly([[612 + i * 25, 231 - i * 3], [634 + i * 25, 228 - i * 3], [624 + i * 25, 254 - i * 2]], "#ffffff", 3);
};
/** little fish, 260 x 180 */
export const fish = (col: string, m: Mood = "shock") => (p: Pen, lt: number) => { const w = 14 * sn(lt * 16); p.poly([[70, 90], [10, 40 + w], [10, 140 + w]], col, 8); p.ell(150, 90, 88, 54, col, 9); p.poly([[130, 40], [170, 8], [184, 46]], col, 7); eyeAt(p, 190, 76, 19, m); p.ell(222, 112, 9, 12, "#5a1e28", 4); };

/** 700 x 420, wings beat fast */
export const dragonfly = (p: Pen, lt: number) => {
  const b = sn(lt * 55); const W = (x: number, a: number, L: number) => { p.g.globalAlpha = 0.82; const pts = ellPts(x + cs(a) * L / 2, 200 + sn(a) * L / 2, L / 2, 32, 0, 360, (a * 180) / Math.PI); p.poly(pts, "#c9f4ff", 7); p.g.globalAlpha = 1; p.stroke([[x, 200], [x + cs(a) * L * 0.9, 200 + sn(a) * L * 0.9]], 4); };
  W(420, -1.9 + 0.35 * b, 210); W(470, -1.35 + 0.35 * b, 210);
  for (let i = 0; i < 8; i++) p.ell(70 + i * 40, 225 - 10 * sn(lt * 5 + i * 0.5) * (1 - i / 8), 29, 16 + i * 0.7, i % 2 ? "#14b8b0" : "#3fe0c4", 7);
  p.ell(440, 212, 82, 50, "#1fa7c9", 9); for (const k of [400, 440, 480]) p.stroke(curve([k, 252], [k + 10, 290], [k + 34, 300]), 9);
  W(400, 1.95 - 0.35 * b, 150); 
  p.ell(556, 206, 50, 46, "#2bc7b0", 9);
  for (const [x, y] of [[540, 172], [596, 178]]) { p.ell(x, y, 40, 44, "#e8433e", 8); p.dot(x + 10, y + 4, 12); p.ell(x - 10, y - 16, 9, 11, "#ffd0c8", 0); }
  p.stroke(curve([560, 236], [586, 250], [604, 226]), 7);
};
/** 200 x 160 */
export const mosquito = (m: Mood) => (p: Pen, lt: number) => { const b = sn(lt * 70); for (const a of [-2.0, -1.3]) p.poly(ellPts(90 + cs(a + 0.3 * b) * 40, 80 + sn(a + 0.3 * b) * 40, 42, 13, 0, 360, ((a + 0.3 * b) * 180) / 3.14), "#dff6ff", 4); p.ell(80, 92, 46, 17, "#6a5a66", 6); p.ell(132, 84, 24, 22, "#7a6a76", 6); p.stroke([[150, 92], [190, 112]], 6); eyeAt(p, 136, 78, 13, m); for (const k of [60, 84, 108]) p.stroke([[k, 104], [k - 8, 140]], 5); };

/** 600 x 420; toy = plastic fake with wind-up key */
export const snail = (m: Mood, toy = false) => (p: Pen, lt: number) => {
  const s = toy ? 0 : 10 * sn(lt * 5), skin = toy ? "#8fe07a" : "#c9b06a", sh = toy ? "#ff6fae" : "#a8482e", sh2 = toy ? "#ffd0e4" : "#d9824a";
  const B: P2[] = [...curve([40 - s, 392], [200, 330], [360, 330], 10), ...curve([360, 330], [440, 320], [440, 220], 8), ...curve([440, 220], [490, 170], [544, 224], 8), ...curve([544, 224], [560, 350], [500 + s, 392], 8)];
  p.poly(B, skin, 11);
  p.ell(250, 220, 158, 150, sh, 12); const sp: P2[] = []; for (let i = 0; i < 70; i++) { const r = 128 * (1 - i / 70); sp.push([250 + r * cs(i * 0.24 + 1), 222 + r * 0.95 * sn(i * 0.24 + 1)]); } p.stroke(sp, 30, sh2); p.stroke(sp, 8);
  for (const [x, d] of [[466, -14], [520, 14]]) { const tx = x + d + 5 * sn(lt * 3 + d), st: P2[] = [[x, 210], [tx, 100]]; p.stroke(st, 30); p.stroke(st, 16, skin); eyeAt(p, tx, 84, 33, m); }
  if (m === "evil") { p.stroke(curve([470, 282], [512, 306], [548, 268]), 9); } else p.stroke(curve([474, 280], [506, 298], [540, 280]), 8);
  if (toy) { p.stroke([[250, 70], [250, 40]], 20); for (const k of [-1, 1]) p.ell(250 + k * 40, 26, 38, 22, "#ffd23a", 9); p.ell(180, 140, 40, 20, "#ffffff", 0, 0, 360, -35);
    p.poly(rrect(170, 268, 340, 340, 12), "#ffffff", 7); p.g.font = "900 50px Inter"; p.g.textAlign = "center"; p.g.fillStyle = "#e0222b"; p.g.fillText("TOY", 255, 322); }
};
/** money heap, 700 x 420 */
export const money = (p: Pen) => { for (let r = 0; r < 5; r++) for (let i = 0; i < 6 - r; i++) { const x = 40 + r * 52 + i * 104, y = 350 - r * 62; p.poly(rrect(x, y, x + 100, y + 60, 8), r % 2 ? "#5fbf5a" : "#4aa84a", 7); p.poly([[x + 38, y], [x + 62, y], [x + 62, y + 60], [x + 38, y + 60]], "#f4ecd0", 4); p.g.font = "900 34px Inter"; p.g.fillStyle = INK; p.g.textAlign = "center"; p.g.fillText("$", x + 50, y + 43); } };
/** steel box; open shows the inside, 600 x 480 */
export const steelBox = (open: boolean) => (p: Pen) => {
  p.poly(rrect(60, 90, 540, 460, 18), "#7f8c9c", 13); p.poly(rrect(100, 130, 500, 420, 12), open ? "#1b1a26" : "#9aa8b8", 9);
  if (!open) { p.ell(300, 275, 74, 74, "#5d6878", 9); for (let i = 0; i < 3; i++) p.stroke([[300 + 60 * cs(i * 1.047), 275 + 60 * sn(i * 1.047)], [300 - 60 * cs(i * 1.047), 275 - 60 * sn(i * 1.047)]], 14, "#d5dce4"); p.ell(300, 275, 18, 18, "#d5dce4", 6); }
  for (const x of [80, 520]) for (const y of [112, 438]) p.dot(x, y, 9);
};
/** plane 800 x 380 */
export const plane = (p: Pen) => { p.poly([[90, 170], [30, 40], [110, 40], [190, 160]], "#e0303a", 10); p.poly([...curve([60, 200], [380, 90], [700, 140], 14), ...curve([700, 140], [800, 200], [700, 250], 8), ...curve([700, 250], [380, 280], [60, 200], 14)], "#f7f7fa", 11); for (let i = 0; i < 7; i++) p.ell(260 + i * 52, 175, 15, 18, "#5ac0f0", 6); p.poly([[640, 150], [716, 156], [744, 188], [640, 184]], "#5ac0f0", 7); p.poly([[360, 225], [500, 225], [330, 360], [250, 360]], "#d5dce4", 10); };
/** small wooden boat with a snail skipper, 700 x 640 */
export const snailBoat = (p: Pen, lt: number) => { p.stroke([[330, 60], [330, 480]], 22); p.stroke([[330, 60], [330, 480]], 10, "#8a5a34"); p.poly([[345, 70], [345, 330], [590, 330]], "#fff6e6", 10); p.poly([[318, 110], [318, 330], [170, 330]], "#e0303a", 10);
  p.g.save(); p.g.translate(250, 270); p.g.scale(0.6, 0.6); snail("evil")(p, lt); p.g.restore();
  p.poly([[60, 470], [660, 470], [560, 610], [150, 610]], "#a8683a", 12); p.stroke([[90, 516], [630, 516]], 7); };
/** water in front of the boat 900 x 160 */
export const waves = (p: Pen, lt: number) => { const pts: P2[] = []; for (let i = 0; i <= 45; i++) pts.push([i * 20, 50 + 22 * sn(i * 0.55 + lt * 4)]); p.poly([...pts, [900, 170], [0, 170]], "#2a86c8", 0); p.stroke(pts, 10, "#ffffff"); };

/** glowing power orb 300 x 300 */
export const orb = (col: string, g: string) => (p: Pen, lt: number) => { for (let i = 3; i > 0; i--) { p.g.globalAlpha = 0.18; p.dot(150, 150, 95 + i * 16 + 5 * sn(lt * 5 + i), col); } p.g.globalAlpha = 1; p.ell(150, 150, 92, 92, col, 9); p.ell(118, 108, 22, 14, "#ffffff", 0, 0, 360, -35); p.g.font = "100px Inter, 'Noto Color Emoji'"; p.g.textAlign = "center"; p.g.fillStyle = "#fff"; p.g.fillText(g, 150, 188); };
/** flames trail 600 x 500, blows to the left */
export const flames = (p: Pen, lt: number) => { for (const [col, k] of [["#e8402a", 1], ["#ff9a2a", 0.72], ["#ffe45a", 0.42]] as const) { const pts: P2[] = [[560, 60 + (1 - k) * 170], [590, 250], [560, 440 - (1 - k) * 170]]; for (let i = 6; i >= 0; i--) { const y = 250 + (i - 3) * 58 * k; pts.push([560 - (380 + 120 * sn(lt * 22 + i * 2.1)) * k * (i % 2 ? 1 : 0.55), y]); } p.poly(pts, col, k === 1 ? 10 : 0); } };
/** speed lines 800 x 600 */
export const speedLines = (p: Pen, lt: number) => { for (let i = 0; i < 16; i++) { const y = 20 + i * 36, x = 900 - ((lt * 2600 + i * 377) % 1300); p.stroke([[x, y], [x + 260, y]], 7 + (i % 3) * 3, "#ffffff"); } };
/** 220 x 180 */
export const fly = (p: Pen, lt: number) => { const b = sn(lt * 70); for (const s of [-1, 1]) p.ell(100 + s * 30, 50 + 8 * b, 40, 22, "#dff6ff", 5, 0, 360, s * 30); p.ell(105, 100, 56, 40, "#3a3a4a", 7); for (const s of [0, 1]) p.ell(140 + s * 22, 82, 20, 22, "#e0303a", 5); };
/** 320 x 380 */
export const tomb = (p: Pen) => { p.poly([[40, 370], [40, 150], ...ellPts(160, 150, 120, 120, 180, 360), [280, 370]], "#9aa0ae", 11); p.g.font = "900 78px Inter"; p.g.textAlign = "center"; p.g.fillStyle = "#4a4f5c"; p.g.fillText("R.I.P", 160, 200); p.stroke([[90, 250], [230, 250]], 8, "#4a4f5c"); for (let i = 0; i < 5; i++) p.poly([[20 + i * 62, 374], [36 + i * 62, 334], [52 + i * 62, 374]], "#4f8e34", 5); };
/** dashed invisible person, 400 x 700 */
export const ghost = (p: Pen, lt: number) => { const g = p.g; for (const [w, c] of [[17, INK], [9, "#ffffff"]] as const) { g.setLineDash([34, 26]); g.lineDashOffset = -lt * 60; g.lineCap = "butt"; g.lineWidth = w; g.strokeStyle = c;
    const tr = (pts: P2[], cl: boolean) => { p.path(pts, cl); g.stroke(); }; tr(ellPts(200, 160, 118, 128), true); tr([[140, 292], [120, 510], [280, 510], [260, 292]], true); tr([[150, 512], [150, 680]], false); tr([[250, 512], [250, 680]], false); tr([[134, 330], [50, 450]], false); tr([[266, 330], [350, 450]], false); } g.setLineDash([]); };
/** eye cross-section, light passes straight through, 900 x 560 */
export const eyeDiagram = (p: Pen, lt: number) => {
  p.ell(480, 280, 230, 230, "#fffaf0", 13); p.arc(480, 280, 212, 212, -62, 62, 18, "#e8707a"); p.ell(285, 280, 44, 104, "#5ac0f0", 9); p.ell(272, 280, 22, 48, INK, 0);
  for (let i = -1; i <= 1; i++) { const L = Math.min(1, lt / 0.9) * 880, y = 280 + i * 46; p.g.globalAlpha = 0.95; p.stroke([[10, y], [10 + L, y]], 22); p.stroke([[10, y], [10 + L, y]], 13, "#ffe23a"); if (L > 40) p.poly([[L + 26, y], [L - 14, y - 26], [L - 14, y + 26]], "#ffe23a", 6); } p.g.globalAlpha = 1; };
/** car front 700 x 520 */
export const car = (p: Pen, lt: number) => { for (const s of [-1, 1]) { p.g.globalAlpha = 0.25; p.dot(350 + s * 210, 330, 130 + 6 * sn(lt * 20), "#fff6b0"); p.g.globalAlpha = 1; p.poly(rrect(350 + s * 220 - 50, 400, 350 + s * 220 + 50, 505, 16), "#22222a", 9); }
  p.poly([[170, 220], [225, 60], [475, 60], [530, 220]], "#c8262c", 12); p.poly([[210, 210], [246, 92], [454, 92], [490, 210]], "#8fd8ff", 9); p.poly(rrect(60, 210, 640, 440, 48), "#e0303a", 13); for (const s of [-1, 1]) p.ell(350 + s * 210, 320, 58, 58, "#fff9d0", 10); p.poly(rrect(240, 310, 460, 390, 14), "#3a3a46", 8); for (let i = 0; i < 5; i++) p.stroke([[262 + i * 44, 322], [262 + i * 44, 378]], 6, "#9aa0ae"); };
/** dashed prediction path + X, 900 x 420 */
export const predict = (p: Pen, lt: number) => { const n = Math.min(18, Math.floor(lt * 14)); for (let i = 0; i < n; i++) { const x = 60 + i * 42, y = 330 - 210 * sn((i / 18) * 2.2); p.dot(x, y, 13); p.dot(x, y, 8, "#ffffff"); } if (n >= 18) { const x = 830, y = 150; for (const [w, c] of [[40, INK], [24, "#ff2a35"]] as const) { p.stroke([[x - 44, y - 44], [x + 44, y + 44]], w, c); p.stroke([[x + 44, y - 44], [x - 44, y + 44]], w, c); } } };
/** badge / name sign 460 x 150 */
export const sign = (text: string, bg: string) => (p: Pen) => { p.poly(rrect(10, 10, 450, 140, 34), bg, 9); p.g.font = `900 ${text.length > 9 ? 56 : 76}px Inter`; p.g.fillStyle = "#fff"; p.g.textAlign = "center"; p.g.lineWidth = 9; p.g.strokeStyle = INK; p.g.strokeText(text, 230, text.length > 9 ? 95 : 102); p.g.fillText(text, 230, text.length > 9 ? 95 : 102); };
/** question-mark silhouette 400 x 400 */
export const rays = (p: Pen, lt: number) => { for (let i = 0; i < 14; i++) { const a = i * 0.4488 + lt * 0.7, r = i % 2 ? 245 : 200; p.poly([[250 + 30 * cs(a + 1.57), 250 + 30 * sn(a + 1.57)], [250 + r * cs(a), 250 + r * sn(a)], [250 - 30 * cs(a + 1.57), 250 - 30 * sn(a + 1.57)]], i % 2 ? "#ffd84a" : "#fff3b0", 6); } p.dot(250, 250, 60, "#fffbe0"); };
/** question-mark silhouette 400 x 400 */
export const mystery = (p: Pen, lt: number) => { for (let i = 0; i < 12; i++) { const a = i * 0.5236 + lt * 0.8; p.poly([[200, 200], [200 + 195 * cs(a), 200 + 195 * sn(a)], [200 + 195 * cs(a + 0.26), 200 + 195 * sn(a + 0.26)]], "#ffd84a", 0); } p.ell(200, 200, 126, 126, "#241726", 10); p.g.font = "900 190px Inter"; p.g.textAlign = "center"; p.g.fillStyle = "#fff"; p.g.fillText("?", 200, 268); };
