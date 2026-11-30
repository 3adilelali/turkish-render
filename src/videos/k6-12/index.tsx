// مدخل منفصل لفيديو k6-12: ENTRY=src/videos/k6-12/index.tsx
import React from "react";
import { Composition, registerRoot } from "remotion";
import { K612Video, K612_SECONDS } from "./Video";
const Root: React.FC = () => <Composition id="K6Video12" component={K612Video} durationInFrames={Math.round(K612_SECONDS * 30)} fps={30} width={1920} height={1080} />;
registerRoot(Root);
