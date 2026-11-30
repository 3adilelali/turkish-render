// YouTube Okulu · فيديو طويل 1 · k6-12 «Claude'a 10 Kez "Daha İyi Yap" Dedim» (2026-11-30)
// الصوت: audio/k6-12/voice.wav (Gemini 3.8 Achird، K4، VOICE OK، المقطع المكرّر انقص). التوقيتات من words.json.
// القلب: نسخ التجربة الحقيقية (deney/V000…V010، Y4) بتشتغل حيّة جوّا «المشغّل». المكسورة بتطلع شاشة الغلط الحقيقية.
// اللوحة: القناة 3/فيديوهات/k6-12-100kez/لوحة.md
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { F, H, RED, INK, GREY, s, clamp, ease, pop, prog, SFX } from "../k6-demo/Kit";
import { VERSIONS, FIXED, Y4 } from "./deney";

export const K612_SECONDS = 284.5;
const GREEN = "#1DB954"; // = «شغّال» بس
// ذروة المؤثرات مقاسة (نفس قيم Kit، وSFX تبع Kit بيستعملها): الضربة بتطلع عالحركة بالزبط
const PEAK: Record<string, number> = { "logo.wav": 0.894, "hit.wav": 0.496, "thud.wav": 1.987 };
void PEAK;
const ERR = "inputRange must be strictly monotonically increasing but got [740,640]";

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

// لقطة: تسلسل + كاميرا بتدفع ببطء + دخول whip قصير (بلا قطع عاري)
const Shot: React.FC<{ a: number; b: number; dark?: boolean; dir?: number; children: React.ReactNode }> = ({ a, b, dark, dir = 1, children }) => (
  <Sequence from={s(a)} durationInFrames={s(b - a) + 6} layout="none">
    <ShotIn dur={b - a} dark={dark} dir={dir}>{children}</ShotIn>
  </Sequence>
);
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

// ملصق 3D بإطار أبيض (ملصقات هالفيديو بـ img/k6-12/st)
const OUTLINE = "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(0 14px 18px #0003)";
const St: React.FC<{ n: string; at: number; x: number; y: number; size: number; rot?: number }> = ({ n, at, x, y, size, rot = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 10);
  return <Img src={staticFile(`img/k6-12/st/${n}.png`)} style={{ position: "absolute", left: x, top: y, width: size, height: size, filter: OUTLINE,
    transform: `translateY(${Math.sin((f + x) / 16) * 6}px) scale(${0.3 + 0.7 * p}) rotate(${rot + (1 - p) * -20}deg)` }} />;
};

// كلمة/سطر بيدخل بانزلاق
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

// ── المشغّل: الفيديو جوّا الفيديو (حاوية وحدة ثابتة) ──
const ErrorScreen: React.FC<{ big?: boolean }> = ({ big }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#1a0b0b", padding: 110, justifyContent: "center" }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 86, color: "#ff5a52" }}>Error</div>
      <div style={{ fontFamily: "Consolas, monospace", fontSize: 50, color: "#ffd9d6", marginTop: 30, lineHeight: 1.35, whiteSpace: "normal" }}>{ERR}</div>
      <div style={{ ...F, fontWeight: 600, fontSize: 54, color: "#ffffff88", marginTop: 60 }}>0 / 150 kare {big ? "" : ""}<span style={{ opacity: Math.floor(f / 15) % 2 ? 1 : 0.3 }}>●</span></div>
    </AbsoluteFill>
  );
};

const Player: React.FC<{ v?: number; fixed?: boolean; y4?: boolean; broken?: boolean; w: number; label: string; ok?: boolean; tilt?: number; at?: number; hide?: boolean; children?: React.ReactNode }> =
  ({ v = 0, fixed, y4, broken, w, label, ok, tilt = 0, at = 0, children }) => {
    const f = useCurrentFrame(); const { fps } = useVideoConfig();
    const p = pop(f, at, fps, 13);
    if (f < s(at)) return null;
    const k = w / 1920;
    const C = y4 ? Y4 : fixed ? FIXED[v] : VERSIONS[v];
    const head = 64 * Math.max(0.55, k * 1.6);
    return (
      <div style={{ width: w, transform: `scale(${0.85 + 0.15 * p}) rotate(${tilt}deg)`, opacity: Math.min(1, p * 1.5), borderRadius: 22 * Math.max(0.6, k * 1.5), overflow: "hidden", background: INK, boxShadow: "0 30px 70px #0000004a" }}>
        <div style={{ height: head, display: "flex", alignItems: "center", gap: head * 0.25, padding: `0 ${head * 0.35}px`, ...F, fontWeight: 700, fontSize: head * 0.48, color: "#fff" }}>
          <span style={{ width: head * 0.28, height: head * 0.28, borderRadius: "50%", background: broken ? RED : ok === false ? "#888" : GREEN }} />
          {label}
        </div>
        <div style={{ width: w, height: w * 9 / 16, position: "relative", overflow: "hidden" }}>
          {broken ? (
            <div style={{ width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: "0 0" }}><ErrorScreen /></div>
          ) : (
            <div style={{ width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: "0 0" }}>
              <Sequence from={s(at)} layout="none"><Mid C={C} full={C === Y4} /></Sequence>
            </div>
          )}
          {children}
        </div>
      </div>
    );
  };

