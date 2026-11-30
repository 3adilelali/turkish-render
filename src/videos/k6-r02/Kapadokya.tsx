// مشهد كبادوكيا بالكود بنسختين: «tek satır» (اللي بيطلّعه طلب عادي) و«sistem» (بمهاراتنا).
// كل عنصر إله نسخة ضعيفة ونسخة قوية، والقيمة 0→1 بتبدّل بينهم (sky, sun, fire, balloons).
import React from "react";
import { random } from "remotion";

const VW = 900, VH = 1200, HOR = 790;
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type Q = { sky: number; sun: number; fire: number; balloons: number };
export const CHEAP: Q = { sky: 0, sun: 0, fire: 0, balloons: 0 };
export const PRO: Q = { sky: 1, sun: 1, fire: 1, balloons: 1 };

// ── ضجيج ناعم للرجفة
const nz = (t: number, seed: number) => Math.sin(t * 7.3 + seed) * 0.5 + Math.sin(t * 13.1 + seed * 2.1) * 0.3 + Math.sin(t * 23.7 + seed * 3.7) * 0.2;

// ═════ البالون القوي ═════
const hw = (y: number) => (y < 10 ? 84 * Math.sqrt(cl(1 - ((y + 20) / 80) ** 2, 0, 1)) : 77.9 + (18 - 77.9) * ((y - 10) / 80));
const YS = Array.from({ length: 40 }, (_, i) => -100 + (190 * i) / 39);
const ENV = (() => {
  const r = YS.map((y) => `${hw(y).toFixed(1)},${y.toFixed(1)}`);
  const l = [...YS].reverse().map((y) => `${(-hw(y)).toFixed(1)},${y.toFixed(1)}`);
  return "M" + r.join(" L") + " L" + l.join(" L") + "Z";
})();
const N = 10;
const BANDS = Array.from({ length: N }, (_, i) => {
  const u0 = Math.sin(-Math.PI / 2 + (i * Math.PI) / N), u1 = Math.sin(-Math.PI / 2 + ((i + 1) * Math.PI) / N);
  const a = YS.map((y) => `${(hw(y) * u1).toFixed(1)},${y.toFixed(1)}`);
  const b = [...YS].reverse().map((y) => `${(hw(y) * u0).toFixed(1)},${y.toFixed(1)}`);
  return "M" + a.join(" L") + " L" + b.join(" L") + "Z";
});

const Flame: React.FC<{ x: number; y: number; h: number; t: number; seed: number; on: number }> = ({ x, y, h, t, seed, on }) => {
  if (on <= 0.01) return null;
  const f1 = 1 + nz(t, seed) * 0.22, f2 = 1 + nz(t, seed + 5) * 0.3, sw = nz(t * 0.7, seed + 9) * 0.25;
  const id = `fl${seed}`;
  const tongue = (hh: number, ww: number, s: number) => `M${-ww} 0 C${-ww} ${-hh * 0.35} ${-ww * 0.3 + s * ww} ${-hh * 0.7} ${s * ww * 1.6} ${-hh} C${ww * 0.3 + s * ww} ${-hh * 0.7} ${ww} ${-hh * 0.35} ${ww} 0 C${ww * 0.6} ${hh * 0.18} ${-ww * 0.6} ${hh * 0.18} ${-ww} 0Z`;
  return (
    <g transform={`translate(${x} ${y})`} opacity={on}>
      <defs>
        <radialGradient id={id + "g"} cx="0.5" cy="0.6" r="0.5"><stop offset="0" stopColor="#ffb347" stopOpacity="0.9" /><stop offset="1" stopColor="#ff5a00" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + "o"} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff9a1f" /><stop offset="0.55" stopColor="#ff4a00" stopOpacity="0.85" /><stop offset="1" stopColor="#c21800" stopOpacity="0" /></linearGradient>
        <linearGradient id={id + "c"} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffffff" /><stop offset="0.4" stopColor="#fff2a8" /><stop offset="1" stopColor="#ffb000" stopOpacity="0" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={-h * 0.4} rx={h * 1.1} ry={h * 1.1} fill={`url(#${id}g)`} style={{ mixBlendMode: "screen" }} opacity={0.75 + 0.25 * f1} />
      <path d={tongue(h * f2, h * 0.32, sw)} fill={`url(#${id}o)`} />
      <path d={tongue(h * 0.8 * f1, h * 0.24, -sw * 0.8)} fill={`url(#${id}o)`} opacity={0.8} />
      <path d={tongue(h * 0.5 * f1, h * 0.14, sw * 0.5)} fill={`url(#${id}c)`} />
      {Array.from({ length: 4 }).map((_, i) => {
        const a = (t * 1.4 + i / 4 + random(seed + "sp" + i)) % 1;
        return <circle key={i} cx={(random(seed + "sx" + i) - 0.5) * h * 0.6 + Math.sin(t * 9 + i) * 3} cy={-h * (0.6 + a * 1.4)} r={1.6 * (1 - a)} fill="#ffd27a" opacity={1 - a} />;
      })}
    </g>
  );
};

