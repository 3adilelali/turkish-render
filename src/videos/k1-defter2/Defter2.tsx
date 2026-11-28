import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

// Kanal 1 · Defter denemesi 2 (2026-11-29).
// A: Gemini karakter çizimleri (poz + yüz ifadeleri) olduğu gibi, motorla hareket.
// B: Çizimlerin gövdesi + yüz motorda kalemle çiziliyor (göz kırpma, konuşan ağız, ifade).
// Arka planlar: özgür lisanslı gerçek fotoğraflar → kurşun kalem çizimi.

loadFont({ family: "El", url: staticFile("fonts/PatrickHand-Regular.ttf") });

export const DEFTER2_SECONDS = 34;
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const INK = "#2f2925";
const RED = "#c3302a";
const IMG = (n: string) => staticFile(`img/k1-defter2/${n}`);

// 12 kare/sn: el çizimi hissi için her şey "ikişer" kare ilerler
const useF = () => {
  const f = useCurrentFrame();
  return Math.floor(f / 2) * 2;
};
const pr = (f: number, a: number, b: number) => interpolate(f, [s(a), s(b)], [0, 1], clamp);

// ---------- yüz verisi (sprite piksel koordinatı: kaş üstü → ağız altı) ----------
const FACES: Record<string, { w: number; h: number; box: [number, number, number, number]; skin: string }> = {
  "s-face1": { w: 318, h: 362, box: [112, 112, 204, 200], skin: "rgb(249,233,217)" },
  "d-face1": { w: 287, h: 368, box: [94, 128, 186, 198], skin: "rgb(244,229,218)" },
  "s-turn1": { w: 265, h: 725, box: [105, 74, 163, 126], skin: "rgb(245,230,215)" },
  "d-turn1": { w: 231, h: 717, box: [78, 88, 150, 140], skin: "rgb(244,227,215)" },
  "s-pose4": { w: 204, h: 368, box: [105, 46, 145, 82], skin: "rgb(231,213,203)" },
};
const SIZES: Record<string, [number, number]> = {
  "d-face1": [287, 368], "d-face2": [288, 368], "d-face3": [288, 368], "d-face4": [282, 360], "d-face5": [282, 360], "d-face6": [282, 360],
  "d-pose1": [208, 326], "d-pose2": [202, 366], "d-pose3": [212, 400], "d-pose4": [288, 425], "d-pose5": [410, 344], "d-pose6": [356, 352],
  "d-turn1": [231, 717], "d-turn2": [216, 703], "d-turn3": [236, 708],
  "s-face1": [318, 362], "s-face2": [319, 364], "s-face3": [318, 364], "s-face4": [310, 372], "s-face5": [309, 362], "s-face6": [309, 361],
  "s-pose1": [214, 376], "s-pose2": [227, 379], "s-pose3": [154, 382], "s-pose4": [204, 368], "s-pose5": [146, 374], "s-pose6": [333, 352],
  "s-turn1": [265, 725], "s-turn2": [180, 715], "s-turn3": [265, 716],
};

type Expr = "neutral" | "smile" | "sad" | "angry" | "surprised" | "annoyed" | "shy";

