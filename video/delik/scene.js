// "Dünyanın içine atlarsan ne olur?" — blok tarzı 3D reel sahnesi.
// window.renderAt(t) verilen saniyedeki kareyi çizer (kare kare kayıt için deterministik).
import * as THREE from 'three';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 500);

// ---------- yardımcılar ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const easeOutBack = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function keyed(t, keys) { // [[t,v],...] doğrusal ara değer
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return lerp(v0, v1, (t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
const std = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...extra });

// ---------- yüz dokuları ----------
function faceTex(expr) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#f3c58e'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#111';
  if (expr === 'cool') {
    g.fillRect(8, 20, 48, 12); g.fillStyle = '#4ad8ff'; g.fillRect(12, 22, 8, 3); g.fillRect(36, 22, 8, 3);
    g.fillStyle = '#111'; g.fillRect(22, 44, 22, 5); g.fillRect(40, 40, 5, 5);
  } else if (expr === 'hot') {
    g.fillRect(12, 26, 14, 4); g.fillRect(38, 26, 14, 4);              // kısık gözler
    g.fillRect(18, 44, 6, 4); g.fillRect(24, 48, 6, 4); g.fillRect(30, 44, 6, 4); g.fillRect(36, 48, 6, 4); g.fillRect(42, 44, 6, 4);
    g.fillStyle = '#ff7a59'; g.fillRect(6, 36, 10, 5); g.fillRect(48, 36, 10, 5); // kızarık yanak
    g.fillStyle = '#5ec8ff'; g.fillRect(52, 8, 6, 10); g.fillRect(54, 18, 4, 4);  // ter
  } else if (expr === 'scared') {
    g.fillStyle = '#fff'; g.fillRect(12, 18, 14, 16); g.fillRect(38, 18, 14, 16);
    g.fillStyle = '#111'; g.fillRect(16, 22, 7, 8); g.fillRect(42, 22, 7, 8);
    g.fillRect(10, 10, 14, 4); g.fillRect(40, 10, 14, 4);              // kaşlar
    g.fillRect(24, 40, 16, 16); g.fillStyle = '#c0392b'; g.fillRect(27, 47, 10, 7);
  } else if (expr === 'worried') {
    g.fillRect(16, 20, 8, 12); g.fillRect(40, 20, 8, 12);
    g.fillRect(12, 12, 12, 4); g.fillRect(40, 12, 12, 4);
    g.fillRect(22, 46, 20, 5);
  } else { // happy
    g.fillRect(16, 20, 8, 12); g.fillRect(40, 20, 8, 12);
    g.fillStyle = '#fff'; g.fillRect(17, 21, 3, 3); g.fillRect(41, 21, 3, 3); g.fillStyle = '#111';
    g.fillRect(16, 40, 6, 5); g.fillRect(42, 40, 6, 5); g.fillRect(20, 45, 24, 5);
  }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace; return t;
}
const FACES = Object.fromEntries(['happy', 'worried', 'scared', 'hot', 'cool'].map(e => [e, faceTex(e)]));

