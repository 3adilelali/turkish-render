import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

// Kanal 1 · "Defter" stil denemesi (2026-11-29). k2r-15'in ilk 32 saniyesi, defter dünyasında.
// Kâğıt dokusu + kalem titremesi (line boil) + el yazısı + kuru boya tarama + yapıştırılmış gerçek fotoğraf.

loadFont({ family: "El", url: staticFile("fonts/PatrickHand-Regular.ttf") });

export const DEFTER_SECONDS = 34;
const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const prog = (f: number, a: number, b: number) => interpolate(f, [s(a), s(b)], [0, 1], clamp);
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

const INK = "#2a2723";
const PAPER = "#f4eedf";
const RED = "#c8322b";
const TURQ = "#3fb8a8";
const CORAL = "#e9806f";
const SKIN = "#f2d6bd";

// ---------- kâğıt ----------
const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <filter id="grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={4} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.22  0 0 0 0.16 0" />
      </filter>
      <filter id="blotch" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves={3} seed={9} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.12 0" />
      </filter>
      {/* çizgiler + kırmızı marj */}
      {Array.from({ length: 26 }).map((_, i) => (
        <line key={i} x1={0} x2={1920} y1={70 + i * 40} y2={70 + i * 40} stroke="#9fb8d6" strokeWidth={1.4} opacity={0.45} />
      ))}
      <line x1={190} x2={190} y1={0} y2={1080} stroke="#d77" strokeWidth={2} opacity={0.55} />
      {/* spiral delikleri */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={70} cy={50 + i * 75} r={13} fill="#d9d1bf" stroke="#bdb39e" strokeWidth={2} />
      ))}
      <rect width={1920} height={1080} filter="url(#blotch)" />
      <rect width={1920} height={1080} filter="url(#grain)" />
      {/* çay lekesi */}
      <circle cx={1700} cy={930} r={95} fill="none" stroke="#b98a55" strokeWidth={9} opacity={0.14} />
      <circle cx={1712} cy={938} r={88} fill="none" stroke="#b98a55" strokeWidth={3} opacity={0.12} />
    </svg>
  </AbsoluteFill>
);

// ---------- kalem titremesi ----------
const Boil: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 3) % 61;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={4.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: "url(#boil)" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- ortak SVG tanımları (tarama) ----------
const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <pattern id="hatch" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <line x1={0} y1={0} x2={0} y2={9} stroke="#000" strokeWidth={2.2} opacity={0.22} />
      </pattern>
      <pattern id="hatch2" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(-50)">
        <line x1={0} y1={0} x2={0} y2={7} stroke="#000" strokeWidth={1.6} opacity={0.14} />
      </pattern>
    </defs>
  </svg>
);

// Kalemle çizilen yol (pathLength=1 ile çizim animasyonu)
const P: React.FC<{ d: string; t: number; w?: number; c?: string; fill?: string; hatch?: boolean; op?: number }> = ({ d, t, w = 4, c = INK, fill, hatch, op = 1 }) => (
  <g opacity={op}>
    {fill && <path d={d} fill={fill} opacity={0.9 * Math.min(1, t * 1.6 - 0.4 < 0 ? 0 : t * 1.6 - 0.4)} />}
    {fill && hatch && <path d={d} fill="url(#hatch)" opacity={Math.max(0, t * 1.6 - 0.5)} />}
    {fill && hatch && <path d={d} fill="url(#hatch2)" opacity={Math.max(0, t * 1.6 - 0.6)} />}
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, t)} />
  </g>
);

