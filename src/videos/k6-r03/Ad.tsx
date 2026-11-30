// ريل-03 · الإعلان نفسه (سميت حقيقي مقصوص + كومة سميت حقيقية مضبّبة)، مبني بطبقات بتنضاف ملاحظة ملاحظة:
// cheap = النسخة الرخيصة «بسطر واحد»، light = ضو الصبح + الوهج، steam = البخار، sesame = السمسم النازل، rhythm = الكلمات عالضربة.
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, Easing } from "remotion";
import { noise2D } from "@remotion/noise";
import { F, FPS } from "../k6-demo/Kit";

export type Layers = { cheap: number; light: number; steam: number; sesame: number; rhythm: number };
export type Word = { t: string; at: number };

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const IMG = (n: string) => staticFile("img/k6-r03/" + n);
export const SIMIT_Y = 790;

// ضربة الكلمة: بتدخل كبيرة وبتقعد، وبتطلع لما تيجي اللي بعدها
const wordState = (t: number, words: Word[]) => {
  let i = -1;
  for (let k = 0; k < words.length; k++) if (t >= words[k].at) i = k;
  if (i < 0) return null;
  const k = (t - words[i].at) * FPS;
  const sc = interpolate(k, [0, 4, 7, 10], [1.9, 0.94, 1.03, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return { w: words[i], sc, op: interpolate(k, [0, 2], [0.2, 1], { extrapolateRight: "clamp" }), k };
};

const Steam: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  if (o <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => {
        const per = 2.6 + random("sp" + i) * 1.4;
        const ph = ((t + random("sf" + i) * per) % per) / per;
        const x0 = 330 + random("sx" + i) * 420;
        const y = SIMIT_Y - 120 - ph * 620;
        const x = x0 + noise2D("st" + i, ph * 1.6, t * 0.3) * 90;
        const sz = 120 + ph * 260;
        const a = Math.sin(ph * Math.PI) * 0.55 * o;
        return <div key={i} style={{ position: "absolute", left: x - sz / 2, top: y - sz / 2, width: sz, height: sz * 1.4, borderRadius: "50%",
          background: "radial-gradient(ellipse at center, #ffffffcc 0%, #ffffff55 35%, #ffffff00 70%)", filter: "blur(22px)", opacity: a, mixBlendMode: "screen" }} />;
      })}
    </>
  );
};

const Sesame: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  if (o <= 0.01) return null;
  return (
    <>
      {Array.from({ length: 80 }).map((_, i) => {
        const near = random("sn" + i) > 0.88; // قريبة من الكاميرا: أكبر وأسرع ومضبّبة
        const per = near ? 1.6 + random("sd" + i) * 0.6 : 2.4 + random("sd" + i) * 1.6;
        const ph = ((t + random("so" + i) * per) % per) / per;
        const x = random("sx" + i) * 1080 + noise2D("sw" + i, ph, 0) * 40;
        const y = -60 + ph * 2040;
        const w = near ? 22 : 11 + random("sz" + i) * 5;
        const rot = random("sr" + i) * 360 + t * (near ? 260 : 120) * (random("sq" + i) > 0.5 ? 1 : -1);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.55, borderRadius: "50%",
          background: "radial-gradient(ellipse at 40% 35%, #f7e6bf 0%, #d9b277 55%, #9a6c34 100%)",
          transform: `rotate(${rot}deg) scaleY(${near ? 1.8 : 1})`, filter: near ? "blur(2.5px)" : undefined, opacity: o * (near ? 0.85 : 1), boxShadow: "0 2px 3px #0005" }} />;
      })}
    </>
  );
};

