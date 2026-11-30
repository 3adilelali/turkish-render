import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel3, REEL3_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R03Reel" component={Reel3} durationInFrames={Math.round(REEL3_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
