import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * Generates overlapping soft-feathered anatomical RGBA PNG layers
 * (`crown.png`, `body.png`, `floating_prop.png`, and `heads/<emotion>.png`)
 * from artist-drawn Chibi & Awakened 2D sprites so PixiJS can animate
 * head tilt, secondary ear/crown spring, torso breathing, and floating props
 * independently at 60fps.
 */

const CONFIGS = [
  {
    id: "mochi-berry",
    sets: [
      {
        dir: "apps/web/public/chibis/mochi-berry/cafe",
        type: "chibi",
        crownY: 102,
        neckY: 262,
      },
      {
        dir: "apps/web/public/chibis/mochi-berry/hoodie",
        type: "chibi",
        crownY: 102,
        neckY: 262,
      },
      {
        sourceFile: "apps/web/public/chibis/mochi-berry/awakened-2d.png",
        outDir: "apps/web/public/chibis/mochi-berry/awakened-layers",
        type: "2d",
        crownY: 96,
        neckY: 222,
      },
    ],
  },
  {
    id: "luna-noctis",
    sets: [
      {
        dir: "apps/web/public/chibis/luna-noctis/academy",
        type: "chibi",
        crownY: 88,
        neckY: 260,
        bodyKeepBox: { maxX: 132, minY: 238 },
        extractFloatingIslands: true,
      },
      {
        dir: "apps/web/public/chibis/luna-noctis/lounge",
        type: "chibi",
        crownY: 88,
        neckY: 260,
        bodyKeepBox: { maxX: 132, minY: 238 },
        extractFloatingIslands: true,
      },
      {
        sourceFile: "apps/web/public/chibis/luna-noctis/awakened-2d.png",
        outDir: "apps/web/public/chibis/luna-noctis/awakened-layers",
        type: "2d",
        crownY: 88,
        neckY: 200,
        bodyKeepBox: { maxX: 185, minY: 175 },
        extractFloatingIslands: true,
      },
    ],
  },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Finds disconnected alpha foreground islands smaller than 6000 px (floating magic/props). */
function computeFloatingIslandMask(raw, width, height) {
  const visited = new Uint8Array(width * height);
  const propMask = new Uint8Array(width * height);
  let propPixels = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (visited[idx] || raw[idx * 4 + 3] <= 15) continue;

      const stack = [idx];
      const members = [];
      visited[idx] = 1;

      while (stack.length > 0) {
        const cur = stack.pop();
        members.push(cur);
        const cx = cur % width;
        const cy = (cur / width) | 0;

        const neighbors = [
          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1],
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const nidx = ny * width + nx;
          if (!visited[nidx] && raw[nidx * 4 + 3] > 15) {
            visited[nidx] = 1;
            stack.push(nidx);
          }
        }
      }

      if (members.length >= 120 && members.length <= 5500) {
        for (const m of members) {
          propMask[m] = 1;
        }
        propPixels += members.length;
      }
    }
  }

  return { propMask, hasProp: propPixels > 0 };
}

async function saveMaskedPng(raw, width, height, weightFn, outPath) {
  const out = Buffer.from(raw);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const a = out[idx * 4 + 3];
      if (a === 0) continue;
      const w = weightFn(x, y, idx);
      const nextA = Math.round(a * Math.max(0, Math.min(1, w)));
      out[idx * 4 + 3] = nextA;
      if (nextA === 0) {
        out[idx * 4] = 0;
        out[idx * 4 + 1] = 0;
        out[idx * 4 + 2] = 0;
      }
    }
  }
  await sharp(out, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(outPath);
}

