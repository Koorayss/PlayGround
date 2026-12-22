import React from "react";
import { AbsoluteFill } from "remotion";
import { Interrupts } from "./en/Interrupts";
import { shotAt, Video } from "./types";

const FONT = "'Inter', 'Inter Display', sans-serif";
const pop = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const outline = (w: number, col = "#000") => {
  const s: string[] = [];
  for (let a = 0; a < 16; a++) s.push(`${(Math.cos((a * Math.PI) / 8) * w).toFixed(1)}px ${(Math.sin((a * Math.PI) / 8) * w).toFixed(1)}px 0 ${col}`);
  return s.join(",");
};
const tru = (x: string) => x.replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();

type W = { w: string; t: number };
const allWords = (TL: any): W[] => TL.segments.flatMap((s: any) => s.words.map((w: W, i: number, arr: W[]) => ({ ...w, end: i + 1 < arr.length ? arr[i + 1].t : s.start + s.dur + 0.2 })));

/** 1-2 word chunks like the reference: white bold, black outline, centred at ~70 % height */
const Caption: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const ALL = allWords(v.tl);
  if (v.en) ALL.forEach((w: any, k) => { const nx: any = ALL[k + 1]; if (nx) w.end = Math.min(w.end, nx.t); });
  const i = ALL.findIndex((w: any) => t >= w.t && t < w.end);
  if (i < 0) return null;
  const w: any = ALL[i];
  let txt = w.w.replace(/[;]/g, ",");
  const next: any = ALL[i + 1];
  // short words ride with the next one
  if (w.w.length <= 3 && next && next.t - w.t < 0.45 && !/[.?!:]$/.test(w.w)) txt += " " + next.w;
  const prev: any = ALL[i - 1];
  if (prev && prev.w.length <= 3 && w.t - prev.t < 0.45 && !/[.?!:]$/.test(prev.w)) return <CaptionText txt={prev.w + " " + w.w} t={t - prev.t} />;
  return <CaptionText txt={txt} t={t - w.t} />;
};
const CaptionText: React.FC<{ txt: string; t: number }> = ({ txt, t }) => (
  <div style={{ position: "absolute", top: "69%", width: "100%", textAlign: "center", transform: `scale(${0.85 + 0.15 * pop(t / 0.12)})` }}>
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 82, color: "#fff", textShadow: outline(5) + ",0 8px 0 rgba(0,0,0,.5)", letterSpacing: 1 }}>{txt}</span>
  </div>
);

const TAGC = { green: "#2e9e4a", red: "#d4363b", grey: "#5c5a6e", gold: "#e8a92a", purple: "#7a3fd0" } as const;
const Tags: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const s = shotAt(v, t);
  const live = (s.tags ?? []).filter((g) => t >= g.at && (g.until === undefined || t < g.until));
  return <>{live.map((g, i) => {
    const k = pop((t - g.at) / 0.22), size = g.size ?? 1;
    return (
      <div key={i} style={{ position: "absolute", top: `${(g.y ?? (s.counter ? 0.28 : 0.18)) * 100}%`, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ background: TAGC[g.color], border: "6px solid #0d0b10", borderRadius: 14, padding: `${14 * size}px ${34 * size}px`, transform: `rotate(${g.rot ?? -4}deg) scale(${k})`,
          boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64 * size, color: "#fff", letterSpacing: 3, textShadow: outline(3, "#0d0b10") }}>{g.text}</span>
        </div>
      </div>);
  })}</>;
};

