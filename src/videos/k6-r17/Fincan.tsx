// YouTube Okulu · ريل-17 «Fincanında ne görüyorsun?» · كله بالكود (بلا صور)
// فنجان قهوة تركية من فوق بعد ما انقلب: تفل على جدار الفنجان، وبالتفل 3 أشكال (طير، طريق، قلب).
// حواليه: صحن كوتاهية، صينية نحاس مطروقة، كاسة مي، راحة، خاتم، وركوة.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { mix } from "../k6-rkit";

const W = 1080, HH = 1920;
export const CX = 540, CY = 880, R = 300; // جوّا الفنجان
export const SHAPES = {
  kus: { x: 425, y: 720, rx: 120, ry: 85 },
  yol: { x: 385, y: 995, rx: 110, ry: 145 },
  kalp: { x: 705, y: 965, rx: 85, ry: 85 },
};
// مسارات الأشكال (بإحداثيات المشهد)
export const PATHS = {
  kus: "M 330 740 Q 350 722 374 728 Q 398 686 448 666 Q 432 702 422 724 Q 472 696 524 702 Q 484 728 452 744 Q 420 762 394 756 L 356 774 L 368 752 Q 344 756 330 740 Z",
  yol: "M 300 860 Q 352 898 332 950 Q 312 1008 382 1038 Q 452 1068 474 1120 L 456 1130 Q 434 1082 372 1056 Q 290 1020 314 946 Q 332 906 288 874 Z",
  kalp: "M 705 1005 Q 640 965 655 927 Q 670 895 705 920 Q 740 895 755 927 Q 770 965 705 1005 Z",
};

const Table: React.FC = () => (
  <g>
    <rect width={W} height={HH} fill="#3a2214" />
    {Array.from({ length: 40 }).map((_, i) => {
      const y = i * 50 + random(`w${i}`) * 30;
      return <path key={i} d={`M 0 ${y} Q 300 ${y + (random(`x${i}`) - 0.5) * 40} 540 ${y + 10} T 1080 ${y}`} stroke={i % 3 ? "#2a170c" : "#4e2e1a"} strokeWidth={2 + random(`y${i}`) * 6} fill="none" opacity={0.6} />;
    })}
  </g>
);

const Tray: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="r17cu" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#f0a66a" /><stop offset="0.6" stopColor="#b9632e" /><stop offset="1" stopColor="#6e3412" /></radialGradient>
    </defs>
    <circle cx={CX} cy={CY + 10} r={545} fill="#1a0c04" opacity={0.6} style={{ filter: "blur(20px)" }} />
    <circle cx={CX} cy={CY} r={530} fill="url(#r17cu)" />
    <circle cx={CX} cy={CY} r={530} fill="none" stroke="#7a3a14" strokeWidth={18} />
    <circle cx={CX} cy={CY} r={505} fill="none" stroke="#e9a46a" strokeWidth={3} opacity={0.6} />
    {/* طَرق النحاس */}
    {Array.from({ length: 220 }).map((_, i) => {
      const a = random(`a${i}`) * Math.PI * 2, r = Math.sqrt(random(`r${i}`)) * 490;
      return <ellipse key={i} cx={CX + Math.cos(a) * r} cy={CY + Math.sin(a) * r} rx={9} ry={7} fill={random(`c${i}`) > 0.5 ? "#ffd0a0" : "#6e3412"} opacity={0.18} />;
    })}
    {/* نقش محفور */}
    {Array.from({ length: 36 }).map((_, i) => { const a = (i / 36) * Math.PI * 2; return <path key={i} d={`M ${CX + Math.cos(a) * 455} ${CY + Math.sin(a) * 455} Q ${CX + Math.cos(a + 0.06) * 480} ${CY + Math.sin(a + 0.06) * 480} ${CX + Math.cos(a + 0.17) * 455} ${CY + Math.sin(a + 0.17) * 455}`} stroke="#6e3412" strokeWidth={3} fill="none" opacity={0.5} />; })}
  </g>
);