// El yazısı: soldan sağa açılır, ucunda kalem
const Write: React.FC<{ text: string; x: number; y: number; size: number; a: number; b: number; color?: string; rot?: number; pencil?: boolean }> = ({ text, x, y, size, a, b, color = INK, rot = 0, pencil = true }) => {
  const f = useCurrentFrame();
  const p = prog(f, a, b);
  if (p <= 0) return null;
  const wEst = text.length * size * 0.41;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, transformOrigin: "left center" }}>
      <div style={{ fontFamily: "El", fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p * 100}% -20% -2%)`, lineHeight: 1.1 }}>{text}</div>
      {pencil && p < 1 && <Pencil x={wEst * p} y={size * 0.55} />}
    </div>
  );
};

const Pencil: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const jig = Math.sin(f * 1.7) * 4;
  return (
    <svg width={260} height={60} style={{ position: "absolute", left: x - 6, top: y - 50 + jig, transform: "rotate(-38deg)", transformOrigin: "0 50px", overflow: "visible" }}>
      <polygon points="0,50 26,40 26,60" fill="#e8c9a0" stroke={INK} strokeWidth={2} />
      <polygon points="0,50 9,46.5 9,53.5" fill={INK} />
      <rect x={26} y={40} width={190} height={20} fill="#f2b632" stroke={INK} strokeWidth={2} />
      <line x1={26} y1={50} x2={216} y2={50} stroke="#c98d17" strokeWidth={2} />
      <rect x={216} y={40} width={16} height={20} fill="#b9b9b9" stroke={INK} strokeWidth={2} />
      <rect x={232} y={40} width={22} height={20} rx={4} fill="#e88f9a" stroke={INK} strokeWidth={2} />
    </svg>
  );
};

// ---------- karakterler (kalem + kuru boya) ----------
// Sen: yuvarlak kafa, dağınık saç, turkuaz kapüşonlu. look: -1 sol, 1 sağ.
const Sen: React.FC<{ x: number; y: number; sc?: number; t: number; look?: number; armOut?: number; cups?: boolean; sad?: number }> = ({ x, y, sc = 1, t, look = 1, armOut = 0, cups, sad = 0 }) => {
  const f = useCurrentFrame();
  const blink = f % 110 < 4 ? 0.15 : 1;
  const breathe = Math.sin(f / 18) * 2;
  const k = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const ex = look * 7;
  const armEndX = interpolate(armOut, [0, 1], [70, 150]);
  const armEndY = interpolate(armOut, [0, 1], [120, 70]);
  return (
    <svg width={400} height={560} viewBox="-200 -120 400 560" style={{ position: "absolute", left: x - 200 * sc, top: y - 120 * sc, width: 400 * sc, height: 560 * sc, overflow: "visible" }}>
      <g transform={`translate(0 ${breathe})`}>
        {/* bacaklar */}
        <P d="M -22 250 L -30 380 L -52 392" t={k(0.35, 0.6)} w={7} />
        <P d="M 22 250 L 30 380 L 54 392" t={k(0.4, 0.65)} w={7} />
        {/* kapüşonlu */}
        <P d="M -62 90 C -70 150 -66 210 -58 262 L 58 262 C 66 210 70 150 62 90 C 40 70 -40 70 -62 90 Z" t={k(0.1, 0.45)} w={5} fill={TURQ} hatch />
        <P d="M -30 84 C -20 104 20 104 30 84" t={k(0.3, 0.5)} w={3} />
        <P d="M -22 175 L 22 175 L 26 215 L -26 215 Z" t={k(0.4, 0.55)} w={3} />
        {/* kollar */}
        <P d="M -58 110 C -80 150 -86 190 -74 228" t={k(0.4, 0.6)} w={6} />
        <P d={`M 58 110 C 80 120 ${armEndX - 20} ${armEndY + 20} ${armEndX} ${armEndY}`} t={k(0.45, 0.65)} w={6} />
        {/* çay bardakları (ince belli) */}
        {cups && <Bardak x={armEndX + 4} y={armEndY - 34} t={k(0.6, 0.8)} />}
        {cups && armOut < 0.5 && <Bardak x={-78} y={196} t={k(0.6, 0.8)} />}
        {/* kafa */}
        <P d="M 0 -60 C 52 -60 70 -20 66 18 C 62 58 34 78 0 78 C -36 78 -64 56 -66 16 C -68 -24 -48 -60 0 -60 Z" t={k(0, 0.3)} w={5} fill={SKIN} />
        {/* saç karalaması */}
        <P d="M -60 -6 C -66 -48 -30 -70 6 -66 C 44 -64 66 -40 62 -10 C 50 -30 30 -40 10 -34 C -6 -46 -30 -40 -40 -26 C -50 -30 -56 -20 -60 -6 Z" t={k(0.15, 0.4)} w={4} fill="#3a2f28" hatch />
        {/* yüz */}
        <g opacity={k(0.3, 0.45)}>
          <ellipse cx={-22 + ex} cy={14} rx={8} ry={11 * blink} fill={INK} />
          <ellipse cx={22 + ex} cy={14} rx={8} ry={11 * blink} fill={INK} />
          <path d={`M ${-34 + ex} ${-6 - sad * 4} L ${-12 + ex} ${-8 + sad * 3}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${12 + ex} ${-8 + sad * 3} L ${34 + ex} ${-6 - sad * 4}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={sad > 0.5 ? `M ${-12 + ex} 52 C ${-4 + ex} 44 ${6 + ex} 44 ${14 + ex} 52` : `M ${-14 + ex} 44 C ${-4 + ex} 54 ${8 + ex} 54 ${16 + ex} 44`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};

