import React, { createContext, useContext, useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { lerp, clamp01 } from "./Toon";

// k2r-22 · "YKS Günü Hiç Bitmiyor" — dünyanın kendi kiti (İzmir, Bornova, haziran, YKS günü).
// Kural: gerçek fotoğraf varsa arka plan o; karakterler + detaylar motor. Fotoğraf yoksa (ev içi, salon, yakın planlar) tamamen motor.
// Renk dili: sıcak haziran sarısı (sabah), salon floresan beyazı + tahta kahvesi, gece İzmir laciverti.

const W = 1920, H = 1080;
const sin = Math.sin;
const r01 = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(0.001, b - a));
const ez = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const HAND = "'Patrick Hand', 'Comic Sans MS', cursive";
const POP = "Poppins";
// sahnenin saati (GunHUD ile aynı) → duvar saatleri doğru gösterir
export const SaatCtx = createContext<string | undefined>(undefined);
const hm = (s?: string): [number, number] => { const m = /(\d+):(\d+)/.exec(s ?? "06:47"); return m ? [Number(m[1]), Number(m[2])] : [6, 47]; };
export const DuvarSaati: React.FC<{ x: number; y: number; r?: number; t?: number; dark?: number }> = ({ x, y, r = 56, t = 0, dark = 0 }) => {
  const [h, m] = hm(useContext(SaatCtx));
  const sec = (t * 6) % 360;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={r + 8} fill={dark ? "#3A3A40" : "#6B4A2E"} /><circle r={r} fill={dark ? "#C9CCD6" : "#FBF7EE"} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2} y={-r + 6} width={4} height={i % 3 ? 7 : 13} fill="#333" transform={`rotate(${i * 30})`} />)}
      <rect x={-4} y={-r * 0.5} width={8} height={r * 0.55} rx={4} fill="#222" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
      <rect x={-3} y={-r * 0.8} width={6} height={r * 0.85} rx={3} fill="#222" transform={`rotate(${m * 6})`} />
      <rect x={-1} y={-r * 0.85} width={2} height={r * 0.95} fill="#C0392B" transform={`rotate(${sec})`} />
      <circle r={5} fill="#C0392B" />
    </g>
  );
};
export const Nazar: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${sin(t * 1.3) * 5})`}>
    <path d="M0,-80 V-30" stroke="#B8962E" strokeWidth={3} />
    <circle cy={0} r={30} fill="#1F4FB4" /><circle cy={0} r={21} fill="#FFFFFF" /><circle cy={0} r={13} fill="#5FB4E8" /><circle cy={0} r={6} fill="#111" />
    <path d="M-6,32 v26 M0,32 v32 M6,32 v26" stroke="#B8962E" strokeWidth={3} />
  </g>
);
export const Bitki: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({ length: 9 }, (_, i) => { const a = -70 + i * 17 + sin(t * 1.4 + i) * 3; return <ellipse key={i} cx={0} cy={-46} rx={14} ry={34} fill={i % 2 ? "#3E8E4A" : "#5BAA5E"} transform={`rotate(${a} 0 0)`} />; })}
    <path d="M-38,0 L-30,56 H30 L38,0Z" fill="#C9663A" /><rect x={-42} y={-6} width={84} height={12} rx={4} fill="#B5552E" />
  </g>
);

// ───────── gerçek fotoğraf (SVG içinde; yüklenene kadar render bekler) ─────────
export const FotoSvg: React.FC<{ n: string; x?: number; y?: number; w?: number; h?: number; blur?: number; tint?: string; tintOp?: number; dark?: number; sat?: number }> = ({ n, x = 0, y = 0, w = W, h = H, blur = 0, tint = "#FFB45A", tintOp = 0.07, dark = 0, sat = 1 }) => {
  const src = staticFile(`img/k2r-22/${n}`);
  const [handle] = useState(() => delayRender(`foto ${n}`));
  useEffect(() => {
    const im = new Image();
    im.onload = () => continueRender(handle);
    im.onerror = () => continueRender(handle);
    im.src = src;
  }, [src, handle]);
  const id = `f${n.replace(/[^a-z0-9]/gi, "")}${blur}`;
  return (
    <g>
      <defs>
        <filter id={id}>
          {blur > 0 && <feGaussianBlur stdDeviation={blur} />}
          <feColorMatrix type="saturate" values={`${sat}`} />
        </filter>
      </defs>
      <image href={src} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" filter={`url(#${id})`} />
      <rect x={x} y={y} width={w} height={h} fill={tint} opacity={tintOp} style={{ mixBlendMode: "soft-light" }} />
      {dark > 0 && <rect x={x} y={y} width={w} height={h} fill="#0A0E18" opacity={dark} />}
    </g>
  );
};
export const Golge: React.FC<{ x: number; y: number; w: number; op?: number }> = ({ x, y, w, op = 0.3 }) => (
  <ellipse cx={x} cy={y + 4} rx={w} ry={w * 0.15} fill="#1a1410" opacity={op} />
);

