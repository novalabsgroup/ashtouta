// Trims transparent edges and converts raw PNG layers to web-ready WebP.
// Usage: node scripts/optimize.mjs <srcDir> <outDir> [maxSize]
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const [src, out, max = "1400"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const name = path.basename(f, ".png");
  const img = sharp(path.join(src, f)).trim({ threshold: 2 });
  const buf = await img.toBuffer();
  const meta = await sharp(buf).metadata();
  await sharp(buf)
    .resize({ width: +max, height: +max, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95 })
    .toFile(path.join(out, name + ".webp"));
  console.log(name, meta.width + "x" + meta.height);
}
