// YouTube Okulu · ريل-03 «Simite reklam» (2026-11-30). اللوحة: القناة 3/فيديوهات/ريل-03-simit/لوحة.md
// الهوك = الإعلان النهائي ← الصورة العادية ← رسالة لـ Claude ← النسخة الرخيصة ← 3 ملاحظات (التغيير قدّام العين) ← قبل/بعد ← الجائزة بالموسيقى ← الدعوة فوق الإعلان.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, H, FPS, RED, INK, s, SFX, InputBar } from "../k6-demo/Kit";
import { Grain } from "../k6-r01/Fx";
import { Ad, Layers, Word } from "./Ad";

export const REEL3_SECONDS = 33.4;
// ذروة المؤثرات (مقاسة بـ Kit، والـ SFX بيحطها عالحركة لحاله)
const PEAK = { "hit.wav": 0.496 };
void PEAK;
const SPLIT = 23.72, RESUME = 27.7; // الصوت بينقطع هون، وبيكمّل بعد 4 ث جائزة
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / (b - a), 0, 1));
const outC = Easing.out(Easing.cubic);

const FULL: Layers = { cheap: 0, light: 1, steam: 1, sesame: 1, rhythm: 1 };
const CHEAP: Layers = { cheap: 1, light: 0, steam: 0, sesame: 0, rhythm: 0 };
const HOOK_W: Word[] = [{ t: "SICAK.", at: -1 }, { t: "ÇITIR.", at: 0.9 }, { t: "TAZE.", at: 1.8 }];
const NOTE_W: Word[] = [{ t: "SICAK.", at: 18.43 }, { t: "ÇITIR.", at: 19.0 }, { t: "TAZE.", at: 19.55 }];
const PAY_W: Word[] = [{ t: "SICAK.", at: 23.75 }, { t: "ÇITIR.", at: 24.45 }, { t: "TAZE.", at: 25.15 }];

// الطبقات حسب الوقت (الملاحظات بتنضاف عالكلمة المحكية)
const layersAt = (t: number): Layers => {
  if (t < 13.3) return CHEAP;
  return {
    cheap: 1 - pr(t, 13.4, 13.9),
    light: pr(t, 13.6, 14.3, outC),
    steam: pr(t, 14.5, 15.1),
    sesame: pr(t, 16.25, 16.7),
    rhythm: t >= 18.4 ? 1 : 0,
  };
};

// سطر الشرح فوق (2–4 كلمات، كلمة وحدة بصندوق أحمر)
type Cap = { at: number; out: number; parts: [string, boolean?][] };
const CAPS: Cap[] = [
  { at: -1, out: 2.62, parts: [["Kurgu programı:", false], ["YOK", true]] },
  { at: 3.1, out: 5.45, parts: [["Sadece", false], ["bu fotoğraf", true]] },
  { at: 5.56, out: 7.8, parts: [["Claude'a", true], ["Türkçe", false]] },
  { at: 8.02, out: 9.55, parts: [["İlk", true], ["sonuç", false]] },
  { at: 9.65, out: 10.95, parts: [["Kimse", false], ["bakmaz", true]] },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.at && t < x.out + 0.15);
  if (!c) return null;
  const k = (t - c.at) * FPS;
  const o = 1 - pr(t, c.out, c.out + 0.15);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, opacity: o }}>
      {c.parts.map(([w, hl], i) => {
        const kk = k - i * 3;
        const sc = interpolate(kk, [0, 4, 7], [1.5, 0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: outC });
        return (
          <span key={i} style={{ ...F, fontWeight: 700, fontSize: 64, lineHeight: 1.1, color: "#fff", padding: hl ? "2px 22px 6px" : 0, background: hl ? RED : "transparent",
            borderRadius: 12, transform: `scale(${sc}) rotate(${hl ? -2 : 0}deg)`, opacity: kk < 0 ? 0 : 1, display: "inline-block",
            textShadow: hl ? "none" : "0 4px 22px #000d, 0 2px 0 #000", boxShadow: hl ? "0 10px 30px #0007" : undefined }}>{w}</span>
        );
      })}
    </div>
  );
};

// خلفية المكتب (للصورة العادية ورسالة Claude)
const Desk: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 38%, #2d2a27 0%, #141312 70%)" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${-t * 12}px` }} />
  </AbsoluteFill>
);

