// YouTube Okulu · تجربة الستايل v2
// الهوية: أبيض + أسود #111 + أحمر #E62117، خط Poppins، اسم القناة باهت بالخلفية.
// v2: ملصقات 3D حقيقية (Fluent Emoji، MIT) بإطار أبيض بدل الرسم، ومؤثرات قليلة وناعمة بس.
// v4 (الدمج): + انتقالات whip/zoom/glitch، وشعار نابض مع الصوت (host)، وقفزة بضباب، ونمو بطيء،
//    وإعادة ترتيب العناصر، وحروف بتضوي عشوائي، وأشعة خلف العدّاد. الأبيض والأحمر والأسود ما تغيّروا.
import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, random,
} from "remotion";
import LEVELS from "../../../public/audio/k6-pilot/levels.json";

const FPS = 30;
const RED = "#E62117", INK = "#111111", GREY = "#6b6b6b", GREEN = "#18a957";
const s = (sec: number) => Math.round(sec * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

const fontHandle = delayRender("fonts");
Promise.all(
  [["Poppins-Bold.ttf", "700"], ["Poppins-SemiBold.ttf", "600"], ["Poppins-Medium.ttf", "500"]]
    .map(([file, w]) => new FontFace("Poppins", `url(${staticFile("fonts/" + file)})`, { weight: w }).load().then((ff) => (document.fonts as any).add(ff))),
).then(() => continueRender(fontHandle));
const F: React.CSSProperties = { fontFamily: "Poppins, sans-serif" };

const pop = (f: number, at: number, fps: number, damping = 12) =>
  spring({ frame: f - s(at), fps, config: { damping, stiffness: 170, mass: 0.6 } });
const fadeIn = (f: number, at: number, dur = 0.35) => interpolate(f, [s(at), s(at + dur)], [0, 1], { ...clamp, easing: ease });
// المؤثر بيتحط بحيث «ذروته» تطلع بالزبط عالحركة (مقاسة من موجة كل ملف)
const PEAK: Record<string, number> = { "whoosh2.wav": 0.716, "logo.wav": 0.894, "hit.wav": 0.496, "thud.wav": 1.987, "static.wav": 0.731, "tick.wav": 0.408, "shutter.wav": 0.195 };
// حياة مستمرة: كل عنصر بيكبر ببطء (+3.5% بالثانية لحد 12%)
const grow = (f: number, at: number) => 1 + Math.min(0.12, Math.max(0, (f - s(at)) / FPS) * 0.035);
// حروف بتضوي بترتيب عشوائي خلال ~9 إطارات
const Chars: React.FC<{ t: string; at: number }> = ({ t, at }) => {
  const f = useCurrentFrame();
  return <>{[...t].map((c, i) => {
    const t0 = s(at) + Math.floor(random(`${t}${i}`) * 9);
    const o = interpolate(f, [t0, t0 + 3], [0, 1], clamp);
    return <span key={i} style={{ opacity: o, filter: o < 1 ? `blur(${(1 - o) * 6}px)` : undefined }}>{c}</span>;
  })}</>;
};
// ── الشعار النابض (host): دائرة الشعار بتكبر مع علو الصوت، وحولها أعمدة طيف
const LV = LEVELS as number[];
const lvAt = (g: number) => LV[Math.max(0, Math.min(LV.length - 1, g))] ?? 0;
const Host: React.FC<{ size: number; off: number; onRed?: boolean }> = ({ size, off, onRed }) => {
  const f = useCurrentFrame(); const g = f + off;
  const breathe = 0.06 + 0.04 * Math.sin(g / 9);
  const L0 = Math.max(breathe, (lvAt(g - 1) + lvAt(g) + lvAt(g + 1)) / 3);
  const N = 60, R = size / 2, W = size * 2;
  const bars = Array.from({ length: N }).map((_, i) => {
    const v = Math.max(breathe, lvAt(g - ((i * 7) % 9))) * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + g * 0.21)));
    const a = (i / N) * Math.PI * 2, r1 = R * 1.12, r2 = r1 + size * 0.05 + v * size * 0.3;
    return <line key={i} x1={W / 2 + Math.cos(a) * r1} y1={W / 2 + Math.sin(a) * r1} x2={W / 2 + Math.cos(a) * r2} y2={W / 2 + Math.sin(a) * r2}
      stroke={onRed ? "#fff" : RED} strokeWidth={size * 0.028} strokeLinecap="round" opacity={0.55 + v * 0.45} />;
  });
  return (
    <div style={{ position: "relative", width: W, height: W }}>
      <svg width={W} height={W} style={{ position: "absolute", inset: 0 }}>{bars}</svg>
      <div style={{ position: "absolute", left: W / 2 - R, top: W / 2 - R, width: size, height: size, borderRadius: "50%", overflow: "hidden", background: "#fff",
        boxShadow: onRed ? "0 18px 50px #0004" : "0 18px 50px #0002, 0 0 0 8px #fff, 0 0 0 12px " + INK, transform: `scale(${1 + L0 * 0.09})` }}>
        <Img src={staticFile("img/k6-pilot/logo.jpg")} style={{ width: size, height: size, objectFit: "cover", transform: "scale(1.55) translate(1%, 3%)" }} />
      </div>
    </div>
  );
};
const SFX: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => {
  const st = at - (PEAK[src] ?? 0);
  const from = Math.max(0, s(st)), trim = st < 0 ? s(-st) : 0;
  return <Sequence from={from} durationInFrames={s(3)} layout="none"><Audio src={staticFile("sfx/v3/" + src)} startFrom={trim} volume={vol} /></Sequence>;
};
// صورة حقيقية بإطار أبيض (بولارويد) بتنحط بالإيد
const Photo: React.FC<{ src: string; at: number; x: number; y: number; w: number; rot?: number; cap?: string }> = ({ src, at, x, y, w, rot = 0, cap }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, at, fps, 12);
  if (f < s(at)) return null;
  return <div style={{ position: "absolute", left: x, top: y, width: w, background: "#fff", padding: 12, paddingBottom: cap ? 8 : 12, borderRadius: 6, boxShadow: "0 18px 40px #0000003a",
    filter: p < 0.98 ? `blur(${Math.max(0, 1 - p) * 14}px)` : undefined,
    transform: `perspective(1400px) rotateY(${Math.sin((f + x) / 34) * 6}deg) scale(${(0.35 + 0.65 * p) * grow(f, at)}) rotate(${rot + (1 - p) * 14}deg) translateY(${Math.sin((f + x) / 16) * 4}px)` }}>
    <Img src={staticFile("img/k6-pilot/" + src)} style={{ width: "100%", height: w * 0.62, objectFit: "cover", display: "block", borderRadius: 3 }} />
    {cap ? <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 20, color: "#6b6b6b", paddingTop: 8, textAlign: "center" }}>{cap}</div> : null}
  </div>;
};
// ── ملصق: صورة 3D بإطار أبيض وظل، بتنحط «بالإيد» (دوران خفيف وطفو)
const OUTLINE = "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 14px 18px #00000033)";
const St: React.FC<{ n: string; at: number; x: number; y: number; size: number; rot?: number; out?: number }> = ({ n, at, x, y, size, rot = 0, out }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, at, fps, 9);
  const o = out ? interpolate(f, [s(out), s(out + 0.25)], [1, 0], clamp) : 1;
  const float = Math.sin((f + x) / 14) * 6;
  if (f < s(at)) return null;
  return (
    <Img src={staticFile(`img/k6-pilot/st/${n}.png`)} style={{
      position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain", opacity: o,
      filter: p < 0.98 ? `${OUTLINE} blur(${Math.max(0, 1 - p) * 14}px)` : OUTLINE,
      transform: `translateY(${float}px) scale(${(0.35 + 0.65 * p) * grow(f, at)}) rotate(${rot + (1 - p) * -25}deg)`,
    }} />
  );
};
// شعار يوتيوب (simple-icons) ملوّن بالأحمر عن طريق mask
const YTLogo: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, background: RED, WebkitMaskImage: `url(${staticFile("img/k6-pilot/st/youtube.svg")})`, WebkitMaskSize: "contain", WebkitMaskRepeat: "no-repeat", WebkitMaskPosition: "center" }} />
);

