// مؤثر بذروته عالحركة (القيم مقاسة 2026-12-01). منفصل لحتى يستعمله أي ريل للقناة 3.
import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { s } from "./k6-demo/Kit";
const PK: Record<string, number> = { "logo.wav": 0.894, "hit.wav": 0.496, "thud.wav": 1.987, "boom.wav": 2.172, "impact.wav": 0.429, "shutter.wav": 0.195, "paper.wav": 0.357, "page.wav": 0.324, "whoosh.wav": 1.079 };
export const SFX: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => {
  const st = at - (PK[src] ?? 0);
  const from = Math.max(0, s(st)), trim = st < 0 ? s(-st) : 0;
  return <Sequence from={from} durationInFrames={s(3)} layout="none"><Audio src={staticFile("sfx/v3/" + src)} startFrom={trim} volume={vol} /></Sequence>;
};
