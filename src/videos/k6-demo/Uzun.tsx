// YouTube Okulu · تجربة الفيديو الطويل المدموج (30 ث، 16:9) · 2026-11-29
// الصوت: audio/k6-demo/uzun (Gemini 3.8 Achird، VOICE OK). التوقيتات من words.json.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { F, H, RED, INK, GREY, s, clamp, ease, pop, prog, SFX, Paper, St, Ribbon, Numbers, Sway, Thumb, Pen, Ink, Note, InputBar, Compare, ShotPill, Whip, Progress } from "./Kit";

const TW = 1100; // عرض الصورة المصغّرة الأساسي

// كرت فيديو يوتيوب (صورة + عنوان + مشاهدات)
const VCard: React.FC<{ pro: boolean; at: number; views: React.ReactNode; dim?: number; hl?: number }> = ({ pro, at, views, dim = 0, hl = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, at, fps, 13);
  const v = pro ? 1 : 0;
  return (
    <div style={{ width: 700, opacity: (p > 0.01 ? 1 : 0) * (1 - dim * 0.55), transform: `translateY(${(1 - p) * 260}px) scale(${1 + hl * 0.05})`, filter: dim > 0.02 ? `grayscale(${dim})` : undefined }}>
      <div style={{ borderRadius: 22, padding: 8, background: hl > 0.01 ? RED : "#fff", boxShadow: "0 26px 60px #0000002e" }}>
        <Thumb w={684} n1={v} n2={v} n3={v} n4={v} />
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 20, alignItems: "flex-start" }}>
        <div style={{ width: 54, height: 54, borderRadius: "50%", background: pro ? INK : "#cfcfcf", flexShrink: 0 }} />
        <div>
          <div style={{ ...F, fontWeight: 600, fontSize: 30, color: INK, lineHeight: 1.2 }}>Yapay zeka ile YouTube kanalı açmak</div>
          <div style={{ ...F, fontWeight: 500, fontSize: 28, color: GREY, marginTop: 6 }}>{views}</div>
        </div>
      </div>
    </div>
  );
};

// ═══ 1. الخطّاف: نفس الفكرة، نتيجتين ═══
const S1: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / 30;
  const big = Math.round(interpolate(f, [s(5.9), s(6.9)], [0, 300000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const hl = prog(f, 5.9, 6.3);
  const chip = (at: number, label: string, x: number) => {
    const p = pop(f, at, fps, 12);
    return <div style={{ position: "absolute", left: x, top: 110, transform: `scale(${p})`, background: INK, color: "#fff", ...F, fontWeight: 600, fontSize: 44, padding: "14px 36px", borderRadius: 44 }}>{label}</div>;
  };
  return (
    <AbsoluteFill>
      <Paper />
      {chip(1.06, "aynı konu", 480)}
      {chip(2.12, "aynı yapay zeka", 830)}
      <St n="robot_3d" at={2.25} x={1300} y={60} size={170} rot={10} />
      <div style={{ position: "absolute", left: 160, top: 300 }}><Sway seed={1}><VCard pro={false} at={0.05} dim={hl} views={t >= 3.74 ? <span style={{ color: INK, fontWeight: 700 }}>300 izlenme</span> : "…"} /></Sway></div>
      <div style={{ position: "absolute", left: 1060, top: 300 }}><Sway seed={2}><VCard pro at={0.35} hl={hl} views={t >= 5.88 ? <span style={{ color: RED, fontWeight: 700, fontSize: 34 }}>{big.toLocaleString("tr-TR")} izlenme</span> : "…"} /></Sway></div>
      <St n="eyes_3d" at={4.0} x={60} y={250} size={130} rot={-10} />
      <SFX at={6.88} src="hit.wav" vol={0.13} />
    </AbsoluteFill>
  );
};

// ═══ 2. الفرق مش بالأداة… الفرق بالإخراج (شريط يوتيوب سكول الأحمر) ═══
const S2: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 7.5; const L = (x: number) => x - T0;
  const tool = pop(f, L(7.6), fps, 12);
  const toolOut = prog(f, L(9.0), L(9.3));
  return (
    <AbsoluteFill>
      <Paper dark drift={300} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - toolOut, transform: `scale(${(0.4 + 0.6 * tool) * (1 - toolOut * 0.3)})` }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 92, color: "#fff" }}>Fark <span style={{ color: RED, textDecoration: "line-through", textDecorationThickness: 10 }}>araçta</span> değil</div>
      </AbsoluteFill>
      <St n="robot_3d" at={L(7.75)} x={330} y={180} size={220} rot={-8} out={L(9.0)} />
      <St n="cross_mark_3d" at={L(8.3)} x={470} y={290} size={130} rot={12} out={L(9.0)} />
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", ...F, fontWeight: 600, fontSize: 56, color: "#ffffffb0", opacity: prog(f, L(9.15), L(9.4)) }}>Fark:</div>
      <Ribbon t="YÖNETMENLİK" at={L(9.35)} out={L(11.2)} size={130} y={60} />
    </AbsoluteFill>
  );
};