// ───────── GÜN tabelası: sıraya kazınmış çizgiler (filmin sayacı) ─────────
export const GunHUD: React.FC<{ t: number; gun: number; saat?: string; k?: number }> = ({ t, gun, saat, k = 1 }) => {
  if (gun <= 0) return null;
  return (
    <g transform={`translate(${70},${58})`} opacity={k}>
      <rect x={0} y={0} width={saat ? 400 : 250} height={86} rx={14} fill="#6B4A2E" />
      <rect x={6} y={6} width={(saat ? 400 : 250) - 12} height={74} rx={10} fill="#8A6440" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${14 + i * 70},${12 + (i % 2) * 6} q30,${8 + i},${60},0`} stroke="#6E4E30" strokeWidth={2} fill="none" opacity={0.6} />)}
      <text x={22} y={58} fontFamily={POP} fontWeight={800} fontSize={40} fill="#F6E6C8">{gun}. GÜN</text>
      {saat && <text x={232} y={58} fontFamily={POP} fontWeight={700} fontSize={36} fill="#FFD37A">{saat}</text>}
      {saat && <rect x={214} y={18} width={3} height={50} fill="#5A3E25" />}
    </g>
  );
};

// ───────── EV: yatak odası (pencere + perde + güneş çizgisi + tavan vantilatörü) ─────────
export const Oda: React.FC<{ t: number; night?: number; wall?: "none" | "answers" | "names"; wallK?: number; curtain?: number; children?: React.ReactNode; fg?: React.ReactNode }> = ({ t, night = 0, wall = "none", wallK = 1, curtain = 0.25, children, fg }) => {
  const wallC = night ? "#2B3550" : "#E9D9BE";
  const sun = 1 - night;
  return (
    <g>
      <rect width={W} height={H} fill={wallC} />
      <rect y={0} width={W} height={60} fill={night ? "#222B42" : "#DCC9AA"} />
      {/* pencere */}
      <g transform="translate(1180,170)">
        <rect x={-14} y={-14} width={568} height={498} rx={8} fill={night ? "#1C2438" : "#F4EBDD"} />
        <rect width={540} height={470} fill={night ? "#0E1830" : "#BFE3F5"} />
        {night ? Array.from({ length: 14 }, (_, i) => <circle key={i} cx={30 + ((i * 97) % 500)} cy={40 + ((i * 53) % 180)} r={2} fill="#FFF" opacity={0.6 + 0.4 * sin(t * 2 + i)} />) : <circle cx={420} cy={90} r={50} fill="#FFF3C0" opacity={0.9} />}
        {/* karşı apartmanlar */}
        <path d="M0,300 h120 v-90 h90 v130 h110 v-160 h120 v120 h100 V470 H0Z" fill={night ? "#18213A" : "#E6D3B5"} />
        {Array.from({ length: 18 }, (_, i) => <rect key={i} x={14 + (i % 9) * 58} y={330 + Math.floor(i / 9) * 60} width={26} height={30} fill={night ? (i % 3 ? "#FFD37A" : "#2A3550") : "#9DB9CC"} opacity={night ? 0.8 : 0.9} />)}
        <rect x={262} y={0} width={14} height={470} fill={night ? "#1C2438" : "#F4EBDD"} />
        <rect x={0} y={228} width={540} height={12} fill={night ? "#1C2438" : "#F4EBDD"} />
        {/* perde */}
        <path d={`M-30,-30 H${lerp(270, 60, curtain)} Q${lerp(250, 40, curtain)},250 ${lerp(270, 70, curtain)},500 H-30Z`} fill="#D9824E" opacity={0.95} />
        <path d={`M570,-30 H${lerp(270, 480, curtain)} Q${lerp(290, 500, curtain)},250 ${lerp(270, 470, curtain)},500 H570Z`} fill="#D9824E" opacity={0.95} />
        <rect x={-40} y={-40} width={620} height={16} rx={8} fill="#7A5A3A" />
      </g>
      {/* güneş çizgisi (perde aralığından) */}
      {sun > 0 && <path d={`M1450,640 L${980 + sin(t * 0.4) * 6},1080 L${1180 + sin(t * 0.4) * 6},1080 L1470,640Z`} fill="#FFE7A0" opacity={0.28 * sun} />}
      {/* duvar yazıları */}
      {wall === "answers" && <g opacity={wallK}>{Array.from({ length: 120 }, (_, i) => <text key={i} x={90 + (i % 12) * 78} y={150 + Math.floor(i / 12) * 46} fontFamily={HAND} fontSize={30} fill="#2A3A6A" opacity={i / 120 < wallK ? 0.85 : 0}>{i + 1}{"ABCDE"[(i * 7 + 3) % 5]}</text>)}</g>}
      {wall === "names" && <g opacity={wallK}>
        {["ANNEM", "BABAM", "SEVİM TEYZE", "HÜSNÜ AMCA", "KAPIDA KALAN ÇOCUK", "GÖZETMEN"].map((s, i) => <g key={i} opacity={r01(wallK, i / 7, i / 7 + 0.12)}><rect x={120 + (i % 3) * 300} y={170 + Math.floor(i / 3) * 170} width={260} height={110} fill="#FFF7C8" transform={`rotate(${(i % 2 ? 3 : -3)} ${250 + (i % 3) * 300} ${225 + Math.floor(i / 3) * 170})`} /><text x={250 + (i % 3) * 300} y={238 + Math.floor(i / 3) * 170} textAnchor="middle" fontFamily={HAND} fontSize={i === 4 ? 30 : 40} fill="#2A2A2A">{s}</text></g>)}
        <g opacity={r01(wallK, 0.85, 1)}><rect x={420} y={530} width={300} height={120} fill="#F2C94C" transform="rotate(-4 570 590)" /><text x={570} y={605} textAnchor="middle" fontFamily={HAND} fontSize={46} fill="#8A2A1A">SARI ZARF ?</text></g>
      </g>}
      {/* yatak */}
      <rect x={60} y={720} width={760} height={240} rx={18} fill="#5A6E8A" />
      <rect x={60} y={700} width={760} height={60} rx={24} fill="#EDE6DA" />
      <rect x={80} y={650} width={200} height={90} rx={30} fill="#FBF7EF" />
      <rect x={40} y={560} width={40} height={420} rx={12} fill="#7A5A3A" />
      {/* çalışma masası + kitap yığını */}
      <rect x={900} y={760} width={360} height={24} fill="#8A6440" />
      <rect x={920} y={784} width={18} height={200} fill="#6B4A2E" /><rect x={1222} y={784} width={18} height={200} fill="#6B4A2E" />
      {["#C0392B", "#2E86C1", "#F1C40F", "#27AE60", "#8E44AD"].map((c, i) => <rect key={i} x={950 + (i % 2) * 6} y={738 - i * 22} width={150 - i * 6} height={22} rx={3} fill={c} />)}
      <rect x={1150} y={700} width={70} height={60} rx={6} fill="#3A3A3A" /><rect x={1158} y={708} width={54} height={36} fill="#FFE07A" opacity={night ? 0.9 : 0.3} />
      {night ? <circle cx={1185} cy={725} r={120} fill="#FFE07A" opacity={0.12} /> : null}
      {/* (v2) oda detayları: ders panosu, bayrak, aile fotoğrafı, saat, nazarlık, çanta, halı, yerde kitaplar */}
      <rect x={0} y={936} width={W} height={10} fill={night ? "#1A2034" : "#C9AE86"} />
      <g opacity={night ? 0.55 : 1}>
        <g transform="translate(430,150)">
          <rect x={-170} y={-70} width={340} height={250} rx={6} fill="#B98A5A" /><rect x={-158} y={-58} width={316} height={226} fill="#D8B48A" />
          {([[-140, -44, "#FFF7C8", "TÜRKÇE 40"], [-20, -50, "#CDEBFF", "MAT 40"], [-130, 50, "#FFD9E0", "FEN 20"], [0, 60, "#E5FFD6", "SOSYAL 20"]] as [number, number, string, string][]).map(([x, y, c, tx], i) => <g key={i} transform={`rotate(${i % 2 ? 4 : -3} ${x + 60} ${y + 40})`}><rect x={x} y={y} width={120} height={80} fill={c} /><circle cx={x + 60} cy={y + 6} r={6} fill="#C0392B" /><text x={x + 60} y={y + 52} textAnchor="middle" fontFamily={HAND} fontSize={24} fill="#333">{tx}</text></g>)}
          <text x={110} y={156} textAnchor="middle" fontFamily={HAND} fontSize={30} fill="#8A2A1A" transform="rotate(-8 110 156)">20 HAZİRAN!</text>
        </g>
        <g transform="translate(70,560)"><path d="M0,0 L150,26 L0,52Z" fill="#E0393E" /><text x={18} y={33} fontFamily={POP} fontWeight={800} fontSize={18} fill="#FFF">İZMİR</text><rect x={-4} y={-6} width={6} height={64} fill="#7A5A3A" /></g>
        <g transform="translate(980,300) rotate(2)"><rect x={-70} y={-55} width={140} height={110} fill="#5A3E25" /><rect x={-60} y={-45} width={120} height={90} fill="#BFD9E8" /><circle cx={-25} cy={0} r={14} fill="#3A2A20" /><circle cx={5} cy={-4} r={16} fill="#7A3E26" /><circle cx={32} cy={4} r={11} fill="#2A2A2A" /><rect x={-60} y={22} width={120} height={23} fill="#E0905A" /></g>
      </g>
      <DuvarSaati x={760} y={130} r={44} t={t} dark={night} />
      <Nazar x={1160} y={250} s={0.7} t={t} />
      <ellipse cx={1050} cy={1010} rx={420} ry={44} fill={night ? "#3A2F4A" : "#B5523A"} opacity={0.85} />
      <ellipse cx={1050} cy={1010} rx={360} ry={32} fill="none" stroke={night ? "#5A4A6A" : "#E8B45A"} strokeWidth={6} strokeDasharray="18 12" />
      <g transform="translate(1340,930)"><rect x={-70} y={-110} width={140} height={130} rx={30} fill="#2E5E8A" /><rect x={-50} y={-60} width={100} height={60} rx={14} fill="#25507A" /><path d="M-40,-110 q40,-50 80,0" stroke="#1E3E5E" strokeWidth={10} fill="none" /><rect x={-8} y={-50} width={16} height={8} fill="#F6C445" /></g>
      {[0, 1, 2].map((i) => <rect key={i} x={830 + i * 8} y={965 - i * 18} width={130} height={18} rx={3} fill={["#27AE60", "#8E44AD", "#E67E22"][i]} transform={`rotate(${i * 4 - 4} 890 960)`} />)}
      {children}
      <rect x={0} y={980} width={W} height={100} fill={night ? "#1E2538" : "#B89870"} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 170} y={982} width={2} height={98} fill={night ? "#161C2C" : "#A38560"} />)}
      <defs><radialGradient id="odaVig" cx="0.55" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#3A2410" stopOpacity="0.28" /></radialGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#odaVig)" />
      {fg}
    </g>
  );
};

// tavan: uyanma POV'u (vantilatör + perde ışığı)
export const Tavan: React.FC<{ t: number; light?: number }> = ({ t, light = 1 }) => {
  const a = t * 260;
  return (
    <g>
      <rect width={W} height={H} fill="#E6D6BA" />
      <path d={`M0,${200 + sin(t * 0.5) * 10} L${W},${120} L${W},${260} L0,${360}Z`} fill="#FFE7A0" opacity={0.4 * light} />
      <circle cx={960} cy={540} r={90} fill="#F4EBDD" />
      <g transform={`translate(960,540) rotate(${a})`}>
        {[0, 90, 180, 270].map((r) => <rect key={r} x={20} y={-28} width={380} height={56} rx={22} fill="#7A5A3A" transform={`rotate(${r})`} />)}
      </g>
      <circle cx={960} cy={540} r={46} fill="#B8A07A" />
      <circle cx={960} cy={540} r={14} fill="#6B4A2E" />
      {/* çatlak (tanıdık detay: her sabah aynı) */}
      <path d="M180,880 l60,-30 l30,40 l70,-50 l20,30" stroke="#B9A584" strokeWidth={4} fill="none" />
    </g>
  );
};

// telefon kilit ekranı: saat + "YKS'ye 0 gün"
export const KilitEkrani: React.FC<{ t: number; saat?: string; gun?: string; sayac?: string; ring?: number }> = ({ t, saat = "06:47", gun = "Cumartesi, 20 Haziran", sayac = "YKS'ye 0 gün", ring = 0 }) => (
  <g>
    <rect width={W} height={H} fill="#2B2420" />
    <rect x={0} y={760} width={W} height={320} fill="#4A3A2E" />
    <g transform={`translate(960,540) rotate(${ring ? sin(t * 40) * 2 * ring : 0})`}>
      <rect x={-260} y={-470} width={520} height={940} rx={64} fill="#141414" />
      <rect x={-240} y={-450} width={480} height={900} rx={50} fill="url(#ksky)" />
      <defs><linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B3A5C" /><stop offset="1" stopColor="#E0905A" /></linearGradient></defs>
      <text y={-260} textAnchor="middle" fontFamily={POP} fontWeight={300} fontSize={150} fill="#FFFFFF">{saat}</text>
      <text y={-190} textAnchor="middle" fontFamily={POP} fontWeight={500} fontSize={36} fill="#FFFFFF" opacity={0.9}>{gun}</text>
      <g transform="translate(0,40)">
        <rect x={-200} y={-60} width={400} height={130} rx={28} fill="#FFFFFF" opacity={0.85} />
        <text x={-170} y={-12} fontFamily={POP} fontWeight={700} fontSize={26} fill="#555">SAYAÇ</text>
        <text x={-170} y={40} fontFamily={POP} fontWeight={800} fontSize={44} fill="#C0392B">{sayac}</text>
      </g>
    </g>
  </g>
);

// ───────── MUTFAK ─────────
export const Mutfak: React.FC<{ t: number; night?: number; radio?: number; menemen?: number; children?: React.ReactNode; fg?: React.ReactNode }> = ({ t, night = 0, radio = 0, menemen = 1, children, fg }) => (
  <g>
    <rect width={W} height={H} fill={night ? "#2A3048" : "#F2E2C4"} />
    <rect y={420} width={W} height={300} fill={night ? "#323A55" : "#FFFFFF"} opacity={0.5} />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 12) * 160} y={430 + Math.floor(i / 12) * 80} width={156} height={76} fill={night ? "#3A4462" : "#DDEBEB"} />)}
    {/* pencere */}
    <rect x={720} y={110} width={480} height={300} fill={night ? "#0E1830" : "#BFE3F5"} stroke="#F4EBDD" strokeWidth={18} />
    {!night && <path d="M720,330 h120 v-60 h100 v80 h120 v-110 h140 v90 V410 H720Z" fill="#E6D3B5" />}
    <rect x={952} y={110} width={14} height={300} fill="#F4EBDD" />
    {/* dolap + tezgâh */}
    <rect x={0} y={60} width={620} height={300} fill="#C98B5A" /><rect x={10} y={70} width={295} height={280} fill="#D9A06E" /><rect x={315} y={70} width={295} height={280} fill="#D9A06E" />
    <rect x={0} y={700} width={1500} height={40} fill="#8A6440" />
    <rect x={0} y={740} width={1500} height={340} fill="#C98B5A" />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={20 + i * 296} y={770} width={276} height={280} fill="#D9A06E" />)}
    {/* ocak + menemen tavası */}
    <rect x={180} y={680} width={320} height={22} fill="#333" />
    <g transform="translate(340,680)">
      <ellipse cx={0} cy={-10} rx={130} ry={26} fill="#2A2A2A" />
      <ellipse cx={0} cy={-18} rx={112} ry={18} fill="#E0662A" opacity={menemen} />
      {[-50, -10, 30, 60].map((x, i) => <circle key={i} cx={x} cy={-20 + (i % 2) * 4} r={10} fill={i % 2 ? "#FFD34A" : "#4E9A3A"} opacity={menemen} />)}
      <rect x={120} y={-20} width={140} height={14} rx={7} fill="#2A2A2A" />
      {menemen > 0 && Array.from({ length: 4 }, (_, i) => { const ph = (t * 0.5 + i / 4) % 1; return <path key={i} d={`M${-40 + i * 26},${-40 - ph * 120} q20,-30 0,-60`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={(1 - ph) * 0.35} strokeLinecap="round" />; })}
    </g>
    {/* buzdolabı + magnetler (incir magneti = hafıza sarayı) */}
    <g transform="translate(1560,250)">
      <rect width={300} height={760} rx={20} fill="#ECEFF1" />
      <rect x={0} y={260} width={300} height={8} fill="#CFD8DC" />
      <rect x={260} y={60} width={14} height={140} rx={6} fill="#B0BEC5" /><rect x={260} y={320} width={14} height={200} rx={6} fill="#B0BEC5" />
      <g transform="translate(70,110)"><circle r={30} fill="#7A3E6A" /><path d="M0,-30 q6,-12 14,-14" stroke="#4E7A2E" strokeWidth={6} fill="none" /><text y={58} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#7A3E6A">AYDIN</text></g>
      <rect x={140} y={90} width={70} height={50} rx={6} fill="#2E86C1" /><text x={175} y={124} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#FFF">İZMİR</text>
      <rect x={60} y={330} width={130} height={90} fill="#FFFFFF" transform="rotate(-4 125 375)" /><text x={125} y={385} textAnchor="middle" fontFamily={HAND} fontSize={26} fill="#C0392B" transform="rotate(-4 125 375)">YKS 20/6</text>
    </g>
    {/* radyo (her sabah aynı şarkı) */}
    <g transform="translate(1300,640)">
      <rect x={-110} y={-70} width={220} height={130} rx={16} fill="#B5452E" /><circle cx={-50} cy={-5} r={40} fill="#3A2A20" /><circle cx={-50} cy={-5} r={30} fill="#5A4030" />
      <rect x={10} y={-40} width={80} height={24} rx={4} fill="#F4E3B5" /><rect x={10 + ((t * 9) % 70)} y={-40} width={4} height={24} fill="#C0392B" opacity={0.6} />
      <rect x={-80} y={-110} width={6} height={50} fill="#888" transform="rotate(-20 -77 -60)" />
      {radio > 0 && Array.from({ length: 3 }, (_, i) => { const ph = (t * 0.6 + i / 3) % 1; return <text key={i} x={60 + i * 30 + ph * 60} y={-80 - ph * 140} fontSize={44} fill="#3A2A20" opacity={(1 - ph) * radio}>{i % 2 ? "♪" : "♫"}</text>; })}
    </g>
    {/* (v2) mutfak detayları: duvar saati, takvim, fesleğen, nazarlık, çaydanlık, çay tepsisi, ekmek sepeti, havlu */}
    <DuvarSaati x={1400} y={300} r={46} t={t} dark={night} />
    <g transform="translate(1260,190)"><rect x={-60} y={-60} width={120} height={150} fill="#FFFFFF" stroke="#DDD" strokeWidth={3} /><rect x={-60} y={-60} width={120} height={34} fill="#C0392B" /><text y={-35} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#FFF">HAZİRAN</text><text y={40} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={56} fill="#333">20</text><circle cy={22} r={40} fill="none" stroke="#C0392B" strokeWidth={4} /><text y={78} textAnchor="middle" fontFamily={HAND} fontSize={20} fill="#C0392B">YKS</text></g>
    <Bitki x={790} y={402} s={0.6} t={t} /><Bitki x={1140} y={402} s={0.5} t={t + 2} />
    <Nazar x={960} y={190} s={0.55} t={t} />
    <g transform="translate(560,690)">
      <path d="M-40,0 L-34,-70 Q0,-84 34,-70 L40,0Z" fill="#C9CDD2" /><path d="M-24,-70 L-20,-120 Q0,-128 20,-120 L24,-70Z" fill="#B0B5BA" /><path d="M34,-50 q34,-6 40,-30" stroke="#B0B5BA" strokeWidth={8} fill="none" /><rect x={-6} y={-134} width={12} height={14} rx={5} fill="#333" />
      {!night && Array.from({ length: 3 }, (_, i) => { const ph = (t * 0.7 + i / 3) % 1; return <path key={i} d={`M${70 + i * 6},${-86 - ph * 90} q16,-20 0,-40`} stroke="#FFF" strokeWidth={7} fill="none" opacity={(1 - ph) * 0.4} strokeLinecap="round" />; })}
    </g>
    <g transform="translate(860,700)"><rect x={-90} y={-8} width={180} height={10} rx={5} fill="#B8962E" />{[-60, -20, 20, 60].map((x, i) => <g key={i}><path d={`M${x - 11},-8 L${x - 8},-46 Q${x},-52 ${x + 8},-46 L${x + 11},-8Z`} fill="#FFFFFF" opacity={0.5} /><path d={`M${x - 10},-10 L${x - 8},-34 L${x + 8},-34 L${x + 10},-10Z`} fill="#B5341A" opacity={0.85} /></g>)}</g>
    <g transform="translate(1060,700)"><path d="M-70,0 Q-76,-40 -40,-46 H40 Q76,-40 70,0Z" fill="#C98B4A" />{[-40, 0, 40].map((x) => <path key={x} d={`M${x - 16},-40 q16,-14 32,0`} stroke="#A06A3A" strokeWidth={4} fill="none" />)}</g>
    <path d="M1490,740 v120 h40 v-120Z" fill="#E8E0D0" /><path d="M1490,780 h40 M1490,800 h40" stroke="#C0392B" strokeWidth={4} />
    {children}
    {fg}
  </g>
);

// pet şişe (etiket kazınıyor) — yakın plan
export const Sise: React.FC<{ x: number; y: number; s?: number; label?: number; okunmus?: number; t?: number; broken?: number; empty?: number }> = ({ x, y, s = 1, label = 1, okunmus = 0, t = 0, broken = 0, empty = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {/* gövde */}
    <path d="M-60,0 V-300 Q-60,-360 -30,-390 V-440 H30 V-390 Q60,-360 60,-300 V0 Q60,20 40,20 H-40 Q-60,20 -60,0Z" fill="#CFEFFF" opacity={0.55} stroke="#8EC9E6" strokeWidth={4} />
    <path d={`M-56,${lerp(-290, 0, empty)} V0 H56 V${lerp(-290, 0, empty)}Z`} fill="#9FD9F5" opacity={0.5} />
    <rect x={-34} y={-470} width={68} height={40} rx={8} fill="#2E86C1" />
    {/* etiket */}
    {label > 0 && <g><clipPath id={`lb${Math.round(x)}`}><rect x={-62} y={-230} width={124 * label} height={120} /></clipPath>
      <g clipPath={`url(#lb${Math.round(x)})`}><rect x={-62} y={-230} width={124} height={120} fill="#E74C3C" /><text y={-162} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={34} fill="#FFF">SU</text><rect x={-40} y={-140} width={80} height={16} fill="#FFF" opacity={0.8} />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-36 + i * 7} y={-138} width={3} height={12} fill="#222" />)}</g>
      <path d={`M${-62 + 124 * label},-230 l8,20 l-10,20 l12,24 l-8,22 l10,34`} stroke="#E8E2D8" strokeWidth={5} fill="none" /></g>}
    {okunmus > 0 && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={sin(t * 2 + i * 1.1) * 50} cy={-300 + ((t * 40 + i * 40) % 260)} r={5} fill="#FFFFFF" opacity={0.7 * okunmus} />)}
    {broken > 0 && <path d="M-40,-60 l20,-30 l10,25 l20,-35 l15,30" stroke="#5A8FB0" strokeWidth={4} fill="none" opacity={broken} />}
  </g>
);

