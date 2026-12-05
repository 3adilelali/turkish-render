import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { lerp, clamp01, TFig, Outfit, P, TPose } from "./Toon";

// k2r-23 · "Kapalıçarşı" — dünyanın kendi kiti: gece kilitli kapalı çarşı (kubbeli koridorlar, kepenkler, kuyumcu saatleri,
// demir kapılar, eski çeşme), ustanın halı dükkânı + duvardaki fotoğraf, çatı kubbesi, yangın, karakol, hastane.
// Işık dili: gece = acil durum lambasının soğuk yeşili + fener sarısı; yangın = turuncu; karakol = floresan; final = gün ışığı.

const W = 1920, H = 1080;
const sin = Math.sin, cos = Math.cos;
const r01 = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.001, b - a));
const POP = "Poppins";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ───────── gerçek fotoğraf ─────────
export const Foto: React.FC<{ n: string; blur?: number; tint?: string; tintOp?: number; dark?: number; sat?: number; gray?: boolean }> = ({ n, blur = 0, tint = "#FFB45A", tintOp = 0.06, dark = 0, sat = 1, gray = false }) => {
  const src = staticFile(`img/k2r-23/${n}`);
  const [handle] = useState(() => delayRender(`foto ${n}`));
  useEffect(() => {
    const im = new Image();
    im.onload = () => continueRender(handle);
    im.onerror = () => continueRender(handle);
    im.src = src;
  }, [src, handle]);
  const id = `c${n.replace(/[^a-z0-9]/gi, "")}${blur}${gray ? "g" : ""}${Math.round(sat * 10)}`;
  return (
    <g>
      <defs>
        <filter id={id} x="0" y="0" width="1" height="1">
          {blur > 0 && <feGaussianBlur stdDeviation={blur} />}
          <feColorMatrix type="saturate" values={String(gray ? 0 : sat)} />
        </filter>
      </defs>
      <image href={src} x={0} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice" filter={`url(#${id})`} />
      {tintOp > 0 && <rect width={W} height={H} fill={tint} opacity={tintOp} style={{ mixBlendMode: "multiply" }} />}
      {dark > 0 && <rect width={W} height={H} fill="#05070C" opacity={dark} />}
    </g>
  );
};

// ───────── kubbeli çarşı koridoru (perspektif) ─────────
const VX = 960, VY = 470;
const depth = (i: number) => 1 / (1 + i * 0.62);
const SIGN_C = ["#7A1E1E", "#1E3A5F", "#2F4F3E", "#5A3A1E", "#3A2A5A"];
export const Koridor: React.FC<{ t: number; day?: number; lamp?: number; signs?: string[]; seed?: number; fog?: number; children?: React.ReactNode; fg?: React.ReactNode; open?: number }> = ({ t, day = 0, lamp = 1, signs = [], seed = 0, fog = 0.35, children, fg, open = 0 }) => {
  const N = 7;
  const flick = day ? 1 : lamp * (0.75 + 0.25 * (sin(t * 23 + seed) > 0.85 ? 0.2 : 1) * (0.9 + 0.1 * sin(t * 3)));
  const stone2 = day ? "#B08D62" : "#1E1B18";
  const arches = Array.from({ length: N }, (_, k) => N - 1 - k);
  return (
    <g>
      <rect width={W} height={H} fill={stone2} />
      {/* zemin */}
      <path d={`M0,${H} L${VX - 40},${VY + 40} L${VX + 40},${VY + 40} L${W},${H}Z`} fill={day ? "#A08868" : "#26221F"} />
      {Array.from({ length: 14 }, (_, i) => { const y = VY + 40 + Math.pow(i / 13, 2.2) * (H - VY - 40); return <line key={i} x1={0} y1={y} x2={W} y2={y} stroke={day ? "#8C7458" : "#1A1714"} strokeWidth={1 + i * 0.25} opacity={0.6} />; })}
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={VX + (i - 5) * 8} y1={VY + 40} x2={VX + (i - 5) * 420} y2={H} stroke={day ? "#8C7458" : "#1A1714"} strokeWidth={2} opacity={0.5} />)}
      {/* ıslak zeminde lamba yansıması */}
      {!day && <ellipse cx={VX} cy={VY + 160} rx={70} ry={260} fill="#9BF0C8" opacity={0.06 * flick} />}
      {arches.map((i) => {
        const s = depth(i), s2 = depth(i + 1);
        const w = 1000 * s, w2 = 1000 * s2, top = VY - 520 * s, floor = VY + 610 * s;
        const top2 = VY - 520 * s2, floor2 = VY + 610 * s2;
        const shade = day ? 1 - i * 0.06 : 1 - i * 0.11;
        const kepenk = (side: -1 | 1) => {
          const xa = VX + side * w, xb = VX + side * w2;
          const ha = (floor - top) * 0.62, hb = (floor2 - top2) * 0.62;
          const ya = floor - ha, yb = floor2 - hb;
          const opened = side === 1 && i === 1 ? open : 0;
          return (
            <g>
              <path d={`M${xa},${top + 60 * s} L${xb},${top2 + 60 * s2} L${xb},${floor2} L${xa},${floor}Z`} fill={day ? "#D9C09A" : "#3A342E"} opacity={shade} />
              {/* tabela */}
              <path d={`M${xa},${ya - 70 * s} L${xb},${yb - 70 * s2} L${xb},${yb - 10 * s2} L${xa},${ya - 10 * s}Z`} fill={SIGN_C[(i + (side > 0 ? 2 : 0) + seed) % 5]} opacity={0.9 * shade} />
              {signs[(i * 2 + (side > 0 ? 1 : 0)) % Math.max(1, signs.length)] && i < 4 && (
                <text x={(xa + xb) / 2} y={(ya + yb) / 2 - 30 * (s + s2) / 2} fontFamily={POP} fontWeight={700} fontSize={36 * (s + s2) / 2} fill="#F3E2B0" textAnchor="middle" opacity={shade}
                  transform={`skewY(${side * -14})`} style={{ transformOrigin: `${(xa + xb) / 2}px ${(ya + yb) / 2}px` }}>{signs[(i * 2 + (side > 0 ? 1 : 0)) % signs.length]}</text>
              )}
              {/* kepenk (iniş çizgileri) */}
              <path d={`M${xa},${ya} L${xb},${yb} L${xb},${floor2} L${xa},${floor}Z`} fill={day ? "#9AA1A8" : "#4A4D52"} opacity={shade * (1 - opened)} />
              {Array.from({ length: 12 }, (_, k) => { const f = k / 12; return <line key={k} x1={xa} y1={lerp(ya, floor, f)} x2={xb} y2={lerp(yb, floor2, f)} stroke={day ? "#7F868D" : "#33363A"} strokeWidth={2 * s} opacity={shade * (1 - opened)} />; })}
              {day && i < 5 && Array.from({ length: 4 }, (_, k) => <rect key={`m${k}`} x={lerp(xa, xb, 0.15 + k * 0.2)} y={lerp(ya, yb, 0.15 + k * 0.2) + 10} width={18 * s} height={(floor - ya) * 0.5 * lerp(1, s2 / s, 0.15 + k * 0.2)} fill={["#C0392B", "#2C6FB5", "#E8B83A", "#2F8F5E"][(k + i) % 4]} opacity={0.85} />)}
            </g>
          );
        };
        return (
          <g key={i}>
            {/* tavan tonozu */}
            <path d={`M${VX - w},${top + 60 * s} Q${VX},${top - 140 * s} ${VX + w},${top + 60 * s} L${VX + w2},${top2 + 60 * s2} Q${VX},${top2 - 140 * s2} ${VX - w2},${top2 + 60 * s2}Z`} fill={day ? "#E2C58F" : "#2E2925"} opacity={shade} />
            {day && <path d={`M${VX - w * 0.6},${top - 10 * s} Q${VX},${top - 90 * s} ${VX + w * 0.6},${top - 10 * s}`} stroke="#9A3A22" strokeWidth={6 * s} fill="none" opacity={0.5} />}
            {kepenk(-1)}{kepenk(1)}
            {/* kemer (kırmızı-beyaz taş) */}
            <path d={`M${VX - w},${floor} L${VX - w},${top + 60 * s} Q${VX},${top - 140 * s} ${VX + w},${top + 60 * s} L${VX + w},${floor}`} fill="none" stroke={day ? "#F1E4C8" : "#5B5047"} strokeWidth={46 * s} opacity={shade} />
            <path d={`M${VX - w},${top + 60 * s} Q${VX},${top - 140 * s} ${VX + w},${top + 60 * s}`} fill="none" stroke={day ? "#A0402A" : "#4A2A22"} strokeWidth={46 * s} strokeDasharray={`${40 * s} ${40 * s}`} opacity={shade} />
          </g>
        );
      })}
      {/* uzaktaki acil durum lambası */}
      {!day && <g transform={`translate(${VX},${VY - 120})`}>
        <circle r={220} fill="#9BF0C8" opacity={0.08 * flick} />
        <circle r={70} fill="#C9FFE6" opacity={0.18 * flick} />
        <rect x={-26} y={-9} width={52} height={18} rx={3} fill="#E9FFF4" opacity={0.6 + 0.4 * flick} />
        <rect x={-22} y={-6} width={44} height={12} fill="#2EC27E" opacity={0.85 * flick} />
      </g>}
      {children}
      {/* sis + vinyet */}
      <rect width={W} height={H} fill={day ? "#FFE8C0" : "#0A0C10"} opacity={day ? 0.06 : fog * 0.5} />
      {fg}
    </g>
  );
};
// koridorda derinliğe göre figür ölçeği / zemin y'si
export const kor = (z: number) => ({ s: depth(z) * 1.25, y: VY + 610 * depth(z) - 10 });