// ═══ 3. ملاحظات المخرج (خام): قلم أحمر بيكتب، والصورة بتتغيّر قدامك ═══
const S3: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 10.9; const L = (x: number) => x - T0;
  const t = f / 30 + T0;
  const n1 = prog(f, L(19.25), L(19.75)), n2 = prog(f, L(21.85), L(22.35)), n3 = prog(f, L(23.45), L(24.0)), n4 = prog(f, L(25.75), L(26.15));
  const strike = prog(f, L(18.55), L(18.95));
  const thumbIn = pop(f, L(13.75), fps, 13);
  const cam = interpolate(f, [s(L(16.2)), s(L(26.5))], [1, 1.07], { ...clamp, easing: ease });
  const shot = t >= 24.26 ? 4 : t >= 22.92 ? 3 : t >= 21.26 ? 2 : t >= 18.43 ? 1 : 0;
  // مكان الصورة على الشاشة
  const TX = 250, TY = 190;
  // مسار القلم (رأسه)
  const NX = 1410;
  const P: [number, number, number][] = [[16.15, 1900, 1100], [16.5, NX + 10, 230], [16.95, NX + 220, 230], [18.4, NX + 10, 360], [18.95, NX + 420, 360], [19.2, TX + 720, TY + 300],
    [21.2, NX + 10, 460], [21.7, NX + 400, 460], [21.95, TX + 920, TY + 130], [22.85, NX + 10, 560], [23.35, NX + 400, 560], [23.6, TX + 50, TY + 640],
    [24.25, NX + 10, 660], [24.8, NX + 470, 660], [25.25, TX + 470, TY + 355], [26.4, 1950, 1150]];
  const tp = P.map((p) => s(L(p[0])));
  const px = interpolate(f, tp, P.map((p) => p[1]), { ...clamp, easing: ease });
  const py = interpolate(f, tp, P.map((p) => p[2]), { ...clamp, easing: ease });
  const po = interpolate(f, [s(L(16.1)), s(L(16.3)), s(L(26.2)), s(L(26.5))], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Paper drift={600} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: "960px 470px" }}>
        <div style={{ position: "absolute", left: TX, top: 110, opacity: thumbIn > 0.01 ? 1 : 0 }}><ShotPill n={shot} total={4} /></div>
        <div style={{ position: "absolute", left: TX, top: TY, transform: `translateY(${(1 - thumbIn) * 120}px) scale(${0.85 + 0.15 * thumbIn})`, opacity: thumbIn, filter: thumbIn < 0.98 ? `blur(${(1 - thumbIn) * 12}px)` : undefined }}>
          <div style={{ borderRadius: 24, padding: 8, background: "#fff", boxShadow: "0 30px 70px #00000030" }}>
            <Thumb w={TW} n1={n1} n2={n2} n3={n3} n4={n4} strike={strike} />
          </div>
        </div>
        {/* رسومات القلم فوق الصورة */}
        <Ink d={`M ${TX + 780} ${TY + 110} C ${TX + 1060} ${TY + 90}, ${TX + 1110} ${TY + 470}, ${TX + 830} ${TY + 520} C ${TX + 600} ${TY + 540}, ${TX + 640} ${TY + 120}, ${TX + 800} ${TY + 100}`} p={prog(f, L(21.75), L(22.15), Easing.linear)} o={1 - prog(f, L(22.6), L(22.9))} />
        <Ink d={`M ${TX + 40} ${TY + 650} L ${TX + 40} ${TY + 560} M ${TX + 10} ${TY + 590} L ${TX + 40} ${TY + 560} L ${TX + 70} ${TY + 590}`} p={prog(f, L(23.45), L(23.75), Easing.linear)} len={400} o={1 - prog(f, L(24.2), L(24.5))} />
        <Ink d={`M ${TX + 50} ${TY + 360} Q ${TX + 260} ${TY + 385}, ${TX + 470} ${TY + 352}`} p={prog(f, L(25.25), L(25.6), Easing.linear)} len={600} w={9} o={1 - prog(f, L(26.1), L(26.4))} />
      </AbsoluteFill>
      {/* الملاحظات بخط الإيد */}
      {/* قائمة ملاحظات المخرج جنب الصورة (متل خام): بتنكتب وحدة وحدة وبتضل */}
      <Note t="4 not:" at={16.45 - T0} gone={26.25 - T0} x={1410} y={150} size={84} rot={-4} />
      <Note t="1 · Sadece 3 kelime" at={18.4 - T0} gone={26.25 - T0} x={1410} y={300} size={48} rot={-2} />
      <Note t="2 · Büyük bir yüz" at={21.2 - T0} gone={26.25 - T0} x={1410} y={400} size={48} rot={-2} />
      <Note t="3 · Koyu arka plan" at={22.85 - T0} gone={26.25 - T0} x={1410} y={500} size={48} rot={-2} />
      <Note t="4 · Tek kelime kırmızı" at={24.25 - T0} gone={26.25 - T0} x={1410} y={600} size={48} rot={-2} />
      <Pen x={px} y={py} o={po} />
      {/* صندوق الكتابة */}
      <div style={{ position: "absolute", left: 460, top: 900, opacity: interpolate(f, [0, s(0.3), s(L(15.8)), s(L(16.2))], [0, 1, 1, 0], clamp), transform: `translateY(${(1 - pop(f, 0, fps, 13)) * 140}px)` }}>
        <InputBar t="YouTube kanalım için bir kapak yap" at={L(11.15)} send={L(13.45)} w={1000} />
      </div>
      <div style={{ position: "absolute", left: 160, top: 905, ...H, fontSize: 44, color: GREY, opacity: interpolate(f, [s(L(11.0)), s(L(11.3)), s(L(15.8)), s(L(16.2))], [0, 1, 1, 0], clamp), transform: "rotate(-4deg)" }}>tek satır →</div>
    </AbsoluteFill>
  );
};

