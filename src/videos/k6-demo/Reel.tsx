// YouTube Okulu · تجربة الريل المدموج (10 ث، 9:16) · 2026-11-29
// شكل خام (عنوان فوق بكلمة حمرا، شرطات تقدّم، الصورة بالنص، صندوق تعليق بالآخر) + أرقام وكروت يوتيوب سكول + هويتنا.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { F, RED, INK, GREY, s, clamp, pop, prog, SFX, Paper, St, Numbers, Sway, Thumb, Pen, Note, InputBar, Compare } from "./Kit";

const PH: [number, string, string, string][] = [
  // [من، قبل الكلمة الحمرا، الكلمة الحمرا، بعدها]
  [0, "Videon neden", "ucuz", "görünüyor?"],
  [1.55, "Sorun", "araçta", "değil"],
  [3.0, "Tek satır değil,", "4 not", ""],
  [4.9, "Farkı", "kendin", "gör"],
  [6.2, "Yorumlara", "sistem", "yaz"],
];

const Headline: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const i = PH.reduce((k, p, j) => (t >= p[0] ? j : k), 0);
  const [at, a, r, b] = PH[i];
  const p = prog(f, at, at + 0.3);
  const box = prog(f, at + 0.15, at + 0.45);
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", ...F, fontWeight: 700, fontSize: 92, lineHeight: 1.15, color: "#fff", padding: "0 70px", boxSizing: "border-box",
      opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined }}>
      {a}{" "}
      <span style={{ position: "relative", display: "inline-block", padding: "0 18px" }}>
        <span style={{ position: "absolute", inset: "6px 0 0 0", background: RED, borderRadius: 12, transform: `scaleX(${box}) rotate(-2deg)`, transformOrigin: "left center" }} />
        <span style={{ position: "relative" }}>{r}</span>
      </span>{b ? " " + b : ""}
    </div>
  );
};

const Header: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const i = PH.reduce((k, p, j) => (t >= p[0] ? j : k), 0);
  return (
    <div style={{ position: "absolute", top: 90, left: 70, right: 70, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, ...F, fontWeight: 600, fontSize: 34, color: "#fff" }}>
        <div style={{ width: 58, height: 58, borderRadius: "50%", overflow: "hidden", background: "#fff" }}><Img src={staticFile("img/k6-pilot/logo.jpg")} style={{ width: 58, height: 58, objectFit: "cover", transform: "scale(1.55) translate(1%, 3%)" }} /></div>
        YouTube Okulu
      </div>
      <div style={{ display: "flex", gap: 8 }}>{PH.map((_, j) => <div key={j} style={{ width: 46, height: 7, borderRadius: 4, background: j <= i ? RED : "#ffffff33" }} />)}</div>
    </div>
  );
};

