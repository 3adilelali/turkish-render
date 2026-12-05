import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import words from "../../../public/data/k2r-23-words.json";
import credits from "../../../public/img/k2r-23/credits.json";
import { makeCue, ramp as rampRaw } from "../../lib/cues";
import { Eyes, Brow, Mouth, Outfit, P, TCam, TFig, TFrame, TPose, lerp, toonWalk, runPose } from "../../components/Toon";
import { Txt, Tag, Abone } from "../../components/K2Kit";
import { Atmos, LiveCam, Tone } from "../../components/Live";
import { InceBardak } from "../../components/K2Dikey3";
import { SesDalga } from "../../components/Yks";
import {
  Anahtar, Bin954, Buzdolabi, Cati, Cekmece, Cesme, Cuval, Dosya, Dukkan, Duman, FenerIsik, Foto, FotoCerceve, HaliYigin, Hastane,
  KapiDis, KapiIc, Karakol, Kelepce, KENAN, KENAN_COCUK, Koridor, kor, Kubbe, Motor, MOTOR_C, PaketBos, SesKaydi, Su, TelEkran, Tencere, Tup, Vitrin, Kamera,
} from "../../components/Carsi";

// Kanal 1 · k2r-23 · "Kapalıçarşı'da Gece Kilitli Kaldın" — Gemini Sadaltager. Stil (Adil 2026-11-29): gerçek Kapalıçarşı fotoğrafları
// (Wikimedia, gece için karartılmış) + motor karakterleri; gece çarşısı, dükkân, çatı, yangın, karakol tamamen motor (Carsi.tsx).
// Zamanlama: public/data/k2r-23-words.json (ses tamamlanınca Whisper → snap_words → aynı dosya). Kesmede whoosh yok, beyaz flaş yok, SFX az.
// Işık dili: gece = acil lambanın yeşili, geri dönüş = sıcak öğleden sonra, yangın = turuncu, karakol = floresan, final = akşamüstü altını.

const ALT: Record<string, string[]> = {
  "Yirmi bir kapı": ["21 kapı"],
  "Kuyumcunun saatleri tıklıyor": ["Kuyumcunun saatleri"],
  "Bin dokuz yüz elli dört": ["1954"],
};

const ramp = (t: number, a: number, b: number) => (b - a > 0.01 ? rampRaw(t, a, b) : t >= b ? 1 : 0);
const cueRaw = makeCue(words as { text: string; start: number; end: number }[]);
const VAR: [RegExp, string][] = [[/â/g, "a"], [/î/g, "i"], [/û/g, "u"]];
const variants = (p: string) => { const out = [p]; for (const [re, to] of VAR) for (const v of [...out]) { const n = v.replace(re, to); if (n !== v) out.push(n); } return out; };
const cue = (p: string, after = 0) => cueRaw([...variants(p), ...(ALT[p] ?? [])], after);
const VOICE_END = (words as { end: number }[])[words.length - 1].end;
export const K2R_23_SECONDS = Math.ceil(VOICE_END + 4);

type R = (t: number, a: number, b: number) => React.ReactNode;
type Sh = { c: string; r: R; html?: R; sfx?: string; tone?: Tone; saat?: string };
type N = (t: number) => React.ReactNode;

// ── kadro ──
const G = 1040;
const SEN: Outfit = { top: MOTOR_C, top2: "#C25E1E", kind: "coat", inner: "#2A2E33", hairColor: "#2A221C", shoes: "#2A2A2A" }; // kurye: turuncu mont
const SEN_IS: Outfit = { ...SEN, top: "#7A5A44", top2: "#5E4434" }; // yangından sonra: kurumlu
const KENAN_K: Outfit = { ...KENAN, kind: "sweater", top: "#E4EAF0", top2: "#C8D0D8", inner: undefined }; // karakolda ütülü gömlek
const NURI: Outfit = { top: "#6B5A48", top2: "#54463A", kind: "vest", inner: "#E9E2D2", hair: "white", mustache: true, mustacheColor: "#F2F2F2", apron: "#8A7A66", shoes: "#3A2A20" };
const NURI_IS: Outfit = { ...NURI, apron: "#4A4038" };
const EMIN: Outfit = { top: "#3A3F48", top2: "#2C3038", kind: "hoodie", hairColor: "#1E1A18", bulk: 0.86, stubble: "#3A3A3A", shoes: "#2A2A2A" };
const SELMA: Outfit = { top: "#2F3A4A", top2: "#243040", kind: "suit", inner: "#F2F2F2", hair: "bun", hairColor: "#3A2A22", earrings: "#E8D9A8", shoes: "#1E1E1E" };
const POLIS: Outfit = { top: "#1F3354", top2: "#182844", kind: "vest", inner: "#9FB8D8", hair: "cap", hairColor: "#1F3354", shoes: "#111" };
const ITFAIYE: Outfit = { top: "#2E2E2E", top2: "#222", kind: "coat", inner: "#E8B83A", hair: "cap", hairColor: "#C62828", gloves: true, shoes: "#111" };
const DOKTOR: Outfit = { top: "#F4F6F8", top2: "#D8DEE4", kind: "coat", inner: "#5FAE9C", glasses: true, hair: "curly", hairColor: "#3A2A22", shoes: "#EEE" };

type Face = { pose?: TPose; eyes?: Eyes; brow?: Brow; mouth?: Mouth; look?: number; lookY?: number; talk?: boolean; sweat?: boolean; dir?: 1 | -1; holdR?: React.ReactNode; holdL?: React.ReactNode; op?: number; bob?: number };
type FigFn = (t: number, x: number, s?: number, f?: Face, y?: number) => React.ReactNode;
const fig = (o: Outfit, s0 = 1): FigFn => (t, x, s = s0, f = {}, y = G) => <TFig x={x} y={y} s={s} o={o} t={t} rim={0.3} seed={x} {...f} />;
const sen = fig(SEN), senk = fig(SEN_IS), kenan = fig(KENAN), kenank = fig(KENAN_K), nuri = fig(NURI), nurik = fig(NURI_IS), emin = fig(EMIN, 0.95), selma = fig(SELMA), polis = fig(POLIS), itfaiye = fig(ITFAIYE), doktor = fig(DOKTOR);
const walk = (t: number, a: number, b: number, o: Outfit, x0: number, x1: number, s = 1, f: Face = {}, y = G) => {
  const w = toonWalk(t, a, b, x0, x1, s);
  return <TFig x={w.x} y={y} s={s} o={o} t={t} dir={w.dir} walk={w.walk} rim={0.3} {...f} />;
};
const kos = (t: number, a: number, b: number, o: Outfit, x0: number, x1: number, s = 1, f: Face = {}, y = G) => {
  const k = ramp(t, a, b);
  return <TFig x={lerp(x0, x1, k)} y={y} s={s} o={o} t={t} dir={x1 > x0 ? 1 : -1} pose={k < 1 ? runPose(t * 12) : P.stand} rim={0.3} {...f} />;
};
const otur = (f: FigFn, t: number, x: number, seatY: number, s: number, fc: Face = {}) => f(t, x, s, { pose: P.sit, ...fc }, seatY + 178 * s);
const yat = (f: FigFn, t: number, x: number, y: number, s: number, fc: Face = {}) => <g transform={`translate(${x},${y}) rotate(-90)`}>{f(t, 0, s, { eyes: "closed", mouth: "flat", ...fc }, 0)}</g>;
const cay = (s = 0.4) => <InceBardak x={0} y={0} s={s} tea={1} saucer={false} />;
const cam = (z: [number, number], c0: [number, number], c1: [number, number] | undefined, node: (t: number, a: number, b: number) => React.ReactNode, shake = 0): R => (t, a, b) => <TCam t={t} a={a} b={b} z={z} c0={c0} c1={c1} shake={shake}>{node(t, a, b)}</TCam>;
const q = (text: string, size = 76, k = 0.25, y = 860): R => (t, a, b) => <Txt t={t} at={a + (b - a) * k} text={text} y={y} size={size} />;
const tg = (text: string, c = "#C0392B", at = 0.4, y = 150, x?: number): R => (t, a) => <Tag t={t} at={a + at} text={text} c={c} y={y} x={x} />;
const both = (...rs: (R | undefined)[]): R => (t, a, b) => <>{rs.map((r, i) => <React.Fragment key={i}>{r?.(t, a, b)}</React.Fragment>)}</>;
const kart = (bg: string, l1: string, l2?: string, c1 = "#FFFFFF", c2 = "#F6C445"): Pick<Sh, "r" | "html"> => ({ r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1, 1.05]}><rect width={1920} height={1080} fill={bg} /></TCam>, html: (t, a) => <><Txt t={t} at={a + 0.2} text={l1} y={l2 ? 360 : 450} size={96} color={c1} />{l2 && <Txt t={t} at={a + 0.9} text={l2} y={540} size={74} color={c2} />}</> });

// ── gerçek fotoğraf + motor katmanı ──
type FO = { z?: [number, number]; c0?: [number, number]; c1?: [number, number]; tint?: string; tintOp?: number; dark?: number; blur?: number; sat?: number; gray?: boolean };
const foto = (n: string, o: FO = {}, over?: (t: number, a: number, b: number) => React.ReactNode): R => (t, a, b) => (
  <TCam t={t} a={a} b={b} z={o.z ?? [1.02, 1.08]} c0={o.c0 ?? [960, 540]} c1={o.c1}>
    <Foto n={n} tint={o.tint} tintOp={o.tintOp} dark={o.dark} blur={o.blur} sat={o.sat} gray={o.gray} />
    {over?.(t, a, b)}
  </TCam>
);
const CR = credits as Record<string, { artist?: string; license?: string } | null>;
const kredi = (n: string): R => () => { const c = CR[n]; return c ? <div style={{ position: "absolute", right: 22, bottom: 12, fontFamily: "Poppins", fontSize: 18, color: "rgba(255,255,255,0.75)", textShadow: "0 1px 3px #000" }}>{`Foto: ${(c.artist ?? "").slice(0, 40)} · Wikimedia Commons · ${c.license ?? ""}`}</div> : null; };
// gece: aynı gerçek fotoğraf, karartılmış + soğuk yeşil
const gece = (n: string, o: FO = {}, over?: (t: number, a: number, b: number) => React.ReactNode): R => foto(n, { dark: 0.45, tint: "#1E4A3A", tintOp: 0.3, sat: 0.6, ...o }, over);
const fs = (n: string, o: FO = {}, over?: (t: number, a: number, b: number) => React.ReactNode, html?: R): Pick<Sh, "r" | "html"> => ({ r: foto(n, o, over), html: both(html, kredi(n)) });
const gs = (n: string, o: FO = {}, over?: (t: number, a: number, b: number) => React.ReactNode, html?: R): Pick<Sh, "r" | "html"> => ({ r: gece(n, o, over), html: both(html, kredi(n)) });

// ── mekân kısayolları ──
const SIGNS = ["HALICILAR", "KALPAKÇILAR", "YAĞLIKÇILAR", "KUYUMCULAR", "SAHAFLAR", "FESÇİLER", "TERZİLER", "AYNACILAR"];
const kori = (kids: N = () => null, o: { lamp?: number; day?: number; seed?: number; fg?: N; open?: number } = {}) => (t: number) => <Koridor t={t} signs={SIGNS} lamp={o.lamp} day={o.day} seed={o.seed ?? 0} fg={o.fg?.(t)} open={o.open}>{kids(t)}</Koridor>;
const dk = (kids: N = () => null, o: Partial<React.ComponentProps<typeof Dukkan>> = {}, fg?: N) => (t: number) => <Dukkan t={t} {...o} fg={fg?.(t)}>{kids(t)}</Dukkan>;
const kz = (z: number) => kor(z);
const fener = (x: number, y: number, ang: number, op = 0.2) => <FenerIsik x={x} y={y} ang={ang} op={op} />;
const vit = (saat: string, z: [number, number] = [1.05, 1.18], c0: [number, number] = [960, 540]): R => cam(z, c0, undefined, (t) => <Vitrin t={t} saat={saat} />);
const fotoYakin = (o: Partial<React.ComponentProps<typeof FotoCerceve>> = {}, z: [number, number] = [1, 1.12], wall = "#3A2C22"): R => cam(z, [960, 540], undefined, (t) => <g><rect width={1920} height={1080} fill={wall} /><FotoCerceve t={t} x={960} y={540} s={2.2} {...o} /></g>);
const karakol = (kids: N, o: { morning?: number; fg?: N } = {}) => (t: number) => <Karakol t={t} morning={o.morning} fg={o.fg?.(t)}>{kids(t)}</Karakol>;
// karakol masası: Selma solda ayakta/otururken, sen sağda kelepçeli
const sorgu = (fc: { selma?: Face; sen?: Face; extra?: N; kenanF?: Face | null; nuriF?: Face | null; eminF?: Face | null; senO?: FigFn } = {}) => karakol((t) => <>
  {selma(t, 640, 0.95, { mouth: "flat", ...fc.selma }, 980)}
  {(fc.senO ?? senk)(t, 1180, 0.92, { mouth: "flat", pose: P.hold, ...fc.sen }, 980)}
  {fc.kenanF !== undefined && fc.kenanF !== null && kenank(t, 1480, 0.95, { mouth: "flat", dir: -1, ...fc.kenanF }, 980)}
  {fc.nuriF !== undefined && fc.nuriF !== null && nurik(t, 360, 0.9, { mouth: "flat", ...fc.nuriF }, 980)}
  {fc.eminF !== undefined && fc.eminF !== null && emin(t, 1720, 0.88, { mouth: "flat", dir: -1, ...fc.eminF }, 980)}
  {fc.extra?.(t)}
</>);
const dosya = (open = 1) => (t: number) => <Dosya x={960} y={770} s={1.1} open={open} />;
// geri dönüş (öğleden sonra, sıcak): Kenan'ın dükkânı
const kenanDk = (kids: N) => dk(kids, { night: 0, kenan: true, photo: false, slit: 0 });
const yesilTabela = (t: number) => <g transform="translate(960,90)"><rect x={-300} y={-40} width={600} height={90} rx={10} fill="#2F7A4A" /><text x={0} y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={48} fill="#F2E2B8">KENAN HALI</text></g>;
const cayEl = (t: number, x: number, y: number) => <g transform={`translate(${x},${y})`}>{cay(0.5)}</g>;
const donme = (t: number, a: number, k = 1): string => `rotate(${Math.sin((t - a) * 0.9) * 6 * k} 960 540) scale(${1 + 0.04 * k * Math.sin((t - a) * 1.3)})`;