// sınava giriş belgesi (logosuz, jenerik) — ön / arka; arkada annenin yazısı
export const Belge: React.FC<{ t: number; flip?: number; yazi?: number; text?: string; fresh?: boolean }> = ({ t, flip = 0, yazi = 1, text = "Allah'a emanet", fresh = false }) => {
  const sx = Math.cos(flip * Math.PI);
  const back = flip > 0.5;
  const chars = Math.round(text.length * yazi);
  return (
    <g>
      <rect width={W} height={H} fill="#6B4A2E" />
      <rect y={0} width={W} height={H} fill="url(#tTile)" opacity={0.25} />
      <g transform={`translate(960,560) scale(${Math.abs(sx) * 1.0 + 0.001},1) rotate(-2)`}>
        <rect x={-560} y={-380} width={1120} height={760} rx={10} fill="#000" opacity={0.25} transform="translate(14,18)" />
        <rect x={-560} y={-380} width={1120} height={760} rx={10} fill={fresh ? "#FFFFFF" : "#FBF8F0"} />
        {!back ? (
          <g>
            <rect x={-560} y={-380} width={1120} height={90} fill="#2C4A7A" />
            <text x={0} y={-320} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={44} fill="#FFF">SINAVA GİRİŞ BELGESİ</text>
            <rect x={-500} y={-240} width={220} height={280} fill="#DDE3EA" /><circle cx={-390} cy={-150} r={50} fill="#B0BCC8" /><rect x={-460} y={-90} width={140} height={110} rx={50} fill="#B0BCC8" />
            {["ADI SOYADI", "T.C. KİMLİK NO", "SINAV BİNASI", "SALON / SIRA", "SINAV SAATİ"].map((l, i) => <g key={i}><text x={-240} y={-200 + i * 66} fontFamily={POP} fontWeight={700} fontSize={26} fill="#2C4A7A">{l}</text><rect x={40} y={-224 + i * 66} width={440} height={30} fill="#E9EDF2" /></g>)}
            <text x={60} y={60} fontFamily={POP} fontWeight={700} fontSize={26} fill="#333">10:15</text>
            <rect x={-500} y={110} width={1000} height={200} fill="#F3F0E6" stroke="#C9C2B0" strokeWidth={2} />
            {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-480} y={130 + i * 34} width={900 - (i % 2) * 200} height={10} fill="#C9C2B0" />)}
          </g>
        ) : (
          <g>
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-500} y={-330 + i * 58} width={1000} height={2} fill="#E9E4D6" />)}
            <text x={-60} y={40} textAnchor="middle" fontFamily={HAND} fontSize={120} fill="#1E4FB8" transform="rotate(-6)">{text.slice(0, chars)}</text>
            {chars > 0 && chars < text.length && <circle cx={-60 + (chars - text.length / 2) * 50} cy={30} r={6} fill="#1E4FB8" />}
          </g>
        )}
      </g>
    </g>
  );
};

