import type {
  ChibiEmotion,
  LayeredSpriteAssets,
} from "@mochimate/shared";
import type { ShimejiSnapshot } from "./ShimejiPetAgent.js";

export interface LoadedShimejiForm {
  layered?: LayeredSpriteAssets;
  body?: HTMLImageElement;
  crown?: HTMLImageElement;
  prop?: HTMLImageElement;
  heads: Record<string, HTMLImageElement>;
  flatFallback?: HTMLImageElement;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Loads layered (or flat fallback) PNG assets for Canvas 2D Shimeji rendering
 * in Electron desktop overlays, Document PiP, or Web playgrounds.
 */
export async function loadShimejiFormAssets(
  layered: LayeredSpriteAssets | undefined,
  flatUrl: string | undefined,
  resolveUrl: (assetPath: string) => string = (p) => p
): Promise<LoadedShimejiForm> {
  const out: LoadedShimejiForm = { layered, heads: {} };

  if (layered) {
    const tasks: Promise<void>[] = [
      loadHtmlImage(resolveUrl(layered.bodyUrl)).then((img) => {
        out.body = img;
      }),
    ];
    if (layered.crownUrl) {
      tasks.push(
        loadHtmlImage(resolveUrl(layered.crownUrl)).then((img) => {
          out.crown = img;
        })
      );
    }
    if (layered.floatingPropUrl) {
      tasks.push(
        loadHtmlImage(resolveUrl(layered.floatingPropUrl)).then((img) => {
          out.prop = img;
        })
      );
    }
    for (const [key, url] of Object.entries(layered.headSprites)) {
      if (!url) continue;
      tasks.push(
        loadHtmlImage(resolveUrl(url)).then((img) => {
          out.heads[key] = img;
        })
      );
    }
    await Promise.allSettled(tasks);
  }

  if (flatUrl) {
    out.flatFallback = await loadHtmlImage(resolveUrl(flatUrl)).catch(
      () => undefined
    );
  }

  return out;
}

export interface DrawShimejiPetOptions {
  snapshot: ShimejiSnapshot;
  displayHeight: number;
  elapsedSec: number;
  isHovered?: boolean;
  showShadow?: boolean;
}

function drawRoundedBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string
) {
  ctx.save();
  ctx.font = "800 13px 'Segoe UI', system-ui, sans-serif";
  const textW = ctx.measureText(text).width;
  const padX = 10;
  const boxW = textW + padX * 2;
  const boxH = 26;

  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = "#f4cde0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - boxW / 2, y - boxH / 2, boxW, boxH, 13);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#d93d87";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

/**
 * Renders a multi-layer Shimeji pet onto a Canvas 2D surface with directional
 * horizontal flipping, neck-pivoted head tilts, bouncing ears/berets,
 * levitating magic props, and upright emotion popups.
 */
export function drawLayeredShimejiPet(
  ctx: CanvasRenderingContext2D,
  form: LoadedShimejiForm | undefined,
  opts: DrawShimejiPetOptions
) {
  if (!form) return;
  const { snapshot, displayHeight, elapsedSec, isHovered = false, showShadow = true } = opts;
  const refImg = form.body ?? form.flatFallback;
  if (!refImg || refImg.naturalHeight <= 0) return;

  const scale = displayHeight / refImg.naturalHeight;
  const drawW = refImg.naturalWidth * scale;
  const drawH = refImg.naturalHeight * scale;
  const footX = snapshot.x;
  const footY = snapshot.y + snapshot.bobY;

  if (showShadow && snapshot.state !== "climb") {
    const shadowAlpha = snapshot.state === "drag" || snapshot.state === "fall" ? 0.1 : 0.2;
    ctx.save();
    ctx.fillStyle = `rgba(60, 42, 62, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(snapshot.x, snapshot.y - 3, 40, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (isHovered) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 119, 183, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(
      footX,
      footY - displayHeight * 0.48,
      drawW * 0.42,
      displayHeight * 0.5,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  const expr: ChibiEmotion = snapshot.emotion;
  const isBlink =
    expr === "neutral" &&
    snapshot.state !== "sleep" &&
    (elapsedSec + footX * 0.01) % 3.8 > 3.65;
  const breathe = Math.sin(elapsedSec * 2.5) * 0.015;
  const headRot =
    snapshot.state === "sleep"
      ? 0.08
      : Math.sin(elapsedSec * 2.2 + 0.4) * 0.045;
  const crownRot = Math.sin(elapsedSec * 3.0 - 0.5) * 0.06;

  ctx.save();
  ctx.translate(footX, footY);
  ctx.scale(snapshot.facing * snapshot.scaleX * (1 - breathe * 0.5), snapshot.scaleY * (1 + breathe));
  ctx.rotate(snapshot.tiltRad);

  if (form.layered && form.body) {
    const originX = -drawW * 0.5;
    const originY = -drawH * 0.94;
    ctx.drawImage(form.body, originX, originY, drawW, drawH);

    const headImg =
      (isBlink && form.heads.blink) ||
      form.heads[expr] ||
      form.heads.neutral;

    if (headImg) {
      const neckPxY = form.layered.neckPivotY * drawH;
      ctx.save();
      ctx.translate(0, originY + neckPxY);
      ctx.rotate(headRot);
      ctx.drawImage(headImg, -drawW * 0.5, -neckPxY, drawW, drawH);

      if (form.crown) {
        const crownFromNeck =
          (form.layered.neckPivotY - form.layered.crownPivotY) * drawH;
        const crownPxY = form.layered.crownPivotY * drawH;
        ctx.save();
        ctx.translate(0, -crownFromNeck);
        ctx.rotate(crownRot);
        ctx.drawImage(form.crown, -drawW * 0.5, -crownPxY, drawW, drawH);
        ctx.restore();
      }
      ctx.restore();
    }

    if (form.prop) {
      ctx.save();
      ctx.translate(
        Math.cos(elapsedSec * 1.5) * 3,
        -Math.sin(elapsedSec * 2.4) * 6
      );
      ctx.drawImage(form.prop, originX, originY, drawW, drawH);
      ctx.restore();
    }
  } else if (form.flatFallback) {
    ctx.drawImage(
      form.flatFallback,
      -drawW * 0.5,
      -drawH * 0.94,
      drawW,
      drawH
    );
  }

  ctx.restore();

  if (snapshot.popupText) {
    drawRoundedBubble(ctx, footX, footY - displayHeight - 10, snapshot.popupText);
  }
}
