import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel19, R19_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R19Reel" component={Reel19} durationInFrames={Math.round(R19_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
