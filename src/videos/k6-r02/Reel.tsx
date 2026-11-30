// YouTube Okulu · الريل الأول «Kapadokya» (2026-11-29). على طريقة خام 09:
// المشهد الكامل ← «بشيل أربع أشياء» واحد ورا التاني ← اللي بيطلع بسطر واحد ← «رجّعهم كلهم» ← الدعوة.
// المشهد كله مبني بالكود (Remotion)، بلا ولا صورة.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, H, FPS, s, SFX, InputBar } from "../k6-demo/Kit";
import { C, Grain, Punch, Cloth, Frame, Impact, punch, shrinkOut } from "../k6-r01/Fx";
import { Scene, Q } from "./Kapadokya";

export const REEL2_SECONDS = 29.6;
const W = 1080, HH = 1920;
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / (b - a), 0, 1));

// متى بينشال كل عنصر (عالكلمة + نص ثانية)، ومتى بيرجع كلشي
const OFF = { sun: 4.45, fire: 8.2, sky: 11.3, balloons: 14.55 };
const BACK = 19.68;
const LABELS: { k: keyof typeof OFF; t: string; at: number }[] = [
  { k: "sun", t: "IŞIK", at: 3.85 }, { k: "fire", t: "ATEŞ", at: 7.55 }, { k: "sky", t: "GÖKYÜZÜ", at: 10.7 }, { k: "balloons", t: "DERİNLİK", at: 13.95 },
];
const qAt = (t: number): Q => {
  const off = (a: number) => 1 - pr(t, a, a + 0.4);
  const back = pr(t, BACK - 0.05, BACK + 0.35, Easing.out(Easing.cubic));
  return { sun: Math.max(off(OFF.sun), back), fire: Math.max(off(OFF.fire), back), sky: Math.max(off(OFF.sky), back), balloons: Math.max(off(OFF.balloons), back) };
};

const Bg: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2B2B2B 0%, #121212 55%, #030303 100%)" }} />;

// قائمة الأربع أشياء: بتنشطب وقت ما تنشال، وبتصير ✓ لما ترجع
const Checklist: React.FC<{ t: number; f: number }> = ({ t, f }) => (
  <div style={{ position: "absolute", left: 60, top: 400, display: "flex", flexDirection: "column", gap: 18 }}>
    {LABELS.map((l, i) => {
      if (t < l.at) return null;
      const p = punch(f, l.at, 5);
      const st = pr(t, OFF[l.k] - 0.05, OFF[l.k] + 0.25, Easing.out(Easing.cubic)) * (1 - pr(t, BACK, BACK + 0.25));
      const ok = t >= BACK;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, transform: `scale(${p.sc})`, transformOrigin: "left center", opacity: p.op }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: ok ? "#fff" : C.red, color: ok ? C.red : "#fff", ...F, fontWeight: 700, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px #0008" }}>{ok ? "✓" : i + 1}</div>
          <div style={{ position: "relative", ...F, fontWeight: 700, fontSize: 60, color: "#fff", textShadow: "0 4px 18px #000, 0 2px 0 #000" }}>
            {l.t}
            <div style={{ position: "absolute", left: -8, right: -8, top: "48%", height: 10, background: C.red, borderRadius: 5, transform: `scaleX(${st}) rotate(-3deg)`, transformOrigin: "left", boxShadow: "0 2px 8px #000a" }} />
          </div>
        </div>
      );
    })}
  </div>
);

