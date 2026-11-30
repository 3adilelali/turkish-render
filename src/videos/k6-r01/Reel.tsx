// YouTube Okulu · الريل الأول «Galata» (2026-11-29)
// صورة عمرها أكتر من 100 سنة لجسر غلطة (Library of Congress، ملكية عامة) بتصير حيّة بأربع ملاحظات إخراج.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, H, FPS, RED, s, clamp, SFX, InputBar, Ink } from "../k6-demo/Kit";
import { C, Stage, Grain, Punch, Cloth, Frame, Impact, LeaderNote, LivePhoto, toScreen, punch, shrinkOut } from "./Fx";

export const REEL_SECONDS = 43.8;
const W = 1080, HH = 1920;
const DIR = "img/k6-r01";
const PH = staticFile(`${DIR}/galata.jpg`);
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / (b - a), 0, 1));

// معدّل زمن العالم: سلوموشن بالـ «büyük an» وتجميد تقريبي بالسكتة
const rate = (t: number) => {
  if (t < 28.2) return 1;
  if (t < 29.2) return interpolate(t, [28.2, 29.2], [1, 0.18]);
  if (t < 31.7) return interpolate(t, [29.2, 30.6], [0.18, 0.04], clamp);
  return interpolate(t, [31.7, 32.86, 33.3], [0.6, 2.2, 1], clamp);
};
const worldT = (f: number) => { let T = 0; for (let i = 0; i < f; i++) T += rate(i / FPS) / FPS; return T; };

// ── الطيور (نوارس بترفرف)
const Gulls: React.FC<{ T: number; o: number }> = ({ T, o }) => {
  if (o <= 0) return null;
  return (
    <svg width={W} height={HH} style={{ position: "absolute", inset: 0, opacity: o }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const sp = 40 + random("gs" + i) * 50, sz = 0.6 + random("gz" + i) * 0.8;
        const x = ((random("gx" + i) * 1300 + T * sp) % 1400) - 160;
        const y = 330 + random("gy" + i) * 300 + Math.sin(T * 0.9 + i) * 24;
        const k = 14 * Math.sin(T * (9 + i) + i * 2);
        return <path key={i} transform={`translate(${x} ${y}) scale(${sz})`} d={`M-26 ${-k * 0.3} Q-13 ${-k} 0 2 Q13 ${-k} 26 ${-k * 0.3}`} fill="none" stroke="#2b2420" strokeWidth={4.5} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// ── دخان الباخرة
const Smoke: React.FC<{ T: number; o: number; x: number; y: number; z: number }> = ({ T, o, x, y, z }) => {
  if (o <= 0) return null;
  return (
    <svg width={W} height={HH} style={{ position: "absolute", inset: 0, opacity: o, filter: "blur(7px)" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (T * 0.32 + i / 16) % 1;
        return <circle key={i} cx={x + (a * 120 + Math.sin(T * 1.3 + i) * 12) * z} cy={y - a * 330 * z} r={(10 + a * 62) * z} fill={a < 0.25 ? "#5d554c" : "#d9d0c2"} opacity={(1 - a) * 0.55} />;
      })}
    </svg>
  );
};

// ── علامة صغيرة بخط الإيد على الشي اللي صار حي
const Tag: React.FC<{ t: string; at: number; out: number; x: number; y: number }> = ({ t, at, out, x, y }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(out) + 6) return null;
  const p = punch(f, at, 4);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p.sc * shrinkOut(f, out)}) rotate(-4deg)`, opacity: p.op }}>
      <div style={{ ...H, fontSize: 64, color: "#fff", textShadow: `3px 3px 0 ${RED}, 0 6px 16px #000c`, whiteSpace: "nowrap" }}>{t}</div>
    </div>
  );
};

