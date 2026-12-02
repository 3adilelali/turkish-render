// YouTube Okulu · ريل-15 «90'lar salonu» (2026-12-02)
// الزاوية: حنين + مهمة للمشاهد (عدّ 10 تفاصيل). المنتج بيجي كتويست بالآخر: «ولا صورة، كله كود».
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { SFX } from "../k6-ig-sfx";
import { timer, pr, outC, io, cl, Captions, CodeReveal, Cta, Canvas, Counter, F, H, FPS, RED, Wd, Cap } from "../k6-rkit";
import { Room, SPOTS } from "./Room";
import WORDS from "../../../public/audio/k6-r15/words.json";
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496, "paper.wav": 0.357 };
void PEAK;

const { T, END } = timer(WORDS as Wd[]);
// وقت كل تفصيل = أول كلمة فيه
const AT = [T("tüplü"), T("üstünde", 1), T("geyikli"), T("soba"), T("kanarya"), T("çevirmeli"), T("kolonya"), T("yaprak"), T("poşetteki"), T("koltuğu")];
const ON = T("onuncuyu"), KAC = T("kaç"), ARA = T("arada"), FOTO = T("fotoğraf"), KAM = T("kamera"), HEPSI = T("hepsi");
const GON = T("90"), WHO = T("birine"), BU = T("odayı"), LINK = T("profildeki");
export const R15_SECONDS = Math.ceil((END + 1.0) * 10) / 10;
const LOOP = R15_SECONDS - 0.4;

// الكاميرا: لقطة واسعة، أو قريبة على تفصيل
type Cam = { x: number; y: number; z: number };
const WIDE: Cam = { x: 540, y: 960, z: 1 };
const camFor = (i: number): Cam => {
  const s = SPOTS[i];
  const z = cl(330 / Math.max(s.rx, s.ry * 0.75), 1.35, 2.3);
  return { x: s.x, y: s.y, z };
};
// خطة الكاميرا بالترتيب: [وقت البدء، الهدف]
const PLAN: [number, Cam][] = [
  [0, { x: 540, y: 980, z: 1.04 }],
  [AT[0] - 0.25, camFor(0)],
  [AT[1] - 0.2, camFor(1)],
  [AT[2] - 0.2, camFor(2)],
  [AT[3] - 0.2, camFor(3)],
  [AT[4] - 0.2, camFor(4)],
  [AT[5] - 0.2, camFor(5)],
  [AT[6] - 0.2, camFor(6)],
  [AT[7] - 0.2, camFor(7)],
  [AT[8] - 0.2, camFor(8)],
  [ON - 0.1, WIDE],
  [AT[9] - 0.25, camFor(9)],
  [KAC - 0.15, WIDE],
  [GON - 0.1, { x: 540, y: 900, z: 1.12 }],
  [LOOP, { x: 540, y: 980, z: 1.04 }],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < PLAN.length && t >= PLAN[i + 1][0]) i++;
  const [t0, c] = PLAN[i];
  const prev = i > 0 ? PLAN[i - 1][1] : c;
  const k = pr(t, t0, t0 + 0.42, Easing.inOut(Easing.cubic));
  // انجراف بطيء جوّا كل لقطة
  const drift = (t - t0) * 0.012;
  return { x: prev.x + (c.x - prev.x) * k, y: prev.y + (c.y - prev.y) * k, z: (prev.z + (c.z - prev.z) * k) * (1 + drift) };
};
const camStyle = (c: Cam): React.CSSProperties => {
  // النقطة بتطلع بنص الشاشة (540, 860)، وبلا ما يبيّن برّا المشهد
  let tx = 540 - c.x * c.z, ty = 860 - c.y * c.z;
  tx = cl(tx, 1080 - 1080 * c.z, 0);
  ty = cl(ty, 1920 - 1920 * c.z, 0);
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.z})`, transformOrigin: "0 0" };
};

// دوائر حمرا بخط إيد حوالين كل تفصيل (بتضل)
const Marks: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {SPOTS.map((s, i) => {
      const a = AT[i];
      if (t < a) return null;
      const d = pr(t, a + 0.05, a + 0.55, Easing.inOut(Easing.quad));
      const len = 2 * Math.PI * Math.sqrt((s.rx * s.rx + s.ry * s.ry) / 2) * 1.12;
      const wob = (j: number) => 1 + Math.sin(i * 3 + j) * 0.04;
      const path = `M ${s.x + s.rx * 1.05} ${s.y} A ${s.rx * wob(1)} ${s.ry * wob(2)} 0 1 1 ${s.x + s.rx * 0.98} ${s.y - s.ry * 0.25}`;
      return (
        <g key={i}>
          <path d={path} stroke="#fff" strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} transform={`rotate(${-8 + i * 5} ${s.x} ${s.y})`} />
          <path d={path} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} transform={`rotate(${-8 + i * 5} ${s.x} ${s.y})`} />
        </g>
      );
    })}
  </svg>
);

// اسم التفصيل بخط إيد تحت العدّاد
const Label: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  for (let j = 0; j < AT.length; j++) if (t >= AT[j] - 0.05) i = j;
  if (i < 0 || t >= KAC - 0.1 || (i === 8 && t >= ON - 0.05 && t < AT[9] - 0.05)) return null;
  const inn = pr(t, AT[i] - 0.05, AT[i] + 0.2, outC);
  const chars = Math.floor(Math.max(0, t - AT[i]) * 34);
  const name = SPOTS[i].label;
  return (
    <>
      <Counter n={i + 1} of={10} t={t} at={AT[i]} />
      <div style={{ position: "absolute", left: 70, right: 140, top: 300, display: "flex", justifyContent: "center", opacity: inn }}>
        <div style={{ background: "#fffdf4", padding: "10px 30px 14px", borderRadius: 8, transform: `rotate(-2.5deg) scale(${0.8 + 0.2 * inn})`, boxShadow: "0 16px 40px #000b", whiteSpace: "nowrap" }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 52, color: RED }}>{i + 1}. </span>
          <span style={{ ...H, fontSize: 68, color: RED }}>{name.slice(0, chars)}</span>
        </div>
      </div>
    </>
  );
};

// «Durdur ve say»: زر توقيف كبير بيطلع لحظة
const Pause: React.FC<{ t: number }> = ({ t }) => {
  const a = T("durdur");
  const o = pr(t, a - 0.05, a + 0.15, outC) * (1 - pr(t, AT[0] - 0.4, AT[0] - 0.15));
  if (o <= 0) return null;
  const ring = cl((t - a) / 0.8, 0, 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ position: "relative", width: 200, height: 200, borderRadius: "50%", background: "#000a", display: "flex", alignItems: "center", justifyContent: "center", gap: 26, transform: `scale(${0.7 + 0.3 * o})` }}>
        <div style={{ width: 34, height: 96, background: "#fff", borderRadius: 8 }} /><div style={{ width: 34, height: 96, background: "#fff", borderRadius: 8 }} />
        <div style={{ position: "absolute", inset: -ring * 40, borderRadius: "50%", border: "6px solid #fff", opacity: 1 - ring }} />
      </div>
    </div>
  );
};

// «Yoruma yaz»: فقاعة تعليق بأرقام بتتبدّل
const Comment: React.FC<{ t: number }> = ({ t }) => {
  const a = T("yoruma");
  const o = pr(t, a - 0.1, a + 0.15, outC) * (1 - pr(t, ARA - 0.15, ARA));
  if (o <= 0) return null;
  const n = [7, 9, 10, 8, 10][Math.floor((t - a) * 6) % 5];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 40}px)` }}>
      <div style={{ background: "#fff", borderRadius: 30, padding: "18px 34px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 20px 50px #000b" }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth={2.2}><path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.9-5.6A8.4 8.4 0 1 1 21 11.5z" /></svg>
        <span style={{ ...F, fontWeight: 700, fontSize: 56, color: "#111" }}>Ben <span style={{ color: RED }}>{n}</span> tane buldum</span>
      </div>
    </div>
  );
};