// Defne: at kuyruğu, mercan kazak, kollar kavuşturulmuş.
const Defne: React.FC<{ x: number; y: number; sc?: number; t: number; turned?: number }> = ({ x, y, sc = 1, t, turned = 0 }) => {
  const f = useCurrentFrame();
  const blink = (f + 50) % 130 < 4 ? 0.15 : 1;
  const breathe = Math.sin((f + 20) / 20) * 2;
  const k = (a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const ex = interpolate(turned, [0, 1], [-7, 10]);
  const head = interpolate(turned, [0, 1], [0, 10]);
  return (
    <svg width={400} height={560} viewBox="-200 -120 400 560" style={{ position: "absolute", left: x - 200 * sc, top: y - 120 * sc, width: 400 * sc, height: 560 * sc, overflow: "visible" }}>
      <g transform={`translate(0 ${breathe})`}>
        <P d="M -20 250 L -26 380 L -46 392" t={k(0.35, 0.6)} w={7} />
        <P d="M 20 250 L 26 380 L 46 392" t={k(0.4, 0.65)} w={7} />
        <P d="M -56 92 C -64 150 -60 210 -54 262 L 54 262 C 60 210 64 150 56 92 C 36 74 -36 74 -56 92 Z" t={k(0.1, 0.45)} w={5} fill={CORAL} hatch />
        {/* kavuşturulmuş kollar */}
        <P d="M -52 118 C -30 170 20 175 48 150" t={k(0.4, 0.6)} w={6} />
        <P d="M 52 118 C 30 170 -20 178 -48 152" t={k(0.45, 0.65)} w={6} />
        <g transform={`rotate(${head} 0 40)`}>
          {/* at kuyruğu */}
          <P d={`M ${40 - head} -40 C ${92 - head} -40 ${98 - head * 2} 20 ${74 - head * 2} 70 C ${70 - head} 30 ${60 - head} 0 ${40 - head} -20 Z`} t={k(0.2, 0.45)} w={4} fill="#4a2f22" hatch />
          <P d="M 0 -60 C 50 -60 66 -22 62 16 C 58 56 32 76 0 76 C -34 76 -60 54 -62 14 C -64 -24 -46 -60 0 -60 Z" t={k(0, 0.3)} w={5} fill={SKIN} />
          <P d="M -58 0 C -60 -44 -24 -66 8 -64 C 44 -62 62 -36 58 -6 C 36 -34 0 -44 -24 -30 C -40 -24 -52 -14 -58 0 Z" t={k(0.15, 0.4)} w={4} fill="#4a2f22" hatch />
          <g opacity={k(0.3, 0.45)}>
            <ellipse cx={-20 + ex} cy={14} rx={7} ry={10 * blink} fill={INK} />
            <ellipse cx={20 + ex} cy={14} rx={7} ry={10 * blink} fill={INK} />
            <path d={`M ${-32 + ex} -4 L ${-10 + ex} ${-1 + turned * 4}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${10 + ex} ${-1 + turned * 4} L ${32 + ex} -4`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${-10 + ex} 48 L ${12 + ex} 46`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <circle cx={-34 + ex} cy={34} r={8} fill={RED} opacity={0.18} />
            <circle cx={34 + ex} cy={34} r={8} fill={RED} opacity={0.18} />
          </g>
        </g>
      </g>
    </svg>
  );
};

const Bardak: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y})`}>
    <P d="M -14 0 C -14 14 -6 18 -7 26 C -8 34 -15 40 -13 52 L 13 52 C 15 40 8 34 7 26 C 6 18 14 14 14 0 Z" t={t} w={3} fill="#b5462a" hatch={false} />
    <P d="M -16 0 L 16 0" t={t} w={3} />
    <P d="M -20 56 C -10 60 10 60 20 56" t={t} w={3} />
  </g>
);

// Konuşma balonu (elle)
const Balon: React.FC<{ x: number; y: number; w: number; text: string; a: number; size?: number; tail?: "left" | "right" }> = ({ x, y, w, text, a, size = 54, tail = "left" }) => {
  const f = useCurrentFrame();
  const t = prog(f, a, a + 0.35);
  if (t <= 0) return null;
  const h = size * 1.9;
  const tx = tail === "left" ? 40 : w - 70;
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      <svg width={w + 40} height={h + 70} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <P d={`M 30 20 C ${w * 0.4} 6 ${w * 0.7} 8 ${w - 6} 22 C ${w + 18} 40 ${w + 16} ${h - 10} ${w - 10} ${h + 4} C ${w * 0.7} ${h + 16} ${tx + 70} ${h + 12} ${tx + 50} ${h + 8} L ${tx + 10} ${h + 46} L ${tx + 22} ${h + 6} C 20 ${h + 4} 6 ${h - 20} 8 ${h / 2} C 8 40 16 26 30 20 Z`} t={t} w={4} fill="#fffdf6" />
      </svg>
      <Write text={text} x={30} y={h / 2 - size * 0.62} size={size} a={a + 0.2} b={a + 0.2 + text.length * 0.035} pencil={false} />
    </div>
  );
};

// Bant parçası
const Bant: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 150 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 44, background: "rgba(236,224,180,0.72)", transform: `rotate(${r}deg)`, boxShadow: "0 1px 2px rgba(0,0,0,0.12)", borderLeft: "2px dashed rgba(0,0,0,0.06)", borderRight: "2px dashed rgba(0,0,0,0.06)" }} />
);

