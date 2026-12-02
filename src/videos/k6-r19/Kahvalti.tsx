// YouTube Okulu · ريل-19 «Türk kahvaltısı» · كله بالكود (بلا صور)
// Cheap = اللي بيطلع من «Türk kahvaltısı» لحاله (بانكيك وبيكن وشراب)، وKahvalti = نفس الطلب مع 4 ملاحظات.
// الطبقات (0..1): cay = شاي بكاسة إنجة، menemen = منمن بصاج نحاس بيطقطق، spread = سميت وجبنة وزيتون وعسل وقشطة، story = حدا قام هلق (عضّة، فتات، كاسة نصها).
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { mix } from "../k6-rkit";

export type L4 = { cay: number; menemen: number; spread: number; story: number };
export const FULL: L4 = { cay: 1, menemen: 1, spread: 1, story: 1 };
export const BASE: L4 = { cay: 0, menemen: 0, spread: 0, story: 0 };
const W = 1080, HH = 1920;
const popIn = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + Math.sin(k * Math.PI) * 0.12 * (1 - k) + (k - 1) * 0); // بيطلع بنطّة صغيرة

const Table: React.FC<{ m: number }> = ({ m }) => (
  <g>
    <rect width={W} height={HH} fill="#6b4126" />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 160 - 20} y={0} width={4} height={HH} fill="#2e1a0c" opacity={0.6} />)}
    {Array.from({ length: 60 }).map((_, i) => {
      const x = random(`gx${i}`) * W, len = 200 + random(`gl${i}`) * 500;
      return <path key={i} d={`M ${x} ${random(`gy${i}`) * HH} q ${(random(`gq${i}`) - 0.5) * 20} ${len / 2} 0 ${len}`} stroke={i % 2 ? "#4e2c16" : "#8a5634"} strokeWidth={1.5 + random(`gw${i}`) * 3} fill="none" opacity={0.5} />;
    })}
    {/* مفرش دانتيل بالنص */}
    <rect x={120} y={360} width={840} height={1380} rx={10} fill="#f4ede0" opacity={0.92} />
    {Array.from({ length: 30 }).map((_, i) => <circle key={`a${i}`} cx={120 + i * 29} cy={360} r={12} fill="#f4ede0" />)}
    {Array.from({ length: 30 }).map((_, i) => <circle key={`b${i}`} cx={120 + i * 29} cy={1740} r={12} fill="#f4ede0" />)}
    <rect x={150} y={390} width={780} height={1320} fill="none" stroke="#d8cdb6" strokeWidth={4} strokeDasharray="8 10" />
  </g>
);

// ظل الشباك والورق (ضو الصبح بيتحرّك)
const Light: React.FC<{ m: number }> = ({ m }) => (
  <g style={{ mixBlendMode: "soft-light" }}>
    <g transform={`translate(${Math.sin(m * 0.3) * 10} 0) skewX(-18)`} opacity={0.55}>
      <rect x={380} y={200} width={760} height={1100} fill="#fff4d0" />
      <rect x={740} y={200} width={26} height={1100} fill="#000" opacity={0.6} />
      <rect x={380} y={720} width={760} height={24} fill="#000" opacity={0.6} />
    </g>
    {Array.from({ length: 8 }).map((_, i) => (
      <ellipse key={i} cx={600 + i * 60 + Math.sin(m * 0.8 + i) * 20} cy={300 + i * 120} rx={60} ry={28} fill="#000" opacity={0.25} transform={`rotate(${i * 30 + m * 5} ${600 + i * 60} ${300 + i * 120})`} style={{ filter: "blur(10px)" }} />
    ))}
  </g>
);

const Plate: React.FC<{ x: number; y: number; r: number; rim?: string }> = ({ x, y, r, rim = "#c99a3a" }) => (
  <g>
    <circle cx={x + 8} cy={y + 12} r={r} fill="#3a2010" opacity={0.3} style={{ filter: "blur(8px)" }} />
    <circle cx={x} cy={y} r={r} fill="#fbf8f2" />
    <circle cx={x} cy={y} r={r - 6} fill="none" stroke={rim} strokeWidth={4} />
    <circle cx={x} cy={y} r={r * 0.66} fill="#f1ece2" />
  </g>
);