// ═══ 4. نفس الأداة، 4 ملاحظات: قبل/بعد بخط فاصل (خام) + دوائر الأرقام (يوتيوب سكول) ═══
const S4: React.FC = () => {
  const T0 = 26.6; const L = (x: number) => x - T0;
  return (
    <AbsoluteFill>
      <Paper drift={900} />
      <div style={{ position: "absolute", left: 1500, top: 70, transform: "scale(0.5)", transformOrigin: "left top" }}><Numbers n={4} at={L(27.95)} /></div>
      <div style={{ position: "absolute", left: 160, top: 70, ...F, fontWeight: 700, fontSize: 64, color: INK }}>Aynı araç, <span style={{ color: RED }}>4 not</span></div>
      <div style={{ position: "absolute", left: 300, top: 200 }}>
        <Sway seed={3} amp={4}>
          <div style={{ borderRadius: 26, padding: 10, background: "#fff", boxShadow: "0 30px 70px #00000030" }}>
            <div style={{ borderRadius: 18, overflow: "hidden" }}>
              <Compare w={1320} at={L(26.7)} la="tek satır" lb="4 not"
                before={<Thumb w={1320} n1={0} n2={0} n3={0} n4={0} />} after={<Thumb w={1320} n1={1} n2={1} n3={1} n4={1} />} />
            </div>
          </div>
        </Sway>
      </div>
    </AbsoluteFill>
  );
};

// ═══ 5. ستينجر الشعار ═══
const S5: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const wipe = prog(f, 0, 0.3);
  const lp = pop(f, 0.15, fps, 10);
  const tag = prog(f, 1.0, 1.4);
  const out = prog(f, 3.6, 4.1);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${wipe * 100}%`, background: RED }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", transform: `scale(${0.4 + 0.6 * lp})`, opacity: lp > 0.01 ? 1 : 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ width: 210, height: 210, borderRadius: "50%", overflow: "hidden", background: "#fff", boxShadow: "0 18px 50px #0004", transform: `scale(${1 + 0.03 * Math.sin(f / 5)})` }}>
            <Img src={staticFile("img/k6-pilot/logo.jpg")} style={{ width: 210, height: 210, objectFit: "cover", transform: "scale(1.55) translate(1%, 3%)" }} />
          </div>
          <div style={{ ...F, fontWeight: 700, fontSize: 120, color: "#fff" }}>YouTube <span style={{ color: INK }}>Okulu</span></div>
        </div>
        <div style={{ marginTop: 40, ...F, fontWeight: 600, fontSize: 48, color: "#fff", opacity: tag, transform: `translateY(${(1 - tag) * 30}px)` }}>Fark araçta değil, yönetmenlikte.</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: out }} />
      <SFX at={0.2} src="logo.wav" vol={0.18} />
    </AbsoluteFill>
  );
};

const CUTS: [number, number, React.FC, boolean, boolean][] = [
  // [من، لـ، المشهد، سحبة دخول، سحبة خروج]
  [0, 7.5, S1, false, true], [7.5, 10.9, S2, true, true], [10.9, 26.6, S3, true, false], [26.6, 28.4, S4, false, false], [28.4, 32.6, S5, false, false],
];
export const UZUN_SECONDS = 32.6;
export const Uzun: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    {CUTS.map(([a, b, C, tin, tout], i) => (
      <Sequence key={i} from={s(a)} durationInFrames={s(b - a) + (tout ? 7 : 0)}>
        <Whip dur={s(b - a)} tin={tin} tout={tout}><C /></Whip>
      </Sequence>
    ))}
    <Audio src={staticFile("audio/k6-demo/uzun/voice.wav")} />
    <Progress />
  </AbsoluteFill>
);
