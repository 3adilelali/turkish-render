// YouTube Okulu · ريل-16 «Vapurda 3 hata» (2026-12-02)
// الزاوية: لغز «لاقي الغلط» بعدّ تنازلي، وكل غلط بينصلّح قدّام العين. الكشف بالآخر: «العبّارة مش حقيقية، كلها كود، والأغلاط أنا حطّيتهم».
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing } from "remotion";
import { SFX } from "../k6-ig-sfx";
import { timer, pr, outC, cl, Captions, CodeReveal, Cta, Canvas, F, H, FPS, RED, Wd, Cap } from "../k6-rkit";
import { Vapur, SPOTS16, Fix } from "./Vapur";
import WORDS from "../../../public/audio/k6-r16/words.json";
const PEAK = { "whoosh.wav": 1.079, "hit.wav": 0.496 };
void PEAK;

const { T, END } = timer(WORDS as Wd[]);
const COUNT = [T("beş", 2), T("dört"), T("üç", 2), T("iki", 1), T("bir", 2)];
const H1 = T("birincisi"), OLMAZ = T("olmaz"), H2 = T("ikincisi"), GSAG = T("gölge", 2), H3 = T("üçüncüsü"), BAY = T("bayrak"), BUH = T("buharı"), RUZ = T("rüzgâr");
const KAC = T("kaç"), ARA = T("arada"), KAM = T("kamera"), HEPSI = T("hepsi"), KOY = T("hataları");
const GON = T("gözü"), WHO = T("birine"), BU = T("sahneyi"), LINK = T("profildeki");
export const R16_SECONDS = Math.ceil((END + 1.0) * 10) / 10;
const LOOP = R16_SECONDS - 0.45;

type Cam = { x: number; y: number; z: number };
const PLAN: [number, Cam][] = [
  [0, { x: 540, y: 960, z: 1.0 }],
  [COUNT[0] - 0.2, { x: 420, y: 1100, z: 1.18 }],
  [COUNT[2], { x: 700, y: 900, z: 1.18 }],
  [H1 - 0.2, { x: 420, y: 1500, z: 2.0 }],
  [H2 - 0.2, { x: 640, y: 1130, z: 1.75 }],
  [H3 - 0.2, { x: 540, y: 960, z: 1.0 }],
  [KAC - 0.1, { x: 540, y: 960, z: 1.03 }],
  [GON - 0.1, { x: 540, y: 1000, z: 1.1 }],
  [LOOP, { x: 540, y: 960, z: 1.0 }],
];
const camAt = (t: number): Cam => {
  let i = 0;
  while (i + 1 < PLAN.length && t >= PLAN[i + 1][0]) i++;
  const [t0, c] = PLAN[i];
  const prev = i > 0 ? PLAN[i - 1][1] : c;
  const k = pr(t, t0, t0 + 0.45, Easing.inOut(Easing.cubic));
  const drift = (t - t0) * 0.01;
  return { x: prev.x + (c.x - prev.x) * k, y: prev.y + (c.y - prev.y) * k, z: (prev.z + (c.z - prev.z) * k) * (1 + drift) };
};
const camStyle = (c: Cam): React.CSSProperties => {
  const tx = cl(540 - c.x * c.z, 1080 - 1080 * c.z, 0), ty = cl(860 - c.y * c.z, 1920 - 1920 * c.z, 0);
  return { transform: `translate(${tx}px, ${ty}px) scale(${c.z})`, transformOrigin: "0 0" };
};

const fixAt = (t: number): Fix => {
  const back = pr(t, LOOP, LOOP + 0.3); // اللوب: الأغلاط بترجع
  return {
    cup: pr(t, OLMAZ, OLMAZ + 0.5) * (1 - back),
    shadow: pr(t, GSAG + 0.1, GSAG + 0.8) * (1 - back),
    steam: pr(t, RUZ + 0.1, RUZ + 1.0) * (1 - back),
  };
};

