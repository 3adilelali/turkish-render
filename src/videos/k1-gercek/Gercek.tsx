import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { HERO, Outfit, P, TDefs, TFig, toonWalk, lerp } from "../../components/Toon";
import { Txt, Tag } from "../../components/K2Kit";
import { InceBardak } from "../../components/K2Dikey3";
import { Zarf } from "../../components/SonIki";

// Kanal 1 · Deneme D (2026-11-29): GERÇEK fotoğraf (hafif renk eşitleme) + bizim motor karakterleri.
// Her fotoğraf incelendi: ufuk çizgisi, zemin, ölçek (ayak y → boy), ön plan maskesi. Detaylar motor: kuş, martı, poşet, trafik ışığı, buhar, olta.
// Fotoğraflar (Wikimedia Commons): Myrat CC BY-SA 4.0 · Maurice Flesier CC BY-SA 4.0 · Kadı CC BY 4.0 · Joseph Kranak CC BY 2.0 · Zeynel Cebeci CC BY-SA 4.0

export const GERCEK_SECONDS = 34;
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const r01 = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const IMG = (n: string) => staticFile(`img/k1-gercek/${n}`);

const SEN: Outfit = { ...HERO, kind: "hoodie", top: "#1FC8B4", top2: "#159A8B" };
const DEFNE: Outfit = { top: "#E0566A", top2: "#B8404F", kind: "sweater", hair: "ponytail", hairColor: "#3A2418", shoes: "#F4F4F4" };
type F = Partial<React.ComponentProps<typeof TFig>>;
const fig = (o: Outfit, t: number, x: number, y: number, sc: number, f: F = {}) => <TFig x={x} y={y} s={sc} o={o} t={t} rim={0.35} {...f} />;
const walker = (o: Outfit, t: number, a: number, b: number, x0: number, x1: number, y: number, sc: number, f: F = {}) => {
  const w = toonWalk(t, a, b, x0, x1, sc);
  return <TFig x={w.x} y={y} s={sc} o={o} t={t} dir={w.dir} walk={w.walk} rim={0.35} {...f} />;
};
// Gerçek fotoğrafla kaynaşma: zemine temas gölgesi + fotoğrafın ışık rengi
const Golge: React.FC<{ x: number; y: number; w: number; op?: number }> = ({ x, y, w, op = 0.32 }) => <ellipse cx={x} cy={y + 4} rx={w} ry={w * 0.16} fill="#1a1410" opacity={op} filter="url(#gb)" />;

// Fotoğraf: yavaş kamera + eşitleme katmanı
const Foto: React.FC<{ n: string; t: number; a: number; b: number; z?: [number, number]; c?: [number, number]; blur?: number; tint?: string; tintOp?: number }> = ({ n, t, a, b, z = [1.02, 1.08], c = [960, 540], blur = 0, tint = "#FFB45A", tintOp = 0.06 }) => {
  const k = r01(t, a, b);
  const zz = lerp(z[0], z[1], k);
  return (
    <AbsoluteFill style={{ transform: `scale(${zz})`, transformOrigin: `${c[0]}px ${c[1]}px` }}>
      <Img src={IMG(n)} style={{ width: 1920, height: 1080, filter: blur ? `blur(${blur}px)` : undefined }} />
      <AbsoluteFill style={{ background: tint, opacity: tintOp, mixBlendMode: "soft-light" }} />
    </AbsoluteFill>
  );
};
// fotoğrafla aynı kamera hareketini karakter katmanına da ver
const camT = (t: number, a: number, b: number, z: [number, number] = [1.02, 1.08], c: [number, number] = [960, 540]) => {
  const zz = lerp(z[0], z[1], r01(t, a, b));
  return { transform: `scale(${zz})`, transformOrigin: `${c[0]}px ${c[1]}px` } as React.CSSProperties;
};
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    <TDefs />
    <defs><filter id="gb"><feGaussianBlur stdDeviation={6} /></filter></defs>
    {children}
  </svg>
);
const Vin: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(20,10,0,0.38) 100%)" }} />;
const Kredi: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", right: 22, bottom: 12, fontFamily: "sans-serif", fontSize: 18, color: "rgba(255,255,255,0.75)", textShadow: "0 1px 3px #000" }}>{text}</div>;