// ---------- blok avatar ----------
function makeAvatar() {
  const m = {
    skin: std(0xf3c58e), shirt: std(0x22b8a8), pants: std(0x2b3a67), hair: std(0x5a3520),
    face: new THREE.MeshStandardMaterial({ map: FACES.happy, roughness: 0.85 }),
  };
  const root = new THREE.Group(); const body = new THREE.Group(); body.position.y = -3; root.add(body);
  const torso = box(2, 2, 1, m.shirt); torso.position.y = 3; body.add(torso);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), [m.skin, m.skin, m.skin, m.skin, m.face, m.skin]);
  head.position.y = 4.68; body.add(head);
  const hair = box(1.42, 0.35, 1.42, m.hair); hair.position.y = 5.4; body.add(hair);
  const hairB = box(1.42, 0.8, 0.3, m.hair); hairB.position.set(0, 5.05, -0.6); body.add(hairB);
  const limb = (x, y, mat) => { const p = new THREE.Group(); p.position.set(x, y, 0); const l = box(1, 2, 1, mat); l.position.y = -0.95; p.add(l); body.add(p); return p; };
  const armL = limb(-1.5, 3.95, m.skin), armR = limb(1.5, 3.95, m.skin);
  // kısa kollu tişört kolu
  for (const a of [armL, armR]) { const s = box(1.04, 0.8, 1.04, m.shirt); s.position.y = -0.35; a.add(s); }
  const legL = limb(-0.5, 2, m.pants), legR = limb(0.5, 2, m.pants);
  const helmet = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.75, 1.75),
    new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.3 }));
  helmet.position.y = 4.75; helmet.visible = false; body.add(helmet);
  const pack = box(1.6, 1.6, 0.6, std(0x888888, { metalness: 0.6, roughness: 0.4 })); pack.position.set(0, 3, -0.8); pack.visible = false; body.add(pack);
  const api = {
    root, armL, armR, legL, legR, head, m,
    setFace(e) { if (m.face.map !== FACES[e]) { m.face.map = FACES[e]; m.face.needsUpdate = true; } },
    setSuit(on) {
      helmet.visible = pack.visible = on;
      m.shirt.color.set(on ? 0xd8dde6 : 0x22b8a8); m.shirt.metalness = on ? 0.55 : 0; m.shirt.roughness = on ? 0.35 : 0.85;
      m.pants.color.set(on ? 0xb9c0cc : 0x2b3a67); m.pants.metalness = on ? 0.55 : 0;
      m.skin.color.set(0xf3c58e);
    },
    pose(kind, t) {
      const s = Math.sin, set = (o, x, z) => { o.rotation.x = x; o.rotation.z = z; };
      if (kind === 'idle') { set(armL, s(t * 2) * 0.08, 0.08); set(armR, -s(t * 2) * 0.08, -0.08); set(legL, 0, 0); set(legR, 0, 0); }
      else if (kind === 'wave') { set(armL, 0, 0.1); set(armR, 0, -2.6 + s(t * 12) * 0.35); set(legL, 0, 0); set(legR, 0, 0); }
      else if (kind === 'jump') { set(armL, 0, 2.7); set(armR, 0, -2.7); set(legL, -0.5, 0); set(legR, 0.4, 0); }
      else if (kind === 'flail') {
        set(armL, s(t * 13) * 0.6, 2.0 + s(t * 15) * 0.6); set(armR, s(t * 13 + 1) * 0.6, -2.0 - s(t * 15 + 2) * 0.6);
        set(legL, s(t * 11) * 0.8, 0.15); set(legR, -s(t * 11) * 0.8, -0.15);
      } else if (kind === 'hero') { set(armL, 0, 0.25); set(armR, 0, -3.1); set(legL, 0.15, 0); set(legR, -0.15, 0); }
    },
  };
  return api;
}

