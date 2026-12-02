// YouTube Okulu · ريل-18 «Aynı sokak, 100 yıl» (2026-12-02)
// الزاوية: سفر بالزمن بنفس الزاوية (1926 / 1976 / 2026) وتصويت «وين بتعيش». الكشف: «الشارع ما انصوّر أبداً، كله كود».
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { SFX } from "../k6-ig-sfx";
import { timer, pr, outC, cl, Captions, CodeReveal, Cta, Canvas, F, H, FPS, RED, Wd, Cap } from "../k6-rkit";
import { Street } from "./Sokak";
import WORDS from "../../../public/audio/k6-r18/words.json";
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496 };
void PEAK;

const { T, END } = timer(WORDS as Wd[]);
const Y1 = T("bin", 1), Y2 = T("bin", 2), Y3 = T("iki", 1);
const SEN = T("sen"), ARA = T("arada"), SOK2 = T("sokak", 2), KAM = T("kamera"), HEPSI = T("hepsi");
const GON = T("büyük"), WHO = T("birine"), BU = T("sokağı"), LINK = T("profildeki");
export const R18_SECONDS = Math.ceil((END + 1.0) * 10) / 10;
const LOOP = R18_SECONDS - 0.5;
const YEARS = [1926, 1976, 2026];

type Cam = { x: number; y: number; z: number };
const PLAN: [number, Cam][] = [
  [0, { x: 540, y: 960, z: 1 }],
  [Y1, { x: 540, y: 1000, z: 1.05 }],
  [T("tramvay", 1) - 0.1, { x: 600, y: 1150, z: 1.35 }],
  [T("atlı") - 0.1, { x: 600, y: 1180, z: 1.6 }],
  [T("gaz") - 0.1, { x: 900, y: 860, z: 1.7 }],
  [T("herkes", 1) - 0.1, { x: 230, y: 1380, z: 1.45 }],
  [Y2 - 0.1, { x: 540, y: 1000, z: 1.05 }],
  [T("murat") - 0.1, { x: 300, y: 1360, z: 1.55 }],
  [T("dolmuş") - 0.1, { x: 620, y: 1250, z: 1.5 }],
  [T("plakçı") - 0.1, { x: 260, y: 1060, z: 1.9 }],
  [Y3 - 0.1, { x: 540, y: 1000, z: 1.05 }],
  [T("herkes", 2) - 0.1, { x: 260, y: 1350, z: 1.5 }],
  [SEN - 0.1, { x: 540, y: 960, z: 1 }],
  [GON - 0.1, { x: 540, y: 1000, z: 1.08 }],
  [LOOP, { x: 540, y: 960, z: 1 }],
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

// تلات شرايح: كل شريحة زمن
const Tri: React.FC<{ t: number; labels: number; sel?: number }> = ({ t, labels, sel = -1 }) => (
  <AbsoluteFill>
    {[0, 1, 2].map((e) => (
      <AbsoluteFill key={e} style={{ clipPath: `inset(0 ${1080 - (e + 1) * 360}px 0 ${e * 360}px)` }}><Street t={t} era={e} /></AbsoluteFill>
    ))}
    {[360, 720].map((x) => <div key={x} style={{ position: "absolute", top: 0, bottom: 0, left: x - 4, width: 8, background: "#fff", boxShadow: "0 0 24px #000a" }} />)}
    {labels > 0 ? [0, 1, 2].map((e) => (
      <div key={e} style={{ position: "absolute", left: e * 360, width: 360, top: 1160, display: "flex", justifyContent: "center", opacity: labels, transform: `scale(${(0.8 + 0.2 * labels) * (sel === e ? 1.12 : 1)})` }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 54, color: "#fff", background: sel === e ? RED : "#111d", padding: "4px 24px 8px", borderRadius: 14 }}>{YEARS[e]}</span>
      </div>
    )) : null}
  </AbsoluteFill>
);

