// YouTube Okulu · عدّة ريلز المليون (2026-12-02): أدوات تقنية بس (توقيت كلمات، سطور، كشف الكود، الدعوة، ملمس زيتي).
// كل ريل إله مشهده الخاص. هالملف ما فيه ولا مشهد.
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { F, H, FPS, RED, INK } from "./k6-demo/Kit";

export { F, H, FPS, RED, INK };
export type Wd = { text: string; start: number; end: number };

export const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const pr = (t: number, a: number, b: number, e: (x: number) => number = Easing.inOut(Easing.cubic)) => e(cl((t - a) / Math.max(0.001, b - a), 0, 1));
export const outC = Easing.out(Easing.cubic);
export const io = Easing.inOut(Easing.cubic);
const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const lerpC = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], k))).join(",")})`;
};

// توقيت من الكلمات (تطبيع تركي)
export const timer = (WS: Wd[]) => {
  const norm = (x: string) => x.toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâ0-9]/g, "").replace(/â/g, "a");
  const find = (k: string, n = 1) => {
    let c = 0;
    for (const w of WS) if (norm(w.text).startsWith(norm(k)) && ++c === n) return w;
    throw new Error("word not found: " + k + " #" + n);
  };
  return { T: (k: string, n = 1) => find(k, n).start, E: (k: string, n = 1) => find(k, n).end, END: WS[WS.length - 1].end };
};

// سطر كبير فوق (منطقة آمنة y 290+): كلمة بالأحمر
export type Cap = { at: number; out: number; parts: [string, boolean?][]; y?: number; size?: number };
export const Captions: React.FC<{ t: number; caps: Cap[] }> = ({ t, caps }) => {
  const c = caps.find((x) => t >= x.at && t < x.out + 0.12);
  if (!c) return null;
  const k = (t - c.at) * FPS;
  const o = 1 - pr(t, c.out, c.out + 0.12);
  return (
    <div style={{ position: "absolute", left: 70, right: 140, top: c.y ?? 300, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, opacity: o }}>
      {c.parts.map(([w, hl], i) => {
        const kk = k - i * 3;
        const sc = interpolate(kk, [0, 4, 7], [1.45, 0.96, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: outC });
        return (
          <span key={i} style={{ ...F, fontWeight: 700, fontSize: c.size ?? 70, lineHeight: 1.12, color: "#fff", padding: hl ? "2px 22px 6px" : 0, background: hl ? RED : "transparent",
            borderRadius: 12, transform: `scale(${sc}) rotate(${hl ? -2 : 0}deg)`, opacity: kk < 0 ? 0 : 1, display: "inline-block", whiteSpace: "nowrap",
            textShadow: hl ? "none" : "0 4px 24px #000e, 0 2px 0 #000", boxShadow: hl ? "0 10px 30px #0007" : undefined }}>{w}</span>
        );
      })}
    </div>
  );
};

// «Hepsi kod»: الكود الحقيقي للمشهد بينمرّر، وخط ضو بيمسح ويرجّع المشهد
export const CodeReveal: React.FC<{ t: number; from: number; scanAt: number; lines: string[] }> = ({ t, from, scanAt, lines }) => {
  if (t < from - 0.2 || t > scanAt + 0.8) return null;
  const scan = pr(t, scanAt - 0.1, scanAt + 0.6, Easing.inOut(Easing.quad));
  const o = pr(t, from - 0.15, from + 0.1);
  return (
    <AbsoluteFill style={{ opacity: o, clipPath: `inset(${scan * 1920}px 0 0 0)` }}>
      <AbsoluteFill style={{ background: "#0d1117" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 260 - (t - from) * 150 }}>
        {Array.from({ length: 5 }).flatMap((_, r) => lines.map((c, i) => (
          <div key={`${r}${i}`} style={{ fontFamily: "Consolas, 'Courier New', monospace", fontSize: 34, lineHeight: "62px", color: i % 3 === 0 ? "#ff7b72" : i % 3 === 1 ? "#79c0ff" : "#e6edf3", whiteSpace: "nowrap" }}>{c}</div>
        )))}
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(#0d1117 0%, #0d1117f0 24%, #0d111700 34%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, background: "#fff", boxShadow: "0 0 40px 10px #ffb060" }} />
    </AbsoluteFill>
  );
};

// الدعوة فوق المشهد الحي: «X birine gönder» + بطاقة البروفايل + نقرة عالرابط
export const Cta: React.FC<{ t: number; gon: number; who: number; bu: number; link: number; end: number; line1: string; line2: string; sub: string }> = ({ t, gon, who, bu, link, end, line1, line2, sub }) => {
  if (t < gon - 0.1 || t > end + 0.05) return null;
  const l1 = pr(t, gon + 0.05, gon + 0.35, outC), l2 = pr(t, who - 0.05, who + 0.2, outC);
  const box = pr(t, bu - 0.1, bu + 0.25, outC);
  const hl = pr(t, link, link + 0.2, outC);
  const tap = cl((t - link - 0.3) / 0.6, 0, 1);
  const up = pr(t, bu - 0.15, bu + 0.2);
  const fade = 1 - pr(t, end - 0.1, end + 0.05);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <AbsoluteFill style={{ background: "linear-gradient(#000b 0%, #0000 42%)" }} />
      <div style={{ position: "absolute", left: 70, right: 140, top: 300 - up * 10, textAlign: "center", transform: `scale(${1 - up * 0.22})`, transformOrigin: "50% 0%" }}>
        <div style={{ ...F, fontWeight: 700, fontSize: 68, color: "#fff", textShadow: "0 6px 30px #000", opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>{line1}</div>
        <div style={{ marginTop: 8, opacity: l2, transform: `scale(${0.8 + 0.2 * l2})` }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 68, color: "#fff", background: RED, padding: "0 22px 6px", borderRadius: 12, display: "inline-block", transform: "rotate(-2deg)" }}>{line2}</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", opacity: box, transform: `translateY(${(1 - box) * 50}px) scale(${0.9 + 0.1 * box})` }}>
        <div style={{ width: 760, background: "#fff", borderRadius: 34, padding: "24px 30px", boxShadow: "0 24px 60px #000c", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: RED, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 0 5px #fff, 0 0 0 9px ${RED}`, flexShrink: 0 }}>
              <svg width="38" height="38" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>
            </div>
            <div>
              <div style={{ ...F, fontWeight: 700, fontSize: 42, color: INK }}>YouTube Okulu</div>
              <div style={{ ...F, fontWeight: 500, fontSize: 29, color: "#555" }}>{sub}</div>
            </div>
          </div>
          <div style={{ position: "relative", alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 40,
            background: hl > 0.5 ? RED : "#f1f1f1", color: hl > 0.5 ? "#fff" : INK, transform: `scale(${1 + Math.sin(hl * Math.PI) * 0.12})` }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>
            <span style={{ ...F, fontWeight: 700, fontSize: 40 }}>Profildeki link</span>
            {tap > 0 && tap < 1 ? <div style={{ position: "absolute", left: "70%", top: "50%", width: 40 + tap * 120, height: 40 + tap * 120, marginLeft: -(20 + tap * 60), marginTop: -(20 + tap * 60), borderRadius: "50%", border: "6px solid #fff", opacity: 1 - tap }} /> : null}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ملمس لوحة زيتية فوق أي مشهد (قماش + ضربات فرشاة + فينييت)
export const Canvas: React.FC<{ id: string; vignette?: number }> = ({ id, vignette = 0.55 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.22 }}>
      <filter id={`cv${id}`}><feTurbulence type="fractalNoise" baseFrequency="0.55 0.9" numOctaves="2" seed="5" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1080} height={1920} filter={`url(#cv${id})`} />
    </svg>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", opacity: 0.35 }}>
      <filter id={`br${id}`}><feTurbulence type="fractalNoise" baseFrequency="0.004 0.045" numOctaves="3" seed="9" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1080} height={1920} filter={`url(#br${id})`} />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 48%, #0000 55%, rgba(0,0,0,${vignette}) 100%)` }} />
  </AbsoluteFill>
);

// عدّاد (مثلاً 3/10) فوق
export const Counter: React.FC<{ n: number; of: number; t: number; at: number; label?: string }> = ({ n, of, t, at, label }) => {
  const bump = Math.sin(pr(t, at, at + 0.25, (x) => x) * Math.PI);
  return (
    <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ ...F, fontWeight: 700, fontSize: 46, color: "#fff", background: "#111d", padding: "8px 30px 10px", borderRadius: 40, display: "flex", gap: 16, alignItems: "center", transform: `scale(${1 + bump * 0.18})`, boxShadow: "0 10px 30px #0008" }}>
        {label ? <span>{label}</span> : null}
        <span style={{ color: "#fff", background: RED, borderRadius: 30, padding: "0 18px 2px" }}>{n}/{of}</span>
      </div>
    </div>
  );
};