// ---------- SAHNE A: ada + delik ----------
const A = new THREE.Scene();
A.background = new THREE.Color(0x7cc8ff); A.fog = new THREE.Fog(0x7cc8ff, 40, 90);
A.add(new THREE.HemisphereLight(0xffffff, 0x6b8a5a, 1.6));
const sunA = new THREE.DirectionalLight(0xffffff, 2.2); sunA.position.set(12, 20, 8); A.add(sunA);
const N = 14, LAYERS = 4;
const islandGeo = new THREE.BoxGeometry(1, 1, 1);
const island = new THREE.InstancedMesh(islandGeo, std(0xffffff), N * N * LAYERS);
const holeCells = new Set(['-1,-1', '-1,0', '0,-1', '0,0']);
const cellInfo = [];
{
  const mtx = new THREE.Matrix4(), col = new THREE.Color(); let i = 0;
  for (let y = 0; y < LAYERS; y++) for (let x = -N / 2; x < N / 2; x++) for (let z = -N / 2; z < N / 2; z++) {
    mtx.makeTranslation(x + 0.5 - 0.5, -y, z + 0.5 - 0.5); island.setMatrixAt(i, mtx);
    const r = hash(i);
    if (y === 0) col.setHSL(0.29 + r * 0.03, 0.55, 0.42 + r * 0.08); else if (y < 3) col.setHSL(0.07, 0.45, 0.30 + r * 0.06); else col.setHSL(0, 0, 0.42 + r * 0.1);
    island.setColorAt(i, col); cellInfo.push({ x, y, z, i }); i++;
  }
}
A.add(island);
const pit = box(2, 0.05, 2, new THREE.MeshBasicMaterial({ color: 0x050505 })); pit.position.set(-0.5, -3.3, -0.5); A.add(pit);
function tree(x, z) {
  const g = new THREE.Group(); const tr = box(1, 3, 1, std(0x7a5230)); tr.position.y = 2; g.add(tr);
  const lv = box(3.2, 2.6, 3.2, std(0x3fae4a)); lv.position.y = 4.6; g.add(lv);
  const lv2 = box(1.8, 1.4, 1.8, std(0x4cc457)); lv2.position.y = 6.4; g.add(lv2);
  g.position.set(x, 0, z); A.add(g);
}
tree(-4.5, 3.5); tree(3.5, -4.5); tree(-4.5, -4.5);
const clouds = [];
for (let k = 0; k < 6; k++) {
  const c = box(5 + hash(k) * 4, 1.2, 3 + hash(k + 9) * 2, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
  c.position.set(-25 + k * 10, 12 + hash(k + 3) * 6, -20 - hash(k + 5) * 15); A.add(c); clouds.push(c);
}
const dirt = [];
for (let k = 0; k < 40; k++) { const d = box(0.35, 0.35, 0.35, std(k % 3 ? 0x6b4a2b : 0x4f9a3b)); d.visible = false; A.add(d); dirt.push(d); }
const heroA = makeAvatar(); A.add(heroA.root);

function renderA(t) {
  // kazma
  const dig = sstep(2.9, 3.9, t), mtx = new THREE.Matrix4();
  for (const c of cellInfo) {
    if (!holeCells.has(`${c.x},${c.z}`)) continue;
    const gone = dig > (c.y + 0.5) / LAYERS;
    mtx.makeTranslation(c.x, -c.y, c.z); if (gone) mtx.scale(new THREE.Vector3(0.0001, 0.0001, 0.0001));
    island.setMatrixAt(c.i, mtx);
  }
  island.instanceMatrix.needsUpdate = true;
  dirt.forEach((d, k) => {
    const st = 2.9 + (k % 10) * 0.1, a = t - st;
    d.visible = a > 0 && a < 1.2;
    if (d.visible) {
      const ang = hash(k) * 6.28, sp = 3 + hash(k + 1) * 4;
      d.position.set(-0.5 + Math.cos(ang) * sp * a, 0.5 + 9 * a - 12 * a * a, -0.5 + Math.sin(ang) * sp * a);
      d.rotation.set(a * 5, a * 7, 0);
    }
  });
  clouds.forEach((c, k) => { c.position.x = -25 + k * 10 + t * 0.6; });
  // karakter
  const h = heroA; let px = 2.6, py = 3.5, pz = 1.2, ry = -0.5;
  if (t < 2.9) { h.pose('wave', t); h.setFace('happy'); }
  else if (t < 5.9) { h.pose('idle', t); h.setFace(t < 4 ? 'worried' : 'happy'); ry = -0.5 - sstep(3.9, 4.6, t) * 0.9; }
  if (t >= 5.9) {
    const k = clamp((t - 5.9) / 0.9);
    px = lerp(2.6, -0.5, k); pz = lerp(1.2, -0.5, k);
    py = 3.5 + 7 * k - 9.5 * k * k - (t > 6.8 ? (t - 6.8) * 14 : 0);
    ry = -1.4 + k * 3.0; h.pose('jump', t); h.setFace('happy');
  }
  h.root.position.set(px, py, pz); h.root.rotation.set(0, ry, 0);
  // kamera
  const ang = 0.55 + t * 0.07, rad = lerp(24, 19, sstep(0, 5.5, t));
  const camY = t < 5.9 ? 10 : lerp(10, 15, sstep(5.9, 7.2, t));
  camera.position.set(Math.sin(ang) * rad, camY, Math.cos(ang) * rad);
  camera.lookAt(0.3, t < 5.9 ? 2.5 : lerp(2.5, -1, sstep(6.4, 7.3, t)), 0);
  renderer.render(A, camera);
}

// ---------- SAHNE B: kuyu / düşüş ----------
const B = new THREE.Scene();
const hemiB = new THREE.HemisphereLight(0xffffff, 0x332211, 1.2); B.add(hemiB);
const pointB = new THREE.PointLight(0xffffff, 60, 30, 1.6); pointB.position.set(0, 5, 0); B.add(pointB);
const ringPos = [];
for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.abs(x) === 4 || Math.abs(z) === 4) ringPos.push([x, z]);
const SH_L = 34;
const wallMat = std(0xffffff, { emissive: 0x000000 });
const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wallMat, ringPos.length * SH_L);
B.add(walls);
const PAL = {
  crust: [[0x8a8a8a, 0.55], [0x6f6f6f, 0.25], [0x7a5530, 0.15], [0x4ad8ff, 0.02], [0xf0c030, 0.03]],
  hot: [[0x6b5a55, 0.5], [0x8a4a30, 0.35], [0xd2602a, 0.15]],
  mantle: [[0x5a1a0c, 0.4], [0xa8320f, 0.3], [0xff6a1a, 0.2], [0xffb030, 0.1]],
  core: [[0xffd24a, 0.4], [0xfff2b0, 0.25], [0xff9a2a, 0.3], [0xffffff, 0.05]],
};
const PHASES = ['crust', 'hot', 'mantle', 'core'];
function pick(pal, r) { let acc = 0; for (const [c, w] of pal) { acc += w; if (r <= acc) return c; } return pal[0][0]; }
function phaseAt(t) { // 0..3 (sürekli)
  if (t < 26.2) return keyed(t, [[7.3, 0], [10.6, 0], [11.6, 1], [13.6, 1], [14.6, 2], [17.6, 2], [18.6, 3]]);
  return keyed(t, [[26.2, 3], [27.0, 2], [27.7, 1], [28.3, 0]]);
}
const embers = [];
for (let k = 0; k < 70; k++) { const e = box(0.22, 0.22, 0.22, new THREE.MeshBasicMaterial({ color: k % 2 ? 0xffb030 : 0xff5a1a })); B.add(e); embers.push(e); }
const heroB = makeAvatar(); B.add(heroB.root);
const tmpC = new THREE.Color(), tmpC2 = new THREE.Color();
function fallDist(t) { // hızlanan düşüş (birim)
  const a = t - 7.3; return 8 * a + 0.9 * a * a;
}
function renderB(t) {
  const ph = phaseAt(t), p0 = Math.floor(ph), p1 = Math.min(3, p0 + 1), f = ph - p0;
  const d = fallDist(t), base = Math.floor(d), frac = d - base;
  const mtx = new THREE.Matrix4(); let i = 0;
  for (let L = 0; L < SH_L; L++) {
    const y = 10 - L + frac; const layerId = base + L;
    ringPos.forEach(([x, z], j) => {
      mtx.makeTranslation(x, y, z); walls.setMatrixAt(i, mtx);
      const r = hash(layerId * 97 + j * 13.3), r2 = hash(layerId * 31 + j * 7.1);
      tmpC.set(pick(PAL[PHASES[p0]], r)); tmpC2.set(pick(PAL[PHASES[p1]], r));
      tmpC.lerp(tmpC2, f).multiplyScalar(0.88 + r2 * 0.24);
      walls.setColorAt(i, tmpC); i++;
    });
  }
  walls.instanceMatrix.needsUpdate = true; walls.instanceColor.needsUpdate = true;
  const glow = keyed(ph, [[0, 0], [1, 0.12], [2, 0.45], [3, 0.9]]);
  wallMat.emissive.setRGB(glow, glow * 0.45, glow * 0.12);
  const bg = new THREE.Color(0x120e0b).lerp(new THREE.Color(ph < 2.5 ? 0x5a1505 : 0xff8a1a), clamp(ph / 3));
  B.background = bg;
  pointB.color.setRGB(1, lerp(1, 0.6, clamp(ph / 3)), lerp(1, 0.3, clamp(ph / 3)));
  embers.forEach((e, k) => {
    e.visible = ph > 1.5;
    const sp = 18 + hash(k) * 14, y0 = hash(k + 4) * 30;
    e.position.set((hash(k + 1) - 0.5) * 7, ((y0 + t * sp) % 30) - 18, (hash(k + 2) - 0.5) * 7);
    e.rotation.set(t * 3 + k, t * 2, 0);
  });
  // karakter
  const h = heroB, suit = t >= 24.9;
  h.setSuit(suit);
  h.setFace(suit ? 'cool' : t < 9.1 ? 'happy' : t < 13.6 ? 'worried' : t < 17.7 ? 'scared' : 'hot');
  if (!suit && t > 17.7) { const k = 0.5 + 0.5 * Math.sin(t * 18); h.m.skin.color.setRGB(1, lerp(0.77, 0.45, k), lerp(0.56, 0.3, k)); }
  h.pose(suit ? 'hero' : 'flail', t);
  h.root.rotation.set(-1.15 + Math.sin(t * 1.7) * 0.12, Math.sin(t * 0.9) * 0.5, Math.sin(t * 1.3) * 0.15);
  h.root.position.set(Math.sin(t * 1.1) * 0.6, 0, Math.cos(t * 0.8) * 0.4);
  // kamera
  const shake = (ph > 2 ? (ph - 2) * 0.18 : 0) + (t > 26 && t < 28.5 ? 0.15 : 0);
  camera.position.set(Math.sin(t * 37) * shake, 14 + Math.sin(t * 29) * shake, 2.6);
  camera.lookAt(0, 0, 0);
  renderer.render(B, camera);
}