// ---------- sahneler ----------
const Cam: React.FC<{ children: React.ReactNode; z0: number; z1: number; x0?: number; x1?: number; a: number; b: number }> = ({ children, z0, z1, x0 = 0, x1 = 0, a, b }) => {
  const f = useCurrentFrame();
  const p = ease(prog(f, a, b));
  const z = interpolate(p, [0, 1], [z0, z1]);
  const x = interpolate(p, [0, 1], [x0, x1]);
  return <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${z})`, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>;
};

// 1) 0–5.6: başlık + dünya + iki kişi
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const g = prog(f, 0.2, 1.8);
  const sen = prog(f, 2.4, 3.4);
  const def = prog(f, 3.1, 4.2);
  return (
    <Cam z0={1} z1={1.06} a={0} b={5.6}>
      <Write text="Dünyada sadece iki insan kaldı." x={260} y={95} size={84} a={0.1} b={2.3} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* dünya */}
        <P d="M 1500 330 m -170 0 a 170 170 0 1 0 340 0 a 170 170 0 1 0 -340 0" t={g} w={5} fill="#9ec9de" hatch />
        <P d="M 1380 250 C 1430 230 1470 270 1450 310 C 1420 350 1460 380 1500 370 C 1540 360 1560 410 1530 450" t={g} w={4} fill="#8fbf7a" />
        <P d="M 1560 210 C 1600 200 1640 240 1620 280 C 1600 300 1570 280 1560 250 Z" t={g} w={4} fill="#8fbf7a" />
      </svg>
      <Sen x={640} y={560} t={sen} look={1} />
      <Write text="sen" x={420} y={470} size={64} a={3.0} b={3.4} color={RED} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <P d="M 520 540 C 540 560 560 570 585 575" t={prog(f, 3.2, 3.5)} w={4} c={RED} />
        <P d="M 1150 690 C 1120 700 1100 690 1085 675" t={prog(f, 4.6, 4.9)} w={4} c={RED} />
      </svg>
      <Defne x={1000} y={560} t={def} />
      <Write text="Defne" x={1160} y={650} size={64} a={4.1} b={4.5} color={RED} />
      <Write text="(sınıfın en zekisi)" x={1160} y={720} size={44} a={4.5} b={5.3} color={RED} />
    </Cam>
  );
};

// 2) 5.6–15.4: boş sınıf + çay
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const room = prog(f, 5.65, 7.0);
  const arm = ease(prog(f, 9.3, 10.1));
  const turned = ease(prog(f, 10.7, 11.2));
  return (
    <Cam z0={1} z1={1.1} x0={0} x1={-40} a={5.6} b={15.4}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* kara tahta */}
        <P d="M 300 120 L 1260 110 L 1268 400 L 296 408 Z" t={room} w={5} fill="#3f5a4c" hatch />
        <P d="M 360 180 C 420 170 480 190 540 175 M 360 230 C 450 222 520 238 610 226 M 820 170 L 820 240 M 790 205 L 850 205" t={prog(f, 6.4, 7.4)} w={4} c="#f4f1e6" />
        {/* pencere */}
        <P d="M 1420 130 L 1700 126 L 1704 420 L 1418 424 Z M 1561 128 L 1562 422 M 1419 276 L 1703 272" t={room} w={4} fill="#cfe3ee" />
        {/* sıralar */}
        <P d="M 260 760 L 700 760 L 680 800 L 240 800 Z M 270 800 L 270 900 M 660 800 L 660 900" t={prog(f, 6.0, 7.2)} w={4} fill="#c79a63" hatch />
        <P d="M 1250 760 L 1690 760 L 1710 800 L 1270 800 Z M 1290 800 L 1290 900 M 1680 800 L 1680 900" t={prog(f, 6.2, 7.4)} w={4} fill="#c79a63" hatch />
      </svg>
      <Write text="Boş sınıf" x={1440} y={470} size={52} a={6.0} b={6.7} color={RED} rot={-4} />
      <Sen x={760} y={560} t={prog(f, 5.65, 6.6)} look={1} armOut={arm} cups={f >= s(7.42)} />
      <Defne x={1150} y={560} t={prog(f, 5.9, 6.8)} turned={turned} />
      <Balon x={1260} y={150} w={520} text="Benden uzak dur." a={12.6} />
      <Balon x={1180} y={330} w={660} text="Ve o çayı da getirme." a={13.95} size={50} />
    </Cam>
  );
};

// 3) 15.4–22.5: 8 milyar → 2
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const scr = prog(f, 17.0, 17.9);
  return (
    <Cam z0={1.04} z1={1} a={15.4} b={22.5}>
      <Write text="8.000.000.000" x={430} y={200} size={190} a={15.45} b={17.0} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <P d="M 420 330 C 700 300 1000 360 1520 300 M 430 300 C 800 360 1100 270 1500 350 M 450 350 C 900 300 1200 340 1490 320" t={scr} w={9} c={INK} />
      </svg>
      <Write text="2" x={1560} y={150} size={300} a={18.2} b={18.8} color={RED} />
      <Sen x={640} y={640} sc={0.62} t={prog(f, 19.1, 19.9)} look={1} sad={1} />
      <Defne x={1300} y={640} sc={0.62} t={prog(f, 19.3, 20.1)} turned={1} />
      <Write text="...ve hâlâ sana küs." x={720} y={900} size={70} a={20.4} b={22.0} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <P d="M 960 560 C 930 520 880 540 900 580 L 960 640 L 1020 580 C 1040 540 990 520 960 560 Z" t={prog(f, 20.6, 21.3)} w={5} c={RED} fill="#f1a29a" />
        <P d="M 960 566 L 948 590 L 968 606 L 954 636" t={prog(f, 21.3, 21.7)} w={5} c={INK} />
      </svg>
    </Cam>
  );
};

// 4) 22.5–27.3: gerçek Galata fotoğrafı defterde
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const drop = ease(prog(f, 22.55, 23.2));
  const sitT = prog(f, 23.6, 24.6);
  return (
    <Cam z0={1} z1={1.08} x0={30} x1={-20} a={22.5} b={27.3}>
      <div style={{ position: "absolute", left: 330, top: 120 + (1 - drop) * -80, width: 1100, transform: `rotate(${-3 + (1 - drop) * -6}deg)`, opacity: drop, background: "#fff", padding: "22px 22px 90px", boxShadow: "0 8px 22px rgba(0,0,0,0.22)" }}>
        <div style={{ width: 1056, height: 640, overflow: "hidden", position: "relative" }}>
          <Img src={staticFile("img/k1-defter/galata.jpg")} style={{ position: "absolute", width: 1980, left: 0, top: -260, filter: "sepia(0.25) saturate(0.85) contrast(1.02)" }} />
          {/* fotoğrafın üstüne kalemle çizilen ikili */}
          <AbsoluteFill>
            <Sen x={560} y={330} sc={0.42} t={sitT} look={1} />
            <Defne x={720} y={330} sc={0.42} t={prog(f, 23.9, 24.9)} turned={0} />
          </AbsoluteFill>
        </div>
        <div style={{ position: "absolute", left: 30, bottom: 22, fontFamily: "El", fontSize: 54, color: INK }}>Galata Köprüsü</div>
        <div style={{ position: "absolute", right: 26, bottom: 26, fontFamily: "El", fontSize: 22, color: "#777" }}>Foto: Martin Falbisoner, CC BY-SA 4.0</div>
      </div>
      {drop > 0.9 && <Bant x={290} y={100} r={-28} />}
      {drop > 0.9 && <Bant x={1340} y={100} r={24} />}
      <Write text="100. gün" x={1450} y={760} size={110} a={24.8} b={25.8} color={RED} rot={-8} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <P d="M 1460 870 C 1420 820 1260 700 1130 620" t={prog(f, 25.8, 26.4)} w={5} c={RED} />
        <P d="M 1130 620 L 1160 618 M 1130 620 L 1140 648" t={prog(f, 26.3, 26.6)} w={5} c={RED} />
      </svg>
    </Cam>
  );
};

// 5) 27.3–34: zarf
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const env = prog(f, 27.4, 28.6);
  return (
    <Cam z0={1} z1={1.12} a={27.3} b={34}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <P d="M 560 300 L 1360 290 L 1370 780 L 552 790 Z" t={env} w={6} fill="#efe2c4" hatch />
        <P d="M 560 300 L 962 560 L 1360 290" t={prog(f, 28.2, 28.9)} w={5} />
        <P d="M 552 790 L 900 540 M 1370 780 L 1024 540" t={prog(f, 28.5, 29.1)} w={4} op={0.7} />
        <P d="M 962 560 m -48 0 a 48 48 0 1 0 96 0 a 48 48 0 1 0 -96 0" t={prog(f, 29.0, 29.4)} w={4} c="#7a1d18" fill={RED} />
      </svg>
      <Write text="Denemeden sonra aç." x={660} y={640} size={64} a={29.5} b={31.0} rot={-2} />
      <Write text="100 gün açılmayan zarf" x={1300} y={170} size={52} a={30.2} b={31.6} color={RED} rot={6} />
      <Write text="Olursa Ne Olur?" x={1500} y={960} size={46} a={32.4} b={33.4} color="#555" />
    </Cam>
  );
};

// Sayfa çevirme: yeni sayfa sağdan gelir, kenarında gölge
const Page: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  const p = ease(interpolate(f, [s(from), s(from) + 12], [0, 1], clamp));
  const x = (1 - p) * 1920;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>
      <Paper />
      <Boil>{children}</Boil>
      {p < 1 && <div style={{ position: "absolute", left: -60, top: 0, width: 60, height: 1080, background: "linear-gradient(to left, rgba(0,0,0,0.25), rgba(0,0,0,0))" }} />}
    </AbsoluteFill>
  );
};

export const Defter: React.FC = () => (
  <AbsoluteFill style={{ background: "#1c1a17" }}>
    <Defs />
    <Audio src={staticFile("audio/k2r-15.wav")} trimAfter={s(32.75)} />
    <Sequence from={0} durationInFrames={s(5.65) + 12}><Page from={0}><S1 /></Page></Sequence>
    <Sequence from={s(5.65) - 12 + 12} durationInFrames={s(15.41 - 5.65) + 12}><AbsoluteFill style={{ transform: "none" }}><PageAt start={5.65}><S2 /></PageAt></AbsoluteFill></Sequence>
    <Sequence from={s(15.41)} durationInFrames={s(22.52 - 15.41) + 12}><PageAt start={15.41}><S3 /></PageAt></Sequence>
    <Sequence from={s(22.52)} durationInFrames={s(27.29 - 22.52) + 12}><PageAt start={22.52}><S4 /></PageAt></Sequence>
    <Sequence from={s(27.29)}><PageAt start={27.29}><S5 /></PageAt></Sequence>
  </AbsoluteFill>
);

// Sequence içinde frame sıfırlandığı için sahneler mutlak zamanı geri alır.
const PageAt: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => (
  <Sequence from={-s(start)} layout="none">
    <Page from={start}>{children}</Page>
  </Sequence>
);