// kuş sürüsü (gökyüzünde kanat çırpan)
const Kuslar: React.FC<{ t: number; a: number; n?: number; y?: number; sc?: number; c?: string; dir?: 1 | -1; speed?: number; spread?: number }> = ({ t, a, n = 7, y = 160, sc = 1, c = "#2b2622", dir = 1, speed = 260, spread = 90 }) => {
  const dt = t - a;
  if (dt < 0) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = (dir > 0 ? -120 : 2040) + dir * (dt * speed * (0.9 + (i % 3) * 0.08)) - dir * i * 70;
        const yy = y + Math.sin(i * 2.3) * spread + Math.sin(dt * 1.3 + i) * 12 - dt * 8;
        const f = Math.sin(dt * 14 + i * 1.7);
        const w = 16 * sc * (0.8 + (i % 2) * 0.3);
        return <path key={i} d={`M${x - w},${yy - f * w * 0.6} Q${x - w * 0.4},${yy - w * 0.25} ${x},${yy} Q${x + w * 0.4},${yy - w * 0.25} ${x + w},${yy - f * w * 0.6}`} stroke={c} strokeWidth={3.2 * sc} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};
// martı (daha büyük, beyaz gövde)
const Marti: React.FC<{ x: number; y: number; t: number; sc?: number; dir?: 1 | -1 }> = ({ x, y, t, sc = 1, dir = 1 }) => {
  const f = Math.sin(t * 6);
  return (
    <g transform={`translate(${x},${y}) scale(${sc * dir},${sc})`}>
      <path d={`M-46,${-16 * f} Q-22,-12 0,0 Q22,-12 46,${-16 * f}`} stroke="#3a3330" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={2} rx={13} ry={6} fill="#f2ede6" />
      <path d="M12,0 l9,2 l-9,2z" fill="#e0a23a" />
    </g>
  );
};

// ---------- 1) İstiklal (0–5.65): alçak kamera, ufuk y≈600 → boy ≈ 3.4·(ayak−600)
const S1: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Foto n="istiklal.jpg" t={t} a={0} b={5.7} z={[1.0, 1.07]} c={[940, 600]} />
    <AbsoluteFill style={camT(t, 0, 5.7, [1.0, 1.07], [940, 600])}>
      <Svg>
        <Kuslar t={t} a={0.3} n={9} y={130} sc={1} />
        {t > 2.0 && <Golge x={toonWalk(t, 2.0, 3.8, 2100, 1180, 0.68).x} y={722} w={62} />}
        {t > 2.0 && walker(SEN, t, 2.0, 3.8, 2100, 1180, 722, 0.68, { mouth: t > 3.8 ? "flat" : "smile", look: t > 3.9 ? -0.6 : 0 })}
        {t > 3.0 && <Golge x={toonWalk(t, 3.0, 4.6, -160, 700, 0.6).x} y={706} w={55} />}
        {t > 3.0 && walker(DEFNE, t, 3.0, 4.6, -160, 700, 706, 0.6, t > 4.6 ? { pose: P.hips, mouth: "flat", brow: "angry" } : {})}
      </Svg>
    </AbsoluteFill>
    <Vin />
    <Txt t={t} at={0.15} text="Dünyada sadece iki insan kaldı." y={60} size={78} until={2.3} />
    <Tag t={t} at={3.0} text="SEN" x={1110} y={230} c="#159A8B" />
    <Tag t={t} at={4.2} text="DEFNE · SINIF BİRİNCİSİ" x={420} y={250} c="#B8404F" />
    <Kredi text="Foto: Myrat · CC BY-SA 4.0" />
  </AbsoluteFill>
);

