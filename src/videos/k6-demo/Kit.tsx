// YouTube Okulu · عدّة المونتاج المدموج (2026-11-29)
// الدمج: يوتيوب سكول (شريط أحمر متموّج بيكتب حرف حرف، دوائر أرقام حمرا بتدخل ورا بعض، كروت بإطار أحمر بتتمايل 3D)
//      + خام (قلم أحمر بيكتب «ملاحظة المخرج» عالمشهد والمشهد بيتغيّر قدامك، قبل/بعد بخط فاصل، صندوق كتابة، عدّاد لقطات)
//      + هويتنا (أبيض/أسود/أحمر، Poppins، ملصقات 3D بإطار أبيض، ورق مربّعات).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random } from "remotion";

export const FPS = 30;
export const RED = "#E62117", INK = "#111111", GREY = "#6b6b6b";
export const s = (sec: number) => Math.round(sec * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

const fh = delayRender("fonts");
Promise.all(
  [["Poppins-Bold.ttf", "700", "Poppins"], ["Poppins-SemiBold.ttf", "600", "Poppins"], ["Poppins-Medium.ttf", "500", "Poppins"], ["PatrickHand-Regular.ttf", "400", "Hand"]]
    .map(([file, w, fam]) => new FontFace(fam, `url(${staticFile("fonts/" + file)})`, { weight: w }).load().then((ff) => (document.fonts as any).add(ff))),
).then(() => continueRender(fh));
export const F: React.CSSProperties = { fontFamily: "Poppins, sans-serif" };
export const H: React.CSSProperties = { fontFamily: "Hand, cursive" };

export const pop = (f: number, at: number, fps: number, damping = 12) => spring({ frame: f - s(at), fps, config: { damping, stiffness: 170, mass: 0.6 } });
export const prog = (f: number, a: number, b: number, e = ease) => interpolate(f, [s(a), s(b)], [0, 1], { ...clamp, easing: e });

// المؤثر بيتحط بحيث ذروته تطلع عالحركة (القيم مقاسة بـ Pilot)
const PEAK: Record<string, number> = { "logo.wav": 0.894, "hit.wav": 0.496, "thud.wav": 1.987 };
export const SFX: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => {
  const st = at - (PEAK[src] ?? 0);
  const from = Math.max(0, s(st)), trim = st < 0 ? s(-st) : 0;
  return <Sequence from={from} durationInFrames={s(3)} layout="none"><Audio src={staticFile("sfx/v3/" + src)} startFrom={trim} volume={vol} /></Sequence>;
};

// ورق أبيض بمربّعات واسم القناة باهت
export const Paper: React.FC<{ drift?: number; dark?: boolean }> = ({ drift = 0, dark }) => {
  const f = useCurrentFrame();
  const line = dark ? "#ffffff0a" : "#00000009";
  return (
    <AbsoluteFill style={{ background: dark ? "radial-gradient(circle at 50% 40%, #262626 0%, #0c0c0c 75%)" : "#fff" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} 1px,transparent 1px),linear-gradient(90deg,${line} 1px,transparent 1px)`, backgroundSize: "48px 48px", backgroundPosition: `${-f * 0.3 - drift}px ${-f * 0.15}px` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: dark ? 0.035 : 0.025 }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 330, color: dark ? "#fff" : INK, whiteSpace: "nowrap", transform: `translateX(${-f * 0.4 - drift}px) rotate(-6deg)` }}>YouTube Okulu · YouTube Okulu</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ملصق 3D بإطار أبيض (Fluent Emoji، MIT)
const OUTLINE = "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 14px 18px #00000033)";
export const St: React.FC<{ n: string; at: number; x: number; y: number; size: number; rot?: number; out?: number }> = ({ n, at, x, y, size, rot = 0, out }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, at, fps, 9);
  const o = out ? interpolate(f, [s(out), s(out + 0.25)], [1, 0], clamp) : 1;
  if (f < s(at)) return null;
  return <Img src={staticFile(`img/k6-pilot/st/${n}.png`)} style={{ position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain", opacity: o,
    filter: p < 0.98 ? `${OUTLINE} blur(${Math.max(0, 1 - p) * 14}px)` : OUTLINE,
    transform: `translateY(${Math.sin((f + x) / 14) * 6}px) scale(${0.35 + 0.65 * p}) rotate(${rot + (1 - p) * -25}deg)` }} />;
};

// حروف بتطلع وحدة ورا التانية (متل الكتابة عالشريط عند يوتيوب سكول)
export const Typed: React.FC<{ t: string; at: number; cps?: number }> = ({ t, at, cps = 22 }) => {
  const f = useCurrentFrame();
  const n = Math.floor(Math.max(0, (f - s(at)) / FPS) * cps);
  return <>{[...t].map((c, i) => <span key={i} style={{ opacity: i < n ? 1 : 0 }}>{c}</span>)}</>;
};

// ── شريط أحمر متموّج (يوتيوب سكول): بيدخل، بيكتب، بيتمايل 3D، وبيطلع بسحبة
export const Ribbon: React.FC<{ t: string; at: number; out: number; size?: number; y?: number }> = ({ t, at, out, size = 120, y = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const inn = pop(f, at, fps, 14);
  const o = prog(f, out, out + 0.25, Easing.in(Easing.cubic));
  const wave = Math.sin((f - s(at)) / 11) * 9;
  if (f < s(at)) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${y}px)` }}>
      <div style={{ transform: `perspective(1200px) rotateY(${wave}deg) rotateX(${wave * 0.4}deg) translateX(${(1 - inn) * 900 - o * 1600}px) skewX(-6deg)`, filter: o > 0.02 ? `blur(${o * 18}px)` : undefined }}>
        <div style={{ position: "relative", padding: `${size * 0.12}px ${size * 0.6}px`, background: "linear-gradient(180deg,#ff4a3d 0%,#E62117 45%,#a3120b 100%)", borderRadius: 10,
          boxShadow: "0 30px 60px #E6211740, inset 0 6px 0 #ffffff33, inset 0 -8px 0 #00000033" }}>
          <div style={{ ...F, fontWeight: 700, fontSize: size, color: "#fff", whiteSpace: "nowrap", textShadow: "0 6px 0 #00000040", minWidth: size * 0.5 }}>
            <Typed t={t} at={at + 0.12} cps={18} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── دوائر الأرقام الحمرا (يوتيوب سكول): بتدخل من اليمين ورا بعض وبتكبر من نقطة
export const Numbers: React.FC<{ n: number; at: number; size?: number; lit?: number }> = ({ n, at, size = 170, lit = 99 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", gap: size * 0.12, transform: `scale(${interpolate(f, [s(at), s(at + 3)], [1, 0.94], clamp)})` }}>
      {Array.from({ length: n }).map((_, i) => {
        const p = pop(f, at + i * 0.12, fps, 11);
        return (
          <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: i < lit ? "radial-gradient(circle at 35% 30%,#ff5a4e 0%,#E62117 50%,#9e0f09 100%)" : "#ddd",
            boxShadow: "0 16px 30px #00000033, inset 0 -6px 0 #00000030", display: "flex", alignItems: "center", justifyContent: "center",
            transform: `translateX(${(1 - p) * 260}px) scale(${p})`, ...F, fontWeight: 700, fontSize: size * 0.58, color: "#fff", textShadow: "0 4px 0 #00000035" }}>{i + 1}</div>
        );
      })}
    </div>
  );
};

