import {
  UNIVERSAL_ACCESSORIES,
  type AccessoryPreset,
  type ChibiCharacterProfile,
  type ChibiEmotion,
  type EquippedWardrobe,
  type LayeredSpriteAssets,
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
  profile?: ChibiCharacterProfile;
  wardrobe?: EquippedWardrobe;
  isAwakened?: boolean;
}

function drawCanvasStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = -Math.PI / 2 + (Math.PI / 5) * i;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawCanvasAccessorySlot(
  ctx: CanvasRenderingContext2D,
  item: AccessoryPreset,
  layer: "back" | "head" | "hand"
) {
  ctx.save();
  if (layer === "back" && item.styleKey === "starlight-wings") {
    const wy = -104;
    ctx.fillStyle = "rgba(254, 243, 255, 0.92)";
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 22, wy);
      ctx.lineTo(s * 96, wy - 52);
      ctx.lineTo(s * 86, wy - 10);
      ctx.lineTo(s * 98, wy + 12);
      ctx.lineTo(s * 72, wy + 30);
      ctx.lineTo(s * 26, wy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (layer === "head") {
    const eyeY = -148;
    const headTopY = -224;
    if (item.styleKey === "round-glasses") {
      ctx.strokeStyle = "#d9779b";
      ctx.lineWidth = 2.6;
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      for (const cx of [-23, 23]) {
        ctx.beginPath();
        ctx.arc(cx, eyeY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-6, eyeY);
      ctx.quadraticCurveTo(0, eyeY - 3, 6, eyeY);
      ctx.stroke();
    } else if (item.styleKey === "star-sunglasses") {
      ctx.fillStyle = "rgba(255, 142, 196, 0.48)";
      ctx.strokeStyle = "#f43f97";
      ctx.lineWidth = 2.2;
      for (const cx of [-24, 24]) {
        drawCanvasStar(ctx, cx, eyeY, 17, 7);
        ctx.fill();
        ctx.stroke();
      }
    } else if (item.styleKey === "ribbon-beret") {
      ctx.fillStyle = "#f9a8d4";
      ctx.strokeStyle = "#4b344d";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-10, headTopY + 12, 42, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (item.styleKey === "cozy-headphones") {
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, headTopY + 58, 68, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#fff5fa";
        ctx.strokeStyle = "#4b344d";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(s * 66 - 9, headTopY + 52, 18, 32, 8);
        ctx.fill();
        ctx.stroke();
      }
    } else if (item.styleKey === "angel-halo") {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, headTopY - 14, 34, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item.styleKey === "mini-crown") {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, headTopY + 14);
      ctx.lineTo(-18, headTopY - 8);
      ctx.lineTo(-7, headTopY + 4);
      ctx.lineTo(0, headTopY - 14);
      ctx.lineTo(7, headTopY + 4);
      ctx.lineTo(18, headTopY - 8);
      ctx.lineTo(22, headTopY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (layer === "hand") {
    const hx = 56;
    const hy = -72;
    if (item.styleKey === "boba-cup") {
      ctx.fillStyle = "#ffd1e6";
      ctx.strokeStyle = "#4b344d";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 10, hy - 14);
      ctx.lineTo(hx + 10, hy - 14);
      ctx.lineTo(hx + 7, hy + 14);
      ctx.lineTo(hx - 7, hy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff63ac";
      ctx.fillRect(hx - 1.5, hy - 26, 3, 12);
    } else if (item.styleKey === "strawberry-wand") {
      ctx.fillStyle = "#fff5fa";
      ctx.strokeStyle = "#4b344d";
      ctx.lineWidth = 2;
      ctx.fillRect(hx - 2, hy - 16, 4, 34);
      ctx.strokeRect(hx - 2, hy - 16, 4, 34);
      ctx.fillStyle = "#ff7eb6";
      drawCanvasStar(ctx, hx, hy - 19, 14, 6);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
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
  const {
    snapshot,
    displayHeight,
    elapsedSec,
    isHovered = false,
    showShadow = true,
    profile,
    wardrobe,
    isAwakened = false,
  } = opts;
  const accScale = displayHeight / 310;
  const accPool = profile
    ? [...profile.accessories, ...UNIVERSAL_ACCESSORIES]
    : [...UNIVERSAL_ACCESSORIES];
  const headwearAcc = !isAwakened && wardrobe?.headwearId
    ? accPool.find((a) => a.id === wardrobe.headwearId)
    : undefined;
  const eyewearAcc = !isAwakened && wardrobe?.eyewearId
    ? accPool.find((a) => a.id === wardrobe.eyewearId)
    : undefined;
  const handheldAcc = !isAwakened && wardrobe?.handheldId
    ? accPool.find((a) => a.id === wardrobe.handheldId)
    : undefined;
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

  if (handheldAcc?.styleKey === "starlight-wings") {
    ctx.save();
    ctx.scale(accScale, accScale);
    drawCanvasAccessorySlot(ctx, handheldAcc, "back");
    ctx.restore();
  }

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

      if (eyewearAcc || headwearAcc) {
        ctx.save();
        ctx.translate(0, drawH * 0.94 - neckPxY);
        ctx.scale(accScale, accScale);
        if (eyewearAcc) drawCanvasAccessorySlot(ctx, eyewearAcc, "head");
        if (headwearAcc) drawCanvasAccessorySlot(ctx, headwearAcc, "head");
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

  if (handheldAcc && handheldAcc.styleKey !== "starlight-wings") {
    ctx.save();
    ctx.scale(accScale, accScale);
    drawCanvasAccessorySlot(ctx, handheldAcc, "hand");
    ctx.restore();
  }

  ctx.restore();

  if (snapshot.popupText) {
    drawRoundedBubble(ctx, footX, footY - displayHeight - 10, snapshot.popupText);
  }
}
