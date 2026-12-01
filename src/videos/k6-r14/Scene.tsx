// YouTube Okulu · ريل-14 «Kestaneci» · المشهد كله بالكود (بلا صور)
// نسختين: Cheap = اللي بيطلع من «kestaneci videosu yap» لحاله، وScene = نفس الطلب مع 4 ملاحظات مخرج.
// الطبقات (0..1): light = الضو من الكوز بس، smoke = دخان لعند الكاميرا، snow = تلج ورا بس، life = كل شي بيتنفّس.
import React from "react";
import { AbsoluteFill, random } from "remotion";

export type L4 = { light: number; smoke: number; snow: number; life: number };
export const FULL: L4 = { light: 1, smoke: 1, snow: 1, life: 1 };
export const BASE: L4 = { light: 0, smoke: 0, snow: 0, life: 0 };

const W = 1080, HH = 1920;
const HOR = 1150; // خط الأفق
const VX = 540;
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const lerpC = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join(",")})`;
};

// ── مدينة بعيدة: قباب ومآذن (هوية إسطنبول) فوق المظلة
const Skyline: React.FC<{ k: number }> = ({ k }) => {
  const c = lerpC("#5a6f9c", "#26335e", k);
  const minaret = (x: number, top: number, w = 14) => (
    <g key={x}>
      <rect x={x - w / 2} y={top} width={w} height={760 - top} fill={c} />
      <rect x={x - w / 2 - 4} y={top + 70} width={w + 8} height={6} fill={c} />
      <rect x={x - w / 2 - 4} y={top + 150} width={w + 8} height={6} fill={c} />
      <path d={`M ${x - w / 2} ${top} L ${x} ${top - 46} L ${x + w / 2} ${top} Z`} fill={c} />
    </g>
  );
  return (
    <g style={{ filter: "blur(2.5px)" }}>
      <path d={`M 250 760 L 250 640 Q 330 560 410 640 L 410 600 Q 540 470 670 600 L 670 640 Q 750 560 830 640 L 830 760 Z`} fill={c} />
      <ellipse cx={540} cy={600} rx={130} ry={14} fill={c} />
      <path d={`M 455 640 Q 500 600 545 640 Z M 560 640 Q 605 600 650 640 Z`} fill={lerpC("#6c80aa", "#2e3c6a", k)} />
      {minaret(300, 430)}
      {minaret(780, 430)}
      {minaret(225, 500, 12)}
      {minaret(860, 500, 12)}
      <rect x={530} y={455} width={20} height={20} fill={c} />
      <path d="M 540 440 L 545 455 L 535 455 Z" fill={c} />
    </g>
  );
};

// ── بيوت خشب إسطنبولية بالجنبين (بأفق مشترك)، والشبابيك بتضوي
const Houses: React.FC<{ k: number; m: number; life: number }> = ({ k, m, life }) => {
  const wall = (i: number) => lerpC(["#6f5c55", "#596b78", "#7a6a52", "#5f5268"][i % 4], ["#2b2228", "#1f2633", "#2e261f", "#251f2c"][i % 4], k);
  const side = (dir: 1 | -1) => {
    const out: React.ReactNode[] = [];
    // 3 بيوت بكل جنب، كل واحد أبعد
    const xs = [0, 210, 330, 400];
    for (let i = 0; i < 3; i++) {
      const x0 = xs[i], x1 = xs[i + 1];
      const p = (x: number) => (dir === 1 ? x : W - x);
      const topY = (x: number) => mix(140 + i * 90, HOR - 520, x / 420) - (i === 0 ? 0 : 20);
      const botY = (x: number) => mix(1330, HOR, x / 420);
      const pts = [[x0, topY(x0)], [x1, topY(x1)], [x1, botY(x1)], [x0, botY(x0)]].map(([x, y]) => `${p(x)},${y}`).join(" ");
      out.push(<polygon key={`w${dir}${i}`} points={pts} fill={wall(i + (dir === 1 ? 0 : 1))} />);
      // ألواح خشب أفقية
      for (let j = 1; j < 9; j++) {
        const yy0 = mix(topY(x0), botY(x0), j / 9), yy1 = mix(topY(x1), botY(x1), j / 9);
        out.push(<line key={`b${dir}${i}${j}`} x1={p(x0)} y1={yy0} x2={p(x1)} y2={yy1} stroke="#000" strokeOpacity={0.12} strokeWidth={2} />);
      }
      // شبابيك: صفين
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const a = x0 + (x1 - x0) * (0.18 + c * 0.42), b = a + (x1 - x0) * 0.26;
          const v0 = 0.16 + r * 0.32, v1 = v0 + 0.17;
          const q = [[a, mix(topY(a), botY(a), v0)], [b, mix(topY(b), botY(b), v0)], [b, mix(topY(b), botY(b), v1)], [a, mix(topY(a), botY(a), v1)]];
          const seed = dir * 100 + i * 10 + r * 3 + c;
          const lit = random(`win${seed}`) > 0.35;
          const fl = lit ? 0.82 + 0.18 * Math.sin(m * (1.1 + random(`wf${seed}`) * 2) + seed) * life : 0;
          const col = lit ? lerpC("#c9c2a8", "#ffbe62", k) : lerpC("#8792a6", "#141a2a", k);
          out.push(<polygon key={`g${dir}${i}${r}${c}`} points={q.map(([x, y]) => `${p(x)},${y}`).join(" ")} fill={col} opacity={lit ? mix(1, fl, k) : 1} stroke="#1a120e" strokeWidth={3} />);
          if (lit && k > 0) {
            const cx = p((a + b) / 2), cy = (q[0][1] + q[3][1]) / 2;
            out.push(<ellipse key={`h${dir}${i}${r}${c}`} cx={cx} cy={cy} rx={(b - a) * 0.9} ry={(q[3][1] - q[0][1]) * 0.9} fill="#ffb04a" opacity={0.28 * k * fl} style={{ filter: "blur(14px)" }} />);
          }
        }
      }
      // شرفة خشب بارزة (cumba) بالبيت الأول
      if (i === 0) {
        const a = 40, b = 180, yA = mix(topY(a), botY(a), 0.55), yB = mix(topY(b), botY(b), 0.55);
        out.push(<polygon key={`cu${dir}`} points={[[a, yA - 10], [b + 30, yB - 10], [b + 30, yB + 120], [a, yA + 150]].map(([x, y]) => `${p(x)},${y}`).join(" ")} fill={lerpC("#7d5d44", "#2a1c14", k)} stroke="#120c08" strokeWidth={3} />);
      }
    }
    return out;
  };
  return <g style={{ filter: "blur(1.2px)" }}>{side(1)}{side(-1)}</g>;
};

// ── شارع حجارة مبلول بانعكاسات
const Street: React.FC<{ k: number; m: number }> = ({ k, m }) => {
  const out: React.ReactNode[] = [];
  let y = HOR;
  let row = 0;
  while (y < HH) {
    const d = (y - HOR) / (HH - HOR);
    const h = 6 + d * 70;
    const sw = 30 + d * 200;
    const off = row % 2 ? sw / 2 : 0;
    const half = 60 + d * 1200;
    for (let x = VX - half - off; x < VX + half; x += sw) {
      const seed = `st${row}_${Math.round(x)}`;
      const g = random(seed);
      const base = lerpC(g > 0.5 ? "#8a8c92" : "#7c7f88", g > 0.5 ? "#1a1c24" : "#15171e", k);
      out.push(<rect key={seed} x={x + 2} y={y + 1} width={sw - 4} height={h - 2} rx={Math.min(10, h / 3)} fill={base} />);
      // لمعة مي عالحجر (بتلمع أكتر قرب العربية)
      if (k > 0) {
        const near = Math.exp(-(((x + sw / 2 - VX) / 380) ** 2)) * cl(d * 2.2, 0, 1);
        out.push(<rect key={seed + "h"} x={x + sw * 0.18} y={y + 2} width={sw * 0.64} height={Math.max(2, h * 0.16)} rx={3} fill="#ffb25a" opacity={k * near * (0.35 + 0.25 * g)} />);
        out.push(<rect key={seed + "b"} x={x + sw * 0.25} y={y + 2} width={sw * 0.4} height={Math.max(1.5, h * 0.1)} rx={2} fill="#9fb8ff" opacity={k * (1 - near) * 0.18 * g} />);
      }
    }
    y += h;
    row++;
  }
  return (
    <g>
      <rect x={0} y={HOR} width={W} height={HH - HOR} fill={lerpC("#5d6068", "#0c0d12", k)} />
      {out}
      {/* انعكاس العربية والكوز بالمي (خطوط عمودية) */}
      {k > 0 ? (
        <g style={{ filter: "blur(16px)" }} opacity={k}>
          <rect x={330} y={1620} width={420} height={260} fill="#7a0f12" opacity={0.55} />
          <rect x={470} y={1620} width={140} height={300} fill="#ff8a2a" opacity={0.55 + 0.1 * Math.sin(m * 7)} />
          <rect x={200} y={1650} width={60} height={240} fill="#ffb060" opacity={0.18} />
          <rect x={830} y={1650} width={50} height={240} fill="#ffb060" opacity={0.15} />
        </g>
      ) : null}
    </g>
  );
};

// ── تلج ورا العربية بس (بيتحدّد بمستطيل المظلة والصندوق)
const Snow: React.FC<{ o: number; m: number }> = ({ o, m }) => {
  if (o <= 0) return null;
  const flakes: React.ReactNode[] = [];
  for (let i = 0; i < 420; i++) {
    const z = random(`sz${i}`);
    const r = 1.4 + z * 4.2;
    const sp = 40 + z * 110;
    const x0 = random(`sx${i}`) * (W + 200) - 100;
    const y = ((random(`sy${i}`) * 1500 + m * sp) % 1500) - 60;
    const x = x0 + Math.sin(m * (0.6 + z) + i) * (10 + z * 22);
    if (y > HOR + 40) continue;
    flakes.push(<circle key={i} cx={x} cy={y} r={r} fill="#eef3ff" opacity={o * (0.45 + z * 0.5)} style={z > 0.75 ? { filter: "blur(1.5px)" } : undefined} />);
  }
  return <g>{flakes}</g>;
};

// ── البيّاع: بيتنفّس، وإيده بتقلّب الكستنا
const Vendor: React.FC<{ k: number; m: number; life: number }> = ({ k, m, life }) => {
  const br = 1 + 0.012 * Math.sin(m * 1.7) * life;
  const turn = life * Math.max(0, Math.sin(m * 1.2)) ** 3;
  const coat = lerpC("#4a3a33", "#1c1512", k);
  const skin = lerpC("#c9977a", "#5a3326", k);
  const rim = "#ffae55";
  return (
    <g transform={`translate(650 1000) scale(1 ${br}) translate(-650 -1000)`}>
      {/* الجسم */}
      <path d="M 560 1150 L 570 1040 Q 580 990 650 980 Q 720 990 732 1040 L 742 1150 Z" fill={coat} />
      {/* شال */}
      <path d="M 605 995 Q 650 1020 698 995 L 702 1020 Q 650 1046 600 1020 Z" fill={lerpC("#8d3a2c", "#4a1510", k)} />
      {/* الراس */}
      <ellipse cx={650} cy={945} rx={38} ry={45} fill={skin} />
      <path d="M 612 950 Q 650 990 688 950 L 688 965 Q 650 1000 612 965 Z" fill={lerpC("#5a4a40", "#1a1210", k)} opacity={0.85} />
      {/* كاسكيت */}
      <path d="M 608 925 Q 610 880 652 878 Q 694 880 694 922 Q 652 912 608 925 Z" fill={lerpC("#3d3d44", "#121216", k)} />
      <path d="M 600 925 Q 650 908 708 928 Q 690 938 650 934 Q 612 936 600 925 Z" fill={lerpC("#2e2e34", "#0d0d10", k)} />
      {/* عيون نص مسكّرة */}
      <path d="M 630 945 q 7 4 14 0 M 657 945 q 7 4 14 0" stroke="#2a1a14" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* ضو الكوز من تحت عالوجه والإيدين */}
      {k > 0 ? (
        <g opacity={k}>
          <path d="M 616 958 Q 650 1000 684 958 Q 650 985 616 958 Z" fill={rim} opacity={0.85} style={{ filter: "blur(4px)" }} />
          <path d="M 572 1060 Q 650 1040 730 1060 L 735 1100 Q 650 1080 566 1100 Z" fill={rim} opacity={0.5} style={{ filter: "blur(10px)" }} />
        </g>
      ) : null}
      {/* الإيد بالملقط */}
      <g transform={`rotate(${-8 + turn * 16} 600 1060)`}>
        <path d="M 600 1050 Q 560 1080 520 1100" stroke={coat} strokeWidth={30} strokeLinecap="round" fill="none" />
        <circle cx={518} cy={1102} r={15} fill={skin} />
        <path d="M 512 1108 L 470 1128 M 520 1112 L 480 1134" stroke="#9aa0a8" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ── قطة شارع إسطنبولية عم تتدفّى جنب العجلة
const Cat: React.FC<{ k: number; m: number; life: number }> = ({ k, m, life }) => {
  const tail = Math.sin(m * 1.3) * 14 * life;
  const ear = life * (Math.sin(m * 0.7) > 0.96 ? 1 : 0);
  const fur = lerpC("#c98a4b", "#7a4a26", k);
  const br = 1 + 0.02 * Math.sin(m * 2.2) * life;
  return (
    <g transform={`translate(180 1600)`}>
      <ellipse cx={20} cy={22} rx={86} ry={12} fill="#000" opacity={0.35} />
      <g transform={`scale(1 ${br})`} style={{ transformOrigin: "0 20px" }}>
        <path d="M -30 20 Q -50 -40 0 -60 Q 40 -60 50 -10 Q 55 18 30 20 Z" fill={fur} />
        <path d={`M 40 15 Q 90 10 ${100 + tail} ${-10 + tail * 0.4}`} stroke={fur} strokeWidth={13} strokeLinecap="round" fill="none" />
        <circle cx={-5} cy={-78} r={30} fill={fur} />
        <path d={`M -30 -95 L -28 ${-128 + ear * 6} L -10 -104 Z M 20 -95 L 18 ${-128 + ear * 6} L 2 -104 Z`} fill={fur} />
        <path d="M -18 -78 q 5 3 9 0 M 2 -78 q 5 3 9 0" stroke="#1a0f08" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </g>
      {k > 0 ? <path d="M 40 -60 Q 60 -10 45 18" stroke="#ffae55" strokeWidth={12} fill="none" opacity={0.85 * k} style={{ filter: "blur(3px)" }} /> : null}
    </g>
  );
};

// ── العربية الحمرا: مظلة، صندوق زجاج، صينية كستنا فوق الكوز، عجلات
const Cart: React.FC<{ k: number; m: number; life: number; flick: number }> = ({ k, m, life, flick }) => {
  const red = lerpC("#c4262a", "#6e0d10", k);
  const redD = lerpC("#9d1b1f", "#3f0608", k);
  const brass = lerpC("#d9b46a", "#8a5f24", k);
  const cream = lerpC("#f1e3c4", "#c9a877", k);
  const sway = Math.sin(m * 0.9) * 3 * life;
  const nuts: React.ReactNode[] = [];
  for (let i = 0; i < 46; i++) {
    const row = i % 3, col = Math.floor(i / 3);
    const x = 360 + col * 25 + row * 10 + random(`nx${i}`) * 8;
    const y = 1108 - row * 12 + random(`ny${i}`) * 6;
    const hot = k * (0.5 + 0.5 * Math.sin(m * 3 + i)) * life + k * (1 - life) * 0.6;
    nuts.push(
      <g key={i}>
        <ellipse cx={x} cy={y} rx={14} ry={10} fill={lerpC("#7a4a2a", "#3a1a0c", k)} />
        <path d={`M ${x - 7} ${y - 3} q 7 -5 14 0`} stroke={lerpC("#e9d2a8", "#ffd08a", k)} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {hot > 0.05 ? <ellipse cx={x} cy={y + 6} rx={12} ry={4} fill="#ff7a1a" opacity={hot * 0.6} /> : null}
      </g>,
    );
  }
  // سكالوب المظلة
  const scal: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = 230 + i * 62;
    scal.push(`Q ${a + 31} ${905 + sway * 0.3} ${a + 62} 880`);
  }
  return (
    <g>
      {/* ظل تحت العربية */}
      <ellipse cx={540} cy={1612} rx={330} ry={26} fill="#000" opacity={0.5} />
      {/* العمود */}
      <rect x={533} y={860} width={14} height={300} fill={brass} />
      {/* المظلة */}
      <g transform={`rotate(${sway * 0.25} 540 880)`}>
        <path d={`M 230 880 Q 300 735 540 700 Q 780 735 850 880 ${""}`} fill={red} />
        <path d={`M 230 880 ${scal.join(" ")} L 850 880 Z`} fill={redD} />
        {[300, 420, 540, 660, 780].map((x) => <path key={x} d={`M ${x} 880 Q ${mix(x, 540, 0.6)} 760 540 702`} stroke={redD} strokeWidth={6} fill="none" opacity={0.7} />)}
        <circle cx={540} cy={698} r={12} fill={brass} />
        {/* ضو الكوز تحت المظلة */}
        {k > 0 ? <path d="M 250 880 Q 540 820 830 880 L 830 900 Q 540 850 250 900 Z" fill="#ff9a3c" opacity={0.9 * k * flick} style={{ filter: "blur(10px)" }} /> : null}
      </g>
      {/* الصندوق: إطار نحاس */}
      <rect x={330} y={960} width={420} height={190} fill={lerpC("#a9c3d6", "#1a2430", k)} opacity={0.35} />
      {/* الصينية والكستنا */}
      <rect x={340} y={1112} width={400} height={20} rx={4} fill={lerpC("#8c8f96", "#2a2c30", k)} />
      {nuts}
      {/* شبك الكوز */}
      <rect x={350} y={1134} width={380} height={30} fill="#120a06" />
      {Array.from({ length: 16 }).map((_, i) => {
        const g = k * flick * (0.7 + 0.3 * Math.sin(m * 9 + i * 1.7) * life);
        return <rect key={i} x={356 + i * 23.5} y={1138} width={15} height={22} rx={3} fill={lerpC("#4a2a1a", "#ff6a10", g)} />;
      })}
      {[330, 540, 750].map((x) => <rect key={x} x={x - 6} y={955} width={12} height={200} fill={brass} />)}
      <rect x={322} y={950} width={436} height={14} rx={4} fill={brass} />
      {/* لمعة زجاج */}
      <path d="M 360 970 L 410 970 L 360 1100 Z" fill="#fff" opacity={mix(0.12, 0.08, k)} />
      {/* الجسم */}
      <rect x={300} y={1160} width={480} height={310} rx={10} fill={red} />
      <rect x={300} y={1160} width={480} height={310} rx={10} fill="url(#bodyShade)" />
      <rect x={322} y={1182} width={436} height={266} rx={8} fill="none" stroke={brass} strokeWidth={6} />
      <rect x={300} y={1160} width={480} height={22} fill={brass} />
      <text x={540} y={1318} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight={700} fontSize={84} letterSpacing={6} fill={cream}>KESTANE</text>
      <text x={540} y={1396} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fontSize={44} fill={cream} opacity={0.85}>sıcak · közde</text>
      {/* ضو الكوز عالجسم من فوق */}
      {k > 0 ? <rect x={300} y={1160} width={480} height={120} fill="#ff8c32" opacity={0.28 * k * flick} style={{ filter: "blur(18px)" }} /> : null}
      {/* مقبض */}
      <path d="M 780 1250 L 880 1220" stroke={brass} strokeWidth={14} strokeLinecap="round" />
      {/* العجلات */}
      {[370, 710].map((cx) => (
        <g key={cx} transform={`rotate(${0} ${cx} 1500)`}>
          <circle cx={cx} cy={1500} r={110} fill="none" stroke={cream} strokeWidth={16} />
          <circle cx={cx} cy={1500} r={100} fill="none" stroke={lerpC("#6a5a40", "#2a2014", k)} strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={cx} y1={1500} x2={cx + Math.cos(a) * 100} y2={1500 + Math.sin(a) * 100} stroke={cream} strokeWidth={6} />;
          })}
          <circle cx={cx} cy={1500} r={18} fill={brass} />
        </g>
      ))}
    </g>
  );
};

// ── الدخان: بيطلع من الكوز، بيكبر، وبعض الغيمات بتجي عالكاميرا
const Smoke: React.FC<{ o: number; m: number; k: number }> = ({ o, m, k }) => {
  if (o <= 0) return null;
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const life = 5.5;
    const ph = ((m + random(`ph${i}`) * life) % life) / life; // 0..1
    const x = 540 + (random(`px${i}`) - 0.5) * 160 + Math.sin(m * 0.8 + i) * 40 + ph * (0.35 + random(`dx${i}`)) * 520;
    const y = 1120 - ph * 900;
    const r = 24 + ph * 170;
    const a = Math.sin(ph * Math.PI) ** 1.5 * 0.24 * o;
    const warm = 1 - cl(ph * 2.2, 0, 1);
    puffs.push(<circle key={i} cx={x} cy={y} r={r} fill={lerpC("#c9d2e6", "#ffb878", warm * k)} opacity={a} />);
  }
  // غيمات قريبة بتمرق قدّام الكاميرا
  const near: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const per = 7;
    const ph = ((m + i * 2.4) % per) / per;
    const x = -300 + ph * 1700;
    const y = 900 + i * 260 + Math.sin(m * 0.5 + i) * 60;
    near.push(<ellipse key={i} cx={x} cy={y} rx={420} ry={190} fill="#dfe4f0" opacity={Math.sin(ph * Math.PI) * 0.16 * o} />);
  }
  return (
    <svg width={W} height={HH} style={{ position: "absolute", inset: 0 }}>
      <filter id="wisp" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="3" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="140" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation="14" />
      </filter>
      <g filter="url(#wisp)">{puffs}</g>
      <g style={{ filter: "blur(60px)" }}>{near}</g>
    </svg>
  );
};

// ── المشهد الكامل
export const Scene: React.FC<{ t: number; L: L4; freezeAt?: number }> = ({ t, L, freezeAt = 2.0 }) => {
  // life = 0 → كل شي متجمّد عند لحظة وحدة. life = 1 → الوقت الحقيقي
  const m = L.life >= 0.5 ? t : freezeAt;
  const k = L.light;
  const flick = 0.85 + 0.15 * Math.sin(m * 11) * Math.sin(m * 3.3 + 1) * (L.life >= 0.5 ? 1 : 0);
  const sky0 = lerpC("#9fb4d4", "#0a1028", k), sky1 = lerpC("#c7d3e4", "#1e2a50", k);
  // بُقع ضو بعيدة (bokeh)
  const bokeh: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const x = random(`bx${i}`) * W, y = 980 + random(`by${i}`) * 160;
    const tw = 0.6 + 0.4 * Math.sin(m * (0.8 + random(`bt${i}`)) + i) * (L.life >= 0.5 ? 1 : 0.3);
    bokeh.push(<circle key={i} cx={x} cy={y} r={10 + random(`br${i}`) * 18} fill={i % 3 ? "#ffcf86" : "#ffe9c4"} opacity={k * 0.55 * tw} />);
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky0} />
            <stop offset="1" stopColor={sky1} />
          </linearGradient>
          <filter id="oil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="cloud" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.009" numOctaves="4" seed="11" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.8  0 0 0 0 0.95  0 0 0 1.6 -0.75" />
          </filter>
          <linearGradient id="bodyShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></linearGradient>
          <radialGradient id="moonGlow"><stop offset="0" stopColor="#dfe8ff" stopOpacity={0.5} /><stop offset="1" stopColor="#dfe8ff" stopOpacity={0} /></radialGradient>
        </defs>
        <g filter="url(#oil)">
        <rect x={0} y={0} width={W} height={HOR} fill="url(#sky)" />
        {k > 0 ? <circle cx={860} cy={250} r={200} fill="url(#moonGlow)" opacity={k * 0.6} /> : null}
        <g transform={`translate(${-80 + (L.life >= 0.5 ? m * 6 : 0)} 0)`} opacity={mix(0.35, 0.55, k)}><rect x={0} y={0} width={1300} height={760} filter="url(#cloud)" /></g>
        <Skyline k={k} />
        {/* ضباب بعيد */}
        <g style={{ filter: "blur(40px)" }} opacity={0.5}>
          <rect x={-200 + Math.sin(m * 0.15) * 60} y={680} width={1500} height={120} fill={lerpC("#c9d4e6", "#3a4a78", k)} />
        </g>
        <g style={{ filter: "blur(8px)" }}>{bokeh}</g>
        <Houses k={k} m={m} life={L.life >= 0.5 ? 1 : 0} />
        <Snow o={L.snow} m={m} />
        <Street k={k} m={m} />
        <Vendor k={k} m={m} life={L.life >= 0.5 ? 1 : 0} />
        <Cart k={k} m={m} life={L.life >= 0.5 ? 1 : 0} flick={flick} />
        <Cat k={k} m={m} life={L.life >= 0.5 ? 1 : 0} />
        </g>
      </svg>
      {/* ملمس قماش اللوحة (ثابت) */}
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.32 }}>
        <filter id="canvasTex"><feTurbulence type="fractalNoise" baseFrequency="0.55 0.9" numOctaves="2" seed="5" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={HH} filter="url(#canvasTex)" />
      </svg>
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", opacity: 0.35 }}>
        <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.045" numOctaves="3" seed="9" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={HH} filter="url(#brush)" />
      </svg>
      {/* الضو الدافي من الكوز (مصدر واحد) */}
      {k > 0 ? (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 520px 640px at 540px 1150px, rgba(255,140,50,${0.62 * k * flick}) 0%, rgba(255,110,30,${0.16 * k}) 45%, rgba(0,0,0,0) 75%)`, mixBlendMode: "screen" }} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 1300px at 540px 1100px, rgba(0,0,0,0) 40%, rgba(2,4,14,${0.6 * k}) 100%)` }} />
        </>
      ) : null}
      <Smoke o={L.smoke} m={m} k={k} />
    </AbsoluteFill>
  );
};

// ── النسخة الرخيصة: اللي بيطلع من «kestaneci videosu yap» لحاله
export const Cheap: React.FC<{ t: number }> = ({ t }) => {
  const slide = ((t * 120) % 1400) - 300; // كتابة بتمشي خطي وبتعيد
  return (
    <AbsoluteFill style={{ background: "#7ec8f0", overflow: "hidden" }}>
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0 }}>
        <circle cx={850} cy={330} r={110} fill="#ffe14d" />
        <rect x={0} y={1250} width={W} height={670} fill="#9a9a9a" />
        <rect x={0} y={1240} width={W} height={14} fill="#666" />
        {/* عربية مستطيلات */}
        <polygon points="300,820 780,820 540,640" fill="#e02424" />
        <rect x={340} y={820} width={400} height={240} fill="#c8e6ff" stroke="#333" strokeWidth={4} />
        <rect x={320} y={1060} width={440} height={260} fill="#d33" stroke="#333" strokeWidth={4} />
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={380 + i * 36} cy={1030} r={16} fill="#8b4513" />)}
        <circle cx={400} cy={1340} r={60} fill="#333" />
        <circle cx={680} cy={1340} r={60} fill="#333" />
        {/* شخص عصاية */}
        <circle cx={860} cy={930} r={40} fill="#ffcc99" stroke="#333" strokeWidth={4} />
        <line x1={860} y1={970} x2={860} y2={1130} stroke="#333" strokeWidth={8} />
        <line x1={860} y1={1010} x2={800} y2={1070} stroke="#333" strokeWidth={8} />
        <line x1={860} y1={1010} x2={920} y2={1070} stroke="#333" strokeWidth={8} />
        <line x1={860} y1={1130} x2={820} y2={1230} stroke="#333" strokeWidth={8} />
        <line x1={860} y1={1130} x2={900} y2={1230} stroke="#333" strokeWidth={8} />
        <circle cx={848} cy={925} r={4} fill="#333" />
        <circle cx={872} cy={925} r={4} fill="#333" />
        <path d="M 845 945 Q 860 958 875 945" stroke="#333" strokeWidth={3} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: 500, top: 940, fontSize: 90 }}>🔥</div>
      <div style={{ position: "absolute", left: 120, top: 560, fontSize: 70 }}>❄️</div>
      <div style={{ position: "absolute", left: 160, top: 1450, fontSize: 70 }}>❄️</div>
      <div style={{ position: "absolute", left: slide, top: 1220, fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 110, color: "#ffeb3b", WebkitTextStroke: "5px #000", whiteSpace: "nowrap" }}>KESTANE!!!</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center", fontFamily: "Comic Sans MS, Arial", fontSize: 64, color: "#fff", WebkitTextStroke: "3px #333" }}>Sıcak Kestane 🌰</div>
    </AbsoluteFill>
  );
};
