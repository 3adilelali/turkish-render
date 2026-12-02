// YouTube Okulu · ريل-16 «Vapurda 3 hata» · المشهد كله بالكود (بلا صور)
// سطح عبّارة بإسطنبول وقت الغروب: كاسة شاي وسميت، نورس عالدرابزين، علم، برج البنت، والبوسفور بيلمع.
// الأخطاء التلاتة (fix = 0 غلط، 1 صحّ): كاسة الشاي إلها إيد، ظل النورس عجهة الشمس، والبخار عكس العلم.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { mix, lerpC } from "../k6-rkit";

const W = 1080, HH = 1920, SEA = 900; // خط البحر
export type Fix = { cup: number; shadow: number; steam: number };
export const SPOTS16 = {
  cup: { x: 405, y: 1535, rx: 95, ry: 120 },
  shadow: { x: 700, y: 1200, rx: 150, ry: 80 },
  flag: { x: 950, y: 380, rx: 105, ry: 90 },
  steam: { x: 405, y: 1330, rx: 120, ry: 120 },
};

const Sky: React.FC<{ m: number }> = ({ m }) => (
  <g>
    <defs>
      <linearGradient id="r16sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2c2f6b" /><stop offset="0.35" stopColor="#8a4a7a" /><stop offset="0.7" stopColor="#ee8a52" /><stop offset="1" stopColor="#ffcf7a" />
      </linearGradient>
      <radialGradient id="r16sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fff4cc" /><stop offset="0.25" stopColor="#ffd47a" stopOpacity="0.9" /><stop offset="1" stopColor="#ff9a4a" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={W} height={SEA + 10} fill="url(#r16sky)" />
    <circle cx={230} cy={700} r={260} fill="url(#r16sun)" opacity={0.85} />
    <circle cx={230} cy={700} r={62} fill="#fff1c4" />
    {/* غيوم رفيعة */}
    {[[120, 470, 300], [520, 380, 380], [640, 560, 260], [60, 600, 200]].map(([x, y, w], i) => (
      <ellipse key={i} cx={x + w / 2 + m * (3 + i)} cy={y} rx={w / 2} ry={10 + i * 2} fill="#ffc9a0" opacity={0.35} style={{ filter: "blur(4px)" }} />
    ))}
    {/* نوارس بعيدة */}
    {Array.from({ length: 5 }).map((_, i) => {
      const x = (200 + i * 170 + m * (18 + i * 4)) % 1200 - 60, y = 300 + i * 50 + Math.sin(m * 1.2 + i) * 14;
      const fl = Math.sin(m * 6 + i * 2) * 6;
      return <path key={i} d={`M ${x - 16} ${y + fl} Q ${x - 8} ${y - 4} ${x} ${y + 2} Q ${x + 8} ${y - 4} ${x + 16} ${y + fl}`} stroke="#3a2540" strokeWidth={3} fill="none" />;
    })}
  </g>
);