// ── كرت بإطار أحمر بيتمايل 3D (يوتيوب سكول)
export const Sway: React.FC<{ seed: number; children: React.ReactNode; amp?: number }> = ({ seed, children, amp = 7 }) => {
  const f = useCurrentFrame();
  return <div style={{ transform: `perspective(1600px) rotateY(${Math.sin((f + seed * 40) / 30) * amp}deg) rotateX(${Math.sin((f + seed * 40) / 43) * amp * 0.4}deg)` }}>{children}</div>;
};

// ── الصورة المصغّرة اللي بتتطوّر بالملاحظات (n1…n4 من 0 لـ 1)
export const Thumb: React.FC<{ w: number; n1: number; n2: number; n3: number; n4: number; strike?: number }> = ({ w, n1, n2, n3, n4, strike = 0 }) => {
  const f = useCurrentFrame();
  const h = w * 0.5625, k = w / 1100;
  const bgA = `rgb(${Math.round(interpolate(n3, [0, 1], [214, 18]))},${Math.round(interpolate(n3, [0, 1], [214, 18]))},${Math.round(interpolate(n3, [0, 1], [218, 20]))})`;
  const txt = n3 > 0.5 ? "#fff" : INK;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 18 * k, overflow: "hidden", background: bgA }}>
      {/* الأسلوب الرخيص: كلام طويل بالنص + ملصق صغير */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 * k, opacity: 1 - n1, filter: n1 > 0.02 ? `blur(${n1 * 12}px)` : undefined }}>
        <div style={{ position: "relative", ...F, fontWeight: 500, fontSize: 40 * k, color: "#333", textAlign: "center", lineHeight: 1.25, padding: `0 ${80 * k}px` }}>
          Yapay Zeka ile YouTube Kanalı Nasıl Açılır? Adım Adım Rehber 2026
          <div style={{ position: "absolute", left: 60 * k, top: "50%", height: 8 * k, width: `${strike * 88}%`, background: RED, borderRadius: 4 }} />
        </div>
        <Img src={staticFile("img/k6-pilot/st/robot_3d.png")} style={{ width: 110 * k, height: 110 * k, opacity: 0.85 }} />
      </div>
      {/* ملاحظة 3: خلفية غامقة وتوهّج أحمر ورا الوجه */}
      <div style={{ position: "absolute", right: -120 * k, top: -60 * k, width: 760 * k, height: 760 * k, borderRadius: "50%", background: `radial-gradient(circle, ${RED}aa 0%, ${RED}33 40%, transparent 68%)`, opacity: n3 * (0.85 + 0.15 * Math.sin(f / 9)) }} />
      <div style={{ position: "absolute", inset: 0, opacity: n3 * 0.5, background: "repeating-conic-gradient(from 0deg at 78% 50%, #ffffff10 0deg 5deg, transparent 5deg 16deg)" }} />
      {/* ملاحظة 2: وجه كبير يمين */}
      <Img src={staticFile("img/k6-pilot/st/thinking_face_3d.png")} style={{ position: "absolute", right: 40 * k, top: 70 * k, width: 470 * k, height: 470 * k,
        transform: `translateX(${(1 - n2) * 520 * k}px) rotate(${(1 - n2) * 20}deg)`, filter: `drop-shadow(0 ${20 * k}px ${30 * k}px #0006)` }} />
      {/* ملاحظة 1: تلات كلمات كبار شمال */}
      <div style={{ position: "absolute", left: 60 * k, top: 120 * k, ...F, fontWeight: 700, lineHeight: 0.98, color: txt, opacity: n1, transform: `scale(${0.7 + 0.3 * n1})`, transformOrigin: "left center" }}>
        <div style={{ position: "relative", display: "inline-block", fontSize: 150 * k }}>
          <div style={{ position: "absolute", left: -22 * k, right: -22 * k, top: 8 * k, bottom: 0, background: RED, borderRadius: 10 * k, transform: `scaleX(${n4}) rotate(-2deg)`, transformOrigin: "left center" }} />
          <span style={{ position: "relative", color: n4 > 0.5 ? "#fff" : txt }}>300 BİN</span>
        </div>
        <div style={{ fontSize: 120 * k, marginTop: 12 * k }}>NASIL?</div>
      </div>
    </div>
  );
};