// ───────── DOBLO (beyaz iş arabası, "SU TESİSATI") ─────────
export const Doblo: React.FC<{ x: number; y: number; s?: number; t?: number; speed?: number; dir?: 1 | -1; driver?: React.ReactNode; pass?: React.ReactNode }> = ({ x, y, s = 1, t = 0, speed = 0, dir = 1, driver, pass }) => {
  const wr = t * speed * 600;
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
      <ellipse cx={0} cy={6} rx={420} ry={22} fill="#000" opacity={0.25} />
      <path d="M-400,-40 V-300 Q-400,-330 -370,-330 H150 Q200,-330 230,-290 L330,-180 Q400,-170 410,-120 V-40Z" fill="#F7F7F4" stroke="#C9CDD2" strokeWidth={4} />
      <path d="M160,-310 L260,-190 H120 V-310Z" fill="#9CC7DE" opacity={0.85} />
      <rect x={-60} y={-310} width={160} height={110} rx={8} fill="#9CC7DE" opacity={0.85} />
      <g>{driver}</g>
      <g>{pass}</g>
      <rect x={-390} y={-250} width={320} height={140} rx={6} fill="#FFFFFF" />
      <text x={-230} y={-200} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={46} fill="#1E5AA8">SU</text>
      <text x={-230} y={-140} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={46} fill="#1E5AA8">TESİSATI</text>
      <path d="M-320,-260 q-20,30 0,40 q20,-10 0,-40" fill="#3AA0E0" />
      <rect x={-400} y={-80} width={810} height={30} fill="#D5D8DC" />
      <rect x={380} y={-130} width={30} height={20} rx={4} fill="#FFE07A" />
      {[-250, 260].map((wx) => <g key={wx} transform={`translate(${wx},-30)`}><circle r={68} fill="#1E1E1E" /><circle r={36} fill="#9AA0A6" /><g transform={`rotate(${wr})`}>{[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-4} y={-34} width={8} height={30} fill="#5F6368" transform={`rotate(${a})`} />)}</g></g>)}
    </g>
  );
};
// Doblo içi (ön koltuklar, torpido, radyo, cam arkası manzara = children)
export const DobloIc: React.FC<{ t: number; view?: React.ReactNode; baba?: React.ReactNode; sen?: React.ReactNode; radio?: number; tilt?: number; saat?: string }> = ({ t, view, baba, sen, radio = 0, tilt = 0, saat }) => {
  const ctxSaat = useContext(SaatCtx); const ss = saat ?? ctxSaat ?? "09:41";
  // (2026-11-30 v2) önden bakış: ön camın dışından ikisini görüyoruz. Arkada arka cam + yan camlardan gerçek sokak akıyor.
  const bump = sin(t * 9) * 2;
  return (
  <g>
    <rect width={1920} height={1080} fill="#262A31" />
    <clipPath id="dcamL"><path d="M120,170 H520 L470,600 H150Z" /></clipPath>
    <clipPath id="dcamR"><path d="M1400,170 H1800 L1770,600 H1450Z" /></clipPath>
    <clipPath id="dcamB"><path d="M640,190 H1280 Q1300,190 1296,214 L1270,520 H650 L624,214 Q620,190 640,190Z" /></clipPath>
    <g transform={`translate(0,${bump})`}>
      {[["dcamL", 0.55], ["dcamB", 0.35], ["dcamR", 0.55]].map(([id, o]) => <g key={id as string} clipPath={`url(#${id})`}>{view}<rect width={1920} height={1080} fill="#1B2A3A" opacity={o as number} /></g>)}
      <path d="M640,190 H1280 M650,520 H1270" stroke="#14171B" strokeWidth={14} />
      {/* koltuklar */}
      {[600, 1320].map((x) => <g key={x}><rect x={x - 190} y={330} width={380} height={560} rx={70} fill="#3B424D" /><rect x={x - 170} y={350} width={340} height={520} rx={60} fill="#454D59" />{[0, 1, 2, 3].map((i) => <rect key={i} x={x - 150} y={400 + i * 110} width={300} height={6} rx={3} fill="#3B424D" />)}<rect x={x - 90} y={230} width={180} height={120} rx={40} fill="#4A5260" /><rect x={x - 14} y={344} width={8} height={30} fill="#8A929C" /><rect x={x + 6} y={344} width={8} height={30} fill="#8A929C" /></g>)}
      {/* emniyet kemeri + dikiz aynası */}
      <rect x={900} y={150} width={120} height={46} rx={14} fill="#1A1C1F" /><rect x={954} y={110} width={12} height={44} fill="#1A1C1F" />
      <g transform={`rotate(${sin(t * 2) * 6} 960 196)`}><path d="M960,196 v50" stroke="#C9A227" strokeWidth={3} /><circle cx={960} cy={256} r={12} fill="#2E6AB8" /><text x={960} y={262} textAnchor="middle" fontSize={14} fill="#FFF">☪</text></g>
    </g>
    <g transform={`rotate(${tilt} 960 900) translate(0,${bump})`}>
      {sen}
      {baba}
      {[600, 1320].map((x) => <path key={x} d={`M${x + 130},380 L${x - 110},860`} stroke="#22262C" strokeWidth={26} strokeLinecap="round" opacity={0.85} />)}
    </g>
    {/* ön cam çerçevesi + yansıma */}
    <path d="M0,0 H1920 V1080 H0Z M90,70 Q960,40 1830,70 L1870,820 H50Z" fill="#1E2227" fillRule="evenodd" />
    <path d="M300,90 L120,700 M1500,90 L1700,500" stroke="#FFFFFF" strokeWidth={60} opacity={0.05} />
    <path d="M90,70 Q960,40 1830,70" stroke="#3A3F45" strokeWidth={10} fill="none" />
    {/* ön panel */}
    <path d="M50,820 Q960,770 1870,820 L1920,1080 H0Z" fill="#30353C" />
    <path d="M50,820 Q960,770 1870,820" stroke="#454B53" strokeWidth={8} fill="none" />
    <g transform="translate(1320,900)"><ellipse rx={230} ry={70} fill="none" stroke="#14171B" strokeWidth={34} /><rect x={-24} y={-10} width={48} height={120} fill="#14171B" /></g>
    <rect x={850} y={860} width={220} height={100} rx={12} fill="#14171B" />
    <rect x={870} y={876} width={180} height={40} rx={5} fill="#3CE07A" opacity={0.85} />
    <text x={960} y={905} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={28} fill="#0A2A12">{radio ? "RADYO 98.8" : ss}</text>
    {radio > 0 && <g>{Array.from({ length: 13 }, (_, i) => <rect key={i} x={874 + i * 13} y={942 - Math.abs(sin(t * 8 + i)) * 14} width={8} height={4 + Math.abs(sin(t * 8 + i)) * 14} fill="#3CE07A" />)}</g>}
    <g transform="translate(420,860)"><rect x={-110} y={-20} width={220} height={60} rx={10} fill="#262A30" /><text x={0} y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={28} fill="#9FB3C8" opacity={0.8}>SU TESİSATI</text></g>
  </g>
  );
};