// اليابسة البعيدة: أسكدار وجوامعها، وبرج البنت
const Shore: React.FC<{ m: number }> = ({ m }) => {
  const c = "#4a2f52", c2 = "#5d3c5e";
  const dome = (x: number, y: number, r: number, col: string) => <path key={`d${x}`} d={`M ${x - r} ${y} Q ${x - r} ${y - r * 1.05} ${x} ${y - r * 1.05} Q ${x + r} ${y - r * 1.05} ${x + r} ${y} Z`} fill={col} />;
  const min = (x: number, top: number, col: string) => (
    <g key={`m${x}`}><rect x={x - 5} y={top} width={10} height={860 - top} fill={col} /><path d={`M ${x - 5} ${top} L ${x} ${top - 34} L ${x + 5} ${top} Z`} fill={col} /><rect x={x - 8} y={top + 40} width={16} height={4} fill={col} /></g>
  );
  return (
    <g>
      <path d="M 0 860 L 0 820 Q 120 800 260 815 Q 420 790 560 812 Q 760 785 1080 805 L 1080 900 L 0 900 Z" fill={c2} opacity={0.85} />
      <g opacity={0.95}>
        {dome(640, 812, 44, c)}{dome(590, 820, 22, c)}{dome(690, 820, 22, c)}
        {min(575, 700, c)}{min(705, 700, c)}
        {dome(880, 808, 30, c)}{min(925, 730, c)}
        {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 50 + (i % 3) * 7} y={818 - (i % 4) * 9} width={36} height={60} fill={c} />)}
        {Array.from({ length: 18 }).map((_, i) => <rect key={`w${i}`} x={20 + i * 58} y={835 - (i % 4) * 6} width={4} height={4} fill="#ffcf7a" opacity={0.5 + 0.5 * Math.sin(m * 2 + i)} />)}
      </g>
      {/* برج البنت */}
      <g transform="translate(395 0)">
        <path d="M -70 900 Q -60 878 -30 876 L 40 876 Q 66 878 76 900 Z" fill="#3a2442" />
        <rect x={-46} y={820} width={92} height={58} fill="#e9d2c0" opacity={0.9} />
        <rect x={-46} y={820} width={92} height={58} fill="#8a4a7a" opacity={0.35} />
        <rect x={-14} y={720} width={28} height={102} fill="#efdccb" />
        <rect x={-14} y={720} width={10} height={102} fill="#c69a9a" opacity={0.5} />
        <rect x={-20} y={712} width={40} height={10} fill="#6a4060" />
        <path d="M -12 712 L 0 666 L 12 712 Z" fill="#4a3048" />
        <line x1={0} y1={666} x2={0} y2={650} stroke="#4a3048" strokeWidth={2} />
        <circle cx={0} cy={740} r={4} fill="#ffe08a" opacity={0.6 + 0.4 * Math.sin(m * 3)} />
      </g>
      {/* عبّارة بعيدة */}
      <g transform={`translate(${760 - m * 6} 872)`}>
        <path d="M -60 10 L 60 10 L 50 24 L -50 24 Z" fill="#f0e6dc" opacity={0.85} />
        <rect x={-36} y={-6} width={60} height={16} fill="#f0e6dc" opacity={0.85} />
        <rect x={-6} y={-20} width={10} height={16} fill="#c8352c" opacity={0.85} />
      </g>
    </g>
  );
};