// دوائر وأسهم بمكان الغلط (بإحداثيات المشهد)
const Ring: React.FC<{ s: { x: number; y: number; rx: number; ry: number }; d: number; ok: number; rot?: number }> = ({ s, d, ok, rot = -6 }) => {
  const len = 2 * Math.PI * Math.sqrt((s.rx * s.rx + s.ry * s.ry) / 2) * 1.12;
  const path = `M ${s.x + s.rx * 1.05} ${s.y} A ${s.rx} ${s.ry} 0 1 1 ${s.x + s.rx * 0.98} ${s.y - s.ry * 0.25}`;
  const col = ok > 0.5 ? "#22b04a" : RED;
  return (
    <g transform={`rotate(${rot} ${s.x} ${s.y})`}>
      <path d={path} stroke="#fff" strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
      <path d={path} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - d)} />
    </g>
  );
};
const Arrow: React.FC<{ x: number; y: number; dir: number; o: number; col: string }> = ({ x, y, dir, o, col }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`} opacity={o}>
    <path d="M -60 0 L 50 0 M 22 -28 L 54 0 L 22 28" stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M -60 0 L 50 0 M 22 -28 L 54 0 L 22 28" stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Marks: React.FC<{ t: number; fix: Fix }> = ({ t, fix }) => {
  const end = 1 - pr(t, KAC - 0.2, KAC + 0.1);
  const d1 = pr(t, H1 + 0.6, H1 + 1.1), d2 = pr(t, H2 + 0.4, H2 + 0.9), d3 = pr(t, BAY - 0.05, BAY + 0.4), d4 = pr(t, BUH - 0.1, BUH + 0.35);
  const sunA = pr(t, T("güneş") - 0.05, T("güneş") + 0.4) * (1 - pr(t, H3 - 0.3, H3));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: end }}>
      {t >= H1 ? <Ring s={SPOTS16.cup} d={d1} ok={fix.cup} /> : null}
      {t >= H2 ? <Ring s={SPOTS16.shadow} d={d2} ok={fix.shadow} rot={3} /> : null}
      {/* سهم من الشمس: الضو جاي من اليسار */}
      {sunA > 0 ? <Arrow x={540} y={1060} dir={1} o={sunA} col="#ffb020" /> : null}
      {t >= BAY - 0.1 ? <><Ring s={SPOTS16.flag} d={d3} ok={fix.steam} rot={4} /><Arrow x={950} y={530} dir={1} o={d3} col={fix.steam > 0.5 ? "#22b04a" : RED} /></> : null}
      {t >= BUH - 0.15 ? <><Ring s={SPOTS16.steam} d={d4} ok={fix.steam} /><Arrow x={405} y={1180} dir={fix.steam > 0.5 ? 1 : -1} o={d4} col={fix.steam > 0.5 ? "#22b04a" : RED} /></> : null}
    </svg>
  );
};

// العدّ التنازلي
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  for (let j = 0; j < COUNT.length; j++) if (t >= COUNT[j] - 0.05) i = j;
  if (i < 0 || t >= H1 - 0.1) return null;
  const k = pr(t, COUNT[i] - 0.05, COUNT[i] + 0.2, outC);
  const nxt = i + 1 < COUNT.length ? COUNT[i + 1] : H1;
  const ring = cl((t - COUNT[i]) / (nxt - COUNT[i]), 0, 1);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 230, height: 230 }}>
        <svg width={230} height={230} style={{ position: "absolute", inset: 0 }}>
          <circle cx={115} cy={115} r={100} fill="#000a" />
          <circle cx={115} cy={115} r={100} stroke={RED} strokeWidth={14} fill="none" strokeDasharray={628} strokeDashoffset={628 * ring} transform="rotate(-90 115 115)" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, fontSize: 130, color: "#fff", transform: `scale(${1.5 - 0.5 * k})`, opacity: k }}>{5 - i}</div>
      </div>
    </div>
  );
};

// اسم الغلط + صح/غلط
const ERR = [
  { at: H1, ok: OLMAZ, bad: "Kulplu ince belli", good: "Kulp yok ✓" },
  { at: H2, ok: GSAG, bad: "Gölge güneşe doğru", good: "Gölge sağa ✓" },
  { at: H3, ok: RUZ, bad: "Bayrak → · Buhar ←", good: "Rüzgâr tek yön ✓" },
];
const Label: React.FC<{ t: number }> = ({ t }) => {
  let i = -1;
  for (let j = 0; j < ERR.length; j++) if (t >= ERR[j].at - 0.05) i = j;
  if (i < 0 || t >= KAC - 0.12) return null;
  const e = ERR[i];
  const inn = pr(t, e.at - 0.05, e.at + 0.2, outC);
  const good = t >= e.ok;
  const txt = good ? e.good : e.bad;
  const chars = Math.floor(Math.max(0, t - (good ? e.ok : e.at)) * 34);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: inn }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 40, color: "#fff", background: "#111c", padding: "8px 28px", borderRadius: 40, display: "flex", gap: 14, alignItems: "center" }}>
        <span>HATA</span>
        {[0, 1, 2].map((j) => <span key={j} style={{ width: 24, height: 24, borderRadius: "50%", background: j < i || (j === i && good) ? "#22b04a" : j === i ? RED : "#ffffff40", display: "inline-block" }} />)}
      </div>
      <div style={{ background: "#fffdf4", padding: "10px 30px 14px", borderRadius: 8, transform: `rotate(-2.5deg) scale(${0.8 + 0.2 * inn})`, boxShadow: "0 16px 40px #000b", whiteSpace: "nowrap" }}>
        <span style={{ ...F, fontWeight: 700, fontSize: 50, color: good ? "#1a9a40" : RED }}>{i + 1}. </span>
        <span style={{ ...H, fontSize: 64, color: good ? "#1a9a40" : RED }}>{txt.slice(0, chars)}</span>
      </div>
    </div>
  );
};

const Comment: React.FC<{ t: number }> = ({ t }) => {
  const a = T("tanesini");
  const o = pr(t, a - 0.1, a + 0.15, outC) * (1 - pr(t, ARA - 0.25, ARA - 0.05));
  if (o <= 0) return null;
  const n = [0, 1, 3, 2, 1][Math.floor((t - a) * 6) % 5];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - o) * 40}px)` }}>
      <div style={{ background: "#fff", borderRadius: 30, padding: "18px 34px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 20px 50px #000b" }}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth={2.2}><path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.9-5.6A8.4 8.4 0 1 1 21 11.5z" /></svg>
        <span style={{ ...F, fontWeight: 700, fontSize: 56, color: "#111" }}>Ben <span style={{ color: RED }}>{n}/3</span> buldum</span>
      </div>
    </div>
  );
};

