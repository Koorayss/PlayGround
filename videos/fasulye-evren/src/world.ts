// Low-poly toon environments with inverted-hull ink outlines. Every place is one THREE.Group, built once.
import * as THREE from "three";

export type Env = "hq" | "asgard" | "asgardFire" | "wakanda" | "titan" | "siberia" | "airport" | "nyc" | "sokovia" | "tokyo" | "home" | "xmas"
  | "vormir" | "battle" | "nycNight" | "bell" | "room" | "latveria" | "latveriaPurple" | "savanna" | "ocean" | "sea" | "space" | "pond" | "mansion";

const INKC = new THREE.Color("#0b0a0c");
const inkMat = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
let gradMap: THREE.DataTexture | null = null;
const grad = () => {
  if (gradMap) return gradMap;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  gradMap = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter; gradMap.needsUpdate = true;
  return gradMap;
};
export const toon = (color: string, map?: THREE.Texture, emissive?: string) => {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad(), map: map ?? null });
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = 1; }
  return m;
};
export const basic = (color: string, map?: THREE.Texture) => new THREE.MeshBasicMaterial({ color, map: map ?? null });

/** mesh + ink hull (scaled back-face copy) */
export const inked = (geo: THREE.BufferGeometry, mat: THREE.Material, ink = 0.045) => {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); g.add(m);
  if (ink > 0) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox!, sz = new THREE.Vector3(); bb.getSize(sz);
    const h = new THREE.Mesh(geo, inkMat);
    h.scale.set(1 + (2 * ink) / Math.max(sz.x, 0.05), 1 + (2 * ink) / Math.max(sz.y, 0.05), 1 + (2 * ink) / Math.max(sz.z, 0.05));
    g.add(h);
  }
  return g;
};
const box = (G: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ink = 0.045, ry = 0) => {
  const o = inked(new THREE.BoxGeometry(w, h, d), mat, ink); o.position.set(x, y + h / 2, z); o.rotation.y = ry; G.add(o); return o;
};
const cyl = (G: THREE.Object3D, rt: number, rb: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 24, ink = 0.04) => {
  const o = inked(new THREE.CylinderGeometry(rt, rb, h, seg), mat, ink); o.position.set(x, y + h / 2, z); G.add(o); return o;
};
const sphere = (G: THREE.Object3D, r: number, mat: THREE.Material, x: number, y: number, z: number, sy = 1, ink = 0.04) => {
  const o = inked(new THREE.SphereGeometry(r, 24, 16), mat, ink); o.position.set(x, y, z); o.scale.y = sy; G.add(o); return o;
};
const cone = (G: THREE.Object3D, r: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 7, ink = 0.05) => {
  const o = inked(new THREE.ConeGeometry(r, h, seg), mat, ink); o.position.set(x, y + h / 2, z); G.add(o); return o;
};

// ---------------- canvas textures ----------------
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rx = 1, ry = 1) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.anisotropy = 8; return t;
};
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

