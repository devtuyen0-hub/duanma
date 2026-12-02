import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * Flood-fills pure/near-white outer background starting from image edges
 * so interior white clothing, socks, apron, and eye sclera stay 100% opaque.
 * Applies soft 1px alpha feathering along the foreground boundary.
 */
export async function extractTransparentSprite(
  inputPath,
  outputPath,
  targetWidth = 512,
  targetHeight = targetWidth
) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const totalPixels = width * height;
  const isBg = new Uint8Array(totalPixels);
  const visited = new Uint8Array(totalPixels);

  const isNearWhite = (idx) => {
    const off = idx * channels;
    const r = data[off];
    const g = data[off + 1];
    const b = data[off + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 232 && maxC - minC <= 18;
  };

  // BFS queue using typed Int32Array for speed
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    pushIfBg(x - 1, y);
    pushIfBg(x + 1, y);
    pushIfBg(x, y - 1);
    pushIfBg(x, y + 1);
  }

  // Clear background pixels and smooth 1px fringe pixels
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const off = idx * channels;
      if (isBg[idx]) {
        data[off + 3] = 0;
        continue;
      }

      // If adjacent to background and light-colored, soften alpha to remove white halo
      let bgNeighbors = 0;
      if (x > 0 && isBg[idx - 1]) bgNeighbors++;
      if (x + 1 < width && isBg[idx + 1]) bgNeighbors++;
      if (y > 0 && isBg[idx - width]) bgNeighbors++;
      if (y + 1 < height && isBg[idx + width]) bgNeighbors++;

      if (bgNeighbors > 0) {
        const lum = (data[off] + data[off + 1] + data[off + 2]) / 3;
        if (lum > 185) {
          const factor = Math.max(0.15, 1 - ((lum - 185) / 70) * 0.75);
          data[off + 3] = Math.round(data[off + 3] * factor);
        }
      }
    }
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  await sharp(data, { raw: { width, height, channels } })
    .resize(targetWidth, targetHeight, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

// CLI entry: node scripts/extract-chibi-sprite.mjs <input> <output> [width] [height]
if (process.argv[2] && process.argv[3]) {
  const w = process.argv[4] ? Number.parseInt(process.argv[4], 10) : 512;
  const h = process.argv[5] ? Number.parseInt(process.argv[5], 10) : w;
  await extractTransparentSprite(process.argv[2], process.argv[3], w, h);
  console.log(`Extracted transparent sprite (${w}x${h}) -> ${process.argv[3]}`);
}
