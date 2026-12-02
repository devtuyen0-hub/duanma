import path from "node:path";
import sharp from "sharp";

const EXPRESSIONS = [
  "happy",
  "shy",
  "teary",
  "pout",
  "surprised",
  "sleepy",
  "blink",
];

/**
 * Composites the face area (eyes, brows, nose, cheeks, mouth) from a character's
 * base expression sprite onto an outfit's neutral sprite using a soft feathered
 * elliptical mask so hair locks and collar remain untouched.
 */
async function compositeOutfitFaces(cafeDir, outfitDir) {
  const size = 512;
  const outfitBasePath = path.join(outfitDir, "neutral.png");
  const { data: outfitBuf } = await sharp(outfitBasePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Calibrated to Mochi Berry's inner face box in 512x512 coordinates:
  // Center (256, 226), rx=74, ry=46 (captures brows, eyes, cheeks, nose, mouth, and pout puff)
  const cx = 256;
  const cy = 226;
  const rx = 74;
  const ry = 46;

  for (const expr of EXPRESSIONS) {
    const srcPath = path.join(cafeDir, `${expr}.png`);
    const outPath = path.join(outfitDir, `${expr}.png`);

    const { data: exprBuf } = await sharp(srcPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const out = Buffer.from(outfitBuf);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dist = Math.hypot(dx, dy);
        if (dist >= 1) continue;

        // Smooth feather between 0.72 and 1.0
        const blend = dist <= 0.72 ? 1 : 1 - (dist - 0.72) / 0.28;
        const off = (y * size + x) * 4;

        // Only blend if source pixel is opaque skin/face (not transparent)
        if (exprBuf[off + 3] < 200) continue;

        out[off] = Math.round(out[off] * (1 - blend) + exprBuf[off] * blend);
        out[off + 1] = Math.round(out[off + 1] * (1 - blend) + exprBuf[off + 1] * blend);
        out[off + 2] = Math.round(out[off + 2] * (1 - blend) + exprBuf[off + 2] * blend);
        out[off + 3] = Math.max(out[off + 3], exprBuf[off + 3]);
      }
    }

    await sharp(out, { raw: { width: size, height: size, channels: 4 } })
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    console.log(`Composited outfit expression -> ${outPath}`);
  }
}

await compositeOutfitFaces(
  "apps/web/public/chibis/mochi-berry/cafe",
  "apps/web/public/chibis/mochi-berry/hoodie"
);