// ───────── FAKÜLTE KAPISI (demir kapı + turnike + metal dedektörü) — gerçek kampüs fotoğrafının üstüne ─────────
export const DemirKapi: React.FC<{ x: number; y: number; s?: number; close?: number }> = ({ x, y, s = 1, close = 0 }) => {
  const L = lerp(0, 1, close);
  const bars = (x0: number, n: number) => Array.from({ length: n }, (_, i) => <g key={i}><rect x={x0 + i * 38} y={-420} width={12} height={420} fill="#2A2E33" /><path d={`M${x0 + i * 38 - 6},-420 l12,-30 l12,30Z`} fill="#2A2E33" /></g>);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-560} y={-470} width={60} height={470} fill="#B5A58A" /><rect x={500} y={-470} width={60} height={470} fill="#B5A58A" />
      <g transform={`translate(${lerp(-500, -500, L)},0) scale(${lerp(0.15, 1, L)},1)`}>{bars(0, 13)}<rect x={0} y={-300} width={500} height={10} fill="#2A2E33" /><rect x={0} y={-80} width={500} height={10} fill="#2A2E33" /></g>
      <g transform={`translate(500,0) scale(${-lerp(0.15, 1, L)},1)`}>{bars(0, 13)}<rect x={0} y={-300} width={500} height={10} fill="#2A2E33" /><rect x={0} y={-80} width={500} height={10} fill="#2A2E33" /></g>
    </g>
  );
};
export const Dedektor: React.FC<{ x: number; y: number; s?: number; t?: number; beep?: number }> = ({ x, y, s = 1, t = 0, beep = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-170} y={-560} width={50} height={560} rx={8} fill="#D5D8DC" /><rect x={120} y={-560} width={50} height={560} rx={8} fill="#D5D8DC" />
    <rect x={-170} y={-600} width={340} height={60} rx={10} fill="#BFC4C9" />
    <rect x={-60} y={-590} width={120} height={36} rx={6} fill="#1A1C1F" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-50 + i * 18} y={-582} width={12} height={20} fill={beep > 0 && i < 6 * (0.5 + 0.5 * sin(t * 30)) ? "#E74C3C" : "#3A3A3A"} />)}
    {beep > 0 && <circle cx={0} cy={-570} r={90} fill="#E74C3C" opacity={0.25 * beep * (0.5 + 0.5 * sin(t * 30))} />}
  </g>
);
// kalabalık siluetleri (anne babalar) — fotoğrafla kaynaşsın diye yarı saydam koyu
export const Kalabalik: React.FC<{ t: number; y: number; n?: number; s?: number; seed?: number; c?: string; x0?: number; x1?: number }> = ({ t, y, n = 14, s = 0.5, seed = 0, x0 = 0, x1 = W }) => {
  // (v2) silüet yerine renkli, sınav sabahı kalabalığı: çantalı adaylar, şişeli veliler, tek tük telefona bakan
  const TOPS = ["#5E8FB8", "#D9824E", "#8A6E9E", "#4FA36B", "#C96B8A", "#E8C25A", "#6B7A8A", "#B5452E", "#F2F2EE"];
  const HAIRS = ["#2A1E16", "#3A2A20", "#6B4A2E", "#1E1E1E", "#8A5A2E", "#CFC6B2"];
  const SKINS = ["#F2C9A0", "#E0B088", "#C9926A", "#F5D2B0"];
  const ppl = Array.from({ length: n }, (_, i) => {
    const k = i * 7 + seed * 13;
    const x = x0 + ((i * 137 + seed * 61) % Math.max(1, x1 - x0));
    const depth = 0.8 + ((k * 31) % 40) / 100; // arkadakiler küçük
    return { i, k, x, depth };
  }).sort((p, q) => p.depth - q.depth);
  return (
    <g>
      {ppl.map(({ i, k, x, depth }) => {
        const sc = s * depth;
        const yy = y - (1.2 - depth) * 160 * s;
        const top = TOPS[k % TOPS.length], hair = HAIRS[(k * 3) % HAIRS.length], skin = SKINS[(k * 5) % SKINS.length];
        const hh = 360 + ((i * 53) % 70);
        const b = sin(t * 1.6 + i) * 3;
        const dir = (k % 3) === 0 ? -1 : 1;
        const kind = k % 5; // 0 çanta, 1 veli+şişe, 2 telefon, 3 düz, 4 çanta
        return (
          <g key={i} transform={`translate(${x},${yy + b}) scale(${sc * dir},${sc})`}>
            <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.22} />
            <rect x={-30} y={-hh * 0.42} width={22} height={hh * 0.42} rx={10} fill="#2E3440" /><rect x={8} y={-hh * 0.42} width={22} height={hh * 0.42} rx={10} fill="#2E3440" />
            <rect x={-48} y={-hh * 0.86} width={96} height={hh * 0.48} rx={36} fill={top} />
            {(kind === 0 || kind === 4) && <rect x={-70} y={-hh * 0.8} width={30} height={hh * 0.32} rx={12} fill={["#2E5E8A", "#C0392B", "#27AE60"][k % 3]} />}
            <path d={`M-44,${-hh * 0.8} L-60,${-hh * 0.5}`} stroke={top} strokeWidth={20} strokeLinecap="round" />
            {kind === 2 ? <g><path d={`M44,${-hh * 0.8} L52,${-hh * 0.68} L30,${-hh * 0.62}`} stroke={top} strokeWidth={20} strokeLinecap="round" fill="none" /><rect x={18} y={-hh * 0.7} width={18} height={30} rx={4} fill="#111" /><rect x={20} y={-hh * 0.69} width={14} height={24} rx={3} fill="#8FD3FF" opacity={0.8} /></g>
              : <path d={`M44,${-hh * 0.8} L58,${-hh * 0.5}`} stroke={top} strokeWidth={20} strokeLinecap="round" />}
            {kind === 1 && <g transform={`translate(60,${-hh * 0.52})`}><rect x={-9} y={-34} width={18} height={44} rx={6} fill="#CFEFFF" opacity={0.9} /><rect x={-5} y={-42} width={10} height={9} fill="#2E6AB8" /></g>}
            <circle cx={0} cy={-hh * 0.86 - 44} r={44} fill={skin} />
            <path d={`M-46,${-hh * 0.86 - 50} q0,-50 46,-50 q46,0 46,50 q-22,-22 -46,-22 q-24,0 -46,22Z`} fill={kind === 1 && k % 2 ? "#B8A0D0" : hair} />
            <circle cx={-14} cy={-hh * 0.86 - 44} r={5} fill="#222" /><circle cx={14} cy={-hh * 0.86 - 44} r={5} fill="#222" />
          </g>
        );
      })}
    </g>
  );
};

// ───────── SINAV SALONU (öğretmen masasından bakış: öğrenciler kameraya dönük) ─────────
// ön sıra: hero (sol) + kız (sağ). Sıranın tahtası karakterlerin önünde (fg) → bacaklar görünmez.
export const SALON = { heroX: 700, girlX: 1180, seat: 900, deskY: 830 };
const KAFA = ["#3A2A20", "#1E1E1E", "#5A3A2A", "#2A2A2A", "#4A3020", "#6B4A2E"];
const UST = ["#E74C3C", "#3498DB", "#F4F4F4", "#27AE60", "#9B59B6", "#F39C12", "#1ABC9C"];
export const Salon: React.FC<{ t: number; front?: React.ReactNode; back?: React.ReactNode; students?: number; cough?: number; lightK?: number }> = ({ t, front, back, students = 1, cough = 0, lightK = 1 }) => {
  const kid = (x: number, y: number, s: number, i: number) => {
    const bl = Math.floor((t * 0.7 + i * 0.37) % 4.3) === 0 && ((t * 0.7 + i * 0.37) % 1) < 0.12;
    const head = KAFA[i % KAFA.length], top = UST[(i * 3) % UST.length];
    const lean = sin(t * 0.8 + i) * 2;
    const c = cough > 0 && i === 7 ? Math.abs(sin(t * 12)) * 6 : 0;
    return <g key={i} transform={`translate(${x},${y - c}) rotate(${lean}) scale(${s})`}>
      <rect x={-60} y={-60} width={120} height={140} rx={44} fill={top} />
      <circle cx={0} cy={-120} r={58} fill="#F2C9A0" />
      <path d={i % 3 === 1 ? "M-62,-120 q0,-80 62,-80 q62,0 62,80 l0,60 q-10,-70 -62,-90 q-52,20 -62,90Z" : "M-60,-130 q0,-70 60,-70 q60,0 60,70 q-30,-30 -60,-30 q-30,0 -60,30Z"} fill={head} />
      {bl ? <g><path d="M-26,-118 h16 M10,-118 h16" stroke="#222" strokeWidth={5} /></g> : <g><circle cx={-18} cy={-116} r={6} fill="#222" /><circle cx={18} cy={-116} r={6} fill="#222" /></g>}
      <path d="M-50,10 l-20,40 M50,10 l20,40" stroke={top} strokeWidth={20} strokeLinecap="round" />
    </g>;
  };
  return (
    <g>
      <rect width={W} height={H} fill="#E8E6DE" />
      <rect y={0} width={W} height={60} fill="#F4F3EE" />
      {[300, 960, 1620].map((x) => <g key={x}><rect x={x - 160} y={12} width={320} height={22} rx={8} fill="#FFFFFF" /><rect x={x - 150} y={16} width={300} height={14} rx={6} fill="#F8FCFF" opacity={0.6 + 0.05 * sin(t * 50 + x)} /></g>)}
      {/* pencereler (İzmir güneşi) */}
      {[60, 1460].map((x) => <g key={x}><rect x={x} y={120} width={400} height={300} fill="#BFE3F5" stroke="#F4F3EE" strokeWidth={14} /><rect x={x + 193} y={120} width={14} height={300} fill="#F4F3EE" /><path d={`M${x},370 h80 v-50 h90 v70 h100 v-90 h130 V420 H${x}Z`} fill="#E6D3B5" opacity={0.9} /></g>)}
      <path d="M60,420 L460,420 L700,1080 L-300,1080Z" fill="#FFF3C0" opacity={0.16 * lightK} />
      {/* pano + salon numarası */}
      <rect x={760} y={130} width={400} height={230} fill="#C9A27A" stroke="#8A6440" strokeWidth={10} />
      {[0, 1, 2].map((i) => <rect key={i} x={790 + i * 120} y={160 + (i % 2) * 20} width={100} height={130} fill={["#FFFFFF", "#FFF7C8", "#E3F1FF"][i]} transform={`rotate(${(i - 1) * 4} ${840 + i * 120} 225)`} />)}
      <text x={960} y={345} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={28} fill="#5A3E25">SALON 12</text>
      {/* (v2) duvar saati + bayrak + uyarı levhası + radyatörler */}
      <DuvarSaati x={1290} y={210} r={48} t={t} dark={1} />
      <g transform="translate(560,140)"><rect x={-4} y={0} width={6} height={150} fill="#888" /><path d={`M2,4 h150 q${sin(t * 2) * 6},40 0,96 h-150Z`} fill="#E30A17" /><circle cx={62} cy={52} r={26} fill="#FFF" /><circle cx={70} cy={52} r={21} fill="#E30A17" /><path d="M96,52 l-12,4 7,-10 0,12 -7,-10Z" fill="#FFF" /></g>
      <g transform="translate(1290,320)"><rect x={-110} y={0} width={220} height={60} rx={8} fill="#C0392B" /><text y={28} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={20} fill="#FFF">TELEFON YASAK</text><text y={50} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={16} fill="#FFE">SESSİZ OLUNUZ</text></g>
      {/* arka sıralar */}
      {students > 0 && [0, 1].map((r) => <g key={r}>{Array.from({ length: 6 }, (_, i) => { const x = 260 + i * 280 + (r ? 140 : 0); const y = r === 0 ? 560 : 680; const s = r === 0 ? 0.5 : 0.62; const wr = sin(t * 7 + i * 1.7 + r) * 8; return <g key={i}>{kid(x, y, s, i + r * 6)}<rect x={x - 130 * s * 1.6} y={y + 40 * s} width={260 * s * 1.6} height={22} fill="#A87C52" /><rect x={x - 130 * s * 1.6} y={y + 40 * s + 22} width={260 * s * 1.6} height={70 * s} fill="#8F6640" /><rect x={x - 60 * s} y={y + 40 * s - 6} width={120 * s} height={14} rx={2} fill="#F4F1E8" /><rect x={x + 10 * s + wr * s} y={y + 40 * s - 30} width={6} height={30} rx={2} fill="#F1C40F" transform={`rotate(25 ${x + 10 * s + wr * s} ${y + 40 * s})`} /><circle cx={x + 14 * s + wr * s} cy={y + 40 * s - 4} r={9 * s + 3} fill="#F2C9A0" /></g>; })}</g>)}
      {back}
      {front}
      {/* ön sıralar (karakterlerin önünde) */}
      <rect x={340} y={SALON.deskY} width={1240} height={26} fill="#B98A5E" />
      <rect x={340} y={SALON.deskY + 26} width={1240} height={260} fill="#9A7048" />
      <rect x={958} y={SALON.deskY} width={4} height={286} fill="#7A5434" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${380 + i * 300},${SALON.deskY + 60} h200`} stroke="#8A6440" strokeWidth={3} opacity={0.5} />)}
    </g>
  );
};
// tahta yakın: gözetmen saatleri yazıyor
export const Tahta: React.FC<{ t: number; lines: string[]; k?: number; extra?: React.ReactNode }> = ({ t, lines, k = 1, extra }) => (
  <g>
    <rect width={W} height={H} fill="#E8E6DE" />
    <rect x={120} y={100} width={1680} height={820} rx={10} fill="#1F4A3A" stroke="#8A6440" strokeWidth={24} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${200 + i * 200},${200 + (i % 3) * 200} q80,-30 160,10`} stroke="#FFFFFF" strokeWidth={3} opacity={0.05} fill="none" />)}
    {lines.map((l, i) => { const kk = clamp01(k * lines.length - i); return <text key={i} x={240} y={330 + i * 200} fontFamily={HAND} fontSize={150} fill="#F4F3EE">{l.slice(0, Math.round(l.length * kk))}</text>; })}
    <rect x={140} y={900} width={1640} height={30} fill="#6B4A2E" /><rect x={300} y={888} width={90} height={16} fill="#F4F3EE" />
    {extra}
  </g>
);

