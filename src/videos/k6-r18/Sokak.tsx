// YouTube Okulu · ريل-18 «Aynı sokak, 100 yıl» · كله بالكود (بلا صور)
// نفس الزاوية بشارع بإسطنبول (برج غلطة بآخره) بتلات أزمنة: 1926 / 1976 / 2026.
// كل زمن إله: لون الحيطان، الإضاءة، العربيات، اللافتة، الناس ولبسهم، وتدريج لون (سيبيا / كوداكروم / اليوم).
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { mix } from "../k6-rkit";

const W = 1080, HH = 1920;
const VX = 540, VY = 880;

// خطوط الجنب: x قريب ← بعيد
const L = { near: 0, far: 440, topN: 120, topF: 600, botN: 1560, botF: 960 };
const Rr = { near: 1080, far: 640, topN: 120, topF: 600, botN: 1560, botF: 960 };
const lerpSide = (S: typeof L, u: number) => ({ x: mix(S.near, S.far, u), top: mix(S.topN, S.topF, u), bot: mix(S.botN, S.botF, u) });
// u ← x مش خطّي (منظور): نحسب u لمسافة d
const uOf = (d: number) => 1 - 1 / (1 + d * 0.9); // d=0 قريب، d كبير بعيد

const PAL = [
  ["#d9c7a4", "#cdb38a", "#e2d3b4", "#c9b08c"],
  ["#a89a86", "#8f8577", "#b3a48c", "#7f7568"],
  ["#e6b7a0", "#9fc1c4", "#efe0b8", "#c7a6c9"],
];