// ---------- SAHNE C: okyanus ----------
const C = new THREE.Scene();
C.background = new THREE.Color(0x8fd3ff); C.fog = new THREE.Fog(0x8fd3ff, 30, 110);
C.add(new THREE.HemisphereLight(0xffffff, 0x2266aa, 1.5));
const sunC = new THREE.DirectionalLight(0xfff3d6, 2.4); sunC.position.set(-10, 18, 10); C.add(sunC);
const seaGeo = new THREE.PlaneGeometry(160, 160, 70, 70); seaGeo.rotateX(-Math.PI / 2);
const seaBase = seaGeo.attributes.position.array.slice();
const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: 0x1f8ae8, roughness: 0.35, metalness: 0.05, flatShading: true }));
C.add(sea);
const sunBlock = box(6, 6, 1, new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); sunBlock.position.set(-18, 26, -60); C.add(sunBlock);
const cloudsC = [];
for (let k = 0; k < 5; k++) { const c = box(7, 1.4, 3, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })); c.position.set(-30 + k * 14, 16 + hash(k) * 8, -45); C.add(c); cloudsC.push(c); }
const splash = [];
for (let k = 0; k < 60; k++) { const s = box(0.4, 0.4, 0.4, new THREE.MeshStandardMaterial({ color: k % 3 ? 0xffffff : 0x9fe0ff })); s.visible = false; C.add(s); splash.push(s); }
const fin = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 4), std(0x5d6b78)); fin.scale.z = 0.25; C.add(fin);
const heroC = makeAvatar(); C.add(heroC.root);
function waveH(x, z, t) { return Math.sin(x * 0.35 + t * 1.6) * 0.35 + Math.cos(z * 0.3 + t * 1.2) * 0.3; }
function doSplash(t, t0) {
  splash.forEach((s, k) => {
    const a = t - t0 - (k % 6) * 0.02; s.visible = a > 0 && a < 1.6;
    if (!s.visible) return;
    const ang = hash(k) * 6.28, sp = 2 + hash(k + 1) * 4, up = 7 + hash(k + 2) * 8;
    s.position.set(Math.cos(ang) * sp * a, Math.max(-1, up * a - 9.8 * a * a), Math.sin(ang) * sp * a);
    s.rotation.set(a * 6, a * 4, 0);
  });
}
function renderC(t) {
  const pos = seaGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.array[i * 3 + 1] = waveH(seaBase[i * 3], seaBase[i * 3 + 2], t);
  pos.needsUpdate = true; seaGeo.computeVertexNormals();
  cloudsC.forEach((c, k) => { c.position.x = -30 + k * 14 + t * 0.8; });
  const h = heroC; h.setSuit(true);
  if (t < 31.2) { // fırlama
    const k = clamp((t - 29.75) / 1.3), y = t < 29.75 ? -12 : lerp(-6, 15, 1 - (1 - k) ** 3);
    h.root.position.set(0, y, 0); h.root.rotation.set(0, (t - 29.75) * 7, 0);
    h.pose('hero', t); h.setFace('cool'); doSplash(t, 29.8); fin.visible = false;
    camera.position.set(0, 2.5, 19); camera.lookAt(0, clamp(y * 0.55 + 3, 3, 10), 0);
  } else { // düşüş + yüzememe
    const fallK = clamp((t - 34.0) / 0.7);
    const bob = Math.sin(t * 5) * 0.25;
    const y = t < 34.7 ? lerp(18, -0.5, fallK * fallK) : -0.9 + bob;
    h.root.position.set(0, y, 0); h.root.rotation.set(0, 0.25 + Math.sin(t * 2) * 0.15, Math.sin(t * 3) * 0.08);
    h.pose('flail', t); h.setFace(t < 36.6 ? 'scared' : 'worried');
    doSplash(t, 34.7);
    fin.visible = t > 36.2;
    const r = lerp(11, 4, sstep(36.2, 39.6, t)), a = (t - 36.2) * 1.3 + 1.2;
    fin.position.set(Math.cos(a) * r, 0.9 + waveH(Math.cos(a) * r, Math.sin(a) * r, t), Math.sin(a) * r);
    fin.rotation.y = -a;
    const push = sstep(34.6, 40, t);
    camera.position.set(0, lerp(7, 5, push), lerp(20, 13, push)); camera.lookAt(0, 1.2, 0);
  }
  renderer.render(C, camera);
}