// Motorda kalemle çizilen yüz (B)
const DrawnFace: React.FC<{ id: string; expr: Expr; talk?: boolean; look?: number; girl?: boolean }> = ({ id, expr, talk, look = 0, girl }) => {
  const f = useF();
  const fd = FACES[id];
  const [x0, y0, x1, y1] = fd.box;
  const W = x1 - x0, H = y1 - y0;
  const X = (u: number) => x0 + u * W, Y = (v: number) => y0 + v * H;
  const blink = (f + (girl ? 37 : 0)) % 96 < 4;
  const mouthOpen = talk ? [0.2, 0.75, 0.45, 0.9, 0.3, 0.6][Math.floor(f / 4) % 6] : 0;
  const sw = W * 0.035;
  const ex = look * W * 0.05;
  const eyeY = Y(0.34);
  const eyeRX = W * 0.085, eyeRY = H * (expr === "surprised" ? 0.085 : expr === "angry" || expr === "annoyed" ? 0.045 : 0.06);
  const brow = (side: -1 | 1) => {
    const cx = X(side < 0 ? 0.27 : 0.73);
    const inner = cx - side * W * 0.13, outer = cx + side * W * 0.13;
    let yi = Y(0.12), yo = Y(0.12);
    if (expr === "angry") { yi = Y(0.2); yo = Y(0.06); }
    if (expr === "annoyed") { yi = Y(0.17); yo = Y(0.1); }
    if (expr === "sad" || expr === "shy") { yi = Y(0.06); yo = Y(0.16); }
    if (expr === "surprised") { yi = Y(0.02); yo = Y(0.04); }
    const thick = girl ? sw * 1.1 : sw * 1.9;
    return <path d={`M ${inner} ${yi} Q ${cx} ${Math.min(yi, yo) - H * 0.04} ${outer} ${yo}`} stroke="#3b2e27" strokeWidth={thick} fill="none" strokeLinecap="round" />;
  };
  const eye = (side: -1 | 1) => {
    const cx = X(side < 0 ? 0.27 : 0.73);
    if (blink) return <path d={`M ${cx - eyeRX} ${eyeY} Q ${cx} ${eyeY + H * 0.03} ${cx + eyeRX} ${eyeY}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />;
    return (
      <g>
        <ellipse cx={cx} cy={eyeY} rx={eyeRX} ry={eyeRY} fill="#fbf8f2" stroke={INK} strokeWidth={sw} />
        <circle cx={cx + ex} cy={eyeY + H * 0.005} r={Math.min(eyeRY * 0.95, W * 0.05)} fill="#3d2a1e" />
        <circle cx={cx + ex - W * 0.015} cy={eyeY - H * 0.012} r={W * 0.012} fill="#fff" />
        <path d={`M ${cx - eyeRX * 1.1} ${eyeY - eyeRY * 0.7} Q ${cx} ${eyeY - eyeRY * 1.5} ${cx + eyeRX * 1.1} ${eyeY - eyeRY * 0.7}`} stroke={INK} strokeWidth={sw * (girl ? 1.6 : 1.2)} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const my = Y(0.86), mw = W * (expr === "smile" ? 0.34 : 0.26);
  let mouth: React.ReactNode;
  if (mouthOpen > 0) {
    const oh = H * 0.1 * mouthOpen;
    mouth = <path d={`M ${X(0.5) - mw / 2} ${my} Q ${X(0.5)} ${my - H * 0.02} ${X(0.5) + mw / 2} ${my} Q ${X(0.5)} ${my + oh * 2} ${X(0.5) - mw / 2} ${my} Z`} fill="#6b2a24" stroke={INK} strokeWidth={sw} />;
  } else if (expr === "smile" || expr === "shy") {
    mouth = <path d={`M ${X(0.5) - mw / 2} ${my - H * 0.02} Q ${X(0.5)} ${my + H * 0.07} ${X(0.5) + mw / 2} ${my - H * 0.02}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />;
  } else if (expr === "sad" || expr === "angry" || expr === "annoyed") {
    mouth = <path d={`M ${X(0.5) - mw / 2} ${my + H * 0.03} Q ${X(0.5)} ${my - H * 0.04} ${X(0.5) + mw / 2} ${my + H * 0.03}`} stroke={INK} strokeWidth={sw * 1.2} fill="none" strokeLinecap="round" />;
  } else if (expr === "surprised") {
    mouth = <ellipse cx={X(0.5)} cy={my} rx={W * 0.05} ry={H * 0.06} fill="#6b2a24" stroke={INK} strokeWidth={sw} />;
  } else {
    mouth = <path d={`M ${X(0.5) - mw / 2} ${my} L ${X(0.5) + mw / 2} ${my}`} stroke={INK} strokeWidth={sw * 1.1} strokeLinecap="round" />;
  }
  return (
    <svg viewBox={`0 0 ${fd.w} ${fd.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      {brow(-1)}{brow(1)}{eye(-1)}{eye(1)}
      <path d={`M ${X(0.5)} ${Y(0.5)} Q ${X(0.46)} ${Y(0.62)} ${X(0.52)} ${Y(0.64)}`} stroke="#8a6a58" strokeWidth={sw} fill="none" strokeLinecap="round" />
      {(expr === "shy" || expr === "sad") && <><ellipse cx={X(0.16)} cy={Y(0.6)} rx={W * 0.1} ry={H * 0.06} fill="#e46b5d" opacity={0.28} /><ellipse cx={X(0.84)} cy={Y(0.6)} rx={W * 0.1} ry={H * 0.06} fill="#e46b5d" opacity={0.28} /></>}
      {mouth}
    </svg>
  );
};


// C: Gemini yüzü olduğu gibi kalır; motor sadece göz kırpma + konuşan ağız ekler
const liveBox = (n: string) => {
  if (FACES[n] && !n.endsWith("face1")) return { ...FACES[n], turn: n.includes("turn") };
  const base = FACES[n.startsWith("s") ? "s-face1" : "d-face1"];
  const [w, h] = SIZES[n];
  const kx = w / base.w, ky = h / base.h;
  const [a, b, c, d] = base.box;
  return { w, h, box: [a * kx, b * ky, c * kx, d * ky] as [number, number, number, number], skin: base.skin, turn: false };
};
const LiveFace: React.FC<{ n: string; talk?: boolean; girl?: boolean }> = ({ n, talk, girl }) => {
  const f = useF();
  const fd = liveBox(n);
  const [x0, y0, x1, y1] = fd.box;
  const W = x1 - x0, H = y1 - y0;
  const X = (u: number) => x0 + u * W, Y = (v: number) => y0 + v * H;
  const ph = (f + (girl ? 41 : 0)) % 100; // ~3.3 sn'de bir kırpma
  const lid = ph < 2 ? 0.5 : ph < 6 ? 1 : ph < 8 ? 0.5 : 0;
  const eyeY = Y(girl && !fd.turn ? 0.37 : 0.34);
  const rx = W * 0.125, ry = H * 0.09;
  const sk = fd.skin;
  const eye = (u: number) => {
    const cx = X(u);
    const top = eyeY - ry, bot = top + ry * 2 * lid;
    return (
      <g key={u}>
        <path d={`M ${cx - rx} ${eyeY} Q ${cx - rx} ${top} ${cx} ${top} Q ${cx + rx} ${top} ${cx + rx} ${eyeY} L ${cx + rx} ${bot} Q ${cx} ${bot + ry * 0.35} ${cx - rx} ${bot} Z`} fill={sk} />
        <path d={`M ${cx - rx * 0.95} ${bot - ry * 0.1} Q ${cx} ${bot + ry * 0.45} ${cx + rx * 0.95} ${bot - ry * 0.1}`} stroke="#3a2c25" strokeWidth={W * 0.022} fill="none" strokeLinecap="round" />
        <path d={`M ${cx - rx * 0.8} ${top + ry * 0.25} Q ${cx} ${top - ry * 0.1} ${cx + rx * 0.8} ${top + ry * 0.25}`} stroke="#9c7b68" strokeWidth={W * 0.01} fill="none" opacity={0.6} />
      </g>
    );
  };
  let mouth: React.ReactNode = null;
  if (talk) {
    const o = [0.15, 0.7, 0.4, 0.95, 0.25, 0.6, 0.05, 0.8][Math.floor(f / 4) % 8];
    const my = Y(0.86), mw = W * 0.12;
    mouth = (
      <g>
        <ellipse cx={X(0.5)} cy={my + H * 0.01} rx={W * 0.16} ry={H * 0.075} fill={sk} />
        <path d={`M ${X(0.5) - mw} ${my} Q ${X(0.5)} ${my - H * 0.025} ${X(0.5) + mw} ${my} Q ${X(0.5)} ${my + H * 0.02 + H * 0.07 * o} ${X(0.5) - mw} ${my} Z`} fill="#5e2621" stroke="#3a2420" strokeWidth={W * 0.014} />
        {o > 0.5 && <path d={`M ${X(0.5) - mw * 0.6} ${my + H * 0.006} L ${X(0.5) + mw * 0.6} ${my + H * 0.006}`} stroke="#f4efe8" strokeWidth={H * 0.018} strokeLinecap="round" />}
        <path d={`M ${X(0.5) - mw * 0.8} ${my - H * 0.002} Q ${X(0.5)} ${my - H * 0.03} ${X(0.5) + mw * 0.8} ${my - H * 0.002}`} stroke="#b9685e" strokeWidth={W * 0.02} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <svg viewBox={`0 0 ${fd.w} ${fd.h}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      <filter id="lf"><feGaussianBlur stdDeviation={W * 0.006} /></filter>
      <g filter="url(#lf)">{lid > 0 && [0.27, 0.73].map(eye)}{mouth}</g>
    </svg>
  );
};

// Sprite: alt-orta noktaya göre yerleşir. face verilirse (B) çizilmiş yüz eklenir.
const Spr: React.FC<{ n: string; x: number; y: number; h: number; flip?: boolean; face?: { expr: Expr; talk?: boolean; look?: number; girl?: boolean }; live?: { talk?: boolean; girl?: boolean }; shadow?: boolean; breathe?: boolean; op?: number; rot?: number }> = ({ n, x, y, h, flip, face, live, shadow, breathe = true, op = 1, rot = 0 }) => {
  const f = useF();
  const blankName = face ? `${n}-blank` : n;
  const [sw, sh] = SIZES[n];
  const w = (sw / sh) * h;
  const b = breathe ? 1 + Math.sin(f / 14) * 0.008 : 1;
  return (
    <>
    {shadow && <div style={{ position: "absolute", left: x - w * 0.42, top: y - 16, width: w * 0.84, height: 30, borderRadius: "50%", background: "rgba(55,45,35,0.28)", filter: "blur(7px)" }} />}
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transform: `scaleX(${flip ? -1 : 1}) scaleY(${b}) rotate(${rot}deg)`, transformOrigin: "50% 100%", opacity: op }}>
      <Img src={IMG(`${blankName}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {face && <DrawnFace id={n} {...face} />}
      {live && <LiveFace n={n} {...live} />}
    </div>
    </>
  );
};

// Kalem titremesi (ikişer karede tohum değişir) + kâğıt dokusu
const Boil: React.FC<{ children: React.ReactNode; scale?: number }> = ({ children, scale = 2.2 }) => {
  const f = useF();
  const seed = Math.floor(f / 4) % 7;
  const id = `b${Math.round(scale * 10)}`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const PaperTop: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply" }}>
    <svg width={1920} height={1080}>
      <filter id="pg" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={11} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.32  0 0 0 0.13 0" />
      </filter>
      <rect width={1920} height={1080} filter="url(#pg)" />
      <radialGradient id="vg" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#fff" stopOpacity={0} /><stop offset="100%" stopColor="#7a6545" stopOpacity={0.28} /></radialGradient>
      <rect width={1920} height={1080} fill="url(#vg)" />
    </svg>
  </AbsoluteFill>
);

const NotePaper: React.FC = () => (
  <AbsoluteFill style={{ background: "#f3ecdc" }}>
    <svg width={1920} height={1080}>
      {Array.from({ length: 26 }).map((_, i) => <line key={i} x1={0} x2={1920} y1={70 + i * 40} y2={70 + i * 40} stroke="#9fb8d6" strokeWidth={1.4} opacity={0.4} />)}
      <line x1={170} x2={170} y1={0} y2={1080} stroke="#d77" strokeWidth={2} opacity={0.5} />
    </svg>
  </AbsoluteFill>
);

const Bg: React.FC<{ n: string; z0?: number; z1?: number; a: number; b: number; x0?: number; x1?: number }> = ({ n, z0 = 1.04, z1 = 1.1, a, b, x0 = 0, x1 = -30 }) => {
  const f = useCurrentFrame();
  const p = ease(pr(f, a, b));
  return <AbsoluteFill style={{ transform: `translateX(${interpolate(p, [0, 1], [x0, x1])}px) scale(${interpolate(p, [0, 1], [z0, z1])})` }}><Img src={IMG(n)} style={{ width: 1920, height: 1080 }} /></AbsoluteFill>;
};

const Write: React.FC<{ text: string; x: number; y: number; size: number; a: number; b: number; color?: string; rot?: number; bg?: boolean }> = ({ text, x, y, size, a, b, color = INK, rot = 0, bg }) => {
  const f = useF();
  const p = pr(f, a, b);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: "left center" }}>
      <div style={{ fontFamily: "El", fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-30% ${100 - p * 100}% -30% -3%)`, lineHeight: 1.1, background: bg ? "rgba(250,246,235,0.85)" : undefined, padding: bg ? "2px 14px" : 0 }}>{text}</div>
    </div>
  );
};

