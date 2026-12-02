import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel18, R18_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R18Reel" component={Reel18} durationInFrames={Math.round(R18_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