// تشغيل حي بلا الأسود تبع fade البداية والنهاية: منلفّ الإطارات 20–130 (Y4 بلا fade فبيلفّ كامل)
const Mid: React.FC<{ C: React.FC; full?: boolean }> = ({ C, full }) => full
  ? <Loop durationInFrames={150} layout="none"><AbsoluteFill><C /></AbsoluteFill></Loop>
  : <Loop durationInFrames={110} layout="none"><Sequence from={-20} layout="none"><AbsoluteFill><C /></AbsoluteFill></Sequence></Loop>;

// فقاعة محادثة
const Bubble: React.FC<{ at: number; t: string; me?: boolean; size?: number }> = ({ at, t, me = true, size = 40 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 13);
  return <div style={{ alignSelf: me ? "flex-end" : "flex-start", ...F, fontWeight: 600, fontSize: size, color: me ? "#fff" : INK, background: me ? INK : "#fff", border: me ? undefined : "3px solid #e3e3e3", padding: `${size * 0.35}px ${size * 0.7}px`, borderRadius: size * 0.9, transform: `scale(${p})`, transformOrigin: me ? "100% 50%" : "0 50%", boxShadow: "0 10px 24px #0002", whiteSpace: "nowrap" }}>{t}</div>;
};

// كرت اقتباس Claude (ترجمة تركية أمينة لتقريره)
const Quote: React.FC<{ at: number; who: string; lines: { t: string; at: number; hl?: boolean }[]; w?: number; size?: number }> = ({ at, who, lines, w = 1300, size = 54 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 13);
  return (
    <div style={{ width: w, background: "#fff", borderRadius: 34, padding: "50px 64px", boxShadow: "0 30px 70px #00000026", transform: `translateY(${(1 - p) * 120}px) rotate(${(1 - p) * -3}deg)`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 26 }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: "#D97757", color: "#fff", ...F, fontWeight: 700, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>C</div>
        <div style={{ ...F, fontWeight: 700, fontSize: 34, color: GREY }}>{who}</div>
      </div>
      {lines.map((l, i) => {
        if (f < s(l.at)) return null;
        const q = prog(f, l.at, l.at + 0.35);
        const u = prog(f, l.at + 0.3, l.at + 0.9);
        return (
          <div key={i} style={{ ...F, fontWeight: l.hl ? 700 : 600, fontSize: size, color: INK, lineHeight: 1.3, opacity: q, transform: `translateY(${(1 - q) * 18}px)`, marginTop: i ? 14 : 0, position: "relative", display: "inline-block" }}>
            «{l.t}»
            {l.hl && <div style={{ position: "absolute", left: 0, bottom: -6, height: 9, width: `${u * 100}%`, background: RED, borderRadius: 5 }} />}
          </div>
        );
      })}
    </div>
  );
};

// خط قلم أحمر بخط إيد
const Note: React.FC<{ at: number; n: number; t: string; sub: string }> = ({ at, n, t, sub }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (f < s(at)) return null;
  const p = pop(f, at, fps, 12);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 60}px)` }}>
      <div style={{ width: 84, height: 84, borderRadius: "50%", background: RED, color: "#fff", ...F, fontWeight: 700, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div>
        <div style={{ ...F, fontWeight: 700, fontSize: 54, color: INK }}>{t}</div>
        <div style={{ ...H, fontSize: 40, color: RED, marginTop: -2 }}>{sub}</div>
      </div>
    </div>
  );
};

// قبل/بعد بخط بيتحرّك
const Compare: React.FC<{ at: number; left: React.ReactNode; right: React.ReactNode; la: string; lb: string; w: number }> = ({ at, left, right, la, lb, w }) => {
  const f = useCurrentFrame();
  if (f < s(at)) return null;
  const h = w * 9 / 16;
  const t = (f - s(at)) / 30;
  const x = interpolate(t, [0, 0.8, 3, 4.5, 6], [1, 0.5, 0.35, 0.65, 0.5], { ...clamp, easing: ease });
  return (
    <div style={{ width: w, height: h, position: "relative", borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 70px #0000004a" }}>
      <div style={{ position: "absolute", inset: 0 }}>{right}</div>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - x) * 100}% 0 0)` }}>{left}</div>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: x * w - 3, width: 6, background: "#fff", boxShadow: "0 0 18px #0008" }} />
      <div style={{ position: "absolute", left: 24, top: 24, ...F, fontWeight: 700, fontSize: 34, color: "#fff", background: "#000a", padding: "8px 20px", borderRadius: 14 }}>{la}</div>
      <div style={{ position: "absolute", right: 24, top: 24, ...F, fontWeight: 700, fontSize: 34, color: "#fff", background: RED, padding: "8px 20px", borderRadius: 14 }}>{lb}</div>
    </div>
  );
};
const Live: React.FC<{ C: React.FC; w: number; at: number }> = ({ C, w, at }) => (
  <div style={{ width: 1920, height: 1080, transform: `scale(${w / 1920})`, transformOrigin: "0 0" }}>
    <Sequence from={s(at)} layout="none"><Mid C={C} full={C === Y4} /></Sequence>
  </div>
);