const Balon: React.FC<{ x: number; y: number; w: number; text: string; a: number; size?: number; tailX?: number }> = ({ x, y, w, text, a, size = 56, tailX = 60 }) => {
  const f = useF();
  const t = ease(pr(f, a, a + 0.3));
  if (t <= 0) return null;
  const h = size * 1.8;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${0.85 + 0.15 * t})`, transformOrigin: `${tailX}px ${h + 40}px`, opacity: t }}>
      <svg width={w + 40} height={h + 70} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <path d={`M 34 20 C ${w * 0.4} 8 ${w * 0.7} 10 ${w - 4} 24 C ${w + 18} 42 ${w + 14} ${h - 8} ${w - 10} ${h + 6} C ${w * 0.7} ${h + 16} ${tailX + 70} ${h + 12} ${tailX + 44} ${h + 8} L ${tailX} ${h + 50} L ${tailX + 14} ${h + 6} C 22 ${h + 4} 6 ${h - 18} 8 ${h / 2} C 8 40 18 26 34 20 Z`} fill="#fffdf6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <Write text={text} x={30} y={h / 2 - size * 0.62} size={size} a={a + 0.15} b={a + 0.15 + text.length * 0.03} />
    </div>
  );
};

// ---------- sahneler ----------
type V = "A" | "B" | "C";

// 1) 0–5.65: defter sayfası, başlık, ikisi kalemle ortaya çıkar
const S1: React.FC<{ v: V }> = ({ v }) => {
  const f = useF();
  const revS = pr(f, 2.4, 3.1), revD = pr(f, 3.15, 3.9);
  const z = interpolate(pr(f, 0, 5.65), [0, 1], [1, 1.06]);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <NotePaper />
      <Boil>
        <Write text="Dünyada sadece iki insan kaldı." x={250} y={90} size={86} a={0.1} b={2.3} />
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - revS) * 100}% 0)` }}>
          <Spr n="s-turn1" x={720} y={1040} h={760} shadow face={v === "B" ? { expr: "neutral", look: 1 } : undefined} live={v === "C" ? {} : undefined} />
        </AbsoluteFill>
        <AbsoluteFill style={{ clipPath: `inset(0 0 ${(1 - revD) * 100}% 0)` }}>
          <Spr n="d-turn1" x={1180} y={1040} h={720} shadow face={v === "B" ? { expr: "annoyed", look: -1, girl: true } : undefined} live={v === "C" ? { girl: true } : undefined} />
        </AbsoluteFill>
        <Write text="← sen" x={860} y={420} size={62} a={2.9} b={3.3} color={RED} rot={-4} />
        <Write text="← Defne" x={1330} y={400} size={62} a={4.0} b={4.5} color={RED} rot={3} />
        <Write text="(sınıfın en zekisi)" x={1340} y={480} size={44} a={4.5} b={5.3} color={RED} rot={-3} />
      </Boil>
    </AbsoluteFill>
  );
};

