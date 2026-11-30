import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel, REEL_SECONDS } from "./Reel";
import { Yt, YT_SECONDS } from "./Yt";

const Root: React.FC = () => (
  <>
    <Composition id="K6R01Reel" component={Reel} durationInFrames={Math.round(REEL_SECONDS * 30)} fps={30} width={1080} height={1920} />
    <Composition id="K6Demo2Yt" component={Yt} durationInFrames={Math.round(YT_SECONDS * 30)} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