async function processSet(setCfg) {
  const is2D = Boolean(setCfg.sourceFile);
  const outDir = is2D ? setCfg.outDir : path.join(setCfg.dir, "layers");
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(path.join(outDir, "heads"), { recursive: true });

  const baseSource = is2D
    ? setCfg.sourceFile
    : path.join(setCfg.dir, "neutral.png");

  const { data: baseRaw, info } = await sharp(baseSource)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const { crownY, neckY } = setCfg;

  const { propMask, hasProp: hasIslandProp } = setCfg.extractFloatingIslands
    ? computeFloatingIslandMask(baseRaw, width, height)
    : { propMask: new Uint8Array(width * height), hasProp: false };

  if (setCfg.propBox) {
    const pb = setCfg.propBox;
    for (let y = pb.minY; y <= pb.maxY && y < height; y++) {
      for (let x = pb.minX; x <= pb.maxX && x < width; x++) {
        const idx = y * width + x;
        if (baseRaw[idx * 4 + 3] > 15) {
          propMask[idx] = 1;
        }
      }
    }
  }
  const hasProp = hasIslandProp || Boolean(setCfg.propBox);

  // 1. Body layer: keeps full opacity up to neckY+12, fades out smoothly to neckY-10
  //    Also preserves full outstretched arm/hand if `bodyKeepBox` is defined.
  const keepBox = setCfg.bodyKeepBox;
  await saveMaskedPng(
    baseRaw,
    width,
    height,
    (x, y, idx) => {
      if (propMask[idx]) return 0;
      if (keepBox && x <= keepBox.maxX && y >= keepBox.minY) {
        return smoothstep(keepBox.minY, keepBox.minY + 12, y);
      }
      return smoothstep(neckY - 12, neckY + 14, y);
    },
    path.join(outDir, "body.png")
  );

  // 2. Crown / Ears / Beret layer: fades out softly into upper hair (crownY-8 .. crownY+14)
  await saveMaskedPng(
    baseRaw,
    width,
    height,
    (_x, y, idx) => {
      if (propMask[idx]) return 0;
      return 1 - smoothstep(crownY - 8, crownY + 14, y);
    },
    path.join(outDir, "crown.png")
  );

  // 3. Optional disconnected floating prop (Astrolabe / Crystal Orb)
  if (hasProp) {
    await saveMaskedPng(
      baseRaw,
      width,
      height,
      (_x, _y, idx) => (propMask[idx] ? 1 : 0),
      path.join(outDir, "floating_prop.png")
    );
  }

  // 4. Head layers per expression (overlaps chin slightly so neck tilt has zero gaps)
  const exprFiles = is2D
    ? [{ name: "neutral.png", file: baseSource }]
    : fs
        .readdirSync(setCfg.dir)
        .filter((f) => f.endsWith(".png"))
        .map((f) => ({ name: f, file: path.join(setCfg.dir, f) }));

  for (const item of exprFiles) {
    const { data: exprRaw } = await sharp(item.file)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { propMask: exprPropMask } = setCfg.extractFloatingIslands
      ? computeFloatingIslandMask(exprRaw, width, height)
      : { propMask: new Uint8Array(width * height) };

    if (setCfg.propBox) {
      const pb = setCfg.propBox;
      for (let y = pb.minY; y <= pb.maxY && y < height; y++) {
        for (let x = pb.minX; x <= pb.maxX && x < width; x++) {
          exprPropMask[y * width + x] = 1;
        }
      }
    }

    await saveMaskedPng(
      exprRaw,
      width,
      height,
      (x, y, idx) => {
        if (exprPropMask[idx]) return 0;
        if (keepBox && x <= keepBox.maxX && y >= keepBox.minY) {
          return 1 - smoothstep(keepBox.minY, keepBox.minY + 12, y);
        }
        const topFade = smoothstep(crownY - 6, crownY + 12, y);
        const bottomFade = 1 - smoothstep(neckY - 6, neckY + 14, y);
        return Math.min(topFade, bottomFade);
      },
      path.join(outDir, "heads", item.name)
    );
  }

  console.log(
    `Built layers -> ${outDir} (prop=${hasProp}, heads=${exprFiles.length})`
  );
}

for (const charCfg of CONFIGS) {
  for (const setCfg of charCfg.sets) {
    await processSet(setCfg);
  }
}