// 2) 5.65–12.59: boş sınıf, çay, Defne arkasını döner
const S2: React.FC<{ v: V }> = ({ v }) => {
  const f = useF();
  const tea = f >= s(7.42);
  const offer = ease(pr(f, 9.32, 10.2));
  const turned = f >= s(10.72);
  return (
    <AbsoluteFill>
      <Bg n="bg-sinif.jpg" a={5.65} b={12.6} />
      <Boil>
        {!tea && <Spr n="s-turn1" x={700} y={1070} h={830} shadow face={v === "B" ? { expr: "neutral", look: 1 } : undefined} live={v === "C" ? {} : undefined} />}
        {tea && <Spr n="s-pose4" x={700 + offer * 170} y={1070} h={810} shadow flip face={v === "B" ? { expr: "shy", look: 1 } : undefined} />}
        {!turned && (v !== "B" ? <Spr n="d-pose1" x={1400} y={1230} h={900} flip /> : <Spr n="d-turn1" x={1320} y={1070} h={800} shadow face={{ expr: "annoyed", look: -1, girl: true }} />)}
        {turned && (v !== "B" ? <Spr n="d-pose2" x={1420} y={1200} h={980} flip /> : <Spr n="d-turn3" x={1320} y={1070} h={800} shadow />)}
        <Write text="Boş sınıf." x={230} y={120} size={64} a={5.8} b={6.6} rot={-3} bg />
        <Write text="iki bardak çay →" x={190} y={245} size={54} a={7.6} b={8.6} color={RED} rot={-6} />
      </Boil>
    </AbsoluteFill>
  );
};

