// Cuts the front wall of the empty bowl so the cake can sit "inside" it during the hero animation.
// The rim is modelled as an ellipse touching the top of the trimmed image; everything below its
// front arc is kept, everything inside (the kraft interior) becomes transparent.
import sharp from "sharp";
const [src, out] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const px = (x, y) => { const i = (y * W + x) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; };
// Walk down the centre column until we hit the navy band (blue clearly dominant).
let navyY = 0;
for (let y = Math.floor(H * 0.2); y < H; y++) {
  const [r, g, b, a] = px(Math.floor(W / 2), y);
  if (a > 200 && b > r + 40 && b > g + 20) { navyY = y; break; }
}
const lip = Math.round(H * 0.035);
const ry = (navyY - lip) / 2, rx = W / 2 - W * 0.012, cx = W / 2, cy = ry + H * 0.004;
const outBuf = Buffer.from(data);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const inside = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  if (y < cy || inside) outBuf[(y * W + x) * 4 + 3] = 0;
}
await sharp(outBuf, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 88, alphaQuality: 95 }).toFile(out);
console.log({ W, H, navyY, ry: Math.round(ry), rimRatio: (2 * ry / H).toFixed(3) });