// ── الختم
const Stamp: React.FC<{ t: string; at: number; out: number; x: number; y: number; size?: number; rot?: number }> = ({ t, at, out, x, y, size = 92, rot = -9 }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(out) + 6) return null;
  const p = punch(f, at, 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${p.sc * shrinkOut(f, out)})`, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined, opacity: p.op }}>
      <div style={{ ...F, fontWeight: 700, fontSize: size, color: "#fff", background: C.red, padding: `${size * 0.08}px ${size * 0.3}px`, borderRadius: 10, border: "6px solid #fff", boxShadow: "0 20px 40px #000a", whiteSpace: "nowrap" }}>{t}</div>
    </div>
  );
};

// ═══════════ المشاهد ═══════════
// A (0–4.15): الصورة القديمة بتدخل خارقة، ختم 100+ وشريط «İstanbul · Galata Köprüsü»
const SceneA: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const grow = pr(t, 3.85, 4.2, Easing.in(Easing.cubic));
  const cw = interpolate(grow, [0, 1], [760, W]), ch = cw * (HH / W);
  const bd = 18 * (1 - grow);
  return (
    <AbsoluteFill>
      <Stage glow={0.7} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Punch at={0} from={7} br={0.04}>
          <div style={{ width: cw, height: ch, padding: bd, background: "#efe6d2", boxShadow: "0 40px 90px #000", transform: `rotate(${-2 * (1 - grow)}deg)` }}>
            <Img src={PH} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.45) contrast(0.95) brightness(0.95)" }} />
          </div>
        </Punch>
      </AbsoluteFill>
      <Stamp t="100+ YIL" at={1.2} out={3.8} x={760} y={430} size={100} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
        <Cloth at={2.3} out={3.8} size={60} words={[{ t: "İSTANBUL", at: 2.4 }, { t: "·", at: 2.5 }, { t: "GALATA", at: 2.55 }, { t: "KÖPRÜSÜ", at: 2.9, hl: true }]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, textAlign: "center", ...F, fontWeight: 500, fontSize: 24, color: "#ffffff88", opacity: 1 - grow }}>Fotoğraf: Library of Congress · Kamu malı</div>
    </AbsoluteFill>
  );
};

// B (4.15–10.7): «canlandır» = زوم بس. صورة ميتة.
const SceneB: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const z = interpolate(t, [4.15, 10.7], [1.0, 1.14]);
  const dead = pr(t, 9.45, 9.9);
  const flat = pr(t, 9.5, 10.1, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Img src={PH} style={{ width: W, height: HH, objectFit: "cover", filter: `grayscale(${0.55 + dead * 0.45}) contrast(0.9) brightness(${0.85 - dead * 0.3})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, #000c 100%)" }} />
      <Grain o={0.1} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260 }}>
        <Punch at={4.3} out={7.7} from={5}>
          <InputBar t="Bu fotoğrafı canlandır" at={4.5} send={6.15} w={900} dark scale={1.15} />
        </Punch>
      </AbsoluteFill>
      {/* عدّاد الزوم: الشي الوحيد اللي عم يتحرّك */}
      {t > 6.4 && t < 9.4 && (
        <div style={{ position: "absolute", right: 70, top: 300, ...F, fontWeight: 700, fontSize: 46, color: "#fff", background: "#000a", padding: "10px 24px", borderRadius: 14, opacity: pr(t, 6.4, 6.6) * (1 - pr(t, 9.1, 9.4)) }}>
          ZOOM {Math.round(100 * z)}%
        </div>
      )}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <Cloth at={7.85} out={9.35} size={84} words={[{ t: "SADECE", at: 7.95 }, { t: "YAKINLAŞMA", at: 8.3, hl: true }]} />
      </AbsoluteFill>
      {/* خط القلب المسطّح */}
      <svg width={W} height={HH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M-20 1180 L300 1180 L340 1100 L380 1260 L420 1180 L1100 1180`} fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1500} strokeDashoffset={1500 * (1 - flat)} style={{ filter: "drop-shadow(0 0 12px #ff2a1f)" }} />
      </svg>
      <Stamp t="ÖLÜ FOTOĞRAF" at={9.5} out={10.45} x={540} y={960} size={104} rot={-6} />
    </AbsoluteFill>
  );
};

// C (10.7–12.75): «Ben dört not yazdım» = 4 دوائر خارقة + «yönetmen notu»
const SceneC: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const o = shrinkOut(f, 12.45);
  return (
    <AbsoluteFill>
      <Stage glow={1} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 60, transform: `scale(${o})` }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 70, color: "#fff", opacity: pr(t, 10.75, 10.95), transform: `translateY(${(1 - pr(t, 10.75, 11.0)) * 40}px)` }}>Ben yazdım:</div>
        <div style={{ display: "flex", gap: 26 }}>
          {[0, 1, 2, 3].map((i) => {
            const p = punch(f, 11.05 + i * 0.09, 8);
            return <div key={i} style={{ width: 190, height: 190, borderRadius: "50%", background: "radial-gradient(circle at 35% 28%,#ff6a5e 0%,#E00000 50%,#7d0a05 100%)", boxShadow: "0 22px 40px #000c, inset 0 -8px 0 #0005, inset 0 6px 0 #ffffff44",
              display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, fontSize: 112, color: "#fff", textShadow: "0 6px 0 #0006", transform: `scale(${p.sc})`, opacity: p.op, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined }}>{i + 1}</div>;
          })}
        </div>
        <div style={{ ...H, fontSize: 120, color: C.red, transform: "rotate(-4deg)", clipPath: `inset(-20% ${100 - pr(t, 11.35, 11.9, Easing.linear) * 100}% -20% -5%)` }}>yönetmen notu</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// D (12.75–33.85): الصورة الحيّة. كل ملاحظة بتغيّر المشهد قدامك
const SceneD: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const T = worldT(f);
  const intro = pr(t, 12.75, 13.15, Easing.out(Easing.cubic));
  const depthOn = pr(t, 12.95, 14.2);
  const swing = pr(t, 15.1, 17.2);
  const life = pr(t, 19.1, 19.8);
  const smoke = pr(t, 19.6, 20.4);
  const gulls = pr(t, 20.1, 20.7);
  const light = pr(t, 23.7, 26.4);
  const big = pr(t, 28.1, 30.4);
  const sil = pr(t, 30.5, 31.0) * (1 - pr(t, 31.6, 31.8));
  // الكاميرا
  const dive = pr(t, 31.72, 32.86, Easing.in(Easing.cubic));
  const recoil = pr(t, 32.86, 33.85, Easing.out(Easing.cubic));
  const zz = 1.06 + 0.04 * (1 - intro) * -1 + big * 0.06 + dive * 1.25 - recoil * 0.22;
  const cx = 0.5 + dive * -0.06, cy = 0.5 + dive * 0.1;
  const px = Math.sin(T * 0.75) * (0.55 + swing * 0.75) + recoil * Math.sin(T * 1.6) * 0.6;
  const py = Math.cos(T * 0.52) * 0.5;
  const amp = 0.05 * depthOn * (1 + dive * 0.8);
  const cam = { zz, cx, cy };
  const [smx, smy] = toScreen(0.827, 0.388, cam, W, HH);
  const blurV = dive * (1 - pr(t, 32.8, 32.9)) * 6;
  const sky = pr(t, 12.75, 33) * 0.9;
  return (
    <AbsoluteFill style={{ background: "#000", transform: `scale(${0.82 + 0.18 * intro})`, opacity: intro }}>
      <LivePhoto dir={DIR} name="galata" W={W} H={HH} RW={720} RH={1280} zz={zz} cx={cx} cy={cy} px={px} py={py} amp={amp} focus={0.42} water={life * (1 - sil * 0.7)} t={T}
        filter={`saturate(${0.75 + light * 0.35 - big * 0.15}) contrast(${1 + big * 0.12}) brightness(${1 - sil * 0.35})${blurV > 0.1 ? ` blur(${blurV}px)` : ""}`} />
      <Smoke T={T} o={smoke * (1 - dive)} x={smx} y={smy} z={zz / 1.06} />
      <Gulls T={T} o={gulls * (1 - dive)} />
      {/* السما بتغمق مع الوقت */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #3a1420 0%, #3a142000 32%)", mixBlendMode: "multiply", opacity: sky }} />
      {/* ضو المسا من الشمال + أشعّة */}
      <AbsoluteFill style={{ background: "linear-gradient(100deg, #ffb24a 0%, #ff8c3a55 38%, transparent 72%)", mixBlendMode: "soft-light", opacity: light }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at -6% 34%, #ffd27acc 0%, #ffb24a44 22%, transparent 48%)", mixBlendMode: "screen", opacity: light * 0.9 }} />
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${200 + Math.sin(T * 0.4) * 4}deg at -8% 32%, #fff3d81c 0deg 2.2deg, transparent 2.2deg 6.5deg)`, mixBlendMode: "screen", opacity: light * 0.85,
        WebkitMaskImage: "linear-gradient(100deg, #000 0%, #0008 45%, transparent 80%)", filter: "blur(3px)" }} />
      {/* الفينييت: بيضيق باللحظة الكبيرة */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, transparent ${46 - big * 18 - sil * 8}%, #000e 100%)` }} />
      {/* خطوط سرعة بالغطسة */}
      {dive > 0.05 && recoil < 0.5 && (
        <AbsoluteFill style={{ background: `repeating-conic-gradient(from 0deg at 50% 58%, #ffffff${Math.round(dive * 40).toString(16).padStart(2, "0")} 0deg 1deg, transparent 1deg 7deg)`, WebkitMaskImage: "radial-gradient(circle at 50% 58%, transparent 22%, #000 70%)", opacity: 1 - recoil * 2 }} />
      )}
      <Grain o={0.09} />
      {/* الملاحظات الأربعة: الشغّالة واضحة، القديمة 50%، وكلها بتذوب لذرّات عالضربة */}
      <LeaderNote n="1" t="Derinlik" at={12.62} dim={17.3} gone={32.7} x={70} y={190} tx={400} ty={1560} size={84} />
      <LeaderNote n="2" t="Hayat" at={17.28} dim={22.6} gone={32.75} x={70} y={310} tx={905} ty={1010} size={84} rot={-2} />
      <LeaderNote n="3" t="Işık" at={22.56} dim={26.9} gone={32.8} x={70} y={430} tx={90} ty={720} size={84} rot={-4} />
      <LeaderNote n="4" t="Büyük an" at={26.86} gone={32.85} x={70} y={550} tx={560} ty={1180} size={84} rot={-3} />
      <Tag t="önü" at={15.2} out={16.9} x={330} y={1470} />
      <Tag t="arkası" at={15.75} out={16.9} x={720} y={560} />
      <Tag t="su" at={19.2} out={21.9} x={930} y={1120} />
      <Tag t="duman" at={19.66} out={21.9} x={smx + 60} y={smy - 330} />
      <Tag t="martılar" at={20.2} out={21.9} x={760} y={300} />
      <Tag t="akşam güneşi" at={24.85} out={26.7} x={330} y={900} />
      {/* السكتة */}
      {sil > 0.05 && <div style={{ position: "absolute", left: 0, right: 0, top: 1650, textAlign: "center", ...F, fontWeight: 600, fontSize: 40, letterSpacing: 18, color: "#fff", opacity: sil * 0.8 }}>SESSİZLİK</div>}
      <Impact at={32.86} x={540} y={1060} scale={1.1} />
    </AbsoluteFill>
  );
};