// ───────── halı yığını, kilim ─────────
const HALI_C = [["#8E2A22", "#E8C27A", "#1F3A5F"], ["#1F3A5F", "#C9A24A", "#8E2A22"], ["#5A2A4A", "#E1B66A", "#2F5A3E"], ["#A0522D", "#F2E2B8", "#3A2A1E"], ["#2F5A3E", "#E8C27A", "#7A1E1E"]];
export const HaliYigin: React.FC<{ x: number; y: number; w?: number; n?: number; seed?: number; burn?: number }> = ({ x, y, w = 360, n = 9, seed = 0, burn = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const c = HALI_C[(i + seed) % HALI_C.length];
      const h = 34 + ((i * 7 + seed) % 3) * 6, ww = w - ((i * 13 + seed) % 5) * 10, yy = -(i + 1) * 40;
      return <g key={i}>
        <rect x={-ww / 2} y={yy} width={ww} height={h} rx={8} fill={c[0]} />
        <rect x={-ww / 2 + 10} y={yy + h * 0.35} width={ww - 20} height={h * 0.3} fill={c[1]} opacity={0.8} />
        {Array.from({ length: 6 }, (_, k) => <rect key={k} x={-ww / 2 + 20 + k * (ww - 40) / 6} y={yy + h * 0.38} width={10} height={h * 0.24} fill={c[2]} />)}
        <rect x={-ww / 2} y={yy} width={ww} height={4} fill="#000" opacity={0.2} />
      </g>;
    })}
    {burn > 0 && <rect x={-w / 2 - 10} y={-n * 40 - 20} width={w + 20} height={n * 40 + 20} fill="#120C08" opacity={0.78 * burn} />}
  </g>
);
export const Kilim: React.FC<{ x: number; y: number; w?: number; h?: number; seed?: number; sway?: number; t?: number }> = ({ x, y, w = 260, h = 380, seed = 0, sway = 0, t = 0 }) => {
  const c = HALI_C[seed % HALI_C.length];
  return (
    <g transform={`translate(${x},${y}) rotate(${sin(t * 1.1 + seed) * sway})`}>
      <rect x={-w / 2 - 10} y={-8} width={w + 20} height={10} rx={5} fill="#6B4A2E" />
      <rect x={-w / 2} y={0} width={w} height={h} fill={c[0]} />
      <rect x={-w / 2 + 14} y={14} width={w - 28} height={h - 28} fill="none" stroke={c[1]} strokeWidth={10} />
      {Array.from({ length: 4 }, (_, k) => <path key={k} d={`M0,${50 + k * (h - 100) / 3} l${w * 0.28},${(h - 100) / 6} l${-w * 0.28},${(h - 100) / 6} l${-w * 0.28},${-(h - 100) / 6}Z`} fill={k % 2 ? c[2] : c[1]} opacity={0.9} />)}
      {Array.from({ length: 12 }, (_, k) => <rect key={`f${k}`} x={-w / 2 + k * (w / 12) + 4} y={h} width={3} height={18} fill={c[1]} />)}
    </g>
  );
};

// ───────── duvardaki fotoğraf (usta + çırak) ─────────
export const NURI_GENC: Outfit = { top: "#6B5A48", top2: "#54463A", kind: "vest", inner: "#EDE6DA", hairColor: "#2A221C", mustache: true, mustacheColor: "#2A221C", shoes: "#2A2018" };
export const KENAN_COCUK: Outfit = { top: "#6E7A86", top2: "#58626C", kind: "sweater", hairColor: "#2A221C", apron: "#8A7A66", shoes: "#2A2018" };
export const FotoCerceve: React.FC<{ t: number; x?: number; y?: number; s?: number; crack?: number; soot?: number; wipe?: number; glow?: number }> = ({ t, x = 960, y = 540, s = 1, crack = 0, soot = 0, wipe = 0, glow = 0 }) => {
  const id = `sepia${Math.round(s * 100)}${x}`;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs>
        <filter id={id}><feColorMatrix type="matrix" values="0.36 0.62 0.13 0 0.03  0.32 0.56 0.11 0 0.02  0.25 0.44 0.09 0 0  0 0 0 1 0" /></filter>
        <clipPath id={`${id}c`}><rect x={-230} y={-170} width={460} height={340} /></clipPath>
      </defs>
      {glow > 0 && <rect x={-300} y={-240} width={600} height={480} fill="#FFE7A8" opacity={0.18 * glow} rx={20} />}
      <rect x={-262} y={-202} width={524} height={404} rx={6} fill="#3E2A1A" />
      <rect x={-248} y={-188} width={496} height={376} fill="#E6DCC8" />
      <g clipPath={`url(#${id}c)`} filter={`url(#${id})`}>
        <rect x={-230} y={-170} width={460} height={340} fill="#D8CDB6" />
        {/* dükkân önü: tente, halılar */}
        <rect x={-230} y={-170} width={460} height={70} fill="#8C7A64" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-230 + i * 58} y={-110} width={29} height={22} fill="#6E5E4A" />)}
        <rect x={-210} y={-80} width={110} height={220} fill="#7A4A3A" /><rect x={-196} y={-60} width={82} height={180} fill="none" stroke="#C9A26A" strokeWidth={6} />
        <rect x={120} y={-80} width={100} height={220} fill="#4A5A6A" /><rect x={132} y={-62} width={76} height={184} fill="none" stroke="#B8A27A" strokeWidth={6} />
        <rect x={-230} y={140} width={460} height={30} fill="#A89A82" />
        <g transform="translate(-30,170) scale(0.62)"><TFig x={0} y={0} s={1} o={NURI_GENC} t={0} bob={0} mouth="smile" eyes="happy" pose={{ l: [8, 6], r: [62, 30] } as TPose} /></g>
        <g transform="translate(72,170) scale(0.62)"><TFig x={0} y={0} s={0.62} o={KENAN_COCUK} t={0} bob={0} mouth="grin" eyes="happy" pose={P.stand} /></g>
        {/* tanecik */}
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-230 + rnd(i) * 460} cy={-170 + rnd(i + 50) * 340} r={1 + rnd(i + 9) * 1.5} fill="#000" opacity={0.15} />)}
      </g>
      {/* sararmış köşeler */}
      {[[-248, -188], [248, -188], [-248, 188], [248, 188]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={70} fill="#B8962E" opacity={0.25} />)}
      {/* cam yansıması */}
      <path d="M-248,-188 L-120,-188 L-248,-40Z" fill="#FFFFFF" opacity={0.12} />
      {crack > 0 && <g stroke="#F4F4F0" strokeWidth={2.5} fill="none" opacity={0.85 * crack}><path d="M140,-188 L90,-90 L120,-20 L60,80" /><path d="M90,-90 L10,-60 L-40,-110" /><path d="M120,-20 L210,30" /></g>}
      {soot > 0 && <rect x={-262} y={-202} width={524} height={404} fill="#151210" opacity={0.85 * soot * (1 - wipe)} />}
      {soot > 0 && wipe > 0 && wipe < 1 && <path d={`M${-262 + wipe * 524},-202 l40,0 l-60,404 l-40,0Z`} fill="#151210" opacity={0.5} />}
    </g>
  );
};

