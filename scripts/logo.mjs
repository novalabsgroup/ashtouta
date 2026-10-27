// Rebuilds the flat two-colour logo from the upscaled scan by colour keying:
// alpha comes from the distance to the grey background, colour snaps to brand navy or lime.
// Outputs logo.png (navy + lime) and logo-white.png (white + lime) for dark backgrounds.
import sharp from "sharp";
const [src, outDir, width = "900"] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const bg = [data[0], data[1], data[2]];
const NAVY = [36, 46, 140], LIME = [200, 214, 46], WHITE = [255, 253, 248];
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const color = Buffer.alloc(data.length), white = Buffer.alloc(data.length);
for (let i = 0; i < data.length; i += 4) {
  const p = [data[i], data[i + 1], data[i + 2]];
  const isLime = d(p, LIME) < d(p, NAVY);
  const full = d(bg, isLime ? LIME : NAVY);
  const a = Math.max(0, Math.min(1, (d(p, bg) / full - 0.12) / 0.7));
  const c = isLime ? LIME : NAVY, w = isLime ? LIME : WHITE;
  color.set([...c, Math.round(a * 255)], i);
  white.set([...w, Math.round(a * 255)], i);
}
const raw = { raw: { width: info.width, height: info.height, channels: 4 } };
for (const [buf, name] of [[color, "logo"], [white, "logo-white"]]) {
  const t = await sharp(buf, raw).png().toBuffer();
  await sharp(t).trim({ threshold: 1 }).resize({ width: +width }).png({ compressionLevel: 9 }).toFile(`${outDir}/${name}.png`);
}
console.log("bg", bg);