// ═════════ اللقطات ═════════

// S1 الخطّاف: المشغّل شغّال ← 10 «Daha iyi yap» ← شاشة الغلط
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const broken = t >= 6.68;
  const n = Math.min(10, Math.max(0, Math.floor(interpolate(t, [2.32, 6.4], [1, 10.99], clamp))));
  return (
    <>
      <Abs x={140} y={150}><Player v={1} broken={broken} w={1060} label={broken ? "deneme 2 → 10" : "deneme 1"} /></Abs>
      <Abs x={1290} y={190}>
        {t >= 2.32 && <div style={{ ...F, fontWeight: 700, fontSize: 210, color: broken ? RED : INK, lineHeight: 1 }}>{n}×</div>}
        <div style={{ marginTop: 20 }}><Bubble at={2.32} t="Daha iyi yap." size={52} /></div>
      </Abs>
      <Abs x={1290} y={640}><Txt at={10.88} t="0 kare" size={120} color={RED} /></Abs>
      <St n="eye_3d" at={12.68} x={1500} y={770} size={170} rot={8} />
      <St n="cross_mark_3d" at={12.9} x={1600} y={850} size={110} rot={-6} />
    </>
  );
};

// S2 الوعد: 3 أشياء
const S2: React.FC = () => {
  const row = (at: number, i: number, t: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 34, marginBottom: 46 }}>
      <Chip at={at} t={String(i)} bg={RED} size={64} />
      <Txt at={at + 0.08} t={t} size={76} />
    </div>
  );
  return (
    <>
      <Abs x={300} y={190}><Txt at={0} t="Bu videoda" size={60} color={GREY} weight={600} /></Abs>
      <Abs x={300} y={320}>
        {row(2.2, 1, "Gerçekte ne oluyor?")}
        {row(4.7, 2, "Nerede bozuldu?")}
        {row(6.6, 3, "4 cümle > 10 deneme")}
      </Abs>
      <St n="clapper_board_3d" at={0.4} x={1450} y={150} size={240} rot={10} />
    </>
  );
};

