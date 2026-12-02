// YouTube Okulu · ريل-17 «Fincanında ne görüyorsun?» (2026-12-02)
// الزاوية: فال قهوة تفاعلي: 3 أشكال بالتفل، وأول واحد بتشوفه هو فالك. الكشف: «لا فنجان ولا قهوة، كله كود».
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { SFX } from "../k6-ig-sfx";
import { timer, pr, outC, cl, Captions, CodeReveal, Cta, Canvas, F, H, FPS, RED, Wd, Cap } from "../k6-rkit";
import { Fincan, SHAPES } from "./Fincan";
import WORDS from "../../../public/audio/k6-r17/words.json";
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496 };
void PEAK;

const { T, END } = timer(WORDS as Wd[]);
const KUS = T("kuş"), YOL = T("yol", 1), KALP = T("kalp"), NE = T("ne", 1), ARA = T("arada"), FIN = T("fincan", 2), KAM = T("kamera"), HEPSI = T("hepsi");
const GON = T("fal", 3), WHO = T("arkadaşına"), BU = T("fincanı"), LINK = T("profildeki");
export const R17_SECONDS = Math.ceil((END + 1.0) * 10) / 10;
const LOOP = R17_SECONDS - 0.45;

type Cam = { x: number; y: number; z: number };
const PLAN: [number, Cam][] = [
  [0, { x: 540, y: 900, z: 1.12 }],
  [T("ilk") - 0.1, { x: 540, y: 880, z: 1.45 }],
  [KUS - 0.2, { x: SHAPES.kus.x + 10, y: SHAPES.kus.y + 40, z: 2.2 }],
  [YOL - 0.2, { x: SHAPES.yol.x, y: SHAPES.yol.y - 20, z: 2.0 }],
  [KALP - 0.2, { x: SHAPES.kalp.x, y: SHAPES.kalp.y + 30, z: 2.4 }],
  [NE - 0.1, { x: 540, y: 900, z: 1.4 }],
  [GON - 0.1, { x: 540, y: 980, z: 1.15 }],
  [LOOP, { x: 540, y: 900, z: 1.12 }],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < PLAN.length && t >= PLAN[i + 1][0]) i++;
  const [t0, c] = PLAN[i];
  const prev = i > 0 ? PLAN[i - 1][1] : c;
  const k = pr(t, t0, t0 + 0.45, Easing.inOut(Easing.cubic));
  const drift = (t - t0) * 0.012;
  return { x: prev.x + (c.x - prev.x) * k, y: prev.y + (c.y - prev.y) * k, z: (prev.z + (c.z - prev.z) * k) * (1 + drift) };
};
const camStyle = (c: Cam): React.CSSProperties => {
  const tx = cl(540 - c.x * c.z, 1080 - 1080 * c.z, 0), ty = cl(900 - c.y * c.z, 1920 - 1920 * c.z, 0);
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.z})`, transformOrigin: "0 0" };
};

// معنى كل شكل: أيقونة + جملة بخط إيد
const MEAN = [
  { at: KUS, end: YOL - 0.1, ico: "🕊️", name: "Kuş", txt: "Yakında güzel haber" },
  { at: YOL, end: KALP - 0.1, ico: "🛤️", name: "Yol", txt: "Yolculuk · kısmet uzakta" },
  { at: KALP, end: NE - 0.1, ico: "❤️", name: "Kalp", txt: "Biri seni düşünüyor" },
];
const Meaning: React.FC<{ t: number }> = ({ t }) => {
  const m = MEAN.find((x) => t >= x.at - 0.05 && t < x.end + 0.12);
  if (!m) return null;
  const inn = pr(t, m.at - 0.05, m.at + 0.2, outC);
  const o = 1 - pr(t, m.end, m.end + 0.12);
  const chars = Math.floor(Math.max(0, t - m.at - 0.25) * 32);
  const idx = MEAN.indexOf(m);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: inn * o }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 64, color: "#fff", background: RED, padding: "4px 30px 10px", borderRadius: 14, transform: `rotate(-2deg) scale(${1.3 - 0.3 * inn})`, boxShadow: "0 10px 30px #0008", display: "flex", gap: 16, alignItems: "center" }}>
        <span>{m.name}</span><span style={{ fontSize: 40, opacity: 0.8 }}>{idx + 1}/3</span>
      </div>
      <div style={{ background: "#fffdf4", padding: "8px 28px 12px", borderRadius: 8, transform: "rotate(1.5deg)", boxShadow: "0 16px 40px #000b", whiteSpace: "nowrap", minHeight: 70 }}>
        <span style={{ ...H, fontSize: 60, color: "#3a1f0e" }}>{m.txt.slice(0, chars)}</span>
      </div>
    </div>
  );
};

// «Ne gördün?»: 3 أزرار تصويت كأنها ستوري
const Poll: React.FC<{ t: number }> = ({ t }) => {
  const o = pr(t, NE - 0.05, NE + 0.2, outC) * (1 - pr(t, ARA - 0.25, ARA - 0.05));
  if (o <= 0) return null;
  const sel = Math.floor((t - NE) * 3.2) % 3;
  const opts = ["Kuş", "Yol", "Kalp"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 18, opacity: o, transform: `translateY(${(1 - o) * 40}px)` }}>
      {opts.map((x, i) => (
        <div key={x} style={{ ...F, fontWeight: 700, fontSize: 50, padding: "14px 30px 18px", borderRadius: 26, background: i === sel ? RED : "#fff", color: i === sel ? "#fff" : "#111", boxShadow: "0 14px 34px #000a", transform: `scale(${i === sel ? 1.08 : 1})` }}>{x}</div>
      ))}
    </div>
  );
};

const CODE = [
  "<feTurbulence baseFrequency=\"0.013\" /> // telve",
  "<path d={PATHS.kus} />  // kuş",
  "<path d={PATHS.yol} />  // yol",
  "<path d={PATHS.kalp} /> // kalp",
  "<Saucer />  // Kütahya tabağı",
  "<Tray />  // dövme bakır tepsi",
  "<circle r={30} stroke=\"#e6b84a\" /> // yüzük",
  "<feDisplacementMap scale=\"14\" /> // telve kenarı",
  "rotate(Math.sin(m * 0.35) * 2.5) // fincan döner",
];

export const Reel17: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const cam = camAt(t);
  const back = 1 - pr(t, LOOP, LOOP + 0.3);
  const glow = {
    kus: pr(t, KUS + 0.05, KUS + 0.8) * back,
    yol: pr(t, YOL + 0.05, YOL + 0.9) * back,
    kalp: pr(t, KALP + 0.05, KALP + 0.7) * back,
  };
  const caps: Cap[] = [
    { at: -1, out: T("ilk") - 0.1, parts: [["Fincanında", false], ["ne görüyorsun?", true]] },
    { at: T("ilk") - 0.05, out: KUS - 0.12, parts: [["İlk gördüğün", false], ["= falın", true]] },
    { at: ARA - 0.2, out: KAM - 0.1, parts: [["Ne fincan var", false], ["ne kahve", true]] },
    { at: KAM - 0.05, out: HEPSI - 0.08, parts: [["Kamera", false], ["yok", true]] },
    { at: HEPSI - 0.05, out: GON - 0.15, parts: [["Hepsi", false], ["kod", true]] },
  ];
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt > R17_SECONDS - 0.3) return 0.16 * cl((R17_SECONDS - tt) / 0.3, 0, 1);
    return tt < END ? 0.08 : 0.15;
  };
  const shake = t >= HEPSI && t < HEPSI + 0.25 ? Math.sin(t * 90) * 6 * (1 - (t - HEPSI) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r17/voice.wav")} />
      <Audio src={staticFile("audio/k6-r17/music.mp3")} volume={music} />
      <SFX at={HEPSI} src="hit.wav" vol={0.12} />

      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <AbsoluteFill style={camStyle(cam)}>
          <Fincan t={t} glow={glow} />
        </AbsoluteFill>
        <Canvas id="r17" vignette={0.6} />
      </AbsoluteFill>
      <CodeReveal t={t} from={FIN - 0.1} scanAt={HEPSI + 0.05} lines={CODE} />

      <Meaning t={t} />
      <Poll t={t} />
      <Captions t={t} caps={caps} />
      <Cta t={t} gon={GON} who={WHO} bu={BU} link={LINK} end={LOOP} line1="Fal bakan" line2="arkadaşına gönder" sub="Bu fincanı kodla çizen sistem" />
    </AbsoluteFill>
  );
};