// 3) 12.59–15.41: Defne yakın plan, konuşuyor
const S3: React.FC<{ v: V }> = ({ v }) => {
  const f = useF();
  const second = f >= s(13.95);
  const z = interpolate(pr(f, 12.59, 15.41), [0, 1], [1.0, 1.08]);
  return (
    <AbsoluteFill>
      <Bg n="bg-sinif.jpg" a={12.59} b={15.41} z0={1.35} z1={1.4} x0={-200} x1={-230} />
      <AbsoluteFill style={{ background: "rgba(243,236,220,0.35)" }} />
      <Boil>
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "40% 100%" }}>
          {v !== "B"
            ? <Spr n={second ? "d-face2" : "d-face3"} x={760} y={1120} h={1000} live={v === "C" ? { talk: true, girl: true } : undefined} />
            : <Spr n="d-face1" x={760} y={1120} h={1000} face={{ expr: second ? "annoyed" : "angry", talk: true, girl: true }} />}
        </AbsoluteFill>
        <Balon x={1130} y={170} w={560} text="Benden uzak dur." a={12.65} />
        <Balon x={1080} y={430} w={700} text="Ve o çayı da getirme." a={13.98} size={54} />
      </Boil>
    </AbsoluteFill>
  );
};

// 4) 15.41–22.52: 8 milyar → 2, sonra küs ikili
const S4: React.FC<{ v: V }> = ({ v }) => {
  const f = useF();
  const scr = pr(f, 17.0, 17.9);
  const two = f >= s(19.06);
  return (
    <AbsoluteFill>
      <NotePaper />
      <Boil>
        <div style={{ position: "absolute", inset: 0, opacity: two ? 0.25 : 1 }}>
          <Write text="8.000.000.000" x={380} y={330} size={210} a={15.45} b={17.0} />
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <path d="M 370 480 C 700 450 1000 520 1560 450 M 380 450 C 800 520 1100 420 1540 500" stroke={INK} strokeWidth={10} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - scr} strokeLinecap="round" />
          </svg>
          <Write text="2" x={1600} y={260} size={330} a={18.2} b={18.8} color={RED} />
        </div>
        {two && (
          <>
            {v !== "B"
              ? <><Spr n="s-face3" x={560} y={1090} h={620} live={v === "C" ? {} : undefined} /><Spr n="d-face2" x={1360} y={1090} h={620} live={v === "C" ? { girl: true } : undefined} /></>
              : <><Spr n="s-face1" x={560} y={1090} h={620} face={{ expr: "sad", look: 1 }} /><Spr n="d-face1" x={1360} y={1090} h={620} face={{ expr: "annoyed", look: -1, girl: true }} /></>}
            <Write text="...hâlâ sana küs." x={720} y={140} size={84} a={20.4} b={21.9} />
            <svg width={1920} height={1080} style={{ position: "absolute" }}>
              <path d="M 960 600 C 930 560 880 580 900 620 L 960 680 L 1020 620 C 1040 580 990 560 960 600 Z" fill="#f1a29a" stroke={RED} strokeWidth={5} opacity={pr(f, 20.6, 21.0)} />
              <path d="M 960 606 L 948 630 L 968 646 L 954 676" stroke={INK} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(f, 21.2, 21.6)} />
            </svg>
          </>
        )}
      </Boil>
    </AbsoluteFill>
  );
};