// S3 القاعدة: الطلب الحقيقي ← 10 فقاعات ← كل مرة جلسة جديدة ← بيكتب بس ما بيشوف
const PROMPT = "Remotion ile 'İstanbul'da 24 Saat' adlı bir YouTube videosu için 5 saniyelik bir açılış animasyonu yap.";
const S3: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30 + 25.27;
  const typed = PROMPT.slice(0, Math.floor(interpolate(t, [26.69, 31.0], [0, PROMPT.length], clamp)));
  const split = t >= 45.0;
  return (
    <>
      {!split && (
        <>
          <Abs x={140} y={150} style={{ width: 1000 }}>
            <Txt at={26.69 - 25.27} t="İlk istek" size={44} color={GREY} weight={600} />
            <div style={{ marginTop: 18, background: "#fff", border: "4px solid #111", borderRadius: 28, padding: "30px 38px", ...F, fontWeight: 600, fontSize: 40, lineHeight: 1.35, color: INK, minHeight: 230, boxShadow: "0 20px 50px #0002" }}>
              {typed}<span style={{ opacity: Math.floor(f / 12) % 2 ? 1 : 0 }}>|</span>
            </div>
          </Abs>
          <Abs x={1240} y={90} style={{ display: "flex", flexDirection: "column", gap: 10, width: 520 }}>
            {Array.from({ length: 10 }).map((_, i) => <Bubble key={i} at={36.37 - 25.27 + i * 0.12} t={`${i + 1} · Daha iyi yap.`} size={32} />)}
          </Abs>
          <Abs x={140} y={560}>
            <Txt at={39.17 - 25.27} t="Her deneme = yeni sohbet" size={60} />
            <div style={{ marginTop: 18 }}><Txt at={41.39 - 25.27} t="hafıza yok · sadece dosya" size={46} color={RED} weight={600} /></div>
          </Abs>
          <St n="speech_balloon_3d" at={39.3 - 25.27} x={860} y={720} size={170} rot={-8} />
        </>
      )}
      {split && (
        <>
          <Abs x={250} y={200} style={{ textAlign: "center", width: 600 }}>
            <St n="writing_hand_3d_default" at={46.54 - 25.27} x={180} y={0} size={260} />
            <div style={{ position: "absolute", top: 300, width: 600 }}><Txt at={46.8 - 25.27} t="Kodu yazar ✓" size={70} color={GREEN} /></div>
          </Abs>
          <Abs x={1070} y={200} style={{ textAlign: "center", width: 600 }}>
            <St n="eye_3d" at={48.2 - 25.27} x={180} y={0} size={260} />
            <St n="cross_mark_3d" at={49.56 - 25.27} x={330} y={150} size={130} />
            <div style={{ position: "absolute", top: 300, width: 600 }}><Txt at={49.56 - 25.27} t="Göremez ✗" size={70} color={RED} /></div>
          </Abs>
          <Abs x={420} y={760}><Txt at={51.48 - 25.27} t="“Yap” de, sonuca bakma." size={74} hand color={INK} weight={400} style={{ fontSize: 86 }} /></Abs>
        </>
      )}
    </>
  );
};

// S4 النسخة 0
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const c = prog(f, 63.8 - 55.7, 64.8 - 55.7);
  return (
    <>
      <Abs x={260} y={100}><Player v={0} w={1400} label="v000 · ilk istek" tilt={-1} at={0.05}>
        <svg width={1400} height={788} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={700} y1={0} x2={700} y2={788 * c} stroke={RED} strokeWidth={6} strokeDasharray="22 16" /><rect x={150} y={250} width={620} height={330} rx={20} fill="none" stroke={RED} strokeWidth={9} opacity={c} />
        </svg>
      </Player></Abs>
      <Abs x={1180} y={920}><Txt at={63.8 - 55.7 + 0.4} t="← başlık ortada değil" size={56} hand color={RED} weight={400} style={{ fontSize: 64 }} /></Abs>
    </>
  );
};

// S5 النسخة 1: آخر نسخة شغّالة
const S5: React.FC = () => {
  const T = 66.56;
  const L = (x: number) => x - T;
  const item = (at: number, t: string) => <div style={{ marginBottom: 30 }}><Txt at={L(at)} t={"+ " + t} size={58} weight={600} /></div>;
  return (
    <>
      <Abs x={120} y={260}>
        <Txt at={0.1} t="deneme 1" size={44} color={GREY} weight={600} />
        <div style={{ height: 26 }} />
        {item(68.3, "başlık ortada")}
        {item(69.6, "yumuşak güneş")}
        {item(71.44, "suya yansıma")}
        {item(72.76, "gece pencereleri")}
      </Abs>
      <Abs x={780} y={230}><Player v={1} w={1040} label="v001" at={0.1} /></Abs>
      <Abs x={1180} y={880}><Chip at={L(75.32)} t="SON ÇALIŞAN ✓" bg={GREEN} size={48} /></Abs>
    </>
  );
};

// S6 النسخة 2: «ما في هدف»
const S6: React.FC = () => {
  const T = 77.7, L = (x: number) => x - T;
  return (
    <>
      <Abs x={160} y={220}><Quote at={0.1} who="Claude · deneme 2" size={66} lines={[{ t: "Belli bir hedef yok,", at: L(79.54) }, { t: "küçük iyileştirmeler yaptım.", at: L(80.6), hl: true }]} /></Abs>
      <Abs x={160} y={720} style={{ display: "flex", gap: 24 }}>
        <Chip at={L(82.9)} t="+ zoom" />
        <Chip at={L(84.0)} t="+ gölge" />
        <Chip at={L(85.84)} t="+ sis" />
        <Chip at={L(86.78)} t="“düzeltme” ☀" bg={RED} />
      </Abs>
      <St n="robot_3d" at={L(78.0)} x={1530} y={520} size={230} rot={8} />
    </>
  );
};

