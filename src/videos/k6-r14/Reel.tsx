// YouTube Okulu · ريل-14 «Aynı kestaneci, aynı Claude» (2026-12-01)
// الزاوية: قصة شخصين طلبوا نفس الفيديو من نفس Claude. واحد سطر، والتاني 4 ملاحظات. كله كود، بلا صور.
// بلا وقفة موسيقى: كل جملة إلها تغيير قدّام العين، والدعوة فوق المشهد الحي، وآخر إطار = أول إطار (لوب).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, H, FPS, RED, INK, s } from "../k6-demo/Kit";
import { SFX } from "../k6-ig-sfx";
// ذروة المؤثرات (مقاسة، والـ SFX بيحطها عالحركة لحاله)
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496 };
void PEAK;
import { Scene, Cheap, FULL, BASE, L4 } from "./Scene";
import WORDS from "../../../public/audio/k6-r14/words.json";

type Wd = { text: string; start: number; end: number };
const WS = WORDS as Wd[];
const norm = (x: string) => x.toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâ]/g, "").replace(/â/g, "a");
const find = (k: string, n = 1) => {
  let c = 0;
  for (const w of WS) if (norm(w.text).startsWith(norm(k)) && ++c === n) return w;
  throw new Error("word not found: " + k + " #" + n);
};
const T = (k: string, n = 1) => find(k, n).start;
const E = (k: string, n = 1) => find(k, n).end;

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / Math.max(0.001, b - a), 0, 1));
const outC = Easing.out(Easing.cubic);

// ── التوقيت كله من الكلمات
const SOL = T("soldaki"), SAG = T("sağdaki"), KAM = T("kamera"), KOD = T("hepsi");
const N1 = T("bir"), N2 = T("iki", 2), N3 = T("üç"), N4 = T("dördüncüyü"), DON = T("hiçbir"), KEDI = T("kedi");
const SENCE = T("sence"), GON = T("videoları"), BU = T("bu"), LINK = T("profildeki");
const VOICE_END = WS[WS.length - 1].end;
export const R14_SECONDS = Math.ceil((VOICE_END + 1.1) * 10) / 10;
const LOOP = R14_SECONDS - 0.45; // آخر نص ثانية: رجعة للتقسيم (نفس أول إطار)

// ── الطبقات حسب الوقت
const layersAt = (t: number): L4 => ({
  light: pr(t, N1 + 0.25, N1 + 1.1, outC),
  smoke: pr(t, N2 + 0.3, N2 + 1.2),
  snow: pr(t, N3 + 0.3, N3 + 0.9),
  life: t >= DON ? 1 : 0,
});

// ── سطر فوق (منطقة آمنة y 290+)
type Cap = { at: number; out: number; parts: [string, boolean?][]; y?: number };
const CAPS: Cap[] = [
  { at: -1, out: SOL - 0.1, parts: [["Aynı istek.", false], ["2 video", true]] },
  { at: KAM - 0.05, out: KOD - 0.05, parts: [["Kamera yok.", false], ["Fotoğraf yok.", false]] },
  { at: KOD - 0.05, out: N1 - 0.12, parts: [["Hepsi", false], ["kod", true]] },
  { at: SENCE - 0.05, out: GON - 0.1, parts: [["Kestaneci", false], ["hangisini", true], ["seçti?", false]] },
];
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((x) => t >= x.at && t < x.out + 0.12);
  if (!c) return null;
  const k = (t - c.at) * FPS;
  const o = 1 - pr(t, c.out, c.out + 0.12);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: c.y ?? 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, opacity: o }}>
      {c.parts.map(([w, hl], i) => {
        const kk = k - i * 3;
        const sc = interpolate(kk, [0, 4, 7], [1.45, 0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: outC });
        return (
          <span key={i} style={{ ...F, fontWeight: 700, fontSize: 70, lineHeight: 1.12, color: "#fff", padding: hl ? "2px 22px 6px" : 0, background: hl ? RED : "transparent",
            borderRadius: 12, transform: `scale(${sc}) rotate(${hl ? -2 : 0}deg)`, opacity: kk < 0 ? 0 : 1, display: "inline-block", whiteSpace: "nowrap",
            textShadow: hl ? "none" : "0 4px 24px #000e, 0 2px 0 #000", boxShadow: hl ? "0 10px 30px #0007" : undefined }}>{w}</span>
        );
      })}
    </div>
  );
};