// ── القلم الأحمر (خام): رأسه على النقطة (x,y)
export const Pen: React.FC<{ x: number; y: number; o: number; size?: number }> = ({ x, y, o, size = 1 }) => (
  <svg width={260 * size} height={260 * size} viewBox="0 0 260 260" style={{ position: "absolute", left: x - 8 * size, top: y - 252 * size, opacity: o, filter: "drop-shadow(6px 14px 10px #0004)" }}>
    <g transform="rotate(38 8 252)">
      <rect x="-6" y="40" width="28" height="186" rx="8" fill={RED} />
      <rect x="-6" y="70" width="28" height="16" fill="#fff" />
      <rect x="-6" y="40" width="28" height="22" rx="6" fill="#b5150d" />
      <path d="M-6 226 L22 226 L8 252 Z" fill="#f2d4c4" />
      <path d="M3 243 L13 243 L8 252 Z" fill={INK} />
    </g>
  </svg>
);

// ── رسمة بخط القلم (دائرة/سهم/شطب) بتنرسم
export const Ink: React.FC<{ d: string; p: number; len?: number; w?: number; o?: number }> = ({ d, p, len = 1600, w = 7, o = 1 }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
    <path d={d} fill="none" stroke={RED} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
  </svg>
);

// ── ملاحظة بخط الإيد بتنكتب من الشمال لليمين، وبعدين بتذوب
export const Note: React.FC<{ t: string; at: number; gone: number; x: number; y: number; size?: number; rot?: number }> = ({ t, at, gone, x, y, size = 58, rot = -3 }) => {
  const f = useCurrentFrame();
  const w = prog(f, at, at + 0.55, Easing.linear);
  const g = prog(f, gone, gone + 0.35);
  if (f < s(at)) return null;
  return <div style={{ position: "absolute", left: x, top: y, ...H, fontSize: size, color: RED, whiteSpace: "nowrap", transform: `rotate(${rot}deg) translateY(${-g * 30}px)`,
    clipPath: `inset(-20% ${100 - w * 100}% -20% -5%)`, opacity: 1 - g, filter: g > 0.02 ? `blur(${g * 10}px)` : undefined }}>{t}</div>;
};