// ---------- 2) Sınıf (5.65–12.59): ön sıralar maske (ön plan), karakterler arkada → bacaklar sıraların arkasında
const S2: React.FC<{ t: number }> = ({ t }) => {
  const Z: [number, number] = [1.22, 1.5], C: [number, number] = [1300, 480];
  const tea = t >= 7.42;
  const offer = t >= 9.32;
  const turned = t >= 10.72;
    return (
    <AbsoluteFill>
      <Foto n="sinif.jpg" t={t} a={5.65} b={12.6} z={Z} c={C} tintOp={0.05} />
      <AbsoluteFill style={camT(t, 5.65, 12.6, Z, C)}>
        <Svg>
          {fig(DEFNE, t, 1560, 668, 0.4, turned ? { dir: 1, pose: P.hips, mouth: "frown", brow: "angry" } : { dir: -1, pose: P.hips, mouth: "flat", brow: "angry", look: -0.4 })}
          {walker(SEN, t, 5.75, 8.6, 420, 1250, 676, 0.42, {
            pose: offer ? P.hand : tea ? P.hold : P.stand,
            holdR: tea ? <InceBardak x={0} y={0} s={0.22} tea={1} saucer={false} /> : undefined,
            mouth: turned ? "frown" : "smile", brow: turned ? "worried" : "none", look: 0.5,
          })}
        </Svg>
        <Img src={IMG("sinif-fg.png")} style={{ position: "absolute", inset: 0, width: 1920, height: 1080 }} />
      </AbsoluteFill>
      <Vin />
      <Tag t={t} at={5.9} text="BOMBOŞ BİR SINIF" c="#3A6EA5" />
      <Txt t={t} at={7.5} text="Elinde iki bardak çay." y={860} size={64} until={10.6} />
      <Txt t={t} at={10.8} text="Sana bakmıyor bile." y={860} size={64} />
      <Kredi text="Foto: Kadı · CC BY 4.0" />
    </AbsoluteFill>
  );
};

// ---------- 3) Defne yakın plan (12.59–15.41): fotoğraf flu (alan derinliği), Defne konuşuyor
const S3: React.FC<{ t: number }> = ({ t }) => {
  const second = t >= 13.95;
  return (
    <AbsoluteFill>
      <Foto n="sinif.jpg" t={t} a={12.59} b={15.41} z={[1.45, 1.52]} c={[1500, 420]} blur={7} tintOp={0.08} />
      <AbsoluteFill style={camT(t, 12.59, 15.41, [1.0, 1.06], [760, 700])}>
        <Svg>{fig(DEFNE, t, 760, 1560, 2.35, { dir: 1, pose: second ? P.point : P.hips, mouth: "frown", brow: "angry", talk: true, look: 0.4 })}</Svg>
      </AbsoluteFill>
      <Vin />
      <Txt t={t} at={12.65} text="“Benden uzak dur.”" x={1380} w={900} y={300} size={70} until={13.9} />
      <Txt t={t} at={13.98} text="“Ve o çayı da getirme.”" x={1380} w={900} y={300} size={66} />
    </AbsoluteFill>
  );
};