// ════════════════════════ ÇEKİMLER ════════════════════════
const SHOTS: Sh[] = [
  // ════════ GİRİŞ ════════
  { c: "Demir parmaklıklar", tone: "night", r: cam([1.25, 1.0], [960, 560], undefined, (t) => <KapiDis t={t} glow={0.4} kid={sen(t, 960, 0.9, { pose: P.hold, mouth: "flat", eyes: "wide" }, 1030)} />) },
  { c: "Gece. İstanbul uyuyor", tone: "night", ...gs("cami.jpg", { z: [1.0, 1.08], dark: 0.55, tint: "#0B1A3A", tintOp: 0.5 }, undefined, q("İSTANBUL · GECE", 70, 0.2, 90)) },
  { c: "Ve sen, Kapalıçarşı'nın içinde kilitlisin", tone: "night", r: cam([1.0, 1.1], [960, 600], undefined, kori((t) => sen(t, 960, kz(1.4).s, { mouth: "flat", eyes: "wide", look: 0.6 }, kz(1.4).y))), html: q("KAPALIÇARŞI", 96, 0.4, 860) },
  { c: "Yirmi bir kapı. Hepsi kapalı", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.04, 1.1]}><rect width={1920} height={1080} fill="#0B0F18" />{Array.from({ length: 21 }, (_, i) => { const on = ramp(t, a + 0.1 + i * 0.07, a + 0.25 + i * 0.07); return <g key={i} transform={`translate(${190 + (i % 7) * 257},${190 + Math.floor(i / 7) * 290})`}><path d="M-80,90 L-80,-40 Q0,-120 80,-40 L80,90Z" fill="#2A2622" stroke="#5B5047" strokeWidth={6} />{Array.from({ length: 6 }, (_, k) => <rect key={k} x={-70 + k * 26} y={-40} width={8} height={130 * on} fill="#0A0B0E" />)}<circle cx={0} cy={40} r={10} fill="#C0392B" opacity={on} /></g>; })}</TCam>, html: q("21 KAPI · HEPSİ KAPALI", 80, 0.3, 1010) },
  { c: "Telefonun yok", tone: "night", r: cam([1.3, 1.5], [960, 600], undefined, kori((t) => sen(t, 960, 1.6, { pose: P.shrug, mouth: "frown", brow: "worried" }, 1180))) },
  { c: "Hatırladığın tek şey… bir bardak çay", tone: "warm", r: cam([1.4, 1.7], [960, 560], undefined, (t) => <g><rect width={1920} height={1080} fill="#2A1A10" /><ellipse cx={960} cy={760} rx={500} ry={90} fill="#5A3A22" /><g transform="translate(960,740)">{cay(1.6)}</g><rect width={1920} height={1080} fill="#FF9A3A" opacity={0.08} /></g>), html: q("BİR BARDAK ÇAY", 80, 0.5, 120) },
  { c: "Bu gece, karanlıkta biri seni izleyecek", tone: "night", r: cam([1.1, 1.2], [700, 560], undefined, kori((t) => <>{sen(t, 1300, kz(0.6).s, { mouth: "flat", look: 0.6 }, kz(0.6).y)}<g opacity={0.9}><rect x={180} y={300} width={200} height={760} fill="#0A0A0A" /><circle cx={300} cy={520} r={6} fill="#F2F2F2" opacity={0.7 + 0.3 * Math.sin(t * 2)} /><circle cx={326} cy={520} r={6} fill="#F2F2F2" opacity={0.7 + 0.3 * Math.sin(t * 2)} /></g></>)) },
  { c: "Saat tam üçte, çatıdan adım sesleri gelecek", tone: "night", saat: "03:00", r: cam([1.0, 1.1], [960, 540], undefined, (t) => <Cati t={t} man={1} />), sfx: "knock" },
  { c: "Ve sabah, yapmadığın bir şeyin suçlusu sen olacaksın", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.15]}><Kelepce t={t} close={ramp(t, a, a + 1.2)} /></TCam> },
  { c: "Peki seni buraya kim koydu", tone: "night", r: cam([1.15, 1.3], [960, 520], undefined, kori((t) => sen(t, 960, 1.4, { pose: P.think, mouth: "flat", brow: "worried" }, 1100))), html: q("KİM? NEDEN?", 96, 0.35, 860) },
  { c: "Bu hikâyede her ayrıntı önemli", tone: "warm", r: fotoYakin({}, [1.0, 1.25]), html: q("HER AYRINTI ÖNEMLİ", 78, 0.2, 960) },
  { c: "Sonunu kaçırmamak için abone olmayı unutma", tone: "night", ...gs("kapi.jpg", { z: [1.0, 1.06] }), html: (t, a) => <><Abone t={t} at={a + 0.4} />{kredi("kapi.jpg")(t, a, a)}</> },

  // ════════ BİZ KİMİZ ════════
  { c: "Bu kanaldaki hikâyeleri Adil yazıyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1, 1.04]}><rect width={1920} height={1080} fill="#1A1410" /><SesDalga x={960} y={900} t={t} w={900} c="#E8C27A" k={0.5} /></TCam>, html: (t, a) => <><div style={{ position: "absolute", left: 960 - 250, top: 120, width: 500, height: 500, borderRadius: "50%", overflow: "hidden", border: "10px solid #E8C27A", opacity: ramp(t, a, a + 0.5), transform: `scale(${0.8 + 0.2 * ramp(t, a, a + 0.5)})`, background: "#2A2018" }}><Img src={staticFile("img/k2r-23/adil.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div><Txt t={t} at={a + 0.5} text="ADIL · YAZAR" y={700} size={66} /></> },
  { c: "Bu hikâyeden önce Kapalıçarşı'nın kapılarını", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1, 1.06]}><Bin954 t={t} /></TCam>, html: tg("ARAŞTIRMA: KAPILAR · ÇATI · 1954 YANGINI", "#5A3A1E", 0.3) },
  { c: "Çizimleri ve kurguyu Ayla yapıyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1, 1.06]}><rect width={1920} height={1080} fill="#2A2018" /><g transform="translate(360,140) rotate(-2)"><rect width={1200} height={800} fill="#F4EEDF" /><g transform="scale(0.625)" filter="url(#aylaSepya)" opacity={0.25 + 0.75 * ramp(t, a, b)}><Koridor t={t} day={1} signs={SIGNS} /></g><defs><filter id="aylaSepya"><feColorMatrix type="matrix" values="0.36 0.62 0.13 0 0.08  0.32 0.56 0.11 0 0.06  0.25 0.44 0.09 0 0.04  0 0 0 1 0" /></filter></defs></g><g transform={`translate(${520 + 900 * ramp(t, a, b)},${780 - 300 * Math.abs(Math.sin((t - a) * 2))}) rotate(30)`}><rect x={-10} y={-160} width={20} height={160} fill="#E8B83A" /><path d="M-10,0 L0,30 L10,0Z" fill="#3A2A1E" /></g></TCam>, html: q("AYLA · ÇİZİM VE KURGU", 70, 0.1, 80) },
  { c: "Biz bir aileyiz", tone: "gold", ...kart("#1A1410", "ADIL · AYLA", "…VE SEN.", "#F2E2B8", "#E8742A") },

  // ════════ DURAK 1 · UYANIŞ ════════
  { c: "Gözlerini açıyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.3, 1.15]}><g opacity={ramp(t, a, a + 1.2)}>{dk((t2) => yat(sen, t2, 1250, 1000, 0.95, { eyes: ramp(t2, a + 0.6, a + 1.2) > 0.5 ? "squint" : "closed" }))(t)}</g><rect width={1920} height={540 * (1 - ramp(t, a, a + 1.4))} fill="#000" /><rect y={540 + 540 * ramp(t, a, a + 1.4)} width={1920} height={540} fill="#000" /></TCam>, html: tg("DURAK 1 · UYANIŞ", "#2F4F3E", 0.2, 60) },
  { c: "Yüzün yerde. Taş", tone: "night", r: cam([1.6, 1.8], [1050, 900], undefined, dk((t) => yat(sen, t, 1250, 1000, 0.95, { eyes: "squint", mouth: "frown" }))) },
  { c: "Başın zonkluyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.5, 1.6]} c0={[1050, 900]} shake={0.6}><g opacity={0.85 + 0.15 * Math.sin(t * 9)}>{dk((t2) => yat(sen, t2, 1250, 1000, 0.95, { eyes: "closed", mouth: "frown", brow: "worried" }))(t)}</g></TCam> },
  { c: "Burnuna bir koku geliyor", tone: "night", r: cam([1.4, 1.6], [400, 820], undefined, dk()), html: q("YÜN · TOZ · ESKİ HALI", 62, 0.3, 120) },
  { c: "Kepengin altındaki ince bir aralıktan", tone: "night", r: cam([1.6, 1.8], [960, 1000], undefined, dk(() => null, { slit: 1.6 })) },
  { c: "Doğruluyorsun. Etrafında halılar", tone: "night", r: cam([1.0, 1.08], [960, 560], undefined, dk((t) => otur(sen, t, 760, 860, 0.9, { mouth: "flat", look: -0.5, eyes: "wide" }))) },
  { c: "Montunun üstünde ince yün iplikleri", tone: "night", r: cam([2.4, 2.6], [760, 700], undefined, dk((t) => <>{otur(sen, t, 760, 860, 0.9, { mouth: "flat", lookY: 1 })}{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${700 + i * 26},${640 + (i % 2) * 30} q12,-14 24,0 t24,0`} stroke={i % 2 ? "#1F3A5F" : "#8E2A22"} strokeWidth={4} fill="none" />)}</>)), html: q("KIRMIZI · LACİVERT", 60, 0.4, 900) },
  { c: "Burası neresi", tone: "night", r: cam([1.2, 1.3], [760, 600], undefined, dk((t) => otur(sen, t, 760, 860, 0.9, { mouth: "o", brow: "worried", look: 0.3 }))) },
  { c: "Ve gözüne ilk takılan şey", tone: "night", r: cam([1.0, 1.9], [960, 540], [800, 330], dk((t) => otur(sen, t, 760, 860, 0.9, { mouth: "flat", lookY: -1, look: 0.2 }))) },
  { c: "Bir fotoğraf. Siyah beyaz", tone: "warm", r: fotoYakin({}, [1.0, 1.08]), html: q("SİYAH BEYAZ · KÖŞELERİ SARARMIŞ", 58, 0.3, 980) },
  { c: "Bir dükkânın önünde çekilmiş", tone: "warm", r: cam([1.3, 1.6], [960, 470], undefined, (t) => <g><rect width={1920} height={1080} fill="#3A2C22" /><FotoCerceve t={t} x={960} y={540} s={2.2} /></g>) },
  { c: "Orta yaşlı bir adam, elini", tone: "warm", r: cam([1.7, 1.85], [1000, 480], undefined, (t) => <g><rect width={1920} height={1080} fill="#3A2C22" /><FotoCerceve t={t} x={960} y={540} s={2.2} /></g>), html: q("ELİ, ÇOCUĞUN OMZUNDA", 62, 0.3, 980) },
  { c: "Çocuğun üstünde, kendisine üç beden büyük", tone: "warm", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.0, 2.2]} c0={[1110, 560]}><rect width={1920} height={1080} fill="#3A2C22" /><FotoCerceve t={t} x={960} y={540} s={2.2} /></TCam>, html: q("ÜÇ BEDEN BÜYÜK BİR ÖNLÜK", 62, 0.3, 980) },
  { c: "İkisi de objektife gülümsüyor", tone: "warm", r: fotoYakin({}, [1.6, 1.5]) },
  { c: "Bu adam kim? Bu çocuk kim", tone: "warm", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.5, 1.7]}><rect width={1920} height={1080} fill="#3A2C22" /><FotoCerceve t={t} x={960} y={540} s={2.2} /><circle cx={900} cy={340} r={110} fill="none" stroke="#E8C27A" strokeWidth={6} opacity={ramp(t, a + 0.3, a + 0.6)} /><circle cx={1120} cy={430} r={90} fill="none" stroke="#E8C27A" strokeWidth={6} opacity={ramp(t, a + 1.2, a + 1.5)} /></TCam> },
  { c: "Ve sen… burada ne arıyorsun", tone: "night", r: cam([1.3, 1.45], [760, 560], undefined, dk((t) => sen(t, 760, 1.0, { mouth: "flat", brow: "worried", look: -0.4 }, 1040))) },
  { c: "Elin cebine gidiyor. Telefon yok", tone: "night", r: cam([1.8, 2.0], [760, 760], undefined, dk((t) => sen(t, 760, 1.0, { pose: { l: [-20, 30], r: [-20, 30] }, mouth: "frown", lookY: 1 }, 1040))), html: q("TELEFON YOK", 80, 0.3, 120) },
  { c: "Saat kaç? Gün mü, gece mi", tone: "night", r: cam([1.2, 1.3], [760, 560], undefined, dk((t) => sen(t, 760, 1.0, { pose: P.shrug, mouth: "o", brow: "worried" }, 1040))), html: q("SAAT KAÇ?", 80, 0.2, 120) },
  { c: "Kepengi itiyorsun. Kıpırdamıyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.3, 1.4]} c0={[960, 760]} shake={0.4}><rect width={1920} height={1080} fill="#2A2622" /><rect x={160} y={200} width={1600} height={880} fill="#4A4D52" />{Array.from({ length: 22 }, (_, i) => <line key={i} x1={160} y1={200 + i * 40} x2={1760} y2={200 + i * 40} stroke="#33363A" strokeWidth={6} />)}<g transform="translate(0,90)">{sen(t, 960, 1.4, { pose: P.reach, mouth: "frown", brow: "angry", dir: 1 }, 1080)}</g></TCam>, html: q("DIŞARIDAN KİLİTLİ", 72, 0.5, 120) },
  { c: "Yumrukluyorsun. Demir inliyor", tone: "night", sfx: "knock", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.5, 1.5]} c0={[960, 700]} shake={1.2}><rect width={1920} height={1080} fill="#4A4D52" />{Array.from({ length: 28 }, (_, i) => <line key={i} x1={0} y1={i * 40} x2={1920} y2={i * 40} stroke="#33363A" strokeWidth={6} />)}{sen(t, 960, 1.5, { pose: P.point, mouth: "open", brow: "angry", talk: true }, 1180)}</TCam>, html: q("“Hey! Kimse yok mu?”", 76, 0.4, 860) },
  { c: "Cevap yok", tone: "night", r: cam([1.0, 1.05], [960, 540], undefined, dk(() => null, { slit: 0.6 })) },
  { c: "Ama dükkânın arkasında", tone: "night", r: cam([1.4, 1.6], [1660, 620], undefined, dk(() => null, { back: 0.35 })), html: q("ARALIK BİR KAPI", 66, 0.4, 120) },
  { c: "Oradan çıkıyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.3]} c0={[1400, 620]}>{dk((t2) => walk(t2, a, b, SEN, 1250, 1680, 0.9, { mouth: "flat" }, 1000), { back: 0.9 })(t)}</TCam> },
  { c: "Karanlık bir koridor. Tavanı kubbe kubbe", tone: "night", r: cam([1.0, 1.12], [960, 480], undefined, kori((t) => sen(t, 1360, kz(0.2).s, { mouth: "flat", lookY: -1, dir: -1 }, kz(0.2).y))), html: q("ACİL DURUM LAMBASI", 52, 0.6, 120) },
  { c: "İki yanda kepenkler. Hepsi inik", tone: "night", ...gs("kepenk.jpg", { z: [1.05, 1.15], c1: [1100, 540] }) },
  { c: "Bir kuyumcunun camının önünden geçiyorsun", tone: "night", saat: "23:47", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><Vitrin t={t} saat="23:47" /><g opacity={0.35}>{walk(t, a, b, SEN, 200, 1700, 1.6, { mouth: "flat" }, 1300)}</g></TCam>, html: tg("KUYUMCULAR", "#5A3A1E", 0.3) },
  { c: "Hepsi aynı şeyi söylüyor", tone: "night", saat: "23:47", r: vit("23:47", [2.0, 2.3]), html: q("23:47", 120, 0.4, 860) },
  { c: "Ve burayı tanıyorsun. Kapalıçarşı", tone: "night", ...gs("tavan.jpg", { z: [1.0, 1.1], c1: [960, 420] }, undefined, q("KAPALIÇARŞI", 100, 0.5, 860)) },
  { c: "Gündüz binlerce insanın omuz omuza", tone: "warm", ...fs("kalabalik.jpg", { z: [1.02, 1.1] }) },
  { c: "Şimdi tek bir ses yok", tone: "night", ...gs("kalabalik.jpg", { z: [1.1, 1.02], dark: 0.82, blur: 2 }, (t) => sen(t, 960, 0.9, { mouth: "flat" }, 1060)) },
  { c: "Bir an arkanda bir tıkırtı duyuyorsun", tone: "night", sfx: "tick", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.6, 1.7]} c0={[400, 700]}><g transform={`translate(${Math.sin(t * 40) * 3 * (1 - ramp(t, a + 0.3, a + 1.2))},0)`}>{kori()(t)}</g></TCam> },
  { c: "Dönüyorsun. Kimse yok", tone: "night", r: cam([1.15, 1.2], [960, 600], undefined, kori((t) => sen(t, 960, 1.3, { dir: -1, mouth: "o", eyes: "wide", brow: "worried" }, 1090))) },
  { c: "Rüzgâr mı", tone: "night", r: cam([1.0, 1.06], [960, 480], undefined, kori()), html: q("KAPALI BİR ÇARŞIDA RÜZGÂR MI?", 64, 0.3, 860) },
  { c: "Bir kapıya koşuyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><KapiIc t={t}>{kos(t, a, a + 1.6, SEN, 200, 900, 1.1, { mouth: "open", brow: "worried" }, 1080)}</KapiIc></TCam> },
  { c: "Bir sonrakine. Kilitli", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.25]} c0={[960, 700]} shake={0.5}><KapiIc t={t} shake={1}>{sen(t, 960, 1.2, { pose: P.reach, mouth: "frown", brow: "angry" }, 1100)}</KapiIc></TCam>, html: tg("BEYAZIT KAPISI · KİLİTLİ", "#2F4F3E", 0.2) },
  { c: "Bir sonrakine. Kilitli", tone: "night", ...gs("kapi_detay.jpg", { z: [1.1, 1.2], dark: 0.7 }, undefined, tg("NURUOSMANİYE KAPISI · KİLİTLİ", "#2F4F3E", 0.2)) },
  { c: "Bağırıyorsun", tone: "night", r: cam([1.3, 1.5], [960, 560], undefined, kori((t) => sen(t, 960, 1.4, { pose: P.cheer, mouth: "open", talk: true, brow: "worried" }, 1120))), html: q("“Kimse var mı?!”", 84, 0.3, 860) },
  { c: "Sesin kubbelere çarpıyor", tone: "night", ...gs("tavan.jpg", { z: [1.25, 1.0], c0: [960, 300] }) },
  { c: "Kapının demir parmaklıklarının arasından", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.3]} c0={[960, 640]}><KapiIc t={t} taxi={1} /></TCam> },
  { c: "Dünya orada. Üç adım ötede", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.1, 1.15]}><KapiIc t={t} taxi={1}>{sen(t, 960, 1.15, { pose: P.hold, mouth: "flat", dir: 1, look: 0.2 }, 1110)}</KapiIc></TCam>, html: q("ÜÇ ADIM ÖTEDE", 76, 0.4, 120) },
  { c: "Yirmi bir kapı. Hepsi kapalı", tone: "night", ...gs("kepenk.jpg", { z: [1.2, 1.02] }) },
  { c: "Ve tüm çarşıda tek bir ruh yok", tone: "night", r: cam([0.9, 1.0], [960, 500], undefined, kori((t) => sen(t, 960, kz(2).s, { mouth: "flat" }, kz(2).y))) },
  { c: "En azından öyle sanıyorsun", tone: "night", r: cam([1.4, 1.6], [300, 600], undefined, kori()) },
  { c: "Duvara yaslanıyorsun", tone: "night", r: cam([1.25, 1.35], [960, 620], undefined, kori((t) => otur(sen, t, 960, 900, 1.2, { mouth: "flat", eyes: "closed", sweat: true }))) },

  // ── geri dönüş (sıcak) ──
  { c: "Öğleden sonra. Günün son teslimatı", tone: "gold", ...fs("gunduz.jpg", { z: [1.02, 1.1], tint: "#FFB45A", tintOp: 0.15 }, (t, a, b) => walk(t, a, b, SEN, 300, 1100, 0.75, { holdR: <rect x={-40} y={-40} width={80} height={60} fill="#C99A62" />, mouth: "smile" }, 1080), tg("GERİ DÖNÜŞ · DÜN ÖĞLEDEN SONRA", "#B5652E", 0.2)) },
  { c: "Paket bir halıcıya gidiyor", tone: "gold", ...fs("hali_dukkan.jpg", { z: [1.0, 1.1], tint: "#FFB45A", tintOp: 0.12 }, undefined, tg("HALICILAR SOKAĞI", "#2F7A4A", 0.3)) },
  { c: "Adam seni gülümseyerek karşılıyor", tone: "gold", r: cam([1.0, 1.08], [960, 540], undefined, kenanDk((t) => <>{yesilTabela(t)}{kenan(t, 1200, 1.0, { pose: P.wave, mouth: "grin", eyes: "happy", dir: -1 })}{sen(t, 700, 1.0, { holdR: <rect x={-40} y={-40} width={80} height={60} fill="#C99A62" />, mouth: "smile" })}</>)) },
  { c: "Gel gel, otur", tone: "gold", r: cam([1.2, 1.3], [1000, 560], undefined, kenanDk((t) => <>{kenan(t, 1250, 1.0, { pose: P.point, mouth: "grin", talk: true, dir: -1 })}{otur(sen, t, 760, 860, 0.95, { mouth: "smile" })}</>)), html: q("“Gel gel, otur. Bir çay iç.”", 70, 0.2, 860) },
  { c: "Telefonuna bakıyor", tone: "gold", r: cam([1.6, 1.8], [1000, 620], undefined, kenanDk((t) => <>{kenan(t, 1150, 1.0, { pose: P.hand, mouth: "smile", talk: true, dir: -1, lookY: 0.6 })}{otur(sen, t, 820, 860, 0.95, { pose: P.phone, mouth: "smile" })}</>)), html: q("“Şarjın bitiyor be. Ver, takayım.”", 64, 0.3, 860) },
  { c: "Telefonunu veriyorsun", tone: "gold", r: cam([2.0, 2.2], [980, 660], undefined, kenanDk((t) => <>{kenan(t, 1110, 1.0, { pose: P.reach, mouth: "smile", dir: -1 })}{otur(sen, t, 820, 860, 0.95, { pose: P.reach, mouth: "smile" })}<rect x={950} y={600} width={40} height={74} rx={8} fill="#15181E" /></>)) },
  { c: "Çay geliyor. İnce belli bardakta", tone: "gold", r: cam([1.6, 1.8], [960, 620], undefined, (t) => <g><rect width={1920} height={1080} fill="#6B4A2E" /><rect x={0} y={720} width={1920} height={360} fill="#8A6038" />{cayEl(t, 960, 720)}<rect width={1920} height={1080} fill="#FFB45A" opacity={0.08} /></g>), html: q("TAVŞAN KANI", 70, 0.5, 140) },
  { c: "Adam keyifli", tone: "gold", r: cam([1.1, 1.2], [1000, 540], undefined, kenanDk((t) => <>{kenan(t, 1250, 1.0, { pose: P.hips, mouth: "grin", talk: true, dir: -1, eyes: "happy" })}{otur(sen, t, 760, 860, 0.95, { mouth: "smile", holdR: cay(0.32) })}</>)) },
  { c: "Bu çarşıyı cebim gibi bilirim", tone: "gold", r: cam([1.7, 1.9], [1250, 520], undefined, kenanDk((t) => kenan(t, 1250, 1.0, { pose: P.point, mouth: "grin", talk: true, dir: -1, eyes: "happy" }))), html: q("“Bu çarşıyı cebim gibi bilirim.”", 70, 0.15, 860) },
  { c: "Çayın bir yudumu. Biraz acı", tone: "gold", r: cam([1.8, 2.0], [760, 600], undefined, kenanDk((t) => otur(sen, t, 760, 860, 0.95, { mouth: "flat", brow: "worried", pose: P.hand, holdR: cay(0.32) }))) },
  { c: "Bir yudum daha. Başın ağırlaşıyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.3, 1.4]} c0={[860, 560]}><g transform={donme(t, a, 0.5)}>{kenanDk((t2) => <>{kenan(t2, 1250, 1.0, { mouth: "smile", dir: -1, look: -0.6 })}{otur(sen, t2, 760, 860, 0.95, { mouth: "flat", eyes: "squint" })}</>)(t)}</g></TCam> },
  { c: "Halılar yavaşça dönmeye başlıyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.5]}><g transform={donme(t, a, 2)} opacity={1 - ramp(t, b - 0.8, b)}>{kenanDk(() => null)(t)}</g><rect width={1920} height={1080} fill="#000" opacity={ramp(t, b - 0.8, b)} /></TCam> },

  // ── şimdi ──
  { c: "Ve şimdi, karanlığın içinden bir ses geliyor", tone: "night", r: cam([1.0, 1.08], [960, 540], undefined, kori((t) => otur(sen, t, 960, 900, 1.2, { mouth: "flat", eyes: "wide", look: -0.7 }))) },
  { c: "Tık", tone: "night", sfx: "tick", r: cam([1.6, 1.7], [400, 980], undefined, kori()) },
  { c: "Tık", tone: "night", sfx: "tick", r: cam([1.8, 1.9], [1500, 980], undefined, kori()) },
  { c: "Adımlar", tone: "night", r: cam([1.3, 1.35], [960, 620], undefined, kori((t) => otur(sen, t, 960, 900, 1.2, { mouth: "o", eyes: "wide", look: 0.7, brow: "worried" }))), html: q("ADIMLAR", 90, 0.2, 120) },
  { c: "Sonra başka bir ses. Yerde sürüklenen", tone: "night", r: cam([1.2, 1.3], [960, 560], undefined, kori((t) => <g opacity={0.55}><Cuval x={lerp(1300, 1100, (t % 6) / 6)} y={kz(2.4).y} s={kz(2.4).s * 0.8} /></g>)) },
  { c: "Ve uzakta, bir meyve suyu dükkânında", tone: "night", r: cam([1.0, 1.2], [960, 520], undefined, (t) => <Buzdolabi t={t} open={1} missing={false} simit={false} />) },
  { c: "Nefesini tutuyorsun", tone: "night", r: cam([2.0, 2.1], [960, 560], undefined, kori((t) => otur(sen, t, 960, 900, 1.2, { mouth: "flat", eyes: "wide" }))) },
  { c: "Burada yalnız değilsin", tone: "night", ...kart("#060809", "BURADA YALNIZ DEĞİLSİN.", undefined, "#9BF0C8") },

  // ════════ DURAK 2 · GÖLGE ════════
  { c: "Sesin peşinden gidiyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{kori((t2) => walk(t2, a, b, SEN, 1500, 800, kz(0.5).s, { mouth: "flat", brow: "worried" }, kz(0.5).y))(t)}</TCam>, html: tg("DURAK 2 · GÖLGE", "#2F4F3E", 0.2, 60) },
  { c: "Meyve suyu dükkânı", tone: "night", r: cam([1.1, 1.3], [990, 420], undefined, (t) => <Buzdolabi t={t} open={1} missing simit={false} />), html: q("BİR ŞİŞE EKSİK", 72, 0.5, 980) },
  { c: "Yerde yarım bir simit", tone: "night", r: cam([2.2, 2.4], [560, 940], undefined, (t) => <Buzdolabi t={t} open={1} missing simit />) },
  { c: "Koridorun sonunda bir gölge kımıldıyor", tone: "night", r: cam([1.2, 1.4], [960, 500], undefined, kori((t) => <g opacity={0.95}><TFig x={1000 + Math.sin(t * 0.8) * 30} y={kz(3).y} s={kz(3).s} o={{ ...EMIN, top: "#111", top2: "#0A0A0A" }} t={t} pose={P.back} /><Cuval x={1080} y={kz(3).y} s={kz(3).s * 0.8} /></g>)) },
  { c: "Kim var orada", tone: "night", r: cam([1.3, 1.4], [960, 600], undefined, kori((t) => sen(t, 960, 1.3, { pose: P.point, mouth: "open", talk: true, brow: "angry" }, 1100))), html: q("“Kim var orada?”", 80, 0.2, 860) },
  { c: "Cevap yok. Gölge çuvalı bırakıyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.4, 1.5]} c0={[1040, 560]}>{kori((t2) => <>{kos(t2, a + 0.6, b, { ...EMIN, top: "#111", top2: "#0A0A0A" }, 1000, 1500, kz(3).s, {}, kz(3).y)}<Cuval x={1080} y={kz(3).y} s={kz(3).s * 0.8} /></>)(t)}</TCam> },
  { c: "Peşinden koşuyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{kori((t2) => kos(t2, a, b, SEN, 300, 1700, kz(0.3).s, { mouth: "open", brow: "angry" }, kz(0.3).y))(t)}</TCam> },
  { c: "Sağa. Sola. Bir daha sağa", tone: "night", r: (t, a, b) => { const k = Math.floor((t - a) / 0.8) % 3; return <TCam t={t} a={a} b={b} z={[1.1, 1.2]}><g transform={k === 1 ? "translate(1920,0) scale(-1,1)" : undefined}>{kori(() => null, { seed: k })(t)}</g></TCam>; }, html: q("SAĞA · SOLA · SAĞA", 76, 0.1, 860) },
  { c: "Sokaklar birbirine benziyor", tone: "night", ...gs("koridor.jpg", { z: [1.15, 1.02] }) },
  { c: "Duvardaki eski tabelalar geçip gidiyor", tone: "night", r: (t, a) => <g transform={`translate(${-((t - a) * 260) % 1920},0)`}>{[0, 1].map((k) => <g key={k} transform={`translate(${k * 1920},0)`}><rect width={1920} height={1080} fill="#221F1C" />{["KALPAKÇILAR", "YAĞLIKÇILAR", "FESÇİLER", "SAHAFLAR"].map((s2, i) => <g key={i} transform={`translate(${240 + i * 480},${300 + (i % 2) * 120})`}><rect x={-200} y={-60} width={400} height={110} rx={8} fill={["#2F4F3E", "#1E3A5F", "#7A1E1E", "#5A3A1E"][i]} /><text y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill="#F3E2B0">{s2}</text></g>)}<rect y={700} width={1920} height={380} fill="#2A2622" /></g>)}<rect width={1920} height={1080} fill="#06080C" opacity={0.35} /></g> },
  { c: "Bir köşeyi dönüyorsun. Ve duruyorsun", tone: "night", r: cam([1.15, 1.2], [960, 600], undefined, kori((t) => sen(t, 960, 1.25, { mouth: "open", eyes: "wide", sweat: true }, 1090))) },
  { c: "Kimse yok", tone: "night", r: cam([0.95, 1.0], [960, 500], undefined, kori()) },
  { c: "Ama bir nefes sesi duyuyorsun", tone: "night", r: cam([1.3, 1.45], [1300, 560], undefined, kori((t) => <g><rect x={1220} y={180} width={180} height={900} fill="#3A342E" /><rect x={1210} y={160} width={200} height={40} fill="#4A443E" /><ellipse cx={1440} cy={520} rx={18} ry={12} fill="#DDE" opacity={0.15 * (0.5 + 0.5 * Math.sin(t * 3))} /></g>)), html: q("SÜTUNUN ARKASINDA", 60, 0.5, 120) },
  { c: "Yavaşça yaklaşıyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.3]} c0={[1100, 600]}>{kori((t2) => <>{walk(t2, a, b, SEN, 500, 1050, 1.1, { mouth: "flat", brow: "worried", pose: P.reach }, 1060)}<rect x={1220} y={180} width={180} height={900} fill="#3A342E" /></>)(t)}</TCam> },
  { c: "Tam o anda, öbür taraftan bir şişe yere düşüyor", tone: "night", sfx: "pop", r: cam([1.8, 1.9], [500, 960], undefined, (t) => <g>{kori()(t)}<g transform={`translate(${400 + ((t * 120) % 300)},1000) rotate(${t * 300})`}><rect x={-20} y={-60} width={40} height={110} rx={10} fill="#F28C28" opacity={0.85} /><rect x={-10} y={-80} width={20} height={24} fill="#333" /></g></g>) },
  { c: "Kafanı çeviriyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.15, 1.2]}>{kori((t2) => <>{sen(t2, 700, 1.1, { dir: -1, mouth: "o", eyes: "wide" }, 1060)}{kos(t2, a + 0.5, b, { ...EMIN, top: "#111", top2: "#0A0A0A" }, 1300, 1900, 1.1, {}, 1060)}<rect x={1220} y={180} width={180} height={900} fill="#3A342E" /></>)(t)}</TCam> },
  { c: "Seni kandırdı", tone: "night", r: cam([1.3, 1.4], [960, 560], undefined, kori((t) => sen(t, 960, 1.3, { pose: P.hips, mouth: "frown", brow: "angry" }, 1100))), html: q("ÇARŞIYI SENDEN İYİ BİLİYOR", 64, 0.3, 860) },
  { c: "Kim bu? Bir hırsız mı", tone: "night", r: cam([1.0, 1.06], [960, 540], undefined, (t) => <Kubbe t={t} />), html: q("HIRSIZ MI? SENİ BURAYA KOYAN MI?", 58, 0.2, 860) },
  { c: "Ya da seni burada tutmak isteyen biri mi", tone: "night", ...gs("kapi_detay.jpg", { z: [1.2, 1.3], dark: 0.8 }) },
  { c: "Geri dönüyorsun. Çuvala yaklaşıyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.35]} c0={[1000, 700]}>{kori((t2) => <>{sen(t2, 760, 1.1, { pose: P.reach, mouth: "flat" }, 1060)}<Cuval x={1120} y={1060} s={0.9} open={ramp(t2, a + 1, a + 2)} /></>)(t)}</TCam>, html: q("KARTON · PLASTİK ŞİŞE", 64, 0.5, 120) },
  { c: "Kim gece yarısı, kilitli bir çarşıda karton toplar", tone: "night", r: cam([1.6, 1.8], [1120, 760], undefined, kori(() => <Cuval x={1120} y={1060} s={0.9} open={1} />)) },
  { c: "Uyandığın dükkâna geri dönüyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}>{dk((t2) => walk(t2, a, b, SEN, 1680, 1200, 0.9, { mouth: "flat" }, 1000), { back: 0.9 })(t)}</TCam> },
  { c: "Ve olduğun yerde kalıyorsun", tone: "night", r: cam([1.2, 1.25], [1100, 600], undefined, dk((t) => sen(t, 1200, 0.95, { mouth: "o", eyes: "wide", dir: -1, lookY: 1 }, 1000))) },
  { c: "Az önce yattığın yerin hemen yanında", tone: "night", r: cam([2.0, 2.2], [880, 940], undefined, dk(() => <g><rect x={820} y={860} width={44} height={130} rx={12} fill="#BFE6F5" opacity={0.85} /><rect x={830} y={840} width={24} height={26} fill="#2C6FB5" /><ellipse cx={980} cy={960} rx={90} ry={40} fill="#C68A4A" /><path d="M910,950 q70,-40 140,0" stroke="#A86A2E" strokeWidth={6} fill="none" /></g>)), html: q("BİR ŞİŞE SU · BİR SOMUN EKMEK", 60, 0.5, 120) },
  { c: "Biri buraya gelmiş. Sen uyurken", tone: "night", r: cam([1.0, 1.1], [960, 540], undefined, dk(() => <g><rect x={820} y={860} width={44} height={130} rx={12} fill="#BFE6F5" opacity={0.85} /><ellipse cx={980} cy={960} rx={90} ry={40} fill="#C68A4A" /></g>, { back: 0.5 })) },
  { c: "Bu bir dost mu? Yoksa bir tuzak mı", tone: "night", r: cam([1.4, 1.5], [960, 540], undefined, dk((t) => otur(sen, t, 960, 860, 0.95, { mouth: "flat", brow: "worried", pose: P.think }))), html: q("DOST MU? TUZAK MI?", 76, 0.3, 120) },
  { c: "Bir karar veriyorsun", tone: "night", r: cam([1.8, 2.0], [960, 520], undefined, dk((t) => otur(sen, t, 960, 860, 0.95, { mouth: "flat", brow: "angry", eyes: "squint" }))) },
  { c: "Bir lokantanın mutfağının yanına saklanıyorsun", tone: "night", r: cam([1.1, 1.2], [700, 600], undefined, kori((t) => <>{otur(sen, t, 560, 900, 1.15, { mouth: "flat", eyes: "squint", look: 0.8 })}<rect x={300} y={500} width={140} height={580} fill="#2A2420" /><Tencere x={420} y={1040} s={0.6} /></>)), html: tg("LOKANTA", "#7A1E1E", 0.3) },
  { c: "Dakikalar geçiyor", tone: "night", r: vit("02:31", [1.0, 1.08]) },
  { c: "Sonra adımlar. Gölge geri geliyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.05]}>{kori((t2) => walk(t2, a, b, { ...EMIN, top: "#111", top2: "#0A0A0A" }, 1300, 1000, kz(1.6).s, {}, kz(1.6).y))(t)}</TCam> },
  { c: "Ama mutfağa gitmiyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.08]}><Cesme t={t} flow={0}>{walk(t, a, b, { ...EMIN, top: "#111", top2: "#0A0A0A" }, 1600, 1100, 0.9, {}, 1000)}</Cesme></TCam>, html: tg("ESKİ ÇEŞME · ANA CADDE", "#2F4F3E", 0.4) },
  { c: "Avuçlarını musluğun altına tutuyor", tone: "night", sfx: "splash", r: cam([1.6, 1.8], [960, 700], undefined, (t) => <Cesme t={t} flow={1}>{emin(t, 1010, 0.9, { pose: P.hold, dir: -1, lookY: 1, mouth: "flat" }, 1000)}</Cesme>) },
  { c: "Çarşıyı evi gibi biliyor", tone: "night", ...gs("cesme.jpg", { z: [1.05, 1.12] }) },
  { c: "Şimdi", tone: "night", r: cam([1.4, 1.4], [960, 560], undefined, kori((t) => sen(t, 960, 1.3, { pose: P.run, mouth: "open", brow: "angry" }, 1100)), 1.5), html: q("ŞİMDİ!", 120, 0.05, 860) },
  { c: "Üstüne atlıyorsun", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.3]} c0={[960, 760]} shake={1}><Cesme t={t} flow={0.6}>{kos(t, a, a + 0.7, SEN, 500, 900, 1.0, { pose: P.dive, mouth: "open" }, 960)}{emin(t, 1010, 0.9, { pose: P.shock, dir: -1, mouth: "o", eyes: "wide" }, 1000)}</Cesme></TCam> },
  { c: "Yere yuvarlanıyorsunuz", tone: "night", sfx: "boom", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.4, 1.5]} c0={[960, 900]} shake={1.4}><Cesme t={t} flow={0.3}>{yat(sen, t, 860, 960, 0.9, { eyes: "squint", mouth: "frown" })}{yat(emin, t, 1060, 1000, 0.85, { eyes: "wide", mouth: "open" })}<g transform="translate(1180,1060) scale(0.8)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-120 + i * 46} y={-60} width={30} height={60} rx={10} fill="#1A1A1A" />)}</g></Cesme></TCam>, html: q("ELLERİ KARTONDAN SİMSİYAH", 58, 0.5, 120) },
  { c: "Fener yere düşüyor", tone: "night", r: (t, a) => <g><rect width={1920} height={1080} fill="#151310" /><rect y={760} width={1920} height={320} fill="#1E1B18" />{fener(960, 900, (t - a) * 140, 0.35)}<g transform={`translate(960,900) rotate(${(t - a) * 140})`}><rect x={-60} y={-24} width={120} height={48} rx={10} fill="#2A2E33" /><circle cx={60} cy={0} r={22} fill="#FFF3C4" /></g>{Math.sin((t - a) * 2.44) > 0.6 && <g opacity={0.8}>{emin(t, 1400, 1.2, { mouth: "open", eyes: "wide", brow: "worried", dir: -1 }, 1300)}</g>}</g> },
  { c: "Polis misin", tone: "night", r: cam([1.8, 2.0], [1000, 560], undefined, (t) => <Cesme t={t} flow={0.2}>{emin(t, 1010, 0.95, { pose: P.shock, mouth: "open", talk: true, eyes: "wide", brow: "worried", dir: -1 }, 1040)}{fener(500, 700, -10, 0.25)}</Cesme>), html: q("“Polis misin?!”", 84, 0.1, 860) },
  { c: "Hayır! Ben de kilitli kaldım", tone: "night", r: cam([1.6, 1.8], [800, 560], undefined, (t) => <Cesme t={t} flow={0.2}>{sen(t, 820, 0.95, { pose: P.shrug, mouth: "open", talk: true, brow: "worried" }, 1040)}</Cesme>), html: q("“Hayır! Ben de kilitli kaldım!”", 74, 0.1, 860) },
  { c: "Bir an ikiniz de duruyorsunuz", tone: "night", r: cam([1.2, 1.25], [960, 620], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(sen, t, 760, 900, 0.9, { mouth: "open", sweat: true })}{otur(emin, t, 1160, 900, 0.85, { mouth: "open", dir: -1, sweat: true })}</Cesme>) },
  { c: "Ve konuşmaya başlıyor", tone: "night", r: cam([1.5, 1.6], [1160, 600], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(emin, t, 1160, 900, 0.85, { mouth: "flat", talk: true, dir: -1, lookY: 0.5 })}</Cesme>) },
  { c: "Yaşlı bir ustanın yanında çalışıyormuş", tone: "warm", r: cam([1.0, 1.08], [960, 540], undefined, dk((t) => <>{nuri(t, 600, 0.95, { pose: P.point, mouth: "smile", talk: true }, 1000)}{emin(t, 1100, 0.9, { pose: P.hold, mouth: "smile", holdR: <rect x={-90} y={-30} width={180} height={50} rx={14} fill="#8E2A22" />, dir: -1 }, 1000)}</>, { night: 0, slit: 0 })), html: q("HALI TAŞIYOR · DÜKKÂNI SÜPÜRÜYOR", 58, 0.4, 120) },
  { c: "Geceleri de dükkânda uyuyormuş. Gizlice", tone: "night", r: cam([1.3, 1.4], [800, 820], undefined, dk((t) => yat(emin, t, 760, 960, 0.85, { eyes: "closed" }))), html: q("GİZLİCE", 80, 0.4, 120) },
  { c: "Suyu ve ekmeği de o bırakmış", tone: "night", r: cam([1.6, 1.8], [1100, 620], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(emin, t, 1160, 900, 0.85, { mouth: "smile", dir: -1, eyes: "happy" })}</Cesme>) },
  { c: "Sonra sana bakıyor", tone: "night", r: cam([2.2, 2.4], [1160, 520], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(emin, t, 1160, 900, 0.85, { mouth: "frown", dir: -1, brow: "worried", eyes: "wide" })}</Cesme>) },
  { c: "Kimseye seslenme abi. Ne olur", tone: "night", r: cam([1.8, 1.9], [1160, 560], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(emin, t, 1160, 900, 0.85, { mouth: "open", talk: true, dir: -1, brow: "worried", pose: P.hold })}</Cesme>), html: q("“Kimseye seslenme abi. Ne olur.”", 70, 0.1, 860) },
  { c: "Beni burada uyurken bulurlarsa", tone: "night", r: cam([1.3, 1.4], [960, 580], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(sen, t, 760, 900, 0.9, { mouth: "flat", look: 0.6 })}{otur(emin, t, 1160, 900, 0.85, { mouth: "open", talk: true, dir: -1, brow: "worried" })}</Cesme>), html: q("“…usta ruhsatını kaybeder.”", 66, 0.35, 860) },
  { c: "Ve sonra, söz arasında, bir şey daha söylüyor", tone: "night", r: cam([1.6, 1.7], [1160, 560], undefined, (t) => <Cesme t={t} flow={0.2}>{otur(emin, t, 1160, 900, 0.85, { mouth: "flat", talk: true, dir: -1, look: 0.4 })}</Cesme>) },
  { c: "Zaten bu gece çatıda tamirat var", tone: "night", r: cam([1.0, 1.1], [960, 760], undefined, (t) => <Cati t={t} />), html: both(q("“Bu gece çatıda tamirat var. Bekçiler yukarı çıkmaz.”", 56, 0.1, 120), tg("ÇATI · TAMİRAT", "#5A3A1E", 0.6, 960)) },

  // ════════ DURAK 3 · ÜÇ ════════
  { c: "Ustanın dükkânının önünde oturuyorsunuz", tone: "night", r: cam([1.0, 1.08], [960, 600], undefined, kori((t) => <>{otur(sen, t, 760, 900, 1.05, { mouth: "flat" })}{otur(emin, t, 1160, 900, 0.98, { mouth: "flat", dir: -1 })}<g transform="translate(960,1040)"><rect x={-40} y={-20} width={80} height={36} rx={8} fill="#2A2E33" /><circle cx={40} cy={-2} r={12} fill="#FFF3C4" /></g>{fener(1000, 1030, -90, 0.15)}</>)), html: tg("DURAK 3 · ÜÇ", "#2F4F3E", 0.2, 60) },
  { c: "O anlatıyor önce", tone: "night", r: cam([1.5, 1.6], [1160, 640], undefined, kori((t) => otur(emin, t, 1160, 900, 0.98, { mouth: "flat", talk: true, dir: -1 }))) },
  { c: "Akşam, kepenkler inince karton toplamaya çıktım", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{dk((t2) => <>{yat(sen, t2, 900, 1000, 0.95)}<g transform="translate(1050,980)"><rect x={-200} y={-20} width={400} height={40} fill="#8E2A22" /><rect x={-180} y={-10} width={360} height={14} fill="#E8C27A" /></g>{walk(t2, a, b, EMIN, 1680, 1400, 0.9, { mouth: "o", eyes: "wide", holdR: <rect x={-50} y={-50} width={100} height={70} fill="#C99A62" /> }, 1000)}</>, { back: 0.9 })(t)}</TCam>, html: q("“…yanında açılmış bir halı.”", 64, 0.5, 860) },
  { c: "Korktum. Saklandım", tone: "night", r: cam([1.2, 1.3], [500, 600], undefined, kori((t) => <>{sen(t, 1400, kz(0.6).s, { mouth: "flat" }, kz(0.6).y)}<g>{emin(t, 330, 1.0, { mouth: "flat", eyes: "wide", dir: 1 }, 1080)}<rect x={0} y={300} width={300} height={780} fill="#0A0A0A" /></g></>)) },
  { c: "Demek o tıkırtılar, o gölgeler", tone: "night", r: cam([1.4, 1.5], [960, 600], undefined, kori((t) => otur(sen, t, 760, 900, 1.05, { mouth: "flat", look: 0.6, brow: "up" }))) },
  { c: "Sonra sen anlatıyorsun", tone: "night", r: cam([1.3, 1.4], [800, 600], undefined, kori((t) => <>{otur(sen, t, 760, 900, 1.05, { mouth: "flat", talk: true })}{otur(emin, t, 1160, 900, 0.98, { mouth: "flat", dir: -1 })}</>)), html: q("TESLİMAT · ÇAY · TELEFON", 62, 0.4, 120) },
  { c: "Hangi halıcı", tone: "night", r: cam([1.8, 1.9], [1160, 600], undefined, kori((t) => otur(emin, t, 1160, 900, 0.98, { mouth: "open", talk: true, dir: -1, brow: "up" }))), html: q("“Hangi halıcı?”", 80, 0.1, 860) },
  { c: "Halıcılar sokağının başında", tone: "gold", r: cam([1.0, 1.1], [960, 300], undefined, kenanDk((t) => yesilTabela(t))), html: q("KAPISINDA YEŞİL BİR TABELA", 64, 0.3, 860) },
  { c: "Yüzü değişiyor", tone: "night", r: cam([2.4, 2.6], [1160, 520], undefined, kori((t) => otur(emin, t, 1160, 900, 0.98, { mouth: "flat", dir: -1, eyes: "squint", brow: "worried" }))) },
  { c: "Kenan", tone: "gold", r: cam([1.4, 1.6], [960, 520], undefined, kenanDk((t) => kenan(t, 960, 1.05, { mouth: "smile", eyes: "squint" }))), html: q("“Kenan.”", 110, 0.1, 860) },
  { c: "Ustayla aralarında bir şey var", tone: "warm", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}><Foto n="gunduz.jpg" tint="#FFB45A" tintOp={0.15} dark={0.15} />{walk(t, a, b, NURI, 300, 860, 0.7, { mouth: "flat", dir: 1 }, 1060)}{walk(t, a, b, KENAN, 1700, 1100, 0.7, { mouth: "flat", look: 0.6 }, 1060)}</TCam>, html: both(q("YILLARDIR KONUŞMAZLAR", 64, 0.4, 120), kredi("gunduz.jpg")) },
  { c: "Ve kafanda bir soru büyümeye başlıyor", tone: "night", r: cam([1.3, 1.5], [760, 560], undefined, kori((t) => otur(sen, t, 760, 900, 1.05, { mouth: "flat", pose: P.think }))) },
  { c: "Bir adam seni uyutuyor", tone: "night", r: (t, a, b) => { const k = Math.min(2, Math.floor((t - a) / ((b - a) / 3))); return <TCam t={t} a={a} b={b} z={[1.04, 1.1]}><rect width={1920} height={1080} fill="#14100C" />{[0, 1, 2].map((i) => <g key={i} opacity={i <= k ? 1 : 0.15} transform={`translate(${360 + i * 600},540)`}><rect x={-250} y={-200} width={500} height={400} rx={20} fill="#2A1E16" stroke="#E8C27A" strokeWidth={4} />{i === 0 && <g transform="translate(0,90)">{cay(1.1)}</g>}{i === 1 && <rect x={-50} y={-90} width={100} height={180} rx={16} fill="#15181E" />}{i === 2 && <g transform="translate(0,170) scale(0.5)"><HaliYigin x={0} y={0} w={500} n={8} /></g>}<text y={250} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill="#F2E2B8">{["UYUTUYOR", "TELEFONU ALIYOR", "USTANIN DÜKKÂNI"][i]}</text></g>)}</TCam>; } },
  { c: "Neden", tone: "night", ...kart("#0A0806", "NEDEN?", undefined, "#E8C27A") },
  { c: "Senin telefonun var mı", tone: "night", r: cam([1.3, 1.4], [960, 600], undefined, kori((t) => <>{otur(sen, t, 760, 900, 1.05, { mouth: "open", talk: true })}{otur(emin, t, 1160, 900, 0.98, { mouth: "flat", dir: -1 })}</>)) },
  { c: "Yok abi. Olsa satardım", tone: "night", r: cam([1.7, 1.8], [1160, 580], undefined, kori((t) => otur(emin, t, 1160, 900, 0.98, { mouth: "smile", talk: true, dir: -1, pose: P.shrug }))), html: q("“Yok abi. Olsa satardım.”", 72, 0.1, 860) },
  { c: "Cevabı bilmiyorsun", tone: "night", r: cam([2.0, 2.1], [760, 560], undefined, kori((t) => otur(sen, t, 760, 900, 1.05, { mouth: "frown", brow: "worried" }))) },
  { c: "Saatler geçiyor", tone: "night", r: cam([1.1, 1.2], [960, 760], undefined, dk((t) => <>{yat(emin, t, 1000, 980, 0.85)}{otur(sen, t, 600, 860, 0.9, { mouth: "flat", eyes: "open" })}</>)) },
  { c: "Kuyumcunun saatleri tıklıyor", tone: "night", saat: "02:59", sfx: "tick", r: vit("02:59", [1.4, 1.6], [960, 540]), html: tg("KUYUMCULAR", "#5A3A1E", 0.3) },
  { c: "Ve üç", tone: "night", saat: "03:00", r: vit("03:00", [2.0, 2.2], [960, 540]), html: q("03:00", 120, 0.1, 860) },
  { c: "Tık", tone: "night", sfx: "knock", r: cam([1.0, 1.04], [960, 400], undefined, kori()) },
  { c: "Tık", tone: "night", sfx: "knock", r: cam([1.0, 1.04], [960, 300], undefined, (t) => <Kubbe t={t} />) },
  { c: "Adımlar. Ama bu sefer yerde değil", tone: "night", r: cam([1.2, 1.3], [760, 560], undefined, dk((t) => otur(sen, t, 600, 860, 0.9, { mouth: "o", eyes: "wide", lookY: -1 }))) },
  { c: "Yukarıda", tone: "night", r: cam([1.0, 1.15], [960, 540], undefined, (t) => <Kubbe t={t} />), html: q("YUKARIDA.", 96, 0.1, 860) },
  { c: "Çatıda", tone: "night", r: cam([1.1, 1.2], [1100, 760], undefined, (t) => <Cati t={t} man={1} />), html: q("ÇATIDA.", 96, 0.1, 860) },
  { c: "Onu dürtüyorsun", tone: "night", r: cam([1.4, 1.5], [800, 780], undefined, dk((t) => <>{otur(emin, t, 960, 860, 0.85, { mouth: "flat", eyes: "squint", lookY: -1 })}{otur(sen, t, 600, 860, 0.9, { mouth: "flat", pose: P.reach })}</>)), html: q("“Tamirat… Ama gece işçi olmaz ki.”", 62, 0.5, 120) },
  { c: "Ustanın dükkânının tam üstündeki kubbeden", tone: "night", r: cam([1.2, 1.3], [960, 540], undefined, (t) => <Kubbe t={t} dust={1} />) },
  { c: "Bir kiremit kıpırdıyor", tone: "night", sfx: "tick", r: cam([1.6, 1.7], [960, 520], undefined, (t, a, b) => <Kubbe t={t} dust={1} open={0.3 * ramp(t, a, b)} />) },
  { c: "Ve kubbede bir boşluk açılıyor", tone: "night", r: cam([1.8, 1.9], [960, 520], undefined, (t, a) => <Kubbe t={t} dust={0.6} open={lerp(0.3, 1, ramp(t, a, a + 1.2))} />) },
  { c: "Boşluktan bir ışık", tone: "night", r: cam([2.2, 2.4], [980, 520], undefined, (t, a) => <Kubbe t={t} dust={0.3} open={1} flame={ramp(t, a, a + 0.4)} />) },
  { c: "Alevin aydınlattığı bir yüz", tone: "night", r: cam([2.6, 2.9], [960, 500], undefined, (t, a) => <Kubbe t={t} open={1} flame={1} face={ramp(t, a, a + 0.8)} />) },
  { c: "Yanındaki genç kolunu sıkıyor", tone: "night", r: cam([1.7, 1.8], [800, 700], undefined, dk((t) => <>{otur(emin, t, 900, 860, 0.85, { mouth: "open", eyes: "wide", lookY: -1, pose: P.reach, brow: "worried" })}{otur(sen, t, 640, 860, 0.9, { mouth: "flat", lookY: -1, eyes: "wide" })}</>)), html: q("“Kenan abi…”", 80, 0.4, 860) },
  { c: "Boşluktan bir şey düşüyor", tone: "night", r: cam([1.4, 1.5], [960, 700], undefined, (t, a) => <Kubbe t={t} open={1} flame={0.6} face={0.6} fall={ramp(t, a, a + 1.5)} />), html: q("AĞZINDA YANAN BİR BEZ", 60, 0.5, 120) },
  { c: "Şişe ustanın dükkânının içine", tone: "night", sfx: "boom", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.3]} c0={[960, 820]} shake={0.8}>{dk(() => <g transform="translate(960,860)"><rect x={-22} y={-60} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} transform="rotate(70)" /><path d={`M0,-20 q-10,-24 0,-${36 + Math.sin(t * 25) * 5} q10,24 0,${36 + Math.sin(t * 25) * 5}`} fill="#FFB23A" /></g>)(t)}</TCam> },
  { c: "Ve kubbedeki boşluk kapanıyor", tone: "night", r: cam([1.6, 1.7], [960, 520], undefined, (t, a) => <Kubbe t={t} open={1 - ramp(t, a, a + 1)} />) },
  { c: "Bir saniye. Hiçbir şey olmuyor", tone: "night", r: cam([2.0, 2.05], [960, 860], undefined, dk(() => <g transform="translate(960,860)"><rect x={-22} y={-60} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} transform="rotate(70)" /></g>)) },
  { c: "Sonra keskin bir koku. Tiner", tone: "night", r: cam([2.4, 2.5], [960, 860], undefined, dk(() => <g transform="translate(960,860)"><rect x={-22} y={-60} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} transform="rotate(70)" />{[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60},${-20} q20,-60 0,-120`} stroke="#C8E0C0" strokeWidth={6} fill="none" opacity={0.35} />)}</g>)), html: q("TİNER", 100, 0.4, 120) },
  { c: "Ve halılar alev alıyor", tone: "none", sfx: "boom", r: cam([1.0, 1.1], [960, 700], undefined, (t, a) => <Dukkan t={t} night={1} fire={ramp(t, a, a + 2)} />) },
  { c: "Bu çarşı daha önce yandı", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><Bin954 t={t} /></TCam>, html: q("1954 · BİR KASIM GECESİ · 1000+ DÜKKÂN", 58, 0.3, 960) },
  { c: "Binden fazla dükkân", tone: "none", r: cam([1.0, 1.08], [960, 480], undefined, kori(() => null, { fg: (t) => <><rect width={1920} height={1080} fill="#FF6A1A" opacity={0.18 + 0.06 * Math.sin(t * 7)} /><Duman t={t} k={0.7} y={40} /></> })), html: q("BU KUBBELERİN ALTINDA ATEŞ YÜRÜMEZ. KOŞAR.", 58, 0.3, 860) },
  { c: "Tüp", tone: "none", r: cam([1.3, 1.4], [960, 560], undefined, (t) => <Dukkan t={t} fire={1}>{emin(t, 1300, 0.95, { pose: P.point, mouth: "open", talk: true, dir: -1, brow: "worried" }, 1000)}</Dukkan>), html: q("“Tüp! Duvarda yangın tüpü var!”", 70, 0.1, 120) },
  { c: "Koşuyorsunuz. Koridorun duvarında kırmızı bir tüp", tone: "night", r: cam([1.3, 1.5], [1300, 760], undefined, kori((t) => <>{sen(t, 1100, 1.1, { pose: P.reach, mouth: "open" }, 1080)}<Tup x={1360} y={900} s={1.1} pin={0} /></>)) },
  { c: "Pimini çekiyorsun", tone: "night", r: cam([2.2, 2.3], [1360, 640], undefined, (t, a) => kori(() => <Tup x={1360} y={900} s={1.1} pin={ramp(t, a, a + 0.6)} />)(t)) },
  { c: "Arka kapıdan dükkâna dalıyorsun", tone: "none", r: cam([1.1, 1.2], [960, 640], undefined, (t, a) => <Dukkan t={t} fire={1 - 0.6 * ramp(t, a + 1, a + 2)} foam={ramp(t, a + 0.8, a + 2)} back={1}>{sen(t, 1450, 1.0, { pose: P.hold, mouth: "open", dir: -1, holdR: <g transform="scale(0.5)"><Tup x={0} y={120} pin={1} /></g> }, 1040)}</Dukkan>) },
  { c: "Ama tüp bitiyor", tone: "none", r: cam([1.2, 1.3], [960, 500], undefined, (t, a) => <Dukkan t={t} fire={0.4 + 0.5 * ramp(t, a + 0.8, a + 2.5)} foam={0.4} />) },
  { c: "Su! Çeşme. Ana caddede", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}><Cesme t={t} flow={1}>{kos(t, a, b, EMIN, 1700, 1100, 0.9, { mouth: "open", holdR: <Tencere x={0} y={0} s={0.35} /> }, 1000)}</Cesme></TCam>, html: q("KIRK ADIM", 80, 0.4, 120) },
  { c: "O lokantanın mutfağından iki tencere kapıyor", tone: "night", r: cam([1.6, 1.8], [1000, 780], undefined, (t) => <Cesme t={t} flow={1}>{emin(t, 1000, 0.9, { pose: P.hold, mouth: "open", dir: -1, holdR: <Tencere x={0} y={60} s={0.4} t={t} /> }, 1000)}</Cesme>) },
  { c: "Sen ıslak bir halıyı alevlerin üstüne kapatıyorsun", tone: "none", r: cam([1.3, 1.4], [960, 760], undefined, (t, a) => <Dukkan t={t} fire={0.8 - 0.4 * ramp(t, a + 0.8, a + 2.4)}>{sen(t, 900, 1.0, { pose: P.cheer, mouth: "open", holdR: <rect x={-120} y={-80} width={240} height={60} rx={14} fill="#4A2A22" /> }, 1040)}</Dukkan>) },
  { c: "Bir tencere daha. Bir tencere daha", tone: "none", sfx: "splash", r: (t, a, b) => { const k = Math.floor((t - a) / 1.0) % 2; return <TCam t={t} a={a} b={b} z={[1.2, 1.25]} c0={[960, 700]}>{k === 0 ? <Dukkan t={t} fire={0.5}>{emin(t, 1100, 0.9, { pose: P.reach, mouth: "open", dir: -1 }, 1040)}<Su t={t} x={1000} y={640} dir={-1} /></Dukkan> : <Cesme t={t} flow={1}>{emin(t, 1010, 0.9, { pose: P.hold, mouth: "open", dir: -1, holdR: <Tencere x={0} y={60} s={0.4} t={t} /> }, 1000)}</Cesme>}</TCam>; } },
  { c: "Kırk adım gidiş", tone: "none", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.05]}>{kori((t2) => <>{kos(t2, a, b, EMIN, 1700, 300, kz(0.5).s, { mouth: "open", holdR: <Tencere x={0} y={60} s={0.4} t={t2} /> }, kz(0.5).y)}{kos(t2, a + 0.3, b, SEN_IS, 1900, 500, kz(0.7).s, { mouth: "open" }, kz(0.7).y)}</>, { fg: (t2) => <Duman t={t2} k={0.6} y={80} /> })(t)}</TCam>, html: q("40 ADIM GİDİŞ · 40 ADIM DÖNÜŞ", 62, 0.2, 120) },
  { c: "Ve sonunda… son alev de sönüyor", tone: "none", r: cam([1.3, 1.4], [960, 820], undefined, (t, a, b) => <Dukkan t={t} fire={0.25 * (1 - ramp(t, a, b - 0.5))} burn={0.7} />) },
  { c: "Sessizlik", tone: "night", ...kart("#0A0806", "SESSİZLİK.", undefined, "#C8C0B0") },
  { c: "Dükkân kapkara", tone: "night", r: cam([1.0, 1.08], [960, 400], undefined, (t) => <Dukkan t={t} burn={1}><Duman t={t} k={0.8} y={60} /></Dukkan>), html: q("DIŞARIYA TEK BİR TEL BİLE ÇIKMAMIŞ", 58, 0.5, 860) },
  { c: "Yere çöküyorsunuz. Öksürüyorsunuz", tone: "night", r: cam([1.3, 1.4], [960, 720], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "open", eyes: "squint", sweat: true })}{otur(fig({ ...EMIN, top: "#2A2C30" }, 0.85), t, 1160, 860, 0.85, { mouth: "open", eyes: "squint", dir: -1, sweat: true })}</Dukkan>) },
  { c: "Kuyumcunun saatleri üçü yirmi geçiyor", tone: "night", saat: "03:20", r: vit("03:20", [1.5, 1.7]) },
  { c: "Ve tam o anda, dışarıdan bir ses", tone: "night", r: cam([1.4, 1.5], [960, 620], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "o", eyes: "wide", look: 0.8 })}{otur(fig({ ...EMIN, top: "#2A2C30" }, 0.85), t, 1160, 860, 0.85, { mouth: "o", eyes: "wide", look: 0.8, dir: -1 })}</Dukkan>) },
  { c: "Siren", tone: "night", r: cam([1.0, 1.1], [960, 600], undefined, (t) => <KapiIc t={t} out="siren" />), html: q("SİREN", 110, 0.1, 120) },
  { c: "Ana kapının kilidinde bir bekçinin anahtarı dönüyor", tone: "night", sfx: "knock", r: cam([2.0, 2.2], [970, 745], undefined, (t) => <KapiIc t={t} out="siren" shake={0.4} />) },
  { c: "İtfaiye. Ve polis", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.05]}>{kori((t2) => <>{kos(t2, a, b, ITFAIYE, 300, 900, kz(0.8).s, { mouth: "open" }, kz(0.8).y)}{kos(t2, a + 0.3, b, POLIS, 100, 700, kz(0.5).s, { mouth: "open" }, kz(0.5).y)}{fener(700, 600, -20, 0.2)}<rect width={1920} height={1080} fill={Math.sin(t2 * 9) > 0 ? "#2E5BFF" : "#FF2E3A"} opacity={0.12} /></>)(t)}</TCam> },
  { c: "Yanındaki genç sana bakıyor", tone: "night", r: cam([2.2, 2.4], [1160, 520], undefined, (t) => <Dukkan t={t} burn={1}>{otur(fig({ ...EMIN, top: "#2A2C30" }, 0.85), t, 1160, 860, 0.85, { mouth: "frown", eyes: "wide", brow: "worried", dir: -1 })}</Dukkan>), html: q("“Ne olur…”", 84, 0.5, 860) },
  { c: "Ve iki kepengin arasındaki karanlığa çekiliyor", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.25]}>{kori((t2) => <g opacity={1 - ramp(t2, a + 0.8, b)}>{walk(t2, a, b, { ...EMIN, top: "#2A2C30" }, 1100, 1500, kz(0.9).s, { mouth: "flat" }, kz(0.9).y)}</g>)(t)}</TCam> },
  { c: "Sen orada kalıyorsun", tone: "night", r: cam([1.3, 1.4], [760, 560], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "flat", eyes: "open" })}</Dukkan>) },
  { c: "İtfaiyeciler dükkâna dalıyor", tone: "night", r: cam([1.0, 1.06], [960, 560], undefined, (t) => <Dukkan t={t} burn={1}>{itfaiye(t, 1300, 1.0, { pose: P.hips, mouth: "flat", dir: -1 }, 1040)}{itfaiye(t, 1600, 0.95, { mouth: "o", dir: -1, lookY: -0.6 }, 1040)}{otur(senk, t, 600, 860, 0.9, { mouth: "flat" })}{fener(1500, 600, 180, 0.15)}</Dukkan>) },
  { c: "Biri şaşkın", tone: "night", r: cam([1.7, 1.8], [1300, 560], undefined, (t) => <Dukkan t={t} burn={1}>{itfaiye(t, 1300, 1.0, { pose: P.shrug, mouth: "open", talk: true, dir: -1, brow: "up" }, 1040)}</Dukkan>), html: q("“Dışarıdan duman bile görünmüyordu.”", 64, 0.4, 860) },
  { c: "Bir polis fenerini yüzüne tutuyor", tone: "night", r: cam([2.0, 2.2], [760, 560], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "flat", eyes: "squint" })}{fener(1400, 560, 185, 0.4)}</Dukkan>) },
  { c: "Gece üç buçuk. Kapalıçarşı'nın içindesin", tone: "night", saat: "03:30", r: (t, a, b) => { const k = Math.min(3, Math.floor((t - a) / ((b - a) / 4))); const v = [[1.0, 960, 540], [2.2, 760, 640], [2.6, 760, 560], [2.4, 960, 860]][k]; return <TCam t={t} a={a} b={b} z={[v[0], v[0] + 0.05]} c0={[v[1], v[2]]}><Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "flat", lookY: 1 })}<g transform="translate(960,860)"><rect x={-22} y={-60} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} transform="rotate(70)" /><rect x={-50} y={-20} width={40} height={20} fill="#222" transform="rotate(70)" /></g></Dukkan></TCam>; }, html: tg("03:30 · YANMIŞ DÜKKÂN · KARA ELLER · TİNER ŞİŞESİ", "#7A1E1E", 0.3) },
  { c: "Bu saatte burada ne arıyorsun", tone: "night", r: cam([1.5, 1.6], [1200, 560], undefined, (t) => <Dukkan t={t} burn={1}>{polis(t, 1250, 1.05, { pose: P.point, mouth: "open", talk: true, dir: -1, brow: "angry" }, 1040)}</Dukkan>), html: q("“Bu saatte burada ne arıyorsun?”", 66, 0.1, 860) },
  { c: "Ağzını açıyorsun", tone: "night", r: cam([2.2, 2.3], [760, 520], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "o", eyes: "open", look: 0.6 })}</Dukkan>) },
  { c: "Ben… kilitli kaldım", tone: "night", r: cam([1.6, 1.7], [900, 560], undefined, (t) => <Dukkan t={t} burn={1}>{otur(senk, t, 760, 860, 0.9, { mouth: "flat", talk: true, brow: "worried" })}{polis(t, 1250, 1.05, { mouth: "flat", dir: -1 }, 1040)}</Dukkan>), html: q("“Ben… kilitli kaldım.”", 76, 0.2, 860) },
  { c: "Polis sana bakıyor. Sonra şişeye", tone: "night", r: cam([1.4, 1.5], [1100, 700], undefined, (t) => <Dukkan t={t} burn={1}>{polis(t, 1250, 1.05, { mouth: "flat", dir: -1, lookY: 1, brow: "angry" }, 1040)}<g transform="translate(960,860)"><rect x={-22} y={-60} width={44} height={110} rx={10} fill="#BFE6D0" opacity={0.85} transform="rotate(70)" /></g></Dukkan>) },
  { c: "Kelepçenin soğuğu bileklerinde", tone: "cool", sfx: "knock", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.1, 1.2]}><Kelepce t={t} close={ramp(t, a, a + 0.8)} /></TCam> },
  { c: "Ve seni kapıya götürürlerken", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.4]} c1={[1560, 500]}>{kori((t2) => <>{walk(t2, a, b, SEN_IS, 1200, 600, kz(1).s, { mouth: "flat", pose: P.back }, kz(1).y)}{walk(t2, a, b, POLIS, 1350, 750, kz(1).s, { mouth: "flat" }, kz(1).y)}<rect x={1500} y={300} width={120} height={500} fill="#050505" /><circle cx={1550} cy={480} r={5} fill="#F2F2F2" /><circle cx={1572} cy={480} r={5} fill="#F2F2F2" /></>)(t)}</TCam> },

  // ════════ DURAK 4 · İHBAR ════════
  { c: "Buraya kadar geldiysen, abone olmayı unutma", tone: "cool", ...gs("kapi.jpg", { z: [1.0, 1.05], dark: 0.5 }), html: (t, a) => <><Abone t={t} at={a + 0.4} />{kredi("kapi.jpg")(t, a, a)}</> },
  { c: "Hastane koridoru. Floresan ışığı", tone: "cool", r: cam([1.0, 1.08], [960, 540], undefined, (t) => <Hastane t={t}>{senk(t, 960, 0.75, { mouth: "flat", pose: P.hold }, 900)}{polis(t, 1120, 0.75, { mouth: "flat" }, 900)}</Hastane>), html: tg("DURAK 4 · İHBAR", "#2C6FB5", 0.2, 60) },
  { c: "Gözaltına alınan herkes, önce bir doktora gösterilir", tone: "cool", r: cam([1.1, 1.15], [960, 540], undefined, (t) => <Hastane t={t}>{doktor(t, 700, 0.9, { mouth: "flat" }, 980)}{senk(t, 1100, 0.9, { mouth: "flat", pose: P.hold, dir: -1 }, 980)}</Hastane>), html: q("KURAL BU", 66, 0.6, 120) },
  { c: "Doktor soruyor", tone: "cool", r: cam([1.5, 1.6], [700, 560], undefined, (t) => <Hastane t={t}>{doktor(t, 700, 0.9, { mouth: "open", talk: true }, 980)}</Hastane>), html: q("“Bir şikâyetin var mı?”", 70, 0.4, 860) },
  { c: "Beni uyuttular. Bir bardak çayla", tone: "cool", r: cam([1.6, 1.7], [1100, 560], undefined, (t) => <Hastane t={t}>{senk(t, 1100, 0.9, { mouth: "open", talk: true, pose: P.hold, dir: -1 }, 980)}</Hastane>), html: q("“Beni uyuttular. Bir bardak çayla.”", 68, 0.1, 860) },
  { c: "Yanındaki polis gülüyor", tone: "cool", r: cam([1.2, 1.3], [900, 560], undefined, (t) => <Hastane t={t}>{polis(t, 1400, 0.9, { mouth: "grin", eyes: "happy", dir: -1 }, 980)}{doktor(t, 700, 0.9, { mouth: "flat", pose: P.hand, holdR: <rect x={-8} y={-30} width={16} height={60} rx={6} fill="#EEE" /> }, 980)}{senk(t, 1000, 0.9, { mouth: "flat", pose: P.hold, dir: -1 }, 980)}</Hastane>) },
  { c: "Sonuç sabah çıkar", tone: "cool", r: cam([2.4, 2.6], [960, 560], undefined, (t) => <g><rect width={1920} height={1080} fill="#DDE6E2" /><g transform="translate(960,540)"><rect x={-40} y={-200} width={80} height={360} rx={30} fill="#F4F6F8" stroke="#9FB2AC" strokeWidth={6} /><rect x={-30} y={-20} width={60} height={170} rx={24} fill="#8E1A1A" /><rect x={-50} y={-240} width={100} height={50} rx={10} fill="#7A3A8A" /></g></g>), html: q("“Sonuç sabah çıkar.”", 70, 0.3, 860) },
  { c: "Sabah yedi. Karakolda küçük bir oda", tone: "cool", saat: "07:00", r: cam([1.0, 1.08], [960, 540], undefined, karakol((t) => <g transform="translate(1100,740)">{cay(0.5)}</g>, { morning: 1 })), html: tg("KARAKOL · 07:00", "#2C6FB5", 0.3) },
  { c: "Çaya dokunmuyorsun", tone: "cool", r: cam([2.2, 2.3], [1100, 700], undefined, karakol((t) => <>{senk(t, 1260, 0.95, { mouth: "flat", pose: P.hold, dir: -1, lookY: 1 }, 980)}<g transform="translate(1100,740)">{cay(0.5)}</g></>)) },
  { c: "Karşında bir kadın komiser", tone: "cool", r: cam([1.3, 1.4], [700, 560], undefined, karakol((t) => selma(t, 680, 0.95, { mouth: "flat", eyes: "squint" }, 980), { fg: dosya(1) })), html: q("KOMİSER SELMA", 76, 0.4, 120) },
  { c: "Gece üç buçukta Kapalıçarşı'nın içindesin", tone: "cool", r: cam([1.15, 1.2], [960, 560], undefined, sorgu({ selma: { pose: P.point, talk: true, mouth: "open" }, extra: dosya(1) })), html: tg("03:30 · YANMIŞ DÜKKÂN · KARA ELLER · TİNER", "#7A1E1E", 0.4) },
  { c: "Motorun bütün gece Nuruosmaniye Kapısı'nın önünde durmuş", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.08]}><Foto n="kapi.jpg" dark={0.55} tint="#0B1A3A" tintOp={0.4} sat={0.6} /><Motor x={1300} y={1030} s={0.55} /></TCam>, html: both(tg("MOTOR · NURUOSMANİYE KAPISI · BÜTÜN GECE", "#2C6FB5", 0.3), kredi("kapi.jpg")) },
  { c: "Ve üstünde telefon yok", tone: "cool", r: cam([1.5, 1.6], [700, 560], undefined, sorgu({ selma: { pose: P.hips, talk: true, mouth: "open" } })), html: q("KİMSEYİ ARAMAMIŞSIN", 70, 0.4, 860) },
  { c: "Dosyayı kapatıyor", tone: "cool", r: cam([1.3, 1.4], [800, 700], undefined, sorgu({ selma: { mouth: "flat" }, extra: (t) => <Dosya x={960} y={770} s={1.1} open={0} /> })), html: q("“Şimdi sen anlat.”", 76, 0.4, 860) },
  { c: "Anlatıyorsun. Teslimatı. Çayı", tone: "cool", r: cam([1.4, 1.5], [1180, 560], undefined, sorgu({ sen: { talk: true, mouth: "open" } })) },
  { c: "Ama bir şeyi anlatmıyorsun", tone: "night", r: cam([1.8, 2.0], [1160, 560], undefined, (t) => <Dukkan t={t} burn={1}>{otur(fig({ ...EMIN, top: "#2A2C30" }, 0.85), t, 1160, 860, 0.85, { mouth: "frown", eyes: "wide", brow: "worried", dir: -1 })}</Dukkan>), html: q("SÖZ VERDİN", 76, 0.5, 860) },
  { c: "Ve hikâyen, tam bu yüzden delik deşik", tone: "cool", r: cam([1.2, 1.3], [960, 560], undefined, sorgu({ selma: { mouth: "flat", eyes: "squint" }, sen: { mouth: "flat", sweat: true } })) },
  { c: "Yangını tek başına mı söndürdün", tone: "cool", r: cam([1.6, 1.7], [680, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, brow: "up" } })), html: q("“Yangını tek başına mı söndürdün?”", 64, 0.1, 860) },
  { c: "…Evet", tone: "cool", r: cam([2.0, 2.1], [1180, 520], undefined, sorgu({ sen: { mouth: "flat", lookY: 1, sweat: true } })), html: q("“…Evet.”", 90, 0.1, 860) },
  { c: "Komiser sana uzun uzun bakıyor", tone: "cool", r: cam([2.2, 2.4], [660, 520], undefined, sorgu({ selma: { mouth: "flat", eyes: "squint" } })) },
  { c: "Bu halıcının adı ne", tone: "cool", r: cam([1.3, 1.35], [900, 560], undefined, sorgu({ selma: { mouth: "open", talk: true } })), html: q("“Kenan.”", 96, 0.6, 860) },
  { c: "Bir saat sonra kapı açılıyor", tone: "cool", saat: "08:10", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{karakol((t2) => walk(t2, a, b, KENAN_K, 1900, 1480, 0.95, { mouth: "smile" }, 980))(t)}</TCam> },
  { c: "Ütülü bir gömlek. Taranmış saçlar", tone: "cool", r: cam([1.8, 2.0], [1480, 560], undefined, karakol((t) => kenank(t, 1480, 0.95, { mouth: "frown", brow: "worried", dir: -1 }, 980))) },
  { c: "Sana bakıyor. Önce hiç tanımıyormuş gibi", tone: "cool", r: cam([2.4, 2.5], [1480, 520], undefined, karakol((t) => kenank(t, 1480, 0.95, { mouth: "flat", dir: -1, eyes: "squint" }, 980))) },
  { c: "Ha, evet. Kurye", tone: "cool", r: cam([1.4, 1.5], [1350, 560], undefined, sorgu({ kenanF: { mouth: "smile", talk: true, pose: P.shrug } })), html: q("“Bir çay ikram ettim. İçti, gitti.”", 64, 0.4, 860) },
  { c: "Telefonumu aldın", tone: "cool", r: cam([1.6, 1.7], [1180, 560], undefined, sorgu({ sen: { mouth: "open", talk: true, brow: "angry", pose: P.point }, kenanF: { mouth: "flat" } })), html: q("“Telefonumu aldın!”", 84, 0.1, 860) },
  { c: "Kenan omuz silkiyor", tone: "cool", r: cam([1.6, 1.7], [1480, 560], undefined, sorgu({ kenanF: { mouth: "smile", talk: true, pose: P.shrug } })), html: q("“Ben ne yapayım onun telefonunu?”", 64, 0.3, 860) },
  { c: "Sonra başını iki yana sallıyor", tone: "cool", r: cam([2.0, 2.1], [1480, 520], undefined, sorgu({ kenanF: { mouth: "frown", brow: "worried", look: Math.sin(0) } })), html: q("“Yazık olmuş ustanın dükkânına.”", 64, 0.3, 860) },
  { c: "Sesi o kadar sakin ki", tone: "cool", r: cam([1.8, 1.9], [1180, 520], undefined, sorgu({ sen: { mouth: "flat", brow: "worried", lookY: 1 } })) },
  { c: "Komiser bir şey not ediyor", tone: "cool", r: cam([1.4, 1.5], [800, 680], undefined, sorgu({ selma: { mouth: "flat", pose: P.hand, lookY: 1 }, extra: dosya(1) })) },
  { c: "Bir şey soracağım, Kenan Bey", tone: "cool", r: cam([1.3, 1.4], [1000, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, dir: 1 }, kenanF: { mouth: "flat" } })), html: q("112 · TEK BİR ÇAĞRI", 80, 0.5, 120) },
  { c: "Telefonundan bir ses kaydı açıyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.08]}><SesKaydi t={t} a={a} on={0} /></TCam> },
  { c: "Bir adam bağırıyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.08, 1.15]}><SesKaydi t={t} a={a} /></TCam>, html: q("“Kapalıçarşı yanıyor! Alevler her yerde!”", 62, 0.2, 960) },
  { c: "Saat: üçü dört geçe", tone: "cool", r: cam([2.0, 2.2], [960, 340], undefined, (t) => <SesKaydi t={t} a={0} />), html: q("03:04", 120, 0.1, 860) },
  { c: "Ve o ses… Kenan'ın sesi", tone: "cool", r: cam([2.0, 2.3], [1480, 520], undefined, sorgu({ kenanF: { mouth: "flat", eyes: "open" } })) },
  { c: "Odada kimse konuşmuyor", tone: "cool", r: cam([1.0, 1.04], [960, 540], undefined, sorgu({ kenanF: { mouth: "flat" }, selma: { mouth: "flat" }, sen: { mouth: "flat" } })) },
  { c: "Kenan gülümsüyor. Ama biraz geç", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.2, 2.3]} c0={[1480, 520]}>{sorgu({ kenanF: { mouth: t - a > 0.9 ? "smile" : "flat" } })(t)}</TCam> },
  { c: "Evet, ben aradım", tone: "cool", r: cam([1.4, 1.5], [1400, 560], undefined, sorgu({ kenanF: { mouth: "smile", talk: true, pose: P.hand } })), html: q("“Kapının önünden geçerken dumanı gördüm.”", 60, 0.4, 860) },
  { c: "Hangi kapının", tone: "cool", r: cam([1.6, 1.7], [680, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, eyes: "squint" } })), html: q("“Hangi kapının?” · “Nuruosmaniye.”", 66, 0.1, 860) },
  { c: "Komiser bir fotoğraf çıkarıyor", tone: "cool", r: cam([1.4, 1.6], [960, 760], undefined, sorgu({ selma: { mouth: "flat", pose: P.reach }, extra: (t) => <g transform="translate(960,740) rotate(-3)"><rect x={-180} y={-110} width={360} height={220} fill="#EEE" /><rect x={-170} y={-100} width={340} height={200} fill="#2A3A2A" /></g> })), html: q("KAPININ KARŞISINDAKİ KAMERA", 60, 0.4, 120) },
  { c: "Kapı. Kaldırım. Senin motorun", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><Kamera t={t} stamp="03:04:12" /></TCam>, html: q("TEK BİR TEL DUMAN YOK", 70, 0.6, 860) },
  { c: "İtfaiye geldiğinde de dışarıdan hiçbir şey görünmüyordu", tone: "cool", r: cam([1.3, 1.4], [700, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, pose: P.point } })) },
  { c: "Bütün İstanbul uyurken", tone: "cool", r: cam([1.2, 1.3], [1100, 560], undefined, sorgu({ selma: { mouth: "flat", eyes: "squint", pose: P.hips }, kenanF: { mouth: "flat" } })), html: q("“Nasıl, Kenan Bey?”", 76, 0.6, 860) },
  { c: "Kenan'ın gülümsemesi yerinde duruyor", tone: "cool", r: cam([2.4, 2.6], [1480, 510], undefined, sorgu({ kenanF: { mouth: "smile", look: 1, sweat: true } })), html: q("GÖZLERİ İLK KEZ KAPIYA KAYIYOR", 58, 0.5, 860) },
  { c: "Yine de bir yalan, kimseyi hapse atmaz", tone: "cool", r: cam([1.0, 1.06], [960, 540], undefined, sorgu({ kenanF: { mouth: "smile" }, selma: { mouth: "frown" } })) },
  { c: "Komiser bunu biliyor", tone: "cool", r: cam([1.5, 1.6], [900, 560], undefined, sorgu({ kenanF: { mouth: "smile" }, selma: { mouth: "frown", brow: "worried" } })) },
  { c: "Ve sen, hâlâ kelepçeli olan tek kişisin", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.4, 1.6]}><Kelepce t={t} close={1} /></TCam> },

  // ════════ DURAK 5 · TANIKLAR ════════
  { c: "Kapı bir daha açılıyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{karakol((t2) => walk(t2, a, b, NURI_IS, 0, 360, 0.9, { mouth: "flat" }, 980))(t)}</TCam>, html: tg("DURAK 5 · TANIKLAR", "#2C6FB5", 0.2, 60) },
  { c: "Yaşlı bir adam. Yavaş adımlarla giriyor", tone: "cool", r: cam([2.0, 2.2], [360, 760], undefined, karakol((t) => nurik(t, 360, 0.9, { mouth: "flat", pose: P.hold }, 980))), html: q("ELLERİ KURUM İÇİNDE", 64, 0.5, 120) },
  { c: "Usta. Nuri Usta", tone: "cool", r: cam([1.8, 2.0], [360, 540], undefined, karakol((t) => nurik(t, 360, 0.9, { mouth: "flat", brow: "worried" }, 980))), html: q("NURİ USTA", 90, 0.3, 860) },
  { c: "Kenan'ı görüyor. Kenan onu görüyor", tone: "cool", r: (t, a, b) => { const k = (t - a) < (b - a) / 2; return <TCam t={t} a={a} b={b} z={[2.0, 2.1]} c0={k ? [360, 520] : [1480, 520]}>{sorgu({ nuriF: { mouth: "flat", eyes: "squint" }, kenanF: { mouth: "flat", eyes: "squint" } })(t)}</TCam>; } },
  { c: "İkisi de bir şey söylemiyor", tone: "cool", r: cam([1.0, 1.04], [960, 540], undefined, sorgu({ nuriF: { mouth: "flat" }, kenanF: { mouth: "flat" } })), html: q("YİRMİ YILIN SESSİZLİĞİ", 66, 0.5, 860) },
  { c: "Komiser soruyor", tone: "cool", r: cam([1.4, 1.5], [560, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, dir: -1 }, nuriF: { mouth: "flat" } })), html: q("“Size kötülük isteyecek biri var mı?”", 62, 0.4, 860) },
  { c: "Usta bir an Kenan'a bakıyor", tone: "cool", r: cam([2.0, 2.1], [360, 520], undefined, sorgu({ nuriF: { mouth: "flat", look: 1, lookY: 0.6 } })) },
  { c: "Bu çarşıda benden nefret eden tek bir kişi var", tone: "cool", r: cam([1.6, 1.7], [400, 560], undefined, sorgu({ nuriF: { mouth: "flat", talk: true } })), html: q("“O da şu an bu odada.”", 76, 0.5, 860) },
  { c: "Kenan hemen atılıyor", tone: "cool", r: cam([1.6, 1.7], [1450, 560], undefined, sorgu({ kenanF: { mouth: "smile", talk: true, pose: P.shrug } })), html: q("“Rekabet, komiserim. Nefret değil.”", 64, 0.3, 860) },
  { c: "Sen ayağa kalkıyorsun", tone: "cool", r: cam([1.3, 1.4], [1180, 560], undefined, karakol((t) => <>{senk(t, 1180, 1.0, { mouth: "open", talk: true, brow: "angry", pose: P.point }, 980)}{kenank(t, 1480, 0.95, { mouth: "flat", dir: -1 }, 980)}</>)), html: q("“O çayın içinde bir şey vardı.”", 68, 0.2, 860) },
  { c: "Kenan sakin. Kanıtın var mı", tone: "cool", r: cam([1.7, 1.8], [1480, 540], undefined, sorgu({ kenanF: { mouth: "smile", talk: true, eyes: "squint" } })), html: q("“Kanıtın var mı?”", 80, 0.2, 860) },
  { c: "Hem ben çatıya nasıl çıkayım", tone: "cool", r: cam([1.0, 1.06], [960, 700], undefined, (t) => <Cati t={t} />), html: q("“Çatıda sensörler var. Bekçiler var.”", 62, 0.3, 120) },
  { c: "Komiser başını kaldırıyor", tone: "cool", r: cam([2.2, 2.3], [660, 520], undefined, sorgu({ selma: { mouth: "flat", lookY: -0.4, eyes: "squint" } })) },
  { c: "Dün gece yoktu", tone: "cool", r: cam([1.1, 1.2], [960, 760], undefined, (t) => <Cati t={t} />), html: both(q("“Tamirat vardı. Sensörler kapalıydı.”", 62, 0.2, 120), tg("SENSÖR: KAPALI", "#7A1E1E", 0.6, 960)) },
  { c: "Ve bunu bir hafta önceden bilen tek bir grup vardı", tone: "warm", ...fs("gunduz.jpg", { z: [1.0, 1.1] }, undefined, q("ÇARŞININ ESNAFI", 80, 0.5, 860)) },
  { c: "Kenan susuyor", tone: "cool", r: cam([1.8, 1.9], [1480, 540], undefined, sorgu({ kenanF: { mouth: "flat", lookY: 1 } })), html: q("GÖREN YOK.", 80, 0.5, 860) },
  { c: "Gören… yok mu", tone: "cool", ...kart("#0E141C", "GÖREN… YOK MU?", undefined, "#9FB8D8") },
  { c: "Kapı üçüncü kez açılıyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}>{karakol((t2) => <>{walk(t2, a, b, POLIS, 1950, 1560, 0.95, { mouth: "flat" }, 980)}{walk(t2, a + 0.4, b, { ...EMIN, top: "#2A2C30" }, 2050, 1720, 0.88, { mouth: "flat" }, 980)}</>)(t)}</TCam>, html: q("“Komiserim, bu genç kapıya gelmiş.”", 62, 0.4, 860) },
  { c: "O", tone: "cool", r: cam([2.4, 2.6], [1720, 520], undefined, sorgu({ eminF: { mouth: "flat", eyes: "wide" } })) },
  { c: "Aynı kıyafetler. Elleri hâlâ simsiyah", tone: "warm", ...fs("kalabalik.jpg", { z: [1.0, 1.08] }, (t, a, b) => walk(t, a, b, { ...EMIN, top: "#2A2C30" }, 900, 1700, 0.7, { mouth: "flat" }, 1080), q("SABAH · KAPILAR AÇILIRKEN", 60, 0.4, 120)) },
  { c: "Sana bakıyor. Sonra ustaya", tone: "cool", r: cam([2.0, 2.1], [1720, 520], undefined, sorgu({ eminF: { mouth: "frown", brow: "worried", eyes: "wide", look: -1 } })) },
  { c: "Adım Emin", tone: "cool", r: cam([1.6, 1.7], [1720, 560], undefined, sorgu({ eminF: { mouth: "open", talk: true, brow: "worried" } })), html: q("“Adım Emin. Ustanın dükkânında uyuyorum.”", 60, 0.1, 860) },
  { c: "Usta gözlerini kapatıyor", tone: "cool", r: cam([2.2, 2.3], [360, 520], undefined, sorgu({ nuriF: { mouth: "flat", eyes: "closed" } })) },
  { c: "Dün gece bu abiyle birlikteydim", tone: "cool", r: cam([1.4, 1.5], [1600, 560], undefined, sorgu({ eminF: { mouth: "open", talk: true, pose: P.point, brow: "angry" }, kenanF: { mouth: "flat", sweat: true } })), html: q("“…çakmağın ışığında… Kenan abiydi.”", 62, 0.6, 860) },
  { c: "Sana yalvararak sakladığı sırrı", tone: "cool", r: cam([1.6, 1.7], [1450, 560], undefined, sorgu({ eminF: { mouth: "flat", look: -1 }, sen: { mouth: "smile", brow: "worried" } })) },
  { c: "Usta yavaşça ayağa kalkıyor", tone: "cool", r: cam([1.5, 1.6], [400, 560], undefined, sorgu({ nuriF: { mouth: "flat", talk: true, pose: P.hand } })), html: q("“Ben izin verdim. Ceza varsa, bana.”", 64, 0.4, 860) },
  { c: "Kenan gülüyor. Ama bu sefer gülüşü titriyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.0, 2.1]} c0={[1480, 520]} shake={0.3}>{sorgu({ kenanF: { mouth: "grin", sweat: true, brow: "worried" } })(t)}</TCam>, html: q("“Sokakta yatan bir çocuğun sözüne mi?”", 60, 0.5, 860) },
  { c: "Komiser cevap vermiyor", tone: "cool", sfx: "beep", r: cam([1.6, 1.7], [700, 600], undefined, sorgu({ selma: { mouth: "flat", pose: P.phone } })) },
  { c: "Dinliyor. Bir kere başını sallıyor", tone: "cool", r: cam([2.0, 2.1], [660, 520], undefined, sorgu({ selma: { mouth: "flat", pose: P.phone, eyes: "squint" } })) },
  { c: "Telefonu kapatıyor", tone: "cool", r: cam([1.4, 1.5], [700, 560], undefined, sorgu({ selma: { mouth: "flat" } })) },
  { c: "Hastaneden aradılar", tone: "cool", r: cam([1.0, 1.06], [960, 540], undefined, (t) => <g><rect width={1920} height={1080} fill="#EEF3F1" /><rect x={560} y={140} width={800} height={800} rx={20} fill="#FFFFFF" stroke="#9FB2AC" strokeWidth={6} /><text x={960} y={260} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill="#2C6FB5">KAN TAHLİLİ</text>{[0, 1, 2, 3].map((i) => <rect key={i} x={640} y={340 + i * 90} width={640} height={22} fill="#D8E0DC" />)}<rect x={620} y={690} width={680} height={110} rx={12} fill="#FDECEC" stroke="#C0392B" strokeWidth={4} /><text x={960} y={762} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={40} fill="#C0392B">UYKU İLACI: POZİTİF</text></g>) },
  { c: "Ve ekibimiz biraz önce dükkânınızı aradı", tone: "cool", r: cam([1.5, 1.6], [1100, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, pose: P.point, dir: 1 }, kenanF: { mouth: "flat", sweat: true } })) },
  { c: "Masanızın çekmecesinde, aynı ilacın kutusu", tone: "cool", r: cam([1.6, 1.8], [560, 480], undefined, (t) => <Cekmece t={t} items={1} />), html: q("SİZİN ADINIZA REÇETE", 66, 0.4, 960) },
  { c: "Aynı çekmecede, kapalı bir telefon", tone: "cool", r: cam([1.5, 1.7], [980, 560], undefined, (t) => <Cekmece t={t} items={2} />) },
  { c: "Sana bakıyor. Senin telefonun", tone: "cool", r: cam([1.8, 1.9], [1180, 520], undefined, sorgu({ sen: { mouth: "o", eyes: "wide" } })), html: q("“Senin telefonun.”", 80, 0.3, 860) },
  { c: "Ve dükkânın bir köşesinde, hiç açılmamış bir paket", tone: "cool", r: cam([1.0, 1.1], [960, 600], undefined, (t, a) => <PaketBos t={t} open={ramp(t, a + 1, a + 2.2)} />), html: q("İÇİ BOŞ", 90, 0.6, 120) },
  { c: "Siparişi veren de, teslim alan da aynı numara", tone: "cool", r: cam([1.8, 2.0], [960, 740], undefined, (t) => <PaketBos t={t} open={1} />), html: q("AYNI NUMARA", 80, 0.4, 120) },
  { c: "Kendinize boş bir paket göndermişsiniz", tone: "cool", r: cam([1.2, 1.3], [1000, 560], undefined, sorgu({ selma: { mouth: "open", talk: true, pose: P.hips }, kenanF: { mouth: "frown", sweat: true } })), html: q("HERHANGİ BİR KURYE", 70, 0.6, 860) },
  { c: "Kenan'ın yüzündeki maske, yavaşça düşüyor", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.0, 2.6]} c0={[1480, 520]}>{sorgu({ kenanF: { mouth: (t - a) < 1 ? "smile" : "frown", brow: (t - a) < 1 ? "none" : "worried" } })(t)}</TCam> },
  { c: "Sandalyesine çöküyor", tone: "cool", r: cam([1.5, 1.6], [1450, 640], undefined, karakol((t) => otur(kenank, t, 1480, 820, 0.95, { mouth: "frown", lookY: 1, brow: "worried", dir: -1 }))) },
  { c: "Seni bir halıya sardım", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.06]}><Foto n="koridor.jpg" dark={0.35} tint="#FFB45A" tintOp={0.2} />{walk(t, a, b, KENAN, 400, 1300, 0.75, { mouth: "flat", holdR: <g transform="rotate(-80)"><rect x={-40} y={-200} width={80} height={320} rx={36} fill="#8E2A22" /><rect x={-40} y={-60} width={80} height={30} fill="#E8C27A" /></g> }, 1060)}</TCam>, html: both(q("“…kimse dönüp bakmaz.”", 66, 0.5, 860), kredi("koridor.jpg")) },
  { c: "Yangın büyüyecekti. Bütün çarşı görecekti", tone: "cool", r: cam([1.8, 1.9], [1480, 640], undefined, karakol((t) => otur(kenank, t, 1480, 820, 0.95, { mouth: "flat", talk: true, lookY: 1, dir: -1 }))), html: q("“Herkes arayacak sandım.”", 70, 0.5, 860) },
  { c: "Kimse benim dükkânımı aramaz sandım", tone: "cool", r: cam([2.2, 2.3], [1480, 600], undefined, karakol((t) => otur(kenank, t, 1480, 820, 0.95, { mouth: "flat", talk: true, eyes: "closed", dir: -1 }))) },
  { c: "Ölmeni istemedim", tone: "cool", r: cam([1.6, 1.7], [1350, 600], undefined, karakol((t) => <>{otur(kenank, t, 1480, 820, 0.95, { mouth: "flat", talk: true, look: -1, dir: -1 })}{senk(t, 1180, 0.92, { mouth: "flat", pose: P.hold }, 980)}</>)), html: q("“Ben sadece onun… sıfır olmasını istedim. Benim gibi.”", 54, 0.5, 860) },
  { c: "Ve son bir şey daha söylüyor. Çok alçak sesle", tone: "cool", r: cam([2.4, 2.6], [1480, 580], undefined, karakol((t) => otur(kenank, t, 1480, 820, 0.95, { mouth: "flat", lookY: 1, dir: -1 }))), html: q("“Birinin söndürebileceği… hiç aklıma gelmedi.”", 58, 0.5, 860) },
  { c: "Kelepçe bu sefer onun bileklerine takılıyor", tone: "cool", sfx: "knock", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.1, 1.2]}><Kelepce t={t} close={1 - ramp(t, a, a + 0.8) + ramp(t, a + 1.5, a + 2.3)} /></TCam>, html: q("SENİNKİLER ÇÖZÜLÜYOR", 66, 0.4, 120) },
  { c: "Komiser son bir soru soruyor", tone: "cool", r: cam([1.4, 1.5], [700, 560], undefined, sorgu({ selma: { mouth: "open", talk: true }, senO: sen })), html: q("“Kilit kırılmamış.”", 76, 0.5, 860) },
  { c: "Kenan cebinden bir anahtar çıkarıp masaya bırakıyor", tone: "cool", r: cam([1.7, 1.9], [960, 760], undefined, karakol(() => null, { fg: () => <Anahtar x={960} y={740} s={0.9} rot={-8} /> })), html: q("ESKİ · PİRİNÇ · DİŞLERİ AŞINMIŞ", 58, 0.4, 120) },
  { c: "Usta anahtara bakıyor. Uzun uzun", tone: "cool", r: cam([2.0, 2.1], [380, 520], undefined, sorgu({ nuriF: { mouth: "flat", lookY: 1, eyes: "squint" } })) },
  { c: "Tanıyor. Ama tek kelime etmiyor", tone: "cool", r: cam([2.6, 2.8], [960, 720], undefined, karakol(() => null, { fg: () => <Anahtar x={960} y={740} s={0.9} rot={-8} /> })) },

  // ════════ DURAK 6 · FOTOĞRAF ════════
  { c: "Akşamüstü. Kapalıçarşı yine kalabalık", tone: "gold", ...fs("gunduz.jpg", { z: [1.0, 1.08], tint: "#FFB45A", tintOp: 0.18 }, undefined, tg("DURAK 6 · FOTOĞRAF", "#B5652E", 0.2, 60)) },
  { c: "Kenan o gün tutuklandı", tone: "gold", ...kart("#14100C", "YANGIN · UYUŞTURMA · İFTİRA", "KENAN TUTUKLANDI", "#F2E2B8", "#E8742A") },
  { c: "Ama ustanın dükkânı kapkara", tone: "gold", r: cam([1.0, 1.08], [960, 540], undefined, (t) => <g>{(() => <Dukkan t={t} burn={1} night={0} slit={0} />)()}<g>{[0, 1].map((i) => <rect key={i} x={-100} y={420 + i * 60} width={2200} height={34} fill="#F6C445" transform={`rotate(${i ? -4 : 3} 960 450)`} />)}<text x={960} y={466} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={26} fill="#111" transform="rotate(3 960 450)">POLİS · GİRİLMEZ · POLİS · GİRİLMEZ · POLİS · GİRİLMEZ</text></g></g>) },
  { c: "İçeride usta, duvarın önünde duruyor", tone: "gold", r: cam([1.1, 1.2], [800, 520], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo>{nurik(t, 1100, 1.0, { mouth: "flat", dir: -1, lookY: -0.6, pose: P.back }, 1040)}</Dukkan>) },
  { c: "Bütün duvar kurum içinde", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><rect width={1920} height={1080} fill="#1A1410" /><FotoCerceve t={t} x={960} y={540} s={2.0} crack={1} soot={0.9} /></TCam>, html: q("CAMI ÇATLAMIŞ AMA YERİNDE", 62, 0.5, 960) },
  { c: "Usta onu duvardan indiriyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><rect width={1920} height={1080} fill="#1A1410" /><FotoCerceve t={t} x={960} y={540} s={2.0} crack={1} soot={1} wipe={ramp(t, a + 1, b)} /></TCam> },
  { c: "Ve sana uzatıyor", tone: "gold", r: cam([1.4, 1.5], [960, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "flat", dir: -1, pose: P.reach }, 1040)}{sen(t, 760, 1.0, { mouth: "flat", pose: P.reach }, 1040)}<g transform="translate(960,640) scale(0.2)"><FotoCerceve t={t} x={0} y={0} s={1} crack={1} /></g></Dukkan>) },
  { c: "Orta yaşlı adam. Eli, çocuğun omzunda", tone: "gold", r: fotoYakin({ crack: 1 }, [1.3, 1.6], "#1A1410") },
  { c: "O adam, usta", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.0, 2.2]} c0={[900, 520]}><rect width={1920} height={1080} fill="#1A1410" /><FotoCerceve t={t} x={960} y={540} s={2.2} crack={1} /></TCam>, html: q("O ADAM, USTA.", 80, 0.3, 860) },
  { c: "Ve o çocuk", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[2.4, 3.0]} c0={[1110, 520]}><rect width={1920} height={1080} fill="#1A1410" /><FotoCerceve t={t} x={960} y={540} s={2.2} crack={1} glow={ramp(t, a, b)} /></TCam> },
  { c: "Kenan, diyor usta. Dokuz yaşındaydı", tone: "gold", r: cam([1.6, 1.7], [1150, 520], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "flat", talk: true, dir: -1, eyes: "squint" }, 1040)}</Dukkan>), html: q("“Kenan. Dokuz yaşındaydı.”", 80, 0.2, 860) },
  { c: "Fotoğraf elinde ağırlaşıyor", tone: "gold", r: cam([2.0, 2.2], [760, 620], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{sen(t, 760, 1.0, { mouth: "flat", lookY: 1, pose: P.hold, brow: "worried" }, 1040)}</Dukkan>) },
  { c: "Bir kış sabahı, dükkânın önünde buldum onu", tone: "cool", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.1]}><Foto n="kepenk.jpg" gray dark={0.25} tintOp={0} />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 97 + t * 30) % 1920} cy={(i * 53 + t * 90) % 1080} r={3} fill="#FFF" opacity={0.6} />)}<rect x={760} y={960} width={420} height={60} fill="#B88A55" />{yat(fig({ ...KENAN_COCUK }, 0.6), t, 960, 975, 0.6)}</TCam>, html: both(q("KEPENGİN ÖNÜNDE, BİR KARTONUN ÜSTÜNDE", 56, 0.5, 120), kredi("kepenk.jpg")) },
  { c: "Gözün kapıya kayıyor. Emin orada duruyor", tone: "gold", r: cam([1.6, 1.8], [1600, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false} back={1}>{emin(t, 1660, 0.9, { mouth: "flat", lookY: 0.4, pose: P.hold }, 1000)}</Dukkan>) },
  { c: "Bir çorba ısmarladım", tone: "warm", r: cam([1.0, 1.08], [960, 540], undefined, dk((t) => <>{otur(fig(KENAN_COCUK, 0.6), t, 900, 860, 0.6, { mouth: "smile", holdR: <ellipse rx={40} ry={16} fill="#E8B04A" /> })}{nuri(t, 1200, 0.95, { mouth: "smile", dir: -1 }, 1000)}</>, { night: 0, slit: 0, photo: false })), html: q("“Ertesi gün yine geldi.”", 66, 0.5, 860) },
  { c: "Ona kendi önlüğümü verdim", tone: "warm", r: cam([1.4, 1.5], [960, 620], undefined, dk((t) => <>{fig(KENAN_COCUK, 0.6)(t, 900, 0.6, { mouth: "grin", eyes: "happy", pose: P.shrug }, 1000)}{nuri(t, 1200, 0.95, { mouth: "smile", eyes: "happy", dir: -1, pose: P.hand }, 1000)}</>, { night: 0, slit: 0, photo: false })), html: q("“Büyüyünce olur.”", 72, 0.4, 860) },
  { c: "Düğüm atmayı öğrettim", tone: "warm", r: cam([1.8, 2.0], [960, 720], undefined, dk((t) => <>{otur(fig(KENAN_COCUK, 0.6), t, 880, 860, 0.6, { mouth: "flat", lookY: 1, pose: P.hold })}{otur(nuri, t, 1100, 860, 0.9, { mouth: "smile", lookY: 0.6, pose: P.hold, dir: -1 })}<rect x={880} y={820} width={260} height={30} fill="#8E2A22" /><rect x={880} y={830} width={260} height={8} fill="#E8C27A" /></>, { night: 0, slit: 0, photo: false })), html: q("DÜĞÜM · KÖK BOYA · BİR HALININ KAÇ YILDA DOKUNDUĞU", 52, 0.3, 120) },
  { c: "On iki yaşına girince dükkânın anahtarını verdim", tone: "warm", r: cam([1.6, 1.8], [960, 600], undefined, (t) => <g><rect width={1920} height={1080} fill="#2A1E16" /><Anahtar x={960} y={560} s={1.4} rot={-10} tag="DÜKKÂN" /></g>), html: q("SABAHLARI KEPENGİ O AÇARDI", 62, 0.5, 900) },
  { c: "Usta susuyor", tone: "gold", r: cam([2.2, 2.3], [1150, 520], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "flat", dir: -1, lookY: 1 }, 1040)}</Dukkan>) },
  { c: "On dokuz yaşındayken kasadan para eksilmeye başladı", tone: "warm", r: cam([1.2, 1.3], [960, 600], undefined, dk((t) => <>{kenan(t, 900, 0.95, { mouth: "flat", pose: P.reach, eyes: "squint", look: -0.6 })}<rect x={980} y={780} width={260} height={150} rx={10} fill="#5A3A22" /><rect x={1000} y={790} width={220} height={40} fill="#3A2A1E" /></>, { night: 0, slit: 0, photo: false })), html: q("BİR KERE. İKİ KERE.", 70, 0.4, 120) },
  { c: "Polise gitmedim", tone: "warm", r: cam([1.3, 1.4], [960, 560], undefined, dk((t) => <>{nuri(t, 760, 0.95, { mouth: "flat", pose: P.point, talk: true }, 1000)}{kenan(t, 1200, 0.95, { mouth: "frown", dir: -1, lookY: 1 }, 1000)}</>, { night: 0, slit: 0, photo: false })), html: q("“Git.”", 110, 0.6, 860) },
  { c: "Gitti. Karşı sokakta kendi dükkânını açtı", tone: "gold", r: cam([1.0, 1.1], [960, 300], undefined, kenanDk((t) => <>{yesilTabela(t)}{kenan(t, 960, 1.0, { mouth: "smile", talk: true, pose: P.shrug })}</>)), html: q("YİRMİ YIL BOYUNCA", 70, 0.6, 860) },
  { c: "Soruyorsun", tone: "gold", r: cam([1.6, 1.7], [760, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{sen(t, 760, 1.0, { mouth: "open", talk: true, pose: P.hold })}</Dukkan>), html: q("“Kilidi neden hiç değiştirmediniz?”", 66, 0.2, 860) },
  { c: "Usta fotoğrafa bakıyor", tone: "gold", r: cam([2.4, 2.6], [1150, 520], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "flat", dir: -1, lookY: 1, eyes: "squint" }, 1040)}</Dukkan>) },
  { c: "Değiştirseydim", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.15]}><rect width={1920} height={1080} fill="#1A1410" /><FotoCerceve t={t} x={960} y={540} s={2.0} crack={1} glow={0.5} /></TCam>, html: q("“…o çocuğun bir daha dönmeyeceğini kabul etmiş olurdum.”", 52, 0.3, 960) },
  { c: "Ve döndü. Yirmi yıl sonra", tone: "night", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.4, 1.6]}><rect width={1920} height={1080} fill="#0A0806" /><Anahtar x={760} y={540} s={1.1} rot={-12} /><g transform="translate(1260,560) rotate(10)"><rect x={-34} y={-110} width={68} height={190} rx={14} fill="#BFE6D0" opacity={0.85} /><rect x={-18} y={-150} width={36} height={44} fill="#E8D9B0" /></g></TCam>, html: q("O ANAHTARLA · BİR ŞİŞE TİNERLE", 62, 0.4, 860) },
  { c: "Usta, kapıdaki gence dönüyor", tone: "gold", r: cam([1.2, 1.3], [1300, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false} back={1}>{nurik(t, 1150, 1.0, { mouth: "flat", talk: true, dir: 1 }, 1040)}{emin(t, 1660, 0.9, { mouth: "flat", lookY: 0.4, dir: -1 }, 1000)}</Dukkan>), html: q("“Emin. Gel buraya.”", 72, 0.3, 860) },
  { c: "Emin yavaşça yaklaşıyor", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.2, 1.3]} c0={[1300, 560]}><Dukkan t={t} burn={1} night={0} slit={0} photo={false} back={1}>{nurik(t, 1150, 1.0, { mouth: "flat", dir: 1 }, 1040)}{walk(t, a, b, EMIN, 1660, 1400, 0.9, { mouth: "flat", lookY: 1 }, 1000)}</Dukkan></TCam> },
  { c: "Artık dükkânda yatmak yok", tone: "gold", r: cam([1.8, 1.9], [1400, 540], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{emin(t, 1400, 0.9, { mouth: "frown", brow: "worried", dir: -1 }, 1000)}</Dukkan>), html: q("“Artık dükkânda yatmak yok.”", 70, 0.1, 860) },
  { c: "Emin'in yüzü düşüyor", tone: "gold", r: cam([2.2, 2.4], [1280, 760], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{emin(t, 1400, 0.9, { mouth: "frown", pose: P.hold, dir: -1, lookY: 1 }, 1000)}{nurik(t, 1150, 1.0, { mouth: "smile", pose: P.reach }, 1040)}<g transform="translate(1290,770) scale(0.25)"><Anahtar x={0} y={0} /></g></Dukkan>) },
  { c: "Hanın üst katında küçük bir oda var", tone: "gold", ...fs("han.jpg", { z: [1.0, 1.1], tint: "#FFB45A", tintOp: 0.15 }, undefined, q("“Kirası benden.”", 70, 0.5, 860)) },
  { c: "Emin anahtara bakıyor", tone: "gold", r: cam([2.0, 2.2], [1400, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{emin(t, 1400, 0.9, { mouth: "o", pose: P.hold, dir: -1, lookY: 1, eyes: "wide" }, 1000)}</Dukkan>) },
  { c: "Usta… ya ben de bir gün onun gibi olursam", tone: "gold", r: cam([1.7, 1.8], [1400, 540], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{emin(t, 1400, 0.9, { mouth: "flat", talk: true, dir: -1, brow: "worried" }, 1000)}</Dukkan>), html: q("“Ya ben de bir gün onun gibi olursam?”", 62, 0.2, 860) },
  { c: "Usta gülümsüyor", tone: "gold", r: cam([2.2, 2.3], [1150, 520], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "smile", eyes: "happy", dir: 1 }, 1040)}</Dukkan>) },
  { c: "O zaman da kilidi değiştirmem", tone: "gold", r: cam([1.3, 1.4], [1270, 560], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo={false}>{nurik(t, 1150, 1.0, { mouth: "smile", talk: true, dir: 1, pose: P.hand }, 1040)}{emin(t, 1400, 0.9, { mouth: "smile", dir: -1, eyes: "happy" }, 1000)}</Dukkan>), html: q("“O zaman da kilidi değiştirmem.”", 76, 0.1, 860) },
  { c: "Fotoğrafı alıyor. Ve kapkara duvara", tone: "gold", r: cam([1.2, 1.3], [800, 400], undefined, (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo crack={1}>{nurik(t, 1000, 1.0, { mouth: "flat", pose: P.cheer, dir: -1 }, 1040)}</Dukkan>) },
  { c: "Dışarı çıkıyorsun", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.08]}><Foto n="kapi.jpg" tint="#FFB45A" tintOp={0.22} /><Motor x={1300} y={1030} s={0.55} ticket={1} t={t} />{walk(t, a, b, SEN, 500, 1050, 0.6, { mouth: "smile" }, 1070)}</TCam>, html: both(q("ÜSTÜNDE BİR PARK CEZASI", 62, 0.5, 120), kredi("kapi.jpg")) },
  { c: "Komiserin geri verdiği telefonunu açıyorsun", tone: "gold", r: cam([1.0, 1.08], [960, 540], undefined, (t, a) => <TelEkran t={t} a={a} mode="calls" />) },
  { c: "Son mesaj", tone: "gold", r: cam([1.1, 1.2], [960, 400], undefined, (t, a) => <TelEkran t={t} a={a} mode="msg" />) },
  { c: "Gülüyorsun. Bir gecede ilk kez", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.6, 1.7]} c0={[1100, 640]}><Foto n="kapi.jpg" tint="#FFB45A" tintOp={0.22} />{sen(t, 1100, 0.85, { mouth: "grin", eyes: "happy", pose: P.phone }, 1080)}</TCam> },
  { c: "Arkanda, Kapalıçarşı'nın kepenkleri birer birer iniyor", tone: "gold", r: cam([1.0, 1.06], [960, 540], undefined, kori(() => null, { day: 1, open: 1 })) },
  { c: "Bir dükkân hariç", tone: "gold", r: cam([1.2, 1.5], [1300, 640], [1340, 700], (t) => <Dukkan t={t} burn={1} night={0} slit={0} photo crack={1} />), html: q("KİLİDİ YİRMİ YILDIR AYNI", 66, 0.4, 860) },

  // ════════ KAPANIŞ ════════
  { c: "Peki sen usta olsan", tone: "gold", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.0, 1.2]}><rect width={1920} height={1080} fill="#14100C" /><Anahtar x={960} y={560} s={1.5} rot={-8} /></TCam>, html: q("KİLİDİ DEĞİŞTİRİR MİYDİN?", 84, 0.4, 860) },
  { c: "Yorumlara yaz. Hepsini okuyoruz", tone: "gold", ...kart("#14100C", "YORUMLARA YAZ", "HEPSİNİ OKUYORUZ", "#F2E2B8", "#E8742A") },
  { c: "Bir de, en başta sana bir şey söylemiştim", tone: "warm", r: fotoYakin({}, [1.0, 1.08]) },
  { c: "Duvardaki fotoğrafı fark eden oldu mu", tone: "warm", r: (t, a, b) => <TCam t={t} a={a} b={b} z={[1.3, 2.4]} c0={[960, 540]} c1={[1120, 480]}><rect width={1920} height={1080} fill="#3A2C22" /><FotoCerceve t={t} x={960} y={540} s={2.2} glow={ramp(t, a, b)} /></TCam>, html: q("İLK DAKİKADAN BERİ KARŞINDAYDI", 64, 0.3, 960) },
  { c: "Abone olmayı unutma. Bir sonraki hikâyede görüşürüz", tone: "gold", ...fs("kalabalik.jpg", { z: [1.0, 1.06], tint: "#FFB45A", tintOp: 0.18 }), html: (t, a) => <><Txt t={t} at={a + 0.2} text="BİR SONRAKİ HİKÂYEDE GÖRÜŞÜRÜZ." y={130} size={66} /><Abone t={t} at={a + 0.6} />{kredi("kalabalik.jpg")(t, a, a)}</> },
];