const Steam: React.FC<{ x: number; y: number; m: number; k: number; n?: number; h?: number }> = ({ x, y, m, k, n = 7, h = 200 }) => (
  <g style={{ filter: "blur(7px)" }}>
    {Array.from({ length: n }).map((_, i) => {
      const ph = (m * 0.45 + i / n) % 1;
      return <circle key={i} cx={x + Math.sin(ph * 6 + i) * 16 + ph * 20} cy={y - ph * h} r={8 + ph * 28} fill="#fff" opacity={0.35 * k * Math.sin(ph * Math.PI)} />;
    })}
  </g>
);

const Cay: React.FC<{ m: number; k: number; x: number; y: number; half?: boolean }> = ({ m, k, x, y, half }) => (
  <g transform={`translate(${x} ${y}) scale(${popIn(k)})`} opacity={Math.min(1, k * 3)}>
    <ellipse cx={8} cy={12} rx={100} ry={100} fill="#3a2010" opacity={0.3} style={{ filter: "blur(8px)" }} />
    <circle r={92} fill="#c8352c" /><circle r={86} fill="#e0473c" />
    {Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 76} cy={Math.sin(a) * 76} r={4} fill="#fff" opacity={0.7} />; })}
    {/* كاسة إنجة من فوق: فوّهة وشاي أحمر */}
    <circle r={54} fill="#fff" opacity={0.35} />
    <circle r={48} fill={half ? "#8a2a10" : "#a8321a"} />
    <circle r={48} fill="#ff7a2a" opacity={0.25 + 0.06 * Math.sin(m * 2)} />
    <ellipse cx={-14} cy={-18} rx={18} ry={9} fill="#fff" opacity={0.4} transform="rotate(-30)" />
    <circle r={54} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={4} />
    <circle r={30} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={10} />
    <path d="M 40 40 L 110 100" stroke="#cfd2d6" strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={30} cy={32} rx={12} ry={7} fill="#dfe2e6" transform="rotate(42 30 32)" />
    {/* مكعبات سكر */}
    <rect x={-96} y={48} width={22} height={22} rx={3} fill="#fff" /><rect x={-82} y={62} width={22} height={22} rx={3} fill="#f2f0ea" />
    {!half ? <Steam x={0} y={-30} m={m} k={k} /> : null}
  </g>
);

