import React from "react";
import { Composition } from "remotion";
import { Sheet } from "./Sheet";
import { Short } from "./Short";
import TL from "./timeline.json";
export const Root: React.FC = () => (<>
  <Composition id="Sheet" component={Sheet} width={1800} height={1100} fps={30} durationInFrames={1} />
  <Composition id="Hawkeye" component={Short} width={1080} height={1920} fps={30} durationInFrames={Math.ceil((TL as any).total * 30)} />
</>);
