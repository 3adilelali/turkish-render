import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel17, R17_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <Composition id="K6R17Reel" component={Reel17} durationInFrames={Math.round(R17_SECONDS * 30)} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
