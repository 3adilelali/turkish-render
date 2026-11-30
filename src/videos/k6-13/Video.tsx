// YouTube Okulu · فيديو طويل 2 · k6-13 «Küçük Kanalları Batıran 5 Hata (Biri Artık Hata Değil)» (2026-11-30)
// الصوت: audio/k6-13/voice.wav (Gemini 3.8 Achird، K4). كل التوقيتات من words.json بالجمل (W)، فما في أرقام يدوية.
// الفكرة من يوتيوب سكول (5 أخطاء)، بس النسخة المحدّثة 2026 وأمثلة تركية. الرسوم «örnek» = مثال توضيحي، مش لقطة Studio.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { F, H, RED, INK, GREY, s, clamp, ease, pop, prog, SFX } from "../k6-demo/Kit";
import words from "../../../public/audio/k6-13/words.json";

const GREEN = "#1DB954"; // = «صح / شغّال» بس
const PEAK: Record<string, number> = { "logo.wav": 0.894, "hit.wav": 0.496, "thud.wav": 1.987 };
void PEAK;

// ── التوقيت من الكلمات ──
const norm = (x: string) => x.toLocaleLowerCase("tr").replace(/[.,:;!?"“”'’()…\-]/g, "");
// الموقّت كتب بعض الأرقام أرقام (100، 1 -2…): منرجّعها كلمات لتطابق السكربت
const NUM: Record<string, string> = { "1": "bir", "2": "iki", "3": "üç", "4": "dört", "5": "beş", "7": "yedi", "10": "on", "24": "yirmi dört", "30": "otuz", "40": "kırk", "72": "yetmiş iki", "100": "yüz", "300": "üç yüz" };
const WN = (words as { text: string; start: number; end: number }[]).flatMap((w) => {
  const n = norm(w.text).replace(/\.$/, "");
  if (!n) return [];
  const exp = NUM[n] ? NUM[n].split(" ") : [n];
  return exp.map((e) => ({ ...w, n: e }));
});
export const W = (phrase: string, after = 0): number => {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < WN.length; i++) {
    if (WN[i].start < after - 0.01) continue;
    let ok = true;
    for (let j = 0; j < p.length; j++) if (!WN[i + j] || WN[i + j].n !== p[j]) { ok = false; break; }
    if (ok) return WN[i].start;
  }
  throw new Error("W: ما لقيت «" + phrase + "» بعد " + after);
};
const END = WN[WN.length - 1].end + 2.2;
export const K613_SECONDS = Math.round(END * 30) / 30;

// حدود اللقطات (كل وحدة بتندوّر بعد اللي قبلها)
const CUES = ["Emre'nin videoları kötü değil", "Bu beş hatayı senin yerine", "Birinci hata", "Emre yemek videoları", "Üstelik YouTube'un", "Çözüm basit",
  "İkinci hata", "Bugün YouTube'un kendi ekibi", "Yani gerçek hata saat değil", "Peki saat hiç", "Üçüncü hata", "Emre'nin rakamlarına bakalım", "Bir de şunu yap",
  "Kapaktan emin değilsen", "Dördüncü hata", "Sorun şu", "Şimdi tam olarak", "Fark ettin mi", "Beşinci hata", "Emre'nin videosunun adı", "Bu videonun girişine",
  "Özetleyelim", "Şimdi gelelim sisteme", "Senaryo becerisi", "Yayın becerisi", "Yani bu videoda Emre'nin"];
const B: number[] = [0];
for (const c of CUES) B.push(W(c, B[B.length - 1] + 0.1) - 0.12);
B.push(END);

// ── أساسيات ──
const Bg: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  const line = dark ? "#ffffff0b" : "#0000000a";
  return (
    <AbsoluteFill style={{ background: dark ? "radial-gradient(circle at 50% 40%, #232323 0%, #0b0b0b 75%)" : "#fafafa" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${line} 1px,transparent 1px),linear-gradient(90deg,${line} 1px,transparent 1px)`, backgroundSize: "48px 48px", backgroundPosition: `${-f * 0.3}px ${-f * 0.15}px` }} />
    </AbsoluteFill>
  );
};
type ShotP = { T: number; r: (p: string) => number; t: number };
const ShotCtx = React.createContext<ShotP>({ T: 0, r: () => 0, t: 0 });
const useShot = () => { const c = React.useContext(ShotCtx); const f = useCurrentFrame(); return { ...c, t: f / 30, f }; };
const Shot: React.FC<{ i: number; dark?: boolean; dir?: number; C: React.FC }> = ({ i, dark, dir = 1, C }) => {
  const a = B[i], b = B[i + 1];
  const r = (p: string) => W(p, a) - a;
  return (
    <Sequence from={s(a)} durationInFrames={s(b - a) + 6} layout="none">
      <ShotCtx.Provider value={{ T: a, r, t: 0 }}><ShotIn dur={b - a} dark={dark} dir={dir}><C /></ShotIn></ShotCtx.Provider>
    </Sequence>
  );
};
const ShotIn: React.FC<{ dur: number; dark?: boolean; dir: number; children: React.ReactNode }> = ({ dur, dark, dir, children }) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outP = interpolate(f, [s(dur) - 1, s(dur) + 6], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cam = interpolate(f, [0, s(dur)], [1, 1.045], clamp);
  const x = (1 - inP) * 140 * dir - outP * 140 * dir;
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, 1 - outP * 0.9) }}>
      <Bg dark={dark} />
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${cam})`, filter: inP < 1 || outP > 0 ? `blur(${(1 - inP + outP) * 10}px)` : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, ...style }}>{children}</div>
);
const OUTLINE = "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 14px 18px #0003)";
const St: React.FC<{ n: string; at: number; x: number; y: number; size: number; rot?: number; out?: number }> = ({ n, at, x, y, size, rot = 0, out }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at) || (out !== undefined && f > s(out))) return null;
  const p = pop(f, at, fps, 10);
  return <Img src={staticFile(`img/k6-13/st/${n}.png`)} style={{ position: "absolute", left: x, top: y, width: size, height: size, filter: OUTLINE,
    transform: `translateY(${Math.sin((f + x) / 16) * 6}px) scale(${0.3 + 0.7 * p}) rotate(${rot + (1 - p) * -20}deg)` }} />;
};
const Txt: React.FC<{ at: number; t: React.ReactNode; size?: number; color?: string; weight?: number; hand?: boolean; style?: React.CSSProperties }> = ({ at, t, size = 64, color = INK, weight = 700, hand, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at) - 1) return null;
  const p = pop(f, at, fps, 14);
  return <div style={{ ...(hand ? H : F), fontWeight: weight, fontSize: size, color, lineHeight: 1.15, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 40}px)`, whiteSpace: "nowrap", ...style }}>{t}</div>;
};
const Chip: React.FC<{ at: number; t: string; bg?: string; fg?: string; size?: number }> = ({ at, t, bg = INK, fg = "#fff", size = 40 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 12);
  return <div style={{ display: "inline-block", ...F, fontWeight: 700, fontSize: size, color: fg, background: bg, padding: `${size * 0.28}px ${size * 0.75}px`, borderRadius: size, transform: `scale(${p})`, boxShadow: "0 14px 30px #0002", whiteSpace: "nowrap" }}>{t}</div>;
};
const Bubble: React.FC<{ at: number; t: string; me?: boolean; size?: number }> = ({ at, t, me = true, size = 40 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 13);
  return <div style={{ alignSelf: me ? "flex-end" : "flex-start", ...F, fontWeight: 600, fontSize: size, color: me ? "#fff" : INK, background: me ? INK : "#fff", border: me ? undefined : "3px solid #e3e3e3", padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: size * 0.9, transform: `scale(${p})`, transformOrigin: me ? "100% 50%" : "0 50%", boxShadow: "0 10px 24px #0002", whiteSpace: "nowrap" }}>{t}</div>;
};
// سطر بينشطب بالأحمر
const Strike: React.FC<{ at: number; cut: number; t: string; size?: number; color?: string }> = ({ at, cut, t, size = 70, color = GREY }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <Txt at={at} t={t} size={size} color={color} />
      {f >= s(at) && <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: size * 0.12, background: RED, borderRadius: 6, transform: `scaleX(${prog(f, cut, cut + 0.35)})`, transformOrigin: "0 50%" }} />}
    </div>
  );
};
// كرت أبيض
const Card: React.FC<{ at: number; w: number; children: React.ReactNode; pad?: number; style?: React.CSSProperties }> = ({ at, w, children, pad = 50, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 13);
  return <div style={{ width: w, background: "#fff", borderRadius: 32, padding: pad, boxShadow: "0 30px 70px #00000022", transform: `translateY(${(1 - p) * 90}px)`, opacity: Math.min(1, p * 1.5), ...style }}>{children}</div>;
};
const Tag: React.FC<{ t?: string }> = ({ t = "örnek" }) => (
  <div style={{ position: "absolute", right: 22, top: 18, ...F, fontWeight: 600, fontSize: 24, color: GREY, background: "#f1f1f1", padding: "4px 14px", borderRadius: 10 }}>{t}</div>
);
// منحنى بيترسم
const Graph: React.FC<{ at: number; dur: number; w: number; h: number; pts: [number, number][]; color?: string; fill?: boolean; children?: React.ReactNode; xl?: [string, string]; yl?: string }> = ({ at, dur, w, h, pts, color = RED, fill, children, xl, yl }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, Easing.inOut(Easing.cubic));
  const P = pts.map(([x, y]) => [x * w, h - y * h] as const);
  const d = P.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div style={{ position: "relative", width: w, height: h + 50 }}>
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1={0} x2={w} y1={h - g * h} y2={h - g * h} stroke="#0000000f" strokeWidth={2} />)}
        <line x1={0} x2={w} y1={h} y2={h} stroke="#0003" strokeWidth={3} />
        <clipPath id={`c${at}`}><rect x={0} y={-40} width={w * p} height={h + 80} /></clipPath>
        <g clipPath={`url(#c${at})`}>
          {fill && <path d={`${d} L${w},${h} L0,${h} Z`} fill={color} opacity={0.12} />}
          <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      </svg>
      {xl && <><div style={{ position: "absolute", left: 0, top: h + 10, ...F, fontSize: 28, fontWeight: 600, color: GREY }}>{xl[0]}</div><div style={{ position: "absolute", right: 0, top: h + 10, ...F, fontSize: 28, fontWeight: 600, color: GREY }}>{xl[1]}</div></>}
      {yl && <div style={{ position: "absolute", left: 0, top: -48, ...F, fontSize: 30, fontWeight: 700, color: GREY }}>{yl}</div>}
      {children}
    </div>
  );
};
// غلاف صغير بالكود
const Mini: React.FC<{ w: number; bg: string; t: string; st: string; fg?: string }> = ({ w, bg, t, st, fg = "#fff" }) => (
  <div style={{ width: w, height: w * 9 / 16, background: bg, borderRadius: w * 0.05, position: "relative", overflow: "hidden", boxShadow: "0 14px 30px #0002" }}>
    <Img src={staticFile(`img/k6-13/st/${st}.png`)} style={{ position: "absolute", right: w * 0.04, bottom: w * 0.02, width: w * 0.42 }} />
    <div style={{ position: "absolute", left: w * 0.06, top: w * 0.06, width: w * 0.55, ...F, fontWeight: 800, fontSize: w * 0.1, color: fg, lineHeight: 1.05, textTransform: "uppercase" }}>{t}</div>
  </div>
);
// عنوان الفصل: الرقم + الاسم
const Chap: React.FC<{ n: number; t: string; badge?: [string, string] }> = ({ n, t, badge }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, 0.05, fps, 11);
  return (
    <Abs x={140} y={110} style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <div style={{ width: 150, height: 150, borderRadius: 40, background: RED, color: "#fff", ...F, fontWeight: 800, fontSize: 104, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - p) * -25}deg)`, boxShadow: "0 24px 50px #E6211740" }}>{n}</div>
      <div>
        <Txt at={0.15} t={`HATA ${n}`} size={40} color={GREY} weight={700} />
        <Txt at={0.25} t={t} size={92} />
      </div>
      {badge && <div style={{ marginLeft: 20 }}><Chip at={0.6} t={badge[0]} bg={badge[1]} size={40} /></div>}
    </Abs>
  );
};

// ═════════ اللقطات ═════════
// S0 إمره: قناة طبخ (مثال)
const S0: React.FC = () => {
  const { r, t } = useShot();
  const subs = Math.round(interpolate(t, [r("üç yüz abone"), r("üç yüz abone") + 0.8], [0, 300], clamp));
  const vids = Math.round(interpolate(t, [r("Kırk video"), r("Kırk video") + 0.8], [0, 40], clamp));
  const red = t >= r("yüz izlenmeyi");
  const views = [87, 64, 112, 41, 95, 58];
  return (
    <>
      <Abs x={150} y={110}>
        <Card at={0.1} w={1620} pad={44} style={{ position: "relative" }}>
          <Tag />
          <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
            <div style={{ width: 150, height: 150, borderRadius: "50%", background: "#ffe9d6", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("img/k6-13/st/cook.png")} style={{ width: 120 }} /></div>
            <div>
              <div style={{ ...F, fontWeight: 800, fontSize: 64, color: INK }}>Emre'nin Mutfağı</div>
              <div style={{ ...F, fontWeight: 600, fontSize: 40, color: GREY, marginTop: 6 }}>{vids} video · <span style={{ color: INK }}>{subs} abone</span></div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 22, marginTop: 40 }}>
            {views.map((v, i) => (
              <div key={i}>
                <Mini w={236} bg={["#C0392B", "#2C3E50", "#D35400", "#16A085", "#8E44AD", "#B7950B"][i]} t={["Mercimek", "Pilav", "Börek", "Salata", "Kek", "Çorba"][i]} st={i % 2 ? "fire" : "bread"} />
                <div style={{ ...F, fontWeight: 700, fontSize: 30, color: red ? RED : GREY, marginTop: 10, transform: `scale(${red ? 1 + 0.15 * Math.max(0, 1 - (t - r("yüz izlenmeyi")) * 3) : 1})`, transformOrigin: "0 50%" }}>{v} görüntülenme</div>
              </div>
            ))}
          </div>
        </Card>
      </Abs>
      <St n="down" at={r("yüz izlenmeyi") + 0.3} x={1600} y={760} size={190} rot={8} />
    </>
  );
};
// S1 الخمسة: 5 كروت، وحدة بتصير خضرا «?» ووحدة حمرا «!»
const Five: React.FC<{ hot?: number; green?: number; red?: number; at?: number; w?: number }> = ({ hot, green, red, at = 0, w = 240 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", gap: w * 0.12 }}>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const p = pop(f, at + i * 0.12, fps, 12);
        const g = green !== undefined && f >= s(green) && n === 2;
        const rd = red !== undefined && f >= s(red) && n === 4;
        const on = hot === undefined || hot === n;
        return (
          <div key={n} style={{ width: w, height: w * 1.2, borderRadius: w * 0.14, background: g ? GREEN : rd ? RED : on ? INK : "#e6e6e6", color: "#fff", ...F, fontWeight: 800, fontSize: w * 0.5, display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
            transform: `scale(${p * (hot === n ? 1.12 : 1)}) rotate(${g || rd ? (n % 2 ? -4 : 4) : 0}deg)`, boxShadow: on ? "0 20px 40px #0003" : "none" }}>
            {n}
            {(g || rd) && <div style={{ position: "absolute", top: -w * 0.18, right: -w * 0.12, width: w * 0.42, height: w * 0.42, borderRadius: "50%", background: "#fff", color: g ? GREEN : RED, fontSize: w * 0.3, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px #0003" }}>{g ? "?" : "!"}</div>}
          </div>
        );
      })}
    </div>
  );
};
const S1: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Abs x={160} y={130}><Txt at={0.1} t="Videolar kötü değil." size={70} color={GREY} /></Abs>
      <Abs x={160} y={225}><Txt at={r("beş hata")} t="Sorun: 5 hata" size={96} /></Abs>
      <Abs x={330} y={420}><Five at={r("beş hata") + 0.2} green={r("biri artık hata")} red={r("birini neredeyse")} /></Abs>
      <Abs x={380} y={830}><Txt at={r("biri artık hata")} t="biri artık hata değil" size={44} color={GREEN} /></Abs>
      <Abs x={1050} y={830}><Txt at={r("birini neredeyse")} t="biri yanlış düzeltiliyor" size={44} color={RED} /></Abs>
    </>
  );
};
// S2 السيستم بالرابط
const S2: React.FC = () => {
  const { r } = useShot();
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(f, 0.15, fps, 13);
  return (
    <>
      <Abs x={330} y={70} style={{ transform: `translateY(${(1 - p) * 400}px) rotate(${-2 + (1 - p) * -6}deg)`, opacity: Math.min(1, p * 1.5) }}>
        <div style={{ borderRadius: 30, padding: 10, background: "#fff", boxShadow: "0 40px 80px #0000003a" }}><Img src={staticFile("img/k6-13/urun.png")} style={{ width: 1260, borderRadius: 22, display: "block" }} /></div>
      </Abs>
      <Abs x={690} y={900}><Chip at={r("linki açıklamada")} t="Link açıklamada ↓" bg={RED} size={56} /></Abs>
      <St n="robot_3d" at={r("Sonunda")} x={1600} y={760} size={170} rot={8} />
    </>
  );
};
// ── HATA 1 ──
const S3: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Chap n={1} t="Abone takası" />
      <Abs x={260} y={420} style={{ display: "flex", flexDirection: "column", gap: 26, width: 1100 }}>
        <Bubble at={r("Sen bana")} t="Sen bana abone ol…" me={false} size={60} />
        <Bubble at={r("ben sana")} t="…ben sana. 🤝" size={60} />
      </Abs>
      <Abs x={1350} y={430}><Txt at={r("içten çürütüyor")} t="zararsız?" size={90} color={RED} hand weight={400} style={{ fontSize: 120 }} /></Abs>
      <St n="ghost" at={r("içten çürütüyor") + 0.2} x={1480} y={640} size={220} rot={-8} />
    </>
  );
};
// S4 يوتيوب بيعرض الفيديو عالمشتركين، والتبادل ما بيكبسوا
const S4: React.FC = () => {
  const { r, t, f } = useShot();
  const shown = r("önce ilgili");
  const nope = r("Onlar tıklamıyor");
  const quote = r("Ve YouTube'un okuduğu");
  const dots = Array.from({ length: 24 }).map((_, i) => ({ fake: i % 4 !== 0, a: (i / 24) * Math.PI * 2 }));
  return (
    <>
      <Abs x={140} y={110}><Txt at={0.1} t="Takas aboneler yemekle ilgilenmiyor" size={58} /></Abs>
      <Abs x={160} y={240} style={{ width: 900, height: 760 }}>
        <div style={{ position: "absolute", left: 300, top: 290, transform: `scale(${pop(f, r("yeni bir video"), 30, 12)})` }}><Mini w={300} bg="#C0392B" t="Yeni video" st="bread" /></div>
        {dots.map((d, i) => {
          const R = 330;
          const x = 450 + Math.cos(d.a) * R - 32, y = 375 + Math.sin(d.a) * R - 32;
          const p = prog(f, shown + i * 0.03, shown + 0.4 + i * 0.03);
          const dead = d.fake && t >= nope;
          const click = !d.fake && t >= nope;
          return (
            <React.Fragment key={i}>
              <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={900} height={760}><line x1={450} y1={375} x2={450 + (x + 32 - 450) * p} y2={375 + (y + 32 - 375) * p} stroke={click ? GREEN : "#0002"} strokeWidth={click ? 5 : 3} /></svg>
              <div style={{ position: "absolute", left: x, top: y, width: 64, height: 64, borderRadius: "50%", background: dead ? "#ddd" : d.fake ? "#bbb" : RED, opacity: p, display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 800, fontSize: 34, color: "#fff", transform: `scale(${p})` }}>{dead ? "✕" : click ? "▶" : ""}</div>
            </React.Fragment>
          );
        })}
      </Abs>
      <Abs x={1120} y={330} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ width: 44, height: 44, borderRadius: "50%", background: "#bbb" }} /><Txt at={shown} t="takas abone" size={48} weight={600} /></div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ width: 44, height: 44, borderRadius: "50%", background: RED }} /><Txt at={shown + 0.2} t="gerçek izleyici" size={48} weight={600} /></div>
      </Abs>
      <Abs x={1120} y={600}>
        <Card at={quote} w={680} pad={40}>
          <div style={{ ...F, fontWeight: 600, fontSize: 30, color: GREY, marginBottom: 12 }}>YouTube'un okuduğu sinyal:</div>
          <div style={{ ...F, fontWeight: 700, fontSize: 46, color: INK, lineHeight: 1.25 }}>“Kendi kitlesini bile ilgilendirmiyor.”</div>
        </Card>
      </Abs>
    </>
  );
};
// S5 القاعدة + التنظيف
const S5: React.FC = () => {
  const { r, t } = useShot();
  const drop = r("bir anda düşebilir");
  const n = Math.round(interpolate(t, [drop, drop + 1.2], [1240, 310], { ...clamp, easing: ease }));
  return (
    <>
      <Abs x={160} y={150}>
        <Card at={0.1} w={900} pad={46}>
          <div style={{ ...F, fontWeight: 600, fontSize: 32, color: GREY }}>YouTube · sahte etkileşim kuralları</div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 20 }}>
            <div style={{ ...F, fontWeight: 800, fontSize: 70, color: INK }}>Abone takası</div>
            <Chip at={r("açıkça yasaklıyor")} t="YASAK" bg={RED} size={44} />
          </div>
        </Card>
      </Abs>
      <Abs x={160} y={520}><Txt at={r("sahte aboneler")} t="Sahte aboneler temizleniyor" size={60} /></Abs>
      <Abs x={1150} y={230} style={{ width: 620, textAlign: "center" }}>
        {t >= r("Bir sabah") && <>
          <Txt at={r("Bir sabah")} t="abone" size={46} color={GREY} weight={600} style={{ textAlign: "center" }} />
          <div style={{ ...F, fontWeight: 800, fontSize: 190, color: t >= drop ? RED : INK, lineHeight: 1 }}>{n.toLocaleString("tr")}</div>
        </>}
      </Abs>
      <St n="broom" at={r("temizleniyor")} x={1250} y={560} size={260} rot={-12} />
      <St n="down" at={drop + 0.3} x={1560} y={600} size={180} />
    </>
  );
};
// S6 الحل: 100 تبادل مقابل 10 بيتفرّجوا
const S6: React.FC = () => {
  const { r, f } = useShot();
  const a = r("yüz takas"), b = r("on kişi");
  return (
    <>
      <Abs x={120} y={110}><Txt at={0.05} t="Çözüm:" size={60} color={GREY} /></Abs>
      <Abs x={140} y={250} style={{ width: 760 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, width: 700 }}>
          {Array.from({ length: 100 }).map((_, i) => <div key={i} style={{ width: 40, height: 40, borderRadius: "50%", background: "#ccc", opacity: prog(f, a + i * 0.008, a + 0.2 + i * 0.008) }} />)}
        </div>
        <div style={{ marginTop: 26 }}><Txt at={a + 0.3} t="100 takas abone" size={56} color={GREY} /></div>
      </Abs>
      <Abs x={930} y={420}><Txt at={b} t="<" size={160} color={INK} /></Abs>
      <Abs x={1130} y={330} style={{ width: 640 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, width: 560 }}>
          {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ width: 92, height: 92, borderRadius: "50%", background: RED, color: "#fff", ...F, fontWeight: 800, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(f, b + i * 0.06, 30, 11)})` }}>▶</div>)}
        </div>
        <div style={{ marginTop: 26 }}><Txt at={b + 0.4} t="10 gerçek izleyici" size={56} color={RED} /></div>
      </Abs>
      <Abs x={340} y={900}><Txt at={r("Küçük ama doğru")} t="Küçük ama doğru kitle daha hızlı büyütür." size={60} /></Abs>
    </>
  );
};
// ── HATA 2 ──
const S7: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Chap n={2} t="Yayın saati" badge={["artık hata değil?", GREEN]} />
      <Abs x={200} y={480}>
        <Card at={r("Eski tavsiye")} w={1250} pad={50}>
          <div style={{ ...F, fontWeight: 600, fontSize: 32, color: GREY, marginBottom: 14 }}>Eski tavsiye</div>
          <div style={{ ...F, fontWeight: 700, fontSize: 56, color: INK, lineHeight: 1.25 }}>“Yanlış saatte yayınlarsan ilk saatler boş geçer ve video ölür.”</div>
        </Card>
      </Abs>
      <St n="stopwatch" at={0.5} x={1530} y={470} size={230} rot={10} />
    </>
  );
};
// S8 يوتيوب: ما في حكم بأول ساعات، والفيديو ممكن يفتح بعد أسابيع
const S8: React.FC = () => {
  const { r } = useShot();
  const g = r("küçük gruplara");
  return (
    <>
      <Abs x={140} y={110} style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <Txt at={0.05} t="YouTube ekibi:" size={50} color={GREY} />
        <Txt at={r("ilk saatlerinde yargılanmıyor")} t="“İlk saatlerde yargılanmaz.”" size={64} />
      </Abs>
      <Abs x={180} y={330}>
        <Card at={g - 0.3} w={1560} pad={54} style={{ position: "relative" }}>
          <Tag />
          <Graph at={g} dur={r("haftalar sonra") - g + 1.6} w={1450} h={420} yl="günlük izlenme" xl={["yayın", "4. hafta"]}
            pts={[[0, 0.05], [0.05, 0.12], [0.12, 0.1], [0.22, 0.14], [0.35, 0.12], [0.48, 0.16], [0.58, 0.28], [0.68, 0.6], [0.78, 0.92], [0.88, 0.8], [1, 0.7]]}>
            <div style={{ position: "absolute", left: 1450 * 0.74, top: 0 }}><Chip at={r("haftalar sonra") + 0.4} t="haftalar sonra açıldı" bg={GREEN} size={36} /></div>
            <div style={{ position: "absolute", left: 20, top: 260 }}><Txt at={g + 0.4} t="küçük gruplarla deneniyor…" size={34} color={GREY} weight={600} hand style={{ fontSize: 48 }} /></div>
          </Graph>
        </Card>
      </Abs>
    </>
  );
};
// S9 الغلط الحقيقي: الهلع
const S9: React.FC = () => {
  const { r } = useShot();
  const row = (at: number, t: string, st: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 34 }}>
      <Img src={staticFile(`img/k6-13/st/${st}.png`)} style={{ width: 90, filter: OUTLINE, opacity: useCurrentFrame() >= s(at) ? 1 : 0 }} />
      <Strike at={at} cut={at + 0.9} t={t} size={60} color={INK} />
    </div>
  );
  return (
    <>
      <Abs x={140} y={110} style={{ display: "flex", gap: 30, alignItems: "baseline" }}>
        <Strike at={0.05} cut={r("Gerçek hata panik") - 0.2} t="saat" size={90} />
        <Txt at={r("Gerçek hata panik")} t="Gerçek hata: PANİK" size={96} color={RED} />
      </Abs>
      <St n="panic" at={r("Gerçek hata panik") + 0.2} x={1500} y={90} size={220} rot={8} />
      <Abs x={200} y={430}>
        {row(r("videoyu silmek"), "İlk gün az izlendi → sil", "trash")}
        {row(r("başlığı her saat"), "Başlığı her saat değiştir", "writing_hand_3d_default")}
        {row(r("yenisini aceleyle"), "Aceleyle yenisini yükle", "hourglass")}
      </Abs>
    </>
  );
};
// S10 جدول جمهورك (مثال) ← قبل الساعة الأغمق
const S10: React.FC = () => {
  const { r, f } = useShot();
  const g = r("Kitle sekmesine");
  const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const hrs = [8, 10, 12, 14, 16, 18, 20, 22];
  const v = (d: number, h: number) => { const peak = h === 6 ? 1 : h === 5 || h === 7 ? 0.7 : 0.25 + 0.2 * Math.sin(d + h); return Math.min(1, peak + (d >= 5 ? 0.12 : 0)); };
  const hi = r("En koyu saatten");
  return (
    <>
      <Abs x={140} y={100} style={{ display: "flex", gap: 22, alignItems: "center" }}>
        <Chip at={0.1} t="Studio" bg={INK} size={40} /><Txt at={0.3} t="→" size={50} color={GREY} />
        <Chip at={r("Analizler") - 0.1} t="Analizler" bg="#fff" fg={INK} size={40} /><Txt at={r("Analizler")} t="→" size={50} color={GREY} />
        <Chip at={g} t="Kitle" bg={RED} size={40} />
      </Abs>
      <Abs x={140} y={250}>
        <Card at={g + 0.2} w={1140} pad={44} style={{ position: "relative" }}>
          <Tag />
          <div style={{ ...F, fontWeight: 700, fontSize: 32, color: INK, marginBottom: 20 }}>İzleyicilerin ne zaman YouTube'da?</div>
          <div style={{ display: "grid", gridTemplateColumns: `80px repeat(${hrs.length}, 1fr)`, gap: 8 }}>
            <div />
            {hrs.map((h) => <div key={h} style={{ ...F, fontSize: 24, color: GREY, textAlign: "center" }}>{h}:00</div>)}
            {days.map((d, di) => (
              <React.Fragment key={d}>
                <div style={{ ...F, fontSize: 26, color: GREY, fontWeight: 600, alignSelf: "center" }}>{d}</div>
                {hrs.map((_, hi2) => {
                  const p = prog(f, g + 0.4 + (di * 8 + hi2) * 0.012, g + 0.7 + (di * 8 + hi2) * 0.012);
                  const isPeak = hi2 === 6 && di === 5;
                  return <div key={hi2} style={{ height: 52, borderRadius: 8, background: `rgba(230,33,23,${0.08 + v(di, hi2) * 0.85 * p})`, outline: isPeak && f >= s(hi) ? `5px solid ${INK}` : undefined }} />;
                })}
              </React.Fragment>
            ))}
          </div>
        </Card>
      </Abs>
      <Abs x={1340} y={330} style={{ width: 460 }}>
        <Txt at={hi} t="En koyu saat:" size={44} color={GREY} weight={600} />
        <Txt at={hi + 0.2} t="Cmt 20:00" size={70} />
        <div style={{ marginTop: 26 }}><Chip at={r("bir iki saat önce")} t="yayın: 1–2 saat önce" bg={RED} size={40} /></div>
      </Abs>
      <St n="calendar" at={r("yedi gün bekle")} x={1380} y={640} size={180} rot={-8} />
      <Abs x={1580} y={700}><Txt at={r("yedi gün bekle")} t="7 gün" size={90} color={RED} /></Abs>
    </>
  );
};
// ── HATA 3 ──
const S11: React.FC = () => {
  const { r } = useShot();
  const item = (at: number, n: number, t: string, sub: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 30 }}>
      <Chip at={at} t={String(n)} bg={RED} size={50} />
      <div><Txt at={at + 0.05} t={t} size={60} /><Txt at={at + 0.6} t={sub} size={38} color={GREY} weight={600} /></div>
    </div>
  );
  return (
    <>
      <Chap n={3} t="Rakamlar" />
      <Abs x={1300} y={140} style={{ display: "flex", gap: 20 }}>
        <Strike at={r("İzlenme ve abone")} cut={r("sonuçtur")} t="izlenme" size={52} />
        <Strike at={r("İzlenme ve abone") + 0.3} cut={r("sonuçtur") + 0.15} t="abone" size={52} />
      </Abs>
      <Abs x={200} y={400}>
        {item(r("Bir tıklama oranı"), 1, "Tıklama oranı", "düşükse → başlık + kapak")}
        {item(r("İki ortalama"), 2, "Ortalama izlenme süresi", "düşükse → videonun içi")}
        {item(r("Üç izleyiciyi"), 3, "Elde tutma grafiği", "30. saniyede kaç kişi kaldı?")}
      </Abs>
      <St n="bars" at={r("üç rakam")} x={1480} y={480} size={240} rot={8} />
    </>
  );
};
// S12 أرقام إمره: النقر منيح، النص راحوا بأول 30 ث
const S12: React.FC = () => {
  const { r } = useShot();
  const g = r("otuz saniyede");
  return (
    <>
      <Abs x={140} y={100} style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <Txt at={0.05} t="Emre'nin rakamları" size={60} />
        <Chip at={r("Tıklama oranı iyi")} t="Tıklama oranı ✓" bg={GREEN} size={40} />
      </Abs>
      <Abs x={160} y={260}>
        <Card at={0.3} w={1600} pad={54} style={{ position: "relative" }}>
          <Tag />
          <Graph at={g - 0.4} dur={2.4} w={1490} h={440} yl="izleyicilerin %'si" xl={["0:00", "10:00"]}
            pts={[[0, 1], [0.01, 0.82], [0.03, 0.6], [0.05, 0.5], [0.15, 0.44], [0.4, 0.38], [0.7, 0.32], [1, 0.26]]}>
            <div style={{ position: "absolute", left: 1490 * 0.05 - 60, top: 440 - 0.5 * 440 - 140 }}><Chip at={g + 0.8} t="0:30 → %50" bg={RED} size={40} /></div>
            <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={10} height={10}><circle cx={1490 * 0.05} cy={440 - 0.5 * 440} r={useCurrentFrame() >= s(g + 0.8) ? 40 : 0} fill="none" stroke={RED} strokeWidth={7} /></svg>
          </Graph>
        </Card>
      </Abs>
      <Abs x={600} y={900} style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Strike at={r("sorun kapakta değil")} cut={r("girişte") - 0.1} t="kapak" size={64} />
        <Txt at={r("girişte")} t="→ sorun girişte" size={74} color={RED} />
      </Abs>
    </>
  );
};
// S13 ادرس أحسن فيديو
const S13: React.FC = () => {
  const { r, f } = useShot();
  const best = r("en iyi videoyu");
  const z = prog(f, best + 0.3, best + 1.2);
  const cols = ["#2C3E50", "#C0392B", "#16A085", "#8E44AD"];
  return (
    <>
      <Abs x={140} y={100}><Txt at={0.05} t="En iyi videon ne yaptı?" size={70} /></Abs>
      <Abs x={140} y={260} style={{ display: "grid", gridTemplateColumns: "repeat(2, 400px)", gap: 30 }}>
        {cols.map((c, i) => (
          <div key={i} style={{ transform: `scale(${i === 1 ? 1 + 0.08 * z : 1})`, opacity: i === 1 ? 1 : 1 - 0.55 * z, position: "relative" }}>
            <Mini w={400} bg={c} t={["Pilav", "Mayasız ekmek", "Salata", "Kek"][i]} st={i === 1 ? "bread" : "fire"} />
            {i === 1 && z > 0.5 && <div style={{ position: "absolute", left: -10, top: -10, right: -10, bottom: -10, border: `7px solid ${RED}`, borderRadius: 30 }} />}
          </div>
        ))}
      </Abs>
      <St n="magnifying_glass_tilted_left_3d" at={best + 0.4} x={760} y={300} size={200} />
      <Abs x={1160} y={300} style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        <Chip at={r("Konusu mu")} t="Konu?" bg="#fff" fg={INK} size={56} />
        <Chip at={r("kapağı mı")} t="Kapak?" bg="#fff" fg={INK} size={56} />
        <Chip at={r("ilk cümlesi mi")} t="İlk cümle?" bg="#fff" fg={INK} size={56} />
        <div style={{ marginTop: 20 }}><Txt at={r("O farkı bul")} t="farkı bul → tekrar et" size={60} color={RED} /></div>
      </Abs>
    </>
  );
};
// S14 اختبار الغلاف: 3 أغلفة وأعمدة مدة المشاهدة
const S14: React.FC = () => {
  const { r, f } = useShot();
  const up = r("Üç kapağa kadar");
  const m = r("hangisinin daha çok");
  const share = [0.27, 0.48, 0.25];
  const win = r("kazananı seçiyor");
  return (
    <>
      <Abs x={140} y={100} style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <Strike at={0.05} cut={r("tahmin etme")} t="tahmin" size={70} />
        <Txt at={r("kapak testi")} t="Studio · kapak testi" size={70} />
      </Abs>
      <Abs x={170} y={290} style={{ display: "flex", gap: 60 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 480, transform: `scale(${pop(f, up + i * 0.2, 30, 12)})`, position: "relative" }}>
            <Mini w={480} bg={["#2C3E50", "#C0392B", "#B7950B"][i]} t={["Ekmek", "10 dk ekmek", "Mayasız!"][i]} st="bread" />
            <div style={{ ...F, fontWeight: 800, fontSize: 40, color: INK, marginTop: 14 }}>{"ABC"[i]}</div>
            <div style={{ height: 34, background: "#eee", borderRadius: 17, marginTop: 14, overflow: "hidden" }}>
              <div style={{ width: `${share[i] * 100 * prog(f, m, m + 1.8)}%`, height: "100%", background: i === 1 && f >= s(win) ? GREEN : INK, borderRadius: 17 }} />
            </div>
            <div style={{ ...F, fontWeight: 700, fontSize: 34, color: GREY, marginTop: 8 }}>izlenme süresi payı · %{Math.round(share[i] * 100 * prog(f, m, m + 1.8))}</div>
            {i === 1 && f >= s(win) && <div style={{ position: "absolute", top: -50, right: -30 }}><Chip at={win} t="KAZANAN ✓" bg={GREEN} size={40} /></div>}
          </div>
        ))}
      </Abs>
      <Abs x={170} y={880}><Txt at={m} t="YouTube izlenme süresine bakıp seçiyor." size={52} weight={600} /></Abs>
    </>
  );
};
// ── HATA 4 ──
const S15: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Chap n={4} t="Etkileşim istemek" badge={["herkes yanlış düzeltiyor", RED]} />
      <Abs x={220} y={480}>
        <Card at={r("Eski tavsiye")} w={1200} pad={50}>
          <div style={{ ...F, fontWeight: 600, fontSize: 32, color: GREY, marginBottom: 14 }}>Eski tavsiye</div>
          <div style={{ ...F, fontWeight: 700, fontSize: 60, color: INK }}>“Videonun sonunda abone ol de.”</div>
        </Card>
      </Abs>
      <St n="bell" at={r("abone olmalarını")} x={1520} y={470} size={220} rot={12} />
    </>
  );
};
// S16 أغلب الناس ما بيوصلوا للآخر ← انقل الطلب لبعد لحظة القيمة
const S16: React.FC = () => {
  const { r, t } = useShot();
  const g = r("Kendi grafiğine bak");
  const move = r("Doğrusu");
  const bx = interpolate(t, [move, move + 1.0], [0.93, 0.36], { ...clamp, easing: ease });
  const W0 = 1490, H0 = 400;
  const pts: [number, number][] = [[0, 1], [0.04, 0.7], [0.15, 0.6], [0.3, 0.55], [0.34, 0.62], [0.4, 0.5], [0.6, 0.38], [0.8, 0.26], [1, 0.16]];
  const yAt = (x: number) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return 0.16; };
  return (
    <>
      <Abs x={140} y={100}><Txt at={0.05} t="Çoğu izleyici sona gelmiyor." size={66} /></Abs>
      <Abs x={160} y={260}>
        <Card at={0.2} w={1600} pad={54} style={{ position: "relative" }}>
          <Tag />
          <Graph at={0.5} dur={2.5} w={W0} h={H0} yl="izleyicilerin %'si" xl={["başlangıç", "son"]} pts={pts} fill>
            <div style={{ position: "absolute", left: W0 * 0.34 - 90, top: H0 - 0.62 * H0 - 190 }}><Chip at={move + 0.2} t="değer anı" bg={GREEN} size={34} /></div>
            {t >= g && (
              <div style={{ position: "absolute", left: W0 * bx - 110, top: H0 - yAt(bx) * H0 - 100, transition: "none" }}>
                <Chip at={g} t="Abone ol!" bg={RED} size={38} />
              </div>
            )}
          </Graph>
        </Card>
      </Abs>
      <Abs x={200} y={890} style={{ display: "flex", gap: 30 }}>
        <Chip at={r("Bir kez")} t="bir kez" bg="#fff" fg={INK} size={44} />
        <Chip at={r("basit bir şey")} t="basit bir şey" bg="#fff" fg={INK} size={44} />
      </Abs>
    </>
  );
};
// S17 هلق منطبّقها: «أي غلطة عندك؟ اكتب رقمها»
const S17: React.FC = () => {
  const { r, f } = useShot();
  const nums = ["Bir", "iki", "üç", "dört", "beş"];
  const typed = r("Yorumlara sadece");
  const txt = "3";
  return (
    <>
      <Abs x={0} y={120} style={{ width: 1920, textAlign: "center" }}><Txt at={0.05} t="Şimdi uygulayalım." size={52} color="#ffffff99" weight={600} style={{ textAlign: "center" }} /></Abs>
      <Abs x={0} y={220} style={{ width: 1920, textAlign: "center" }}><Txt at={r("bu beş hatadan")} t="Bu 5 hatadan hangisi sende var?" size={96} color="#fff" style={{ textAlign: "center" }} /></Abs>
      <Abs x={460} y={430} style={{ display: "flex", gap: 40 }}>
        {nums.map((n, i) => {
          const at = r(n === "Bir" ? "Bir iki" : n === "beş" ? "ya da beş" : n);
          const p = pop(f, at, 30, 10);
          return <div key={n} style={{ width: 160, height: 160, borderRadius: 44, background: f >= s(at) ? RED : "#333", color: "#fff", ...F, fontWeight: 800, fontSize: 96, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * p})` }}>{i + 1}</div>;
        })}
      </Abs>
      <Abs x={460} y={700}>
        <div style={{ width: 1000, background: "#fff", borderRadius: 26, padding: "26px 34px", display: "flex", alignItems: "center", gap: 22, opacity: prog(f, typed, typed + 0.3) }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#ffe9d6", display: "flex", alignItems: "center", justifyContent: "center" }}><Img src={staticFile("img/k6-13/st/cook.png")} style={{ width: 50 }} /></div>
          <div style={{ ...F, fontWeight: 600, fontSize: 40, color: f >= s(typed + 1.0) ? INK : GREY }}>{f >= s(typed + 1.0) ? txt : "Yorum ekle…"}<span style={{ opacity: Math.floor(f / 12) % 2 ? 1 : 0 }}>|</span></div>
          <div style={{ marginLeft: "auto", ...F, fontWeight: 700, fontSize: 34, color: "#fff", background: f >= s(typed + 1.4) ? "#065fd4" : "#ccc", padding: "10px 26px", borderRadius: 30 }}>Yorum yap</div>
        </div>
      </Abs>
      <St n="speech_balloon_3d" at={typed + 0.2} x={1500} y={640} size={190} rot={8} />
    </>
  );
};
// S18 ليش زبطت + القاعدة: ولا شي بأول 30 ث
const S18: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Abs x={160} y={130} style={{ display: "flex", gap: 40 }}>
        <Strike at={r("Abone ol demedim")} cut={r("Abone ol demedim") + 0.6} t="Abone ol" size={70} />
        <Strike at={r("beğen demedim")} cut={r("beğen demedim") + 0.5} t="Beğen" size={70} />
      </Abs>
      <Abs x={160} y={260} style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Txt at={r("Tek bir soru")} t="Tek soru" size={110} color={RED} />
        <Chip at={r("iki saniye")} t="⏱ 2 sn" bg={INK} size={52} />
      </Abs>
      <Abs x={160} y={470}><Txt at={r("İnsanlar zor")} t="Zor soru ✗   Kolay soru ✓" size={64} /></Abs>
      <Abs x={160} y={660}>
        <Card at={r("Ve kural")} w={1300} pad={46}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ ...F, fontWeight: 800, fontSize: 90, color: RED }}>0–30 sn</div>
            <div style={{ ...F, fontWeight: 700, fontSize: 54, color: INK }}>hiçbir şey isteme</div>
          </div>
        </Card>
      </Abs>
      <St n="stopwatch" at={r("Ve kural") + 0.2} x={1550} y={610} size={200} />
    </>
  );
};
// ── HATA 5 ──
const S19: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Chap n={5} t="Kancasız başlamak" />
      <St n="hook" at={0.4} x={1500} y={90} size={220} rot={-10} />
      <Abs x={200} y={430} style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        <Strike at={r("Eski tavsiye")} cut={r("şok için tıklamadı")} t="“Şok edici bir bilgiyle başla.”" size={62} />
        <Txt at={r("Başlıktaki söz")} t="Başlığın SÖZÜ için tıkladı." size={80} />
      </Abs>
      <Abs x={200} y={800}>
        <Card at={r("İlk beş saniyenin")} w={1300} pad={40}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ ...F, fontWeight: 800, fontSize: 70, color: RED }}>İlk 5 sn</div>
            <div style={{ ...F, fontWeight: 700, fontSize: 52, color: INK }}>= “Doğru yere geldin.”</div>
          </div>
        </Card>
      </Abs>
    </>
  );
};
// S20 فيديو إمره: المقدمة القديمة مقابل الجديدة
const Player: React.FC<{ title: string; w: number; children: React.ReactNode }> = ({ title, w, children }) => (
  <div style={{ width: w }}>
    <div style={{ width: w, height: w * 9 / 16, borderRadius: 24, overflow: "hidden", background: "#1b1b1b", position: "relative", boxShadow: "0 30px 70px #0004" }}>
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: "#ffffff33" }}><div style={{ width: "22%", height: "100%", background: RED }} /></div>
    </div>
    <div style={{ ...F, fontWeight: 700, fontSize: 40, color: INK, marginTop: 18 }}>{title}</div>
  </div>
);
const Typing: React.FC<{ at: number; end: number; t: string; color?: string; size?: number }> = ({ at, end, t, color = "#fff", size = 44 }) => {
  const f = useCurrentFrame();
  if (f < s(at)) return null;
  const n = Math.floor(interpolate(f, [s(at), s(end)], [0, t.length], clamp));
  return <div style={{ ...F, fontWeight: 600, fontSize: size, color, lineHeight: 1.3, whiteSpace: "normal" }}>{t.slice(0, n)}</div>;
};
const S20: React.FC = () => {
  const { r, t } = useShot();
  const old = r("Merhaba arkadaşlar"), oldEnd = r("Bu cümlede ekmek yok");
  const nw = r("Bu ekmek on dakikada"), nwEnd = r("İlk cümlede başlığın");
  const isNew = t >= r("Yeni girişi");
  return (
    <>
      <Abs x={140} y={110}>
        <Player title="Mayasız ekmek, 10 dakikada" w={1060}>
          <AbsoluteFill style={{ background: isNew ? "linear-gradient(135deg,#7a3b12,#d98b3a)" : "#2a2a2a" }} />
          <Img src={staticFile("img/k6-13/st/" + (isNew ? "bread" : "wave") + ".png")} style={{ position: "absolute", right: 60, top: 70, width: isNew ? 330 : 220, filter: OUTLINE }} />
          <div style={{ position: "absolute", left: 50, bottom: 60, width: 640, background: "#000a", borderRadius: 18, padding: "18px 24px" }}>
            {!isNew ? <Typing at={old} end={oldEnd - 0.3} t="“Merhaba arkadaşlar, kanalıma hoş geldiniz, bugün çok güzel bir tarifle karşınızdayım.”" /> : <Typing at={nw} end={nwEnd - 0.3} t="“Bu ekmek 10 dakikada hamur oldu ve hiç maya kullanmadım. İşte nasıl.”" />}
          </div>
        </Player>
      </Abs>
      <Abs x={1290} y={170} style={{ display: "flex", flexDirection: "column", gap: 34, width: 520 }}>
        <Txt at={old - 0.4} t="Eski giriş" size={44} color={GREY} />
        {!isNew && <Chip at={r("Bu cümlede ekmek yok")} t="ekmek yok ✗" bg={RED} size={54} />}
        {isNew && <><Txt at={r("Yeni girişi")} t="Yeni giriş" size={58} color={GREEN} /><Chip at={nwEnd} t="söz ilk cümlede ✓" bg={GREEN} size={46} /><Txt at={r("izleyici kaldı")} t="izleyici kaldı." size={62} /></>}
      </Abs>
    </>
  );
};
// S21 مقدمة هالفيديو نفسه كمثال
const S21: React.FC = () => {
  const { r } = useShot();
  return (
    <>
      <Abs x={140} y={110}><Txt at={0.05} t="Bu videonun girişi:" size={70} /></Abs>
      <Abs x={200} y={300} style={{ display: "flex", gap: 40 }}>
        <Card at={r("ile başladı")} w={470} pad={40}><Img src={staticFile("img/k6-13/st/cook.png")} style={{ width: 130 }} /><div style={{ ...F, fontWeight: 700, fontSize: 52, marginTop: 16 }}>Emre</div><div style={{ ...F, fontWeight: 600, fontSize: 34, color: GREY }}>bir hikâye</div></Card>
        <Card at={r("üç şey söz verdi")} w={620} pad={40}>
          <div style={{ ...F, fontWeight: 700, fontSize: 52 }}>3 söz</div>
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
            <Txt at={r("üç şey söz verdi") + 0.6} t="· 5 hata" size={40} weight={600} />
            <Txt at={r("üç şey söz verdi") + 1.2} t="· biri artık hata değil" size={40} weight={600} />
            <Txt at={r("üç şey söz verdi") + 1.8} t="· biri yanlış düzeltiliyor" size={40} weight={600} />
          </div>
        </Card>
        <Card at={r("Selam yok")} w={420} pad={40}>
          <Img src={staticFile("img/k6-13/st/wave.png")} style={{ width: 120, opacity: 0.35 }} />
          <div style={{ ...F, fontWeight: 700, fontSize: 48, marginTop: 16, color: RED }}>selam yok</div>
          <div style={{ ...F, fontWeight: 700, fontSize: 48, color: RED }}>tanıtım yok</div>
        </Card>
      </Abs>
    </>
  );
};
// ── الختام ──
const S22: React.FC = () => {
  const { r } = useShot();
  const row = (at: number, n: number, t: string, st: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 26 }}>
      <Chip at={at} t={String(n)} bg={RED} size={46} />
      <Txt at={at + 0.05} t={t} size={58} />
      <Img src={staticFile(`img/k6-13/st/${st}.png`)} style={{ width: 72, filter: OUTLINE, opacity: useCurrentFrame() >= s(at + 0.2) ? 1 : 0 }} />
    </div>
  );
  return (
    <>
      <Abs x={140} y={90}><Txt at={0.05} t="Özet" size={60} color={GREY} /></Abs>
      <Abs x={200} y={200}>
        {row(r("Abone takası yapma"), 1, "Takas yok → gerçek izleyici", "ghost")}
        {row(r("Saat için panik"), 2, "Panik yok → 7 gün bekle", "calendar")}
        {row(r("Doğru üç rakama"), 3, "Doğru 3 rakam", "bars")}
        {row(r("İstediğini değerin"), 4, "İste: değerin hemen arkasından", "speech_balloon_3d")}
        {row(r("Ve ilk beş saniyede"), 5, "İlk 5 sn: başlığın sözü", "hook")}
      </Abs>
    </>
  );
};
const S23: React.FC = () => {
  const { r, f } = useShot();
  const skills: [string, number][] = [["Fikir", r("fikir bulma")], ["Başlık + kapak", r("başlık ve kapak")], ["Senaryo", r("senaryo")], ["Ses", r("seslendirme")], ["Montaj", r("montaj")], ["Yayın", r("ve yayın")]];
  const p = pop(f, 0.1, 30, 13);
  return (
    <>
      <Abs x={140} y={70} style={{ transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: "0 0", opacity: Math.min(1, p * 1.5) }}>
        <div style={{ borderRadius: 26, padding: 8, background: "#fff", boxShadow: "0 30px 60px #0003" }}><Img src={staticFile("img/k6-13/urun.png")} style={{ width: 860, borderRadius: 20, display: "block" }} /></div>
      </Abs>
      <Abs x={1100} y={110} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Txt at={r("hazırlanmış beceriler")} t="Claude becerileri:" size={46} color={GREY} weight={600} />
        {skills.map(([n, at], i) => <div key={n}><Chip at={at} t={`${i + 1} · ${n}`} bg={i === 2 || i === 5 ? RED : INK} size={42} /></div>)}
      </Abs>
      <Abs x={160} y={800}><Txt at={r("Bugün konuştuğumuz")} t="Bugünkü kuralların çoğu içine yazılı." size={58} /></Abs>
      <SFX at={0.3} src="logo.wav" vol={0.1} />
    </>
  );
};
// S24 مهارة السكربت: خط زمني لأول 30 ث
const S24: React.FC = () => {
  const { r, f } = useShot();
  const W0 = 1500;
  const a = r("söz ilk beş"), b = r("abone daveti");
  return (
    <>
      <Abs x={140} y={110} style={{ display: "flex", gap: 24, alignItems: "center" }}><Chip at={0.05} t="Senaryo" bg={RED} size={50} /><Txt at={r("girişi en son")} t="girişi EN SON yazıyor" size={70} /></Abs>
      <Abs x={210} y={420} style={{ width: W0 }}>
        <div style={{ height: 120, background: "#fff", borderRadius: 24, boxShadow: "0 20px 40px #0002", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: (W0 * 5 / 30) * prog(f, a, a + 0.5), background: GREEN }} />
          <div style={{ position: "absolute", left: W0 * 5 / 30, top: 0, bottom: 0, width: (W0 * 25 / 30) * prog(f, b, b + 0.6), background: "repeating-linear-gradient(45deg,#E6211722 0 18px,#E6211744 18px 36px)" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, ...F, fontWeight: 600, fontSize: 32, color: GREY }}><span>0 sn</span><span>5 sn</span><span>30 sn</span></div>
        <div style={{ display: "flex", gap: 120, marginTop: 50 }}>
          <Txt at={a} t="0–5 sn: başlığın sözü ✓" size={52} color={GREEN} />
          <Txt at={b} t="abone daveti ✗" size={52} color={RED} />
        </div>
      </Abs>
      <St n="writing_hand_3d_default" at={0.4} x={1560} y={90} size={190} />
    </>
  );
};
// S25 مهارة النشر: 24 ساعة / 72 / 7 أيام ← التشخيص
const S25: React.FC = () => {
  const { r, f } = useShot();
  const cps: [string, number][] = [["24 saat", r("yirmi dört saat")], ["72 saat", r("yetmiş iki saat")], ["7 gün", r("yedi günde")]];
  const d = r("tıklama oranı iyi");
  return (
    <>
      <Abs x={140} y={100} style={{ display: "flex", gap: 24, alignItems: "center" }}><Chip at={0.05} t="Yayın" bg={RED} size={50} /><Txt at={0.2} t="başlık · açıklama · saat" size={60} /></Abs>
      <Abs x={220} y={330} style={{ width: 1480 }}>
        <div style={{ height: 8, background: "#ddd", borderRadius: 4, position: "relative" }}>
          <div style={{ height: 8, width: `${prog(f, cps[0][1], cps[2][1] + 0.5) * 100}%`, background: INK, borderRadius: 4 }} />
          {cps.map(([n, at], i) => (
            <div key={n} style={{ position: "absolute", left: `${i * 50}%`, top: -36, transform: "translateX(-50%)", textAlign: "center" }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: f >= s(at) ? RED : "#ddd", transform: `scale(${0.5 + 0.5 * pop(f, at, 30, 11)})`, margin: "0 auto" }} />
              <div style={{ ...F, fontWeight: 700, fontSize: 40, color: f >= s(at) ? INK : "#bbb", marginTop: 14, whiteSpace: "nowrap" }}>{n}</div>
            </div>
          ))}
        </div>
      </Abs>
      <Abs x={300} y={580}>
        <Card at={d - 0.2} w={1320} pad={46}>
          <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
            <Chip at={d} t="Tıklama oranı ✓" bg={GREEN} size={40} />
            <Txt at={d + 0.3} t="+" size={50} />
            <Chip at={r("girişte kayıp")} t="girişte kayıp" bg={RED} size={40} />
            <Txt at={r("düzeltmen gereken")} t="→ düzelt: GİRİŞ" size={60} />
          </div>
        </Card>
      </Abs>
      <St n="target" at={r("düzeltmen gereken") + 0.3} x={1600} y={760} size={190} />
    </>
  );
};
// S26 النهاية: المنتج + الرابط + اكتب رقمك
const S26: React.FC = () => {
  const { r, f } = useShot();
  const p = pop(f, 0.1, 30, 13);
  return (
    <>
      <Abs x={140} y={90}><Txt at={0.05} t="Sistem bunu her videoda yapıyor." size={58} /></Abs>
      <Abs x={330} y={200} style={{ transform: `translateY(${(1 - p) * 300}px) rotate(${-2 + (1 - p) * -6}deg)`, opacity: Math.min(1, p * 1.5) }}>
        <div style={{ borderRadius: 30, padding: 10, background: "#fff", boxShadow: "0 40px 80px #0000003a" }}><Img src={staticFile("img/k6-13/urun.png")} style={{ width: 1100, borderRadius: 22, display: "block" }} /></div>
      </Abs>
      <Abs x={560} y={880} style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <Chip at={r("Link açıklamada")} t="Link açıklamada ↓" bg={RED} size={54} />
        <Chip at={r("numaranı yazmayı")} t="Yoruma: 1·2·3·4·5" bg={INK} size={44} />
      </Abs>
    </>
  );
};

const SHOTS: React.FC[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23, S24, S25, S26];

const Bar: React.FC = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 7, width: `${(f / durationInFrames) * 100}%`, background: RED, zIndex: 50 }} />;
};

export const K613Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#fafafa" }}>
    {SHOTS.map((C, i) => <Shot key={i} i={i} C={C} dir={i % 2 ? -1 : 1} dark={i === 17} />)}
    <Audio src={staticFile("audio/k6-13/voice.wav")} />
    <Bar />
  </AbsoluteFill>
);
