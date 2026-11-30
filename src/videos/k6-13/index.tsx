// مدخل منفصل لفيديو k6-13: ENTRY=src/videos/k6-13/index.tsx
import React from "react";
import { Composition, registerRoot } from "remotion";
import { K613Video, K613_SECONDS } from "./Video";
const Root: React.FC = () => <Composition id="K6Video13" component={K613Video} durationInFrames={Math.round(K613_SECONDS * 30)} fps={30} width={1920} height={1080} />;
registerRoot(Root);