const CODE = [
  "<Marti m={m} />  // martı nefes alır",
  "const dir = mix(-1, 1, fix.steam); // buhar yönü",
  "cx={mix(700, 880, sh)} // gölge: güneşin tersine",
  "strokeOpacity={0.65 * (1 - cup)} // kulp: HATA",
  "const wave = u => Math.sin(u * 7 - m * 9) * 10 * u; // bayrak",
  "<KizKulesi /> <Uskudar />",
  "glints: 70 // denizde güneş",
  "<feDisplacementMap scale=\"8\" /> // yağlı boya",
  "rotate(roll) // vapur sallanır",
];

export const Reel16: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const cam = camAt(t);
  const fix = fixAt(t);
  const caps: Cap[] = [
    { at: -1, out: T("çoğu") - 0.1, parts: [["Bu vapurda", false], ["3 hata", true], ["var", false]] },
    { at: T("çoğu") - 0.05, out: COUNT[0] - 0.4, parts: [["Çoğu insan", false], ["1'ini bile", true], ["bulamıyor", false]] },
    { at: T("rüzgâr") - 0.05, out: KAC - 0.15, parts: [["Rüzgâr", false], ["iki yöne", true], ["esmez", false]], y: 1330 },
    { at: KAC - 0.05, out: T("tanesini") - 0.12, parts: [["Kaç tane", false], ["buldun?", true]] },
    { at: ARA - 0.25, out: KAM - 0.1, parts: [["Bu vapur", false], ["gerçek değil", true]] },
    { at: KAM - 0.05, out: HEPSI - 0.08, parts: [["Kamera", false], ["yok", true]] },
    { at: HEPSI - 0.05, out: KOY - 0.08, parts: [["Hepsi", false], ["kod", true]] },
    { at: KOY - 0.05, out: GON - 0.15, parts: [["Hataları da", false], ["ben koydum", true]] },
  ];
  const music = (fr: number) => {
    const tt = fr / FPS;
    if (tt > R16_SECONDS - 0.3) return 0.16 * cl((R16_SECONDS - tt) / 0.3, 0, 1);
    return tt < END ? 0.075 : 0.15;
  };
  const shake = t >= HEPSI && t < HEPSI + 0.25 ? Math.sin(t * 90) * 6 * (1 - (t - HEPSI) / 0.25) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r16/voice.wav")} />
      <Audio src={staticFile("audio/k6-r16/music.mp3")} volume={music} />
      <SFX at={H1 - 0.05} src="whoosh.wav" vol={0.08} />
      <SFX at={HEPSI} src="hit.wav" vol={0.12} />

      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <AbsoluteFill style={camStyle(cam)}>
          <Vapur t={t} fix={fix} />
          <Marks t={t} fix={fix} />
        </AbsoluteFill>
        <Canvas id="r16" vignette={0.5} />
      </AbsoluteFill>
      <CodeReveal t={t} from={T("vapur", 2) - 0.1} scanAt={HEPSI + 0.05} lines={CODE} />

      <Countdown t={t} />
      <Label t={t} />
      <Comment t={t} />
      <Captions t={t} caps={caps} />
      <Cta t={t} gon={GON} who={WHO} bu={BU} link={LINK} end={LOOP} line1="Gözü keskin" line2="birine gönder" sub="Bu sahneyi kodla çizen sistem" />
    </AbsoluteFill>
  );
};