// S7 السطر المكسور
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const T = 90.62, L = (x: number) => x - T;
  const t = f / 30 + T;
  const shock = t >= 100.3;
  const ev = prog(f, L(95.18), L(95.6));
  const num = (v: string, at: number) => <span style={{ color: t >= at ? RED : "#9cdcfe", fontWeight: t >= at ? 700 : 400, fontSize: t >= at ? 80 : 58 }}>{v}</span>;
  if (shock) {
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Abs x={160} y={120}><Player v={2} broken w={1600} label="deneme 2" at={L(100.3)} /></Abs>
      </AbsoluteFill>
    );
  }
  return (
    <>
      <Abs x={150} y={200}><Txt at={0.1} t="tek satır" size={46} color={GREY} weight={600} /></Abs>
      <Abs x={150} y={290}>
        <div style={{ width: 1620, background: "#1e1e1e", borderRadius: 26, padding: "56px 64px", fontFamily: "Consolas, monospace", fontSize: 58, color: "#d4d4d4", boxShadow: "0 30px 70px #0005", lineHeight: 1.5 }}>
          <div style={{ color: "#6a9955" }}>{"// v002 · Scene.tsx · satır 245"}</div>
          <div>opacity: interpolate(sunY, [</div>
          <div style={{ paddingLeft: 60 }}>{ev > 0 ? <>{num("740", 95.18)}, {num("640", 95.9)}</> : <>HORIZON + 40, HORIZON - 60</>}</div>
          <div>], [0, 1])</div>
        </div>
      </Abs>
      <Abs x={260} y={850} style={{ display: "flex", gap: 40, alignItems: "center" }}>
        <Txt at={L(97.48)} t="olmalı: küçük → büyük" size={56} weight={600} />
        <Txt at={L(98.4)} t="740 → 640 ✗" size={66} color={RED} />
      </Abs>
      <SFX at={L(95.25)} src="thud.wav" vol={0.16} />
    </>
  );
};

// S8 النسخ 3–5: زينة فوق شي خربان
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const T = 104.05, L = (x: number) => x - T;
  const t = f / 30 + T;
  const edges = t >= 127.93;
  if (edges) {
    return (
      <>
        <Abs x={460} y={170}><Player v={5} broken w={1000} label="deneme 5" at={L(127.93)} /></Abs>
        <St n="cloud_3d" at={L(128.2)} x={250} y={110} size={190} />
        <St n="bird_3d" at={L(128.5)} x={1480} y={120} size={170} rot={10} />
        <St n="ferry_3d" at={L(128.8)} x={240} y={640} size={200} />
        <St n="sparkles_3d" at={L(129.1)} x={1490} y={650} size={170} />
        <Abs x={560} y={810}><Txt at={L(130.87)} t="Fikir: ilk günden beri aynı" size={62} color={RED} /></Abs>
      </>
    );
  }
  const card = (v: number, at: number, x: number, extra: React.ReactNode) => (
    <Abs x={x} y={310}>
      <Player v={v} broken w={560} label={`deneme ${v}`} at={L(at)} />
      <div style={{ marginTop: 30, width: 560, display: "flex", flexDirection: "column", gap: 8 }}>{extra}</div>
    </Abs>
  );
  return (
    <>
      <Abs x={90} y={110}><Txt at={0} t="Ama Claude bunu bilmiyor." size={70} /></Abs>
      {card(3, 107.99, 90, <><Txt at={L(108.69)} t="+ bulut" size={56} weight={600} /><Txt at={L(109.57)} t="+ martı" size={56} weight={600} /><Txt at={L(111.23)} t="+ vapur" size={56} weight={600} /></>)}
      {card(4, 112.49, 680, <><Txt at={L(114.23)} t="vapur suyun altındaydı → düzeltti" size={40} weight={600} /><Txt at={L(117.49)} t="kırık satır? görmedi ✗" size={50} color={RED} /></>)}
      {card(5, 119.89, 1270, <><Txt at={L(121.93)} t="“mütevazı iyileştirmeler”" size={36} weight={600} hand style={{ fontSize: 54 }} /><Txt at={L(124.71)} t="+ parıltı · köpük · gren" size={46} weight={600} /></>)}
      <St n="cloud_3d" at={L(108.69)} x={420} y={180} size={120} />
      <St n="bird_3d" at={L(109.57)} x={140} y={180} size={100} />
      <St n="ferry_3d" at={L(111.23)} x={300} y={470} size={120} />
      <St n="magnifying_glass_tilted_left_3d" at={L(112.6)} x={1050} y={170} size={120} />
      <St n="sparkles_3d" at={L(124.71)} x={1650} y={170} size={120} />
    </>
  );
};

