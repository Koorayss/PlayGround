import React from "react";
import { Composition } from "remotion";
import { Short } from "../Short";
import { Video } from "../types";
import { hunter } from "./hunter"; import { snailV } from "./snail"; import { powers } from "./powers";
import h from "./tl/hunter.json"; import ht from "./tl/hunter_tt.json"; import s from "./tl/snail.json"; import st from "./tl/snail_tt.json"; import p from "./tl/powers.json"; import pt from "./tl/powers_tt.json";
export const EN: Record<string, Video> = { Hunter: hunter(h as any, false), HunterTT: hunter(ht as any, true), Snail: snailV(s as any, false), SnailTT: snailV(st as any, true), Powers: powers(p as any, false), PowersTT: powers(pt as any, true) };
const L = Object.entries(EN).map(([id, v]) => ({ id, v, C: (() => <Short v={v} />) as React.FC }));
export const EnRoot: React.FC = () => <>{L.map(({ id, v, C }) => <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={Math.floor(v.tl.total * 30)} />)}</>;