// 5) 22.52–27.29: Galata Köprüsü (gerçek fotoğraf → kalem), yan yana oturuyorlar
const S5: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Bg n="bg-galata.jpg" a={22.52} b={27.29} z0={1.02} z1={1.1} x0={20} x1={-40} />
      <Boil>
        <Spr n="s-pose2" x={1130} y={1040} h={560} />
        <Spr n="d-pose6" x={1480} y={1040} h={520} flip />
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M 860 1046 C 1200 1040 1500 1050 1925 1042" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M 860 1062 C 1200 1058 1500 1066 1925 1060" stroke={INK} strokeWidth={4} fill="none" opacity={0.7} />
          {[900, 1010, 1240, 1370, 1620, 1760, 1880].map((px) => <path key={px} d={`M ${px} 1050 L ${px + 3} 1085`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
        </svg>
        <Write text="100. gün" x={260} y={150} size={120} a={24.6} b={25.6} color={RED} rot={-6} />
        <Write text="Galata Köprüsü" x={270} y={300} size={58} a={25.3} b={26.3} rot={-4} />
        <div style={{ position: "absolute", right: 30, bottom: 16, fontFamily: "El", fontSize: 22, color: "#555", opacity: pr(f, 22.6, 23) }}>Foto: Martin Falbisoner, CC BY-SA 4.0</div>
      </Boil>
    </AbsoluteFill>
  );
};

// 6) 27.29–34: zarf
const S6: React.FC<{ v: V }> = ({ v }) => {
  const f = useF();
  const env = pr(f, 27.5, 28.6);
  return (
    <AbsoluteFill>
      <NotePaper />
      <Boil>
        {v !== "B" ? <Spr n="s-face6" x={470} y={1100} h={700} live={v === "C" ? {} : undefined} /> : <Spr n="s-face1" x={470} y={1100} h={700} face={{ expr: "shy", look: 1 }} />}
        <svg width={1920} height={1080} style={{ position: "absolute", opacity: Math.min(1, env * 1.5) }}>
          <g transform={`rotate(-4 1240 520)`}>
            <path d="M 880 320 L 1600 310 L 1610 740 L 872 750 Z" fill="#efe2c4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 880 320 L 1240 560 L 1600 310" stroke={INK} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(f, 28.2, 28.9)} />
            <circle cx={1240} cy={560} r={46} fill={RED} stroke="#7a1d18" strokeWidth={4} opacity={pr(f, 29.0, 29.3)} />
          </g>
        </svg>
        <Write text="Denemeden sonra aç." x={960} y={620} size={62} a={29.5} b={31.0} rot={-5} />
        <Write text="100 gün açılmadı." x={1180} y={180} size={56} a={30.3} b={31.6} color={RED} rot={4} />
      </Boil>
    </AbsoluteFill>
  );
};

