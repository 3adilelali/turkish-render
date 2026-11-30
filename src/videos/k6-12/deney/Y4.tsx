import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

const W = 1920;
const H = 1080;
const HORIZON = 700;
const TOUCH = 90; // frame 90 = 3.0 s: sun touches the horizon + title hit
const SUN_X = 300;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const rand = (a: number, b: number) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const wrap = (v: number, m: number) => ((v % m) + m) % m;

// ---------- land profile of the historic peninsula (mid layer) ----------
const landXs = [-300, 380, 470, 650, 900, 1100, 1300, 1500, 2300];
const landYs = [700, 700, 676, 652, 646, 652, 664, 678, 684];
const landY = (x: number) => interpolate(x, landXs, landYs, clamp);

// ---------- parallax layer wrapper (local coords == screen coords at shift 0) ----------
const Layer: React.FC<{ dx: number; children: React.ReactNode }> = ({ dx, children }) => (
  <svg
    width={W + 600}
    height={H}
    viewBox={`-300 0 ${W + 600} ${H}`}
    style={{ position: "absolute", left: -300, top: 0, transform: `translateX(${dx}px)`, overflow: "visible" }}
  >
    {children}
  </svg>
);

const Minaret: React.FC<{ x: number; top: number }> = ({ x, top }) => (
  <g>
    <rect x={x - 4} y={top} width={8} height={700 - top} />
    <rect x={x - 7} y={top + 55} width={14} height={5} />
    <polygon points={`${x - 5},${top} ${x + 5},${top} ${x},${top - 36}`} />
    <rect x={x - 0.8} y={top - 52} width={1.6} height={18} />
  </g>
);

const Dome: React.FC<{ cx: number; y: number; r: number }> = ({ cx, y, r }) => (
  <g>
    <path
      d={`M${cx - r} ${y} Q${cx - r} ${y - r * 1.25} ${cx} ${y - r * 1.25} Q${cx + r} ${y - r * 1.25} ${cx + r} ${y} Z`}
    />
    <rect x={cx - 1.5} y={y - r * 1.25 - 14} width={3} height={14} />
  </g>
);

// Historic peninsula: Suleymaniye, Hagia Sophia, Sultanahmet + old town houses
const Peninsula: React.FC<{ fill: string }> = ({ fill }) => {
  const d = "M-300 700 " + landXs.map((x, i) => `L${x} ${landYs[i]}`).join(" ") + " L2300 700 Z";
  return (
    <g fill={fill}>
      <path d={d} />
      {Array.from({ length: 52 }, (_, i) => {
        const x = 430 + i * 34;
        const h = 10 + rand(i, 1) * 22;
        const y = landY(x) - h;
        return <rect key={i} x={x} y={y} width={31} height={700 - y} />;
      })}
      {/* Suleymaniye */}
      <rect x={580} y={610} width={160} height={90} />
      <Dome cx={660} y={610} r={62} />
      <Dome cx={588} y={632} r={26} />
      <Dome cx={732} y={632} r={26} />
      <Minaret x={548} top={470} />
      <Minaret x={772} top={470} />
      <Minaret x={590} top={545} />
      <Minaret x={730} top={545} />
      {/* Hagia Sophia */}
      <rect x={940} y={600} width={140} height={100} />
      <Dome cx={1010} y={600} r={58} />
      <Dome cx={950} y={618} r={30} />
      <Dome cx={1070} y={618} r={30} />
      <rect x={928} y={612} width={14} height={88} />
      <rect x={1078} y={612} width={14} height={88} />
      <Minaret x={903} top={500} />
      <Minaret x={1117} top={500} />
      {/* Sultanahmet */}
      <rect x={1262} y={632} width={76} height={68} />
      <Dome cx={1300} y={632} r={36} />
      <Dome cx={1262} y={648} r={20} />
      <Dome cx={1338} y={648} r={20} />
      <Minaret x={1234} top={560} />
      <Minaret x={1366} top={560} />
    </g>
  );
};

const Gull: React.FC<{ x: number; y: number; s: number; flap: number; color: string }> = ({ x, y, s, flap, color }) => {
  const wy = -flap * 13;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d={`M-22 ${wy} Q-11 ${-9 + wy * 0.35} 0 0 Q11 ${-9 + wy * 0.35} 22 ${wy}`}
        fill="none"
        stroke={color}
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx={0} cy={1.5} rx={5.5} ry={2.4} fill={color} />
    </g>
  );
};

