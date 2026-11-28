import React from "react";
import { Composition, registerRoot } from "remotion";
import { Pilot, PILOT_SECONDS } from "./Pilot";

const Root: React.FC = () => (
  <Composition id="K6Pilot" component={Pilot} durationInFrames={Math.round(PILOT_SECONDS * 30)} fps={30} width={1920} height={1080} />
);
registerRoot(Root);
