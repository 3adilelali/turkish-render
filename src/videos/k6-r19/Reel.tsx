// YouTube Okulu · ريل-19 «Yapay zekaya "Türk kahvaltısı" dedim» (2026-12-02)
// الزاوية: فشل الذكاء الاصطناعي المضحك (بيكن وبانكيك) ← نفس الطلب مع 4 ملاحظات بيصير فطور تركي حقيقي قدّام العين.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { SFX } from "../k6-ig-sfx";
import { timer, pr, outC, cl, Captions, CodeReveal, Cta, Canvas, F, H, FPS, RED, INK, Wd, Cap } from "../k6-rkit";
import { Kahvalti, Cheap, FULL, L4 } from "./Kahvalti";
import WORDS from "../../../public/audio/k6-r19/words.json";
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496 };
void PEAK;

const { T, END } = timer(WORDS as Wd[]);
const CIK = T("çıktı"), BAC = T("bacon"), PAN = T("pankek"), SUR = T("şurup"), ARK = T("arkadaşlar"), SONRA = T("sonra");
const N1 = T("bir", 1), N2 = T("iki", 1), N3 = T("üç"), N4 = T("dördüncüyü"), MASA = T("masada"), HANG = T("hangisi");
const KAM = T("kamera"), IKISI = T("ikisi"), GON = T("kahvalt", 3), WHO = T("birine"), BU = T("notu"), LINK = T("profildeki");
export const R19_SECONDS = Math.ceil((END + 1.0) * 10) / 10;
const LOOP = R19_SECONDS - 0.45;

const layersAt = (t: number): L4 => ({
  cay: pr(t, N1 + 0.3, N1 + 1.0, outC),
  menemen: pr(t, N2 + 0.6, N2 + 1.3, outC),
  spread: pr(t, N3 + 0.4, T("kaymak") + 0.4, (x) => x),
  story: pr(t, MASA + 0.2, MASA + 1.2),
});

// التقسيم: يسار السطحي، يمين المخرج
const Split: React.FC<{ t: number; lx: number; labels: number; ab?: number }> = ({ t, lx, labels, ab = 0 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - lx}px 0 0)` }}><AbsoluteFill style={{ transform: `translateX(${(lx - 1080) / 2}px)` }}><Cheap t={t} /></AbsoluteFill></AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${lx}px)` }}><AbsoluteFill style={{ transform: `translateX(${lx / 2}px) scale(1.04)` }}><Kahvalti t={t} L={FULL} /></AbsoluteFill></AbsoluteFill>
    <div style={{ position: "absolute", top: 0, bottom: 0, left: lx - 4, width: 8, background: "#fff", boxShadow: "0 0 30px #000c" }} />
    {labels > 0 ? (
      <>
        <div style={{ position: "absolute", left: lx / 2 - 150, width: 300, top: 1150, textAlign: "center", opacity: labels }}><span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: "#111", padding: "6px 24px 10px", borderRadius: 14, whiteSpace: "nowrap" }}>{ab ? "A" : "1 satır"}</span></div>
        <div style={{ position: "absolute", left: lx + (1080 - lx) / 2 - 150, width: 300, top: 1150, textAlign: "center", opacity: labels }}><span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: RED, padding: "6px 24px 10px", borderRadius: 14, whiteSpace: "nowrap" }}>{ab ? "B" : "+ 4 not"}</span></div>
      </>
    ) : null}
  </AbsoluteFill>
);

const Prompt: React.FC<{ t: number }> = ({ t }) => {
  const inn = pr(t, T("tek") - 0.1, T("tek") + 0.2, outC);
  const txt = "Türk kahvaltısı";
  const n = Math.floor(cl((t - T("türk", 1)) * 22, 0, txt.length));
  const out = pr(t, CIK - 0.1, CIK + 0.15);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: 300, opacity: inn * (1 - out), transform: `translateY(${(1 - inn) * -40}px)` }}>
      <div style={{ background: "#fff", borderRadius: 30, padding: "22px 30px", boxShadow: "0 20px 60px #0008", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: "#D97757", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, color: "#fff", fontSize: 32 }}>✳</div>
        <span style={{ ...F, fontWeight: 600, fontSize: 50, color: INK, whiteSpace: "nowrap" }}>{txt.slice(0, n)}<span style={{ opacity: Math.floor(t * 2.5) % 2 ? 1 : 0 }}>|</span></span>
      </div>
    </div>
  );
};

