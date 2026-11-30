// صور لإطارات من تركيبة وحدة: node scripts/deney_one.mjs <Comp> <out_prefix> <frames>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
const [, , id, pre, list] = process.argv;
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY), publicDir: process.env.PUBDIR });
const composition = await selectComposition({ serveUrl, id });
for (const f of list.split(",").map(Number)) {
  try { await renderStill({ serveUrl, composition, frame: f, output: `${pre}_f${String(f).padStart(3, "0")}.png`, scale: 0.5 }); }
  catch (e) { console.log("CRASH", f, String(e.message).slice(0, 140)); }
}
try { fs.rmSync(serveUrl, { recursive: true, force: true }); } catch {}
console.log("OK");