// ---------- SAHNE D: küre ----------
const D = new THREE.Scene(); D.background = new THREE.Color(0x0b1030);
D.add(new THREE.HemisphereLight(0xffffff, 0x223355, 1.4));
const sunD = new THREE.DirectionalLight(0xffffff, 2.2); sunD.position.set(8, 6, 12); D.add(sunD);
for (let k = 0; k < 120; k++) { const s = box(0.15, 0.15, 0.15, new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set((hash(k) - 0.5) * 70, (hash(k + 1) - 0.5) * 110, -30 - hash(k + 2) * 20); D.add(s); }
const globe = new THREE.Group(); D.add(globe);
{
  const g = new THREE.IcosahedronGeometry(6, 4).toNonIndexed(); const p = g.attributes.position; const cols = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const n = Math.sin(cx * 0.9) + Math.sin(cy * 1.1 + 1) + Math.sin(cz * 0.8 + 2) + Math.sin((cx + cz) * 0.6);
    const top = cy > 4.2; // kuzey: kara (Türkiye işareti burada)
    if (top || n > 0.9) c.setHex(hash(i) > 0.5 ? 0x48b04a : 0x3d9a40); else c.setHex(hash(i) > 0.5 ? 0x1f7ae0 : 0x2a86ea);
    if (cy < -5.2) c.setHex(0x2a86ea); // güney ucu: okyanus
    for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const earth = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, transparent: true, opacity: 0.55, depthWrite: false }));
  globe.add(earth);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), new THREE.MeshBasicMaterial({ color: 0xffa02a }));
  globe.add(core);
  const mantle = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2, 2), new THREE.MeshStandardMaterial({ color: 0xc8401a, flatShading: true, transparent: true, opacity: 0.35, depthWrite: false }));
  globe.add(mantle);
}
const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.6, 8), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
globe.add(tunnel);
const pinTop = box(0.7, 0.7, 0.7, new THREE.MeshBasicMaterial({ color: 0xe3262f })); pinTop.position.y = 6.4; globe.add(pinTop);
const pinBot = box(0.7, 0.7, 0.7, new THREE.MeshBasicMaterial({ color: 0x1f7ae0 })); pinBot.position.y = -6.4; globe.add(pinBot);
const mini = makeAvatar(); mini.root.scale.setScalar(0.22); mini.setSuit(true); mini.setFace('cool'); globe.add(mini.root);
const pinTR = document.getElementById('pinTR'), pinPA = document.getElementById('pinPA');
function project(obj) { const v = new THREE.Vector3(); obj.getWorldPosition(v); v.project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function renderD(t) {
  globe.rotation.set(0.18, (t - 31.2) * 0.5, 0.12);
  camera.position.set(0, 0, lerp(26, 21, sstep(31.2, 34, t))); camera.lookAt(0, 0, 0);
  const k = sstep(31.7, 33.6, t); mini.root.position.set(0.5, lerp(6.4, -6.4, k), 0);
  mini.root.rotation.set(0, t * 3, 0); mini.pose('hero', t);
  renderer.render(D, camera);
  const [x1, y1] = project(pinTop), [x2, y2] = project(pinBot);
  pinTR.style.display = t > 31.5 ? 'block' : 'none'; pinTR.style.left = x1 + 'px'; pinTR.style.top = (y1 - 90) + 'px';
  pinTR.style.transform = `translate(-50%,-50%) scale(${easeOutBack((t - 31.5) / 0.3)})`;
  pinPA.style.display = t > 32.9 ? 'block' : 'none'; pinPA.textContent = '???'; pinPA.style.left = x2 + 'px'; pinPA.style.top = (y2 + 90) + 'px';
  pinPA.style.transform = `translate(-50%,-50%) scale(${easeOutBack((t - 32.9) / 0.3)})`;
}

// ---------- katmanlar: başlık, altyazı, HUD ----------
const words = await (await fetch('./words.json')).json();
const chunks = []; {
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,!?…]$/.test(w[0])) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
}
const capEl = document.getElementById('cap'), titleEl = document.getElementById('title');
const hud = document.getElementById('hud'), depEl = document.getElementById('dep'), tmpEl = document.getElementById('tmp'), fillEl = document.getElementById('fill');
const timerEl = document.getElementById('timer'), flashEl = document.getElementById('flash');
function overlays(t) {
  // altyazı
  let html = '';
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i], st = c[0][1] - 0.05, en = Math.min(c[c.length - 1][2] + 0.35, i + 1 < chunks.length ? chunks[i + 1][0][1] - 0.05 : 99);
    if (t >= st && t < en) {
      const pop = easeOutBack((t - st) / 0.18);
      html = `<div style="transform:scale(${pop})">` + c.map(w => `<span class="w${t >= w[1] - 0.03 && t < w[2] + 0.1 ? ' on' : ''}">${w[0].toLocaleUpperCase('tr-TR')}</span>`).join(' ') + '</div>';
      break;
    }
  }
  capEl.innerHTML = html;
  // başlık
  let title = '', tStart = 0;
  if (t < 5.7) { title = "DÜNYA'NIN İÇİNE<br><span>ATLARSAN</span> NE OLUR?"; tStart = 0; }
  else if (t >= 34.2 && t < 38.4) { title = '<span>PASİFİK<br>OKYANUSU</span>'; tStart = 34.2; }
  else if (t >= 38.4) { title = 'SEN OLSAN<br><span>ATLAR MIYDIN?</span>'; tStart = 38.4; }
  titleEl.innerHTML = title; titleEl.style.transform = `scale(${easeOutBack((t - tStart) / 0.3)})`;
  // HUD
  const showHud = t >= 7.4 && t < 23.4; hud.style.display = showHud ? 'block' : 'none';
  if (showHud) {
    const dep = keyed(t, [[7.4, 0], [11.4, 3], [13.4, 5], [15.3, 35], [17.6, 2900], [18.8, 5150], [22, 6371]]);
    const tmp = keyed(t, [[7.4, 15], [9.5, 40], [12.1, 100], [15.3, 1000], [17.6, 3700], [20.0, 5400], [23, 5400]]);
    depEl.textContent = Math.round(dep).toLocaleString('tr-TR') + ' km';
    tmpEl.textContent = Math.round(tmp).toLocaleString('tr-TR') + '°C';
    tmpEl.style.color = tmp > 1000 ? '#ff7a3a' : tmp > 90 ? '#ffd23a' : '#fff';
    fillEl.style.width = clamp(tmp / 5500) * 100 + '%';
  }
  // zamanlayıcı
  const showT = t >= 26.0 && t < 28.6; timerEl.style.display = showT ? 'block' : 'none';
  if (showT) {
    const m = keyed(t, [[26.1, 0], [28.2, 42]]), mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
    timerEl.innerHTML = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}<small>DAKİKA</small>`;
  }
  // flaş geçişleri
  let fl = 0;
  for (const c of [7.3, 24.9, 28.5, 31.2, 34.0]) if (t >= c && t < c + 0.3) fl = Math.max(fl, 0.9 * (1 - (t - c) / 0.3));
  flashEl.style.opacity = fl;
}

window.renderAt = (t) => {
  pinTR.style.display = pinPA.style.display = 'none';
  if (t < 7.3) renderA(t);
  else if (t < 28.5) renderB(t);
  else if (t < 31.2) renderC(t);
  else if (t < 34.0) renderD(t);
  else renderC(t);
  overlays(t);
  return true;
};
window.ready = true;
