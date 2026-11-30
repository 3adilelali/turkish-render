// YouTube Okulu · عينة يوتيوب سريعة (2026-11-29): «Kanalın küçükse, bu üç şeyi bugün değiştir»
// كل حركات يوتيوب سكول من الدراسة: Delip Geç، Nefes، Kumaş Şerit، Çerçeve كتاب مفتوح، أرقام لمّاعة، انتقال نار، سكتة + ضربة.
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, FPS, s, clamp, SFX, Thumb, Typed } from "../k6-demo/Kit";
import { C, Stage, Punch, Cloth, Frame, Impact, punch, shrinkOut } from "./Fx";

export const YT_SECONDS = 16.6;
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / (b - a), 0, 1));

const Ball: React.FC<{ n: string | number; size: number; on?: boolean }> = ({ n, size, on = true }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: on ? "radial-gradient(circle at 35% 28%,#ff6a5e 0%,#E00000 50%,#7d0a05 100%)" : "radial-gradient(circle at 35% 28%,#555 0%,#2a2a2a 70%)",
    boxShadow: "0 22px 40px #000c, inset 0 -8px 0 #0005, inset 0 6px 0 #ffffff44", display: "flex", alignItems: "center", justifyContent: "center", ...F, fontWeight: 700, fontSize: size * 0.58, color: "#fff", textShadow: "0 6px 0 #0006" }}>{n}</div>
);

