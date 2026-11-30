// YouTube Okulu · عدّة الحركات من الدراسة المعمّقة (2026-11-29)
// Delip Geç (الدخول الخارق)، Nefes (التنفّس)، Kumaş Şerit (الشريط القماشي)، Çerçeve (الإطار الأحمر المشطوف)،
// Canlı Fotoğraf (صورة حيّة بالعمق والمي)، Darbe (الضربة: وميض + موجة + غبار)، Not Çizgisi (ملاحظة بخط واصل).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { F, H, FPS, s, clamp } from "../k6-demo/Kit";

export const C = {
  bg0: "#030303", bg1: "#2B2B2B",
  rib0: "#A42B27", rib1: "#621619", ribEdge: "#530506",
  fr0: "#E73A34", fr1: "#711C1B", red: "#E00000",
};
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ── Delip Geç: العنصر بيبلّش 9× وبيستقر بـ 5 إطارات مع ارتداد خفيف. بيرجّع scale وblur وopacity
export const punch = (f: number, at: number, from = 9) => {
  const k = f - s(at);
  if (k < 0) return { sc: from, bl: 0, op: 0 };
  const sc = interpolate(k, [0, 5, 8, 11], [from, 0.94, 1.02, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return { sc, bl: Math.max(0, (sc - 1) * 2.2), op: interpolate(k, [0, 2], [0.3, 1], clamp) };
};
// ── Nefes: تصغير بطيء وقت الثبات
export const breathe = (f: number, at: number, dur = 4, amt = 0.05) => 1 - amt * cl((f - s(at)) / (dur * FPS), 0, 1);
// ── خروج سريع بالتصغير
export const shrinkOut = (f: number, at: number) => interpolate(f, [s(at), s(at) + 5], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });

export const Punch: React.FC<{ at: number; out?: number; children: React.ReactNode; from?: number; br?: number; style?: React.CSSProperties }> = ({ at, out, children, from = 9, br = 0.05, style }) => {
  const f = useCurrentFrame();
  if (f < s(at) || (out !== undefined && f > s(out) + 5)) return null;
  const p = punch(f, at, from);
  const o = out !== undefined ? shrinkOut(f, out) : 1;
  return <div style={{ transform: `scale(${p.sc * breathe(f, at + 0.4, 4, br) * o})`, filter: p.bl > 0.05 ? `blur(${p.bl}px)` : undefined, opacity: p.op, ...style }}>{children}</div>;
};

// ── خلفية المسرح الغامقة (يوتيوب سكول) مع حبيبات
export const Stage: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.bg1} 0%, #141414 45%, ${C.bg0} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #E6211722 0%, transparent 55%)`, opacity: glow }} />
      <Grain o={0.06} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ o?: number }> = ({ o = 0.08 }) => {
  const f = useCurrentFrame();
  const r = random("g" + f);
  return <AbsoluteFill style={{ backgroundImage: `url(${staticFile("img/k6-r01/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${Math.floor(r * 512)}px ${Math.floor(random("h" + f) * 512)}px`, mixBlendMode: "overlay", opacity: o, pointerEvents: "none" }} />;
};

