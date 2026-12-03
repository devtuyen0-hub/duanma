"use client";

import type {
  ChibiCharacterProfile,
  EquippedWardrobe,
  LayeredSpriteAssets,
} from "@mochimate/shared";

export interface DocumentPiP {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

export type DesktopWindowMode = "document-pip" | "popup" | "blocked";

export interface FloatingDesktopOptions {
  profile: ChibiCharacterProfile;
  wardrobe: EquippedWardrobe;
  awakenedForm?: boolean;
}

function toAbsoluteUrl(pathOrUrl: string): string {
  return new URL(pathOrUrl, window.location.origin).href;
}

function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = toAbsoluteUrl(url);
  });
}

function buildInlineDesktopPiP(
  pipWin: Window,
  fullRouteUrl: string,
  opts: FloatingDesktopOptions
) {
  const doc = pipWin.document;
  doc.title = `${opts.profile.name} — MochiMate Desktop`;

  const style = doc.createElement("style");
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: ui-rounded, "Segoe UI", system-ui, sans-serif; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: linear-gradient(180deg, #fff5fa 0%, #f9f1ff 52%, #eef6ff 100%); color: #3c2a3e; }
    .wrap { display: flex; flex-direction: column; justify-content: space-between; height: 100vh; padding: 10px; gap: 8px; }
    .topbar { display: flex; align-items: center; justify-content: space-between; gap: 6px; background: rgba(255,255,255,0.92); border-radius: 16px; padding: 8px 12px; font-size: 12px; font-weight: 800; box-shadow: 0 2px 8px rgba(167,139,250,0.12); }
    .title { color: #d93d87; }
    .pill-btn { border: 0; cursor: pointer; border-radius: 999px; background: #ffe6f3; color: #d93d87; font-size: 11px; font-weight: 800; padding: 5px 10px; transition: transform 0.12s; }
    .pill-btn:active { transform: scale(0.94); }
    .bubble { text-align: center; background: rgba(255,255,255,0.94); border: 1.5px solid #f4cde0; border-radius: 14px; padding: 6px 10px; font-size: 11px; font-weight: 700; color: #4d344e; }
    .stage-box { flex: 1; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.65); border: 1.5px solid rgba(255,255,255,0.95); border-radius: 22px; position: relative; overflow: hidden; }
    canvas { width: 100%; height: 100%; cursor: pointer; display: block; }
    .controls { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; background: rgba(255,255,255,0.9); border-radius: 16px; padding: 8px; }
    .act-btn { border: 1px solid #f4cde0; cursor: pointer; border-radius: 999px; background: #fff; color: #3c2a3e; font-size: 11px; font-weight: 800; padding: 5px 10px; }
    .act-btn.primary { background: linear-gradient(180deg, #ff8ec4, #ff63ac); color: #fff; border-color: transparent; }
  `;
  doc.head.appendChild(style);

  const wrap = doc.createElement("div");
  wrap.className = "wrap";

  const topbar = doc.createElement("div");
  topbar.className = "topbar";

  const titleEl = doc.createElement("span");
  titleEl.className = "title";

  const btnGroup = doc.createElement("div");
  btnGroup.style.display = "flex";
  btnGroup.style.gap = "6px";

  const toggleBtn = doc.createElement("button");
  toggleBtn.className = "pill-btn";

  const popupBtn = doc.createElement("button");
  popupBtn.className = "pill-btn";
  popupBtn.textContent = "Popup";
  popupBtn.title = "Mở cửa sổ Popup WebGL rời";
  popupBtn.onclick = () => {
    window.open(
      fullRouteUrl,
      "mochimate-desktop-window",
      "popup=yes,width=360,height=520,resizable=yes"
    );
  };

  btnGroup.append(toggleBtn, popupBtn);
  topbar.append(titleEl, btnGroup);

  const bubble = doc.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = `“${opts.profile.name} luôn ở ngay góc Desktop cùng cậu~”`;

  const stageBox = doc.createElement("div");
  stageBox.className = "stage-box";
  const canvas = doc.createElement("canvas");
  canvas.width = 310;
  canvas.height = 310;
  stageBox.appendChild(canvas);

  const controls = doc.createElement("div");
  controls.className = "controls";

  wrap.append(topbar, bubble, stageBox, controls);
  doc.body.appendChild(wrap);

  let is2D = opts.awakenedForm ?? true;
  let activeActionUntil = 0;
  let activeExpr: "neutral" | "happy" | "shy" = "neutral";
  let exprUntil = 0;
  let burstParticles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];

  const syncHeader = () => {
    titleEl.textContent = `${opts.profile.name} • ${is2D ? "2D Thức Tỉnh" : "Chibi"}`;
    toggleBtn.textContent = `Đổi ${is2D ? "Chibi" : "2D"}`;
  };
  syncHeader();

  toggleBtn.onclick = () => {
    is2D = !is2D;
    syncHeader();
    bubble.textContent = is2D
      ? `“Biến hình ${opts.profile.awakening.title2D}!”`
      : `“Quay về dạng Chibi đáng yêu rồi nè~”`;
  };

  const spawnBurst = (count = 10) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const spd = 45 + Math.random() * 45;
      burstParticles.push({
        x: canvas.width / 2,
        y: canvas.height * 0.45,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 30,
        life: 1,
        color: i % 2 === 0 ? "#ff6fa8" : "#facc15",
      });
    }
  };

  canvas.onclick = () => {
    activeExpr = opts.profile.trait === "tsundere" ? "shy" : "happy";
    exprUntil = performance.now() + 2600;
    activeActionUntil = performance.now() + 1400;
    bubble.textContent =
      opts.profile.trait === "tsundere"
        ? "“Hừm... đừng có chọc hoài khi ta đang ở góc màn hình chứ!”"
        : "“Hì hì, cảm ơn cậu xoa đầu tớ nha!”";
    spawnBurst(10);
  };

  for (const act of opts.profile.exclusiveActions) {
    const btn = doc.createElement("button");
    btn.className = act.unlockedAtAwakening ? "act-btn primary" : "act-btn";
    btn.textContent = act.name;
    btn.onclick = () => {
      if (act.unlockedAtAwakening && !is2D) {
        is2D = true;
        syncHeader();
      }
      activeExpr = "happy";
      exprUntil = performance.now() + act.durationSec * 1000;
      activeActionUntil = performance.now() + act.durationSec * 1000;
      bubble.textContent = `“${act.dialogue}”`;
      spawnBurst(12);
    };
    controls.appendChild(btn);
  }

  // Preload both Chibi & Awakened 2D layers cleanly over HTTP
  const outfit =
    opts.profile.outfits.find((o) => o.id === opts.wardrobe.outfitId) ??
    opts.profile.outfits[0];

  type LoadedForm = {
    layered?: LayeredSpriteAssets;
    body?: HTMLImageElement;
    crown?: HTMLImageElement;
    prop?: HTMLImageElement;
    heads: Record<string, HTMLImageElement>;
    flatFallback?: HTMLImageElement;
  };

  const loadForm = async (
    layered?: LayeredSpriteAssets,
    flatUrl?: string
  ): Promise<LoadedForm> => {
    const out: LoadedForm = { layered, heads: {} };
    if (layered) {
      const entries: Promise<void>[] = [
        loadImg(layered.bodyUrl).then((img) => {
          out.body = img;
        }),
      ];
      if (layered.crownUrl) {
        entries.push(
          loadImg(layered.crownUrl).then((img) => {
            out.crown = img;
          })
        );
      }
      if (layered.floatingPropUrl) {
        entries.push(
          loadImg(layered.floatingPropUrl).then((img) => {
            out.prop = img;
          })
        );
      }
      for (const [k, url] of Object.entries(layered.headSprites)) {
        if (!url) continue;
        entries.push(
          loadImg(url).then((img) => {
            out.heads[k] = img;
          })
        );
      }
      await Promise.allSettled(entries);
    }
    if (flatUrl) {
      out.flatFallback = await loadImg(flatUrl).catch(() => undefined);
    }
    return out;
  };

  let chibiForm: LoadedForm | null = null;
  let awakenedFormAssets: LoadedForm | null = null;
  void Promise.all([
    loadForm(outfit.layered, outfit.sprites.neutral),
    loadForm(opts.profile.awakening.layered2D, opts.profile.awakening.sprite2D),
  ]).then(([c, a]) => {
    chibiForm = c;
    awakenedFormAssets = a;
  });

  const ctx = canvas.getContext("2d");
  let rafId = 0;
  let lastT = performance.now();

  const drawFrame = (now: number) => {
    if (pipWin.closed || !ctx) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const t = now / 1000;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Ground shadow
    ctx.save();
    ctx.fillStyle = "rgba(60, 42, 62, 0.16)";
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height * 0.91, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const active = is2D ? awakenedFormAssets : chibiForm;
    if (active) {
      const exprKey = now < exprUntil ? activeExpr : "neutral";
      const isBlink = exprKey === "neutral" && t % 3.6 > 3.45;
      const actionActive = now < activeActionUntil;
      const bounceY = actionActive ? -Math.abs(Math.sin(t * 9)) * 18 : 0;
      const breathe = Math.sin(t * 2.5) * 0.015;
      const bodyRot = Math.sin(t * 1.7) * 0.018;
      const headRot = Math.sin(t * 2.1 + 0.4) * (actionActive ? 0.09 : 0.04);
      const crownRot = Math.sin(t * 2.9 - 0.5) * 0.055;

      const refImg = active.body ?? active.flatFallback;
      if (refImg && refImg.naturalHeight > 0) {
        const displayH = canvas.height * 0.85;
        const scale = displayH / refImg.naturalHeight;
        const drawW = refImg.naturalWidth * scale;
        const drawH = refImg.naturalHeight * scale;
        const footX = canvas.width / 2;
        const footY = canvas.height * 0.91 + bounceY;

        ctx.save();
        ctx.translate(footX, footY);
        ctx.rotate(bodyRot);
        ctx.scale(1 - breathe * 0.5, 1 + breathe);

        if (active.layered && active.body) {
          const originX = -drawW * 0.5;
          const originY = -drawH * 0.94;
          ctx.drawImage(active.body, originX, originY, drawW, drawH);

          const headImg =
            (isBlink && active.heads.blink) ||
            active.heads[exprKey] ||
            active.heads.neutral;
          if (headImg) {
            const neckPxY = active.layered.neckPivotY * drawH;
            ctx.save();
            ctx.translate(0, originY + neckPxY);
            ctx.rotate(headRot);
            ctx.drawImage(headImg, -drawW * 0.5, -neckPxY, drawW, drawH);

            if (active.crown) {
              const crownPxFromNeck =
                (active.layered.neckPivotY - active.layered.crownPivotY) * drawH;
              const crownPxY = active.layered.crownPivotY * drawH;
              ctx.save();
              ctx.translate(0, -crownPxFromNeck);
              ctx.rotate(crownRot);
              ctx.drawImage(active.crown, -drawW * 0.5, -crownPxY, drawW, drawH);
              ctx.restore();
            }
            ctx.restore();
          }

          if (active.prop) {
            ctx.save();
            ctx.translate(
              Math.cos(t * 1.4) * 3,
              -Math.sin(t * 2.3) * 6
            );
            ctx.drawImage(active.prop, originX, originY, drawW, drawH);
            ctx.restore();
          }
        } else if (active.flatFallback) {
          ctx.drawImage(
            active.flatFallback,
            -drawW * 0.5,
            -drawH * 0.94,
            drawW,
            drawH
          );
        }

        ctx.restore();
      }
    }

    // Particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.life -= dt * 1.1;
      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    rafId = pipWin.requestAnimationFrame(drawFrame);
  };

  rafId = pipWin.requestAnimationFrame(drawFrame);
  pipWin.addEventListener("pagehide", () => {
    if (rafId) pipWin.cancelAnimationFrame(rafId);
  });
}

/**
 * Opens an always-on-top floating desktop companion window using the browser's
 * Document Picture-in-Picture API (rendering multi-layer Canvas 2D directly
 * without nested WebGL iframe black-window glitches), falling back to a popup window.
 */
export async function openFloatingDesktopWindow(
  routePath: string,
  options?: FloatingDesktopOptions
): Promise<DesktopWindowMode> {
  if (typeof window === "undefined") return "blocked";
  const fullRouteUrl = toAbsoluteUrl(routePath);

  const docPiP = (window as unknown as { documentPictureInPicture?: DocumentPiP })
    .documentPictureInPicture;

  if (docPiP && typeof docPiP.requestWindow === "function" && options) {
    try {
      const pipWin = await docPiP.requestWindow({
        width: 350,
        height: 510,
      });
      buildInlineDesktopPiP(pipWin, fullRouteUrl, options);
      return "document-pip";
    } catch {
      // Fall through to standalone popup if user/browser declined Doc PiP
    }
  }

  const popup = window.open(
    fullRouteUrl,
    "mochimate-desktop-window",
    "popup=yes,width=360,height=520,resizable=yes"
  );

  return popup ? "popup" : "blocked";
}