// واجهة مبنى على جنب، بين d0 وd1
const Facade: React.FC<{ S: typeof L; d0: number; d1: number; col: string; era: number; seed: number; floors: number; m: number; shop?: boolean }> = ({ S, d0, d1, col, era, seed, floors, m, shop }) => {
  const a = lerpSide(S, uOf(d0)), b = lerpSide(S, uOf(d1));
  const hk = 0.12 + random(`h${seed}`) * 0.12; // ارتفاع البناية (نسبة من فوق)
  const topA = mix(a.top, a.bot, hk), topB = mix(b.top, b.bot, hk);
  const P = (x: number, y: number) => `${x},${y}`;
  const out: React.ReactNode[] = [];
  out.push(<polygon key="f" points={[P(a.x, topA), P(b.x, topB), P(b.x, b.bot), P(a.x, a.bot)].join(" ")} fill={col} />);
  // كورنيش فوق
  out.push(<polygon key="c" points={[P(a.x, topA), P(b.x, topB), P(b.x, topB + (b.bot - topB) * 0.035), P(a.x, topA + (a.bot - topA) * 0.035)].join(" ")} fill="#000" opacity={0.25} />);
  // الشبابيك
  const at = (u: number, v: number) => { const x = mix(a.x, b.x, u); const t0 = mix(topA, topB, u), b0 = mix(a.bot, b.bot, u); return [x, mix(t0, b0, v)]; };
  const ground = 0.78;
  for (let r = 0; r < floors; r++) {
    for (let c = 0; c < 3; c++) {
      const u0 = 0.12 + c * 0.29, u1 = u0 + 0.17;
      const v0 = 0.1 + (r * (ground - 0.14)) / floors, v1 = v0 + ((ground - 0.14) / floors) * 0.62;
      const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
      const lit = random(`l${seed}${r}${c}`) > (era === 2 ? 0.35 : 0.6);
      const fl = 0.85 + 0.15 * Math.sin(m * (0.8 + random(`f${seed}${r}${c}`)) + seed);
      const glass = era === 0 ? (lit ? "#e8b860" : "#3a3a3a") : era === 1 ? (lit ? "#f0b050" : "#4a4f58") : (lit ? "#ffe2b0" : "#2c3a4a");
      out.push(<polygon key={`w${r}${c}`} points={q.map(([x, y]) => P(x, y)).join(" ")} fill={glass} opacity={lit ? fl : 1} stroke="#2a2018" strokeWidth={2.5} />);
      // ساكف فوق الشباك (بالحجر)
      const [x0, y0] = at(u0 - 0.02, v0 - 0.025), [x1, y1] = at(u1 + 0.02, v0 - 0.025);
      out.push(<line key={`s${r}${c}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#000" strokeOpacity={0.3} strokeWidth={4} />);
      // 1976: غسيل منشور، وتلفزيون أنتين؛ 2026: مكيّف
      if (era === 2 && random(`ac${seed}${r}${c}`) > 0.7) {
        const [xa, ya] = at(u1 - 0.02, v1 + 0.02);
        const sz = Math.abs(b.x - a.x) * 0.09;
        out.push(<rect key={`ac${r}${c}`} x={xa - sz} y={ya} width={sz * 1.4} height={sz} fill="#e8e8e8" stroke="#888" strokeWidth={1.5} />);
      }
      if (era === 1 && random(`ln${seed}${r}${c}`) > 0.8) {
        const [xa, ya] = at(u0, v1 + 0.015), [xb, yb] = at(u1, v1 + 0.015);
        out.push(<line key={`ln${r}${c}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke="#ddd" strokeWidth={1.5} />);
        out.push(<rect key={`cl${r}${c}`} x={(xa + xb) / 2 - 6} y={(ya + yb) / 2} width={12} height={16} fill={["#c33", "#36c", "#eee"][r % 3]} />);
      }
    }
  }
  // الطابق الأرضي: دكان
  const g = [at(0.05, ground), at(0.95, ground), at(0.95, 0.99), at(0.05, 0.99)];
  out.push(<polygon key="g" points={g.map(([x, y]) => P(x, y)).join(" ")} fill={era === 2 ? "#1d2a33" : era === 1 ? "#3a2e24" : "#4a3a28"} />);
  if (shop || era > 0) {
    const sh = [at(0.1, ground + 0.03), at(0.9, ground + 0.03), at(0.9, 0.96), at(0.1, 0.96)];
    out.push(<polygon key="sh" points={sh.map(([x, y]) => P(x, y)).join(" ")} fill={era === 2 ? "#ffe9c8" : "#e8b860"} opacity={era === 0 ? 0.55 : 0.75} />);
  }
  // تندة (1926 و1976)
  if (era < 2) {
    const aw = [at(0.02, ground - 0.02), at(0.98, ground - 0.02), at(0.98, ground + 0.05), at(0.02, ground + 0.05)];
    out.push(<polygon key="aw" points={aw.map(([x, y]) => P(x, y)).join(" ")} fill={["#7a2a22", "#2a6a3a", "#b8402a", "#2a4a7a"][seed % 4]} opacity={0.9} />);
  } else {
    // 2026: شريط LED
    const [xa, ya] = at(0.05, ground - 0.01), [xb, yb] = at(0.95, ground - 0.01);
    out.push(<line key="led" x1={xa} y1={ya} x2={xb} y2={yb} stroke={["#ff4fa0", "#4fd0ff", "#ffd24f", "#7aff8a"][seed % 4]} strokeWidth={5} opacity={0.9} />);
  }
  // سطح: 1976 أنتينات، 2026 صحون
  if (era > 0) {
    const [xr, yr] = at(0.5, 0);
    const s = Math.abs(b.x - a.x) * 0.25;
    out.push(era === 1
      ? <path key="an" d={`M ${xr} ${yr} L ${xr} ${yr - s} M ${xr - s * 0.5} ${yr - s * 0.8} L ${xr + s * 0.5} ${yr - s * 0.8} M ${xr - s * 0.35} ${yr - s * 0.6} L ${xr + s * 0.35} ${yr - s * 0.6}`} stroke="#333" strokeWidth={3} />
      : <ellipse key="dish" cx={xr} cy={yr - s * 0.35} rx={s * 0.3} ry={s * 0.35} fill="#ddd" stroke="#999" />);
  }
  return <g>{out}</g>;
};

const Side: React.FC<{ S: typeof L; era: number; m: number; flip: number }> = ({ S, era, m, flip }) => {
  const ds = [0, 0.7, 1.45, 2.4, 4, 9];
  return (
    <g>
      {ds.slice(0, -1).map((d, i) => (
        <Facade key={i} S={S} d0={d} d1={ds[i + 1]} col={PAL[era][(i + flip) % 4]} era={era} seed={i * 7 + flip * 3 + 1} floors={i < 2 ? 4 : 3} m={m} shop={i === 0} />
      ))}
    </g>
  );
};