// ── صندوق الكتابة (خام): بيكتب الطلب وبيضغط إرسال
export const InputBar: React.FC<{ t: string; at: number; send: number; w: number; dark?: boolean; scale?: number }> = ({ t, at, send, w, dark, scale = 1 }) => {
  const f = useCurrentFrame();
  const n = Math.floor(Math.max(0, (f - s(at)) / FPS) * 26);
  const shown = t.slice(0, n);
  const sent = f >= s(send);
  const press = interpolate(f, [s(send) - 3, s(send), s(send) + 4], [1, 0.85, 1], clamp);
  const caret = Math.floor(f / 15) % 2 === 0 && !sent;
  return (
    <div style={{ width: w, display: "flex", alignItems: "center", gap: 18 * scale, padding: `${16 * scale}px ${20 * scale}px ${16 * scale}px ${30 * scale}px`, borderRadius: 40 * scale,
      background: dark ? "#1d1d1d" : "#fff", border: `2px solid ${dark ? "#333" : "#e3e3e3"}`, boxShadow: "0 18px 40px #0000001f", boxSizing: "border-box" }}>
      <div style={{ flex: 1, ...F, fontWeight: 500, fontSize: 34 * scale, color: sent ? GREY : dark ? "#fff" : INK, whiteSpace: "nowrap", overflow: "hidden" }}>
        {shown}{caret ? <span style={{ color: RED }}>|</span> : null}
      </div>
      <div style={{ width: 62 * scale, height: 62 * scale, borderRadius: "50%", background: n > 0 ? RED : "#ccc", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press})` }}>
        <svg width={30 * scale} height={30 * scale} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

// ── قبل/بعد بخط فاصل بيتحرّك (خام)
export const Compare: React.FC<{ w: number; at: number; before: React.ReactNode; after: React.ReactNode; la: string; lb: string }> = ({ w, at, before, after, la, lb }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [s(at), s(at + 0.6), s(at + 1.4), s(at + 2.2)], [100, 50, 62, 50], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const h = w * 0.5625;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0 }}>{after}</div>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${x}%)` }}>{before}</div>
      <div style={{ position: "absolute", left: `${x}%`, top: -20, bottom: -20, width: 5, marginLeft: -2.5, background: "#fff", boxShadow: "0 0 18px #0006" }} />
      <div style={{ position: "absolute", left: `${x}%`, top: h / 2 - 32, width: 64, height: 64, marginLeft: -32, borderRadius: "50%", background: "#fff", boxShadow: "0 8px 20px #0005", display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, fontSize: 30, color: INK }}>‹›</div>
      <div style={{ position: "absolute", left: 24, bottom: 24, background: RED, color: "#fff", ...F, fontWeight: 700, fontSize: w * 0.03, padding: "8px 22px", borderRadius: 30, opacity: x < 90 ? 1 : 0 }}>{lb}</div>
      <div style={{ position: "absolute", right: 24, bottom: 24, background: "#fff", color: INK, ...F, fontWeight: 600, fontSize: w * 0.03, padding: "8px 22px", borderRadius: 30, opacity: x < 90 ? 1 : 0 }}>{la}</div>
    </div>
  );
};