export const Ad: React.FC<{ t: number; L: Layers; words?: Word[]; title?: { at: number; o?: number }; push?: number }> = ({ t, L, words = [], title, push = 1 }) => {
  const spin = t * 9;
  const bob = Math.sin(t * 1.6) * 10;
  const ws = L.rhythm > 0.01 ? wordState(t, words) : null;
  const beat = ws ? interpolate(ws.k, [0, 3, 9], [1.045, 0.99, 1], { extrapolateRight: "clamp" }) : 1;
  const simitW = 760 + L.light * 60;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#ece4d6" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* الخلفية: كومة سميت حقيقية مضبّبة ودافية */}
        <Img src={IMG("pile_blur.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: L.light, transform: `scale(${1.08 + Math.sin(t * 0.4) * 0.02})` }} />
        <AbsoluteFill style={{ opacity: L.light, background: "radial-gradient(circle at 50% 41%, #ffb54d66 0%, #ff8a1f22 30%, #00000000 55%), linear-gradient(180deg, #1a0d0466 0%, #00000000 40%, #0a050299 100%)" }} />
        {/* أشعة ضو الصبح من فوق يسار */}
        <AbsoluteFill style={{ opacity: L.light * 0.33, mixBlendMode: "screen",
          background: `repeating-conic-gradient(from ${200 + Math.sin(t * 0.5) * 4}deg at -10% -8%, #ffdca055 0deg, #00000000 4deg, #00000000 9deg)`,
          maskImage: "radial-gradient(circle at 0% 0%, #000 0%, #0000 75%)", WebkitMaskImage: "radial-gradient(circle at 0% 0%, #000 0%, #0000 75%)" }} />
        {/* ظل السميت عالأرض */}
        <div style={{ position: "absolute", left: 540 - simitW * 0.42, top: SIMIT_Y + simitW * 0.36, width: simitW * 0.84, height: 70, borderRadius: "50%",
          background: "radial-gradient(ellipse, #0009 0%, #0000 70%)", opacity: 0.25 + L.light * 0.6, filter: "blur(10px)" }} />
        {/* السميت الحقيقي */}
        <Img src={IMG("simit.png")} style={{ position: "absolute", left: 540 - simitW / 2, top: SIMIT_Y - simitW * 0.4 + bob * L.light, width: simitW,
          transform: `rotate(${spin * L.light}deg) scale(${beat})`,
          filter: `brightness(${1 + L.light * 0.12}) contrast(${1 + L.light * 0.12}) saturate(${1 + L.light * 0.25}) drop-shadow(0 ${30 * L.light}px ${50 * L.light}px #000c)` }} />
        <Steam t={t} o={L.steam} />
        <Sesame t={t} o={L.sesame} />
      </AbsoluteFill>

      {/* الكلمات عالضربة */}
      {ws ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1105, textAlign: "center", opacity: ws.op * L.rhythm }}>
          <span style={{ ...F, fontWeight: 700, fontSize: 140, color: "#fff", letterSpacing: -4, display: "inline-block", transform: `scale(${ws.sc})`,
            textShadow: "0 10px 40px #000c, 0 3px 0 #0008" }}>{ws.w.t}</span>
        </div>
      ) : null}
      {/* اسم الإعلان آخر شي */}
      {title && t >= title.at ? (() => {
        const p = cl((t - title.at) / 0.5, 0, 1); const e = (1 - Math.pow(1 - p, 3)) * (title.o ?? 1);
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: e, transform: `translateY(${(1 - e) * 30}px)` }}>
            <div style={{ ...F, fontWeight: 600, fontSize: 30, letterSpacing: 10, color: "#ffd9a0" }}>MAHALLENİN FIRINI · 07:00</div>
            <div style={{ ...F, fontWeight: 700, fontSize: 82, color: "#fff", textShadow: "0 8px 30px #000b", marginTop: 6 }}>Sabahın ilk simidi.</div>
          </div>
        );
      })() : null}

      {/* النسخة الرخيصة: كتابة صفرا ونجوم */}
      {L.cheap > 0.01 ? (
        <AbsoluteFill style={{ opacity: L.cheap }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: "'Comic Sans MS', cursive", fontWeight: 700, fontSize: 104,
            color: "#ffe600", WebkitTextStroke: "5px #d4000b", textShadow: "6px 6px 0 #000", transform: `rotate(-4deg)` }}>LEZZETLİ SİMİT!!!</div>
          {[[110, 300], [880, 420], [160, 1500], [860, 1560]].map(([x, y], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 110, color: "#ffcc00", textShadow: "4px 4px 0 #c00", transform: `rotate(${i * 20}deg)` }}>★</div>
          ))}
        </AbsoluteFill>
      ) : null}
      {/* تعتيم الأطراف */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0000 55%, #000a 100%)", opacity: L.light }} />
    </AbsoluteFill>
  );
};