// انتقال النار
const Fire: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const k = f - s(at);
  if (k < 0 || k > 16) return null;
  const g = interpolate(k, [0, 7, 16], [0, 1, 1.6], clamp);
  const o = interpolate(k, [0, 5, 9, 16], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + random("fa" + i);
        const r = 900 * g * (0.6 + random("fr" + i) * 0.6);
        return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * r * 0.5 - r * 0.5, top: 540 + Math.sin(a) * r * 0.3 - r * 0.5, width: r, height: r, borderRadius: "50%",
          background: "radial-gradient(circle, #fff6c8 0%, #ffb02e 30%, #ff3d00 55%, #a3120b00 75%)", filter: "blur(18px)", mixBlendMode: "screen" }} />;
      })}
      <AbsoluteFill style={{ background: "radial-gradient(circle, #fff3c4 0%, #ff7a1a 40%, #E00000 70%, #300 100%)", opacity: interpolate(k, [3, 7, 11], [0, 0.95, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// صندوق كلمة مفتاحية أحمر ورا الكلمة
const KeyBox: React.FC<{ t: string; at: number; size: number }> = ({ t, at, size }) => {
  const f = useCurrentFrame();
  const k = cl((f - s(at)) / 6, 0, 1);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `0 ${size * 0.12}px` }}>
      <span style={{ position: "absolute", inset: `${size * 0.06}px 0 ${size * 0.02}px 0`, background: C.red, borderRadius: 10, transform: `scaleX(${k}) rotate(-2deg)`, transformOrigin: "left", boxShadow: "0 14px 30px #E0000055" }} />
      <span style={{ position: "relative" }}>{t}</span>
    </span>
  );
};

const LONG = "Yapay Zeka ile YouTube Kanalı Nasıl Açılır? Adım Adım Rehber 2026";
const SHORT = "Küçük Kanal Neden Büyümez?";

export const Yt: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Stage glow={0.35} />
      <Audio src={staticFile("audio/k6-demo2b/voice.wav")} />

      {/* 0: «Kanalın küçükse, bu üç şeyi bugün değiştir» */}
      {t < 3.3 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 50, paddingBottom: 60 }}>
          <Punch at={0.0} out={3.1} from={9}>
            <div style={{ ...F, fontWeight: 700, fontSize: 150, color: "#fff", whiteSpace: "nowrap", textShadow: "0 12px 30px #000" }}>KANALIN <KeyBox t="KÜÇÜKSE" at={0.56} size={150} /></div>
          </Punch>
          <div style={{ display: "flex", gap: 34, transform: `scale(${shrinkOut(f, 3.1)})` }}>
            {[1, 2, 3].map((n, i) => { const p = punch(f, 1.5 + i * 0.08, 8); return <div key={n} style={{ transform: `scale(${p.sc})`, opacity: p.op, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined }}><Ball n={n} size={170} /></div>; })}
          </div>
          <Cloth at={1.78} out={3.1} size={88} words={[{ t: "BUGÜN", at: 1.86 }, { t: "DEĞİŞTİR", at: 2.18, hl: true }]} />
        </AbsoluteFill>
      )}

      {/* 1: الغلاف = إحساس واحد. كرتين كتاب مفتوح */}
      {t >= 3.2 && t < 5.95 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 80, top: 70 }}><Punch at={3.3} out={5.75} from={9}><Ball n={1} size={150} /></Punch></div>
          <AbsoluteFill style={{ alignItems: "flex-end", paddingTop: 90, paddingRight: 120 }}>
            <Cloth at={3.82} out={5.75} size={80} words={[{ t: "KAPAK:", at: 3.88 }, { t: "TEK", at: 4.34 }, { t: "DUYGU", at: 4.74, hl: true }]} />
          </AbsoluteFill>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 70, paddingTop: 170, transform: `scale(${shrinkOut(f, 5.75)})` }}>
            <Frame at={3.42} w={700} h={394} tilt={14} label="ÖNCE" lc="#bbb">
              <Thumb w={700} n1={0} n2={0} n3={0} n4={0} strike={pr(t, 5.25, 5.6)} />
            </Frame>
            <Frame at={3.72} w={700} h={394} tilt={-14} label="SONRA" lc="#FFD54A">
              <Thumb w={700} n1={pr(t, 4.25, 4.55)} n2={pr(t, 4.65, 4.95)} n3={pr(t, 4.9, 5.2)} n4={pr(t, 5.15, 5.45)} />
            </Frame>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* 2: العنوان ما بيتعدّى 60 حرف */}
      {t >= 5.9 && t < 8.95 && (() => {
        const n = Math.floor(cl((t - 6.4) / 1.1, 0, 1) * LONG.length);
        const swap = t >= 8.05;
        const cnt = swap ? Math.floor(cl((t - 8.05) / 0.45, 0, 1) * SHORT.length) : n;
        const over = !swap && cnt > 60;
        const st = pr(t, 7.86, 8.04);
        const p60 = punch(f, 6.84, 8);
        return (
          <AbsoluteFill style={{ transform: `scale(${shrinkOut(f, 8.7)})` }}>
            <div style={{ position: "absolute", left: 80, top: 70 }}><Punch at={5.95} out={8.7} from={9}><Ball n={2} size={150} /></Punch></div>
            <div style={{ position: "absolute", right: 140, top: 90, transform: `scale(${p60.sc})`, opacity: p60.op, filter: p60.bl > 0.05 ? `blur(${p60.bl}px)` : undefined, display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ ...F, fontWeight: 600, fontSize: 52, color: "#ffffffcc" }}>MAX</div>
              <Ball n={60} size={190} />
            </div>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
              <Punch at={6.0} from={5} br={0.03}>
                <div style={{ width: 1500, padding: "44px 56px", borderRadius: 28, background: "#161616", border: `4px solid ${over ? C.red : "#333"}`, boxShadow: "0 40px 90px #000" }}>
                  <div style={{ ...F, fontWeight: 600, fontSize: 34, color: "#888", marginBottom: 18 }}>Başlık</div>
                  <div style={{ position: "relative", ...F, fontWeight: 700, fontSize: 64, color: "#fff", lineHeight: 1.2, minHeight: 160 }}>
                    {!swap ? (
                      <>
                        <span>{LONG.slice(0, Math.min(n, 60))}</span><span style={{ color: C.red, background: "#E0000033" }}>{LONG.slice(60, n)}</span>
                        {st > 0 && <div style={{ position: "absolute", left: -10, right: -10, top: "45%", height: 12, background: C.red, transform: `scaleX(${st}) rotate(-1.5deg)`, transformOrigin: "left", borderRadius: 6 }} />}
                      </>
                    ) : <Typed t={SHORT} at={8.05} cps={60} />}
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
                    <div style={{ ...F, fontWeight: 700, fontSize: 52, color: over ? "#fff" : swap ? "#7CFFB2" : "#fff", background: over ? C.red : "#262626", padding: "8px 26px", borderRadius: 14, transform: `scale(${over ? 1 + 0.05 * Math.sin(f / 2) : 1})` }}>{cnt} / 60</div>
                  </div>
                </div>
              </Punch>
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })()}
      <Fire at={8.62} />

      {/* 3: أول 30 ث: «söz ver… ve hemen tut» مع سكتة وضربة */}
      {t >= 8.9 && t < 13.0 && (() => {
        const head = interpolate(t, [9.7, 10.9, 12.08, 12.8], [0, 4.2, 8, 9.5], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const X0 = 260, X1 = 1660, px = (sec: number) => X0 + (sec / 30) * (X1 - X0);
        const dim = pr(t, 11.25, 11.75) * (1 - pr(t, 12.0, 12.12));
        const pz = punch(f, 10.76, 6), pt = punch(f, 12.06, 9);
        return (
          <AbsoluteFill style={{ transform: `scale(${shrinkOut(f, 12.78)})` }}>
            <div style={{ position: "absolute", left: 80, top: 70 }}><Punch at={8.95} out={12.78} from={9}><Ball n={3} size={150} /></Punch></div>
            <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}>
              <Punch at={9.05} out={12.78} from={6}><div style={{ ...F, fontWeight: 700, fontSize: 104, color: "#fff" }}>İLK <KeyBox t="30 SANİYE" at={9.86} size={104} /></div></Punch>
            </AbsoluteFill>
            <AbsoluteFill style={{ background: "#000", opacity: dim * 0.55 }} />
            {/* الخط الزمني */}
            <div style={{ position: "absolute", left: X0, width: X1 - X0, top: 640, height: 26, borderRadius: 13, background: "#2a2a2a", opacity: pr(t, 9.15, 9.4), boxShadow: "inset 0 4px 10px #000" }}>
              <div style={{ width: `${(head / 30) * 100}%`, height: "100%", borderRadius: 13, background: `linear-gradient(90deg, ${C.fr1}, ${C.fr0})` }} />
            </div>
            {[0, 10, 20, 30].map((sec) => <div key={sec} style={{ position: "absolute", left: px(sec) - 40, width: 80, textAlign: "center", top: 690, ...F, fontWeight: 600, fontSize: 32, color: "#777", opacity: pr(t, 9.15, 9.4) }}>{sec}s</div>)}
            <div style={{ position: "absolute", left: px(head) - 22, top: 631, width: 44, height: 44, borderRadius: "50%", background: "#fff", boxShadow: "0 0 30px #fff8", opacity: pr(t, 9.15, 9.4) }} />
            {/* دبوس «SÖZ» */}
            {f >= s(10.76) && <div style={{ position: "absolute", left: px(4) , top: 470, transform: `translateX(-50%) scale(${pz.sc})`, opacity: pz.op, transformOrigin: "bottom center" }}>
              <div style={{ ...F, fontWeight: 700, fontSize: 72, color: "#fff", background: "#262626", border: "5px solid #fff", padding: "6px 30px", borderRadius: 18 }}>SÖZ</div>
              <div style={{ width: 6, height: 60, background: "#fff", margin: "0 auto" }} />
            </div>}
            {/* دبوس «TUT» عالضربة */}
            {f >= s(12.06) && <div style={{ position: "absolute", left: px(8), top: 760, transform: `translateX(-50%) scale(${pt.sc})`, opacity: pt.op, filter: pt.bl > 0.05 ? `blur(${pt.bl}px)` : undefined, transformOrigin: "top center" }}>
              <div style={{ width: 6, height: 60, background: C.red, margin: "0 auto" }} />
              <div style={{ ...F, fontWeight: 700, fontSize: 96, color: "#fff", background: C.red, border: "6px solid #fff", padding: "6px 40px", borderRadius: 20, boxShadow: "0 0 60px #E00000aa" }}>TUT ✓</div>
            </div>}
            {dim > 0.3 && <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", ...F, fontWeight: 600, fontSize: 34, letterSpacing: 16, color: "#fff", opacity: dim * 0.7 }}>...</div>}
            <Impact at={12.08} x={px(8)} y={700} scale={0.9} />
          </AbsoluteFill>
        );
      })()}

      {/* 4: «Fark araçta değil, yönetmenlikte» */}
      {t >= 12.85 && t < 15.0 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40 }}>
          <Cloth at={12.9} out={14.8} size={100} words={[{ t: "FARK", at: 12.98 }, { t: "ARAÇTA", at: 13.12 }, { t: "DEĞİL", at: 13.62 }]} strike={{ i: 1, at: 13.42 }} />
          <Punch at={14.22} out={14.8} from={10}><div style={{ ...F, fontWeight: 700, fontSize: 150, color: "#fff" }}><KeyBox t="YÖNETMENLİKTE" at={14.26} size={150} /></div></Punch>
        </AbsoluteFill>
      )}

      {/* 5: الشعار */}
      {t >= 14.9 && (() => {
        const p = punch(f, 14.95, 9);
        return (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 26 }}>
            <div style={{ transform: `scale(${p.sc})`, opacity: p.op, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined, display: "flex", alignItems: "center", gap: 34 }}>
              <div style={{ width: 190, height: 134, borderRadius: 38, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 60px #E0000066" }}>
                <svg width="70" height="70" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
              </div>
              <div style={{ ...F, fontWeight: 700, fontSize: 130, color: "#fff" }}>YouTube Okulu</div>
            </div>
          </AbsoluteFill>
        );
      })()}

      <SFX at={12.08} src="hit.wav" vol={0.16} />
    </AbsoluteFill>
  );
};