// S9 النسخة 6: Claude سأل
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const T = 134.51, L = (x: number) => x - T;
  const t = f / 30 + T;
  const yon = t >= 152.41;
  const yp = pop(f, L(152.41), 30, 9);
  return (
    <>
      <Abs x={190} y={yon ? 200 : 250} style={{ opacity: yon ? 0.25 : 1, transform: `scale(${yon ? 0.92 : 1})` }}>
        <Quote at={0.1} who="Claude · deneme 6" size={60} w={1540} lines={[
          { t: "Sahne zaten cilalı.", at: L(137.6) },
          { t: "Daha iyi derken neyi kastettiğini söyle.", at: L(141.67), hl: true },
          { t: "Hareket mi? Renk mi? Başlık mı? Zamanlama mı?", at: L(144.23) },
          { t: "O yöne giderim.", at: L(148.23), hl: true },
        ]} />
      </Abs>
      <St n="thinking_face_3d" at={L(136.0)} x={1580} y={60} size={190} rot={8} />
      {yon && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ ...F, fontWeight: 700, fontSize: 300, color: "#fff", background: RED, padding: "10px 90px", borderRadius: 40, transform: `scale(${0.6 + 0.4 * yp}) rotate(-3deg)`, boxShadow: "0 40px 80px #E6211755" }}>YÖN</div>
        </AbsoluteFill>
      )}
    </>
  );
};

// S10 النسخ 7–10 ← «8 deneme · 0 kare»
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const T = 153.85, L = (x: number) => x - T;
  const t = f / 30 + T;
  if (t >= 177.23) {
    const p = pop(f, L(177.23), 30, 11);
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 40 }}>
          {[3, 4, 5, 6, 7, 8, 9, 10].map((v, i) => <div key={v} style={{ transform: `scale(${pop(f, L(177.23) + i * 0.06, 30, 12)})` }}><Player v={v} broken w={200} label={`${v}`} at={L(177.23)} /></div>)}
        </div>
        <div style={{ ...F, fontWeight: 700, fontSize: 130, color: INK, transform: `scale(${0.7 + 0.3 * p})` }}>8 deneme · <span style={{ color: RED }}>0 kare</span></div>
      </AbsoluteFill>
    );
  }
  const col = (v: number, at: number, x: number, cap: string, sub?: string) => (
    <Abs x={x} y={320} style={{ width: 420 }}>
      <Player v={v} broken w={420} label={`deneme ${v}`} at={L(at)} />
      <div style={{ marginTop: 22 }}><Txt at={L(at) + 0.3} t={cap} size={46} weight={600} style={{ whiteSpace: "normal" }} /></div>
      {sub && <div style={{ marginTop: 8 }}><Txt at={L(at) + 0.9} t={sub} size={34} color={RED} weight={600} hand style={{ fontSize: 56, whiteSpace: "normal" }} /></div>}
    </Abs>
  );
  return (
    <>
      {col(7, 153.85, 60, "yansıma düzeltildi", "+ dijital saat")}
      {col(8, 162.41, 530, "“İstek belirsiz,", "temkinli kaldım.”")}
      {col(9, 166.57, 1000, "+ balıkçı teknesi", "“başlık, renk aynı”")}
      {col(10, 172.77, 1470, "saat halkaya biniyordu", "küçük düzeltmeler")}
    </>
  );
};

