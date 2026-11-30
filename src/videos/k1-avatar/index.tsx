import React from "react";
import { Composition, registerRoot } from "remotion";
import { HERO, Outfit, P, TDefs, TFig } from "../../components/Toon";

const SEN: Outfit = { ...HERO, kind: "hoodie", top: "#1FC8B4", top2: "#159A8B" };
const Pose = ({ pose }: { pose: "wave" | "think" | "point" }) => (
  <svg width={1080} height={1080} viewBox="0 0 1080 1080">
    <TDefs />
    <TFig x={540} y={1040} s={1.6} o={SEN} t={1.3} rim={0.35} pose={P[pose]} mouth="smile" look={-0.6} dir={-1} />
  </svg>
);
const Ref = () => (
  <svg width={1080} height={1080} viewBox="0 0 1080 1080">
    <rect width={1080} height={1080} fill="#FFFFFF" />
    <TDefs />
    <TFig x={540} y={1030} s={1.55} o={SEN} t={0.4} pose={P.stand} mouth="smile" />
  </svg>
);
const Root = () => (
  <>
    <Composition id="SenRef" component={Ref} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="SenWave" component={() => <Pose pose="wave" />} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="SenThink" component={() => <Pose pose="think" />} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="SenPoint" component={() => <Pose pose="point" />} durationInFrames={1} fps={30} width={1080} height={1080} />
  </>
);
registerRoot(Root);