const ProBalloon: React.FC<{ x: number; y: number; s: number; c: [string, string]; t: number; seed: number; haze: number; burn: number }> = ({ x, y, s, c, t, seed, haze, burn }) => {
  const id = `b${seed}`;
  const gl = burn * (0.55 + 0.45 * Math.max(0, nz(t, seed)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id + "c"}><path d={ENV} /></clipPath>
        <radialGradient id={id + "sh"} cx="0.25" cy="0.3" r="0.95"><stop offset="0" stopColor="#fff6e0" stopOpacity="0.55" /><stop offset="0.35" stopColor="#ffffff" stopOpacity="0" /><stop offset="0.75" stopColor="#1a0d10" stopOpacity="0.35" /><stop offset="1" stopColor="#0d0608" stopOpacity="0.75" /></radialGradient>
        <radialGradient id={id + "in"} cx="0.5" cy="1" r="0.7"><stop offset="0" stopColor="#ffb040" stopOpacity="0.95" /><stop offset="1" stopColor="#ff7a00" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        {BANDS.map((d, i) => <path key={i} d={d} fill={c[i % 2]} />)}
        <rect x={-90} y={-105} width={180} height={200} fill={`url(#${id}sh)`} />
        <rect x={-90} y={-30} width={180} height={125} fill={`url(#${id}in)`} opacity={gl} style={{ mixBlendMode: "screen" }} />
        <path d={ENV} fill="none" stroke="#ffcf8a" strokeWidth={5} opacity={0.5} transform="translate(-3 -2)" />
      </g>
      <path d="M-18 90 L-11 116 M18 90 L11 116 M-6 90 L-4 116 M6 90 L4 116" stroke="#3a2618" strokeWidth={1.3} />
      <Flame x={0} y={110} h={22} t={t} seed={seed} on={burn} />
      <rect x={-12} y={114} width={24} height={18} rx={2} fill="#6b4425" />
      <rect x={-12} y={114} width={24} height={5} fill="#8f6137" />
      <rect x={-12} y={114} width={24} height={18} rx={2} fill="#000" opacity={0.25} />
      {haze > 0 && <path d={ENV} fill="#e8b49a" opacity={haze} />}
      {haze > 0 && <rect x={-12} y={114} width={24} height={18} fill="#e8b49a" opacity={haze} />}
    </g>
  );
};