// S11 أنا شغّلت ← قبل/بعد التصليح
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const T = 181.97, L = (x: number) => x - T;
  const t = f / 30 + T;
  if (t >= 187.75) {
    return (
      <>
        <Abs x={260} y={100}><Compare at={L(187.75)} w={1400} la="deneme 1" lb="deneme 10 · 1 satır düzeltildi" left={<Live C={VERSIONS[1]} w={1400} at={L(187.75)} />} right={<Live C={FIXED[10]} w={1400} at={L(187.75)} />} /></Abs>
        <Abs x={360} y={930} style={{ display: "flex", gap: 22 }}>
          <Chip at={L(191.95)} t="+ bulut" bg="#fff" fg={INK} size={42} />
          <Chip at={L(192.6)} t="+ martı" bg="#fff" fg={INK} size={42} />
          <Chip at={L(193.3)} t="+ saat" bg="#fff" fg={INK} size={42} />
          <Txt at={L(193.6)} t="= çok benziyor" size={54} color={RED} />
        </Abs>
      </>
    );
  }
  const rows = Array.from({ length: 11 }).map((_, i) => ({ v: i, ok: i < 2 }));
  return (
    <Abs x={360} y={110}>
      <div style={{ width: 1200, background: "#111", borderRadius: 26, padding: "34px 48px", fontFamily: "Consolas, monospace", fontSize: 40, color: "#ddd", boxShadow: "0 30px 70px #0005" }}>
        <div style={{ color: "#888", marginBottom: 12 }}>$ render v000 … v010</div>
        {rows.map((r) => {
          const at = L(183.0) + r.v * 0.2;
          if (f < s(at)) return null;
          return <div key={r.v} style={{ color: r.ok ? GREEN : "#ff5a52", lineHeight: 1.32 }}>v{String(r.v).padStart(3, "0")}  {r.ok ? "✓ 150/150 kare" : "✗ 0/150  [740,640]"}</div>;
        })}
      </div>
    </Abs>
  );
};

// S12 مشكلتين
const S12: React.FC = () => {
  const T = 194.65, L = (x: number) => x - T;
  const card = (at: number, n: string, t: string, sub: string, st: string, x: number) => (
    <Abs x={x} y={300} style={{ width: 780 }}>
      <div style={{ background: "#fff", borderRadius: 32, padding: "50px 54px", boxShadow: "0 30px 60px #00000022", minHeight: 520 }}>
        <Chip at={L(at)} t={n} bg={RED} size={56} />
        <div style={{ marginTop: 34 }}><Txt at={L(at) + 0.15} t={t} size={72} style={{ whiteSpace: "normal" }} /></div>
        <div style={{ marginTop: 18 }}><Txt at={L(at) + 1.2} t={sub} size={50} color={GREY} weight={600} style={{ whiteSpace: "normal" }} /></div>
      </div>
      <St n={st} at={L(at) + 0.4} x={600} y={-80} size={170} rot={10} />
    </Abs>
  );
  return (
    <>
      <Abs x={160} y={150}><Txt at={0.05} t="10 deneme, 2 sorun" size={76} /></Abs>
      {card(196.73, "1", "“Daha iyi” bir istek değil.", "Yön yoksa: kenarlara süs.", "warning_3d", 160)}
      {card(203.09, "2", "Sonuca bakmıyorsun.", "Bozuk şeyi cilalarsın.", "eye_3d", 1000)}
    </>
  );
};

// S13 الـ 4 ملاحظات
const S13: React.FC = () => {
  const T = 207.3, L = (x: number) => x - T;
  return (
    <>
      <Abs x={70} y={260}><Player v={0} w={960} label="v000 · aynı başlangıç" at={0.1} /></Abs>
      <Abs x={1100} y={150}><Txt at={L(209.88)} t="tek mesaj · 4 not" size={46} color={GREY} weight={600} /></Abs>
      <Abs x={1100} y={250} style={{ display: "flex", flexDirection: "column", gap: 46 }}>
        <Note at={L(211.94)} n={1} t="Işık" sub="tek güneş, solda batıyor" />
        <Note at={L(216.86)} n={2} t="Hayat" sub="martılar 3 katman, duman" />
        <Note at={L(223.16)} n={3} t="Derinlik" sub="önde kule, arkada pus" />
        <Note at={L(231.36)} n={4} t="Büyük an" sub="3 sn yazı yok, sonra tek darbe" />
      </Abs>
      <St n="sunset_3d" at={L(212.3)} x={1680} y={150} size={140} rot={8} />
      <St n="bird_3d" at={L(219.1)} x={1680} y={330} size={120} />
      <St n="collision_3d" at={L(232.2)} x={1700} y={700} size={140} />
    </>
  );
};

