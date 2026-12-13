import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, Expr } from "./toon";
import { CAP, IRON, THOR, HAWK, THANOS, HELA, ULTRON, brokenShield } from "./heroes";
export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#8a7fb0"; g.fillRect(0, 0, 1800, 1100);
    const list: [any, Expr, any][] = [[THOR, "stern", { armR: [0.5, -0.5] }], [IRON, "smile", {}], [CAP, "neutral", {}], [HAWK, "grin", { armL: [0.55, 0.05] }],
      [THANOS, "smile", { armR: [0.5, -0.4] }], [HELA, "stern", {}], [ULTRON, "grin", {}]];
    list.forEach(([o, e, extra], i) => { g.setTransform(0.42, 0, 0, 0.42, 20 + i * 250, 40); bodyFront(new Pen(g), o, { mode: "stand", expr: e, seed: i + 3, ...extra }); });
    g.setTransform(0.6, 0, 0, 0.6, 20, 560); brokenShield(new Pen(g));
    const ex: Expr[] = ["shock", "dazed", "pained", "laugh", "nervous"];
    ex.forEach((e, i) => { g.setTransform(0.42, 0, 0, 0.42, 420 + i * 250, 520); bodyFront(new Pen(g), HAWK, { mode: "stand", expr: e, seed: 9 }); });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1800} height={1100} /></AbsoluteFill>;
};