// ───────── ustanın dükkânı (iç) ─────────
export const Dukkan: React.FC<{ t: number; night?: number; slit?: number; burn?: number; fire?: number; foam?: number; back?: number; photo?: boolean; crack?: number; kenan?: boolean; children?: React.ReactNode; fg?: React.ReactNode }> = ({ t, night = 1, slit = 1, burn = 0, fire = 0, foam = 0, back = 0.25, photo = true, crack = 0, kenan = false, children, fg }) => {
  const wall = kenan ? "#C9B48A" : night ? "#3A2C22" : "#B98E5E";
  return (
    <g>
      <rect width={W} height={H} fill={wall} />
      {/* ahşap raflar */}
      {[260, 520].map((y) => <rect key={y} x={0} y={y} width={W} height={16} fill={night ? "#2A1E16" : "#6B4A2E"} />)}
      <rect x={0} y={820} width={W} height={260} fill={night ? "#241A14" : "#8A6A48"} />
      {/* kilimler */}
      <Kilim x={320} y={60} w={240} h={330} seed={kenan ? 3 : 0} t={t} sway={0.6} />
      {!kenan && <Kilim x={1260} y={60} w={220} h={300} seed={2} t={t} sway={0.5} />}
      {kenan && <Kilim x={1300} y={70} w={260} h={330} seed={4} t={t} sway={0.5} />}
      {/* fotoğraf */}
      {photo && !kenan && <FotoCerceve t={t} x={800} y={330} s={0.42} crack={crack} soot={burn * 0.6} />}
      {/* arka kapı */}
      {!kenan && <g transform="translate(1560,380)">
        <rect x={-10} y={-10} width={240} height={470} fill={night ? "#1C140F" : "#5A3A22"} />
        <rect width={220} height={450} fill="#07080A" />
        <rect x={60} y={120} width={40} height={14} fill="#2EC27E" opacity={0.25} />
        <path d={`M0,0 L${220 * (1 - back)},${40 * back} L${220 * (1 - back)},${450 - 40 * back} L0,450Z`} fill={night ? "#4A3424" : "#7A5232"} />
        <circle cx={220 * (1 - back) - 24} cy={240} r={8} fill="#C9A24A" />
      </g>}
      {/* halı yığınları */}
      <HaliYigin x={300} y={1000} w={420} n={12} seed={1} burn={burn * 0.5} />
      <HaliYigin x={960} y={1010} w={380} n={7} seed={3} burn={burn} />
      <HaliYigin x={kenan ? 1500 : 1300} y={1000} w={300} n={10} seed={kenan ? 2 : 4} burn={burn * 0.4} />
      {/* kenan'ın dükkânı: tezgâh + çay + şarjdaki telefon */}
      {kenan && <g>
        <rect x={1050} y={700} width={420} height={130} rx={10} fill="#6B4A2E" /><rect x={1040} y={690} width={440} height={20} rx={6} fill="#8A6038" />
      </g>}
      {/* is / yanık: karakterlerin ARKASINDA kalsın, yüzler görünsün */}
      {burn > 0 && <rect width={W} height={H} fill="url(#isGrad)" opacity={burn} />}
      <defs><radialGradient id="isGrad" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#0C0907" stopOpacity="0.55" /><stop offset="1" stopColor="#0C0907" stopOpacity="0.2" /></radialGradient></defs>
      {children}
      {/* kepenk aralığından gelen ince ışık */}
      {night > 0 && slit > 0 && <g>
        <path d={`M0,1060 L${W},1060 L${W},1080 L0,1080Z`} fill="#CFE6FF" opacity={0.25 * slit} />
        <path d={`M200,1060 L1700,1060 L1900,880 L20,880Z`} fill="#BFD8FF" opacity={0.05 * slit} />
      </g>}
      {fire > 0 && <Ates t={t} x={960} y={1000} w={520} k={fire} />}
      {foam > 0 && <Kopuk t={t} x={960} y={860} k={foam} />}
      {night > 0 && <rect width={W} height={H} fill="#06080C" opacity={0.42 * night * (1 - fire * 0.6)} />}
      {fg}
    </g>
  );
};

