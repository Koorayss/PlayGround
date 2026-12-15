import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
import { Short } from "./Short";
import { HAWKEYE } from "./hawkeye/shots";
import { SPIDEY } from "./spidey/shots";
import { DOOM3 } from "./doom3/shots";
import { DOOMGUC } from "./doomguc/shots";
import { THANOS2 } from "./thanos2/shots";
import { BIRGUN } from "./birgun/shots";
import { XGEN } from "./xgen/shots";
import { DOOM4 } from "./doom4/shots";
import { AY } from "./ay/shots";
import { AYYT } from "./ayyt/shots";
import { STORIES } from "./stories";
const HawkeyeShort: React.FC = () => <Short v={HAWKEYE} />;
const SpideyShort: React.FC = () => <Short v={SPIDEY} />;
const Doom3Short: React.FC = () => <Short v={DOOM3} />;
const DoomGucShort: React.FC = () => <Short v={DOOMGUC} />;
const Thanos2Short: React.FC = () => <Short v={THANOS2} />;
const BirGunShort: React.FC = () => <Short v={BIRGUN} />;
const XGenShort: React.FC = () => <Short v={XGEN} />;
const Doom4Short: React.FC = () => <Short v={DOOM4} />;
const AyShort: React.FC = () => <Short v={AY} />;
const AyYtShort: React.FC = () => <Short v={AYYT} />;
const STORY_C = STORIES.map((s) => ({ ...s, C: (() => <Short v={s.v} />) as React.FC }));
const dur = (v: { tl: { total: number } }) => Math.ceil(v.tl.total * 30);
export const Root: React.FC = () => (<>
  <Composition id="Sheet" component={Sheet} width={1800} height={1100} fps={30} durationInFrames={1} />
  <Composition id="Hawkeye" component={HawkeyeShort} width={1080} height={1920} fps={30} durationInFrames={dur(HAWKEYE)} />
  <Composition id="Spidey" component={SpideyShort} width={1080} height={1920} fps={30} durationInFrames={dur(SPIDEY)} />
  <Composition id="Doom3" component={Doom3Short} width={1080} height={1920} fps={30} durationInFrames={dur(DOOM3)} />
  <Composition id="DoomGuc" component={DoomGucShort} width={1080} height={1920} fps={30} durationInFrames={dur(DOOMGUC)} />
  <Composition id="Thanos2" component={Thanos2Short} width={1080} height={1920} fps={30} durationInFrames={dur(THANOS2)} />
  <Composition id="BirGun" component={BirGunShort} width={1080} height={1920} fps={30} durationInFrames={dur(BIRGUN)} />
  <Composition id="Doom4" component={Doom4Short} width={1080} height={1920} fps={30} durationInFrames={dur(DOOM4)} />
  <Composition id="DogumAyi" component={AyShort} width={1080} height={1920} fps={30} durationInFrames={dur(AY)} />
  <Composition id="DogumAyiYT" component={AyYtShort} width={1080} height={1920} fps={30} durationInFrames={dur(AYYT)} />
  <Composition id="XGen" component={XGenShort} width={1080} height={1920} fps={30} durationInFrames={dur(XGEN)} />
  {STORY_C.map((s) => <Composition key={s.id} id={s.id} component={s.C} width={1080} height={1920} fps={30} durationInFrames={dur(s.v)} />)}
</>);
