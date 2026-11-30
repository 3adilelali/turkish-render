import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel2, REEL2_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R02Reel" component={Reel2} durationInFrames={Math.round(REEL2_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