// الصورة العادية ببولارويد (S2) وبعدين بتصغر لفوق (S3)
const Polaroid: React.FC<{ t: number }> = ({ t }) => {
  const inn = pr(t, 2.62, 2.95, outC);
  const up = pr(t, 5.2, 5.7, outC);
  const y = 520 + (1 - inn) * 1400 - up * 140;
  const sc = 1 - up * 0.3;
  return (
    <div style={{ position: "absolute", left: 540 - 400, top: y, width: 800, transform: `scale(${sc}) rotate(${-4 + up * 2 + Math.sin(t * 1.3) * 0.6}deg)`, transformOrigin: "50% 0%",
      background: "#fafafa", padding: "22px 22px 90px", borderRadius: 8, boxShadow: "0 40px 80px #000c" }}>
      <Img src={staticFile("img/k6-r03/plate.jpg")} style={{ width: 756, height: 567, objectFit: "cover", display: "block" }} />
      <div style={{ ...H, fontSize: 46, color: "#555", textAlign: "center", marginTop: 16 }}>simit.jpg</div>
    </div>
  );
};

// عدّاد الملاحظات فوق
const NotePill: React.FC<{ t: number }> = ({ t }) => {
  if (t < 11.0 || t > 20.05) return null;
  const n = t >= 17.67 ? 3 : t >= 15.35 ? 2 : t >= 13.21 ? 1 : 0;
  const at = [11.05, 13.21, 15.35, 17.67][n];
  const k = (t - at) * FPS;
  const sc = interpolate(k, [0, 4, 8], [1.35, 0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: outC });
  const o = 1 - pr(t, 19.9, 20.05);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 52, color: "#fff", background: "#111d", padding: "10px 34px", borderRadius: 50, transform: `scale(${sc})`, display: "flex", gap: 16, alignItems: "center", boxShadow: "0 10px 30px #0008" }}>
        <span>NOT</span>
        {[1, 2, 3].map((i) => <span key={i} style={{ width: 30, height: 30, borderRadius: "50%", background: i <= n ? RED : "#ffffff33", display: "inline-block" }} />)}
      </div>
    </div>
  );
};

// الملاحظة بخط إيد أحمر على ورقة لاصقة، بتنكتب حرف حرف
const NOTES = [
  { n: "1", t: "sabah ışığı + buhar", at: 13.21, gone: 15.25 },
  { n: "2", t: "susamlar yağsın", at: 15.35, gone: 17.55 },
  { n: "3", t: "her kelime ritimde", at: 17.67, gone: 19.95 },
];
const HandNote: React.FC<{ t: number }> = ({ t }) => {
  const nt = NOTES.find((x) => t >= x.at && t < x.gone + 0.2);
  if (!nt) return null;
  const inn = pr(t, nt.at, nt.at + 0.22, outC);
  const o = 1 - pr(t, nt.gone, nt.gone + 0.2);
  const chars = Math.floor(Math.max(0, t - nt.at - 0.1) * 24);
  // الملاحظة 3 بتطلع لتحت العدّاد لتفضّي مكان الكلمات
  const park = nt.n === "3" ? pr(t, 18.15, 18.4) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1160 - park * 788, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: "#fffdf4", padding: "16px 34px 20px", borderRadius: 6, transform: `rotate(-3deg) scale(${(0.7 + 0.3 * inn) * (1 - park * 0.3)})`, transformOrigin: "50% 0%", boxShadow: "0 16px 40px #000a", display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 54, color: RED }}>{nt.n}.</span>
        <span style={{ ...H, fontSize: 74, color: RED, whiteSpace: "nowrap" }}>{nt.t.slice(0, chars)}</span>
      </div>
    </div>
  );
};

// إطار تلفون للنسخة الرخيصة (S4) وبيكبر لشاشة كاملة (S5)
const phoneK = (t: number) => {
  const pop = interpolate((t - 7.78) * FPS, [0, 6, 10], [0.25, 0.63, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: outC });
  const grow = pr(t, 11.0, 11.6);
  return pop + (1 - pop) * grow;
};