// السنة الكبيرة (أرقامها بتلفّ)
const Year: React.FC<{ t: number }> = ({ t }) => {
  if (t < Y1 - 0.1 || t >= SEN - 0.1) return null;
  const segs: [number, number, number][] = [[Y1, 1926, 1926], [Y2, 1926, 1976], [Y3, 1976, 2026]];
  let s = segs[0];
  for (const x of segs) if (t >= x[0] - 0.1) s = x;
  const k = pr(t, s[0] - 0.1, s[0] + 0.5, Easing.out(Easing.cubic));
  const y = Math.round(s[1] + (s[2] - s[1]) * k);
  const bump = Math.sin(pr(t, s[0] + 0.4, s[0] + 0.7, (x) => x) * Math.PI);
  return (
    <div style={{ position: "absolute", top: 1140, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 96, color: "#fff", background: "#111d", padding: "0 34px 8px", borderRadius: 22, letterSpacing: 4, transform: `scale(${1 + bump * 0.12})`, boxShadow: "0 14px 40px #000a" }}>{y}</div>
    </div>
  );
};

// ملاحظات خط إيد لكل تفصيل
const NOTES: [number, number, string][] = [
  [T("tramvay", 1), T("atlı") - 0.08, "Tramvay"],
  [T("atlı"), T("gaz") - 0.08, "Atlı araba"],
  [T("gaz"), T("herkes", 1) - 0.08, "Gaz lambası"],
  [T("herkes", 1), Y2 - 0.15, "Herkes şapkalı"],
  [T("tramvay", 2), T("murat") - 0.08, "Tramvay gitti"],
  [T("murat"), T("dolmuş") - 0.08, "Murat 124"],
  [T("dolmuş"), T("plakçı") - 0.08, "Dolmuş"],
  [T("plakçı"), Y3 - 0.15, "Plakçı dükkânı"],
  [T("aynı", 2), SEN - 0.15, "Herkes telefonda"],
];
const Note: React.FC<{ t: number }> = ({ t }) => {
  const n = NOTES.find(([a, b]) => t >= a - 0.05 && t < b + 0.1);
  if (!n) return null;
  const inn = pr(t, n[0] - 0.05, n[0] + 0.18, outC);
  const o = 1 - pr(t, n[1], n[1] + 0.1);
  const chars = Math.floor(Math.max(0, t - n[0]) * 34);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: 300, display: "flex", justifyContent: "center", opacity: inn * o }}>
      <div style={{ background: "#fffdf4", padding: "10px 30px 14px", borderRadius: 8, transform: `rotate(-2.5deg) scale(${0.8 + 0.2 * inn})`, boxShadow: "0 16px 40px #000b", whiteSpace: "nowrap" }}>
        <span style={{ ...H, fontSize: 70, color: RED }}>{n[2].slice(0, chars)}</span>
      </div>
    </div>
  );
};

const CODE = [
  "<Street era={0} /> // 1926: sepia, tramvay, gaz lambası",
  "<Street era={1} /> // 1976: Murat 124, dolmuş, çamaşır ipi",
  "<Street era={2} /> // 2026: LED, telefon ışığı",
  "filter: sepia(0.85) contrast(1.06)",
  "<GalataKulesi /> // sokağın sonunda",
  "const leg = Math.sin(m * 5 + i * 2) * 10; // yürüyüş",
  "text=\"34 AB 76\" // plaka",
  "<feDisplacementMap scale=\"6\" /> // yağlı boya",
];