// ───────── ateş, duman, köpük, su ─────────
export const Ates: React.FC<{ t: number; x: number; y: number; w?: number; k?: number }> = ({ t, x, y, w = 400, k = 1 }) => {
  const n = 9;
  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={-80 * k} rx={w * 0.9} ry={260 * k} fill="#FF7A1A" opacity={0.22 * k} />
      {Array.from({ length: n }, (_, i) => {
        const xx = -w / 2 + (i + 0.5) * (w / n), hh = (160 + rnd(i) * 220) * k * (0.85 + 0.15 * sin(t * 9 + i * 1.7));
        const sw = sin(t * 7 + i * 2.1) * 18;
        return <g key={i}>
          <path d={`M${xx - 40},0 Q${xx - 50 + sw},${-hh * 0.5} ${xx + sw},${-hh} Q${xx + 50 + sw},${-hh * 0.5} ${xx + 40},0Z`} fill="#FF6A1A" opacity={0.9} />
          <path d={`M${xx - 24},0 Q${xx - 28 + sw},${-hh * 0.35} ${xx + sw * 0.6},${-hh * 0.7} Q${xx + 28 + sw},${-hh * 0.35} ${xx + 24},0Z`} fill="#FFB23A" />
          <path d={`M${xx - 10},0 Q${xx - 10},${-hh * 0.2} ${xx + sw * 0.3},${-hh * 0.4} Q${xx + 10},${-hh * 0.2} ${xx + 10},0Z`} fill="#FFF0A8" />
        </g>;
      })}
      {Array.from({ length: 14 }, (_, i) => { const p = (t * 0.8 + rnd(i)) % 1; return <circle key={`k${i}`} cx={(rnd(i + 3) - 0.5) * w + sin(t * 3 + i) * 20} cy={-p * 520 * k} r={3} fill="#FFD27A" opacity={(1 - p) * k} />; })}
    </g>
  );
};
export const Duman: React.FC<{ t: number; k?: number; y?: number; c?: string }> = ({ t, k = 1, y = 0, c = "#2A2622" }) => (
  <g opacity={k}>
    {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={(i * 230 + t * 18 * (i % 2 ? 1 : -1)) % (W + 300) - 150} cy={y + 80 + (i % 3) * 60} rx={260} ry={90} fill={c} opacity={0.5} />)}
  </g>
);
export const Kopuk: React.FC<{ t: number; x: number; y: number; k?: number }> = ({ t, x, y, k = 1 }) => (
  <g transform={`translate(${x},${y})`} opacity={k}>
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 700 * k + sin(t * 2 + i) * 20} cy={(rnd(i + 7) - 0.5) * 300 * k} r={90 + rnd(i + 2) * 80} fill="#F2F4F6" opacity={0.55} />)}
  </g>
);
export const Su: React.FC<{ t: number; x: number; y: number; k?: number; dir?: 1 | -1 }> = ({ t, x, y, k = 1, dir = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${dir},1)`} opacity={k}>
    {Array.from({ length: 22 }, (_, i) => { const p = ((t * 2.2 + rnd(i)) % 1); return <circle key={i} cx={p * 360 + rnd(i + 1) * 30} cy={p * p * 300 + (rnd(i + 4) - 0.5) * 40} r={7 + rnd(i) * 7} fill="#9FD9F5" opacity={0.85 - p * 0.5} />; })}
  </g>
);

// ───────── yangın tüpü, tencere, fener, kelepçe ─────────
export const Tup: React.FC<{ x: number; y: number; s?: number; pin?: number }> = ({ x, y, s = 1, pin = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-46} y={-260} width={92} height={260} rx={40} fill="#C62828" />
    <rect x={-46} y={-200} width={92} height={70} fill="#F2F2F2" /><text x={0} y={-155} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={24} fill="#C62828">YANGIN</text>
    <rect x={-18} y={-300} width={36} height={44} fill="#333" /><path d="M18,-290 q60,10 70,70" stroke="#222" strokeWidth={12} fill="none" />
    <rect x={-40} y={-318} width={80} height={16} rx={6} fill="#555" transform={`rotate(${-pin * 20} -40 -310)`} />
    <circle cx={30 + pin * 40} cy={-300 - pin * 30} r={10} fill="none" stroke="#C9A24A" strokeWidth={5} />
  </g>
);
export const Tencere: React.FC<{ x: number; y: number; s?: number; tilt?: number; t?: number }> = ({ x, y, s = 1, tilt = 0, t = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${tilt})`}>
    <path d="M-90,-120 H90 L78,0 H-78Z" fill="#B8BCC2" /><rect x={-100} y={-130} width={200} height={16} rx={8} fill="#D5D9DE" />
    <rect x={-130} y={-112} width={40} height={12} rx={6} fill="#555" /><rect x={90} y={-112} width={40} height={12} rx={6} fill="#555" />
    <ellipse cx={0} cy={-118} rx={84} ry={10} fill="#7FC4E8" opacity={0.9 + 0.1 * sin(t * 8)} />
  </g>
);
export const FenerIsik: React.FC<{ x: number; y: number; ang: number; len?: number; op?: number }> = ({ x, y, ang, len = 900, op = 0.22 }) => (
  <g transform={`translate(${x},${y}) rotate(${ang})`}>
    <path d={`M0,-10 L${len},-170 L${len},170 L0,10Z`} fill="#FFF3C4" opacity={op} />
    <path d={`M0,-6 L${len},-80 L${len},80 L0,6Z`} fill="#FFF8DC" opacity={op * 0.8} />
  </g>
);
export const Kelepce: React.FC<{ t: number; close?: number }> = ({ t, close = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#0D1016" />
    <g transform={`translate(960,560) rotate(${sin(t) * 2})`}>
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * (230 - 60 * close)},0)`}>
        <rect x={-260} y={-120} width={520} height={240} rx={110} fill="#E8B48E" transform={`rotate(${sd * 6})`} opacity={0.95} />
        <circle r={150} fill="none" stroke="#C9CED6" strokeWidth={34} /><circle r={150} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.5} strokeDasharray="60 400" />
      </g>)}
      <g opacity={1}>{Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={-60 + i * 40} cy={0} rx={24} ry={14} fill="none" stroke="#B8BEC6" strokeWidth={10} />)}</g>
    </g>
  </g>
);

// ───────── kuyumcu vitrini (saatler) ─────────
const hm = (s: string): [number, number] => { const m = /(\d+):(\d+)/.exec(s); return m ? [Number(m[1]), Number(m[2])] : [0, 0]; };
export const Vitrin: React.FC<{ t: number; saat: string; zoom?: boolean }> = ({ t, saat }) => {
  const [h, m] = hm(saat);
  const sec = Math.floor(t * 1) * 6;
  return (
    <g>
      <rect width={W} height={H} fill="#12100E" />
      <rect x={120} y={90} width={1680} height={900} rx={10} fill="#1C1A18" stroke="#6B5A3A" strokeWidth={8} />
      <rect x={140} y={110} width={1640} height={860} fill="#2A2018" />
      {Array.from({ length: 15 }, (_, i) => {
        const cx = 330 + (i % 5) * 315, cy = 260 + Math.floor(i / 5) * 280, r = 92 + (i % 3) * 8;
        const dig = i === 7;
        return <g key={i} transform={`translate(${cx},${cy})`}>
          <rect x={-r - 10} y={r * 0.7} width={2 * r + 20} height={30} rx={8} fill="#3E2E22" />
          {dig ? <g><rect x={-r} y={-r * 0.55} width={2 * r} height={r * 1.1} rx={14} fill="#0A0A0A" stroke="#C9A24A" strokeWidth={6} /><text y={r * 0.25} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={r * 0.62} fill="#FF4A3A">{saat}</text></g> : <g>
            <circle r={r + 10} fill={i % 2 ? "#C9A24A" : "#D8D8D8"} /><circle r={r} fill="#F7F2E4" />
            {Array.from({ length: 12 }, (_, k) => <rect key={k} x={-2} y={-r + 8} width={4} height={k % 3 ? 8 : 16} fill="#333" transform={`rotate(${k * 30})`} />)}
            <rect x={-5} y={-r * 0.5} width={10} height={r * 0.55} rx={5} fill="#1A1A1A" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
            <rect x={-3.5} y={-r * 0.82} width={7} height={r * 0.88} rx={3.5} fill="#1A1A1A" transform={`rotate(${m * 6})`} />
            <rect x={-1.2} y={-r * 0.88} width={2.4} height={r * 0.98} fill="#C0392B" transform={`rotate(${sec + i * 0})`} />
            <circle r={6} fill="#C0392B" />
          </g>}
        </g>;
      })}
      <path d="M140,110 L700,110 L140,600Z" fill="#FFFFFF" opacity={0.05} />
      <rect x={140} y={110} width={1640} height={860} fill="#7FF0C0" opacity={0.05} />
    </g>
  );
};

// ───────── demir çarşı kapısı (içeriden) ─────────
export const KapiIc: React.FC<{ t: number; taxi?: number; children?: React.ReactNode; shake?: number; out?: "night" | "siren" }> = ({ t, taxi = 0, children, shake = 0, out = "night" }) => {
  const sx = shake ? sin(t * 60) * 6 * shake : 0;
  const siren = out === "siren";
  return (
    <g>
      <rect width={W} height={H} fill="#1E1B18" />
      {/* taş kemer */}
      <path d="M300,1080 L300,420 Q960,40 1620,420 L1620,1080Z" fill="#3A342E" />
      {/* dışarısı */}
      <g>
        <path d="M400,1080 L400,450 Q960,140 1520,450 L1520,1080Z" fill={siren ? "#1A1A36" : "#0E1626"} />
        <rect x={400} y={820} width={1120} height={260} fill="#1A2230" />
        {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={560 + i * 170} cy={900 + (i % 2) * 30} rx={70} ry={10} fill="#FFD37A" opacity={0.18} />)}
        {/* sokak lambası */}
        <g transform="translate(1260,820)"><rect x={-6} y={-460} width={12} height={460} fill="#2A2E33" /><path d="M0,-460 q60,0 80,40" stroke="#2A2E33" strokeWidth={10} fill="none" /><circle cx={80} cy={-410} r={18} fill="#FFE7A0" /><circle cx={80} cy={-410} r={120} fill="#FFD37A" opacity={0.12} /><ellipse cx={80} cy={70} rx={90} ry={14} fill="#FFD37A" opacity={0.25} /></g>
        {/* taksi ışıkları */}
        {taxi > 0 && <g transform={`translate(${lerp(300, 1650, (t * 0.18) % 1)},800)`} opacity={taxi}><rect x={-90} y={-46} width={180} height={50} rx={16} fill="#E8B83A" /><rect x={-50} y={-78} width={100} height={34} rx={10} fill="#2A2E33" /><rect x={-18} y={-92} width={36} height={14} fill="#FFF3C0" /><circle cx={92} cy={-24} r={10} fill="#FFF8DC" /><ellipse cx={180} cy={-24} rx={110} ry={20} fill="#FFF8DC" opacity={0.2} /></g>}
        {siren && <rect x={400} y={140} width={1120} height={940} fill={sin(t * 9) > 0 ? "#2E5BFF" : "#FF2E3A"} opacity={0.22} />}
      </g>
      {/* demir parmaklık */}
      <g transform={`translate(${sx},0)`}>
        {Array.from({ length: 22 }, (_, i) => <rect key={i} x={410 + i * 52} y={300} width={14} height={780} fill="#14161A" />)}
        <rect x={400} y={600} width={1120} height={16} fill="#14161A" /><rect x={400} y={860} width={1120} height={16} fill="#14161A" />
        <rect x={940} y={700} width={60} height={90} rx={8} fill="#2A2E33" /><circle cx={970} cy={735} r={10} fill="#0A0A0A" />
      </g>
      {/* kitabe */}
      <rect x={760} y={220} width={400} height={70} rx={6} fill="#2F4F3E" /><text x={960} y={268} textAnchor="middle" fontFamily="serif" fontSize={40} fill="#E8C27A">۞ ۞ ۞</text>
      {children}
    </g>
  );
};
// dışarıdan kapı (kapak sahnesi): kahraman parmaklıkların arkasında, geride turuncu ışık
export const KapiDis: React.FC<{ t: number; glow?: number; kid?: React.ReactNode }> = ({ t, glow = 0.6, kid }) => (
  <g>
    <rect width={W} height={H} fill="#0B1220" />
    <path d="M260,1080 L260,380 Q960,0 1660,380 L1660,1080Z" fill="#4A4038" />
    <path d="M380,1080 L380,430 Q960,110 1540,430 L1540,1080Z" fill="#14100C" />
    {/* içerideki koridor + turuncu */}
    <path d="M700,1080 L900,560 L1020,560 L1220,1080Z" fill="#2A1E16" />
    <ellipse cx={960} cy={560} rx={260} ry={200} fill="#FF7A1A" opacity={0.18 * glow * (0.8 + 0.2 * sin(t * 5))} />
    <circle cx={960} cy={520} r={10} fill="#2EC27E" opacity={0.6} />
    {kid}
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={392 + i * 52} y={280} width={16} height={800} fill="#0A0B0E" />)}
    <rect x={380} y={600} width={1160} height={18} fill="#0A0B0E" /><rect x={380} y={880} width={1160} height={18} fill="#0A0B0E" />
    <rect x={700} y={180} width={520} height={80} rx={6} fill="#2F4F3E" /><text x={960} y={236} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={40} fill="#E8C27A">KAPALIÇARŞI</text>
    <rect width={W} height={H} fill="url(#kdV)" /><defs><radialGradient id="kdV" cx="0.5" cy="0.55" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.75" /></radialGradient></defs>
  </g>
);

// ───────── meyve suyu dükkânı buzdolabı, simit, çuval, çeşme ─────────
export const Buzdolabi: React.FC<{ t: number; open?: number; missing?: boolean; simit?: boolean }> = ({ t, open = 1, missing = true, simit = true }) => (
  <g>
    <rect width={W} height={H} fill="#1A1816" />
    <rect x={0} y={880} width={W} height={200} fill="#24201C" />
    <g transform="translate(700,120)">
      <rect width={520} height={780} rx={14} fill="#D8DDE2" />
      <rect x={20} y={20} width={480} height={740} fill="#EAF6FF" />
      <rect x={20} y={20} width={480} height={740} fill="#BFF0FF" opacity={0.25 + 0.05 * sin(t * 30)} />
      {[0, 1, 2, 3].map((r) => <g key={r}><rect x={30} y={190 + r * 180} width={460} height={8} fill="#B8C2CC" />
        {Array.from({ length: 6 }, (_, c) => (missing && r === 1 && c === 3) ? null : <g key={c} transform={`translate(${70 + c * 76},${186 + r * 180})`}><rect x={-20} y={-130} width={40} height={130} rx={10} fill={["#F28C28", "#E84A5F", "#F6C445", "#7DC95E"][(c + r) % 4]} opacity={0.85} /><rect x={-10} y={-152} width={20} height={24} rx={4} fill="#333" /><rect x={-20} y={-90} width={40} height={36} fill="#FFFFFF" opacity={0.7} /></g>)}
      </g>)}
      {missing && <rect x={286} y={226} width={60} height={140} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 8" opacity={0.7} />}
      {/* açık kapı */}
      <path d={`M520,0 L${520 + 380 * open},${60 * open} L${520 + 380 * open},${780 - 60 * open} L520,780Z`} fill="#CFE4F2" opacity={0.55} stroke="#AEB8C2" strokeWidth={6} />
    </g>
    <rect x={0} y={0} width={W} height={H} fill="#BFF0FF" opacity={0.06} />
    {simit && <g transform="translate(540,960) rotate(-18)"><path d="M-80,0 A80,58 0 0 1 80,0" stroke="#B5652E" strokeWidth={34} fill="none" strokeLinecap="round" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-74 + i * 10} cy={-Math.sqrt(Math.max(0, 1 - ((-74 + i * 10) / 80) ** 2)) * 58 + (i % 2) * 6 - 4} r={3} fill="#F2E2B8" />)}</g>}
  </g>
);
export const Cuval: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-140,0 Q-170,-160 -110,-260 L110,-260 Q170,-160 140,0Z" fill="#D9D2C2" stroke="#B8AE98" strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-150 + i * 60} y1={-240} x2={-140 + i * 56} y2={-10} stroke="#C2B8A2" strokeWidth={3} />)}
    {open > 0 && <g opacity={open}>
      <rect x={-120} y={-330} width={110} height={90} fill="#B88A55" transform="rotate(-12)" /><rect x={0} y={-320} width={120} height={80} fill="#C99A62" transform="rotate(8)" />
      <rect x={-40} y={-360} width={34} height={90} rx={10} fill="#BFE6F5" opacity={0.85} transform="rotate(20)" /><rect x={60} y={-350} width={30} height={80} rx={10} fill="#E8F6FF" opacity={0.8} transform="rotate(-25)" />
    </g>}
    <path d="M-110,-260 Q0,-300 110,-260" stroke="#8C836E" strokeWidth={8} fill="none" />
  </g>
);
export const Cesme: React.FC<{ t: number; flow?: number; night?: number; children?: React.ReactNode }> = ({ t, flow = 0.4, night = 1, children }) => (
  <g>
    <rect width={W} height={H} fill={night ? "#221F1C" : "#C9B08A"} />
    <rect x={0} y={900} width={W} height={180} fill={night ? "#1A1815" : "#A08868"} />
    <g transform="translate(960,900)">
      <path d="M-420,0 L-420,-560 Q0,-860 420,-560 L420,0Z" fill={night ? "#5A544C" : "#E8E0D0"} />
      <path d="M-330,0 L-330,-500 Q0,-720 330,-500 L330,0Z" fill={night ? "#3E3A34" : "#D2C8B4"} />
      <path d="M-200,-520 Q0,-640 200,-520" stroke={night ? "#6E665C" : "#B8AC96"} strokeWidth={10} fill="none" />
      {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-160 + i * 80} cy={-420} r={22} fill="none" stroke={night ? "#6E665C" : "#B8AC96"} strokeWidth={6} />)}
      <rect x={-260} y={-120} width={520} height={120} rx={10} fill={night ? "#4A453E" : "#DDD3C0"} />
      <rect x={-30} y={-330} width={60} height={40} rx={8} fill="#A88A4A" /><path d="M0,-300 v40" stroke="#A88A4A" strokeWidth={22} strokeLinecap="round" />
      {flow > 0 && <rect x={-8} y={-262} width={16} height={150} fill="#BFE6F5" opacity={0.7 * flow + 0.1 * sin(t * 20)} />}
      {flow > 0 && <ellipse cx={0} cy={-112} rx={60 * flow} ry={10} fill="#BFE6F5" opacity={0.5} />}
    </g>
    {children}
    {night > 0 && <rect width={W} height={H} fill="#06080C" opacity={0.35} />}
  </g>
);

// ───────── kubbe (aşağıdan bakış) + kiremit boşluğu + çakmak + yüz ─────────
export const KENAN: Outfit = { top: "#2F4F3E", top2: "#253F31", kind: "vest", inner: "#EEF0EE", hairColor: "#1E1A18", mustache: true, mustacheColor: "#1E1A18", stubble: "#2A2A2A", shoes: "#1E1A18" };
export const Kubbe: React.FC<{ t: number; open?: number; flame?: number; face?: number; dust?: number; fall?: number }> = ({ t, open = 0, flame = 0, face = 0, dust = 0, fall = -1 }) => (
  <g>
    <rect width={W} height={H} fill="#141210" />
    <circle cx={960} cy={540} r={620} fill="#2A2622" />
    {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={960} cy={540} r={560 - k * 110} fill="none" stroke="#3A342E" strokeWidth={30} />)}
    {Array.from({ length: 16 }, (_, k) => <line key={k} x1={960} y1={540} x2={960 + cos(k * Math.PI / 8) * 620} y2={540 + sin(k * Math.PI / 8) * 620} stroke="#3A342E" strokeWidth={10} />)}
    <defs><clipPath id="kubbeDelik"><path d={`M${960 - 160 * open},${470} L${960 + 130 * open},${450} L${960 + 170 * open},${560} L${960 - 120 * open},${600}Z`} /></clipPath></defs>
    {open > 0 && <g>
      <path d={`M${960 - 160 * open},${470} L${960 + 130 * open},${450} L${960 + 170 * open},${560} L${960 - 120 * open},${600}Z`} fill="#0A1020" />
      <g clipPath="url(#kubbeDelik)">
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={820 + rnd(i) * 300} cy={430 + rnd(i + 4) * 180} r={2} fill="#FFFFFF" opacity={0.6} />)}
        {face > 0 && <g opacity={face}><g transform="translate(960,1060) scale(1.7)"><TFig x={0} y={0} s={1} o={KENAN} t={t} mouth="flat" brow="angry" eyes="squint" lookY={1} pose={P.hold} /></g></g>}
        {flame > 0 && <g transform={`translate(${985},${520})`}><ellipse rx={150} ry={150} fill="#FF9A3A" opacity={0.25 * flame} /><path d={`M0,0 q-12,-26 0,-${42 + sin(t * 20) * 6} q12,26 0,${42 + sin(t * 20) * 6}`} fill="#FFC24A" opacity={flame} /><rect x={-10} y={0} width={20} height={34} rx={4} fill="#C0392B" opacity={flame} /></g>}
        {face > 0 && <rect x={700} y={380} width={520} height={260} fill="#FF7A1A" opacity={0.18 * flame} style={{ mixBlendMode: "screen" }} />}
      </g>
      {/* kalkık kiremitler */}
      <rect x={960 - 200 * open} y={430} width={120} height={50} fill="#9A4A2A" transform={`rotate(${-30 * open} ${960 - 200 * open} 455)`} />
      <rect x={960 + 150 * open} y={420} width={110} height={50} fill="#8A3E22" transform={`rotate(${24 * open} ${960 + 150 * open} 445)`} />
    </g>}
    {dust > 0 && Array.from({ length: 30 }, (_, i) => { const p = (t * 0.5 + rnd(i)) % 1; return <circle key={i} cx={900 + rnd(i + 2) * 140} cy={520 + p * 560} r={2} fill="#D8CDB6" opacity={dust * (1 - p)} />; })}
    {fall >= 0 && <g transform={`translate(${985 + fall * 40},${540 + fall * fall * 600}) rotate(${fall * 300})`}><rect x={-22} y={-70} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} /><rect x={-12} y={-100} width={24} height={34} fill="#E8D9B0" /><path d={`M0,-100 q-10,-24 0,-${36 + sin(t * 25) * 5} q10,24 0,${36 + sin(t * 25) * 5}`} fill="#FFB23A" /></g>}
    <rect width={W} height={H} fill="url(#kbV)" /><defs><radialGradient id="kbV" cx="0.5" cy="0.5" r="0.7"><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient></defs>
  </g>
);

// ───────── çatı (dışarıdan, gece): kubbeler, iskele, tamirat ─────────
export const Cati: React.FC<{ t: number; man?: number; lighter?: number; scaff?: boolean }> = ({ t, man = 0, lighter = 0, scaff = true }) => (
  <g>
    <rect width={W} height={H} fill="#0A1226" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 40) * 380} r={1.5} fill="#FFF" opacity={0.4 + 0.4 * sin(t * 2 + i)} />)}
    <circle cx={1620} cy={180} r={48} fill="#F2EBD0" opacity={0.85} />
    {/* uzak minare + kubbe siluetleri */}
    <path d="M0,640 L120,640 Q200,520 280,640 L420,640 L430,360 L440,640 L700,640 Q820,470 940,640 L1920,640 L1920,1080 L0,1080Z" fill="#141C30" />
    {/* çarşı kubbeleri (yakın) */}
    {Array.from({ length: 7 }, (_, i) => { const x = 140 + i * 280; return <g key={i}><path d={`M${x - 140},900 Q${x},${700 - (i % 2) * 30} ${x + 140},900Z`} fill="#3A3E48" /><path d={`M${x - 140},900 Q${x},${700 - (i % 2) * 30} ${x + 140},900`} stroke="#4E5462" strokeWidth={6} fill="none" />{Array.from({ length: 5 }, (_, k) => <path key={k} d={`M${x - 120 + k * 60},${880 - (k === 2 ? 150 : 90)} v20`} stroke="#2A2E36" strokeWidth={4} />)}</g>; })}
    <rect x={0} y={900} width={W} height={180} fill="#2A2E36" />
    {scaff && <g opacity={0.9}>{[760, 900, 1040].map((x) => <rect key={x} x={x} y={720} width={10} height={360} fill="#8A7A5A" />)}<rect x={740} y={760} width={330} height={10} fill="#8A7A5A" /><rect x={740} y={860} width={330} height={10} fill="#8A7A5A" /><rect x={760} y={760} width={290} height={300} fill="#5A7A9A" opacity={0.15} />
      <path d="M760,760 L1050,860 M1050,760 L760,860" stroke="#8A7A5A" strokeWidth={4} /></g>}
    {man > 0 && <g opacity={man}><TFig x={1180} y={905} s={0.52} o={KENAN} t={t} mouth="flat" brow="angry" eyes="squint" dir={-1} pose={lighter ? P.hand : P.stand} /></g>}
    {lighter > 0 && <g transform="translate(1146,760)"><circle r={80} fill="#FF9A3A" opacity={0.25 * lighter} /><path d={`M0,0 q-8,-18 0,-${28 + sin(t * 20) * 4} q8,18 0,${28 + sin(t * 20) * 4}`} fill="#FFC24A" opacity={lighter} /></g>}
  </g>
);

// ───────── hastane koridoru, karakol odası ─────────
export const Hastane: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <rect width={W} height={H} fill="#DDE6E2" />
    <path d={`M0,${H} L820,560 L1100,560 L${W},${H}Z`} fill="#B9C6C2" />
    <path d="M0,0 L820,420 L1100,420 L1920,0Z" fill="#EEF3F1" />
    {Array.from({ length: 5 }, (_, i) => { const k = 1 / (1 + i * 0.7); return <rect key={i} x={960 - 260 * k} y={420 - 300 * k} width={520 * k} height={26 * k} rx={6} fill="#FFFFFF" opacity={0.95 - 0.04 * (sin(t * 40 + i) > 0.97 ? 1 : 0)} />; })}
    <rect x={0} y={500} width={W} height={18} fill="#7FB8A8" opacity={0.6} />
    {[200, 1600].map((x) => <g key={x}><rect x={x} y={300} width={220} height={480} fill="#C9D6D2" stroke="#9FB2AC" strokeWidth={6} /><rect x={x + 40} y={340} width={140} height={120} fill="#A8C8D8" opacity={0.6} /></g>)}
    {children}
    <rect width={W} height={H} fill="#E8FFF6" opacity={0.08} />
  </g>
);
export const Karakol: React.FC<{ t: number; children?: React.ReactNode; fg?: React.ReactNode; morning?: number }> = ({ t, children, fg, morning = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#8FA39A" />
    <rect x={0} y={0} width={W} height={70} fill="#7A8E85" />
    <rect x={0} y={760} width={W} height={320} fill="#5E6E66" />
    {/* jaluzili pencere */}
    <g transform="translate(1320,150)">
      <rect x={-12} y={-12} width={444} height={364} fill="#6E7E76" />
      <rect width={420} height={340} fill="#F6E7B8" opacity={0.7 * morning + 0.2} />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={0} y={i * 24} width={420} height={14} fill="#C9CFC9" />)}
    </g>
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M1320,${170 + i * 50} L${700 - i * 40},${800 + i * 30} L${760 - i * 40},${810 + i * 30} L1320,${184 + i * 50}Z`} fill="#FFF1C4" opacity={0.05 * morning} />)}
    {/* duvar saati + pano */}
    <g transform="translate(300,220)"><circle r={60} fill="#3A3A40" /><circle r={52} fill="#EEE" /><rect x={-3} y={-30} width={6} height={32} fill="#222" transform="rotate(210)" /><rect x={-2} y={-44} width={4} height={46} fill="#222" /></g>
    <rect x={520} y={150} width={360} height={240} fill="#C9A36A" /><rect x={540} y={170} width={100} height={70} fill="#FFF" transform="rotate(-3 590 205)" /><rect x={660} y={180} width={90} height={60} fill="#FFF7C8" /><rect x={770} y={176} width={90} height={110} fill="#FFF" transform="rotate(4 815 230)" />
    {children}
    {/* masa (önde) */}
    <rect x={480} y={760} width={960} height={40} rx={8} fill="#7A6A58" />
    <rect x={520} y={800} width={20} height={280} fill="#4A4038" /><rect x={1380} y={800} width={20} height={280} fill="#4A4038" />
    {fg}
    <rect width={W} height={H} fill="#E8FFF0" opacity={0.05} />
  </g>
);
export const Dosya: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-160} y={-20} width={320} height={22} rx={4} fill="#C9A24A" />
    <path d={`M-160,-20 L${-160 + 0},${-20 - 200 * (1 - open)} L160,${-20 - 200 * (1 - open)} L160,-20Z`} fill="#D9B45A" opacity={0.9} />
    <rect x={-140} y={-16} width={280} height={14} fill="#FFFFFF" opacity={open} />
  </g>
);

