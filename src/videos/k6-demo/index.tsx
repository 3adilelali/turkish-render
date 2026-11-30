import React from "react";
import { Composition, registerRoot } from "remotion";
import { Uzun, UZUN_SECONDS } from "./Uzun";
import { Reel, REEL_SECONDS } from "./Reel";

const Root: React.FC = () => (
  <>
    <Composition id="K6DemoUzun" component={Uzun} durationInFrames={Math.round(UZUN_SECONDS * 30)} fps={30} width={1920} height={1080} />
    <Composition id="K6DemoReel" component={Reel} durationInFrames={Math.round(REEL_SECONDS * 30)} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