// sıra yakın plan: kazıntılar + ÖSYM masası (kalem, silgi, kalemtıraş, peçete) + kazınan çizgiler
export const Sira: React.FC<{ t: number; lines?: number; scratch?: number; items?: boolean; kitapcik?: number; pecete?: number; hand?: React.ReactNode; gun?: string }> = ({ t, lines = 0, scratch = 0, items = true, kitapcik = 0, pecete = 1, hand }) => {
  const full = Math.floor(lines);
  const part = lines - full;
  return (
    <g>
      <rect width={W} height={H} fill="#A87C52" />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M0,${40 + i * 50} Q480,${30 + i * 50 + sin(i) * 14} 960,${44 + i * 50} T1920,${40 + i * 50}`} stroke="#8F6640" strokeWidth={3} fill="none" opacity={0.5} />)}
      {/* eski kazıntılar */}
      <text x={180} y={260} fontFamily={HAND} fontSize={70} fill="#6E4A2A" opacity={0.85} transform="rotate(-4 180 260)">Ege'ye geldim 2019</text>
      <path d="M1460,230 c-40,-60 -120,-10 -60,60 l60,60 l60,-60 c60,-70 -20,-120 -60,-60Z" fill="none" stroke="#6E4A2A" strokeWidth={6} opacity={0.85} />
      <text x={1460} y={300} textAnchor="middle" fontFamily={HAND} fontSize={40} fill="#6E4A2A" opacity={0.85}>A+M</text>
      <g transform="translate(260,830) rotate(8)" opacity={0.8}><path d="M0,-80 l60,30 v50 q0,40 -60,60 q-60,-20 -60,-60 v-50Z" fill="none" stroke="#6E4A2A" strokeWidth={6} /><text y={10} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={36} fill="#6E4A2A">GS</text></g>
      {/* on çizgi */}
      <g transform="translate(980,860)">
        {Array.from({ length: Math.min(10, full + (part > 0 ? 1 : 0)) }, (_, i) => { const k = i < full ? 1 : part; const x = i * 52 + (i >= 5 ? 30 : 0); return i === 4 || i === 9 ? <path key={i} d={`M${x - 230 + (i === 9 ? 290 : 0)},-30 L${lerp(x - 230 + (i === 9 ? 290 : 0), x + 20, k)},${lerp(-30, -150, k)}`} stroke="#4A2E18" strokeWidth={9} strokeLinecap="round" /> : <path key={i} d={`M${x},0 L${x + 8 * k},${-180 * k}`} stroke="#4A2E18" strokeWidth={9} strokeLinecap="round" />; })}
        {Array.from({ length: Math.min(10, full) }, (_, i) => i === 4 || i === 9 ? null : <path key={`h${i}`} d={`M${i * 52 + (i >= 5 ? 30 : 0) + 3},-4 l4,-170`} stroke="#C9A27A" strokeWidth={3} opacity={0.6} />)}
      </g>
      {scratch > 0 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={980 + full * 52 + sin(t * 30 + i) * 20} cy={780 + i * 10} r={3} fill="#E8D0A8" opacity={scratch} />)}
      {/* kitapçık */}
      {kitapcik > 0 && <g transform={`translate(${lerp(1300, 960, kitapcik)},540) rotate(-3)`} opacity={kitapcik}>
        <rect x={-330} y={-260} width={660} height={480} fill="#FFFFFF" /><rect x={-330} y={-260} width={660} height={70} fill="#5E8FC9" />
        <text x={0} y={-212} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={34} fill="#FFF">TEMEL YETERLİLİK TESTİ</text>
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-300} y={-160 + i * 40} width={i % 3 === 2 ? 380 : 600} height={12} fill="#C9CED6" />)}
      </g>}
      {/* ÖSYM'nin bıraktıkları */}
      {items && <g>
        <g transform="translate(560,560) rotate(-12)"><rect x={-260} y={-14} width={500} height={28} rx={4} fill="#F2C94C" /><path d="M240,-14 l50,14 l-50,14Z" fill="#E8C9A0" /><path d="M276,-4 l14,4 l-14,4Z" fill="#333" /><rect x={-290} y={-14} width={34} height={28} fill="#E8A0A8" /></g>
        <g transform="translate(470,700) rotate(6)"><rect x={-60} y={-30} width={120} height={60} rx={10} fill="#F4F4F4" /><rect x={-60} y={-30} width={50} height={60} rx={10} fill="#4A90D9" /></g>
        <g transform="translate(700,720)"><rect x={-40} y={-30} width={80} height={60} rx={8} fill="#B9BEC4" /><circle cx={-6} cy={0} r={18} fill="#7A8088" /><rect x={20} y={-30} width={20} height={60} fill="#D5D9DD" /></g>
        {pecete > 0 && <g transform="translate(400,420) rotate(-8)" opacity={pecete}><rect x={-80} y={-80} width={160} height={160} fill="#FFFFFF" /><path d="M-80,-80 L80,80" stroke="#EEE" strokeWidth={3} /></g>}
        <g transform="translate(760,400)"><rect x={-22} y={-22} width={44} height={44} rx={8} fill="#E74C3C" /><rect x={-6} y={-30} width={12} height={8} fill="#E74C3C" /></g>
      </g>}
      {hand}
    </g>
  );
};

// kitapçık sayfası: soru + "dans eden" kelimeler
// Georgia için kaba glif genişliği (kelimeler dans ederken yerlerini korusun)
const gw = (str: string, fs: number) => [...str].reduce((a, ch) => a + fs * (ch === " " ? 0.27 : /[iıljtfr'.,:;!]/.test(ch) ? 0.32 : /[mwMW]/.test(ch) ? 0.82 : /[A-ZÇĞİÖŞÜ]/.test(ch) ? 0.7 : 0.55), 0);
export const Soru: React.FC<{ t: number; no?: number; dance?: number; text?: string[]; mix?: number; glow?: number }> = ({ t, no = 1, dance = 0, text, mix = 0, glow = 0 }) => {
  const L = text ?? ["Aşağıdaki parçada altı çizili sözle", "anlatılmak istenen nedir?", "", "Ege'nin sıcak sabahlarında incir", "ağaçlarının gölgesi, köyün en serin", "yeridir. Yaşlılar orada oturur,", "çocuklar orada büyür…"];
  return (
    <g>
      <rect width={W} height={H} fill="#F4F1EA" />
      <rect x={240} y={60} width={1440} height={960} fill="#FFFFFF" />
      <text x={300} y={170} fontFamily={POP} fontWeight={800} fontSize={60} fill="#2C4A7A">{no}.</text>
      {/* (v2) sakinken satır tek parça (doğru boşluklar), dans başlayınca kelimelere ayrılıyor */}
      {L.map((l, i) => <text key={`l${i}`} x={400} y={170 + i * 78} fontFamily="Georgia, serif" fontSize={48} fill="#222" opacity={clamp01(1 - dance * 12)}>{l}</text>)}
      {dance > 0 && L.map((l, i) => l.split(" ").map((w, j) => {
        const d = dance * (0.5 + 0.5 * sin(i * 3 + j));
        const dx = sin(t * 2.4 + i + j * 1.7) * 26 * d, dy = sin(t * 3.1 + j * 2.3 + i) * 34 * d;
        const r = sin(t * 2 + j + i) * 14 * d;
        return <text key={`${i}-${j}`} x={400 + j * 0 + dx} y={170 + i * 78 + dy} fontFamily="Georgia, serif" fontSize={48} fill={mix > 0 && i > 2 && j % 3 === 0 ? "#2E86C1" : "#222"} transform={`rotate(${r} ${400} ${170 + i * 78})`} opacity={clamp01(dance * 12)} dx={gw(l.split(" ").slice(0, j).join(" ") + (j ? " " : ""), 48)}>{w}</text>;
      }))}
      {mix > 0 && <g opacity={mix}>
        <text x={1100} y={520} fontFamily="Georgia, serif" fontStyle="italic" fontSize={46} fill="#2E86C1" transform={`rotate(${-8 + sin(t) * 4} 1100 520)`}>Deniz, ey deniz…</text>
        <text x={1180} y={760} fontFamily="Georgia, serif" fontStyle="italic" fontSize={42} fill="#2E86C1" transform={`rotate(${6 + sin(t * 1.3) * 4} 1180 760)`}>dalgalar incire…</text>
        {Array.from({ length: 4 }, (_, i) => <g key={i} transform={`translate(${700 + i * 200},${300 + ((t * 120 + i * 140) % 700)})`}><circle r={22} fill="#7A3E6A" /><path d="M0,-22 q5,-10 10,-12" stroke="#4E7A2E" strokeWidth={5} fill="none" /></g>)}
      </g>}
      {/* cevap şıkları */}
      {["A)", "B)", "C)", "D)", "E)"].map((c, i) => <text key={c} x={400} y={760 + i * 52} fontFamily="Georgia, serif" fontSize={40} fill="#333">{c} <tspan fill="#999">………………………</tspan></text>)}
      {glow > 0 && <rect x={240} y={60} width={1440} height={960} fill="#FFE07A" opacity={0.18 * glow} />}
    </g>
  );
};

// tutanak: gözetmen kâğıda yazıyor (yakın)
export const Tutanak: React.FC<{ t: number; k?: number; title?: string }> = ({ t, k = 1, title = "TUTANAK" }) => (
  <g>
    <rect width={W} height={H} fill="#8A6440" />
    <g transform="translate(960,560) rotate(3)">
      <rect x={-470} y={-430} width={940} height={860} fill="#FFFFFF" />
      <text y={-340} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={60} fill="#222">{title}</text>
      <rect x={-400} y={-300} width={800} height={4} fill="#222" />
      {Array.from({ length: 10 }, (_, i) => { const kk = clamp01(k * 10 - i); return <path key={i} d={`M-400,${-220 + i * 60} ${Array.from({ length: 16 }, (_, j) => `q${12},${-14 + (j % 3) * 8} ${25},0`).join(" ")}`} stroke="#1E3A8A" strokeWidth={4} fill="none" strokeDasharray={1000} strokeDashoffset={1000 * (1 - kk)} />; })}
      {/* kalem */}
      <g transform={`translate(${-400 + ((k * 10) % 1) * 400},${-220 + Math.floor(k * 10) * 60 - 10}) rotate(35)`}><rect x={-10} y={-260} width={20} height={250} fill="#1E1E1E" /><path d="M-10,-10 l10,30 l10,-30Z" fill="#B0B0B0" /></g>
    </g>
  </g>
);

// banyo aynası: buğu + parmakla yazı
export const Ayna: React.FC<{ t: number; text: string[]; k?: number; face?: React.ReactNode }> = ({ t, text, k = 1, face }) => {
  // (v2) buğulu ayna: yüz buğunun arkasında seçiliyor, parmakla silinen yazı net ve okunur
  const id = "aynaWipe";
  const lines = text.map((l, i) => { const kk = clamp01(k * text.length - i); return l.slice(0, Math.round(l.length * kk)); });
  return (
    <g>
      <rect width={W} height={H} fill="#BFD4D8" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={(i % 10) * 192} y={Math.floor(i / 10) * 360} width={188} height={356} fill="#D6E6E8" />)}
      <rect x={360} y={80} width={1200} height={900} rx={30} fill="#8FA6AA" />
      <rect x={380} y={100} width={1160} height={860} rx={20} fill="#AFC6CA" />
      <rect x={380} y={100} width={1160} height={260} rx={20} fill="#C9DCDF" />
      {face}
      <defs>
        <mask id={id}>
          <rect x={0} y={0} width={W} height={H} fill="white" />
          {lines.map((l, i) => <text key={i} x={960} y={330 + i * 170} textAnchor="middle" fontFamily={HAND} fontSize={124} fontWeight={700} fill="black" stroke="black" strokeWidth={14} strokeLinejoin="round">{l}</text>)}
        </mask>
      </defs>
      {/* buğu (yazının olduğu yerde silinmiş) */}
      <rect x={380} y={100} width={1160} height={860} rx={20} fill="#EEF4F4" opacity={0.6} mask={`url(#${id})`} />
      {lines.map((l, i) => <text key={i} x={960} y={330 + i * 170} textAnchor="middle" fontFamily={HAND} fontSize={124} fontWeight={700} fill="none" stroke="#5C7A80" strokeWidth={3} opacity={0.8}>{l}</text>)}
      {/* silinen harflerden süzülen damlalar */}
      {Array.from({ length: 9 }, (_, i) => { const ph = (t * 0.25 + i * 0.13) % 1; const x = 560 + i * 100; const y0 = 360 + (i % 3) * 170; return <g key={i} opacity={k > 0.3 ? 0.85 : 0}><path d={`M${x},${y0} v${ph * 90}`} stroke="#DDE9EA" strokeWidth={5} strokeLinecap="round" /><circle cx={x} cy={y0 + ph * 90 + 4} r={6} fill="#DDE9EA" /></g>; })}
      {/* aynanın kenar parlaklığı */}
      <path d="M420,140 l120,-30 M420,190 l60,-16" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      <rect x={380} y={100} width={1160} height={860} rx={20} fill="none" stroke="#7C9296" strokeWidth={6} />
    </g>
  );
};

// hafıza sarayı: evin kesiti, odalarda parlayan anahtarlar
export const HafizaEv: React.FC<{ t: number; on?: number[]; focus?: number }> = ({ t, on = [], focus = -1 }) => {
  const rooms = [
    { x: 160, y: 200, w: 760, h: 360, c: "#F2E2C4", name: "MUTFAK", key: "İNCİR → 9", ix: 760, iy: 360 },
    { x: 960, y: 200, w: 800, h: 360, c: "#CFE3E6", name: "BANYO", key: "ŞİİR → 17", ix: 1300, iy: 340 },
    { x: 160, y: 600, w: 900, h: 380, c: "#E6D3B5", name: "SALON", key: "TARİH → 64", ix: 520, iy: 820 },
    { x: 1100, y: 600, w: 660, h: 380, c: "#E9D9BE", name: "ODAM", key: "7 → SAAT KULESİ", ix: 1400, iy: 800 },
  ];
  return (
    <g>
      <rect width={W} height={H} fill="#1A2238" />
      <path d="M120,200 L960,40 L1800,200Z" fill="#B5452E" />
      {rooms.map((r, i) => (
        <g key={i} opacity={focus < 0 || focus === i ? 1 : 0.45}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.c} stroke="#6B4A2E" strokeWidth={10} />
          <text x={r.x + 30} y={r.y + 56} fontFamily={POP} fontWeight={800} fontSize={36} fill="#6B4A2E" opacity={0.6}>{r.name}</text>
          {i === 0 && <g><rect x={r.x + 560} y={r.y + 60} width={150} height={280} rx={10} fill="#ECEFF1" /><circle cx={r.x + 600} cy={r.y + 130} r={22} fill="#7A3E6A" /></g>}
          {i === 1 && <g><rect x={r.x + 240} y={r.y + 60} width={240} height={200} rx={16} fill="#9EB4B8" /><rect x={r.x + 250} y={r.y + 70} width={220} height={180} rx={10} fill="#E6F0F0" /></g>}
          {i === 2 && <g><path d={`M${r.x + 260},${r.y + 340} v-140 q0,-40 40,-40 h200 q40,0 40,40 v140Z`} fill="#7A4A3A" /><rect x={r.x + 240} y={r.y + 240} width={60} height={100} rx={20} fill="#6A3A2A" /><rect x={r.x + 520} y={r.y + 240} width={60} height={100} rx={20} fill="#6A3A2A" /></g>}
          {i === 3 && <g><rect x={r.x + 60} y={r.y + 220} width={300} height={120} rx={14} fill="#5A6E8A" /></g>}
          {on.includes(i) && <g>
            <circle cx={r.ix} cy={r.iy} r={70 + sin(t * 4 + i) * 8} fill="#FFE07A" opacity={0.35} />
            <circle cx={r.ix} cy={r.iy} r={20} fill="#FFE07A" />
            <g transform={`translate(${r.ix},${r.iy - 110})`}><rect x={-170} y={-40} width={340} height={70} rx={14} fill="#0E1A2E" opacity={0.85} /><text y={10} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={34} fill="#FFE07A">{r.key}</text></g>
          </g>}
        </g>
      ))}
    </g>
  );
};