// آخر الشارع: بيوت بعيدة وبرج غلطة
const End: React.FC<{ era: number; m: number }> = ({ era, m }) => {
  const sky = [["#e9d6b0", "#f2e3c2"], ["#e9a86a", "#f6d49a"], ["#2b3a6e", "#e98a6a"]][era];
  return (
    <g>
      <defs><linearGradient id={`r18sky${era}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
      <rect width={W} height={VY + 100} fill={`url(#r18sky${era})`} />
      {/* برج غلطة */}
      <g transform="translate(540 0)">
        <rect x={-46} y={430} width={92} height={420} fill={era === 2 ? "#c9b49a" : "#bfae92"} />
        <rect x={-46} y={430} width={30} height={420} fill="#000" opacity={0.12} />
        {[480, 560, 640, 720].map((y) => <rect key={y} x={-10} y={y} width={20} height={34} rx={10} fill="#3a3028" />)}
        <rect x={-56} y={400} width={112} height={34} fill="#a8967a" />
        {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={-50 + i * 15} y={406} width={9} height={22} rx={4} fill={era === 2 ? "#ffd890" : "#3a3028"} />)}
        <path d="M -54 400 L 0 270 L 54 400 Z" fill="#5a6470" />
        <line x1={0} y1={270} x2={0} y2={240} stroke="#5a6470" strokeWidth={4} />
        {era === 2 ? <circle cx={0} cy={417} r={70} fill="#ffcf7a" opacity={0.25} style={{ filter: "blur(16px)" }} /> : null}
      </g>
      {/* بيوت آخر الشارع */}
      <rect x={430} y={700} width={220} height={270} fill={PAL[era][2]} />
      <rect x={430} y={700} width={220} height={270} fill="#000" opacity={0.15} />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={450 + (i % 3) * 66} y={730 + Math.floor(i / 3) * 80} width={36} height={50} fill={era === 2 ? "#ffe2b0" : "#4a4038"} opacity={0.8} />)}
      {/* طيور */}
      {Array.from({ length: 4 }).map((_, i) => {
        const x = (300 + i * 140 + m * (25 + i * 6)) % 1100, y = 250 + i * 40 + Math.sin(m * 1.3 + i) * 10;
        const fl = Math.sin(m * 7 + i) * 5;
        return <path key={i} d={`M ${x - 12} ${y + fl} Q ${x - 6} ${y - 3} ${x} ${y + 1} Q ${x + 6} ${y - 3} ${x + 12} ${y + fl}`} stroke="#3a3028" strokeWidth={2.5} fill="none" />;
      })}
      {/* دخان مداخن 1926 */}
      {era === 0 ? Array.from({ length: 6 }).map((_, i) => { const ph = (m * 0.3 + i / 6) % 1; return <circle key={i} cx={300 + ph * 60} cy={560 - ph * 200} r={14 + ph * 40} fill="#8a8070" opacity={0.3 * Math.sin(ph * Math.PI)} style={{ filter: "blur(8px)" }} />; }) : null}
    </g>
  );
};

