import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { buildEnv, Env } from "./world";
import { Shot, shotAt, CamKey, V3, Video } from "./types";
import { Pen, bodyFront, FrontOpts } from "./toon";
import "./heroes";
import { Overlay } from "./Overlay";

const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------- canvas texture cache ----------------
const cache = new Map<string, THREE.CanvasTexture>();
const texFor = (key: string, w: number, h: number, k: number, draw: (p: Pen) => void) => {
  let t = cache.get(key);
  if (t) return t;
  if (cache.size > 600) { for (const [kk, v] of cache) { v.dispose(); cache.delete(kk); if (cache.size < 300) break; } }
  const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext("2d")!; g.setTransform(k, 0, 0, k, 0, 0);
  draw(new Pen(g));
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cache.set(key, t); return t;
};
const q = (o: FrontOpts) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? Math.round(v * 20) / 20 : v));

const SU = 0.00216; // metres per design unit
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (1000 - 975 - 500) * -SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const blobTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(0.6, "rgba(0,0,0,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();

type Pool = { body: THREE.Mesh[]; blob: THREE.Mesh[]; fx: THREE.Mesh[] };
const makePool = (scene: THREE.Group): Pool => {
  const P: Pool = { body: [], blob: [], fx: [] };
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(BODY, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false }));
    m.rotation.order = "YXZ"; m.renderOrder = 2; scene.add(m); P.body.push(m);
    const b = new THREE.Mesh(CARD, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    b.rotation.x = -Math.PI / 2; b.renderOrder = 1; scene.add(b); P.blob.push(b);
  }
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(CARD, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    m.renderOrder = 3; scene.add(m); P.fx.push(m);
  }
  return P;
};

const camAt = (s: Shot, t: number): CamKey => {
  const k = smooth((t - s.a) / (s.b - s.a));
  const [A, B] = s.cam;
  return { pos: lv(A.pos, B.pos, k), look: lv(A.look, B.look, k), fov: lerp(A.fov, B.fov, k), roll: lerp(A.roll ?? 0, B.roll ?? 0, k) };
};