// 1998 sarı zarf + ÖSYS sonuç belgesi (jenerik)
export const Zarf98: React.FC<{ t: number; open?: number; paper?: number; name?: string }> = ({ t, open = 0, paper = 0, name = "KEMAL ………" }) => (
  <g>
    <rect width={W} height={H} fill="#3A2E24" />
    <rect x={0} y={0} width={W} height={H} fill="url(#tStone)" opacity={0.15} />
    <g transform={`translate(960,${lerp(620, 760, paper)}) rotate(-4)`}>
      <rect x={-520} y={-300} width={1040} height={600} rx={8} fill="#D9A93A" />
      <path d={`M-520,-300 L0,${lerp(40, -620, open)} L520,-300`} fill="#C9962A" stroke="#B8862A" strokeWidth={4} />
      <rect x={-200} y={60} width={400} height={70} fill="#F2E6C8" opacity={0.8} />
      <text x={0} y={108} textAnchor="middle" fontFamily="monospace" fontSize={34} fill="#555">PTT · 1998</text>
    </g>
    {paper > 0 && <g transform={`translate(960,${lerp(700, 430, ez(paper))}) rotate(2)`}>
      <rect x={-470} y={-380} width={940} height={640} fill="#F3EBD6" />
      <rect x={-470} y={-380} width={940} height={640} fill="#C9A86A" opacity={0.12} />
      <text y={-300} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={44} fill="#333">1998 ÖSYS SONUÇ BELGESİ</text>
      <rect x={-400} y={-270} width={800} height={3} fill="#555" />
      <text x={-400} y={-190} fontFamily="monospace" fontSize={34} fill="#333">ADI SOYADI : {name}</text>
      <text x={-400} y={-130} fontFamily="monospace" fontSize={34} fill="#333">PUAN       : ………</text>
      <text x={-400} y={-30} fontFamily="monospace" fontSize={34} fill="#333">YERLEŞTİĞİ PROGRAM:</text>
      <text x={-400} y={40} fontFamily="Georgia, serif" fontWeight={700} fontSize={58} fill="#1E3A8A">EGE ÜNİVERSİTESİ</text>
      <circle cx={300} cy={150} r={70} fill="none" stroke="#8A2A2A" strokeWidth={5} opacity={0.5} />
    </g>}
  </g>
);