// uzun çekim (>8 sn): ~4-5 sn'de bir hafif açı değişimi
const SUB: [number, number, number][] = [[1, 0, 0], [1.12, -60, -20], [1.18, 70, 18], [1.08, 0, 30]];
const subCut = (t: number, a: number, b: number) => { const L = b - a; if (L <= 8) return undefined; const n = Math.ceil(L / 4.6); const k = Math.min(n - 1, Math.floor(((t - a) / L) * n)); if (k === 0) return undefined; const [z, dx, dy] = SUB[1 + ((k - 1) % 3)]; return `translate(${960 + dx} ${540 + dy}) scale(${z}) translate(-960 -540)`; };
type Timed = Sh & { from: number; to: number };
export const TIMED: Timed[] = (() => {
  let after = 0;
  const raw = SHOTS.map((s, i) => {
    const from = i === 0 ? 0 : cue(s.c, after) - 0.12;
    after = from + 0.2;
    return { ...s, from, to: 0 };
  });
  // Kısa çekim (<1.4 sn) okunacak kadar kalır: sonraki çekimin başını iter (sonraki en az 1.5 sn kalırsa).
  for (let i = 0; i + 1 < raw.length; i++) {
    const nextEnd = i + 2 < raw.length ? raw[i + 2].from : K2R_23_SECONDS;
    if (raw[i + 1].from - raw[i].from < 1.4) raw[i + 1].from = Math.min(raw[i].from + 1.4, Math.max(raw[i + 1].from, nextEnd - 1.5));
  }
  raw.forEach((s, i) => (s.to = i + 1 < raw.length ? raw[i + 1].from : K2R_23_SECONDS));
  return raw;
})();