const Sea: React.FC<{ m: number }> = ({ m }) => {
  const glints = Array.from({ length: 70 }).map((_, i) => {
    const r1 = random(`g${i}`), r2 = random(`h${i}`);
    const y = SEA + r1 * r1 * 520;
    const spread = 30 + (y - SEA) * 0.55;
    const x = 230 + (r2 - 0.5) * spread * 2 + Math.sin(m * 1.5 + i) * 6;
    const o = Math.max(0, Math.sin(m * (2 + r2 * 3) + i * 1.7));
    return <rect key={i} x={x} y={y} width={8 + r1 * 40} height={2.5 + r1 * 3} rx={2} fill="#fff1c4" opacity={o * 0.85} />;
  });
  const waves = Array.from({ length: 16 }).map((_, i) => {
    const y = SEA + 14 + i * i * 2.4 + i * 10;
    const sh = (m * (20 + i * 3)) % 120;
    return <path key={i} d={`M ${-120 + sh} ${y} q 30 -6 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} stroke="#ffd9a0" strokeOpacity={0.12 + i * 0.006} strokeWidth={2 + i * 0.25} fill="none" />;
  });
  return (
    <g>
      <defs><linearGradient id="r16sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c87a62" /><stop offset="0.25" stopColor="#6a4a6e" /><stop offset="1" stopColor="#1e2448" /></linearGradient></defs>
      <rect y={SEA} width={W} height={HH - SEA} fill="url(#r16sea)" />
      <path d={`M 190 ${SEA} L 270 ${SEA} L 520 1420 L -80 1420 Z`} fill="#ffcf8a" opacity={0.22} style={{ filter: "blur(20px)" }} />
      {waves}
      {glints}
    </g>
  );
};

// الدرابزين والسطح والعلم
const Deck: React.FC<{ m: number; fix: Fix }> = ({ m, fix }) => {
  // العلم بيرفرف لليمين دايماً (الريح لليمين)
  const wave = (u: number) => Math.sin(u * 7 - m * 9) * 10 * u;
  const fx = 885, fy = 330, fw = 140, fh = 92;
  const N = 14;
  const top = Array.from({ length: N + 1 }).map((_, i) => { const u = i / N; return [fx + u * fw, fy + wave(u)]; });
  const bot = Array.from({ length: N + 1 }).map((_, i) => { const u = 1 - i / N; return [fx + u * fw, fy + fh + wave(u)]; });
  const flagPath = "M " + [...top, ...bot].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ") + " Z";
  const sh = fix.shadow; // 0: الظل لليسار (غلط) ← 1: لليمين
  return (
    <g>
      {/* سارية العلم: العلم بيطلع لبرّا الكادر لليمين */}
      <rect x={878} y={300} width={9} height={940} fill="#e8e2da" />
      <circle cx={882} cy={298} r={8} fill="#d9b25a" />
      <path d={flagPath} fill="#d8232a" />
      <g transform={`translate(${fx + fw * 0.36} ${fy + fh / 2 + wave(0.36)})`}>
        <circle r={25} fill="#fff" /><circle cx={7} r={20} fill="#d8232a" />
        <path d="M 30 0 L 46 -6 L 38 8 L 38 -8 L 46 6 Z" fill="#fff" transform="translate(-2 0) scale(0.85)" />
      </g>
      {/* ظل سقف العبّارة فوق */}
      <rect x={0} y={0} width={W} height={120} fill="#1c1418" />
      <rect x={0} y={110} width={W} height={16} fill="#3a2a2a" />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={90 + i * 180} cy={70} r={14} fill="#ffe2a0" opacity={0.75} />)}
      {/* عمود يسار */}
      <rect x={0} y={120} width={58} height={1250} fill="#e9e1d4" />
      <rect x={40} y={120} width={18} height={1250} fill="#b9ab98" />
      {/* الدرابزين */}
      <rect x={0} y={1180} width={W} height={26} rx={8} fill="#7a4a2a" />
      <rect x={0} y={1180} width={W} height={8} rx={4} fill="#a86e44" />
      {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={20 + i * 104} y={1204} width={12} height={170} fill="#efe8de" />)}
      <rect x={0} y={1280} width={W} height={8} fill="#efe8de" />
      {/* السطح خشب */}
      <path d={`M 0 1370 L ${W} 1370 L ${W} ${HH} L 0 ${HH} Z`} fill="#8a5a34" />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={1370 + i * i * 4.6 + i * 8} x2={W} y2={1370 + i * i * 4.6 + i * 8} stroke="#4a2e18" strokeOpacity={0.45} strokeWidth={2 + i * 0.3} />)}
      <rect x={0} y={1370} width={W} height={HH - 1370} fill="#ffb060" opacity={0.08} />
      {/* ظل النورس عالدرابزين */}
      <ellipse cx={mix(610, 790, sh)} cy={1189} rx={95} ry={9} fill="#1a0c06" opacity={0.85} style={{ filter: "blur(3px)" }} />
    </g>
  );
};

// نورس واقف عالدرابزين
const Marti: React.FC<{ m: number }> = ({ m }) => {
  const head = Math.sin(m * 1.7) * 5 + (Math.sin(m * 0.6) > 0.85 ? 10 : 0);
  const br = 1 + Math.sin(m * 2.2) * 0.012;
  return (
    <g transform={`translate(700 1180) scale(${br})`}>
      <line x1={-10} y1={0} x2={-12} y2={-34} stroke="#e8a040" strokeWidth={5} /><line x1={12} y1={0} x2={10} y2={-34} stroke="#e8a040" strokeWidth={5} />
      <path d="M -70 -60 Q -40 -100 20 -96 Q 60 -94 66 -70 Q 50 -34 0 -32 Q -50 -32 -70 -60 Z" fill="#f6f3ee" />
      <path d="M -80 -66 Q -40 -96 30 -86 Q 10 -64 -40 -56 Q -66 -54 -80 -66 Z" fill="#8f97a3" />
      <path d="M -88 -70 L -66 -70 L -70 -58 Z" fill="#1a1a1a" />
      <g transform={`rotate(${head} 48 -100)`}>
        <circle cx={52} cy={-112} r={24} fill="#fbf9f5" />
        <circle cx={62} cy={-118} r={3.4} fill="#111" />
        <path d="M 72 -112 L 104 -106 Q 100 -100 90 -100 L 72 -104 Z" fill="#f0b02a" /><circle cx={94} cy={-104} r={2.6} fill="#d8352a" />
      </g>
      {/* ضو الغروب عضهره */}
      <path d="M -60 -70 Q -30 -96 20 -94" stroke="#ffcf8a" strokeWidth={5} fill="none" opacity={0.7} />
    </g>
  );
};

// صينية: كاسة شاي (+ إيد غلط)، صحن، ملعقة، سكر، وسميت عورق
const Tray: React.FC<{ m: number; fix: Fix }> = ({ m, fix }) => {
  const cup = fix.cup;
  // البخار: 0 لليسار (غلط) ← 1 لليمين
  const dir = mix(-1, 1, fix.steam);
  const steam = Array.from({ length: 9 }).map((_, i) => {
    const ph = (m * 0.45 + i / 9) % 1;
    const x = 405 + dir * (ph * ph * 160) + Math.sin(ph * 7 + i) * 10, y = 1420 - ph * 230;
    return <circle key={i} cx={x} cy={y} r={8 + ph * 30} fill="#fff" opacity={0.32 * Math.sin(ph * Math.PI)} />;
  });
  return (
    <g>
      {/* طاولة صغيرة */}
      <path d="M 150 1480 L 930 1480 L 1010 1700 L 70 1700 Z" fill="#5a3822" />
      <path d="M 70 1700 L 1010 1700 L 1010 1730 L 70 1730 Z" fill="#3a2414" />
      <path d="M 160 1488 L 920 1488 L 990 1690 L 90 1690 Z" fill="#fff" opacity={0.05} />
      {/* صحن شاي */}
      <ellipse cx={405} cy={1612} rx={110} ry={26} fill="#c8352c" />
      <ellipse cx={405} cy={1606} rx={104} ry={22} fill="#e0473c" />
      <ellipse cx={405} cy={1604} rx={60} ry={12} fill="#b02a22" opacity={0.5} />
      {/* الكاسة الإنجة (خصر رفيع) والشاي الأحمر */}
      <path d="M 352 1420 Q 342 1470 380 1508 Q 344 1550 358 1600 L 452 1600 Q 466 1550 430 1508 Q 468 1470 458 1420 Z" fill="#fff" opacity={0.22} />
      <path d="M 358 1446 Q 350 1475 382 1508 Q 350 1548 362 1596 L 448 1596 Q 460 1548 428 1508 Q 460 1475 452 1446 Z" fill="#a8321a" />
      <path d="M 358 1446 Q 350 1475 382 1508 Q 350 1548 362 1596 L 448 1596 Q 460 1548 428 1508 Q 460 1475 452 1446 Z" fill="#ff8a3a" opacity={0.25 + 0.08 * Math.sin(m * 2)} />
      <ellipse cx={405} cy={1446} rx={47} ry={7} fill="#c8481e" />
      <path d="M 352 1420 Q 342 1470 380 1508 Q 344 1550 358 1600 L 452 1600 Q 466 1550 430 1508 Q 468 1470 458 1420 Z" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
      <path d="M 364 1430 Q 356 1470 384 1500" stroke="#fff" strokeOpacity={0.7} strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={405} cy={1420} rx={53} ry={8} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} />
      {/* الإيد (الغلط) بتختفي مع التصليح */}
      <path d="M 456 1460 Q 510 1460 508 1510 Q 506 1556 450 1552" stroke="#fff" strokeOpacity={0.65 * (1 - cup)} strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d="M 456 1460 Q 510 1460 508 1510 Q 506 1556 450 1552" stroke="#dfe9ef" strokeOpacity={0.5 * (1 - cup)} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* ملعقة */}
      <path d="M 300 1620 L 250 1655" stroke="#c9ccd0" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={312} cy={1612} rx={14} ry={8} fill="#d8dbe0" transform="rotate(-35 312 1612)" />
      {/* سكر */}
      <rect x={500} y={1598} width={30} height={26} rx={3} fill="#fbfaf6" /><rect x={520} y={1590} width={30} height={26} rx={3} fill="#f1efe8" />
      {/* سميت بورق */}
      <path d="M 600 1560 L 860 1545 L 900 1660 L 620 1675 Z" fill="#e9dcc0" />
      <g transform="translate(745 1600)">
        <ellipse rx={118} ry={58} fill="#8e4a1c" />
        <ellipse rx={118} ry={58} fill="none" stroke="#b5672c" strokeWidth={16} opacity={0.8} />
        <ellipse rx={46} ry={20} fill="#e9dcc0" />
        <ellipse cy={-10} rx={70} ry={28} fill="none" stroke="#c97c3a" strokeWidth={6} opacity={0.6} />
        {Array.from({ length: 60 }).map((_, i) => {
          const a = random(`s${i}`) * Math.PI * 2, r = 0.55 + random(`t${i}`) * 0.4;
          return <ellipse key={i} cx={Math.cos(a) * 118 * r} cy={Math.sin(a) * 58 * r} rx={3.2} ry={1.8} fill="#f6e7c2" transform={`rotate(${random(`u${i}`) * 180} ${Math.cos(a) * 118 * r} ${Math.sin(a) * 58 * r})`} />;
        })}
      </g>
      <g style={{ filter: "blur(7px)" }}>{steam}</g>
    </g>
  );
};

export const Vapur: React.FC<{ t: number; fix: Fix; bob?: number }> = ({ t, fix, bob = 1 }) => {
  const m = t;
  // العبّارة بتتمايل شوي (البحر والسما بيتحرّكوا عكس السطح)
  const roll = Math.sin(m * 0.9) * 0.8 * bob, heave = Math.sin(m * 0.7) * 8 * bob;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="r16oil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter="url(#r16oil)">
          <g transform={`rotate(${roll} 540 900) translate(0 ${heave})`}>
            <Sky m={m} />
            <Shore m={m} />
            <Sea m={m} />
          </g>
          <Deck m={m} fix={fix} />
          <Marti m={m} />
          <Tray m={m} fix={fix} />
        </g>
        {/* ضو الغروب الدافي من اليسار */}
        <rect width={W} height={HH} fill="url(#r16warm)" style={{ mixBlendMode: "screen" }} />
        <defs><linearGradient id="r16warm" x1="0" y1="0.4" x2="1" y2="0.6"><stop offset="0" stopColor="#ff9a4a" stopOpacity="0.28" /><stop offset="0.6" stopColor="#ff9a4a" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={HH} fill={lerpC("#ff8a3a", "#ff8a3a", 0)} opacity={0.06} style={{ mixBlendMode: "soft-light" }} />
      </svg>
    </AbsoluteFill>
  );
};