// ═════ المداخن الصخرية (Peri bacaları) ═════
const Chimney: React.FC<{ x: number; base: number; h: number; w: number; lit: number; id: string }> = ({ x, base, h, w, lit, id }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor={lit ? "#f6c08a" : "#c99a7a"} /><stop offset="0.45" stopColor={lit ? "#d8925f" : "#a7795e"} /><stop offset="1" stopColor="#5b3628" /></linearGradient>
    </defs>
    <path d={`M${x - w} ${base} C${x - w * 0.8} ${base - h * 0.45} ${x - w * 0.35} ${base - h * 0.8} ${x - w * 0.22} ${base - h} L${x + w * 0.22} ${base - h} C${x + w * 0.35} ${base - h * 0.8} ${x + w * 0.8} ${base - h * 0.45} ${x + w} ${base} Z`} fill={`url(#${id})`} />
    <ellipse cx={x} cy={base - h} rx={w * 0.42} ry={w * 0.17} fill="#3e2620" />
    <path d={`M${x - w * 0.42} ${base - h} Q${x} ${base - h - w * 0.5} ${x + w * 0.42} ${base - h}`} fill="#4a2e25" />
  </g>
);

const BAL: { x: number; y: number; s: number; c: [string, string]; d: number; sp: number }[] = [
  { x: 120, y: 520, s: 0.32, c: ["#d64b3b", "#f2c14e"], d: 0, sp: 6 }, { x: 260, y: 430, s: 0.26, c: ["#3d6fb6", "#e9e2d0"], d: 0, sp: 5 }, { x: 760, y: 480, s: 0.3, c: ["#f28c28", "#7a2e8e"], d: 0, sp: 7 },
  { x: 560, y: 380, s: 0.24, c: ["#2f9e6e", "#f4d35e"], d: 0, sp: 5 }, { x: 860, y: 600, s: 0.22, c: ["#e24f7a", "#ffd7a0"], d: 0, sp: 4 },
  { x: 650, y: 560, s: 0.6, c: ["#c8312a", "#f5e6c8"], d: 1, sp: 11 }, { x: 180, y: 300, s: 0.55, c: ["#f2a541", "#2b5d9c"], d: 1, sp: 10 },
  { x: 380, y: 640, s: 1.25, c: ["#b8232b", "#f6b93b"], d: 2, sp: 16 },
];