// ── Kumaş Şerit: شريط قماش أحمر بيدخل منحني وبيستقيم، والكلمات بتطلع عالحكي والشريط بيطول
export const Cloth: React.FC<{ words: { t: string; at: number; hl?: boolean }[]; at: number; out: number; size?: number; strike?: { i: number; at: number } }> = ({ words, at, out, size = 96, strike }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(out) + 6) return null;
  const k = cl((f - s(at)) / 9, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  const o = shrinkOut(f, out);
  const wave = Math.sin((f - s(at)) / 13) * 3;
  return (
    <div style={{ transform: `perspective(1400px) rotateY(${(1 - e) * -55 + wave}deg) rotateZ(${(1 - e) * -8 - 2}deg) skewX(${(1 - e) * 18}deg) scale(${(0.6 + 0.4 * e) * o})`, transformOrigin: "right center" }}>
      <div style={{ display: "flex", gap: size * 0.28, padding: `${size * 0.16}px ${size * 0.42}px`, background: `linear-gradient(180deg, ${C.rib0} 0%, #8a2320 55%, ${C.rib1} 100%)`,
        borderTop: `3px solid #c9443e`, borderBottom: `${size * 0.07}px solid ${C.ribEdge}`, borderRadius: 6, boxShadow: "0 26px 50px #0009", whiteSpace: "nowrap" }}>
        {words.map((w, i) => {
          const wp = cl((f - s(w.at)) / 5, 0, 1);
          if (f < s(w.at)) return null;
          const st = strike && strike.i === i ? cl((f - s(strike.at)) / 7, 0, 1) : 0;
          return (
            <span key={i} style={{ position: "relative", ...F, fontWeight: 700, fontSize: size, color: w.hl ? "#FFD54A" : "#fff", textShadow: "0 5px 0 #0005", display: "inline-block", transform: `translateY(${(1 - wp) * 20}px) scale(${0.7 + 0.3 * wp})`, opacity: wp }}>
              {w.t}
              {st > 0 && <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: size * 0.1, background: "#fff", transform: `scaleX(${st}) rotate(-3deg)`, transformOrigin: "left", borderRadius: 4 }} />}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ── Çerçeve: إطار أحمر سميك مشطوف 3D، بيدخل من تحت مايل
export const Frame: React.FC<{ at: number; w: number; h: number; tilt?: number; children: React.ReactNode; label?: string; lc?: string; out?: number }> = ({ at, w, h, tilt = 0, children, label, lc = "#fff", out }) => {
  const f = useCurrentFrame();
  if (f < s(at)) return null;
  const k = cl((f - s(at)) / 10, 0, 1.25);
  const e = interpolate(k, [0, 1, 1.25], [0, 1.03, 1], clamp);
  const o = out !== undefined ? shrinkOut(f, out) : 1;
  const sway = Math.sin((f - s(at)) / 28) * 2.5;
  const bw = Math.max(10, w * 0.028);
  return (
    <div style={{ transform: `perspective(1600px) translateY(${(1 - e) * 900}px) rotateY(${tilt + sway}deg) rotateZ(${(1 - e) * 14}deg) scale(${o})`, opacity: e > 0 ? 1 : 0 }}>
      <div style={{ position: "relative", width: w, height: h, padding: bw, boxSizing: "content-box", borderRadius: bw * 1.2,
        background: `linear-gradient(145deg, ${C.fr0} 0%, #b52a26 40%, ${C.fr1} 100%)`, boxShadow: `inset 0 ${bw * 0.35}px 0 #ff8a80aa, inset 0 -${bw * 0.4}px 0 #3a0b0a, 0 40px 80px #000c` }}>
        <div style={{ position: "relative", width: w, height: h, overflow: "hidden", borderRadius: bw * 0.5, boxShadow: "inset 0 0 0 3px #3a0b0a" }}>{children}</div>
        {label && <div style={{ position: "absolute", left: "50%", top: -bw * 3.6, transform: "translateX(-50%) rotate(-2deg)", ...F, fontWeight: 700, fontSize: bw * 2.6, color: lc, background: "#000", padding: `${bw * 0.3}px ${bw * 1.1}px`, borderRadius: bw, whiteSpace: "nowrap", border: `3px solid ${lc}` }}>{label}</div>}
      </div>
    </div>
  );
};

// ── Darbe: وميض + موجة صدمة + شرار وغبار
export const Impact: React.FC<{ at: number; x: number; y: number; scale?: number }> = ({ at, x, y, scale = 1 }) => {
  const f = useCurrentFrame();
  const k = f - s(at);
  if (k < 0 || k > 40) return null;
  const fl = interpolate(k, [0, 1, 7], [0, 0.95, 0], clamp);
  const ring = interpolate(k, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const parts = Array.from({ length: 46 }).map((_, i) => {
    const a = random("a" + i) * Math.PI * 2, sp = (0.4 + random("s" + i)) * 900 * scale;
    const d = sp * (1 - Math.exp(-k / 9));
    const g = k * k * 0.35;
    const big = random("b" + i) > 0.7;
    return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d, top: y + Math.sin(a) * d + g, width: big ? 14 : 6, height: big ? 14 : 6, borderRadius: "50%",
      background: big ? "#d9c6a4" : "#FFE6A8", opacity: interpolate(k, [0, 4, 36], [0, 1, 0], clamp) * (big ? 0.55 : 0.95), filter: big ? "blur(3px)" : undefined, boxShadow: big ? undefined : "0 0 10px #ffcf6b" }} />;
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#fff", opacity: fl, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: x - 700 * scale * ring, top: y - 700 * scale * ring, width: 1400 * scale * ring, height: 1400 * scale * ring, borderRadius: "50%",
        border: `${18 * (1 - ring) + 2}px solid #ffffffcc`, opacity: 1 - ring, filter: "blur(2px)" }} />
      {parts}
    </AbsoluteFill>
  );
};

// ── ملاحظة المخرج: رقم + كلمة بخط الإيد، وخط واصل للشي اللي رح يتغيّر. بتذوب لذرّات
export const LeaderNote: React.FC<{ n: string; t: string; at: number; gone: number; x: number; y: number; tx: number; ty: number; size?: number; dim?: number; rot?: number }> = ({ n, t, at, gone, x, y, tx, ty, size = 92, dim, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < s(at) || f > s(gone) + 20) return null;
  const w = cl((f - s(at)) / (0.45 * FPS), 0, 1);
  const ln = cl((f - s(at + 0.35)) / (0.35 * FPS), 0, 1);
  const g = cl((f - s(gone)) / 14, 0, 1);
  const dm = dim !== undefined && f > s(dim) ? 0.5 : 1;
  const sx = x + 30, sy = y + size * 1.05;
  const len = Math.hypot(tx - sx, ty - sy);
  const dots = g > 0 ? Array.from({ length: 30 }).map((_, i) => {
    const px = x + random("nx" + i + t) * size * t.length * 0.5, py = y + random("ny" + i + t) * size;
    return <div key={i} style={{ position: "absolute", left: px + (random("vx" + i) - 0.3) * 160 * g, top: py - 220 * g * (0.5 + random("vy" + i)), width: 7, height: 7, borderRadius: "50%", background: "#ff3b30", opacity: (1 - g) * 0.9 }} />;
  }) : null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: dm }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - g }}>
        <path d={`M${sx} ${sy} Q ${(sx + tx) / 2 + 60} ${sy + 40} ${tx} ${ty}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeDasharray={len * 1.3} strokeDashoffset={len * 1.3 * (1 - ln)} opacity={0.5} />
        <path d={`M${sx} ${sy} Q ${(sx + tx) / 2 + 60} ${sy + 40} ${tx} ${ty}`} fill="none" stroke="#ff2a1f" strokeWidth={5} strokeLinecap="round" strokeDasharray={len * 1.3} strokeDashoffset={len * 1.3 * (1 - ln)} />
        <circle cx={tx} cy={ty} r={16 * ln} fill="none" stroke="#ff2a1f" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: size * 0.2, transform: `rotate(${rot}deg)`, opacity: 1 - g, filter: g > 0.02 ? `blur(${g * 8}px)` : undefined,
        clipPath: `inset(-30% ${100 - w * 100}% -30% -10%)` }}>
        <div style={{ width: size * 0.95, height: size * 0.95, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%,#ff5a4e 0%,#E00000 55%,#8f0b06 100%)", ...F, fontWeight: 700, fontSize: size * 0.6, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px #0008" }}>{n}</div>
        <div style={{ ...H, fontSize: size, color: "#fff", textShadow: "0 0 0 #000, 3px 3px 0 #E00000, 0 8px 18px #000c", whiteSpace: "nowrap" }}>{t}</div>
      </div>
      {dots}
    </AbsoluteFill>
  );
};

// ════════ Canlı Fotoğraf: صورة حيّة (بارالاكس من خريطة العمق + تموّج المي) ════════
type Pack = { rgb: Uint8ClampedArray; dep: Float32Array; wat: Float32Array; RW: number; RH: number };
const PACKS = new Map<string, Pack>();
const LOADING = new Map<string, Promise<Pack>>();
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src; });
const grab = (im: HTMLImageElement, RW: number, RH: number) => {
  const c = document.createElement("canvas"); c.width = RW; c.height = RH;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  const sc = Math.max(RW / im.naturalWidth, RH / im.naturalHeight);
  g.drawImage(im, (RW - im.naturalWidth * sc) / 2, (RH - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
  return g.getImageData(0, 0, RW, RH).data;
};
const blur1 = (a: Float32Array, RW: number, RH: number, R: number) => {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let sm = 0, n = 0; for (let k = -R; k <= R; k++) { const xx = x + k; if (xx >= 0 && xx < RW) { sm += a[y * RW + xx]; n++; } } t[y * RW + x] = sm / n; }
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { let sm = 0, n = 0; for (let k = -R; k <= R; k++) { const yy = y + k; if (yy >= 0 && yy < RH) { sm += t[yy * RW + x]; n++; } } o[y * RW + x] = sm / n; }
  return o;
};
const loadPack = (dir: string, name: string, RW: number, RH: number) => {
  const key = `${dir}/${name}@${RW}`;
  const hit = LOADING.get(key); if (hit) return hit;
  const p = (async () => {
    const [a, b, c] = await Promise.all([loadImg(staticFile(`${dir}/${name}.jpg`)), loadImg(staticFile(`${dir}/depth/${name}.png`)), loadImg(staticFile(`${dir}/water.png`))]);
    const rgb = grab(a, RW, RH), dd = grab(b, RW, RH), ww = grab(c, RW, RH);
    const d0 = new Float32Array(RW * RH), w0 = new Float32Array(RW * RH);
    for (let i = 0; i < RW * RH; i++) { d0[i] = dd[i * 4] / 255; w0[i] = ww[i * 4] / 255; }
    const pk: Pack = { rgb: new Uint8ClampedArray(rgb), dep: blur1(d0, RW, RH, 3), wat: blur1(w0, RW, RH, 2), RW, RH };
    PACKS.set(key, pk);
    return pk;
  })();
  LOADING.set(key, p);
  return p;
};

export type LiveP = { dir: string; name: string; W: number; H: number; RW: number; RH: number;
  zz: number; cx: number; cy: number; px: number; py: number; amp: number; focus?: number; water: number; t: number; filter?: string };
// cx,cy: مركز النافذة كنسبة (0–1) من الصورة. px,py: إزاحة كاميرا البارالاكس. t: زمن العالم (بيبطئ بالسلوموشن)
export const LivePhoto: React.FC<LiveP> = ({ dir, name, W, H, RW, RH, zz, cx, cy, px, py, amp, focus = 0.5, water, t, filter }) => {
  const key = `${dir}/${name}@${RW}`;
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = React.useState(PACKS.has(key));
  const [h] = React.useState(() => (PACKS.has(key) ? null : delayRender("live " + key, { timeoutInMilliseconds: 120000 })));
  React.useEffect(() => {
    if (PACKS.has(key)) { setReady(true); if (h !== null) continueRender(h); return; }
    loadPack(dir, name, RW, RH).then(() => { setReady(true); if (h !== null) continueRender(h); }).catch(() => { if (h !== null) continueRender(h); });
  }, [key, h, dir, name, RW, RH]);
  React.useLayoutEffect(() => {
    const pk = PACKS.get(key); const cv = ref.current;
    if (!pk || !cv) return;
    const g = cv.getContext("2d")!;
    const out = g.createImageData(RW, RH);
    const o = out.data, src = pk.rgb, dep = pk.dep, wat = pk.wat;
    const sc = 1 / zz, ox = cx * RW, oy = cy * RH;
    const ax = px * amp * RW, ay = py * amp * RW * 0.6;
    const wa = water * RW * 0.0045;
    for (let y = 0; y < RH; y++) {
      const wy = oy + (y - RH / 2) * sc;
      for (let x = 0; x < RW; x++) {
        const wx = ox + (x - RW / 2) * sc;
        const ix = wx < 0 ? 0 : wx > RW - 1 ? RW - 1 : wx | 0, iy = wy < 0 ? 0 : wy > RH - 1 ? RH - 1 : wy | 0;
        const ii = iy * RW + ix;
        const d = dep[ii] - focus;
        let sx = wx - ax * d, sy = wy - ay * d;
        const m = wat[ii];
        if (m > 0.02 && wa > 0) {
          sx += m * wa * Math.sin(wy * 0.21 + t * 3.1) * 0.8;
          sy += m * wa * (Math.sin(wx * 0.045 + wy * 0.09 - t * 2.3) * 0.6 + Math.sin(wy * 0.5 + t * 5.0) * 0.25);
        }
        if (sx < 0) sx = 0; else if (sx > RW - 1.001) sx = RW - 1.001;
        if (sy < 0) sy = 0; else if (sy > RH - 1.001) sy = RH - 1.001;
        const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
        const i00 = (y0 * RW + x0) * 4, i10 = i00 + 4, i01 = i00 + RW * 4, i11 = i01 + 4;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        const oi = (y * RW + x) * 4;
        let r = src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11;
        let gg = src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11;
        let b = src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11;
        if (m > 0.05 && wa > 0) { const sp = Math.max(0, Math.sin(wx * 0.3 + wy * 0.8 - t * 6) * Math.sin(wy * 0.37 + t * 2.7)); const k2 = m * sp * sp * sp * 70 * water; r += k2; gg += k2; b += k2 * 0.8; }
        o[oi] = r; o[oi + 1] = gg; o[oi + 2] = b; o[oi + 3] = 255;
      }
    }
    g.putImageData(out, 0, 0);
  }, [ready, key, zz, cx, cy, px, py, amp, focus, water, t, RW, RH]);
  return <canvas ref={ref} width={RW} height={RH} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "block", filter }} />;
};
// موقع نقطة من الصورة (u,v نسبة) عالشاشة حسب الكاميرا
export const toScreen = (u: number, v: number, cam: { zz: number; cx: number; cy: number }, W: number, H: number): [number, number] =>
  [(u - cam.cx) * cam.zz * W + W / 2, (v - cam.cy) * cam.zz * H + H / 2];