/** "KALAN EVREN"-style counter: dark box, red frame, spaced label, big number that ticks down */
const Counter: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const s = shotAt(v, t), c = s.counter;
  if (!c || t < c.at) return null;
  let val0 = c.from;
  for (const [ts, val] of c.steps) if (t >= ts) {
    const k = Math.min(1, (t - ts) / 0.35); val0 = Math.round(val0 + (val - val0) * k);
  }
  const green = c.color === "green";
  const hit = c.steps.some(([ts]) => t >= ts && t < ts + 0.3);
  const k = pop((t - c.at) / 0.25);
  return (
    <div style={{ position: "absolute", top: "5.5%", width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ width: 640, background: green ? "rgba(14,60,30,.88)" : "rgba(70,12,16,.88)", border: `6px solid ${green ? "#3ad16a" : "#e0303a"}`, padding: "20px 0 12px",
        textAlign: "center", transform: `scale(${k * (hit ? 1.08 : 1)})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#f4e9e9", letterSpacing: 6 }}>{v.en ? c.label.toUpperCase() : tru(c.label)}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: val0 > 99999999 ? 72 : 130, lineHeight: 1.05, color: green ? "#44f07c" : "#ff3540", textShadow: outline(4, "#120608") }}>{c.unit ?? "%"}{val0.toLocaleString(v.en ? "en-US" : "tr-TR")}{c.suffix ?? ""}</div>
      </div>
    </div>);
};

const Bars: React.FC<{ t: number; v: Video }> = ({ t, v }) => { // tease: three rates + a mystery one
  const s = shotAt(v, t); if (s.ui !== "tease") return null;
  const lt = t - s.a;
  if (!v.ui.bars) return null;
  const rows = v.ui.bars.rows;
  return (<div style={{ position: "absolute", top: "6%", left: 70, right: 70, background: "rgba(16,12,28,.85)", border: "6px solid #0d0b10", borderRadius: 24, padding: "26px 34px" }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#ffd84a", letterSpacing: 4, textAlign: "center", marginBottom: 10 }}>{v.ui.bars.title}</div>
    {rows.map(([n, v, col], i) => {
      const k = Math.max(0, Math.min(1, (lt - 0.3 - i * 0.45) / 0.7)), shown = n === "???" ? Math.min(v, Math.round(k * v)) : Math.round(k * v);
      const shake = n === "???" && k > 0 ? Math.sin(lt * 60) * 4 : 0;
      return (<div key={n} style={{ marginTop: 14, transform: `translateX(${shake}px)` }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#fff" }}>{n}</div>
        <div style={{ height: 54, background: "#2c2840", borderRadius: 27, overflow: "hidden", border: "4px solid #0d0b10" }}>
          <div style={{ width: `${k * v}%`, height: "100%", background: col, borderRadius: 27, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 18 }}>
            {k > 0.15 && <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", textShadow: outline(2) }}>%{shown}</span>}</div></div></div>);
    })}</div>);
};

const SubBtn: React.FC<{ pressed: boolean; k: number; follow?: boolean; en?: boolean }> = ({ pressed, k, follow, en }) => (
  <div style={{ background: pressed ? "#606070" : "#e0222b", borderRadius: 22, padding: "26px 64px", border: "6px solid #0d0b10", transform: `scale(${k})`, boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#fff", letterSpacing: 2 }}>{en ? (follow ? (pressed ? "FOLLOWING ✓" : "FOLLOW") : pressed ? "SUBSCRIBED ✓" : "SUBSCRIBE") : follow ? (pressed ? "TAKİP EDİLİYOR ✓" : "TAKİP ET") : pressed ? "ABONE OLUNDU ✓" : "ABONE OL"}</span></div>);
const Icon: React.FC<{ glyph: string; label: string; k: number; on: boolean }> = ({ glyph, label, k, on }) => (
  <div style={{ width: 230, height: 230, borderRadius: 40, background: on ? "#2b6fff" : "rgba(20,16,32,.9)", border: "6px solid #0d0b10", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
    <div style={{ fontSize: 110, lineHeight: 1 }}>{glyph}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", marginTop: 8 }}>{label}</div></div>);

const CTA: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const s = shotAt(v, t); if (s.ui !== "cta") return null;
  const { sub: tSub, like: tLike, share: tShare, shareLabel = "ARKADAŞINA" } = v.ui.cta!;
  return (<div style={{ position: "absolute", top: "8%", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#ffd84a", textShadow: outline(6) }}>{v.en ? "BUT FIRST..." : "AMA ÖNCE..."}</div>
    <SubBtn en={v.en} follow={v.ui.follow} pressed={t > tSub + 0.35} k={pop((t - tSub) / 0.25) * (t > tSub + 0.3 && t < tSub + 0.45 ? 0.92 : 1)} />
    <div style={{ display: "flex", gap: 40 }}>
      <Icon glyph="👍" label="LIKE" k={pop((t - tLike) / 0.25)} on={t > tLike + 0.4} />
      <Icon glyph="📲" label={shareLabel} k={pop((t - tShare) / 0.25)} on={t > tShare + 0.4} />
    </div></div>);
};

const Outro: React.FC<{ t: number; v: Video }> = ({ t, v }) => {
  const s = shotAt(v, t); if (s.ui !== "outro") return null;
  const O = v.ui.outro!;
  const k = pop((t - O.card) / 0.3), likes = Math.round(Math.max(0, Math.min(1, (t - O.likesAt) / 2.6)) * 12480);
  const typed = Array.from(O.typed).slice(0, Math.max(0, Math.round((t - O.typeAt) * 9))).join("");
  return (<div style={{ position: "absolute", top: "7%", left: 60, right: 60 }}>
    <div style={{ background: "#ffffff", borderRadius: 30, border: "6px solid #0d0b10", padding: "26px 30px", transform: `scale(${k})`, boxShadow: "0 12px 0 rgba(0,0,0,.35)" }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#777" }}>💬 {v.en ? "COMMENTS" : "YORUMLAR"}</div>
      <div style={{ display: "flex", gap: 20, marginTop: 16, alignItems: "center" }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: "#8e4fd8", border: "4px solid #0d0b10" }} />
        <div><div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: "#888" }}>{v.en ? (v.ui.follow ? "@you_the_follower" : "@you_the_subscriber") : v.ui.follow ? "@takipci_sen" : "@aboneolan_sen"}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48, color: "#111", minHeight: 58 }}>{typed}</div></div></div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 36, color: "#2b6fff", marginTop: 12 }}>👍 {likes.toLocaleString(v.en ? "en-US" : "tr-TR")}</div>
    </div>
    {t > O.video && <div style={{ display: "flex", justifyContent: "center", marginTop: 34 }}>
      <div style={{ background: "#e8a92a", border: "6px solid #0d0b10", borderRadius: 16, padding: "16px 36px", transform: `rotate(-4deg) scale(${pop((t - O.video) / 0.25)})` }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", textShadow: outline(3, "#0d0b10") }}>{v.en ? "NEXT VIDEO!" : "VİDEO OLUYOR!"}</span></div></div>}
    {t > O.sub && <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}><SubBtn en={v.en} follow={v.ui.follow} pressed={t > O.subPress} k={pop((t - O.sub) / 0.25)} /></div>}
  </div>);
};

export const Overlay: React.FC<{ t: number; frame: number; v: Video }> = ({ t, v }) => {
  const fl = Math.max(0, ...v.flashAt.map((a) => (t >= a && t < a + 0.25 ? 1 - (t - a) / 0.25 : 0)));
  return (<AbsoluteFill>
    {v.fx && <Interrupts t={t} v={v} />}<Counter t={t} v={v} /><Bars t={t} v={v} /><Tags t={t} v={v} /><CTA t={t} v={v} /><Outro t={t} v={v} /><Caption t={t} v={v} />
    {fl > 0 && <AbsoluteFill style={{ background: "#fff", opacity: fl }} />}
  </AbsoluteFill>);
};