const Scene: React.FC<{ t: number; frame: number; v: Video }> = ({ t, frame, v }) => {
  const { camera, scene } = useThree();
  const envs = useMemo(() => {
    const m = new Map<Env, THREE.Group>();
    for (const s of v.shots) if (!m.has(s.env)) { const g = buildEnv(s.env); g.visible = false; scene.add(g); m.set(s.env, g); }
    return m;
  }, [scene]);
  const pool = useMemo(() => { const g = new THREE.Group(); scene.add(g); return makePool(g); }, [scene]);
  const s = shotAt(v, t), lt = t - s.a;
  for (const [k, g] of envs) g.visible = k === s.env;
  s.envAnim?.(envs.get(s.env), lt, t);
  const FOG: Record<string, string> = { savanna: "#f3c98a", ocean: "#0f5f8f", sea: "#bfe0f2", pond: "#cfe8c0", mansion: "#c9dbef" };
  scene.background = new THREE.Color(s.env === "hq" ? "#1c1730" : "#000000");
  scene.fog = s.env === "hq" || s.env === "home" || s.env === "xmas" || s.env === "siberia" || s.env === "space" ? null : FOG[s.env] ? new THREE.Fog(FOG[s.env], s.env === "ocean" ? 8 : 40, s.env === "ocean" ? 70 : 260) : new THREE.Fog(s.env === "latveria" ? "#0e221c" : s.env === "latveriaPurple" ? "#3a1a5a" : s.env === "tokyo" || s.env === "vormir" ? "#2a1f4a" : s.env === "titan" ? "#c86a4a" : "#c9dbef", 40, 260);
  // camera + kick
  const c = camAt(s, t);
  let kick = 0;
  for (const kt of s.kicks ?? []) { const d = frame - Math.round(kt * 30); if (d >= 0 && d < 7) kick = (d % 2 ? -1 : 1) * 0.06 * (1 - d / 7); }
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(c.pos[0] + kick, c.pos[1] + kick * 0.6, c.pos[2]);
  cam.up.set(0, 1, 0); cam.lookAt(c.look[0], c.look[1], c.look[2]);
  cam.rotateZ(((c.roll ?? 0) + kick * 20) * Math.PI / 180);
  // shot fovs are horizontal (vertical frame): convert to three's vertical fov
  cam.fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) / (9 / 16)) * 180) / Math.PI; cam.near = 0.1; cam.far = 900; cam.updateProjectionMatrix();
  // actors
  pool.body.forEach((m) => (m.visible = false)); pool.blob.forEach((m) => (m.visible = false)); pool.fx.forEach((m) => (m.visible = false));
  s.actors.forEach((A, i) => {
    if (A.hide?.(t)) return;
    const m = pool.body[i], b = pool.blob[i];
    const blink = ((frame + A.seed * 37) % 64) < 4;
    const o = { ...(A.opts ? A.opts(lt, t) : { mode: "stand" as const }), seed: A.seed, blink, t: lt };
    const key = (A.o.hero ?? "") + A.o.jacket + (A.o.hat ?? "") + (A.o.build ?? "") + q(o);
    const tex = texFor(key, 600, 1000, 0.85, (p) => bodyFront(p, A.o, o));
    const mat = m.material as THREE.MeshBasicMaterial; mat.map = tex; mat.opacity = A.fade ? A.fade(t) : 1; mat.color.set(A.fade ? "#5a5070" : "#ffffff");
    const [x, z] = A.move ? A.move(lt) : [A.x, A.z];
    const sc = A.s ?? 1;
    m.position.set(x, A.y ?? 0, z); m.scale.set(A.mirror ? -sc : sc, sc, sc);
    m.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
    m.visible = true;
    if (!o.mode || o.mode !== "sit") { b.position.set(x, (A.y ?? 0) + 0.01, z); b.scale.set(1.1 * sc, 0.55 * sc, 1); b.visible = true; }
  });
  (s.props ?? []).forEach((P, i) => {
    const an = P.anim ? P.anim(lt) : {};
    if (an.on === false) return;
    const m = pool.fx[i], mat = m.material as THREE.MeshBasicMaterial;
    const key = P.key + (P.dynamic ? "|" + Math.round(lt * 30) : "");
    mat.map = texFor(key, P.cw, P.ch, 1, (p) => P.draw(p, lt));
    const sc = an.s ?? 1;
    m.position.set(an.x ?? P.x, (an.y ?? P.y) + (P.h * sc) / 2, an.z ?? P.z); m.scale.set(P.w * sc * (an.flip ? -1 : 1), P.h * sc, 1); m.rotation.order = "YXZ";
    m.rotation.set(0, Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z), an.r ?? 0);
    m.visible = true;
  });
  return null;
};

export const Short: React.FC<{ v: Video }> = ({ v }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps, X = v.fx ?? {};
  const fz = (X.freeze ?? []).find(([a, b]) => t >= a && t < b);
  const mono = (X.mono ?? []).some(([a, b]) => t >= a && t < b);
  let rot = 0, sc = 1;
  for (const a of X.flip ?? []) { const k = (t - a) / 0.7; if (k >= 0 && k < 1) { const e = 1 - (1 - k) ** 3; rot = 180 * (1 - e); sc = 1 + 1.0 * Math.sin(Math.PI * Math.min(1, e)); } }
  for (const a of X.punch ?? []) { const k = (t - a) / 0.35; if (k >= 0 && k < 1) sc *= 1 + 0.16 * (1 - k) ** 2; }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `rotate(${rot}deg) scale(${sc})`, filter: mono ? "grayscale(1) contrast(1.25) brightness(.8)" : undefined }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 38, position: [0, 1.5, 6] }} linear={false} flat>
        <Scene t={fz ? fz[0] : t} frame={fz ? Math.round(fz[0] * fps) : frame} v={v} />
      </ThreeCanvas>
      </AbsoluteFill>
      <Overlay t={t} frame={frame} v={v} />
    </AbsoluteFill>
  );
};