type GullCfg = { x0: number; y: number; ph: number };
const GullLayer: React.FC<{
  frame: number;
  dx: number;
  cfgs: GullCfg[];
  speed: number;
  freq: number;
  s: number;
  color: string;
}> = ({ frame, dx, cfgs, speed, freq, s, color }) => (
  <Layer dx={dx}>
    {cfgs.map((g, i) => {
      const x = wrap(g.x0 + speed * frame + 300, W + 600) - 300;
      const y = g.y + Math.sin(frame * 0.06 + g.ph) * 7 * s;
      const flap = Math.sin(frame * freq + g.ph * 2);
      return <Gull key={i} x={x} y={y} s={s} flap={flap} color={color} />;
    })}
  </Layer>
);

const FERRY_Y = 780;
const FERRY_X0 = 2050;
const FERRY_V = 7.4;
const ferryX = (f: number) => FERRY_X0 - FERRY_V * f;

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();

  // Camera: slow drift to the left over 5 s => layers slide right at different rates (parallax)
  const p = interpolate(frame, [0, 149], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });

  // Sun: single sunset. Disc bottom touches the horizon exactly at frame 90, then sinks.
  const sunR = 90 * (1 + 0.1 * (frame / 150));
  const sunR90 = 90 * (1 + 0.1 * (TOUCH / 150));
  const sunY = interpolate(frame, [0, TOUCH, 149], [380, HORIZON - sunR90, HORIZON + 6], clamp);
  const sunX = SUN_X + 4 * p;
  const glowBoost = interpolate(frame, [TOUCH - 1, TOUCH + 2, TOUCH + 16], [1, 1.35, 1], clamp);

  // Title: nothing for 3 s, then one hit on frame 90
  const titleOn = frame >= TOUCH;
  const hit = interpolate(frame - TOUCH, [0, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const titleScale = 1 + 0.16 * (1 - hit);

  const fadeIn = interpolate(frame, [0, 10], [1, 0], clamp);

  // ---- water glitter under the sun ----
  const glints: React.ReactElement[] = [];
  for (let r = 0; r < 36; r++) {
    const t = r / 35;
    const y = 706 + Math.pow(t, 1.35) * 330;
    const colW = 36 + t * 300;
    const hgt = 2 + t * 5.5;
    for (let j = 0; j < 4; j++) {
      const rx = (rand(r, j) - 0.5) * 2;
      const dx = rx * colW + Math.sin(frame * 0.17 + r * 1.3 + j * 2) * (5 + t * 18);
      const len = (18 + rand(r, j + 9) * 50) * (1 + t * 1.6);
      const flick = 0.5 + 0.5 * Math.sin(frame * 0.42 + r * 1.9 + j * 3.1);
      const op = Math.max(0, flick * (0.95 - 0.55 * t) * (1 - Math.abs(rx) * 0.55));
      glints.push(
        <rect
          key={`g${r}-${j}`}
          x={sunX + dx - len / 2}
          y={y + (rand(r, j + 3) - 0.5) * 6}
          width={len}
          height={hgt}
          rx={hgt / 2}
          fill="#ffe7b0"
          opacity={op}
        />
      );
    }
  }

  // ---- ambient ripples ----
  const ripples = Array.from({ length: 28 }, (_, k) => {
    const t = k / 27;
    const y = 712 + Math.pow(t, 1.4) * 340;
    const len = 60 + rand(k, 4) * 140 * (0.6 + t);
    const x = wrap(rand(k, 3) * (W + 400) + frame * (0.3 + rand(k, 5) * 0.6) * (0.4 + t), W + 400) - 200;
    const op = (0.1 + 0.1 * Math.sin(frame * 0.09 + k * 1.7)) * (k % 2 === 0 ? 1 : 0.8);
    return (
      <rect
        key={k}
        x={x}
        y={y}
        width={len}
        height={2 + t * 3}
        rx={2}
        fill={k % 2 === 0 ? "#ffd2a0" : "#1c0812"}
        opacity={Math.max(0, op)}
      />
    );
  });

  // ---- ferry + wind-blown smoke ----
  const bob = Math.sin(frame * 0.12) * 2.5;
  const roll = Math.sin(frame * 0.09 + 1) * 0.6;
  const puffs = Array.from({ length: 30 }, (_, i) => {
    const a = i * 2;
    const e = frame - a;
    const sway = Math.sin(frame * 0.1 - a * 0.15) * 4 * (a / 60);
    const x = ferryX(e) - 6 + a * 3.6 + sway; // wind pushes smoke to the right
    const y = FERRY_Y - 114 - a * 0.9 + Math.sin(a * 0.28 + i) * 4;
    const r = 7 + a * 0.8;
    const op = 0.6 * Math.pow(1 - a / 60, 1.3);
    return { x, y, r, op, i };
  }).reverse();

  const FG = "#1d0c12";
  const CX = 1810;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #3a1850 0%, #8a2f5c 30%, #e0553f 55%, #ffb25a 65%, #ffb25a 100%)",
        overflow: "hidden",
      }}
    >
      {/* Clouds (drift, lit warm from the left) */}
      {[
        { x: 120, y: 110, w: 760, h: 56, c: "rgba(120,36,80,0.55)", sp: 0.25, sh: 8 },
        { x: 1000, y: 190, w: 820, h: 48, c: "rgba(255,110,70,0.5)", sp: 0.3, sh: 10 },
        { x: -120, y: 310, w: 900, h: 42, c: "rgba(255,140,80,0.55)", sp: 0.2, sh: 12 },
        { x: 80, y: 470, w: 640, h: 30, c: "rgba(255,185,100,0.6)", sp: 0.35, sh: 14 },
        { x: 1150, y: 400, w: 720, h: 34, c: "rgba(200,70,70,0.45)", sp: 0.28, sh: 12 },
      ].map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: c.x + frame * c.sp + c.sh * p,
            top: c.y,
            width: c.w,
            height: c.h,
            borderRadius: "50%",
            background: c.c,
            filter: "blur(16px)",
          }}
        />
      ))}

      {/* Sun glow */}
      <div
        style={{
          position: "absolute",
          left: sunX - 650,
          top: sunY - 650,
          width: 1300,
          height: 1300,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,170,70,0.78) 0%, rgba(255,120,50,0.36) 32%, rgba(255,90,40,0) 68%)",
          transform: `scale(${glowBoost})`,
        }}
      />
      {/* Sun disc */}
      <div
        style={{
          position: "absolute",
          left: sunX - sunR,
          top: sunY - sunR,
          width: sunR * 2,
          height: sunR * 2,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, #fff4c4 0%, #ffd070 40%, #ff9b3a 78%, #ff7a2e 92%, rgba(255,120,40,0) 100%)",
        }}
      />

      {/* FAR: pale hazy Asian shore */}
      <Layer dx={14 * p}>
        <defs>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(255,175,105)" stopOpacity="0" />
            <stop offset="1" stopColor="rgb(255,175,105)" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <path
          d="M-300 700 L-300 691 L100 689 L300 691 L420 684 L560 676 L700 668 L860 660 L1000 664 L1200 656 L1400 662 L1600 654 L1800 660 L2300 664 L2300 700 Z"
          fill="rgb(214,120,102)"
          opacity={0.6}
        />
        {Array.from({ length: 36 }, (_, i) => {
          const x = 480 + i * 52;
          const baseY = interpolate(x, [480, 860, 1200, 1600, 2300], [680, 660, 656, 654, 664], clamp);
          const h = 5 + rand(i, 7) * 14;
          return (
            <rect key={i} x={x} y={baseY - h} width={38} height={h + 6} fill="rgb(210,116,100)" opacity={0.55} />
          );
        })}
        <rect x={-300} y={630} width={W + 600} height={75} fill="url(#haze)" />
      </Layer>

      {/* gulls: far layer */}
      <GullLayer
        frame={frame}
        dx={20 * p}
        cfgs={[
          { x0: -100, y: 330, ph: 0 },
          { x0: 400, y: 390, ph: 1.3 },
          { x0: 900, y: 300, ph: 2.1 },
          { x0: 1500, y: 360, ph: 3.4 },
        ]}
        speed={1.1}
        freq={0.22}
        s={0.55}
        color="rgba(90,40,50,0.75)"
      />

      {/* MID: historic peninsula with rim light (sun from the left) */}
      <Layer dx={36 * p}>
        <g transform="translate(-4 -2)" opacity={0.85}>
          <Peninsula fill="#ff9a50" />
        </g>
        <Peninsula fill="#622834" />
      </Layer>

      {/* Water */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: HORIZON,
          width: W,
          height: H - HORIZON,
          background: "linear-gradient(180deg, #f5a05a 0%, #d9623e 8%, #8e3a4a 30%, #4a2036 60%, #22101e 100%)",
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {ripples}
        {glints}
      </svg>

      {/* Long shadows of the peninsula on the water, falling to the right */}
      <Layer dx={36 * p}>
        <g transform={`translate(0 ${HORIZON}) skewX(50) scale(1 -0.5) translate(0 ${-HORIZON})`}>
          <Peninsula fill="rgba(35,8,18,0.34)" />
        </g>
      </Layer>

      {/* gulls: mid layer */}
      <GullLayer
        frame={frame}
        dx={45 * p}
        cfgs={[
          { x0: 200, y: 230, ph: 0.6 },
          { x0: 1100, y: 290, ph: 2.4 },
          { x0: 1700, y: 200, ph: 4.1 },
        ]}
        speed={2.7}
        freq={0.3}
        s={1}
        color="rgb(60,26,34)"
      />

      {/* Ferry (right -> left), smoke blown to the right */}
      <Layer dx={48 * p}>
        <defs>
          <filter id="smk" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {/* wake + reflection */}
        <ellipse cx={ferryX(frame)} cy={FERRY_Y + 26} rx={165} ry={7} fill="rgba(20,6,12,0.45)" />
        {Array.from({ length: 6 }, (_, i) => {
          const fl = 0.5 + 0.5 * Math.sin(frame * 0.3 + i * 1.7);
          return (
            <rect
              key={i}
              x={ferryX(frame) + 150 + i * 46}
              y={FERRY_Y + 20 + (i % 2) * 5}
              width={60 - i * 5}
              height={3}
              rx={1.5}
              fill="rgb(255,220,170)"
              opacity={0.4 * fl}
            />
          );
        })}
        <g filter="url(#smk)">
          {puffs.map((q) => (
            <circle key={q.i} cx={q.x} cy={q.y} r={q.r} fill="rgb(52,28,30)" opacity={q.op} />
          ))}
        </g>
        <g transform={`translate(${ferryX(frame)} ${FERRY_Y + bob}) rotate(${roll})`}>
          <g fill="#1c0b14">
            <path d="M-158 -12 L-132 22 L138 22 L158 -16 Z" />
            <rect x={-110} y={-40} width={220} height={28} rx={3} />
            <rect x={-76} y={-66} width={150} height={26} rx={3} />
            <rect x={-30} y={-88} width={64} height={22} rx={2} />
            <rect x={-14} y={-112} width={16} height={26} />
            <rect x={26} y={-104} width={14} height={22} />
            <rect x={-128} y={-62} width={3} height={50} />
          </g>
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={`a${i}`}
              x={-100 + i * 14}
              y={-32}
              width={8}
              height={9}
              fill="#ffc274"
              opacity={0.55 + 0.4 * Math.sin(frame * 0.2 + i * 2.3)}
            />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={`b${i}`}
              x={-64 + i * 15}
              y={-58}
              width={8}
              height={9}
              fill="#ffc274"
              opacity={0.55 + 0.4 * Math.sin(frame * 0.25 + i * 1.9)}
            />
          ))}
        </g>
      </Layer>

      {/* NEAR: big sharp Galata Tower, bleeding off the right edge */}
      <Layer dx={70 * p}>
        {/* ground + fishing rods */}
        <path d="M1330 1080 L1330 990 Q1420 958 1540 952 L1700 946 L2300 946 L2300 1080 Z" fill={FG} />
        <path
          d="M1330 990 Q1420 958 1540 952 L1700 946"
          fill="none"
          stroke="#ff8a40"
          strokeWidth={3}
          opacity={0.7}
        />
        {[0, 1].map((i) => {
          const bx = 1500 + i * 70;
          const tx = 1400 + i * 55 + Math.sin(frame * 0.1 + i * 2) * 3;
          const ty = 830 + i * 16;
          return (
            <g key={i}>
              <line x1={bx} y1={952 - i * 2} x2={tx} y2={ty} stroke={FG} strokeWidth={3} strokeLinecap="round" />
              <line
                x1={tx}
                y1={ty}
                x2={tx - 8 + Math.sin(frame * 0.14 + i) * 3}
                y2={ty + 150}
                stroke="rgba(255,200,140,0.5)"
                strokeWidth={1}
              />
              <circle cx={tx - 8 + Math.sin(frame * 0.14 + i) * 3} cy={ty + 150 + Math.sin(frame * 0.2 + i) * 2} r={3} fill="#ff6a3a" />
            </g>
          );
        })}

        {/* tower body */}
        <polygon points={`${CX - 100},946 ${CX + 100},946 ${CX + 82},520 ${CX - 82},520`} fill={FG} />
        <polygon
          points={`${CX - 100},946 ${CX - 82},520 ${CX - 74},520 ${CX - 92},946`}
          fill="#ff8d42"
          opacity={0.7}
        />
        {/* machicolation gallery */}
        <rect x={CX - 124} y={500} width={248} height={24} fill={FG} />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={CX - 120 + i * 20.5} y={524} width={12} height={14} fill={FG} />
        ))}
        <rect x={CX - 124} y={500} width={5} height={24} fill="#ff8d42" opacity={0.85} />
        {/* drum */}
        <rect x={CX - 80} y={420} width={160} height={80} fill={FG} />
        <rect x={CX - 80} y={420} width={5} height={80} fill="#ff8d42" opacity={0.8} />
        {[-44, 0, 44].map((wx, i) => (
          <rect
            key={i}
            x={CX + wx - 6}
            y={446}
            width={12}
            height={26}
            rx={6}
            fill="#ffb866"
            opacity={0.75 + 0.2 * Math.sin(frame * 0.17 + i * 2)}
          />
        ))}
        {/* conical cap */}
        <path d={`M${CX - 96} 424 Q${CX - 60} 380 ${CX} 318 Q${CX + 60} 380 ${CX + 96} 424 Z`} fill="#2c1012" />
        <path
          d={`M${CX - 96} 424 Q${CX - 60} 380 ${CX} 318`}
          fill="none"
          stroke="#ff9a4c"
          strokeWidth={4}
          opacity={0.85}
        />
        <rect x={CX - 2} y={290} width={4} height={30} fill="#2c1012" />
        {/* tower slit windows */}
        {[600, 720, 830].map((wy, i) => (
          <rect
            key={i}
            x={CX - 5}
            y={wy}
            width={10}
            height={34}
            rx={5}
            fill="#ffb866"
            opacity={0.7 + 0.2 * Math.sin(frame * 0.13 + i * 2.2)}
          />
        ))}
      </Layer>

      {/* gulls: near layer (big, fast) */}
      <GullLayer
        frame={frame}
        dx={100 * p}
        cfgs={[
          { x0: 600, y: 110, ph: 0.9 },
          { x0: 1500, y: 860, ph: 3.0 },
        ]}
        speed={5.2}
        freq={0.36}
        s={2.1}
        color="rgb(26,10,18)"
      />

      {/* Warm cinematic vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 30% 62%, rgba(0,0,0,0) 35%, rgba(24,6,16,0.5) 100%)",
        }}
      />

      {/* The one hit: nothing for 3 s, then a single line on frame 90 */}
      {titleOn && (
        <div
          style={{
            position: "absolute",
            left: 0,
            width: W,
            top: 170,
            textAlign: "center",
            whiteSpace: "nowrap",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontWeight: 700,
            fontSize: 106,
            letterSpacing: 4,
            color: "#fff3dc",
            textShadow: "0 4px 0 rgba(120,30,20,0.5), 0 10px 50px rgba(60,10,10,0.7)",
            transform: `scale(${titleScale})`,
            transformOrigin: "50% 50%",
          }}
        >
          İSTANBUL'DA 24 SAAT
        </div>
      )}

      {/* fade in from black */}
      <AbsoluteFill style={{ background: "#000", opacity: fadeIn }} />
    </AbsoluteFill>
  );
};