const Paper: React.FC<{ drift?: number }> = ({ drift = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <AbsoluteFill style={{
        backgroundImage: "linear-gradient(#00000009 1px,transparent 1px),linear-gradient(90deg,#00000009 1px,transparent 1px)",
        backgroundSize: "48px 48px", backgroundPosition: `${-f * 0.3 - drift}px ${-f * 0.15}px`,
      }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 0.025 }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 330, color: INK, whiteSpace: "nowrap", transform: `translateX(${-f * 0.4}px) rotate(-6deg)` }}>YouTube Okulu · YouTube Okulu</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Progress: React.FC = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(f / durationInFrames) * 100}%`, background: RED }} />;
};
const Title: React.FC<{ t: string; r?: string; at?: number }> = ({ t, r, at = 0.25 }) => (
  <div style={{ position: "absolute", left: 150, top: 90, ...F, fontWeight: 700, fontSize: 56, color: INK }}>
    <Chars t={t} at={at} />{r ? <span style={{ color: RED }}><Chars t={r} at={at + 0.12} /></span> : null}
  </div>
);
// خط أحمر بيرسم تحت كلمة (متل قلم تعليم)
const Swipe: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [s(at), s(at + 0.35)], [0, 100], { ...clamp, easing: ease });
  return <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: -8, right: -8, bottom: 6, height: "42%", width: `calc(${w}% + 16px)`, background: RED + "30", borderRadius: 6 }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>;
};
const Cursor: React.FC<{ path: [number, number, number][] }> = ({ path }) => {
  const f = useCurrentFrame();
  const t = path.map((p) => s(p[0]));
  const x = interpolate(f, t, path.map((p) => p[1]), { ...clamp, easing: ease });
  const y = interpolate(f, t, path.map((p) => p[2]), { ...clamp, easing: ease });
  return <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 3px 4px #0004)" }}>
    <path d="M3 2l7.5 19 2.6-7.4L20.5 11z" fill="#fff" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></svg>;
};

// ═══════════ المقدمة ═══════════
const S1: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cam = interpolate(f, [0, s(5.8)], [1, 1.07]);
  const date = pop(f, 1.1, fps, 11);
  return (
    <AbsoluteFill style={{ transform: `scale(${cam})` }}>
      <Paper />
      <div style={{ position: "absolute", left: 150, top: 120, display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(f, 0.05, fps)})` }}>
        <YTLogo size={64} /><span style={{ ...F, fontWeight: 600, fontSize: 44, color: INK }}>YouTube</span>
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${interpolate(f, [s(2.7), s(3.1)], [0, -50], { ...clamp, easing: ease })}px)` }}>
      <St n="spiral_calendar_3d" at={0.9} x={260} y={300} size={460} rot={-8} />
      <div style={{ position: "absolute", left: 820, top: 330, ...F, transform: `translateX(${(1 - date) * 120}px)`, opacity: date }}>
        <div style={{ fontWeight: 700, fontSize: 170, color: INK, lineHeight: 1 }}><Chars t="15 " at={1.15} /><span style={{ color: RED }}><Chars t="Temmuz" at={1.25} /></span></div>
        <div style={{ fontWeight: 600, fontSize: 90, color: GREY, lineHeight: 1.2 }}>2025</div>
      </div>
      </div>
      <St n="money_bag_3d" at={3.6} x={1640} y={800} size={130} rot={10} />
      <div style={{ position: "absolute", bottom: 130, width: "100%", textAlign: "center", ...F, fontWeight: 600, fontSize: 50, color: INK, opacity: fadeIn(f, 2.8), transform: `translateY(${(1 - fadeIn(f, 2.8)) * 40}px)` }}>
        Para kazanma kurallarında <Swipe at={3.2}>tek bir ifade</Swipe> değişti
      </div>
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 5.8;
  const strike = interpolate(f, [s(6.9 - T0), s(7.3 - T0)], [0, 100], clamp);
  const oldY = interpolate(f, [s(7.5 - T0), s(7.9 - T0)], [0, -170], { ...clamp, easing: ease });
  const oldO = interpolate(f, [s(7.5 - T0), s(7.9 - T0)], [1, 0.3], clamp);
  const txt = "Özgün olmayan içerik";
  const n = Math.floor(interpolate(f, [s(7.75 - T0), s(8.9 - T0)], [0, txt.length], clamp));
  return (
    <AbsoluteFill>
      <Paper drift={200} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        <div style={{ position: "relative", ...F, fontWeight: 700, fontSize: 104, color: INK, transform: `translateY(${oldY}px) scale(${pop(f, 0, fps)})`, opacity: oldO }}>
          “Tekrar eden içerik”
          <div style={{ position: "absolute", left: 0, top: "52%", height: 12, width: `${strike}%`, background: RED, borderRadius: 6 }} />
        </div>
        <div style={{ ...F, fontWeight: 700, fontSize: 124, color: INK, minHeight: 170, marginTop: 10 }}>
          {n >= txt.length ? <Swipe at={9.0 - T0}>{txt}</Swipe> : txt.slice(0, n)}
        </div>
      </AbsoluteFill>
      <St n="cross_mark_3d" at={7.0 - T0} x={1500} y={300} size={150} rot={12} />
      <St n="check_mark_button_3d" at={9.0 - T0} x={1700} y={420} size={150} rot={-8} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 9.6; const Ls = (t: number) => t - T0; const L = (t: number) => s(t - T0);
  const zoom = interpolate(f, [0, L(10.0), L(12.9), L(15.5)], [0.78, 1.25, 1.75, 1.82], { ...clamp, easing: ease });
  const fx = interpolate(f, [0, L(10.0), L(12.9)], [800, 560, 610], { ...clamp, easing: ease });
  const fy = interpolate(f, [0, L(10.0), L(12.9)], [560, 760, 735], { ...clamp, easing: ease });
  const box = (at: number, x: number, y: number, w: number, h: number) => {
    const p = interpolate(f, [L(at), L(at + 0.35)], [0, 1], clamp);
    return <div style={{ position: "absolute", left: x - 6, top: y - 4, width: (w + 12) * p, height: h + 8, border: `4px solid ${RED}`, borderRadius: 8, opacity: p > 0 ? 1 : 0 }} />;
  };
  const label = pop(f, Ls(10.6), fps, 12);
  const stamp = pop(f, Ls(14.6), fps, 9);
  return (
    <AbsoluteFill>
      <Paper drift={400} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${fx}px ${fy}px` }}>
        <div style={{ position: "absolute", left: 160, top: 50, width: 1600, borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 90px #0003", border: "2px solid #ddd", transform: `translateY(${(1 - pop(f, 0, fps)) * 300}px)` }}>
          <div style={{ height: 44, background: "#f1f1f1", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
            <div style={{ marginLeft: 20, ...F, fontWeight: 500, fontSize: 18, color: GREY, background: "#fff", borderRadius: 8, padding: "4px 16px" }}>support.google.com/youtube/answer/1311392</div>
          </div>
          <div style={{ position: "relative", height: 960, overflow: "hidden" }}>
            <Img src={staticFile("img/k6-pilot/policy.png")} style={{ width: 1600, marginTop: -40 }} />
            <div style={{ position: "absolute", left: 0, top: -40 }}>{box(10.0, 249, 683, 118, 20)}{box(11.6, 541, 724, 136, 22)}</div>
          </div>
        </div>
      </AbsoluteFill>
      <St n="thinking_face_3d" at={Ls(10.4)} x={1480} y={70} size={200} rot={10} out={Ls(14.4)} />
      <div style={{ position: "absolute", right: 300, top: 150, transform: `scale(${label})`, transformOrigin: "right center", opacity: interpolate(f, [L(14.4), L(14.65)], [1, 0], clamp), background: INK, color: "#fff", borderRadius: 14, padding: "12px 26px", ...F, fontWeight: 700, fontSize: 40 }}>
        Küçük bir değişiklik mi?
      </div>
      <St n="money_bag_3d" at={Ls(14.6)} x={500} y={760} size={210} rot={-10} />
      <div style={{ position: "absolute", left: 740, top: 820, transform: `scale(${stamp}) rotate(-2deg)`, transformOrigin: "left center", background: RED, color: "#fff", ...F, fontWeight: 700, fontSize: 58, padding: "12px 34px", borderRadius: 14, boxShadow: "0 16px 40px #E6211755" }}>
        Para kazanma kararı buna bağlı
      </div>
      <Cursor path={[[Ls(9.9), 1500, 900], [Ls(10.6), 700, 640], [Ls(11.8), 980, 610], [Ls(15.4), 1000, 640]]} />
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 15.5; const L = (t: number) => t - T0;
  const big = pop(f, L(16.4), fps, 10);
  const moveUp = interpolate(f, [s(L(18.4)), s(L(18.9))], [0, -300], { ...clamp, easing: ease });
  const shrink = interpolate(f, [s(L(18.4)), s(L(18.9))], [1, 0.45], { ...clamp, easing: ease });
  const cards: [number, string, string][] = [[18.7, "eyes_3d", "YouTube neye bakıyor?"], [19.7, "no_entry_3d", "Kanalları neden reddediyor?"], [22.5, "shield_3d", "Kanalını nasıl korursun?"]];
  return (
    <AbsoluteFill>
      <Paper drift={600} />
      <Title t="Bu videoda" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translateY(${moveUp}px) scale(${(0.35 + 0.65 * big) * shrink})`, filter: big < 0.98 ? `blur(${Math.max(0, 1 - big) * 14}px)` : undefined, opacity: big > 0.01 ? 1 : 0 }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 380, color: RED, lineHeight: 1 }}>3<span style={{ fontSize: 150, color: INK }}> şey</span></div>
      </AbsoluteFill>
      {cards.map(([at, img, t], i) => {
        const p = pop(f, L(at), fps, 12);
        const x = 190 + i * 540;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x, top: 470, width: 480, height: 300, borderRadius: 28, background: "#fff", border: `4px solid ${INK}`, boxShadow: `10px 10px 0 ${i === 2 ? RED : INK}`,
              transform: `translateY(${(1 - p) * 500}px)`, opacity: p > 0.02 ? 1 : 0, padding: "0 34px 34px", boxSizing: "border-box", display: "flex", alignItems: "flex-end" }}>
              <div style={{ ...F, fontWeight: 700, fontSize: 42, color: INK, lineHeight: 1.15 }}>{t}</div>
              <div style={{ position: "absolute", right: 28, top: 24, ...F, fontWeight: 700, fontSize: 56, color: "#e6e6e6" }}>0{i + 1}</div>
            </div>
            <St n={img} at={L(at) + 0.15} x={x + 20} y={380} size={190} rot={i % 2 ? 8 : -8} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const wipe = interpolate(f, [0, s(0.3)], [0, 100], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${wipe}%`, background: RED }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 0, transform: `scale(${0.35 + 0.65 * pop(f, 0.12, fps, 10)})`, opacity: f >= s(0.12) ? 1 : 0 }}>
        <Host size={230} off={s(24.0)} onRed />
        <div style={{ ...F, fontWeight: 700, fontSize: 110, color: "#fff", marginLeft: -40 }}><Chars t="YouTube " at={0.2} /><span style={{ color: INK }}><Chars t="Okulu" at={0.3} /></span></div>
      </AbsoluteFill>
      <SFX at={0} src="logo.wav" vol={0.2} />
    </AbsoluteFill>
  );
};