// S14 اللحظة الكبيرة: نسخة المخرج شاشة كاملة (مرتين: «çalıştı» وبعدين «3 saniye yazı yok»)
const S14: React.FC = () => {
  const f = useCurrentFrame();
  const T = 237.24, L = (x: number) => x - T;
  const t = f / 30 + T;
  if (t < 240.12) {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 40 }}>
        <Txt at={0.05} t="Tek deneme." size={110} color="#fff" />
        <Chip at={L(238.22)} t="▶ çalıştır ve bak" bg={RED} size={60} />
      </AbsoluteFill>
    );
  }
  const second = t >= 249.68;
  const st = second ? L(249.68) : L(240.12);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={s(st)} layout="none">{second ? <AbsoluteFill><Y4 /></AbsoluteFill> : <Mid C={Y4} full />}</Sequence>
      {!second && <Abs x={60} y={50}><Chip at={L(240.3)} t="✓ ilk seferde çalıştı" bg={GREEN} size={44} /></Abs>}
      {second && <Abs x={60} y={50}><Txt at={L(249.9)} t={`${Math.max(0, Math.ceil(252.68 - t))}`} size={90} color="#fff" style={{ opacity: t < 252.68 ? 0.85 : 0 }} /></Abs>}
      <SFX at={L(252.68)} src="hit.wav" vol={0.14} />
    </AbsoluteFill>
  );
};

// S15 10 مقابل 1
const S15: React.FC = () => {
  const T = 255.06, L = (x: number) => x - T;
  return (
    <>
      <Abs x={260} y={110}><Compare at={0.05} w={1400} la="10 × “daha iyi yap”" lb="4 not · 1 deneme" left={<Live C={FIXED[10]} w={1400} at={0.05} />} right={<Live C={Y4} w={1400} at={0.05} />} /></Abs>
      <Abs x={520} y={940}><Txt at={L(259.5)} t="Claude ilk kez neyi istediğini bildi." size={52} /></Abs>
    </>
  );
};

// S16 القاعدة + المنتج
const S16: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T = 263.12, L = (x: number) => x - T;
  const t = f / 30 + T;
  if (t < 269.0) {
    return (
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 36 }}>
        <div style={{ position: "relative" }}>
          <Txt at={L(264.28)} t="“Daha iyi yap”" size={120} color={GREY} />
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 14, background: RED, transform: `scaleX(${prog(f, L(265.0), L(265.4))})`, transformOrigin: "0 50%" }} />
        </div>
        <Txt at={L(265.4)} t="Neyi? → söyle." size={92} />
        <Txt at={L(267.5)} t="Sonra: bak." size={92} color={RED} />
      </AbsoluteFill>
    );
  }
  const p = pop(f, L(269.0), fps, 13);
  return (
    <>
      <Abs x={235} y={50} style={{ transform: `translateY(${(1 - p) * 300}px) rotate(${-2 + (1 - p) * -6}deg)`, opacity: Math.min(1, p * 1.5) }}>
        <div style={{ borderRadius: 30, padding: 10, background: "#fff", boxShadow: "0 40px 80px #0000003a" }}>
          <Img src={staticFile("img/k6-12/urun.png")} style={{ width: 1450, borderRadius: 22, display: "block" }} />
        </div>
      </Abs>
      <Abs x={700} y={905}><Chip at={L(280.1)} t="Link açıklamada ↓" bg={RED} size={56} /></Abs>
      <SFX at={L(273.6)} src="logo.wav" vol={0.12} />
    </>
  );
};

// شريط التقدّم الأحمر فوق
const Bar: React.FC = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 7, width: `${(f / durationInFrames) * 100}%`, background: RED, zIndex: 50 }} />;
};

export const K612Video: React.FC = () => (
  <AbsoluteFill style={{ background: "#fafafa" }}>
    <Shot a={0} b={14.67}><S1 /></Shot>
    <Shot a={14.67} b={25.27} dir={-1}><S2 /></Shot>
    <Shot a={25.27} b={55.7}><S3 /></Shot>
    <Shot a={55.7} b={66.56} dir={-1}><S4 /></Shot>
    <Shot a={66.56} b={77.7}><S5 /></Shot>
    <Shot a={77.7} b={90.62} dir={-1}><S6 /></Shot>
    <Shot a={90.62} b={104.05}><S7 /></Shot>
    <Shot a={104.05} b={134.51} dir={-1}><S8 /></Shot>
    <Shot a={134.51} b={153.85}><S9 /></Shot>
    <Shot a={153.85} b={181.97} dir={-1}><S10 /></Shot>
    <Shot a={181.97} b={194.65}><S11 /></Shot>
    <Shot a={194.65} b={207.3} dir={-1}><S12 /></Shot>
    <Shot a={207.3} b={237.24}><S13 /></Shot>
    <Shot a={237.24} b={255.06} dark><S14 /></Shot>
    <Shot a={255.06} b={263.12} dir={-1}><S15 /></Shot>
    <Shot a={263.12} b={K612_SECONDS}><S16 /></Shot>
    <Audio src={staticFile("audio/k6-12/voice.wav")} />
    <Bar />
  </AbsoluteFill>
);