// ── التقسيم: يسار الرخيص، يمين المخرج. المشهدين بنفس اللحظة
const Split: React.FC<{ t: number; lx: number; labels: number; ab?: number }> = ({ t, lx, labels, ab = 0 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - lx}px 0 0)` }}>
      <AbsoluteFill style={{ transform: `translateX(${(lx - 1080) / 2}px)` }}><Cheap t={t} /></AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${lx}px)` }}>
      <AbsoluteFill style={{ transform: `translateX(${lx / 2}px) scale(1.04)` }}><Scene t={t} L={FULL} /></AbsoluteFill>
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 0, bottom: 0, left: lx - 4, width: 8, background: "#fff", boxShadow: "0 0 30px #000c" }} />
    {labels > 0 ? (
      <>
        <div style={{ position: "absolute", left: lx / 2 - 150, width: 300, top: 1150, textAlign: "center", opacity: labels, transform: `scale(${0.8 + 0.2 * labels})` }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: "#111", padding: "6px 24px 10px", borderRadius: 14, whiteSpace: "nowrap" }}>{ab ? "A" : "1 satır"}</span>
        </div>
        <div style={{ position: "absolute", left: lx + (1080 - lx) / 2 - 150, width: 300, top: 1150, textAlign: "center", opacity: labels, transform: `scale(${0.8 + 0.2 * labels})` }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 50, color: "#fff", background: RED, padding: "6px 24px 10px", borderRadius: 14, whiteSpace: "nowrap" }}>{ab ? "B" : "+ 4 not"}</span>
        </div>
      </>
    ) : null}
  </AbsoluteFill>
);

// ── صندوق Claude: السطر الوحيد اللي كتبه الأول
const Prompt: React.FC<{ t: number }> = ({ t }) => {
  const inn = pr(t, SOL + 0.1, SOL + 0.4, outC);
  const txt = "kestaneci videosu yap";
  const n = Math.floor(cl((t - T("kestaneci", 2)) * 26, 0, txt.length));
  const out = pr(t, SAG - 0.15, SAG + 0.1);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: 300, opacity: inn * (1 - out), transform: `translateY(${(1 - inn) * -40}px)` }}>
      <div style={{ background: "#fff", borderRadius: 30, padding: "22px 30px", boxShadow: "0 20px 60px #0008", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: "#D97757", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, color: "#fff", fontSize: 32 }}>✳</div>
        <span style={{ ...F, fontWeight: 600, fontSize: 46, color: INK, whiteSpace: "nowrap" }}>{txt.slice(0, n)}<span style={{ opacity: Math.floor(t * 2.5) % 2 ? 1 : 0 }}>|</span></span>
      </div>
    </div>
  );
};

// ── «hepsi kod»: أسطر الكود الحقيقية بتنمرّر، وخط مسح بيكشف المشهد
const CODE = [
  "<Scene t={t} L={{ light, smoke, snow, life }} />",
  "const flick = 0.85 + 0.15 * Math.sin(m * 11);",
  "<Cart k={k} m={m} life={life} flick={flick} />",
  "fill={lerpC(\"#c4262a\", \"#6e0d10\", k)}",
  "const r = 24 + ph * 170; // duman büyür",
  "<Snow o={L.snow} m={m} />  // sadece arkada",
  "<feDisplacementMap scale=\"11\" /> // yağlı boya",
  "const br = 1 + 0.012 * Math.sin(m * 1.7); // nefes",
  "<Cat k={k} m={m} life={life} />",
  "radial-gradient(at 540px 1150px, köz)",
];
const CodeLayer: React.FC<{ t: number }> = ({ t }) => {
  const scan = pr(t, KOD - 0.1, KOD + 0.55, Easing.inOut(Easing.quad)); // من فوق لتحت
  const y = scan * 1920;
  const o = pr(t, KAM - 0.15, KAM + 0.1);
  return (
    <AbsoluteFill style={{ opacity: o, clipPath: `inset(${y}px 0 0 0)` }}>
      <AbsoluteFill style={{ background: "#0d1117" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 260 - (t - KAM) * 140 }}>
        {Array.from({ length: 4 }).flatMap((_, r) => CODE.map((c, i) => (
          <div key={`${r}${i}`} style={{ fontFamily: "Consolas, 'Courier New', monospace", fontSize: 34, lineHeight: "62px", color: i % 3 === 0 ? "#ff7b72" : i % 3 === 1 ? "#79c0ff" : "#e6edf3", whiteSpace: "nowrap" }}>{c}</div>
        )))}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(#0d1117 0%, #0d1117f0 24%, #0d111700 34%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "#fff", boxShadow: "0 0 40px 10px #ffb060" }} />
    </AbsoluteFill>
  );
};

// ── الملاحظات: عدّاد + ملاحظة بخط إيد (التركي بيتنسخ)
const NOTES = [
  { n: 1, t: "ışık: sadece közden", at: N1, gone: N2 - 0.12 },
  { n: 2, t: "duman: kameraya doğru", at: N2, gone: N3 - 0.12 },
  { n: 3, t: "kar: sadece arkada", at: N3, gone: N4 - 0.12 },
  { n: 4, t: "hiçbir şey donmasın", at: N4, gone: SENCE - 0.15 },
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
        {[1, 2, 3, 4].map((i) => <span key={i} style={{ width: 24, height: 24, borderRadius: "50%", background: i <= nt.n ? RED : "#ffffff40", display: "inline-block", transform: `scale(${i === nt.n ? 0.7 + 0.3 * inn + Math.sin(inn * Math.PI) * 0.4 : 1})` }} />)}
      </div>
      <div style={{ background: "#fffdf4", padding: "12px 30px 16px", borderRadius: 8, transform: `rotate(-2.5deg) scale(${0.75 + 0.25 * inn})`, boxShadow: "0 16px 40px #000b", display: "flex", alignItems: "baseline", gap: 16, whiteSpace: "nowrap" }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 50, color: RED }}>{nt.n}.</span>
        <span style={{ ...H, fontSize: 66, color: RED }}>{nt.t.slice(0, chars)}</span>
      </div>
    </div>
  );
};

