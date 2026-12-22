import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, Expr } from "./toon";
import { SPIDEY, BLACK, PETER_BLACK, PETER, GOO, VENOM, MJ, MAY, GOBLIN, THUG, HAWK } from "./heroes";
export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#8a7fb0"; g.fillRect(0, 0, 1800, 1100);
    const list: [any, Expr, any][] = [[SPIDEY, "neutral", {}], [BLACK, "stern", {}], [PETER_BLACK, "stern", {}], [PETER, "dazed", {}],
      [GOO, "stern", { t: 2 }], [VENOM, "laugh", {}], [MJ, "nervous", {}]];
    list.forEach(([o, e, extra], i) => { g.setTransform(0.42, 0, 0, 0.42, 20 + i * 250, 40); bodyFront(new Pen(g), o, { mode: "stand", expr: e, seed: i + 3, ...extra }); });
    [[MAY, "stern"], [GOBLIN, "shock"], [THUG, "shock"]].forEach(([o, e]: any, i) => { g.setTransform(0.42, 0, 0, 0.42, 20 + i * 250, 520); bodyFront(new Pen(g), o, { mode: "stand", expr: e, seed: 20 + i }); });
    const ex: Expr[] = ["shock", "grin", "pained", "neutral"];
    ex.forEach((e, i) => { g.setTransform(0.42, 0, 0, 0.42, 770 + i * 250, 520); bodyFront(new Pen(g), i < 2 ? SPIDEY : BLACK, { mode: "stand", expr: e, seed: 9 }); });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1800} height={1100} /></AbsoluteFill>;
};