// ═══════════ الشرح ═══════════
const S6: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 25.2; const L = (t: number) => t - T0;
  const quote = pop(f, L(28.7), fps, 12);
  // إعادة ترتيب: الشعار النابض بالنص، وأول ما يطلع الروبوت بينزاح للزاوية وبيصغر
  const mv = interpolate(f, [s(L(26.65)), s(L(27.1))], [0, 1], { ...clamp, easing: ease });
  const hp = 0.35 + 0.65 * pop(f, 0.1, fps, 11);
  return (
    <AbsoluteFill>
      <Paper drift={800} />
      <Title t="Önce şunu bil" />
      <div style={{ position: "absolute", left: interpolate(mv, [0, 1], [960 - 340, 1745 - 340]), top: interpolate(mv, [0, 1], [560 - 340, 150 - 340]), opacity: f >= s(0.1) ? 1 : 0,
        transform: `scale(${hp * interpolate(mv, [0, 1], [1, 0.36])})` }}>
        <Host size={340} off={s(T0)} />
      </div>
      <St n="robot_3d" at={L(26.9)} x={230} y={290} size={430} rot={-6} />
      <St n="check_mark_button_3d" at={L(28.0)} x={560} y={270} size={170} rot={10} />
      <div style={{ position: "absolute", left: 800, top: 330, width: 980, ...F }}>
        <div style={{ fontWeight: 700, fontSize: 86, color: INK, lineHeight: 1.1, opacity: fadeIn(f, L(26.9)) }}>
          Yapay zeka <Swipe at={L(28.0)}><span style={{ color: GREEN }}>sorun değil.</span></Swipe>
        </div>
        <div style={{ marginTop: 50, display: "flex", alignItems: "center", gap: 20, transform: `translateX(${(1 - quote) * 80}px)`, opacity: quote, borderLeft: `10px solid ${RED}`, paddingLeft: 30, fontWeight: 500, fontSize: 44, color: GREY }}>
          <YTLogo size={56} /> Yetkilileri bunu açıkça söyledi.
        </div>
      </div>
      <Photo src="hq.jpg" at={L(28.9)} x={1330} y={640} w={460} rot={4} cap="YouTube · San Bruno, Kaliforniya" />
    </AbsoluteFill>
  );
};

