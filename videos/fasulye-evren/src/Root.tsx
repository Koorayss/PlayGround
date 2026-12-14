import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
import { Short } from "./Short";
import { HAWKEYE } from "./hawkeye/shots";
import { SPIDEY } from "./spidey/shots";
import { DOOM3 } from "./doom3/shots";
const HawkeyeShort: React.FC = () => <Short v={HAWKEYE} />;
const SpideyShort: React.FC = () => <Short v={SPIDEY} />;
const Doom3Short: React.FC = () => <Short v={DOOM3} />;
const dur = (v: { tl: { total: number } }) => Math.ceil(v.tl.total * 30);
export const Root: React.FC = () => (<>
  <Composition id="Sheet" component={Sheet} width={1800} height={1100} fps={30} durationInFrames={1} />
  <Composition id="Hawkeye" component={HawkeyeShort} width={1080} height={1920} fps={30} durationInFrames={dur(HAWKEYE)} />
  <Composition id="Spidey" component={SpideyShort} width={1080} height={1920} fps={30} durationInFrames={dur(SPIDEY)} />
  <Composition id="Doom3" component={Doom3Short} width={1080} height={1920} fps={30} durationInFrames={dur(DOOM3)} />
</>);
