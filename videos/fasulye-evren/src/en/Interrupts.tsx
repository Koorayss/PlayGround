// Pattern interrupts + viewer-interaction overlays for the English shorts.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Video } from "../types";
const FONT = "'Inter', 'Inter Display', sans-serif";
const pop = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const ol = (w: number) => Array.from({ length: 16 }, (_, a) => `${(Math.cos((a * Math.PI) / 8) * w).toFixed(1)}px ${(Math.sin((a * Math.PI) / 8) * w).toFixed(1)}px 0 #0d0b10`).join(",");
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

const Crack: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const rays = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283 + rnd(i) * 0.3; let d = `M${x},${y}`; const pts: [number, number][] = [];
    for (let k = 1; k <= 5; k++) { const r = k * (90 + 70 * rnd(i + k)), b = a + (rnd(i * 7 + k) - 0.5) * 0.28; const q: [number, number] = [x + r * Math.cos(b), y + r * Math.sin(b)]; pts.push(q); d += ` L${q[0].toFixed(0)},${q[1].toFixed(0)}`; } return { d, pts }; });
  const webs = [1, 3].map((k) => "M" + rays.map((r) => r.pts[k].map((n) => n.toFixed(0)).join(",")).join(" L") + "Z");
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{[["#0d0b10", 13], ["#ffffff", 5]].map(([c, w]) => <g key={c} stroke={c as string} strokeWidth={w as number} fill="none" strokeLinejoin="round" opacity={c === "#ffffff" ? 0.95 : 0.6}>
    {rays.map((r, i) => <path key={i} d={r.d} />)}{webs.map((d, i) => <path key={"w" + i} d={d} />)}</g>)}</svg>;
};

const Pick: React.FC<{ t: number; p: NonNullable<NonNullable<Video["fx"]>["pick"]> }> = ({ t, p }) => {
  if (t < p.at || t >= p.until) return null;
  const n = t >= p.lock ? null : t >= p.one ? ["1", p.one] : t >= p.two ? ["2", p.two] : t >= p.three ? ["3", p.three] : null;
  const locked = t >= p.lock, w = p.opts.length === 2 ? 420 : 300;
  return (<>
    <div style={{ position: "absolute", top: "7%", width: "100%", textAlign: "center", transform: `scale(${pop((t - p.at) / 0.25)}) rotate(-2deg)` }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: "#ffd84a", textShadow: ol(7) }}>{locked ? "LOCKED IN! 🔒" : "YOUR CHOICE?"}</span></div>
    <div style={{ position: "absolute", top: "15%", width: "100%", display: "flex", justifyContent: "center", gap: 26 }}>
      {p.opts.map(([g, l, c], i) => <div key={l} style={{ width: w, padding: "20px 0", borderRadius: 34, background: c, border: "7px solid #0d0b10", textAlign: "center", boxShadow: "0 10px 0 rgba(0,0,0,.35)",
        transform: `scale(${pop((t - p.at - 0.12 * (i + 1)) / 0.25) * (1 + 0.03 * Math.sin(t * 9 + i * 2))}) rotate(${(i % 2 ? 1 : -1) * 2}deg)` }}>
        <div style={{ fontSize: 118, lineHeight: 1.1 }}>{g}</div><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: l.length > 9 ? 36 : 46, color: "#fff", textShadow: ol(3) }}>{l}</div></div>)}</div>
    {n && <div style={{ position: "absolute", top: "34%", width: "100%", textAlign: "center", transform: `scale(${1.5 - 0.5 * Math.min(1, (t - (n[1] as number)) / 0.18)})` }}>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 430, lineHeight: 1, color: "#fff", textShadow: ol(14) }}>{n[0]}</span></div>}
  </>);
};

export const Interrupts: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const X = v.fx!, on = (a: number, b: number) => t >= a && t < b, th = X.thrown;
  return (<AbsoluteFill>
    {(X.black ?? []).filter(([a, b]) => on(a, b)).map(([a], i) => { const bl = (t - a) % 1.1 < 0.12; return (<AbsoluteFill key={i} style={{ background: "#000" }}>
      {[400, 680].map((x) => <div key={x} style={{ position: "absolute", left: x - 85, top: 640 + (bl ? 75 : 0), width: 170, height: bl ? 20 : 170, borderRadius: 90, background: "#fff" }}>
        {!bl && <div style={{ position: "absolute", left: 60 + 35 * Math.sin((t - a) * 5), top: 60, width: 54, height: 54, borderRadius: 27, background: "#000" }} />}</div>)}</AbsoluteFill>); })}
    {(X.crack ?? []).filter((c) => on(c.a, c.b)).map((c, i) => <Crack key={i} x={c.x} y={c.y} />)}
    {(X.circle ?? []).filter((c) => on(c.a, c.b)).map((c, i) => { const k = 2.4 - 1.4 * Math.min(1, (t - c.a) / 0.25), r = c.r * k * (1 + 0.05 * Math.sin(t * 12));
      return <div key={i} style={{ position: "absolute", left: c.x - r, top: c.y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: "16px solid #ff2a35", boxShadow: "0 0 0 6px #0d0b10, inset 0 0 0 6px #0d0b10", boxSizing: "border-box" }} />; })}
    {X.pick && <Pick t={t} p={X.pick} />}
    {th && on(th.at, th.at + 1.0) && (() => { const lt = t - th.at, k = Math.max(0, lt - 0.45) / 0.55;
      return <div style={{ position: "absolute", top: "38%", width: "100%", textAlign: "center", transform: `translate(${k * 1300}px, ${-500 * k + 900 * k * k}px) rotate(${k * 200}deg) scale(${pop(lt / 0.2)})` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#44f07c", textShadow: ol(8) }}>{th.text}</span></div>; })()}
  </AbsoluteFill>);
};