const Thumb: React.FC<{ n: number; hl: number }> = ({ n, hl }) => (
  <div style={{ width: 420, height: 236, borderRadius: 16, background: n % 2 ? "#242424" : "#1b1b1b", position: "relative", overflow: "hidden", boxShadow: "0 10px 26px #0003" }}>
    <div style={{ position: "absolute", right: 24, top: 30, width: 120, height: 170, borderRadius: "60px 60px 10px 10px", background: "#555" }} />
    <div style={{ position: "absolute", left: 22, top: 40, ...F, fontWeight: 700, fontSize: 40, color: "#ffd400", lineHeight: 1, outline: hl === 1 ? `4px solid ${RED}` : "none" }}>GİZEMLİ<br />HİKAYE #{n + 1}</div>
    <div style={{ position: "absolute", left: 22, bottom: 22, width: 160, height: 22, background: RED, borderRadius: 4, outline: hl === 3 ? "4px solid #fff" : "none" }} />
    {hl === 2 ? <div style={{ position: "absolute", inset: 0, border: `6px solid ${RED}`, borderRadius: 16 }} /> : null}
  </div>
);
const S7: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 30.5; const L = (t: number) => t - T0;
  const t = f / FPS + T0;
  const hl = t >= 35.8 ? 3 : t >= 34.9 ? 2 : t >= 33.2 ? 1 : 0;
  const stamp = pop(f, L(31.9), fps, 8);
  const labels: [number, string][] = [[33.2, "aynı başlık"], [34.9, "aynı kapak"], [35.8, "aynı hikaye"]];
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, s(8)], [1.04, 1], clamp)})` }}>
      <Paper drift={1000} />
      <Title t="Asıl sorun: " r="seri üretim" />
      <div style={{ position: "absolute", left: 150, top: 200, display: "grid", gridTemplateColumns: "repeat(3, 420px)", gap: 34 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ transform: `scale(${pop(f, 0.15 + i * 0.1, fps, 13)})` }}><Thumb n={i} hl={hl} /></div>)}
      </div>
      <div style={{ position: "absolute", left: 1590, top: 240, display: "flex", flexDirection: "column", gap: 30 }}>
        {labels.map(([at, l], i) => (
          <div key={i} style={{ ...F, fontWeight: 600, fontSize: 42, color: t >= at ? INK : "#d4d4d4", transform: `translateX(${(1 - fadeIn(f, L(at))) * 40}px)` }}>{l}</div>
        ))}
        <div style={{ ...F, fontWeight: 500, fontSize: 32, color: GREY, opacity: fadeIn(f, L(36.6)) }}>…sadece birkaç<br />detay değişmiş</div>
      </div>
      {labels.map(([at], i) => <St key={i} n="cross_mark_3d" at={L(at)} x={1500} y={228 + i * 82} size={70} rot={i * 7} />)}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ transform: `scale(${2.2 - stamp * 1.2}) rotate(-12deg)`, opacity: stamp, border: `10px solid ${RED}`, color: RED, ...F, fontWeight: 700, fontSize: 120, padding: "6px 40px", borderRadius: 18, background: "#ffffffd9", marginLeft: -320 }}>AYNI KALIP</div>
      </AbsoluteFill>
      <SFX at={L(31.9)} src="hit.wav" vol={0.12} />
    </AbsoluteFill>
  );
};

const S8: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 38.5; const L = (t: number) => t - T0;
  const scan = interpolate(f, [0, s(L(40.3))], [420, 1350], { ...clamp, easing: ease });
  const gone = interpolate(f, [s(L(40.3)), s(L(40.6))], [1, 0], clamp);
  const q = pop(f, L(40.5), fps, 11);
  const a = pop(f, L(42.3), fps, 11), b = pop(f, L(44.5), fps, 11);
  return (
    <AbsoluteFill>
      <Paper drift={1200} />
      <Title t="İnceleme ekibi kanalına bakıyor…" />
      <div style={{ opacity: gone }}>
        <Photo src="review.jpg" at={0.1} x={120} y={300} w={400} rot={-4} />
        <div style={{ position: "absolute", left: 560, top: 300, display: "grid", gridTemplateColumns: "repeat(5, 210px)", gap: 16 }}>
          {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ height: 118, borderRadius: 10, background: i % 2 ? "#2a2a2a" : "#1d1d1d" }} />)}
        </div>
        <St n="magnifying_glass_tilted_left_3d" at={0.3} x={scan} y={300 + Math.sin(f / 10) * 70} size={220} />
      </div>
      <div style={{ position: "absolute", width: "100%", top: 220, textAlign: "center", ...F, fontWeight: 700, fontSize: 72, color: INK, transform: `scale(${q})` }}>Tek bir soru:</div>
      {[[a, 300, GREEN, "writing_hand_3d_default", "İnsan emeği mi?", 42.3], [b, 1020, RED, "factory_3d", "Seri üretim mi?", 44.5]].map(([p, x, c, img, t, at]: any, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x, top: 470, width: 600, height: 330, borderRadius: 34, border: `5px solid ${c}`, background: "#fff", boxShadow: "0 20px 50px #0002", transform: `scale(${p})`, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 46, boxSizing: "border-box", ...F, fontWeight: 700, fontSize: 54, color: INK }}>{t}</div>
          <St n={img} at={L(at) + 0.12} x={x + 200} y={380} size={200} rot={i ? 8 : -8} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

const S9: React.FC = () => {
  const f = useCurrentFrame();
  const T0 = 46.2; const L = (t: number) => t - T0;
  const views = Math.round(interpolate(f, [s(L(47.6)), s(L(50.3))], [0, 1250000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const off = interpolate(f, [s(L(50.6)), s(L(50.85))], [0, 1], clamp);
  // إعادة ترتيب: العدّاد بيطلع لفوق ليفسح مكان للمفتاح
  const up = interpolate(f, [s(L(49.4)), s(L(49.8))], [0, -60], { ...clamp, easing: ease });
  const sw = fadeIn(f, L(49.6));
  return (
    <AbsoluteFill>
      <Paper drift={1400} />
      {/* أشعة خلف العدّاد (كشف رقم) */}
      <div style={{ position: "absolute", left: 1000 - 900, top: 380 - 900 + up, width: 1800, height: 1800, borderRadius: "50%", opacity: fadeIn(f, L(47.6), 0.6) * 0.9,
        background: "repeating-conic-gradient(#00000010 0deg 6deg, transparent 6deg 18deg)", transform: `rotate(${f * 0.25}deg)`,
        WebkitMaskImage: "radial-gradient(circle, #000 10%, transparent 62%)" }} />
      <Title t="Cevap ikincisiyse…" />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${up}px)` }}>
        <St n="eye_3d" at={L(47.6)} x={330} y={300} size={200} rot={-8} />
        <div style={{ position: "absolute", left: 580, top: 300, ...F, opacity: fadeIn(f, L(47.6)), transform: `scale(${grow(f, L(47.6))})`, transformOrigin: "left center" }}>
          <div style={{ fontWeight: 700, fontSize: 160, color: INK, lineHeight: 1 }}>{views.toLocaleString("tr-TR")}</div>
          <div style={{ fontSize: 42, color: GREY, fontWeight: 500 }}>izlenme… ne kadar yüksek olursa olsun</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 560, top: 640, display: "flex", alignItems: "center", gap: 36, background: "#fff", border: `4px solid ${INK}`, borderRadius: 30, padding: "26px 44px", boxShadow: "0 18px 50px #0002",
        opacity: sw, transform: `translateY(${(1 - sw) * 80}px)`, filter: sw < 0.98 ? `blur(${(1 - sw) * 10}px)` : undefined }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 56, color: INK }}>Para kazanma</span>
        <div style={{ width: 230, height: 110, borderRadius: 55, background: off > 0.5 ? RED : GREEN, position: "relative" }}>
          <div style={{ position: "absolute", top: 8, left: interpolate(off, [0, 1], [128, 8]), width: 94, height: 94, borderRadius: 47, background: "#fff" }} />
        </div>
        <span style={{ ...F, fontWeight: 700, fontSize: 56, color: off > 0.5 ? RED : GREEN, minWidth: 220 }}>{off > 0.5 ? "KAPALI" : "AÇIK"}</span>
      </div>
      <St n="locked_3d" at={L(50.7)} x={1560} y={430} size={200} rot={12} />
      <SFX at={L(50.6)} src="thud.wav" vol={0.15} />
    </AbsoluteFill>
  );
};

