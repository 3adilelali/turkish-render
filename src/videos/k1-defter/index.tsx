import React from "react";
import { Composition, registerRoot } from "remotion";
import { Defter, DEFTER_SECONDS } from "./Defter";

const Root: React.FC = () => (
  <Composition id="K1Defter" component={Defter} durationInFrames={Math.round(DEFTER_SECONDS * 30)} fps={30} width={1920} height={1080} />
);
registerRoot(Root);