// ── شارة اللقطة (خام): «Not 1/4»
export const ShotPill: React.FC<{ n: number; total: number; dark?: boolean; scale?: number }> = ({ n, total, dark, scale = 1 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12 * scale, background: dark ? "#ffffff1a" : "#1111110d", borderRadius: 30, padding: `${8 * scale}px ${20 * scale}px`, ...F, fontWeight: 600, fontSize: 26 * scale, color: dark ? "#fff" : INK }}>
    <span style={{ width: 12 * scale, height: 12 * scale, borderRadius: "50%", background: RED }} />{n === 0 ? "Tek satır" : `Not ${n}/${total}`}
    <span style={{ display: "flex", gap: 6 * scale, marginLeft: 6 * scale }}>{Array.from({ length: total }).map((_, i) => <span key={i} style={{ width: 22 * scale, height: 5 * scale, borderRadius: 3, background: i < n ? RED : dark ? "#ffffff40" : "#11111025" }} />)}</span>
  </div>
);

// ── انتقال سحبة سريعة مع ضبابية حركة (يوتيوب سكول whip)
export const Whip: React.FC<{ dur: number; children: React.ReactNode; tin?: boolean; tout?: boolean; dir?: number }> = ({ dur, children, tin, tout, dir = 1 }) => {
  const f = useCurrentFrame();
  const OV = 7; const io = Easing.inOut(Easing.cubic);
  let tx = 0, blur = 0;
  if (tin && f < OV) { const p = interpolate(f, [0, OV], [1, 0], { ...clamp, easing: io }); tx = p * 1900 * dir; blur = p * 50; }
  if (tout && f >= dur) { const p = interpolate(f, [dur, dur + OV], [0, 1], { ...clamp, easing: io }); tx = -p * 1900 * dir; blur = p * 50; }
  const push = interpolate(f, [0, dur], [1, 1.035], clamp);
  return <AbsoluteFill style={{ transform: `translateX(${tx}px) scale(${push})`, filter: blur > 0.5 ? `blur(${blur * 0.35}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Progress: React.FC<{ h?: number }> = ({ h = 6 }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", left: 0, top: 0, height: h, width: `${(f / durationInFrames) * 100}%`, background: RED, zIndex: 50 }} />;
};

export const rnd = random;