const skyTex = (top: string, mid: string, bot: string, stars = 0, extra?: (g: CanvasRenderingContext2D) => void) => ctex(64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * rnd(i)})`; g.fillRect(rnd(i + 1) * 64, rnd(i + 2) * 300, 1, 0.6); }
  extra?.(g);
});
const sky = (G: THREE.Group, top: string, mid: string, bot: string, stars = 0) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex(top, mid, bot, stars), side: THREE.BackSide, fog: false }));
  G.add(m);
};
const windowsTex = (wall: string, lit: string[], dark: string, seed: number) => ctex(256, 512, (g) => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
    const r = rnd(seed * 97 + y * 7 + x);
    g.fillStyle = r < 0.55 ? lit[Math.floor(r * 10) % lit.length] : dark;
    g.fillRect(14 + x * 40, 14 + y * 31, 24, 19);
    g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(14 + x * 40, 31 + y * 31, 24, 2);
  }
});
const hexTex = (base: string, line: string) => ctex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const R = 64, hw = Math.sqrt(3) * R;
  for (let row = -1; row < 6; row++) for (let col = -1; col < 4; col++) {
    const cx = col * hw + (row % 2 ? hw / 2 : 0), cy = row * R * 1.5;
    g.beginPath();
    for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k + Math.PI / 6; g.lineTo(cx + (R - 8) * Math.cos(a), cy + (R - 8) * Math.sin(a)); }
    g.closePath(); g.fillStyle = line; g.fill();
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 5; g.stroke();
  }
}, 3, 1.2);
const gridTex = (base: string, line: string, glow: string) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = glow; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256);
  g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(3, 3, 250, 250);
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * rnd(i)})`; g.beginPath(); g.ellipse(rnd(i + 5) * 256, rnd(i + 9) * 256, 18, 9, rnd(i) * 3, 0, 7); g.fill(); }
}, 14, 14);
const noiseTex = (base: string, spot: string, n = 80, rep = 10) => ctex(256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = spot; g.globalAlpha = 0.25 + 0.4 * rnd(i); g.beginPath(); g.ellipse(rnd(i + 3) * 256, rnd(i + 7) * 256, 4 + 18 * rnd(i + 1), 3 + 9 * rnd(i + 2), 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, rep, rep);

const ground = (G: THREE.Group, mat: THREE.Material, size = 300) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); m.rotation.x = -Math.PI / 2; G.add(m); return m;
};
const lights = (G: THREE.Group, sky: string, gnd: string, sun: string, k: number, dir: [number, number, number]) => {
  G.add(new THREE.HemisphereLight(sky, gnd, 1.25));
  const d = new THREE.DirectionalLight(sun, k); d.position.set(...dir); G.add(d);
  G.add(new THREE.AmbientLight("#ffffff", 0.25));
};
const glowStrip = (G: THREE.Group, w: number, x: number, y: number, z: number, col: string, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); m.rotation.y = ry; G.add(m);
};

// ---------------- places ----------------
const buildCity = (G: THREE.Group, mode: "day" | "dusk" | "night" | "ny") => {
  const pal = mode === "ny" ? { walls: ["#3a4058", "#454a63", "#32364d", "#4a4458"], lit: ["#ffd98a", "#ffe9b0", "#ffc46a"], dark: "#1a1d2c" }
    : mode === "day" ? { walls: ["#8f97a8", "#a59a8a", "#7d8799", "#b0a596"], lit: ["#ffe9a3", "#fff4c9"], dark: "#3b4357" }
    : mode === "dusk" ? { walls: ["#6e6a78", "#7d7468", "#5f6475"], lit: ["#ffcf7a"], dark: "#2e3040" }
      : { walls: ["#2a2440", "#30264a", "#1f2338"], lit: ["#ff4fa8", "#4ff2ff", "#ffe34f", "#9b6bff"], dark: "#15121f" };
  let i = 0;
  for (let x = -60; x <= 60; x += 9) for (let z = -80; z <= -14; z += 10) {
    if (Math.abs(x) < 8 && z > -30) continue;
    const r = rnd(i++), h = 14 + r * (mode === "night" ? 30 : 42), w = 6 + 2 * rnd(i + 3), dd = 6 + 2 * rnd(i + 4);
    const tex = windowsTex(pal.walls[i % pal.walls.length], pal.lit, pal.dark, i); tex.repeat.set(1, h / 12);
    const mat = mode === "night" ? basic("#ffffff", tex) : toon("#ffffff", tex);
    box(G, w, h, dd, mat, x + rnd(i + 9) * 2, 0, z, 0.08);
    if (r > 0.7) box(G, 1.4, 3, 1.4, toon("#5a4a3a"), x, h, z, 0.06); // water tower / roof box
  }
};