// الأرض: حجر، أو زفت، وسكة ترام 1926
const Ground: React.FC<{ era: number; m: number }> = ({ era, m }) => (
  <g>
    <polygon points={`0,1560 440,960 640,960 1080,1560 1080,1920 0,1920`} fill={era === 0 ? "#8a7a62" : era === 1 ? "#4a4642" : "#2e3236"} />
    {/* رصيف */}
    <polygon points="0,1560 440,960 470,960 120,1920 0,1920" fill={era === 2 ? "#6a6a6a" : "#a89880"} opacity={0.9} />
    <polygon points="1080,1560 640,960 610,960 960,1920 1080,1920" fill={era === 2 ? "#6a6a6a" : "#a89880"} opacity={0.9} />
    {era === 0 ? (
      <g>
        {Array.from({ length: 18 }).map((_, i) => { const y = 960 + (i * i) * 3.1; return <line key={i} x1={0} y1={y} x2={W} y2={y} stroke="#5a4a38" strokeWidth={1 + i * 0.25} opacity={0.5} />; })}
        {[-1, -0.35, 0.35, 1].map((k, i) => <line key={i} x1={VX + k * 18} y1={960} x2={VX + k * 260} y2={1920} stroke="#cfc6b4" strokeWidth={6} opacity={0.8} />)}
      </g>
    ) : era === 1 ? (
      <g>
        {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={300 + random(`pt${i}`) * 480} cy={1200 + random(`pu${i}`) * 600} rx={40 + random(`pv${i}`) * 50} ry={12} fill="#3a3632" opacity={0.7} />)}
        <path d="M 540 960 L 540 1920" stroke="#d8c060" strokeWidth={8} strokeDasharray="60 70" opacity={0.5} />
      </g>
    ) : (
      <g>
        <path d="M 540 960 L 540 1920" stroke="#fff" strokeWidth={10} strokeDasharray="80 60" opacity={0.7} />
        {/* انعكاسات النيون عالزفت المبلول */}
        {[["#ff4fa0", 300], ["#4fd0ff", 780], ["#ffd24f", 420]].map(([c, x], i) => <ellipse key={i} cx={x as number} cy={1500 + i * 60} rx={60} ry={220} fill={c as string} opacity={0.14 + 0.04 * Math.sin(m * 2 + i)} style={{ filter: "blur(20px)" }} />)}
      </g>
    )}
  </g>
);

// عمود الضو (بيتغيّر مع الزمن)
const Lamp: React.FC<{ era: number; m: number }> = ({ era, m }) => {
  const fl = era === 0 ? 0.8 + 0.2 * Math.sin(m * 11) * Math.sin(m * 4.3) : 1;
  return (
    <g>
      <rect x={905} y={era === 2 ? 760 : 820} width={14} height={900} fill="#2a2a2a" />
      {era === 0 ? (
        <g><path d="M 880 780 L 944 780 L 936 830 L 888 830 Z" fill="#ffd27a" opacity={fl} stroke="#222" strokeWidth={4} /><path d="M 874 780 L 912 750 L 950 780 Z" fill="#222" /><circle cx={912} cy={805} r={90} fill="#ffb84a" opacity={0.25 * fl} style={{ filter: "blur(24px)" }} /></g>
      ) : era === 1 ? (
        <g><path d="M 912 820 Q 912 760 840 760 L 800 760" stroke="#2a2a2a" strokeWidth={10} fill="none" /><ellipse cx={800} cy={768} rx={38} ry={12} fill="#ffa040" /><circle cx={800} cy={790} r={110} fill="#ff9a30" opacity={0.25} style={{ filter: "blur(28px)" }} /></g>
      ) : (
        <g><rect x={880} y={750} width={70} height={12} rx={6} fill="#ddd" /><rect x={884} y={760} width={62} height={5} fill="#f4fbff" /><path d="M 880 765 L 950 765 L 1000 1100 L 830 1100 Z" fill="#e8f6ff" opacity={0.07} /></g>
      )}
    </g>
  );
};

// لافتة معلّقة بوجه الكاميرا
const Sign: React.FC<{ era: number; m: number }> = ({ era, m }) => {
  const txt = ["BAKKAL", "PLAK · KASET", "KILIF · ŞARJ"][era];
  const sway = era < 2 ? Math.sin(m * 1.2) * 2 : 0;
  return (
    <g transform={`rotate(${sway} 250 1000)`}>
      <line x1={180} y1={1000} x2={330} y2={1000} stroke="#222" strokeWidth={6} />
      <line x1={200} y1={1000} x2={200} y2={1018} stroke="#222" strokeWidth={3} /><line x1={310} y1={1000} x2={310} y2={1018} stroke="#222" strokeWidth={3} />
      <rect x={170} y={1018} width={170} height={58} rx={era === 2 ? 12 : 3} fill={era === 0 ? "#2a3a2a" : era === 1 ? "#f2e6c8" : "#111"} stroke={era === 2 ? "#4fd0ff" : "#c9a04a"} strokeWidth={4} />
      <text x={255} y={1056} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={era === 0 ? 26 : 20} fill={era === 0 ? "#e9d28a" : era === 1 ? "#b8402a" : "#4fd0ff"}>{txt}</text>
      {era === 2 ? <rect x={170} y={1018} width={170} height={58} rx={12} fill="#4fd0ff" opacity={0.12} style={{ filter: "blur(10px)" }} /> : null}
    </g>
  );
};