// Sahne geçişi: yeni sahne kâğıt gibi sağdan kayar (ikişer kare)
const Cut: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={s(from)} durationInFrames={s(to) - s(from) + 8}>
    <Sequence from={-s(from)} layout="none"><Slide from={from}>{children}</Slide></Sequence>
  </Sequence>
);
const Slide: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useF();
  const p = ease(interpolate(f, [s(from), s(from) + 8], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 1920}px)`, boxShadow: p < 1 ? "-30px 0 40px rgba(0,0,0,0.25)" : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

export const Defter2: React.FC<{ v: V }> = ({ v }) => (
  <AbsoluteFill style={{ background: "#1c1a17" }}>
    <Audio src={staticFile("audio/k2r-15.wav")} trimAfter={s(32.75)} />
    <Sequence from={0} durationInFrames={s(5.65) + 8}><S1 v={v} /></Sequence>
    <Cut from={5.65} to={12.59}><S2 v={v} /></Cut>
    <Cut from={12.59} to={15.41}><S3 v={v} /></Cut>
    <Cut from={15.41} to={22.52}><S4 v={v} /></Cut>
    <Cut from={22.52} to={27.29}><S5 /></Cut>
    <Cut from={27.29} to={34}><S6 v={v} /></Cut>
    <PaperTop />
    <div style={{ position: "absolute", left: 24, top: 18, fontFamily: "El", fontSize: 30, color: "#fff", background: "rgba(0,0,0,0.45)", padding: "2px 12px", borderRadius: 6 }}>Deneme {v}</div>
  </AbsoluteFill>
);

export const Defter2A: React.FC = () => <Defter2 v="A" />;
export const Defter2B: React.FC = () => <Defter2 v="B" />;
export const Defter2C: React.FC = () => <Defter2 v="C" />;