const Menemen: React.FC<{ m: number; k: number }> = ({ m, k }) => {
  const bubbles = Array.from({ length: 18 }).map((_, i) => {
    const ph = (m * (0.8 + random(`bp${i}`) * 0.8) + random(`bo${i}`)) % 1;
    const a = random(`ba${i}`) * Math.PI * 2, r = Math.sqrt(random(`br${i}`)) * 150;
    return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={2 + ph * 9} fill="none" stroke="#ffb070" strokeWidth={2} opacity={(1 - ph) * 0.8} />;
  });
  const egg = [[-60, -40, 60, 34], [40, 30, 52, 30], [-20, 70, 44, 26], [70, -60, 40, 22], [-90, 50, 30, 18]];
  return (
    <g transform={`translate(520 1000) scale(${popIn(k)})`} opacity={Math.min(1, k * 3)}>
      <circle cx={12} cy={16} r={215} fill="#2a1006" opacity={0.4} style={{ filter: "blur(12px)" }} />
      {/* إيدين الصاج */}
      <rect x={-262} y={-22} width={70} height={44} rx={18} fill="#8a4a1c" /><rect x={192} y={-22} width={70} height={44} rx={18} fill="#8a4a1c" />
      <circle r={205} fill="#b8642a" /><circle r={205} fill="none" stroke="#6e3412" strokeWidth={10} />
      <circle r={184} fill="#4a1c0a" />
      <circle r={176} fill="#c63a16" />
      <circle r={176} fill="url(#r19tom)" />
      {egg.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#f4c24a" opacity={0.9} transform={`rotate(${i * 37} ${x} ${y})`} />)}
      {egg.map(([x, y, rx, ry], i) => <ellipse key={`w${i}`} cx={x - 6} cy={y - 4} rx={rx * 0.4} ry={ry * 0.35} fill="#fff6d0" opacity={0.6} />)}
      {Array.from({ length: 10 }).map((_, i) => { const a = random(`pa${i}`) * Math.PI * 2, r = 40 + random(`pr${i}`) * 110; return <path key={i} d={`M ${Math.cos(a) * r} ${Math.sin(a) * r} q 14 -10 30 -2`} stroke="#3e8a2a" strokeWidth={7} fill="none" strokeLinecap="round" />; })}
      {Array.from({ length: 30 }).map((_, i) => { const a = random(`sa${i}`) * Math.PI * 2, r = random(`sr${i}`) * 160; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={1.6} fill="#2a1a0a" />; })}
      {/* لمعة زيت */}
      {Array.from({ length: 12 }).map((_, i) => { const a = random(`oa${i}`) * Math.PI * 2, r = random(`or${i}`) * 150; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={4} fill="#fff" opacity={0.5 * Math.max(0, Math.sin(m * 4 + i))} />; })}
      {bubbles}
      <ellipse cx={-80} cy={-120} rx={60} ry={14} fill="#ffd0a0" opacity={0.4} transform="rotate(-30)" />
      <Steam x={0} y={-60} m={m} k={k} n={10} h={320} />
    </g>
  );
};

const Simit: React.FC<{ bite: number; s?: number }> = ({ bite, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={110} fill="#8e4a1c" />
    <circle r={110} fill="none" stroke="#b5672c" strokeWidth={22} opacity={0.8} />
    <circle r={46} fill="#f1ece2" />
    <circle r={80} fill="none" stroke="#6e3412" strokeWidth={4} strokeDasharray="30 18" opacity={0.6} />
    {Array.from({ length: 70 }).map((_, i) => { const a = random(`ss${i}`) * Math.PI * 2, r = 54 + random(`st${i}`) * 52; return <ellipse key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} rx={3.4} ry={1.8} fill="#f6e7c2" transform={`rotate(${random(`su${i}`) * 180} ${Math.cos(a) * r} ${Math.sin(a) * r})`} />; })}
    {/* العضّة */}
    {bite > 0 ? <g opacity={bite}>{[-30, 0, 30].map((dx, i) => <circle key={i} cx={95 + Math.abs(dx) * 0.3} cy={-60 + dx} r={26} fill="#f1ece2" />)}<path d="M 70 -95 Q 60 -60 72 -28" stroke="#f3dcae" strokeWidth={8} fill="none" /></g> : null}
  </g>
);

const Spread: React.FC<{ m: number; k: number }> = ({ m, k }) => {
  const it = (i: number) => Math.max(0, Math.min(1, k * 4 - i * 0.9));
  return (
    <g>
      {/* سميت */}
      <g transform={`translate(255 640) scale(${popIn(it(0))})`} opacity={Math.min(1, it(0) * 3)}><Plate x={0} y={0} r={150} /><Simit bite={0} /></g>
      {/* جبنة بيضا بزيت وزعتر */}
      <g transform={`translate(270 1390) scale(${popIn(it(1))})`} opacity={Math.min(1, it(1) * 3)}>
        <Plate x={0} y={0} r={130} rim="#1f4fa0" />
        <path d="M -70 -40 L 60 -52 L 74 40 L -60 52 Z" fill="#fbfaf4" />
        <path d="M -70 -40 L 60 -52 L 62 -36 L -68 -24 Z" fill="#e9e6da" />
        {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-60 + random(`pc${i}`) * 120} cy={-40 + random(`pd${i}`) * 80} r={3} fill="#5a7a2a" />)}
        <ellipse cx={-10} cy={10} rx={50} ry={20} fill="#e8c84a" opacity={0.25 + 0.1 * Math.sin(m * 2)} />
        <path d="M -60 40 Q -20 30 30 48" stroke="#fff" strokeWidth={4} opacity={0.6} fill="none" />
      </g>
      {/* زيتون أسود وأخضر */}
      <g transform={`translate(820 1390) scale(${popIn(it(2))})`} opacity={Math.min(1, it(2) * 3)}>
        <circle cx={8} cy={12} r={112} fill="#3a2010" opacity={0.3} style={{ filter: "blur(8px)" }} />
        <circle r={108} fill="#e9dcc6" /><circle r={96} fill="#c9a36a" /><circle r={90} fill="#5a3a1a" opacity={0.25} />
        {Array.from({ length: 16 }).map((_, i) => {
          const a = random(`oa2${i}`) * Math.PI * 2, r = Math.sqrt(random(`ob${i}`)) * 66;
          const x = Math.cos(a) * r, y = Math.sin(a) * r, black = i % 2 === 0;
          return <g key={i}><ellipse cx={x} cy={y} rx={20} ry={14} fill={black ? "#1c1418" : "#6a7a22"} transform={`rotate(${random(`oc${i}`) * 180} ${x} ${y})`} /><ellipse cx={x - 5} cy={y - 4} rx={6} ry={3} fill="#fff" opacity={0.5} /></g>;
        })}
      </g>
      {/* عسل وقشطة */}
      <g transform={`translate(540 1560) scale(${popIn(it(3))})`} opacity={Math.min(1, it(3) * 3)}>
        <Plate x={0} y={0} r={130} />
        <path d="M -80 -20 Q -60 -60 0 -56 Q 70 -52 80 -10 Q 70 40 0 44 Q -70 40 -80 -20 Z" fill="#fffaf0" />
        <path d="M -60 -10 Q -30 -40 20 -30 Q 60 -20 50 10 Q 20 30 -20 24 Q -60 20 -60 -10 Z" fill="#e8a020" opacity={0.9} />
        <path d="M -40 -6 Q 0 -26 30 -14" stroke="#ffd870" strokeWidth={6} fill="none" opacity={0.8} />
        <path d={`M 40 10 Q 60 ${40 + Math.sin(m) * 4} 66 ${60 + (m * 6) % 30}`} stroke="#e8a020" strokeWidth={8} fill="none" strokeLinecap="round" />
        <ellipse cx={-10} cy={-20} rx={14} ry={6} fill="#fff" opacity={0.7} />
      </g>
      {/* بندورة وخيار */}
      <g transform={`translate(830 990) scale(${popIn(it(2.5))})`} opacity={Math.min(1, it(2.5) * 3)}>
        {[[-20, -50], [30, -10], [-30, 30]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={36} fill="#d8321e" /><circle cx={x} cy={y} r={26} fill="#f05a3a" />{[0, 1, 2, 3].map((j) => <ellipse key={j} cx={x + Math.cos(j * 1.57) * 13} cy={y + Math.sin(j * 1.57) * 13} rx={5} ry={3} fill="#f6d36a" />)}</g>)}
        {[[40, 70], [-10, 100], [60, 120]].map(([x, y], i) => <g key={`c${i}`}><circle cx={x} cy={y} r={26} fill="#3e7a2a" /><circle cx={x} cy={y} r={20} fill="#d8eaa0" /></g>)}
      </g>
    </g>
  );
};