// إكسات حمرا عالبيكن والبانكيك والشراب
const XS: [number, number, number, string][] = [[BAC, 400, 1190, "Bacon"], [PAN, 450, 830, "Pankek"], [SUR, 660, 900, "Şurup"]];
const Xs: React.FC<{ t: number }> = ({ t }) => {
  if (t < BAC - 0.1 || t > SONRA) return null;
  const o = 1 - pr(t, SONRA - 0.3, SONRA);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
      {XS.map(([a, x, y, w], i) => {
        const d = pr(t, a, a + 0.3, outC);
        if (d <= 0) return null;
        const yy = y, xx = x;
        return (
          <g key={i} transform={`translate(${xx} ${yy}) scale(${0.6 + 0.4 * d})`} opacity={d}>
            <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke="#fff" strokeWidth={34} strokeLinecap="round" />
            <path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={RED} strokeWidth={20} strokeLinecap="round" />
            <rect x={-110} y={86} width={220} height={66} rx={14} fill="#111" />
            <text x={0} y={132} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill="#fff">{w}</text>
          </g>
        );
      })}
    </svg>
  );
};

const NOTES = [
  { n: 1, t: "çay: ince belli, tavşan kanı", at: N1, gone: N2 - 0.12 },
  { n: 2, t: "menemen: hâlâ cızırdasın", at: N2, gone: N3 - 0.12 },
  { n: 3, t: "simit, peynir, zeytin, bal", at: N3, gone: N4 - 0.12 },
  { n: 4, t: "biri az önce kalkmış", at: N4, gone: HANG - 0.15 },
];
const Notes: React.FC<{ t: number }> = ({ t }) => {
  const nt = NOTES.find((x) => t >= x.at - 0.1 && t < x.gone + 0.15);
  if (!nt) return null;
  const inn = pr(t, nt.at - 0.1, nt.at + 0.15, outC);
  const o = 1 - pr(t, nt.gone, nt.gone + 0.15);
  const chars = Math.floor(Math.max(0, t - nt.at) * 30);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: 290, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: o }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 40, color: "#fff", background: "#111c", padding: "8px 28px", borderRadius: 40, display: "flex", gap: 14, alignItems: "center" }}>
        <span>NOT</span>
        {[1, 2, 3, 4].map((i) => <span key={i} style={{ width: 24, height: 24, borderRadius: "50%", background: i <= nt.n ? RED : "#ffffff40", display: "inline-block" }} />)}
      </div>
      <div style={{ background: "#fffdf4", padding: "12px 30px 16px", borderRadius: 8, transform: `rotate(-2.5deg) scale(${0.75 + 0.25 * inn})`, boxShadow: "0 16px 40px #000b", whiteSpace: "nowrap" }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 48, color: RED }}>{nt.n}. </span>
        <span style={{ ...H, fontSize: 60, color: RED }}>{nt.t.slice(0, chars)}</span>
      </div>
    </div>
  );
};

const CODE = [
  "<Menemen k={L.menemen} /> // bakır sahan, cızırdar",
  "const ph = (m * 0.8 + seed) % 1; // kabarcık",
  "<Cay k={L.cay} /> // ince belli, tavşan kanı",
  "<Simit bite={L.story} /> // biri ısırmış",
  "fill=\"#e8a020\" // bal",
  "<Light /> // sabah güneşi, yaprak gölgesi",
  "<feDisplacementMap scale=\"6\" /> // yağlı boya",
];