export const buildEnv = (env: Env): THREE.Group => {
  const G = new THREE.Group(); G.name = env;
  switch (env) {
    case "hq": case "siberia": {
      const sib = env === "siberia";
      lights(G, sib ? "#dfe8f5" : "#b9a8ff", "#3a2f55", "#ffffff", sib ? 1.3 : 0.9, [4, 10, 6]);
      ground(G, toon("#ffffff", sib ? noiseTex("#8d929c", "#5f646e") : gridTex("#3d3460", "#5a4c8a", "#a68cff")), 60);
      const wall = sib ? toon("#ffffff", noiseTex("#7c818c", "#5a5f6a", 60, 4)) : toon("#ffffff", hexTex("#2c2545", "#4a4170"));
      for (const [x, z, ry, w] of [[0, -12, 0, 40], [-14, 0, Math.PI / 2, 40], [14, 0, -Math.PI / 2, 40], [0, 14, Math.PI, 40]] as const) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 14), wall); m.position.set(x, 7, z); m.rotation.y = ry; G.add(m);
        if (!sib) for (const y of [0.4, 4.5, 9]) glowStrip(G, w, x + (ry ? 0 : 0) * 0, y, z + (z < 0 ? 0.1 : z > 0 ? -0.1 : 0), "#b59cff", ry);
      }
      if (!sib) { // round table + pillars
        cyl(G, 3.6, 3.6, 0.04, toon("#efe2c6"), 0, -0.02, 0, 48, 0.03);
        for (const x of [-9, 9]) box(G, 1.6, 14, 1.6, toon("#6b5f8f"), x, 0, -9, 0.06);
      } else {
        for (const x of [-8, 8]) box(G, 2, 14, 2, toon("#6d717b"), x, 0, -6, 0.08);
        box(G, 4, 1.2, 2, toon("#585d66"), -4, 0, -8, 0.06);
      }
      break;
    }
    case "asgard": case "asgardFire": {
      const fire = env === "asgardFire";
      lights(G, fire ? "#ffb070" : "#fff1c9", "#6a4a2a", fire ? "#ff9a4a" : "#fff2d0", 1.2, [-5, 9, 6]);
      if (fire) sky(G, "#3a0d12", "#c8401c", "#ffb04a"); else sky(G, "#5c8ee0", "#b9d2f2", "#f6e7c4");
      ground(G, toon("#ffffff", gridTex(fire ? "#7a5a3a" : "#d9b766", fire ? "#5a3a22" : "#b8943f", fire ? "#ff8a3a" : "#f5d98a")));
      for (const x of [-12, -6, 6, 12]) { cyl(G, 0.8, 0.95, 12, toon("#e8c45a"), x, 0, -10, 16, 0.06); cone(G, 1.2, 2.5, toon("#f1d27a"), x, 12, -10, 12); }
      for (let i = 0; i < 9; i++) { const x = -40 + i * 10, h = 10 + 18 * rnd(i); cyl(G, 1.5, 2.5, h, toon(fire ? "#4a3326" : "#d8b45a"), x, 0, -45 - 10 * rnd(i + 1), 8, 0.08); cone(G, 2.2, 6, toon(fire ? "#3a2a20" : "#f0d27a"), x, h, -45 - 10 * rnd(i + 1)); }
      break;
    }
    case "wakanda": {
      lights(G, "#cfe6ff", "#4a6a2a", "#fff5dc", 1.25, [6, 10, 4]);
      sky(G, "#3e7fd2", "#8fb8ea", "#d6e6f5");
      ground(G, toon("#ffffff", noiseTex("#6fa046", "#4f7e30", 120, 20)));
      for (let i = 0; i < 14; i++) { const a = -1.4 + (2.8 * i) / 13, r = 70 + 30 * rnd(i); cone(G, 18 + 10 * rnd(i + 2), 14 + 16 * rnd(i + 1), toon(i % 2 ? "#4f7a3c" : "#5e8a45"), Math.sin(a) * r, 0, -Math.cos(a) * r, 9, 0.1); }
      for (let i = 0; i < 18; i++) { const x = -30 + 60 * rnd(i + 30), z = -12 - 30 * rnd(i + 40); cyl(G, 0.25, 0.3, 2, toon("#6b4a2a"), x, 0, z, 6, 0.04); sphere(G, 1.4, toon("#3f7a35"), x, 2.8, z, 0.85, 0.05); }
      break;
    }
    case "titan": case "battle": {
      const bt = env === "battle";
      lights(G, bt ? "#ffcf9a" : "#ffb38a", "#5a2a1a", bt ? "#ffd8a0" : "#ffcfa0", 1.2, [-6, 8, 5]);
      sky(G, bt ? "#3a2a2a" : "#1d0f26", bt ? "#a0603a" : "#7a2e3a", bt ? "#e8a060" : "#e07a4a", bt ? 0 : 200);
      ground(G, toon("#ffffff", noiseTex(bt ? "#8a6a4a" : "#c46a3a", bt ? "#5a4434" : "#8a4426", 120, 20)));
      for (let i = 0; i < 16; i++) { const x = -50 + 100 * rnd(i + 3), z = -15 - 45 * rnd(i + 7); cone(G, 1.5 + 2 * rnd(i), 4 + 14 * rnd(i + 1), toon(bt ? "#6a5444" : "#a8542e"), x, 0, z, 6, 0.08); }
      if (bt) for (let i = 0; i < 10; i++) box(G, 2 + 2 * rnd(i), 0.8 + rnd(i + 1) * 2, 2, toon("#7d756c"), -20 + 40 * rnd(i + 11), 0, -6 - 20 * rnd(i + 12), 0.06, rnd(i) * 2);
      else { const pl = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), basic("#e8964a")); pl.position.set(-90, 90, -260); G.add(pl); }
      break;
    }
    case "airport": {
      lights(G, "#d8e6ff", "#6a6a6a", "#ffffff", 1.2, [5, 10, 6]);
      sky(G, "#4f86d4", "#a9c6ea", "#dfe8f2");
      ground(G, toon("#ffffff", noiseTex("#7d838c", "#6a7079", 60, 30)));
      for (let i = -6; i <= 6; i++) box(G, 3, 0.02, 0.4, basic("#f2d34a"), i * 6, 0, -2, 0);
      box(G, 40, 12, 10, toon("#c9ced6"), 0, 0, -40, 0.1); box(G, 18, 8, 0.4, toon("#3b4252"), 0, 0, -34.9, 0.05);
      // jet
      const J = new THREE.Group(); cyl(J, 1.2, 1.2, 14, toon("#f2f2f2"), 0, 0, 0, 16, 0.06).rotation.z = Math.PI / 2;
      box(J, 2, 0.3, 14, toon("#e2e5ea"), 0, 0.9, 0, 0.05); box(J, 0.3, 3, 2, toon("#e2e5ea"), -6.5, 1.2, 0, 0.05);
      J.position.set(18, 1.0, -20); J.rotation.y = 0.5; G.add(J);
      break;
    }
    case "nyc": case "sokovia": case "tokyo": {
      const mode = env === "nyc" ? "day" : env === "sokovia" ? "dusk" : "night";
      lights(G, mode === "night" ? "#6a5aa8" : mode === "dusk" ? "#ffcf9a" : "#d8e6ff", "#3a3a4a", mode === "night" ? "#9b8bff" : "#fff2d8", mode === "night" ? 0.7 : 1.2, [5, 9, 6]);
      if (mode === "day") sky(G, "#3e7fd2", "#8fb8ea", "#cfe0f2"); else if (mode === "dusk") sky(G, "#3a3050", "#b06a5a", "#f2b070"); else sky(G, "#07061a", "#1f1440", "#4a2a6a", 300);
      ground(G, toon("#ffffff", gridTex(mode === "night" ? "#2a2638" : "#9a9ca4", mode === "night" ? "#ff4fa8" : "#7d7f88", mode === "night" ? "#4ff2ff" : "#b8bac2")));
      buildCity(G, mode);
      // rooftop edge
      box(G, 20, 0.8, 0.6, toon(mode === "night" ? "#3a3450" : "#8a8c94"), 0, 0, -6, 0.05);
      if (mode === "dusk") for (let i = 0; i < 6; i++) cone(G, 3, 6, toon("#6a5a4a"), -40 + i * 16, 18 + 10 * rnd(i), -70, 6).rotation.x = Math.PI;
      if (mode === "night") for (let i = 0; i < 8; i++) box(G, 3, 1.2, 0.2, basic(["#ff4fa8", "#4ff2ff", "#ffe34f"][i % 3]), -30 + i * 8, 8 + 6 * rnd(i), -13.6, 0.03);
      break;
    }
    case "home": case "xmas": {
      lights(G, "#fff1dc", "#6a4a3a", "#ffe2b8", 1.0, [3, 8, 6]);
      ground(G, toon("#ffffff", gridTex("#b07a4a", "#8a5a34", "#c48a56")), 40);
      const wall = toon(env === "xmas" ? "#c95a4a" : "#e3cfa8");
      for (const [x, z, ry] of [[0, -6, 0], [-9, 0, Math.PI / 2], [9, 0, -Math.PI / 2]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), wall); m.position.set(x, 10, z); m.rotation.y = ry; G.add(m); }
      // couch
      box(G, 4.4, 0.9, 1.6, toon("#4a6fa5"), 0, 0, -4.2, 0.05); box(G, 4.4, 1.6, 0.5, toon("#3f5f90"), 0, 0, -5.0, 0.05);
      for (const x of [-2.4, 2.4]) box(G, 0.5, 1.3, 1.6, toon("#3f5f90"), x, 0, -4.2, 0.05);
      box(G, 1.8, 1.1, 0.1, basic("#1a1a22"), -6, 1.6, -5.9, 0.04); // picture
      if (env === "xmas") {
        for (let k = 0; k < 3; k++) cone(G, 1.6 - k * 0.4, 1.6, toon("#2f7a3a"), 3.3, 0.5 + k * 1.0, -4.6, 9, 0.05);
        cone(G, 0.25, 0.4, basic("#ffd84a"), 3.3, 3.6, -4.6, 5, 0.03);
        for (let i = 0; i < 12; i++) sphere(G, 0.12, basic(["#ff4a4a", "#ffd84a", "#4ad8ff"][i % 3]), 3.3 + Math.cos(i) * (1.2 - i * 0.07), 1 + i * 0.2, -4.6 + Math.sin(i) * 0.9, 1, 0);
        for (let i = 0; i < 4; i++) box(G, 0.7, 0.6, 0.7, toon(["#e24a4a", "#4a8ae2", "#e2c24a", "#7ae24a"][i]), 2.4 + i * 0.6, 0, -3.4 + (i % 2) * 0.4, 0.04);
        for (let i = 0; i < 9; i++) sphere(G, 0.1, basic(["#ff4a4a", "#ffd84a", "#4ad8ff"][i % 3]), -8 + i * 2, 7.2 - (i % 2) * 0.2, -5.9, 1, 0);
      }
      break;
    }
    case "nycNight": {
      lights(G, "#a8b4f0", "#4a4a60", "#d8e0ff", 1.1, [-5, 9, 6]);
      sky(G, "#060a1e", "#16224a", "#3a3a6a", 260);
      const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), basic("#fff4d6")); moon.position.set(60, 120, -300); G.add(moon);
      ground(G, toon("#ffffff", gridTex("#6a6e84", "#585c70", "#8a8ea4")), 40);
      { const n0 = G.children.length; buildCity(G, "ny"); G.children.slice(n0).forEach((o) => { o.position.y -= 16; }); }
      const glow = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.MeshBasicMaterial({ color: "#3a4a8a", transparent: true, opacity: 0.25, fog: false })); glow.position.set(60, 120, -310); G.add(glow);
      box(G, 20, 0.8, 0.6, toon("#4a4d5c"), 0, 0, -6, 0.05);
      box(G, 1.6, 3.2, 1.6, toon("#8a6a50"), -5, 0, -9, 0.06); cyl(G, 1.3, 1.3, 2.4, toon("#9a7a58"), -5, 3.2, -9, 12, 0.06); cone(G, 1.5, 1.2, toon("#6a5444"), -5, 5.6, -9, 12);
      box(G, 2.2, 1.2, 1.6, toon("#9aa0b0"), 4, 0, -7, 0.06); cyl(G, 0.25, 0.25, 3, toon("#7a7e8a"), 3, 0, -8, 8, 0.04);
      break;
    }
    case "bell": {
      lights(G, "#8a90d8", "#3a3040", "#c8b8ff", 1.0, [3, 9, 5]);
      sky(G, "#060a1e", "#1c2550", "#4a3a6a", 200);
      ground(G, toon("#ffffff", gridTex("#6a6470", "#55505c", "#7a7480")), 40);
      const stone = toon("#ffffff", noiseTex("#8a8494", "#6a6474", 60, 3));
      for (const x of [-4.5, 4.5]) box(G, 1.4, 12, 1.4, stone, x, 0, -3, 0.08);
      box(G, 10.4, 1.4, 1.4, stone, 0, 10.6, -3, 0.08);
      box(G, 0.3, 2.5, 0.3, toon("#4a3a2a"), 0, 8.2, -3, 0.04);
      // the bell: lathe profile
      const prof: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const y = i / 12; prof.push(new THREE.Vector2(0.55 + 1.35 * Math.pow(1 - y, 2.2) + (y < 0.08 ? 0.15 : 0), y * 3)); }
      const bell = inked(new THREE.LatheGeometry(prof, 28), toon("#c99a3a"), 0.05); bell.position.set(0, 5.4, -3); bell.name = "bell"; G.add(bell);
      sphere(G, 0.35, toon("#8a6a2a"), 0, 5.3, -3, 1, 0.03);
      buildCity(G, "ny"); G.children.slice(-200).forEach((o) => { if (o.position.z < -14) o.position.y -= 18; });
      break;
    }
    case "room": {
      lights(G, "#8a9ae0", "#4a3a3a", "#ffe2b8", 0.75, [3, 8, 6]);
      ground(G, toon("#ffffff", gridTex("#7a5a44", "#5a4030", "#8a6a50")), 40);
      const wall = toon("#5a6a8a");
      for (const [x, z, ry] of [[0, -6, 0], [-9, 0, Math.PI / 2], [9, 0, -Math.PI / 2]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), wall); m.position.set(x, 4, z); m.rotation.y = ry; G.add(m); }
      // bed + window (night city) + desk
      box(G, 2.4, 0.6, 4, toon("#e6e0d0"), -3, 0, -3.8, 0.05); box(G, 2.4, 0.5, 2.6, toon("#c0392b"), -3, 0.6, -3.2, 0.04); box(G, 2.4, 1.4, 0.3, toon("#6a4a30"), -3, 0, -5.8, 0.05);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), basic("#ffffff", windowsTex("#1a2040", ["#ffd98a"], "#0e1228", 7))); win.position.set(2.5, 3.2, -5.95); G.add(win);
      box(G, 3.3, 0.15, 0.2, toon("#3a2a20"), 2.5, 2.0, -5.9, 0.03);
      box(G, 2.2, 1.1, 1.0, toon("#7a5a3a"), 3.6, 0, -5.2, 0.05);
      break;
    }
    case "latveria": case "latveriaPurple": { // Doom's castle courtyard with the machine that holds the incursions back
      const pu = env === "latveriaPurple";
      lights(G, pu ? "#c8a0ff" : "#9ad8b0", "#2a2a30", pu ? "#e0b0ff" : "#d8ffe0", 1.0, [-4, 9, 6]);
      if (pu) sky(G, "#1a0630", "#6a2a9a", "#c070e0", 120); else sky(G, "#050c0a", "#12302a", "#2f5a48", 180);
      ground(G, toon("#ffffff", gridTex("#5a5e66", "#464a52", "#6a7078")), 60);
      const stone = toon("#ffffff", noiseTex("#5d636c", "#41464e", 70, 4));
      box(G, 44, 9, 1.6, stone, 0, 0, -12, 0.08);
      for (let i = -10; i <= 10; i++) box(G, 1.2, 1.2, 1.6, stone, i * 2.1, 9, -12, 0.05);
      for (const x of [-16, 16]) { cyl(G, 3, 3.2, 16, stone, x, 0, -12, 12, 0.08); cone(G, 3.8, 6, toon(pu ? "#4a2a6a" : "#24583a"), x, 16, -12, 12); }
      for (const x of [-7, 7]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6), toon("#2a7a44")); b.position.set(x, 5, -11.1); G.add(b);
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), basic("#d9b84a")); e.position.set(x, 6, -11.05); G.add(e); }
      // throne
      box(G, 2.4, 0.6, 2, stone, 0, 0, -8, 0.05); box(G, 2.4, 4.2, 0.5, toon("#2a3a30"), 0, 0.6, -8.9, 0.05);
      for (const x of [-1.1, 1.1]) box(G, 0.3, 1.4, 1.8, toon("#2a3a30"), x, 0.6, -8, 0.04);
      // the machine: a big glowing ring on a pedestal, behind and to the left
      const M = new THREE.Group(); M.name = "machine";
      const ring = inked(new THREE.TorusGeometry(3.2, 0.35, 12, 48), toon(pu ? "#8a5ac0" : "#3a4a44", undefined, pu ? "#3a1060" : "#0a3a1c"), 0.04); M.add(ring);
      const core = new THREE.Mesh(new THREE.CircleGeometry(2.85, 40), new THREE.MeshBasicMaterial({ color: pu ? "#b070ff" : "#5aff9a", transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      core.name = "core"; M.add(core);
      M.position.set(-7.5, 4.4, -10.2); G.add(M);
      box(G, 2.2, 1.0, 2.2, stone, -7.5, 0, -10.2, 0.05);
      break;
    }
    case "savanna": {
      lights(G, "#fff0cf", "#8a6a2a", "#ffe0a0", 1.2, [-6, 8, 5]);
      sky(G, "#ef8a3c", "#f9b85a", "#ffe6a8");
      const sun = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: "#fff3c4", fog: false })); sun.position.set(-45, 62, -300); G.add(sun);
      ground(G, toon("#ffffff", noiseTex("#d9a648", "#b9822f", 120, 24)));
      for (let i = 0; i < 9; i++) { const x = [-9, 10, -18, 20, -30, 32, -6, 14, -24][i], z = -14 - i * 5, h = 4 + 2 * rnd(i); cyl(G, 0.18, 0.34, h, toon("#6b4526"), x, 0, z, 7, 0.05);
        for (let k = 0; k < 3; k++) sphere(G, 2.2 - k * 0.4, toon(k % 2 ? "#6f8f34" : "#5c7d2c"), x + (k - 1) * 1.8, h + 0.3 * k, z, 0.32, 0.06); }
      for (let i = 0; i < 26; i++) { const x = -16 + 32 * rnd(i + 60), z = -3.5 - 14 * rnd(i + 70); for (let k = -1; k <= 1; k++) cone(G, 0.1, 0.7 + 0.4 * rnd(i + k), toon("#c98f2e"), x + k * 0.16, 0, z, 4, 0.025).rotation.z = -k * 0.3; }
      for (let i = 0; i < 6; i++) sphere(G, 14 + 8 * rnd(i), toon("#b5783a"), -70 + i * 28, -4, -110, 0.6, 0.15);
      break;
    }
    case "ocean": {
      lights(G, "#9adcff", "#0a3a5a", "#d0f4ff", 1.1, [0, 10, 4]);
      sky(G, "#5ad0f0", "#1f86ba", "#0a3f6a");
      ground(G, toon("#ffffff", noiseTex("#d8c48a", "#b8a068", 100, 20)));
      for (let i = 0; i < 22; i++) { const x = -18 + 36 * rnd(i + 4), z = -5 - 18 * rnd(i + 8), c = ["#ff6f7d", "#ff9f4a", "#b06ae0", "#ffd24a"][i % 4];
        for (let k = 0; k < 3; k++) cyl(G, 0.12, 0.2, 0.8 + 1.4 * rnd(i + k), toon(c), x + k * 0.4 - 0.4, 0, z, 8, 0.04); sphere(G, 0.5 + 0.5 * rnd(i), toon("#5f7a8a"), x + 1.2, 0.1, z, 0.7, 0.04); }
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 26), new THREE.MeshBasicMaterial({ color: "#d8f8ff", transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(-11 + i * 4.4, 9, -9); m.rotation.z = -0.3; G.add(m); }
      break;
    }
    case "sea": {
      lights(G, "#e6f4ff", "#2a5a7a", "#fff5dc", 1.2, [5, 10, 6]);
      sky(G, "#3e8fe0", "#93c6f0", "#e8f6ff");
      const w = ground(G, toon("#ffffff", noiseTex("#2a86c8", "#5ab0e6", 90, 30))); w.name = "water";
      for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) sphere(G, 3 + 2 * rnd(i + k), basic("#ffffff"), -50 + i * 17 + k * 4, 24 + 10 * rnd(i), -70, 0.6, 0);
      sphere(G, 9, toon("#e4cf8a"), 16, -5, -42, 0.8, 0.1); cyl(G, 0.3, 0.45, 6, toon("#7a5232"), 16, 2, -42, 8, 0.06); for (let k = 0; k < 5; k++) { const l = box(G, 3.4, 0.15, 0.8, toon("#3f8f3f"), 16, 8, -42, 0.05, k * 1.25); l.rotation.z = 0.2; }
      break;
    }
    case "space": {
      lights(G, "#b0a8ff", "#2a1a3a", "#ffb080", 1.0, [-6, 6, 4]);
      G.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ color: "#07061a", side: THREE.BackSide, fog: false })));
      for (let i = 0; i < 260; i++) { const a = rnd(i) * 6.28, b = rnd(i + 300) * 3.0 - 1.5, r = 200; const m = new THREE.Mesh(new THREE.CircleGeometry(0.35 + 0.8 * rnd(i + 5), 6), basic(i % 5 ? "#ffffff" : "#ffd98a")); m.position.set(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r); m.lookAt(0, 0, 0); G.add(m); }
      const sun = inked(new THREE.SphereGeometry(16, 40, 24), basic("#ff7a3a"), 0); sun.position.set(-14, 26, -70); sun.name = "sun"; G.add(sun);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(20, 40, 24), new THREE.MeshBasicMaterial({ color: "#ff5a2a", transparent: true, opacity: 0.25, depthWrite: false })); halo.position.set(-14, 26, -70); halo.name = "halo"; G.add(halo);
      sphere(G, 2.6, toon("#4a3a36"), 5.5, 6, -22, 1, 0.08); for (let i = 0; i < 12; i++) sphere(G, 0.25 + 0.5 * rnd(i), toon("#6a5a66"), -9 + 18 * rnd(i + 2), -2 + 9 * rnd(i + 3), -7 - 9 * rnd(i + 4), 0.8, 0.04);
      break;
    }
    case "pond": {
      lights(G, "#f0ffe0", "#3a6a3a", "#fff5dc", 1.2, [5, 10, 6]);
      sky(G, "#4aa8e0", "#a8dcf0", "#e8f8d8");
      ground(G, toon("#ffffff", noiseTex("#6fae4a", "#4f8c34", 120, 20)));
      const w = new THREE.Mesh(new THREE.CircleGeometry(11, 48), toon("#ffffff", noiseTex("#3a9ad0", "#6ac0ea", 60, 3))); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.03, -8); G.add(w);
      for (let i = 0; i < 9; i++) { cyl(G, 0.7, 0.7, 0.06, toon("#3f9a4a"), -7 + 14 * rnd(i + 3), 0.05, -4 - 9 * rnd(i + 6), 14, 0.04); }
      for (let i = 0; i < 24; i++) { const x = (i % 2 ? 1 : -1) * (4 + 7 * rnd(i)), z = -4 - 14 * rnd(i + 4), h = 2 + 2 * rnd(i + 2); cyl(G, 0.05, 0.07, h, toon("#4f8c34"), x, 0, z, 6, 0.03); if (i % 2) cyl(G, 0.16, 0.16, 0.7, toon("#7a4a2a"), x, h, z, 8, 0.03); }
      for (let i = 0; i < 10; i++) sphere(G, 5 + 3 * rnd(i), toon("#3f7a35"), -40 + i * 9, 1, -45, 0.9, 0.1);
      break;
    }
    case "mansion": {
      lights(G, "#e6f0ff", "#4a6a2a", "#fff5dc", 1.25, [6, 10, 6]);
      sky(G, "#3e7fd2", "#8fb8ea", "#d6e6f5");
      ground(G, toon("#ffffff", noiseTex("#6fb04a", "#4f8e34", 120, 20)));
      box(G, 3, 0.03, 16, toon("#e8dcc0"), 0, 0, -6, 0);
      const wl = toon("#fff6e6"), rf = toon("#c9503f"), gd = toon("#f2c23a");
      box(G, 17, 6, 6, wl, 0, 0, -19, 0.09); box(G, 18, 0.7, 7, gd, 0, 6, -19, 0.08);
      for (const x of [-9, 9]) { cyl(G, 2.3, 2.3, 8.5, wl, x, 0, -17, 16, 0.08); cone(G, 2.9, 3.4, rf, x, 8.5, -17, 16); }
      for (const x of [-3.2, -1.7, 1.7, 3.2]) cyl(G, 0.28, 0.32, 5.6, gd, x, 0, -15.2, 12, 0.05);
      const g = box(G, 8, 1, 2, rf, 0, 5.8, -15.4, 0.07); void g; box(G, 1.8, 3.2, 0.2, toon("#7a4a2a"), 0, 0, -15.9, 0.05);
      for (const x of [-6.6, -5, 5, 6.6]) for (const y of [1, 3.6]) box(G, 1, 1.4, 0.1, basic("#8fd8ff"), x, y, -15.95, 0.05);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { cyl(G, 0.12, 0.12, 0.5, toon("#6b4a2a"), s * 2.4, 0, -4 - i * 2, 6, 0.03); sphere(G, 0.6, toon("#3f8a35"), s * 2.4, 0.95, -4 - i * 2, 1.1, 0.05); }
      break;
    }
    case "vormir": {
      lights(G, "#a8a0ff", "#2a2040", "#d0c8ff", 0.9, [-4, 8, 5]);
      sky(G, "#0f0a24", "#3a2a6a", "#8a6ab8", 150);
      ground(G, toon("#ffffff", noiseTex("#4a4460", "#2e2a40", 100, 20)));
      for (let i = 0; i < 12; i++) { const x = -60 + 120 * rnd(i + 2), z = -30 - 40 * rnd(i + 5); cone(G, 6 + 6 * rnd(i), 20 + 30 * rnd(i + 1), toon("#3a3454"), x, 0, z, 5, 0.1); }
      cyl(G, 0.4, 0.4, 0.2, basic("#f2a63a"), 0, 0.9, -4, 12, 0); // soul stone glow spot
      break;
    }
  }
  return G;
};