// ═══════════ الختام: الشعار النابض + زر الاشتراك ═══════════
const S10: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T0 = 52.0;
  const btn = pop(f, 0.7, fps, 11);
  const done = f >= s(1.45);
  const press = interpolate(f, [s(1.35), s(1.45), s(1.6)], [1, 0.92, 1], clamp);
  const fadeOut = interpolate(f, [s(2.1), s(2.5)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Paper drift={1600} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", transform: "translateY(-40px)" }}>
        <div style={{ transform: `scale(${0.35 + 0.65 * pop(f, 0.05, fps, 11)})`, marginBottom: -120 }}><Host size={300} off={s(T0)} /></div>
        <div style={{ ...F, fontWeight: 700, fontSize: 84, color: INK }}><Chars t="YouTube " at={0.3} /><span style={{ color: RED }}><Chars t="Okulu" at={0.4} /></span></div>
        <div style={{ marginTop: 30, transform: `scale(${(0.35 + 0.65 * btn) * press})`, opacity: btn > 0.01 ? 1 : 0, filter: btn < 0.98 ? `blur(${(1 - btn) * 12}px)` : undefined,
          background: done ? "#e9e9e9" : RED, color: done ? INK : "#fff", ...F, fontWeight: 700, fontSize: 46, padding: "18px 52px", borderRadius: 60, boxShadow: done ? "none" : "0 14px 34px #E6211755" }}>
          {done ? "Abone olundu ✓" : "Abone ol"}
        </div>
      </AbsoluteFill>
      <Cursor path={[[0.8, 1500, 1000], [1.35, 1010, 795], [2.5, 1030, 810]]} />
      <AbsoluteFill style={{ background: "#fff", opacity: fadeOut }} />
    </AbsoluteFill>
  );
};

