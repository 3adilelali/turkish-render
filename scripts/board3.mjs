// لوحات كتيرة بـ bundle واحد: node scripts/board3.mjs <Composition> <outPrefix> <times.txt> [perBoard=12] [scale=0.3]
// times.txt = ثواني مفصولة بفواصل أو أسطر. بيطلع <outPrefix>00.png، 01.png… (4 أعمدة، كل لوحة ≤ 12 لقطة لتنقرا واضحة)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , id, prefix, tfile, per = "12", sc = "0.3"] = process.argv;
const secs = fs.readFileSync(tfile, "utf8").split(/[\s,]+/).filter(Boolean).map(Number);
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY || "src/index.ts") });
const composition = await selectComposition({ serveUrl, id });
const P = Number(per);
for (let b = 0; b * P < secs.length; b++) {
  const tmp = path.resolve(`.check/board3-tmp-${process.pid}`);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const grp = secs.slice(b * P, b * P + P);
  for (const [i, s] of grp.entries()) {
    await renderStill({ serveUrl, composition, output: path.join(tmp, `${String(i).padStart(3, "0")}.png`), frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), scale: Number(sc) });
  }
  const out = `${prefix}${String(b).padStart(2, "0")}.png`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "1", "-i", path.join(tmp, "%03d.png"), "-vf", `tile=4x${Math.ceil(grp.length / 4)}:padding=6:color=white`, "-frames:v", "1", out]);
  console.log("OK", out, grp[0], "→", grp[grp.length - 1]);
}
fs.rmSync(path.resolve(`.check/board3-tmp-${process.pid}`), { recursive: true, force: true });
try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