// ---------- 4) Boş bulvar (15.41–22.52): göz hizası, ufuk y≈470 → boy ≈ 1.13·(ayak−470)
const S4: React.FC<{ t: number }> = ({ t }) => {
  const blink = Math.floor(t * 1.6) % 2 === 0;
  const bk = (t - 15.6) / 6;
  const bx = lerp(-80, 2000, cl(bk)), by = 900 - Math.abs(Math.sin(bk * 9)) * 110 - bk * 120;
  const scr = r01(t, 17.0, 17.8);
  const two = t >= 19.06;
  return (
    <AbsoluteFill>
      <Foto n="bulvar.jpg" t={t} a={15.41} b={22.6} z={[1.0, 1.08]} c={[900, 470]} />
      <AbsoluteFill style={camT(t, 15.41, 22.6, [1.0, 1.08], [900, 470])}>
        <Svg>
          {/* terk edilmiş dünya: trafik ışığı sarı yanıp sönüyor */}
          {blink && <circle cx={876} cy={268} r={11} fill="#FFC83A" opacity={0.95} />}
          {blink && <circle cx={876} cy={268} r={34} fill="#FFC83A" opacity={0.25} filter="url(#gb)" />}
          <Kuslar t={t} a={15.6} n={6} y={110} sc={0.9} dir={-1} speed={230} />
          {/* rüzgârda poşet */}
          {bk > 0 && bk < 1 && <g transform={`translate(${bx},${by}) rotate(${Math.sin(bk * 20) * 40})`}><path d="M-22,-20 q22,-14 44,0 l-6,40 q-16,8 -32,0z" fill="#EDEDEA" opacity={0.9} stroke="#bdbdb8" strokeWidth={2} /></g>}
          {two && <Golge x={560} y={990} w={95} />}
          {two && fig(SEN, t, 560, 990, 0.98, { dir: 1, mouth: "frown", brow: "worried", look: 0.6 })}
          {two && <Golge x={1460} y={905} w={75} />}
          {two && fig(DEFNE, t, 1460, 905, 0.8, { dir: 1, pose: P.hips, mouth: "flat", brow: "angry" })}
        </Svg>
      </AbsoluteFill>
      <Vin />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", opacity: two ? 0.0 : 1 }}>
        <span style={{ position: "relative", display: "inline-block", fontFamily: "sans-serif", fontWeight: 900, fontSize: 150, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.35)", opacity: r01(t, 15.45, 15.9) }}>
          8.000.000.000
          <span style={{ position: "absolute", left: -10, top: "52%", height: 16, width: `${scr * 104}%`, background: "#E0393E", borderRadius: 8, transform: "rotate(-3deg)" }} />
        </span>
        {t >= 18.2 && <span style={{ marginLeft: 50, fontFamily: "sans-serif", fontWeight: 900, fontSize: 190, color: "#FF5A4E", textShadow: "0 6px 0 rgba(0,0,0,.35)", display: "inline-block", transform: `scale(${0.6 + 0.4 * r01(t, 18.2, 18.5)})` }}>2</span>}
      </div>
      <Tag t={t} at={19.1} text="DÜNYA NÜFUSU: 2" c="#E0393E" />
      <Txt t={t} at={20.3} text="…ve biri hâlâ sana küs." y={860} size={70} />
      <Kredi text="Foto: Maurice Flesier · CC BY-SA 4.0" />
    </AbsoluteFill>
  );
};

// ---------- 5) Galata (22.52–27.29): su çizgisi y≈870; ön planda köprü korkuluğu (motor), oltalar, martılar, su pırıltısı
const S5: React.FC<{ t: number }> = ({ t }) => {
  const RY = 880; // korkuluk üstü
  return (
    <AbsoluteFill>
      <Foto n="galata.jpg" t={t} a={22.52} b={27.3} z={[1.04, 1.1]} c={[1000, 700]} tint="#FF9A3A" tintOp={0.08} />
      <AbsoluteFill style={camT(t, 22.52, 27.3, [1.0, 1.04], [960, 900])}>
        <Svg>
          {/* su pırıltısı */}
          {Array.from({ length: 26 }, (_, i) => { const x = (i * 173 + t * 40) % 2000 - 40, y = 900 + (i % 6) * 26; const o = 0.25 + 0.25 * Math.sin(t * 3 + i); return <path key={i} d={`M${x},${y} h${40 + (i % 4) * 20}`} stroke="#FFD08A" strokeWidth={3} opacity={o} strokeLinecap="round" />; })}
          <Marti x={(t - 22.5) * 150 + 200} y={300 + Math.sin(t) * 20} t={t} sc={1.1} />
          <Marti x={1700 - (t - 22.5) * 120} y={220 + Math.sin(t * 1.3) * 16} t={t + 0.7} sc={0.8} dir={-1} />
          <Marti x={(t - 22.5) * 90 + 900} y={420} t={t + 1.4} sc={0.6} />
          {/* oltalar (Galata balıkçıları) */}
          <path d={`M220,${RY + 10} L520,420`} stroke="#1d1512" strokeWidth={7} />
          <path d={`M520,420 Q560,${640 + Math.sin(t * 2) * 10} 600,960`} stroke="#d8cbb8" strokeWidth={1.6} fill="none" opacity={0.8} />
          <path d={`M1760,${RY + 10} L1500,470`} stroke="#1d1512" strokeWidth={7} />
          <path d={`M1500,470 Q1460,${690 + Math.sin(t * 2.3) * 10} 1420,950`} stroke="#d8cbb8" strokeWidth={1.6} fill="none" opacity={0.8} />
          {/* korkuluk (ön plan, siluet) */}
          <rect x={-20} y={RY} width={1960} height={22} rx={6} fill="#24190f" />
          <rect x={-20} y={RY + 70} width={1960} height={10} fill="#24190f" opacity={0.85} />
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 160 + 20} y={RY} width={16} height={240} fill="#24190f" />)}
          <rect x={-20} y={RY - 4} width={1960} height={5} fill="#FFB96A" opacity={0.5} />
          {/* karakterler korkuluğun üstünde oturuyor: kalça (178·s) = korkuluk üstü */}
          {fig(SEN, t, 860, RY + 178 * 0.8 - 6, 0.8, { pose: P.sit, look: 0.6, mouth: "smile", dir: 1 })}
          {fig(DEFNE, t, 1070, RY + 178 * 0.8 - 6, 0.8, { pose: P.sit, look: -0.3, mouth: t > 25.2 ? "smile" : "flat", dir: -1 })}
        </Svg>
      </AbsoluteFill>
      <Vin />
      <Tag t={t} at={23.0} text="100. GÜN · GALATA KÖPRÜSÜ" c="#C96A1E" />
      <Txt t={t} at={24.6} text="Senin yanında oturacak." y={60} size={66} />
      <Kredi text="Foto: Joseph Kranak · CC BY 2.0" />
    </AbsoluteFill>
  );
};