// صحن كوتاهية: أبيض بحافة دهب ونقش أزرق وأحمر
const Saucer: React.FC = () => (
  <g>
    <circle cx={CX + 14} cy={CY + 18} r={395} fill="#2a1206" opacity={0.45} style={{ filter: "blur(14px)" }} />
    <circle cx={CX} cy={CY} r={390} fill="#f7f2ea" />
    <circle cx={CX} cy={CY} r={386} fill="none" stroke="#c99a3a" strokeWidth={8} />
    {Array.from({ length: 24 }).map((_, i) => {
      const a = (i / 24) * Math.PI * 2, x = CX + Math.cos(a) * 350, y = CY + Math.sin(a) * 350;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`}>
          <path d="M 0 -18 Q 12 -6 0 10 Q -12 -6 0 -18 Z" fill={i % 2 ? "#1f4fa0" : "#c0302a"} />
          <circle cy={18} r={4} fill="#2a8a8a" />
        </g>
      );
    })}
    <circle cx={CX} cy={CY} r={322} fill="none" stroke="#1f4fa0" strokeWidth={4} opacity={0.6} />
  </g>
);

// جوّا الفنجان: بورسلان + تفل + الأشكال
const Cup: React.FC<{ m: number; glow: { kus: number; yol: number; kalp: number } }> = ({ m, glow }) => {
  const shine = (m * 0.08) % 1;
  return (
    <g>
      <defs>
        <radialGradient id="r17in" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stopColor="#efe5d4" /><stop offset="0.7" stopColor="#f6efe4" /><stop offset="1" stopColor="#cfc2ac" /></radialGradient>
        <clipPath id="r17clip"><circle cx={CX} cy={CY} r={R} /></clipPath>
        {/* التفل: بقع من ضجيج بعتبة */}
        <filter id="r17grounds" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="4" seed="21" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.13  0 0 0 0 0.06  0 0 0 -2.6 1.35" result="c" />
          <feComponentTransfer in="c"><feFuncA type="discrete" tableValues="0 0.25 0.55 0.85 0.95 0.97" /></feComponentTransfer>
        </filter>
        <filter id="r17grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.11  0 0 0 0 0.05  0 0 0 -3 1.6" />
        </filter>
        <filter id="r17rough"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="8" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="14" /></filter>
        <radialGradient id="r17pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#2a160a" /><stop offset="0.6" stopColor="#3d2212" stopOpacity="0.9" /><stop offset="1" stopColor="#3d2212" stopOpacity="0" /></radialGradient>
        <radialGradient id="r17ring" cx="0.5" cy="0.5" r="0.5"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="1" /></radialGradient>
        <mask id="r17mask"><rect width={W} height={HH} fill="#fff" /><circle cx={CX} cy={CY} r={R} fill="url(#r17ring)" opacity={0.0} /></mask>
      </defs>
      {/* ظل الفنجان عالصحن + الإيد */}
      <circle cx={CX + 16} cy={CY + 20} r={R + 30} fill="#5a4a3a" opacity={0.35} style={{ filter: "blur(12px)" }} />
      <path d={`M ${CX + R + 10} ${CY - 70} Q ${CX + R + 110} ${CY - 70} ${CX + R + 110} ${CY} Q ${CX + R + 110} ${CY + 70} ${CX + R + 10} ${CY + 70}`} stroke="#f6f0e6" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={`M ${CX + R + 10} ${CY - 70} Q ${CX + R + 110} ${CY - 70} ${CX + R + 110} ${CY} Q ${CX + R + 110} ${CY + 70} ${CX + R + 10} ${CY + 70}`} stroke="#c99a3a" strokeWidth={4} fill="none" />
      {/* الحافة */}
      <circle cx={CX} cy={CY} r={R + 22} fill="#fbf7f0" />
      <circle cx={CX} cy={CY} r={R + 12} fill="none" stroke="#c99a3a" strokeWidth={10} />
      {Array.from({ length: 48 }).map((_, i) => { const a = (i / 48) * Math.PI * 2; return <circle key={i} cx={CX + Math.cos(a) * (R + 12)} cy={CY + Math.sin(a) * (R + 12)} r={2.4} fill="#fff6d0" />; })}
      {/* الداخل */}
      <circle cx={CX} cy={CY} r={R} fill="url(#r17in)" />
      <g clipPath="url(#r17clip)">
        <rect x={CX - R} y={CY - R} width={R * 2} height={R * 2} filter="url(#r17grounds)" opacity={0.9} />
        <rect x={CX - R} y={CY - R} width={R * 2} height={R * 2} filter="url(#r17grain)" opacity={0.35} />
        <circle cx={CX + 30} cy={CY - 10} r={55} fill="url(#r17pool)" opacity={0.6} />
        {/* الأشكال: نفس لون التفل وحوافها خشنة */}
        <g filter="url(#r17rough)" fill="#3a1f0e">
          <path d={PATHS.kus} opacity={0.92} />
          <path d={PATHS.yol} opacity={0.9} />
          <path d={PATHS.kalp} opacity={0.92} />
          {/* بقع زغيرة حوالين */}
          {Array.from({ length: 50 }).map((_, i) => {
            const a = random(`p${i}`) * Math.PI * 2, r = 90 + random(`q${i}`) * 200;
            return <circle key={i} cx={CX + Math.cos(a) * r} cy={CY + Math.sin(a) * r} r={2 + random(`z${i}`) * 7} opacity={0.7} />;
          })}
        </g>
        {/* ضو بيمرق عالبورسلان */}
        <ellipse cx={mix(CX - 420, CX + 420, shine)} cy={CY - 170} rx={70} ry={260} fill="#fff" opacity={0.18 * Math.sin(shine * Math.PI)} transform={`rotate(35 ${CX} ${CY})`} style={{ filter: "blur(16px)" }} />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#8a7458" strokeWidth={50} opacity={0.25} style={{ filter: "blur(18px)" }} />
      </g>
      {/* توهّج الشكل اللي انحكى عنه */}
      {(["kus", "yol", "kalp"] as const).map((k) => glow[k] > 0 ? (
        <g key={k}>
          <path d={PATHS[k]} fill="none" stroke="#ffd36a" strokeWidth={10} opacity={0.55 * glow[k]} style={{ filter: "blur(8px)" }} />
          <path d={PATHS[k]} fill="none" stroke="#ffe7a0" strokeWidth={4} strokeDasharray={1400} strokeDashoffset={1400 * (1 - glow[k])} strokeLinecap="round" />
        </g>
      ) : null)}
    </g>
  );
};

// كاسة مي من فوق
const Su: React.FC<{ m: number }> = ({ m }) => (
  <g transform="translate(200 250)">
    <circle r={112} fill="#1a0c04" opacity={0.4} transform="translate(12 14)" style={{ filter: "blur(10px)" }} />
    <circle r={108} fill="#cfe6ee" opacity={0.35} />
    <circle r={98} fill="#9cc6d8" opacity={0.35} />
    <circle r={108} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={6} />
    <ellipse cx={-30 + Math.sin(m * 1.3) * 8} cy={-36} rx={44} ry={16} fill="#fff" opacity={0.5} transform="rotate(-30)" />
    <circle cx={30 + Math.sin(m * 2) * 6} cy={40} r={18} fill="#fff" opacity={0.15 + 0.1 * Math.sin(m * 3)} />
  </g>
);
// صحن راحة (لوكوم) بسكر بودرة
const Lokum: React.FC = () => (
  <g transform="translate(880 240)">
    <circle r={130} fill="#1a0c04" opacity={0.4} transform="translate(12 14)" style={{ filter: "blur(10px)" }} />
    <circle r={128} fill="#f4efe6" /><circle r={128} fill="none" stroke="#c99a3a" strokeWidth={5} />
    {[[-45, -30, "#e46a8a", 12], [35, -40, "#f2f0e8", -8], [-20, 40, "#e46a8a", 20], [50, 30, "#9fd07a", -15], [0, -5, "#f6d36a", 5]].map(([x, y, c, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x={-30} y={-30} width={60} height={60} rx={10} fill={c as string} />
        <rect x={-30} y={-30} width={60} height={60} rx={10} fill="#fff" opacity={0.55} />
        <rect x={-30} y={-30} width={60} height={22} rx={10} fill="#fff" opacity={0.35} />
      </g>
    ))}
  </g>
);
// خاتم عالصينية (التقليد: بيبرّد الفنجان) + ركوة نحاس
const Extras: React.FC<{ m: number }> = ({ m }) => (
  <g>
    <g transform="translate(250 1470)">
      <circle r={30} fill="none" stroke="#e6b84a" strokeWidth={10} />
      <circle r={30} fill="none" stroke="#fff3b0" strokeWidth={3} strokeDasharray="20 160" strokeDashoffset={-m * 40} />
      <circle cx={0} cy={-34} r={11} fill="#9fe3ff" stroke="#e6b84a" strokeWidth={3} />
    </g>
    <g transform="translate(850 1560) rotate(-30)">
      <circle r={110} fill="#1a0c04" opacity={0.45} transform="translate(12 14)" style={{ filter: "blur(10px)" }} />
      <rect x={90} y={-16} width={260} height={32} rx={16} fill="#3a2214" />
      <rect x={90} y={-16} width={260} height={10} rx={6} fill="#6e4224" />
      <circle r={110} fill="#b5622a" /><circle r={92} fill="#8a4418" /><circle r={80} fill="#2a1408" />
      <ellipse cx={-30} cy={-50} rx={40} ry={14} fill="#ffc890" opacity={0.5} transform="rotate(-20)" />
    </g>
  </g>
);

export const Fincan: React.FC<{ t: number; glow: { kus: number; yol: number; kalp: number }; spin?: number }> = ({ t, glow, spin = 1 }) => {
  const m = t;
  const rot = Math.sin(m * 0.35) * 2.5 * spin;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="r17oil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="5" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <radialGradient id="r17lamp" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffd9a0" stopOpacity="0.35" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        </defs>
        <g filter="url(#r17oil)">
          <Table />
          <Su m={m} />
          <Lokum />
          <g transform={`rotate(${rot} ${CX} ${CY})`}>
            <Tray />
            <Saucer />
            <Cup m={m} glow={glow} />
          </g>
          <Extras m={m} />
        </g>
        <rect width={W} height={HH} fill="url(#r17lamp)" style={{ mixBlendMode: "screen" }} />
      </svg>
    </AbsoluteFill>
  );
};
