// لوحة نسخ التجربة: لكل نسخة صورة بـ 3 لحظات (نهار، غروب، ليل) + لوحة كبيرة لكلهم.
// node scripts/deney_board.mjs <out_dir>   (ENTRY و PUBDIR من البيئة)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
const out = path.resolve(process.argv[2]);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY), publicDir: process.env.PUBDIR });
const frames = (process.env.FRAMES || "30,90,140").split(",").map(Number);
for (let v = Number(process.env.FROM || 0); v <= 10; v++) {
  const id = `${process.env.PREFIX || "Deney"}${String(v).padStart(3, "0")}`;
  const composition = await selectComposition({ serveUrl, id });
  for (const f of frames) {
    try {
      await renderStill({ serveUrl, composition, frame: f, output: path.join(out, `${process.env.PREFIX || "v"}${String(v).padStart(3, "0")}_f${String(f).padStart(3, "0")}.png`), scale: Number(process.env.SCALE || "0.5") });
    } catch (e) {
      console.log("CRASH", id, "frame", f, String(e.message).slice(0, 120));
    }
  }
  console.log("still", id);
}
try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
console.log("OK");