export const Reel19: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const splitA = t < T("tek") + 0.2;
  const cheapFull = t >= T("tek") && t < SONRA + 0.45;
  const director = t >= SONRA && t < HANG + 0.4;
  const splitB = t >= HANG && t < GON + 0.4;
  const final = t >= GON;
  const loopB = t >= LOOP;
  const lxA = 540 + pr(t, T("tek") - 0.1, T("tek") + 0.25, Easing.inOut(Easing.cubic)) * 540;
  const wipe = 1080 * (1 - pr(t, SONRA - 0.05, SONRA + 0.4, Easing.inOut(Easing.cubic)));
  // الكاميرا: بتروح عالشي اللي انحكى عنه
  const foc = (a: number, b: number) => pr(t, a - 0.1, a + 0.4, Easing.inOut(Easing.cubic)) * (1 - pr(t, b - 0.2, b + 0.2, Easing.inOut(Easing.cubic)));
  const fc = foc(N1, N2), fm = foc(N2, N3), fs = foc(MASA, HANG);
  const z = 1 + 0.05 * pr(t, SONRA, HANG, (x) => x) + fc * 0.7 + fm * 0.45 + fs * 0.5;
  const ox = 540 + fc * (800 - 540) + fm * (520 - 540) + fs * (330 - 540);
  const oy = 960 + fc * (640 - 960) + fm * (1000 - 960) + fs * (760 - 960);
  const tx = cl(540 - ox * z, 1080 - 1080 * z, 0), ty = cl(900 - oy * z, 1920 - 1920 * z, 0);
  const lxB = 540 + (1 - pr(t, HANG - 0.1, HANG + 0.3, outC)) * 540;
  const lxFin = 540 * (1 - pr(t, GON - 0.1, GON + 0.35, Easing.inOut(Easing.cubic)));
  const lxLoop = 540 * pr(t, LOOP, R19_SECONDS - 0.02, Easing.inOut(Easing.cubic));
  const caps: Cap[] = [
    { at: -1, out: T("tek") - 0.1, parts: [["Yapay zekaya:", false], ["\"Türk kahvaltısı\"", true]] },
    { at: ARK - 0.05, out: SONRA - 0.1, parts: [["Bu Türk kahvaltısı", false], ["değil", true]] },
    { at: SONRA - 0.05, out: N1 - 0.12, parts: [["Aynı cümle", false], ["+ 4 not", true]] },
    { at: HANG - 0.05, out: KAM - 0.08, parts: [["Hangisi seni", false], ["acıktırdı?", true]] },
    { at: KAM - 0.05, out: IKISI - 0.08, parts: [["Kamera yok", false], ["fotoğraf yok", true]] },
    { at: IKISI - 0.05, out: GON - 0.15, parts: [["İkisi de", false], ["kod", true]] },
  ];
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt > R19_SECONDS - 0.3) return 0.16 * cl((R19_SECONDS - tt) / 0.3, 0, 1);
    return tt < END ? 0.08 : 0.15;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r19/voice.wav")} />
      <Audio src={staticFile("audio/k6-r19/music.mp3")} volume={music} />
      <SFX at={SONRA + 0.15} src="whoosh.wav" vol={0.09} />
      <SFX at={IKISI + 0.6} src="hit.wav" vol={0.12} />

      {splitA ? <Split t={t} lx={lxA} labels={1 - pr(t, T("tek") - 0.2, T("tek"))} /> : null}
      {cheapFull && !splitA ? <AbsoluteFill style={{ transform: `scale(${1 + pr(t, T("tek"), SONRA, (x) => x) * 0.06})` }}><Cheap t={t} /></AbsoluteFill> : null}
      {director ? (
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${t < SONRA + 0.45 ? wipe : 0}px)` }}>
          <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
            <Kahvalti t={t} L={layersAt(t)} />
          </AbsoluteFill>
          <Canvas id="r19" vignette={0.45} />
        </AbsoluteFill>
      ) : null}
      {splitB ? <AbsoluteFill style={{ opacity: pr(t, HANG - 0.1, HANG + 0.15) }}><Split t={t} lx={t < GON ? lxB : lxFin} labels={pr(t, HANG + 0.2, HANG + 0.5, outC) * (1 - pr(t, GON - 0.1, GON + 0.1))} ab={1} /></AbsoluteFill> : null}
      {final && t >= GON + 0.4 ? (
        <AbsoluteFill>
          {loopB ? <Split t={t} lx={lxLoop} labels={0} /> : <AbsoluteFill style={{ transform: `scale(${1.02 + pr(t, GON, LOOP, (x) => x) * 0.05})` }}><Kahvalti t={t} L={FULL} /></AbsoluteFill>}
        </AbsoluteFill>
      ) : null}
      <CodeReveal t={t} from={KAM - 0.1} scanAt={IKISI + 0.6} lines={CODE} />

      <Prompt t={t} />
      <Xs t={t} />
      <Captions t={t} caps={caps} />
      <Notes t={t} />
      <Cta t={t} gon={GON} who={WHO} bu={BU} link={LINK} end={LOOP} line1="Kahvaltıyı atlayan" line2="birine gönder" sub="4 notu senin yerine yazan sistem" />
    </AbsoluteFill>
  );
};