// حدا قام هلق: عضّة بالسميت، فتات، كاسة نصها، منديل مكركب، شوكة عالصحن
const Story: React.FC<{ m: number; k: number }> = ({ m, k }) => (
  <g opacity={Math.min(1, k * 2)}>
    <g transform="translate(255 640)"><Simit bite={k} /></g>
    {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={380 + random(`cr${i}`) * 140} cy={600 + random(`cs${i}`) * 160} r={2 + random(`ct${i}`) * 4} fill="#b5672c" />)}
    <g transform={`translate(${mix(300, 330, k)} 860) rotate(${-20 + k * 10})`}>
      <path d="M -60 -30 Q -20 -60 30 -40 Q 70 -10 50 30 Q 10 60 -40 40 Q -70 10 -60 -30 Z" fill="#fff" />
      <path d="M -40 -20 Q 0 -30 20 0 M -20 20 Q 10 10 30 20" stroke="#ddd" strokeWidth={4} fill="none" />
    </g>
    <Cay m={m} k={1} x={790} y={1700} half />
    <path d="M 160 1540 L 330 1460" stroke="#cfd2d6" strokeWidth={8} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={330 + i * 4} y1={1460 - i * 6} x2={370 + i * 4} y2={1438 - i * 6} stroke="#cfd2d6" strokeWidth={3} />)}
  </g>
);

