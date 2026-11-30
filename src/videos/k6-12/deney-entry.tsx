// مدخل منفصل لتصوير نسخ التجربة: ENTRY=src/videos/k6-12/deney-entry.tsx
import React from "react";
import { Composition, registerRoot } from "remotion";
import { VERSIONS, FIXED, Y4 } from "./deney";
const R: React.FC = () => (
  <>
    {VERSIONS.map((C, i) => (
      <Composition key={i} id={`Deney${String(i).padStart(3, "0")}`} component={C} durationInFrames={150} fps={30} width={1920} height={1080} />
    ))}
    {FIXED.map((C, i) => (
      <Composition key={"f" + i} id={`Fix${String(i).padStart(3, "0")}`} component={C} durationInFrames={150} fps={30} width={1920} height={1080} />
    ))}
    <Composition id="Yonetmen" component={Y4} durationInFrames={150} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(R);