const VOL: Record<string, number> = { boom: 0.06, knock: 0.06, pop: 0.05, tick: 0.05, beep: 0.05, splash: 0.05 };
export const AUDIO_SRC = "audio/k2r-23.wav";
export const K2RVideo23: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let n = 0;
  for (let i = 0; i < TIMED.length; i++) if (t >= TIMED[i].from) n = i;
  const s = TIMED[n];
  const END = K2R_23_SECONDS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: ramp(t, 0, 0.5) * (1 - ramp(t, END - 1.2, END)) }}>
        <TFrame>
          <LiveCam t={t} a={s.from} punch={0.035}><g transform={subCut(t, s.from, s.to)}>{s.r(t, s.from, s.to)}</g></LiveCam>
          <Atmos t={t} tone={s.tone ?? "night"} rays={s.tone === "night" ? 0.2 : 0.45} seed={n} />
        </TFrame>
        {s.html?.(t, s.from, s.to)}
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile(AUDIO_SRC)} />}
      {TIMED.map((x, i) => x.sfx && (
        <Sequence key={i} from={Math.max(0, Math.round((x.from + 0.05) * fps))} durationInFrames={Math.round(2.2 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${x.sfx}.wav`)} volume={VOL[x.sfx] ?? 0.05} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const K2RVideo23Sessiz: React.FC = () => <K2RVideo23 withAudio={false} />;