// ───────── telefon kaydı (112), güvenlik kamerası karesi ─────────
export const SesKaydi: React.FC<{ t: number; a: number; on?: number }> = ({ t, a, on = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#10141C" />
    <g transform="translate(960,540)">
      <rect x={-300} y={-470} width={600} height={940} rx={60} fill="#1E2430" stroke="#3A4250" strokeWidth={8} />
      <rect x={-270} y={-420} width={540} height={840} rx={30} fill="#0B0E14" />
      <text x={0} y={-320} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={54} fill="#FF4A3A">112</text>
      <text x={0} y={-260} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={30} fill="#C9D2E0">ACİL ÇAĞRI KAYDI</text>
      <text x={0} y={-200} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={40} fill="#F6C445">03:04</text>
      {Array.from({ length: 46 }, (_, i) => { const live = (t - a) * 18 > i; const h = live && on ? 20 + Math.abs(sin(i * 1.7 + t * 14)) * 140 * (0.4 + rnd(i)) : 14; return <rect key={i} x={-230 + i * 10} y={-h / 2} width={6} height={h} rx={3} fill={live ? "#2EE6D0" : "#3A4250"} />; })}
      <circle cx={0} cy={260} r={70} fill="#2EE6D0" opacity={0.15} /><path d="M-18,230 L30,260 L-18,290Z" fill="#2EE6D0" />
    </g>
  </g>
);
export const MOTOR_C = "#E8742A";
export const Motor: React.FC<{ x: number; y: number; s?: number; ticket?: number; t?: number }> = ({ x, y, s = 1, ticket = 0, t = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cx={-170} cy={-70} r={70} fill="#151515" /><circle cx={-170} cy={-70} r={30} fill="#888" />
    <circle cx={190} cy={-70} r={70} fill="#151515" /><circle cx={190} cy={-70} r={30} fill="#888" />
    <path d="M-170,-70 L-60,-170 L120,-170 L190,-70" stroke="#333" strokeWidth={22} fill="none" />
    <path d="M-120,-170 Q-20,-250 110,-180 L130,-140 L-100,-140Z" fill="#2A2E33" />
    <rect x={-210} y={-330} width={170} height={150} rx={14} fill={MOTOR_C} /><rect x={-200} y={-300} width={150} height={20} fill="#FFFFFF" opacity={0.5} />
    <path d="M150,-170 L180,-290 L240,-300" stroke="#333" strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={248} cy={-300} r={14} fill="#FFF3C0" />
    {ticket > 0 && <g opacity={ticket} transform={`translate(-10,-200) rotate(${-6 + sin(t * 3) * 3})`}><rect x={-60} y={-40} width={120} height={80} fill="#FFFDF2" stroke="#C0392B" strokeWidth={4} /><text x={0} y={-6} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={18} fill="#C0392B">CEZA</text><rect x={-40} y={10} width={80} height={5} fill="#999" /><rect x={-40} y={22} width={60} height={5} fill="#999" /></g>}
  </g>
);
export const Kamera: React.FC<{ t: number; stamp: string }> = ({ t, stamp }) => (
  <g>
    <Foto n="kapi.jpg" gray dark={0.45} tintOp={0} />
    <Motor x={1320} y={1000} s={0.55} />
    <rect width={W} height={H} fill="#2A3A2A" opacity={0.25} />
    {Array.from({ length: 54 }, (_, i) => <rect key={i} x={0} y={i * 20} width={W} height={2} fill="#000" opacity={0.18} />)}
    <rect x={0} y={((t * 140) % 1200) - 100} width={W} height={60} fill="#FFFFFF" opacity={0.04} />
    <text x={60} y={90} fontFamily="monospace" fontWeight={700} fontSize={46} fill="#E8F0E8">{stamp}</text>
    <text x={60} y={150} fontFamily="monospace" fontSize={36} fill="#E8F0E8">KAM-04 · NURUOSMANİYE KAPISI</text>
    <circle cx={1820} cy={80} r={16} fill="#FF2E2E" opacity={sin(t * 6) > 0 ? 1 : 0.2} /><text x={1790} y={92} textAnchor="end" fontFamily="monospace" fontSize={36} fill="#E8F0E8">REC</text>
  </g>
);

// ───────── çekmece (arama), anahtar, paket, telefon ekranı ─────────
export const Anahtar: React.FC<{ x: number; y: number; s?: number; rot?: number; tag?: string }> = ({ x, y, s = 1, rot = 0, tag }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
    <circle cx={-170} cy={0} r={70} fill="none" stroke="#B8902E" strokeWidth={30} /><circle cx={-170} cy={0} r={70} fill="none" stroke="#E8C870" strokeWidth={6} opacity={0.6} />
    <rect x={-110} y={-16} width={300} height={32} rx={8} fill="#B8902E" /><rect x={-110} y={-16} width={300} height={8} fill="#E8C870" opacity={0.5} />
    <path d="M130,16 v34 h22 v-20 h18 v28 h20 v-42" fill="#A07A22" />
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-60 + i * 40} cy={rnd(i) * 20 - 10} r={4} fill="#6E5214" opacity={0.6} />)}
    {tag && <g transform="translate(-170,80) rotate(8)"><path d="M0,-10 v40" stroke="#8A6A3A" strokeWidth={3} /><rect x={-70} y={30} width={140} height={70} rx={8} fill="#F2E2B8" /><text x={0} y={74} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={24} fill="#5A3A1E">{tag}</text></g>}
  </g>
);
export const Cekmece: React.FC<{ t: number; items?: number }> = ({ t, items = 3 }) => (
  <g>
    <rect width={W} height={H} fill="#3A2A1E" />
    <rect x={260} y={140} width={1400} height={820} rx={12} fill="#6B4A2E" /><rect x={300} y={180} width={1320} height={740} fill="#4A3220" />
    {items >= 1 && <g transform="translate(560,480) rotate(-8)"><rect x={-150} y={-90} width={300} height={180} rx={10} fill="#F4F6F8" /><rect x={-150} y={-90} width={300} height={44} fill="#2C6FB5" /><text x={0} y={-58} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={26} fill="#FFF">Rx · UYKU</text><rect x={-120} y={-20} width={180} height={12} fill="#BBB" /><rect x={-120} y={6} width={140} height={12} fill="#BBB" /><text x={0} y={70} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={24} fill="#555">Hasta: KENAN</text></g>}
    {items >= 2 && <g transform="translate(980,560) rotate(6)"><rect x={-110} y={-210} width={220} height={420} rx={30} fill="#15181E" /><rect x={-96} y={-190} width={192} height={380} rx={20} fill="#0A0C10" /></g>}
    {items >= 3 && <g transform="translate(1380,520) rotate(-4)"><rect x={-200} y={-170} width={400} height={300} fill="#C99A62" /><rect x={-200} y={-170} width={400} height={40} fill="#B88A55" /><rect x={-120} y={-80} width={240} height={110} fill="#FFFFFF" /><text x={0} y={-44} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={22} fill="#333">GÖNDEREN: 0532 ••• 4817</text><text x={0} y={-6} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={22} fill="#C0392B">ALICI: 0532 ••• 4817</text></g>}
    <rect width={W} height={H} fill="#FFE8B0" opacity={0.05 + 0.02 * sin(t)} />
  </g>
);
export const TelEkran: React.FC<{ t: number; a: number; mode: "calls" | "msg" }> = ({ t, a, mode }) => (
  <g>
    <rect width={W} height={H} fill="#1A2030" />
    <g transform="translate(960,540)">
      <rect x={-300} y={-480} width={600} height={960} rx={60} fill="#22293A" />
      <rect x={-275} y={-440} width={550} height={880} rx={34} fill="#F4F6FA" />
      <text x={0} y={-370} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={34} fill="#222">18:42</text>
      {mode === "calls" ? <g>
        <text x={0} y={-250} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={92} fill="#E53935">{Math.min(47, Math.round(47 * r01(t, a + 0.1, a + 1.2)))}</text>
        <text x={0} y={-180} textAnchor="middle" fontFamily={POP} fontWeight={700} fontSize={40} fill="#333">cevapsız arama</text>
        {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(0,${-90 + i * 92})`}><rect x={-240} y={-36} width={480} height={76} rx={16} fill="#FFFFFF" /><circle cx={-190} cy={2} r={24} fill={MOTOR_C} /><text x={-150} y={12} fontFamily={POP} fontWeight={600} fontSize={28} fill="#333">Kurye Merkezi</text></g>)}
      </g> : <g>
        <text x={-240} y={-260} fontFamily={POP} fontWeight={700} fontSize={32} fill="#555">Kurye Merkezi</text>
        <g opacity={r01(t, a + 0.2, a + 0.6)}><rect x={-250} y={-200} width={420} height={110} rx={28} fill="#E6E9EF" /><text x={-220} y={-132} fontFamily={POP} fontWeight={600} fontSize={34} fill="#222">Paket teslim edildi mi?</text></g>
      </g>}
    </g>
  </g>
);
export const PaketBos: React.FC<{ t: number; open?: number }> = ({ t, open = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#2E241C" />
    <g transform="translate(960,640)">
      <path d="M-360,-200 L360,-200 L360,260 L-360,260Z" fill="#C99A62" />
      <path d="M-360,-200 L-360,260 L-400,230 L-400,-170Z" fill="#A87C48" />
      <path d={`M-360,-200 L-${360 - 40 * open},-${200 + 220 * open} L0,-${200 + 260 * open} L0,-200Z`} fill="#D9AC72" />
      <path d={`M360,-200 L${360 - 40 * open},-${200 + 220 * open} L0,-${200 + 260 * open} L0,-200Z`} fill="#BF9058" />
      <rect x={-330} y={-180} width={660} height={420} fill="#1C140E" opacity={open * 0.9} />
      <rect x={-260} y={60} width={520} height={130} fill="#FFFFFF" transform="rotate(-2)" />
      <text x={-230} y={112} fontFamily={POP} fontWeight={700} fontSize={30} fill="#333" transform="rotate(-2)">GÖNDEREN: 0532 ••• 4817</text>
      <text x={-230} y={164} fontFamily={POP} fontWeight={700} fontSize={30} fill="#C0392B" transform="rotate(-2)">ALICI: 0532 ••• 4817</text>
    </g>
    <rect width={W} height={H} fill="#FFE8B0" opacity={0.04 + 0.02 * sin(t)} />
  </g>
);
// 1954 hatırası: sepya "gazete" (bizim çizimimiz), alevli çarşı silueti
export const Bin954: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="#E8DCC0" />
    <rect width={W} height={H} fill="#5A3A1E" opacity={0.15} />
    {Array.from({ length: 7 }, (_, i) => { const x = 160 + i * 270; return <path key={i} d={`M${x - 135},860 Q${x},${680} ${x + 135},860Z`} fill="#3A2A1E" />; })}
    <rect x={0} y={860} width={W} height={220} fill="#3A2A1E" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${120 + i * 210},860 q-30,-${200 + rnd(i) * 160 + sin(t * 6 + i) * 30} 30,-${320 + rnd(i) * 200} q40,${180} 20,${320 + rnd(i) * 200}Z`} fill="#8A3A1A" opacity={0.75} />)}
    {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={(i * 260 + t * 20) % 2200 - 100} cy={420 - (i % 3) * 60} rx={260} ry={80} fill="#5A4A3A" opacity={0.35} />)}
    <text x={960} y={300} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={220} fill="#3A2A1E" opacity={0.85}>1954</text>
    {Array.from({ length: 300 }, (_, i) => <circle key={`g${i}`} cx={rnd(i) * W} cy={rnd(i + 300) * H} r={1.2} fill="#3A2A1E" opacity={0.25} />)}
  </g>
);
