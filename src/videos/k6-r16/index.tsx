import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel16, R16_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R16Reel" component={Reel16} durationInFrames={Math.round(R16_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