// E (33.85–38.25): نفس الصورة ونفس الأداة: كرتين كتاب مفتوح
const SceneE: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const T = f / FPS;
  const o = shrinkOut(f, 38.0);
  const xo = pr(t, 36.5, 36.9, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Stage glow={0.8} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        {t < 35.1 ? <Punch at={33.88} out={35.0} from={7}><div style={{ ...F, fontWeight: 700, fontSize: 100, color: "#fff" }}>AYNI FOTOĞRAF</div></Punch>
          : <Punch at={35.12} out={36.35} from={7}><div style={{ ...F, fontWeight: 700, fontSize: 100, color: "#fff" }}>AYNI ARAÇ</div></Punch>}
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 40, paddingTop: 80, transform: `scale(${o})` }}>
        <Frame at={33.9} w={420} h={746} tilt={16} label="TEK SATIR" lc="#bbb">
          <Img src={PH} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.85) brightness(0.7)", transform: `scale(${1 + (T % 3) * 0.02})` }} />
          <div style={{ position: "absolute", inset: 0 }}>
            <Ink d="M40 120 L380 620 M380 120 L40 620" p={xo} len={1300} w={16} />
          </div>
        </Frame>
        <Frame at={35.12} w={420} h={746} tilt={-16} label="4 NOT" lc="#FFD54A">
          <LivePhoto dir={DIR} name="galata" W={420} H={746} RW={360} RH={640} zz={1.08} cx={0.5} cy={0.52} px={Math.sin(T * 0.9)} py={Math.cos(T * 0.6) * 0.5} amp={0.05} focus={0.42} water={1} t={T} filter="saturate(1.1)" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, #ffb24a66 0%, transparent 60%)", mixBlendMode: "soft-light" }} />
        </Frame>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 250 }}>
        <Cloth at={36.4} out={38.0} size={92} words={[{ t: "FARK", at: 36.46 }, { t: "=", at: 36.6 }, { t: "4 NOT", at: 36.72, hl: true }]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// F (38.25–43.8): «Bu notların hepsi sistemde» + اكتب «sistem» بالتعليقات + الشعار
const SceneF: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const fly = (i: number) => pr(t, 38.9 + i * 0.1, 39.5 + i * 0.1, Easing.in(Easing.cubic));
  const logo = punch(f, 42.45, 8);
  const reply = punch(f, 41.75, 5);
  const notes = ["Derinlik", "Hayat", "Işık", "Büyük an"];
  return (
    <AbsoluteFill>
      <Stage glow={1} />
      {t < 42.4 && (
        <>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
            <Punch at={38.4} out={42.3} from={8}>
              <div style={{ width: 640, padding: "46px 40px", borderRadius: 36, background: "linear-gradient(160deg,#1e1e1e,#0c0c0c)", border: `5px solid ${C.fr0}`, boxShadow: "0 40px 90px #000, 0 0 80px #E0000033", textAlign: "center" }}>
                <div style={{ ...F, fontWeight: 700, fontSize: 40, color: "#ffffff99", letterSpacing: 4 }}>YouTube Okulu</div>
                <div style={{ ...F, fontWeight: 700, fontSize: 96, color: "#fff", lineHeight: 1.05 }}>SİSTEM</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 22 }}>
                  {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 70, height: 70, borderRadius: "50%", background: fly(i) > 0.98 ? C.red : "#333", ...F, fontWeight: 700, fontSize: 40, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>)}
                </div>
              </div>
            </Punch>
          </AbsoluteFill>
          {notes.map((n, i) => {
            const k = fly(i);
            if (t < 38.5 || k >= 1) return null;
            const x0 = 120 + i * 240, y0 = 1250 + (i % 2) * 90;
            const x1 = 540 - 126 + i * 84, y1 = 700;
            return <div key={i} style={{ position: "absolute", left: interpolate(k, [0, 1], [x0, x1]), top: interpolate(k, [0, 1], [y0, y1]), transform: `translate(-50%,-50%) scale(${1 - k * 0.6}) rotate(${(1 - k) * (i % 2 ? 8 : -8)}deg)`,
              ...H, fontSize: 56, color: "#fff", background: C.red, padding: "6px 22px", borderRadius: 14, whiteSpace: "nowrap", opacity: pr(t, 38.5, 38.7) }}>{n}</div>;
          })}
          <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 470 }}>
            <Punch at={40.3} out={42.3} from={5}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
                <div style={{ ...F, fontWeight: 600, fontSize: 46, color: "#ffffffcc" }}>Yorumlara yaz:</div>
                <InputBar t="sistem" at={40.8} send={41.35} w={760} dark scale={1.35} />
              </div>
            </Punch>
          </AbsoluteFill>
          {f >= s(41.75) && (
            <div style={{ position: "absolute", right: 110, bottom: 300, transform: `scale(${reply.sc})`, opacity: reply.op, transformOrigin: "right bottom" }}>
              <div style={{ ...F, fontWeight: 600, fontSize: 40, color: "#fff", background: "#2a2a2a", padding: "18px 30px", borderRadius: "30px 30px 6px 30px", border: `3px solid ${C.fr0}` }}>Link DM'de</div>
            </div>
          )}
        </>
      )}
      {f >= s(42.45) && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 18 }}>
          <div style={{ transform: `scale(${logo.sc})`, opacity: logo.op, filter: logo.bl > 0.05 ? `blur(${logo.bl}px)` : undefined, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 150, height: 106, borderRadius: 30, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 50px #E0000055" }}>
              <svg width="56" height="56" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
            </div>
            <div style={{ ...F, fontWeight: 700, fontSize: 100, color: "#fff" }}>YouTube Okulu</div>
          </div>
          <div style={{ ...F, fontWeight: 500, fontSize: 40, color: "#ffffff99", opacity: pr(t, 42.8, 43.1) }}>Araç değil, yönetmenlik.</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r01/voice.wav")} />
      {t < 4.25 && <SceneA />}
      {t >= 4.15 && t < 10.75 && <SceneB />}
      {t >= 10.7 && t < 12.8 && <SceneC />}
      {t >= 12.75 && t < 33.9 && <SceneD />}
      {t >= 33.85 && t < 38.3 && <SceneE />}
      {t >= 38.25 && <SceneF />}
      <SFX at={32.86} src="thud.wav" vol={0.2} />
      <SFX at={42.45} src="logo.wav" vol={0.14} />
      {/* شريط التقدّم */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(f / (REEL_SECONDS * FPS)) * 100}%`, background: C.red }} />
    </AbsoluteFill>
  );
};