export const REEL_SECONDS = 9.8;
export const Reel: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / 30;
  const W = 940, X = 70, Y = 700;
  const n1 = prog(f, 3.35, 3.6), n2 = prog(f, 3.75, 4.0), n3 = prog(f, 4.15, 4.4), n4 = prog(f, 4.5, 4.75);
  const tin = pop(f, 0.05, fps, 13);
  const cmp = t >= 4.9 && t < 6.2;
  const cta = t >= 6.2;
  const ctaIn = pop(f, 6.2, fps, 13);
  const thumbOut = prog(f, 6.1, 6.35);
  const reply = pop(f, 7.7, fps, 12);
  // القلم بيكتب الأربع ملاحظات بسرعة
  const P: [number, number, number][] = [[3.0, 1150, 1500], [3.3, 330, 830], [3.7, 860, 900], [4.1, 120, 1170], [4.5, 400, 1000], [4.85, 1200, 1600]];
  const px = interpolate(f, P.map((p) => s(p[0])), P.map((p) => p[1]), clamp);
  const py = interpolate(f, P.map((p) => p[0] * 30), P.map((p) => p[2]), clamp);
  const po = interpolate(f, [s(3.0), s(3.15), s(4.75), s(4.9)], [0, 1, 1, 0], clamp);
  const push = interpolate(f, [0, s(9.8)], [1, 1.05]);
  return (
    <AbsoluteFill>
      <Paper dark />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Header />
        <Headline />
        {/* الصورة المصغّرة / القبل والبعد */}
        <div style={{ position: "absolute", left: X, top: Y, opacity: 1 - thumbOut, transform: `translateY(${(1 - tin) * 300 - thumbOut * 200}px) scale(${1 - thumbOut * 0.2})` }}>
          <Sway seed={5} amp={5}>
            <div style={{ borderRadius: 26, padding: 9, background: cmp ? "#fff" : t >= 3.0 && t < 4.9 ? RED : "#fff", boxShadow: "0 30px 80px #000a" }}>
              <div style={{ borderRadius: 18, overflow: "hidden" }}>
                {cmp ? <Compare w={W} at={4.95} la="tek satır" lb="4 not" before={<Thumb w={W} n1={0} n2={0} n3={0} n4={0} />} after={<Thumb w={W} n1={1} n2={1} n3={1} n4={1} />} />
                  : <Thumb w={W} n1={n1} n2={n2} n3={n3} n4={n4} strike={prog(f, 3.2, 3.4)} />}
              </div>
            </div>
          </Sway>
        </div>
        {t >= 1.55 && t < 3.0 ? <><St n="robot_3d" at={1.6} x={760} y={560} size={230} rot={8} /><St n="cross_mark_3d" at={2.2} x={880} y={640} size={140} rot={-10} /></> : null}
        {t >= 3.0 && t < 4.9 ? <div style={{ position: "absolute", left: 175, top: 1330 }}><Numbers n={4} at={3.2} size={150} /></div> : null}
        <Note t="3 kelime" at={3.3} gone={4.8} x={80} y={600} size={56} />
        <Note t="+ yüz" at={3.7} gone={4.8} x={760} y={630} size={56} rot={4} />
        <Note t="koyu" at={4.1} gone={4.8} x={90} y={1270} size={56} />
        <Note t="kırmızı" at={4.5} gone={4.8} x={420} y={1270} size={56} rot={3} />
        <Pen x={px} y={py} o={po} size={0.9} />
        {/* الدعوة: صندوق تعليق + رد */}
        {cta ? (
          <div style={{ position: "absolute", left: 70, top: 820, width: 940, opacity: ctaIn, transform: `translateY(${(1 - ctaIn) * 160}px)` }}>
            <div style={{ ...F, fontWeight: 600, fontSize: 32, color: "#ffffff99", marginBottom: 18, marginLeft: 10 }}>Yorumlar</div>
            <InputBar t="sistem" at={6.55} send={7.35} w={940} dark scale={1.25} />
            <div style={{ marginTop: 40, transform: `scale(${reply})`, transformOrigin: "left top", opacity: reply > 0.01 ? 1 : 0, display: "flex", gap: 22, alignItems: "flex-start", background: "#fff", borderRadius: 30, padding: "30px 34px", boxShadow: "0 30px 70px #0008" }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", flexShrink: 0 }}><Img src={staticFile("img/k6-pilot/logo.jpg")} style={{ width: 80, height: 80, objectFit: "cover", transform: "scale(1.55) translate(1%, 3%)" }} /></div>
              <div>
                <div style={{ ...F, fontWeight: 700, fontSize: 36, color: INK }}>YouTube Okulu</div>
                <div style={{ ...F, fontWeight: 500, fontSize: 34, color: GREY, marginTop: 6, lineHeight: 1.3 }}>Sistemin linki DM'de 📩<br /><span style={{ color: RED, fontWeight: 700 }}>4 not + 8 hazır beceri</span></div>
              </div>
            </div>
          </div>
        ) : null}
        {cta ? <St n="check_mark_button_3d" at={7.75} x={870} y={1180} size={150} rot={10} /> : null}
      </AbsoluteFill>
      <Audio src={staticFile("audio/k6-demo/reel/voice.wav")} />
      <SFX at={4.62} src="hit.wav" vol={0.12} />
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(f / s(9.8)) * 100}%`, background: RED }} />
    </AbsoluteFill>
  );
};
