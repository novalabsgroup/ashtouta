// Builds a contact sheet of images on a navy background for quick review.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
const [src, outFile] = process.argv.slice(2);
const files = fs.readdirSync(src).filter((f) => /\.(png|webp)$/.test(f));
const cell = 360, cols = 4, rows = Math.ceil(files.length / cols);
const comps = [];
for (let i = 0; i < files.length; i++) {
  const b = await sharp(path.join(src, files[i])).resize(cell - 20, cell - 40, { fit: "inside" }).png().toBuffer();
  const label = Buffer.from(`<svg width="${cell}" height="30"><text x="10" y="20" font-size="16" fill="#fff" font-family="sans-serif">${files[i]}</text></svg>`);
  comps.push({ input: b, left: (i % cols) * cell + 10, top: Math.floor(i / cols) * cell + 30 });
  comps.push({ input: label, left: (i % cols) * cell, top: Math.floor(i / cols) * cell });
}
await sharp({ create: { width: cols * cell, height: rows * cell, channels: 4, background: "#1b2a7a" } }).composite(comps).png().toFile(outFile);