export const Reel18: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const cam = camAt(t);
  // أي زمن؟ مع مسحة من اليسار
  const wipe = (a: number) => pr(t, a - 0.05, a + 0.45, Easing.inOut(Easing.cubic));
  const triA = t < Y1 + 0.5;
  const triB = t >= SEN - 0.15 && t < GON;
  const loopB = t >= LOOP;
  const collapse = pr(t, Y1 - 0.1, Y1 + 0.45, Easing.inOut(Easing.cubic)); // الشرايح بتنضم لـ 1926
  const sel = triB ? Math.floor((t - T("yirmi", 4)) * 2.2) : -1;
  const caps: Cap[] = [
    { at: -1, out: T("aynı", 1) - 0.1, parts: [["Bu köşe", false], ["İstanbul'da", true]] },
    { at: T("aynı", 1) - 0.05, out: Y1 - 0.15, parts: [["Aynı sokak", false], ["100 yıl", true]] },
    { at: SEN - 0.05, out: ARA - 0.15, parts: [["Hangisinde", false], ["yaşardın?", true]] },
    { at: ARA - 0.1, out: KAM - 0.1, parts: [["Bu sokak", false], ["hiç çekilmedi", true]] },
    { at: KAM - 0.05, out: HEPSI - 0.08, parts: [["Kamera", false], ["yok", true]] },
    { at: HEPSI - 0.05, out: GON - 0.15, parts: [["Hepsi", false], ["kod", true]] },
  ];
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt > R18_SECONDS - 0.3) return 0.16 * cl((R18_SECONDS - tt) / 0.3, 0, 1);
    return tt < END ? 0.08 : 0.15;
  };
  const eraNow = t < Y2 ? 0 : t < Y3 ? 1 : 2;
  const prevEra = t < Y3 ? 0 : 1;
  const wk = t >= Y3 - 0.05 ? wipe(Y3) : t >= Y2 - 0.05 ? wipe(Y2) : 1;
  const shake = t >= HEPSI && t < HEPSI + 0.25 ? Math.sin(t * 90) * 6 * (1 - (t - HEPSI) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r18/voice.wav")} />
      <Audio src={staticFile("audio/k6-r18/music.mp3")} volume={music} />
      <SFX at={Y2} src="whoosh.wav" vol={0.08} />
      <SFX at={HEPSI} src="hit.wav" vol={0.12} />

      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        {triA ? (
          <AbsoluteFill>
            <Tri t={t} labels={1 - pr(t, Y1 - 0.2, Y1)} />
            {collapse > 0 ? <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - collapse) * 720}px 0 0)` }}><AbsoluteFill style={camStyle(cam)}><Street t={t} era={0} /></AbsoluteFill></AbsoluteFill> : null}
          </AbsoluteFill>
        ) : triB ? (
          <Tri t={t} labels={pr(t, SEN, SEN + 0.3, outC)} sel={sel >= 0 && t >= T("yirmi", 4) ? sel % 3 : -1} />
        ) : (
          <AbsoluteFill>
            <AbsoluteFill style={camStyle(cam)}>
              <Street t={t} era={t >= GON ? 1 : wk < 1 ? prevEra : eraNow} />
            </AbsoluteFill>
            {wk < 1 && t < GON ? (
              <>
                <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - wk) * 1080}px 0 0)` }}><AbsoluteFill style={camStyle(cam)}><Street t={t} era={eraNow} /></AbsoluteFill></AbsoluteFill>
                <div style={{ position: "absolute", top: 0, bottom: 0, left: wk * 1080 - 5, width: 10, background: "#fff", boxShadow: "0 0 50px 14px #ffd08a" }} />
              </>
            ) : null}
            {loopB ? <AbsoluteFill style={{ opacity: pr(t, LOOP, LOOP + 0.35) }}><Tri t={t} labels={0} /></AbsoluteFill> : null}
          </AbsoluteFill>
        )}
        <Canvas id="r18" vignette={0.55} />
      </AbsoluteFill>
      <CodeReveal t={t} from={SOK2 - 0.1} scanAt={HEPSI + 0.05} lines={CODE} />

      <Year t={t} />
      <Note t={t} />
      <Captions t={t} caps={caps} />
      <Cta t={t} gon={GON} who={WHO} bu={BU} link={LINK} end={LOOP} line1="Büyükannene göster," line2="sonra gönder" sub="Bu sokağı kodla çizen sistem" />
    </AbsoluteFill>
  );
};