// سهم الإرسال + صندوق التعليق (الدعوة)
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < RESUME) return null;
  const l1 = pr(t, 27.7, 27.95, outC), l2 = pr(t, 28.5, 28.72, outC);
  const arrow = pr(t, 28.7, 29.3);
  const box = pr(t, 29.64, 29.98, outC);
  const hl = pr(t, 30.92, 31.12, outC);
  const tap = cl((t - 31.35) / 0.6, 0, 1);
  const end = 1 - pr(t, 33.1, 33.38);
  return (
    <AbsoluteFill style={{ opacity: end }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: l1 }}>
        <div style={{ width: 56, height: 40, borderRadius: 10, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="22" height="22" viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" fill="#fff" /></svg>
        </div>
        <span style={{ ...F, fontWeight: 700, fontSize: 40, color: "#fff" }}>YouTube Okulu</span>
      </div>
      <div style={{ position: "absolute", left: 70, right: 140, top: 450, textAlign: "center" }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: "0 6px 30px #000", opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>Dükkânı olan</div>
        <div style={{ marginTop: 10, opacity: l2, transform: `scale(${0.8 + 0.2 * l2})` }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 84, color: "#fff", background: RED, padding: "0 22px 6px", borderRadius: 12, display: "inline-block", transform: "rotate(-2deg)" }}>arkadaşına</span>
          <span style={{ ...F, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: "0 6px 30px #000" }}> gönder</span>
        </div>
      </div>
      {/* سهم لزر الإرسال تبع التطبيق (يمين تحت) */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 820 700 C 1000 820, 1010 1180, 985 1450" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - arrow)} style={{ filter: "drop-shadow(0 4px 8px #000a)" }} />
        {arrow > 0.95 ? <path d="M 955 1415 L 985 1460 L 1018 1418" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      {/* البروفايل: الرابط بالبايو */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: box, transform: `translateY(${(1 - box) * 40}px)` }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 54, color: "#fff", textShadow: "0 4px 16px #000" }}>Yöntemin tamamı</div>
        <div style={{ width: 720, background: "#fff", borderRadius: 34, padding: "26px 30px", boxShadow: "0 24px 60px #000b", display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 5px #fff, 0 0 0 9px ${RED}` }}>
              <svg width="40" height="40" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
            </div>
            <div style={{ ...F, fontWeight: 700, fontSize: 44, color: INK }}>YouTube Okulu</div>
          </div>
          <div style={{ position: "relative", alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 40,
            background: hl > 0.5 ? RED : "#f1f1f1", color: hl > 0.5 ? "#fff" : INK, transform: `scale(${1 + Math.sin(hl * Math.PI) * 0.12})` }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>
            <span style={{ ...F, fontWeight: 700, fontSize: 40 }}>Profildeki link</span>
            {tap > 0 && tap < 1 ? <div style={{ position: "absolute", left: "70%", top: "50%", width: 40 + tap * 120, height: 40 + tap * 120, marginLeft: -(20 + tap * 60), marginTop: -(20 + tap * 60), borderRadius: "50%", border: "6px solid #fff", opacity: 1 - tap }} /> : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Reel3: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  // S1 الهوك: الإعلان كامل وبيطلع لفوق بسحبة عند 2.62
  const hookOut = pr(t, 2.55, 2.85, Easing.in(Easing.cubic));
  const deskOn = t >= 2.55 && t < 8.2;
  const phoneOn = t >= 7.78 && t < 20.15;
  const pk = phoneK(t);
  // سكرول «Kimse bakmaz»: المحتوى بيطلع لفوق شوي وبيرجع
  const scroll = interpolate(t, [10.15, 10.45, 10.75, 10.95], [0, -520, -520, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  // S9 قبل/بعد: الخط بينزل للنص وبعدين بيفتح كل الشاشة
  const splitOn = t >= 20.1 && t < 23.8;
  const payOn = t >= 23.7;
  const push = payOn ? 1 + pr(t, 23.7, 34, (x) => x) * 0.07 : 1 + pr(t, 13.3, 20.1, (x) => x) * 0.05;
  const dim = pr(t, 27.6, 28.0) * (1 - pr(t, 33.1, 33.38)) * 0.55;
  const titleOut = 1 - pr(t, 27.55, 27.8);
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt < 0.4) return 0.13;
    if (tt < 23.5) return 0.08;
    if (tt < 27.6) return interpolate(tt, [23.5, 23.75, 27.3, 27.6], [0.08, 0.42, 0.42, 0.09], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return 0.09;
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r03/voice.wav")} endAt={s(SPLIT)} />
      <Sequence from={s(RESUME)} layout="none"><Audio src={staticFile("audio/k6-r03/cta/voice.wav")} volume={0.84} /></Sequence>
      <Audio src={staticFile("audio/k6-r03/music.mp3")} startFrom={s(6.95)} volume={music} />
      <SFX at={11.05} src="hit.wav" vol={0.14} />
      <SFX at={23.75} src="hit.wav" vol={0.16} />

      {/* S1 */}
      {t < 2.9 ? (
        <AbsoluteFill style={{ transform: `translateY(${-hookOut * 1920}px)`, filter: hookOut > 0.02 ? `blur(${hookOut * 24}px)` : undefined }}>
          <Ad t={t + 24} L={FULL} words={HOOK_W.map((w) => ({ ...w, at: w.at + 24 }))} push={1.03 + t * 0.01} />
        </AbsoluteFill>
      ) : null}

      {/* S2–S3 */}
      {deskOn ? (
        <AbsoluteFill style={{ opacity: 1 - pr(t, 7.8, 8.1) }}>
          <Desk t={t} />
          <Polaroid t={t} />
          {t >= 5.3 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", opacity: pr(t, 5.3, 5.55, outC), transform: `translateY(${(1 - pr(t, 5.3, 5.6, outC)) * 120}px)` }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "#D97757", display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, color: "#fff", fontSize: 28 }}>✳</div>
                  <span style={{ ...F, fontWeight: 600, fontSize: 34, color: "#ddd" }}>Claude</span>
                </div>
                <InputBar t="Bu simite reklam yap." at={6.62} send={7.6} w={860} dark scale={1.25} />
              </div>
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* S4–S8: النسخة الرخيصة جوّا التلفون، وبعدين الملاحظات */}
      {phoneOn ? (
        <AbsoluteFill style={{ background: t < 11.6 ? "#141312" : "#000" }}>
          <div style={{ position: "absolute", left: 540 - 540 * pk, top: 960 - 960 * pk, width: 1080, height: 1920, transform: `scale(${pk})`, transformOrigin: "0 0",
            borderRadius: 90 * (1 - pr(t, 11.0, 11.6)), overflow: "hidden", boxShadow: `0 0 0 ${22 * (1 - pr(t, 11.0, 11.5))}px #050505, 0 50px 120px #000` }}>
            <AbsoluteFill style={{ transform: `translateY(${scroll}px)` }}>
              <Ad t={t} L={layersAt(t)} words={NOTE_W} push={push} />
            </AbsoluteFill>
            {scroll < -10 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1920 + scroll, height: 1920, background: "#222" }} /> : null}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* S9 قبل/بعد: فوق الرخيصة وتحت النهائية، كل وحدة السميت بنصها، وبعدين النهائية بتعبّي الشاشة */}
      {splitOn ? (() => {
        const rev = pr(t, 23.45, 23.75);
        const inB = pr(t, 20.1, 20.6, outC);
        const lineY = 960 * (1 - rev) + (1 - inB) * 960;
        return (
          <AbsoluteFill>
            <AbsoluteFill style={{ clipPath: `inset(0 0 ${1920 - lineY}px 0)` }}>
              <AbsoluteFill style={{ transform: `translateY(-460px)` }}><Ad t={t} L={CHEAP} /></AbsoluteFill>
            </AbsoluteFill>
            <AbsoluteFill style={{ clipPath: `inset(${lineY}px 0 0 0)` }}>
              <AbsoluteFill style={{ transform: `translateY(${650 * (1 - rev) + (1 - inB) * 300}px)` }}><Ad t={t} L={{ ...FULL, rhythm: 0 }} push={1.05} /></AbsoluteFill>
            </AbsoluteFill>
            <div style={{ position: "absolute", left: 0, right: 0, top: lineY - 4, height: 8, background: "#fff", boxShadow: "0 0 24px #000a" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: lineY - 74, display: "flex", justifyContent: "center", opacity: pr(t, 20.2, 20.5) * (1 - rev) }}><span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: "#111", padding: "4px 24px 8px", borderRadius: 12 }}>Tek satır</span></div>
            <div style={{ position: "absolute", left: 0, right: 0, top: lineY + 22, display: "flex", justifyContent: "center", opacity: pr(t, 22.4, 22.65) * (1 - rev) }}><span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: RED, padding: "4px 24px 8px", borderRadius: 12 }}>+ 3 not</span></div>
          </AbsoluteFill>
        );
      })() : null}

      {/* S10–S11 الجائزة والدعوة */}
      {payOn ? (
        <AbsoluteFill>
          <Ad t={t} L={{ ...FULL, rhythm: 1 - pr(t, 27.5, 27.8) }} words={PAY_W} title={{ at: 25.9, o: titleOut }} push={push} />
          <AbsoluteFill style={{ background: "#000", opacity: dim }} />
          <Cta t={t} />
        </AbsoluteFill>
      ) : null}

      <Caption t={t} />
      <NotePill t={t} />
      <HandNote t={t} />
      <Grain o={0.06} />
    </AbsoluteFill>
  );
};