// ═══════════ الانتقالات (من الأسلوب القديم، بألواننا) ═══════════
type Tr = "whip" | "zoom" | "glitch" | "cut";
const OV = 7; // مدة التداخل بالإطارات
const Shot: React.FC<{ id: number; dur: number; tin: Tr; tout: Tr; children: React.ReactNode }> = ({ id, dur, tin, tout, children }) => {
  const f = useCurrentFrame();
  let tx = 0, sc = 1, blur = 0, op = 1, jx = 0, sk = 0;
  const io = Easing.inOut(Easing.cubic);
  if (tin === "whip" && f < OV) { const p = interpolate(f, [0, OV], [1, 0], { ...clamp, easing: io }); tx = p * 1920; blur = p * 60; }
  if (tin === "zoom" && f < OV + 1) { const p = interpolate(f, [0, OV + 1], [1, 0], { ...clamp, easing: io }); sc = 1 + p * 0.35; blur = p * 30; op = 1 - p; }
  if (tout === "whip" && f >= dur) { const p = interpolate(f, [dur, dur + OV], [0, 1], { ...clamp, easing: io }); tx = -p * 1920; blur = p * 60; }
  if (tout === "zoom" && f >= dur) { const p = interpolate(f, [dur, dur + OV], [0, 1], { ...clamp, easing: io }); sc = 1 + p * 0.5; blur = p * 30; }
  const gl = tin === "glitch" && f < 6;
  if (gl) { jx = (random(`gx${id}${f}`) - 0.5) * 70; sk = (random(`gs${id}${f}`) - 0.5) * 10; }
  const push = interpolate(f, [0, dur], [1, 1.04], clamp); // الكاميرا بتتقدّم 4% بكل مشهد
  const fid = `mb${id}`;
  const isZoom = (tin === "zoom" && f < OV + 1) || (tout === "zoom" && f >= dur);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={fid} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blur} ${isZoom ? blur : blur * 0.04}`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${tx + jx}px) scale(${sc * push}) skewX(${sk}deg)`, filter: blur > 0.5 ? `url(#${fid})` : undefined }}>{children}</AbsoluteFill>
      {gl ? Array.from({ length: 6 }).map((_, k) => (
        <div key={k} style={{ position: "absolute", left: (random(`bx${id}${f}${k}`) - 0.5) * 300, top: random(`by${id}${f}${k}`) * 1080, width: 1920, height: 10 + random(`bh${id}${f}${k}`) * 50,
          background: k % 2 ? RED : INK, opacity: 0.85 }} />
      )) : null}
    </AbsoluteFill>
  );
};

const CUTS: [number, number, React.FC, Tr][] = [
  [0, 5.8, S1, "cut"], [5.8, 9.6, S2, "whip"], [9.6, 15.5, S3, "whip"], [15.5, 24.0, S4, "zoom"], [24.0, 25.2, S5, "cut"],
  [25.2, 30.5, S6, "whip"], [30.5, 38.5, S7, "glitch"], [38.5, 46.2, S8, "whip"], [46.2, 52.0, S9, "zoom"], [52.0, 54.5, S10, "whip"],
];
export const PILOT_SECONDS = 54.5;
export const Pilot: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    {CUTS.map(([a, b, C, tr], i) => {
      const next = CUTS[i + 1]?.[3] ?? "cut";
      const ext = next === "whip" || next === "zoom" ? OV : 0;
      return <Sequence key={i} from={s(a)} durationInFrames={s(b - a) + ext}><Shot id={i} dur={s(b - a)} tin={tr} tout={next}><C /></Shot></Sequence>;
    })}
    <Audio src={staticFile("audio/k6-pilot/voice.wav")} />
    <Progress />
  </AbsoluteFill>
);