// ناس ماشيين (لبس حسب الزمن)
const Person: React.FC<{ x: number; y: number; s: number; era: number; m: number; i: number }> = ({ x, y, s, era, m, i }) => {
  const ph = m * 5 + i * 2;
  const leg = Math.sin(ph) * 10;
  const coat = [["#2a2420", "#3a2f28", "#4a3a30", "#1f1f24"], ["#b8502a", "#2a6a8a", "#d8a03a", "#6a3a7a"], ["#1f1f1f", "#c8c8c8", "#2a4a6a", "#8a2a3a"]][era][i % 4];
  const bob = Math.abs(Math.sin(ph)) * 3;
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s})`}>
      <ellipse cx={0} cy={bob + 2} rx={26} ry={6} fill="#000" opacity={0.3} />
      <path d={`M -6 -40 L ${-8 + leg} 0`} stroke={era === 1 ? "#2a3a6a" : "#1a1a1a"} strokeWidth={era === 1 ? 14 : 10} strokeLinecap="round" />
      <path d={`M 6 -40 L ${8 - leg} 0`} stroke={era === 1 ? "#2a3a6a" : "#1a1a1a"} strokeWidth={era === 1 ? 14 : 10} strokeLinecap="round" />
      <path d={`M -20 -104 Q 0 -112 20 -104 L ${era === 0 ? 24 : 20} ${era === 0 ? -30 : -40} L ${era === 0 ? -24 : -20} ${era === 0 ? -30 : -40} Z`} fill={coat} />
      <circle cx={0} cy={-120} r={14} fill="#d8b090" />
      {era === 0 ? <g><ellipse cx={0} cy={-130} rx={22} ry={5} fill="#1a1a1a" /><rect x={-12} y={-146} width={24} height={16} rx={5} fill="#1a1a1a" /></g> : null}
      {era === 1 ? <path d="M -16 -122 Q -18 -142 0 -140 Q 18 -142 16 -122 L 18 -100 L 12 -112 L -12 -112 L -18 -100 Z" fill="#3a2418" /> : null}
      {era === 2 ? (
        <g>
          <path d="M -15 -126 Q 0 -142 15 -126 L 15 -120 L -15 -120 Z" fill="#222" />
          <rect x={-8} y={-110} width={16} height={22} rx={3} fill="#cfe8ff" />
          <circle cx={0} cy={-112} r={26} fill="#bfe0ff" opacity={0.35} style={{ filter: "blur(6px)" }} />
        </g>
      ) : null}
    </g>
  );
};
const People: React.FC<{ era: number; m: number }> = ({ era, m }) => {
  const base = [
    { d: 0.6, side: -1, sp: 0.05 }, { d: 1.6, side: -1, sp: -0.04 }, { d: 0.9, side: 1, sp: -0.05 }, { d: 2.6, side: 1, sp: 0.03 }, { d: 0.3, side: 1, sp: 0.02 },
  ];
  return (
    <g>
      {base.map((p, i) => {
        const d = Math.max(0.15, p.d + ((m * p.sp * (era === 2 ? 0.5 : 1)) % 1.2));
        const u = uOf(d);
        const S = p.side < 0 ? L : Rr;
        const s = lerpSide(S, u);
        const x = s.x + (p.side < 0 ? 1 : -1) * mix(170, 40, u);
        const y = s.bot + mix(80, 20, u);
        return <Person key={i} x={x} y={y} s={mix(2.2, 0.55, u)} era={era} m={m} i={i} />;
      })}
    </g>
  );
};

// العربيات
const Vehicles: React.FC<{ era: number; m: number }> = ({ era, m }) => {
  if (era === 0) {
    // ترام جاي من البعيد
    const k = (m * 0.06) % 1;
    const s = mix(0.35, 1.5, k * k);
    const y = mix(990, 1500, k * k);
    const horse = 0.45 + m * 0.012;
    const hs = mix(0.5, 1.5, horse);
    return (
      <g>
        <g transform={`translate(${VX + 70 * s} ${y}) scale(${s})`}>
          <rect x={-120} y={-260} width={240} height={250} rx={18} fill="#9a2a22" />
          <rect x={-120} y={-150} width={240} height={30} fill="#e9d6a8" />
          <rect x={-100} y={-240} width={200} height={80} rx={8} fill="#3a3a30" />
          <rect x={-96} y={-236} width={92} height={72} fill="#d8c080" opacity={0.6} />
          <rect x={4} y={-236} width={92} height={72} fill="#d8c080" opacity={0.6} />
          <circle cx={0} cy={-60} r={16} fill="#ffe08a" />
          <text x={0} y={-128} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill="#7a2a22">TAKSİM</text>
          <line x1={0} y1={-260} x2={40} y2={-380} stroke="#333" strokeWidth={5} />
          <rect x={-110} y={-14} width={220} height={14} fill="#222" />
        </g>
        <g transform={`translate(${mix(560, 700, horse)} ${mix(1120, 1320, horse)}) scale(${hs})`}>
          <rect x={-10} y={-80} width={110} height={60} fill="#5a3a22" />
          <circle cx={10} cy={-10} r={24} fill="none" stroke="#3a2414" strokeWidth={6} /><circle cx={80} cy={-10} r={24} fill="none" stroke="#3a2414" strokeWidth={6} />
          {[[-95, 0], [-80, 1], [-40, 1], [-25, 0]].map(([x, ph], i) => <line key={i} x1={x} y1={-62} x2={x + Math.sin(m * 8 + ph * Math.PI) * 9} y2={-8} stroke="#4a3020" strokeWidth={9} strokeLinecap="round" />)}
          <ellipse cx={-60} cy={-78} rx={50} ry={24} fill="#6a4a30" />
          <path d="M -100 -84 Q -118 -120 -128 -138 L -146 -132 Q -150 -122 -140 -116 L -126 -112 Q -118 -96 -96 -70 Z" fill="#6a4a30" />
          <path d="M -118 -134 Q -104 -118 -100 -96" stroke="#2a1a10" strokeWidth={6} fill="none" />
          <path d={`M -10 -84 Q ${0 + Math.sin(m * 3) * 4} -70 -4 -50`} stroke="#2a1a10" strokeWidth={6} fill="none" />
          <line x1={-14} y1={-74} x2={-10} y2={-60} stroke="#3a2414" strokeWidth={4} />
          </g>
      </g>
    );
  }
  if (era === 1) {
    const k = (m * 0.07) % 1;
    const s = mix(0.3, 1.4, k * k), y = mix(985, 1560, k * k);
    return (
      <g>
        {/* موراد 124 صافّة يسار (من ورا) */}
        <g transform="translate(270 1500) scale(1.25)">
          <rect x={-120} y={-110} width={240} height={90} rx={14} fill="#e8e0c8" />
          <path d="M -90 -110 L -70 -170 L 70 -170 L 90 -110 Z" fill="#d8d0b8" />
          <path d="M -76 -114 L -60 -162 L 60 -162 L 76 -114 Z" fill="#3a4a5a" />
          <rect x={-110} y={-70} width={40} height={18} fill="#c8352c" /><rect x={70} y={-70} width={40} height={18} fill="#c8352c" />
          <rect x={-36} y={-66} width={72} height={20} fill="#fff" stroke="#222" strokeWidth={2} />
          <text x={0} y={-50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={13} fill="#222">34 AB 76</text>
          <rect x={-110} y={-24} width={40} height={30} rx={6} fill="#1a1a1a" /><rect x={70} y={-24} width={40} height={30} rx={6} fill="#1a1a1a" />
        </g>
        {/* دولموش أصفر جاي */}
        <g transform={`translate(${VX + 90 * s} ${y}) scale(${s})`}>
          <rect x={-130} y={-120} width={260} height={100} rx={20} fill="#e8b82a" />
          <path d="M -100 -120 L -80 -190 L 80 -190 L 100 -120 Z" fill="#e8b82a" />
          <path d="M -86 -124 L -70 -182 L 70 -182 L 86 -124 Z" fill="#2a3a4a" />
          <rect x={-40} y={-214} width={80} height={24} rx={4} fill="#fff" /><text x={0} y={-196} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={15} fill="#222">DOLMUŞ</text>
          <circle cx={-94} cy={-70} r={16} fill="#fff6c0" /><circle cx={94} cy={-70} r={16} fill="#fff6c0" />
          <rect x={-60} y={-80} width={120} height={30} fill="#bfa020" />
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={-56 + i * 20} y={-78} width={8} height={26} fill="#8a7010" />)}
          <rect x={-130} y={-30} width={260} height={16} rx={6} fill="#ccc" />
        </g>
      </g>
    );
  }
  // 2026: سكوتر ماشي وسيارة كهربا
  const k = (m * 0.18) % 1;
  return (
    <g>
      <g transform={`translate(${mix(120, 980, k)} ${mix(1650, 1180, k)}) scale(${mix(1.4, 0.7, k)})`}>
        <line x1={-40} y1={0} x2={40} y2={0} stroke="#333" strokeWidth={8} /><line x1={30} y1={0} x2={44} y2={-90} stroke="#333" strokeWidth={6} />
        <circle cx={-40} cy={6} r={12} fill="#111" /><circle cx={40} cy={6} r={12} fill="#111" />
        <rect x={-14} y={-120} width={30} height={70} rx={10} fill="#2a2a2a" /><circle cx={2} cy={-134} r={14} fill="#d8b090" /><path d="M -14 -140 Q 2 -156 18 -140 Z" fill="#e8e8e8" />
        <rect x={0} y={-60} width={10} height={60} fill="#1a1a1a" />
      </g>
      <g transform="translate(800 1480) scale(1.2)">
        <path d="M -150 -30 Q -150 -90 -100 -110 L 100 -110 Q 150 -90 150 -30 Z" fill="#dfe4ea" />
        <path d="M -100 -110 Q -60 -170 0 -170 Q 60 -170 100 -110 Z" fill="#2a3440" />
        <rect x={-140} y={-80} width={280} height={8} fill="#ff3040" opacity={0.95} />
        <rect x={-140} y={-80} width={280} height={8} fill="#ff3040" opacity={0.5} style={{ filter: "blur(8px)" }} />
        <rect x={-130} y={-30} width={50} height={36} rx={8} fill="#111" /><rect x={80} y={-30} width={50} height={36} rx={8} fill="#111" />
      </g>
    </g>
  );
};

// تدريج اللون حسب الزمن
const GRADE = ["sepia(0.85) contrast(1.06) brightness(0.96)", "sepia(0.28) saturate(0.85) contrast(0.92) brightness(1.04) hue-rotate(-8deg)", "saturate(1.12) contrast(1.06)"];

export const Street: React.FC<{ t: number; era: number }> = ({ t, era }) => {
  const m = t;
  return (
    <AbsoluteFill style={{ background: "#000", filter: GRADE[era] }}>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`r18oil${era}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed={3 + era} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <g filter={`url(#r18oil${era})`}>
          <End era={era} m={m} />
          <Ground era={era} m={m} />
          <Side S={Rr} era={era} m={m} flip={1} />
          <Side S={L} era={era} m={m} flip={0} />
          {era === 1 ? <path d={`M 120 620 Q 540 ${700 + Math.sin(m) * 6} 960 620`} stroke="#ddd" strokeWidth={2} fill="none" /> : null}
          {era === 1 ? ["#c33", "#36c", "#eee", "#e9b10e", "#2a8a4a", "#eee"].map((c, i) => <rect key={i} x={230 + i * 110} y={650 + Math.sin(i * 0.9) * 18 + Math.sin(m * 1.5 + i) * 3} width={36} height={52} fill={c} transform={`rotate(${Math.sin(m * 1.5 + i) * 4} ${248 + i * 110} 650)`} />) : null}
          <Vehicles era={era} m={m} />
          <People era={era} m={m} />
          <Lamp era={era} m={m} />
          <Sign era={era} m={m} />
        </g>
        {era === 0 ? <rect width={W} height={HH} fill="#000" opacity={0.05 + 0.05 * Math.abs(Math.sin(m * 23))} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