export const Kahvalti: React.FC<{ t: number; L: L4 }> = ({ t, L }) => {
  const m = t;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="r19oil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="11" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <radialGradient id="r19tom" cx="0.4" cy="0.4" r="0.7"><stop offset="0" stopColor="#e8582a" /><stop offset="1" stopColor="#9a2410" /></radialGradient>
        </defs>
        <g filter="url(#r19oil)">
          <Table m={m} />
          {/* صحون فاضية من الأساس */}
          {L.spread < 1 ? <g opacity={1 - L.spread}><Plate x={255} y={640} r={150} /><Plate x={270} y={1390} r={130} /><Plate x={540} y={1560} r={130} /></g> : null}
          <Spread m={m} k={L.spread} />
          <Menemen m={m} k={L.menemen} />
          <Cay m={m} k={L.cay} x={800} y={640} />
          {L.story > 0 ? <Story m={m} k={L.story} /> : null}
        </g>
        <Light m={m} />
        <rect width={W} height={HH} fill="#ffb060" opacity={0.06} style={{ mixBlendMode: "soft-light" }} />
      </svg>
    </AbsoluteFill>
  );
};

// النسخة السطحية: «Türk kahvaltısı» لحالها (بانكيك وبيكن وشراب، رسم مسطّح)
export const Cheap: React.FC<{ t: number }> = ({ t }) => {
  const x = ((t * 140) % 1500) - 400;
  return (
    <AbsoluteFill style={{ background: "#8fc6f0" }}>
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0 }}>
        <circle cx={540} cy={960} r={380} fill="#fff" />
        {[0, 1, 2].map((i) => <circle key={i} cx={540 - i * 6} cy={900 - i * 12} r={190} fill={["#d9a05a", "#e0aa62", "#e8b46c"][i]} stroke="#a8702a" strokeWidth={4} />)}
        <rect x={500} y={840} width={70} height={50} fill="#fff27a" />
        <path d="M 420 880 Q 540 820 660 900 Q 600 1000 500 960 Z" fill="#7a3a10" opacity={0.8} />
        {[0, 1, 2].map((i) => <path key={i} d={`M 300 ${1150 + i * 40} q 30 -20 60 0 t 60 0 t 60 0 t 60 0`} stroke="#e05a6a" strokeWidth={22} fill="none" strokeLinecap="round" />)}
        <ellipse cx={720} cy={1170} rx={90} ry={70} fill="#fff" stroke="#ddd" strokeWidth={3} /><circle cx={720} cy={1170} r={32} fill="#ffc400" />
        <circle cx={880} cy={560} r={90} fill="#ff9a1a" stroke="#fff" strokeWidth={14} />
      </svg>
      <div style={{ position: "absolute", left: x, top: 1450, fontFamily: "Arial", fontWeight: 700, fontSize: 76, color: "#d4141a", whiteSpace: "nowrap" }}>TURKISH BREAKFAST!!!</div>
    </AbsoluteFill>
  );
};