// ── الدعوة فوق المشهد الحي: «ابعته لـ» + بطاقة البروفايل
const Cta: React.FC<{ t: number }> = ({ t }) => {
  if (t < GON - 0.1 || t > LOOP + 0.05) return null;
  const l1 = pr(t, GON + 0.1, GON + 0.4, outC), l2 = pr(t, T("birine") - 0.05, T("birine") + 0.2, outC);
  const arrow = pr(t, T("gönder") - 0.1, T("gönder") + 0.5);
  const box = pr(t, BU - 0.1, BU + 0.25, outC);
  const hl = pr(t, LINK, LINK + 0.2, outC);
  const tap = cl((t - LINK - 0.3) / 0.6, 0, 1);
  const up = pr(t, BU - 0.15, BU + 0.2); // سطر الإرسال بيطلع لفوق ليفضّي للبطاقة
  const end = 1 - pr(t, LOOP - 0.1, LOOP + 0.05);
  return (
    <AbsoluteFill style={{ opacity: end }}>
      <div style={{ position: "absolute", left: 70, right: 140, top: 300 - up * 10, textAlign: "center", transform: `scale(${1 - up * 0.22})`, transformOrigin: "50% 0%" }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: "0 6px 30px #000", opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>Videoları hâlâ düz çıkan</div>
        <div style={{ marginTop: 8, opacity: l2, transform: `scale(${0.8 + 0.2 * l2})` }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 70, color: "#fff", background: RED, padding: "0 22px 6px", borderRadius: 12, display: "inline-block", transform: "rotate(-2deg)" }}>birine gönder</span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - up }}>
        <path d="M 880 520 C 1010 700, 1010 1150, 985 1440" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="1100" strokeDashoffset={1100 * (1 - arrow)} style={{ filter: "drop-shadow(0 4px 8px #000a)" }} />
        {arrow > 0.95 ? <path d="M 955 1405 L 985 1450 L 1018 1408" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: box, transform: `translateY(${(1 - box) * 50}px) scale(${0.9 + 0.1 * box})` }}>
        <div style={{ width: 740, background: "#fff", borderRadius: 34, padding: "24px 30px", boxShadow: "0 24px 60px #000c", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 5px #fff, 0 0 0 9px ${RED}` }}>
              <svg width="38" height="38" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
            </div>
            <div>
              <div style={{ ...F, fontWeight: 700, fontSize: 42, color: INK }}>YouTube Okulu</div>
              <div style={{ ...F, fontWeight: 500, fontSize: 30, color: "#555" }}>4 notu senin yerine yazan sistem</div>
            </div>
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

export const Reel14: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  // مراحل
  const splitA = t < SOL + 0.35;                    // الهوك
  const cheapFull = t >= SOL && t < SAG + 0.45;     // الرخيص كامل
  const director = t >= SAG && t < SENCE + 0.4;     // المخرج: base ← 4 ملاحظات
  const splitB = t >= SENCE && t < GON + 0.4;       // سؤال A/B
  const final = t >= GON;                           // الدعوة فوق المشهد الحي
  const loopB = t >= LOOP;                          // الرجعة للتقسيم

  // الهوك: الخط بالنص، وعند «soldaki» بيروح يمين ليعطي الرخيص الشاشة
  const lxA = 540 + pr(t, SOL - 0.05, SOL + 0.35, Easing.inOut(Easing.cubic)) * 540;
  // عند «sağdaki» الخط بيمسح من اليمين لليسار وبيكشف المخرج
  const wipe = 1080 * (1 - pr(t, SAG - 0.05, SAG + 0.4, Easing.inOut(Easing.cubic)));
  // الكاميرا: دفع بطيء دايم، وعند «kedi» بتقرّب عالقطة
  const catZ = pr(t, KEDI - 0.1, KEDI + 0.45, Easing.inOut(Easing.cubic)) * (1 - pr(t, SENCE - 0.25, SENCE + 0.05, Easing.inOut(Easing.cubic)));
  const push = 1.0 + pr(t, SAG, SENCE, (x) => x) * 0.06;
  const zs = push * (1 + catZ * 0.75);
  // التقريب حوالين نقطة عالحفة الشمال: القطة بتطلع لـ (325, 1390) بلا ما يبيّن أسود
  const CX = 0, CY = 1700, tx = 0, ty = 0;
  // عند «iki» (الدخان): غيمة بتمرق عالكاميرا
  const puff = pr(t, N2 + 0.4, N2 + 1.6, (x) => x);
  // A/B
  const lxB = 540 + (1 - pr(t, SENCE - 0.1, SENCE + 0.3, outC)) * 540;
  const lxFin = 540 * (1 - pr(t, GON - 0.1, GON + 0.35, Easing.inOut(Easing.cubic)));
  const lxLoop = 540 * pr(t, LOOP, R14_SECONDS - 0.02, Easing.inOut(Easing.cubic));
  const music = (fr: number) => {
    const tt = fr / FPS;
    return interpolate(tt, [0, 0.3, VOICE_END - 0.3, VOICE_END + 0.3, R14_SECONDS - 0.3, R14_SECONDS], [0.16, 0.085, 0.085, 0.16, 0.16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r14/voice.wav")} />
      <Audio src={staticFile("audio/k6-r14/music.mp3")} volume={music} />
      {/* مؤثرين بس (بوابة SFX OK): الذروة عالحركة بالزبط */}
      <SFX at={SAG + 0.15} src="whoosh.wav" vol={0.1} />
      <SFX at={DON} src="hit.wav" vol={0.12} />

      {splitA ? <Split t={t} lx={lxA} labels={1 - pr(t, SOL - 0.1, SOL + 0.1)} /> : null}
      {cheapFull && !splitA ? <AbsoluteFill style={{ transform: `scale(${1 + pr(t, SOL, SAG, (x) => x) * 0.05})` }}><Cheap t={t} /></AbsoluteFill> : null}

      {director ? (
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${t < SAG + 0.45 ? wipe : 0}px)` }}>
          <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${zs})`, transformOrigin: `${CX}px ${CY}px` }}>
            {/* الضو بينفتح من الكوز قدّام العين: دايرة بتكبر */}
            <Scene t={t} L={{ ...layersAt(t), light: 0 }} />
            {t >= N1 ? (
              <AbsoluteFill style={{ clipPath: `circle(${pr(t, N1 + 0.15, N1 + 1.2, Easing.inOut(Easing.quad)) * 2100}px at 540px 1150px)` }}>
                <Scene t={t} L={{ ...layersAt(t), light: 1 }} />
              </AbsoluteFill>
            ) : null}
          </AbsoluteFill>
          {puff > 0 && puff < 1 ? (
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 700px 500px at ${-200 + puff * 1500}px 1000px, rgba(230,235,245,${Math.sin(puff * Math.PI) * 0.55}) 0%, rgba(230,235,245,0) 70%)` }} />
          ) : null}
          {t >= KAM - 0.2 && t < KOD + 0.7 ? <CodeLayer t={t} /> : null}
        </AbsoluteFill>
      ) : null}

      {splitB ? <AbsoluteFill style={{ opacity: pr(t, SENCE - 0.1, SENCE + 0.15) }}><Split t={t} lx={t < GON ? lxB : lxFin} labels={pr(t, SENCE + 0.2, SENCE + 0.5, outC) * (1 - pr(t, GON - 0.1, GON + 0.1))} ab={1} /></AbsoluteFill> : null}
      {final && t >= GON + 0.4 ? (
        <AbsoluteFill>
          {loopB ? <Split t={t} lx={lxLoop} labels={0} /> : <AbsoluteFill style={{ transform: `scale(${1.02 + pr(t, GON, LOOP, (x) => x) * 0.05})` }}><Scene t={t} L={FULL} /></AbsoluteFill>}
          <AbsoluteFill style={{ background: "linear-gradient(#000a 0%, #0000 45%)", opacity: 1 - pr(t, LOOP, LOOP + 0.3) }} />
        </AbsoluteFill>
      ) : null}

      <Prompt t={t} />
      <Caption t={t} />
      <Notes t={t} />
      <Cta t={t} />
    </AbsoluteFill>
  );
};