// ---------- 6) Çay ve zarf (27.29–34): gerçek çay bardağı, motor buharı ve zarf
const S6: React.FC<{ t: number }> = ({ t }) => {
  const env = r01(t, 27.5, 28.4);
  const open = r01(t, 31.0, 32.2);
  const fade = r01(t, 32.9, 33.9);
  return (
    <AbsoluteFill>
      <Foto n="cay.jpg" t={t} a={27.29} b={34} z={[1.0, 1.06]} c={[700, 500]} tintOp={0.05} />
      <AbsoluteFill style={camT(t, 27.29, 34, [1.0, 1.06], [700, 500])}>
        <Svg>
          {Array.from({ length: 5 }, (_, i) => {
            const ph = ((t * 0.45 + i / 5) % 1);
            const x = 740 + i * 22 + Math.sin(t * 1.6 + i) * 30 * ph;
            return <path key={i} d={`M${x},${80 - ph * 60} q${30 * Math.sin(i + t)},-60 0,-120 q${-30 * Math.sin(i + t)},-60 0,-120`} stroke="#ffffff" strokeWidth={14 - ph * 8} fill="none" opacity={(1 - ph) * 0.42} strokeLinecap="round" filter="url(#gb)" />;
          })}
          <g transform={`translate(${lerp(2300, 1420, env)},${830}) skewX(-8) scale(1,0.86)`}>
            <ellipse cx={0} cy={150} rx={250} ry={30} fill="#1a1410" opacity={0.3} filter="url(#gb)" />
            <Zarf x={0} y={0} s={0.7} open={open} rot={-5} text="Denemeden sonra aç." />
          </g>
        </Svg>
      </AbsoluteFill>
      <Vin />
      <Txt t={t} at={28.3} text="Cebinde 100 gün taşıdığın zarf…" y={60} size={66} until={30.9} />
      <Txt t={t} at={31.0} text="…sonunda açılacak." y={60} size={70} />
      <Kredi text="Foto: Zeynel Cebeci · CC BY-SA 4.0" />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

const Sahne: React.FC<{ a: number; b: number; C: React.FC<{ t: number }> }> = ({ a, b, C }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fin = interpolate(f, [s(a), s(a) + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f < s(a) || f >= s(b) + 6) return null;
  return <AbsoluteFill style={{ opacity: a === 0 ? 1 : fin }}><C t={t} /></AbsoluteFill>;
};

export const Gercek: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("audio/k2r-15.wav")} trimAfter={s(32.75)} />
    <Sahne a={0} b={5.65} C={S1} />
    <Sahne a={5.65} b={12.59} C={S2} />
    <Sahne a={12.59} b={15.41} C={S3} />
    <Sahne a={15.41} b={22.52} C={S4} />
    <Sahne a={22.52} b={27.29} C={S5} />
    <Sahne a={27.29} b={34} C={S6} />
    <div style={{ position: "absolute", left: 24, top: 18, fontFamily: "sans-serif", fontSize: 24, color: "#fff", background: "rgba(0,0,0,0.45)", padding: "2px 12px", borderRadius: 6 }}>Deneme D</div>
  </AbsoluteFill>
);
