import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel15, R15_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R15Reel" component={Reel15} durationInFrames={Math.round(R15_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