export const Reel2: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const q = qAt(t);
  const full = t < 20.75;
  // الكاميرا بتقرّب شوي شوي طول المشهد
  const zoom = interpolate(t, [0, 20.6], [1.0, 1.08]);
  const toCard = pr(t, 20.45, 20.75, Easing.in(Easing.cubic));
  const flat = pr(t, 16.9, 17.3) * (1 - pr(t, BACK - 0.05, BACK + 0.2));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("audio/k6-r02/voice.wav")} />
      <Bg />

      {full && (
        <AbsoluteFill style={{ transform: `scale(${zoom * (1 - toCard * 0.35)})`, opacity: 1 - toCard }}>
          <Scene q={q} t={t} w={W} h={HH} />
          <AbsoluteFill style={{ background: "#000", opacity: flat * 0.08 }} />
          <Grain o={0.05} />
          {/* الهوك */}
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
            <Punch at={0.0} out={3.75} from={8} br={0.03}>
              <div style={{ ...F, fontWeight: 700, fontSize: 92, color: "#fff", textAlign: "center", lineHeight: 1.08, textShadow: "0 6px 30px #000, 0 3px 0 #000" }}>Videon neden<br />böyle çıkmıyor?</div>
            </Punch>
          </AbsoluteFill>
          {t >= 3.5 && <Checklist t={t} f={f} />}
          {/* «İşte tek satırla çıkan bu» */}
          {t >= 16.95 && t < BACK && (
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
              <Punch at={16.95} out={BACK - 0.2} from={7}>
                <div style={{ ...F, fontWeight: 700, fontSize: 120, color: "#fff", background: C.red, padding: "6px 40px", borderRadius: 18, border: "7px solid #fff", transform: "rotate(-5deg)", boxShadow: "0 30px 60px #000a" }}>TEK SATIR</div>
              </Punch>
            </AbsoluteFill>
          )}
          {/* «Şimdi hepsini geri getir» */}
          {t >= 18.75 && t < BACK + 0.9 && (
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 330 }}>
              <Punch at={18.75} out={BACK + 0.6} from={6}><div style={{ ...F, fontWeight: 700, fontSize: 80, color: "#fff", textShadow: "0 6px 26px #000" }}>Hepsini geri getir</div></Punch>
            </AbsoluteFill>
          )}
          <Impact at={BACK} x={540} y={900} scale={1.2} />
        </AbsoluteFill>
      )}

      {/* المقارنة: نفس Claude، أربع جمل */}
      {t >= 20.6 && t < 23.75 && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 110, paddingTop: 40, transform: `scale(${shrinkOut(f, 23.45)})` }}>
          <Frame at={20.72} w={760} h={570} tilt={-6} label="TEK SATIR" lc="#bbb">
            <Scene q={{ sun: 0, fire: 0, sky: 0, balloons: 0 }} t={t} w={760} h={570} />
          </Frame>
          <Frame at={20.84} w={760} h={570} tilt={6} label="4 CÜMLE" lc="#FFD54A">
            <Scene q={{ sun: 1, fire: 1, sky: 1, balloons: 1 }} t={t} w={760} h={570} />
          </Frame>
          <div style={{ position: "absolute", top: 90 }}>
            <Cloth at={20.65} out={23.4} size={84} words={[{ t: "AYNI", at: 20.7 }, { t: "CLAUDE", at: 20.95 }]} />
          </div>
          <div style={{ position: "absolute", bottom: 70 }}>
            <Cloth at={22.5} out={23.4} size={96} words={[{ t: "FARK", at: 22.58 }, { t: "BU", at: 22.76, hl: true }]} />
          </div>
        </AbsoluteFill>
      )}

      {/* الدعوة */}
      {t >= 23.6 && t < 28.0 && (
        <AbsoluteFill>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 380 }}>
            <Punch at={23.62} out={27.8} from={8}>
              <div style={{ width: 700, padding: "50px 40px", borderRadius: 36, background: "linear-gradient(160deg,#1e1e1e,#0c0c0c)", border: `5px solid ${C.fr0}`, boxShadow: "0 40px 90px #000", textAlign: "center" }}>
                <div style={{ ...F, fontWeight: 700, fontSize: 40, color: "#ffffff99", letterSpacing: 4 }}>YouTube Okulu</div>
                <div style={{ ...F, fontWeight: 700, fontSize: 110, color: "#fff", lineHeight: 1.05 }}>SİSTEM</div>
                <div style={{ ...H, fontSize: 52, color: "#ff5a4e", marginTop: 10 }}>yöntemin tamamı</div>
              </div>
            </Punch>
          </AbsoluteFill>
          <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520 }}>
            <Punch at={25.5} out={27.8} from={5}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
                <div style={{ ...F, fontWeight: 600, fontSize: 48, color: "#ffffffcc" }}>Yorumlara yaz:</div>
                <InputBar t="sistem" at={25.9} send={26.45} w={760} dark scale={1.35} />
              </div>
            </Punch>
          </AbsoluteFill>
          {f >= s(26.95) && (() => { const r = punch(f, 26.95, 4); return (
            <div style={{ position: "absolute", right: 120, bottom: 360, transform: `scale(${r.sc * shrinkOut(f, 27.8)})`, opacity: r.op, transformOrigin: "right bottom" }}>
              <div style={{ ...F, fontWeight: 600, fontSize: 44, color: "#fff", background: "#2a2a2a", padding: "18px 32px", borderRadius: "30px 30px 6px 30px", border: `3px solid ${C.fr0}` }}>Link DM'de</div>
            </div>); })()}
        </AbsoluteFill>
      )}
      {t >= 27.95 && (() => { const p = punch(f, 28.0, 8); return (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ transform: `scale(${p.sc})`, opacity: p.op, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 150, height: 106, borderRadius: 30, background: C.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="56" height="56" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
            </div>
            <div style={{ ...F, fontWeight: 700, fontSize: 100, color: "#fff" }}>YouTube Okulu</div>
          </div>
        </AbsoluteFill>); })()}

      <SFX at={BACK} src="hit.wav" vol={0.16} />
    </AbsoluteFill>
  );
};