export const Scene: React.FC<{ q: Q; t: number; w: number; h: number; cam?: number }> = ({ q, t, w, h, cam = 1 }) => {
  const px = (d: number) => -t * d * 3 * cam;
  const sunX = 250, sunY = HOR - 25;
  const rays = q.sun;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <defs>
        <linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1b3f" /><stop offset="0.28" stopColor="#36407a" /><stop offset="0.48" stopColor="#8c5a86" /><stop offset="0.6" stopColor="#d9767a" /><stop offset="0.7" stopColor="#f6a35f" /><stop offset="0.68" stopColor="#f5a160" /><stop offset="1" stopColor="#ffe1a8" />
        </linearGradient>
        <radialGradient id="sunG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#fffbe8" /><stop offset="0.18" stopColor="#fff0b8" /><stop offset="0.35" stopColor="#ffc060" stopOpacity="0.85" /><stop offset="0.7" stopColor="#ff8a3c" stopOpacity="0.25" /><stop offset="1" stopColor="#ff6a2a" stopOpacity="0" /></radialGradient>
        <linearGradient id="farR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5f86" /><stop offset="1" stopColor="#b07a80" /></linearGradient>
        <linearGradient id="valP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b06a4e" /><stop offset="0.4" stopColor="#6e3d2c" /><stop offset="1" stopColor="#24130e" /></linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf9a" stopOpacity="0" /><stop offset="0.5" stopColor="#ffc890" stopOpacity="0.45" /><stop offset="1" stopColor="#ffcf9a" stopOpacity="0" /></linearGradient>
        <radialGradient id="vig" cx="0.45" cy="0.55" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        <filter id="cb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="cloud" cx="0.5" cy="0.6" r="0.5"><stop offset="0" stopColor="#ffd2a6" stopOpacity="0.9" /><stop offset="0.6" stopColor="#e08a8a" stopOpacity="0.55" /><stop offset="1" stopColor="#7a5a8a" stopOpacity="0" /></radialGradient>
      </defs>

      {/* ── السما */}
      <rect width={VW} height={VH} fill="#4FA3FF" />
      <g opacity={q.sky}>
        <rect width={VW} height={VH} fill="url(#skyP)" />
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={random("st" + i) * VW} cy={random("sy" + i) * 260} r={0.6 + random("sr" + i) * 1.4} fill="#fff" opacity={(0.3 + 0.5 * random("so" + i)) * (0.6 + 0.4 * Math.sin(t * 2 + i))} />)}
        {Array.from({ length: 7 }).map((_, i) => {
          const cx = ((random("cx" + i) * 1300 + t * (6 + i * 2)) % 1300) - 200, cy = 250 + random("cy" + i) * 360;
          return <ellipse key={i} cx={cx} cy={cy} rx={140 + random("cw" + i) * 160} ry={22 + random("ch" + i) * 26} fill="url(#cloud)" filter="url(#cb)" opacity={0.85} />;
        })}
      </g>

      {/* ── الشمس */}
      <circle cx={700} cy={200} r={70} fill="#FFD700" opacity={1 - q.sun} />
      <g opacity={q.sun}>
        <circle cx={sunX} cy={sunY} r={380} fill="url(#sunG)" opacity={0.85} />
        <circle cx={sunX} cy={sunY} r={46} fill="#fffdf2" filter="url(#sb)" />
        <g style={{ mixBlendMode: "screen" }} opacity={0.5 * rays}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = -0.15 + i * 0.27 + Math.sin(t * 0.3 + i) * 0.02;
            const L = 1400, wd = 0.035 + 0.025 * random("rw" + i);
            return <path key={i} d={`M${sunX} ${sunY} L${sunX + Math.cos(a - wd) * L} ${sunY + Math.sin(a - wd) * L} L${sunX + Math.cos(a + wd) * L} ${sunY + Math.sin(a + wd) * L}Z`} fill="#ffd9a0" opacity={0.12 + 0.12 * random("ro" + i)} filter="url(#sb)" />;
          })}
        </g>
      </g>

      {/* ── الأرض الضعيفة */}
      <g opacity={1 - q.sky}>
        <rect y={900} width={VW} height={VH - 900} fill="#D2A679" />
        {[[120, 900, 140], [300, 900, 180], [520, 900, 150], [740, 900, 200]].map(([x, b, hh], i) => <path key={i} d={`M${x - 60} ${b} L${x} ${b - hh} L${x + 60} ${b}Z`} fill="#C49A6C" />)}
      </g>
      {/* ── الأرض القوية: طبقات بعمق وضباب */}
      <g opacity={q.sky}>
        <path transform={`translate(${px(0.3)} 0)`} d={`M-200 ${HOR} L-60 ${HOR - 40} L80 ${HOR - 22} L230 ${HOR - 70} L380 ${HOR - 30} L520 ${HOR - 55} L700 ${HOR - 18} L880 ${HOR - 60} L1100 ${HOR - 25} L1100 ${HOR + 80} L-200 ${HOR + 80}Z`} fill="url(#farR)" opacity={0.9} />
        <rect y={HOR - 60} width={VW} height={140} fill="url(#haze)" />
        <g transform={`translate(${px(1)} 0)`}>
          {[[40, 930, 170, 46], [140, 905, 120, 34], [250, 940, 210, 52], [430, 915, 150, 40], [560, 945, 240, 58], [700, 920, 160, 42], [820, 950, 220, 54], [960, 930, 170, 44]].map(([x, b, hh, ww], i) => <Chimney key={i} x={x} base={b} h={hh} w={ww} lit={i % 3 !== 2 ? 1 : 0} id={`ch${i}`} />)}
        </g>
        <path transform={`translate(${px(2)} 0)`} d={`M-200 960 Q100 925 300 950 T700 945 T1100 955 L1100 1200 L-200 1200Z`} fill="url(#valP)" />
        <g transform={`translate(${px(2)} 0)`} style={{ mixBlendMode: "screen" }} opacity={0.35 * q.sun}>
          <path d="M-100 960 L520 960 L300 1200 L-200 1200Z" fill="#ffb070" filter="url(#cb)" />
        </g>
        <g transform={`translate(${px(3.2)} 0)`}>
          <path d="M-200 1200 L-200 1060 Q-40 1020 60 1070 Q140 1010 220 1080 L260 1200Z" fill="#1a0e0a" />
          <path d="M-200 1060 Q-40 1020 60 1070 Q140 1010 220 1080" fill="none" stroke="#ff9a52" strokeWidth={3} opacity={0.7 * q.sun} />
          <path d="M650 1200 Q720 1040 820 1060 Q900 990 1100 1050 L1100 1200Z" fill="#1d100b" />
          <path d="M650 1200 Q720 1040 820 1060 Q900 990 1100 1050" fill="none" stroke="#ff9a52" strokeWidth={2} opacity={0.45 * q.sun} />
        </g>
      </g>

      {/* ── البالونات الضعيفة */}
      <g opacity={1 - q.balloons}>
        {[[200, 520, "#FF3B30"], [450, 380, "#34C759"], [700, 560, "#007AFF"]].map(([x, y, c], i) => {
          const yy = (y as number) + 200 - t * 8;
          return (
            <g key={i}>
              <circle cx={x as number} cy={yy} r={70} fill={c as string} />
              <rect x={(x as number) - 18} y={yy + 95} width={36} height={28} fill="#8B5A2B" />
              <line x1={(x as number) - 15} y1={yy + 62} x2={(x as number) - 15} y2={yy + 95} stroke="#333" strokeWidth={2} />
              <line x1={(x as number) + 15} y1={yy + 62} x2={(x as number) + 15} y2={yy + 95} stroke="#333" strokeWidth={2} />
              <text x={x as number} y={yy + 92} fontSize={34} textAnchor="middle" opacity={1 - q.fire}>🔥</text>
            </g>
          );
        })}
      </g>
      {/* ── البالونات القوية بثلاث طبقات عمق */}
      <g opacity={q.balloons}>
        {BAL.map((b, i) => (
          <ProBalloon key={i} x={b.x + px(b.d + 0.6) + Math.sin(t * 0.5 + i) * 6} y={b.y - t * b.sp + Math.sin(t * 0.8 + i * 1.7) * 5} s={b.s} c={b.c} t={t} seed={i + 1}
            haze={b.d === 0 ? 0.45 : b.d === 1 ? 0.15 : 0} burn={q.fire * (i % 3 === 0 || b.d === 2 ? 1 : 0.35 + 0.65 * (Math.sin(t * 0.9 + i * 2) > 0.2 ? 1 : 0))} />
        ))}
      </g>
      {/* نار البالونات الضعيفة لما البالونات قوية بس النار لسا ضعيفة */}
      {q.balloons > 0 && q.fire < 1 && (
        <g opacity={q.balloons * (1 - q.fire)}>
          {BAL.map((b, i) => <text key={i} x={b.x + px(b.d + 0.6) + Math.sin(t * 0.5 + i) * 6} y={b.y - t * b.sp + Math.sin(t * 0.8 + i * 1.7) * 5 + 118 * b.s} fontSize={30 * b.s} textAnchor="middle">🔥</text>)}
        </g>
      )}

      {/* لون عام + فينييت للنسخة القوية */}
      <rect width={VW} height={VH} fill="#ff9a50" opacity={0.08 * q.sun} style={{ mixBlendMode: "soft-light" }} />
      <rect width={VW} height={VH} fill="url(#vig)" opacity={q.sky} />
    </svg>
  );
};