// sonuç ekranı (temmuz) / yerleştirme (ağustos) — jenerik arayüz, logosuz
export const SonucEkrani: React.FC<{ t: number; mode: "puan" | "yer"; k?: number }> = ({ t, mode, k = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#2B2420" />
    <rect x={260} y={90} width={1400} height={860} rx={26} fill="#1A1A1A" />
    <rect x={290} y={120} width={1340} height={800} rx={12} fill="#F4F6F8" />
    <rect x={290} y={120} width={1340} height={90} fill="#2C4A7A" />
    <text x={330} y={180} fontFamily={POP} fontWeight={800} fontSize={40} fill="#FFF">{mode === "puan" ? "SINAV SONUÇ BELGESİ" : "YERLEŞTİRME SONUCU"}</text>
    {mode === "puan" ? (
      <g opacity={k}>
        {["TÜRKÇE", "TEMEL MATEMATİK", "SOSYAL BİLİMLER", "FEN BİLİMLERİ"].map((l, i) => <g key={l}><text x={360} y={320 + i * 100} fontFamily={POP} fontWeight={700} fontSize={36} fill="#333">{l}</text><rect x={960} y={290 + i * 100} width={560 * (i === 3 ? 0.62 : [0.96, 0.9, 0.95][i])} height={40} rx={8} fill={i === 3 ? "#F2994A" : "#27AE60"} /></g>)}
        <text x={360} y={790} fontFamily={POP} fontWeight={800} fontSize={44} fill="#2C4A7A">Durum: Geçerli</text>
      </g>
    ) : (
      <g opacity={k}>
        <text x={960} y={420} textAnchor="middle" fontFamily={POP} fontWeight={600} fontSize={40} fill="#555">Yerleştiğiniz program:</text>
        <text x={960} y={560} textAnchor="middle" fontFamily={POP} fontWeight={800} fontSize={96} fill="#1E3A8A">EGE ÜNİVERSİTESİ</text>
        <rect x={660} y={620} width={600} height={6} fill="#F6C445" />
      </g>
    )}
  </g>
);

// ince pense (tesisatçı eli)
export const Pense: React.FC<{ x: number; y: number; s?: number; open?: number; rot?: number }> = ({ x, y, s = 1, open = 0.3, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <g transform={`rotate(${-open * 12})`}><path d="M0,0 L-14,-140 L-4,-150 L8,-4Z" fill="#8A9097" /><path d="M0,0 L-30,170 Q-34,190 -18,192 L6,10Z" fill="#E74C3C" /></g>
    <g transform={`rotate(${open * 12})`}><path d="M0,0 L14,-140 L4,-150 L-8,-4Z" fill="#A0A6AD" /><path d="M0,0 L30,170 Q34,190 18,192 L-6,10Z" fill="#C0392B" /></g>
    <circle r={10} fill="#5F6368" />
  </g>
);
// beyaz kedi (dolmuş durağı duvarı)
export const Kedi: React.FC<{ x: number; y: number; s?: number; t?: number; jump?: number }> = ({ x, y, s = 1, t = 0, jump = 1 }) => {
  const k = ez(jump);
  const yy = y - sin(k * Math.PI) * 160 * s + (1 - k) * 120 * s;
  return (
    <g transform={`translate(${lerp(x - 160 * s, x, k)},${yy}) scale(${s})`}>
      <ellipse cx={0} cy={-40} rx={70} ry={42} fill="#FAFAFA" stroke="#DDD" strokeWidth={3} />
      <circle cx={62} cy={-80} r={34} fill="#FAFAFA" stroke="#DDD" strokeWidth={3} />
      <path d="M44,-108 l8,-26 l14,20Z M74,-110 l14,-22 l6,26Z" fill="#FAFAFA" stroke="#DDD" strokeWidth={3} />
      <circle cx={54} cy={-82} r={4} fill="#3A8A3A" /><circle cx={74} cy={-82} r={4} fill="#3A8A3A" />
      <path d={`M-66,-50 q-50,${-30 + sin(t * 3) * 20} -40,-90`} stroke="#FAFAFA" strokeWidth={14} fill="none" strokeLinecap="round" />
      {[-40, -10, 20, 46].map((lx) => <rect key={lx} x={lx} y={-10} width={12} height={14} rx={5} fill="#FAFAFA" />)}
    </g>
  );
};
// İzmir dolmuşu (beyaz-sarı şerit, ön camda güzergâh)
export const Dolmus: React.FC<{ x: number; y: number; s?: number; t?: number; speed?: number; door?: number; route?: string }> = ({ x, y, s = 1, t = 0, speed = 0, door = 0, route = "BORNOVA - EVKA 3" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={460} ry={22} fill="#000" opacity={0.25} />
    <path d="M-440,-40 V-380 Q-440,-410 -410,-410 H330 Q400,-410 420,-340 L450,-200 V-40Z" fill="#F7F7F4" stroke="#C9CDD2" strokeWidth={4} />
    <rect x={-440} y={-200} width={890} height={34} fill="#F6C445" />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-410 + i * 140} y={-370} width={120} height={130} rx={8} fill="#9CC7DE" opacity={0.85} />)}
    <path d="M300,-380 H350 Q395,-380 410,-330 L432,-230 H300Z" fill="#9CC7DE" opacity={0.85} />
    <rect x={300} y={-372} width={110} height={34} fill="#111" /><text x={355} y={-347} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={16} fill="#FFB000">{route}</text>
    <rect x={190 - door * 90} y={-370} width={100} height={330} fill="#E8EAEC" stroke="#C9CDD2" strokeWidth={4} />
    {[-300, 300].map((wx) => <g key={wx} transform={`translate(${wx},-30)`}><circle r={60} fill="#1E1E1E" /><circle r={30} fill="#9AA0A6" /><g transform={`rotate(${t * speed * 600})`}><rect x={-4} y={-28} width={8} height={24} fill="#5F6368" /></g></g>)}
  </g>
);
// gece balkon korkuluğu (ön plan) — İzmir gece fotoğrafının üstüne
export const Korkuluk: React.FC<{ y?: number; c?: string; lit?: number }> = ({ y = 760, c = "#141826", lit = 0 }) => (
  <g>
    <rect x={-20} y={y} width={1960} height={26} rx={6} fill={c} />
    <rect x={-20} y={y + 160} width={1960} height={14} fill={c} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={i * 66} y={y} width={12} height={340} fill={c} />)}
    {lit > 0 && <rect x={-20} y={y - 3} width={1960} height={4} fill="#FFD37A" opacity={0.4 * lit} />}
    <rect x={-20} y={y + 320} width={1960} height={200} fill={c} />
  </g>
);
// kordon: simit + çay tablası (ön plan)
export const SimitCay: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={60} fill="#B5B5B0" />
    <ellipse cx={0} cy={-8} rx={290} ry={54} fill="#D9D9D4" />
    <g transform="translate(-120,-30)"><ellipse rx={120} ry={46} fill="#B5651D" /><ellipse rx={44} ry={16} fill="#D9D9D4" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={Math.cos(i) * 90} cy={sin(i) * 32} r={4} fill="#F4E6C8" />)}</g>
    {[100, 200].map((cx, i) => <g key={cx} transform={`translate(${cx},-40)`}><path d="M-26,-110 Q-28,-80 -14,-60 Q-6,-48 -16,-26 Q-22,-4 -16,0 H16 Q22,-4 16,-26 Q6,-48 14,-60 Q28,-80 26,-110Z" fill="#A0281A" opacity={0.9} /><path d={`M${sin(t + i) * 6},-120 q14,-30 0,-60`} stroke="#FFF" strokeWidth={6} fill="none" opacity={0.3} /></g>)}
  </g>
);

// ───────── BİZ KİMİZ ─────────
export const SesDalga: React.FC<{ x: number; y: number; t: number; w?: number; c?: string; k?: number }> = ({ x, y, t, w = 600, c = "#2EE6D0", k = 1 }) => (
  <g transform={`translate(${x},${y})`}>{Array.from({ length: 40 }, (_, i) => { const h = (10 + Math.abs(sin(t * 7 + i * 0.7) * sin(t * 3.1 + i * 0.31)) * 90) * k; return <rect key={i} x={-w / 2 + i * (w / 40)} y={-h / 2} width={w / 40 - 5} height={h} rx={4} fill={c} />; })}</g>
);
export const Mikrofon: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-60} y={-200} width={120} height={200} rx={60} fill="#2A2A2A" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-52} y={-180 + i * 28} width={104} height={6} fill="#555" />)}
    <path d="M-90,-80 Q-90,60 0,60 Q90,60 90,-80" stroke="#888" strokeWidth={10} fill="none" />
    <rect x={-6} y={60} width={12} height={140} fill="#888" /><rect x={-80} y={200} width={160} height={16} rx={8} fill="#888" />
    <circle cx={0} cy={-100} r={260} fill="none" stroke="#2A2A2A" strokeWidth={6} opacity={0.15} />
  </g>
);
export const Cizim: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#EDE6DA" />
    <g transform="translate(960,560) rotate(-3)">
      <rect x={-620} y={-400} width={1240} height={800} fill="#FFFFFF" />
      <path d="M-500,200 H500 M-500,200 L-440,-60 H440 L500,200" stroke="#333" strokeWidth={6} fill="none" strokeDasharray={3000} strokeDashoffset={3000 * (1 - clamp01(k * 1.6))} />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-200 + i * 40},140 l6,-120`} stroke="#333" strokeWidth={6} opacity={clamp01(k * 10 - 5 - i * 0.4)} />)}
      <text x={-420} y={60} fontFamily={HAND} fontSize={50} fill="#888" opacity={clamp01(k * 3 - 1.5)}>Ege'ye geldim 2019</text>
    </g>
    <g transform={`translate(${lerp(500, 1100, clamp01(k))},${560 + sin(t * 9) * 14}) rotate(30)`}><rect x={-12} y={-320} width={24} height={300} fill="#F2C94C" /><path d="M-12,-20 l12,34 l12,-34Z" fill="#E8C9A0" /></g>
  </g>
);