const CODE = [
  "<Hali m={m} />  // geyikli duvar halısı",
  "const fl = 0.85 + 0.15 * Math.sin(m * 13); // tüp ekran",
  "<Kafes m={m} />  // kanarya zıplar",
  "fill=\"#ffd21f\"  // kanarya sarısı",
  "<path d=\"M 380 752 ... Q 410 790 396 766\" /> // dantel",
  "const steam = ph => 770 - ph * 260; // çaydanlık",
  "<text>ARALIK 1996</text>",
  "<feDisplacementMap scale=\"7\" /> // yağlı boya",
  "stroke=\"#fff\" // kumandanın poşeti",
  "<Koltuk m={m} /> // örtü + püskül",
];

export const Reel15: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const cam = camAt(t);
  const caps: Cap[] = [
    { at: -1, out: T("içinde") - 0.1, parts: [["90'larda büyüyen", false], ["herkesin evi", true]] },
    { at: T("içinde") - 0.05, out: T("durdur") - 0.1, parts: [["Tam", false], ["10 detay", true], ["var", false]] },
    { at: T("durdur") - 0.05, out: AT[0] - 0.12, parts: [["Durdur", true], ["ve say", false]] },
    { at: ON - 0.05, out: AT[9] - 0.1, parts: [["10.'yu", false], ["kimse", true], ["görmüyor", false]] },
    { at: KAC - 0.05, out: T("yoruma") - 0.1, parts: [["Kaç tane", false], ["buldun?", true]] },
    { at: ARA - 0.1, out: KAM - 0.1, parts: [["Tek fotoğraf", false], ["yok", true]] },
    { at: KAM - 0.05, out: HEPSI - 0.08, parts: [["Kamera", false], ["yok", true]] },
    { at: HEPSI - 0.05, out: GON - 0.15, parts: [["Hepsi", false], ["kod", true]] },
  ];
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt > R15_SECONDS - 0.3) return 0.16 * cl((R15_SECONDS - tt) / 0.3, 0, 1);
    return tt < END ? 0.08 : 0.15;
  };
  const shake = t >= HEPSI && t < HEPSI + 0.25 ? Math.sin(t * 90) * 6 * (1 - (t - HEPSI) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r15/voice.wav")} />
      <Audio src={staticFile("audio/k6-r15/music.mp3")} volume={music} />
      <SFX at={ON - 0.05} src="whoosh.wav" vol={0.08} />
      <SFX at={HEPSI} src="hit.wav" vol={0.12} />

      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <AbsoluteFill style={camStyle(cam)}>
          <Room t={t} />
          <Marks t={t} />
        </AbsoluteFill>
        <Canvas id="r15" vignette={0.5} />
      </AbsoluteFill>
      <CodeReveal t={t} from={FOTO - 0.1} scanAt={HEPSI + 0.05} lines={CODE} />

      <Pause t={t} />
      <Label t={t} />
      <Comment t={t} />
      <Captions t={t} caps={caps} />
      <Cta t={t} gon={GON} who={WHO} bu={BU} link={LINK} end={LOOP} line1="90'larda büyüyen" line2="birine gönder" sub="Bu odayı kodla çizen sistem" />
    </AbsoluteFill>
  );
};
