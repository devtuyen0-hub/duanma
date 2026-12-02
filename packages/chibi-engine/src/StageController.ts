import type { ChibiBlueprint, ChibiEmotion, InteractionType } from "@mochimate/shared";
import { Application } from "pixi.js";
import { ChibiRig } from "./ChibiRig.js";
import type { EmotionSnapshot } from "./emotion/EmotionManager.js";
import type { PointerZone } from "./emotion/InteractionDetector.js";

export interface StageMountOptions {
  host: HTMLElement;
  blueprint: ChibiBlueprint;
  signal?: AbortSignal;
  onSnapshot?: (snapshot: EmotionSnapshot) => void;
  onZoneChange?: (zone: PointerZone) => void;
  onInteractionSound?: (kind: "boop" | "chime" | "pop") => void;
  onDialogue?: (dialogue: string) => void;
}

export interface ChibiStageHandle {
  setBlueprint: (blueprint: ChibiBlueprint) => void;
  forceEmotion: (emotion: ChibiEmotion) => void;
  triggerInteraction: (interaction: InteractionType) => void;
  setPointerLookOutside: () => void;
  destroy: () => void;
}

/**
 * Encapsulates PixiJS v8 Application lifecycle and DOM pointer wiring
 * so web components stay cleanly decoupled from Pixi internals.
 */
export async function mountChibiStage(
  options: StageMountOptions
): Promise<ChibiStageHandle> {
  const { host, blueprint, signal } = options;
  const width = host.clientWidth || 420;
  const height = host.clientHeight || 360;

  const app = new Application();
  await app.init({
    width,
    height,
    backgroundAlpha: 0,
    antialias: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
  });

  if (signal?.aborted) {
    app.destroy(true, { children: true });
    return {
      setBlueprint: () => {},
      forceEmotion: () => {},
      triggerInteraction: () => {},
      setPointerLookOutside: () => {},
      destroy: () => {},
    };
  }

  app.canvas.style.width = "100%";
  app.canvas.style.height = "100%";
  app.canvas.style.display = "block";
  app.canvas.style.touchAction = "none";
  host.appendChild(app.canvas);

  const rig = new ChibiRig(blueprint);
  rig.setPosition(width / 2, height * 0.62);
  app.stage.addChild(rig.container);

  let frameCounter = 0;
  app.ticker.add((ticker) => {
    const snap = rig.step(ticker.deltaMS / 1000);
    frameCounter++;
    if (frameCounter % 6 === 0) {
      options.onSnapshot?.(snap);
    }
  });

  const toStageCoords = (clientX: number, clientY: number) => {
    const rect = app.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * height,
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    const pos = toStageCoords(e.clientX, e.clientY);
    const res = rig.handlePointerMove(pos.x, pos.y, performance.now());
    options.onZoneChange?.(res.zone);
    if (res.triggeredPet) {
      options.onInteractionSound?.("chime");
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    app.canvas.setPointerCapture(e.pointerId);
    const pos = toStageCoords(e.clientX, e.clientY);
    const zone = rig.handlePointerDown(pos.x, pos.y, performance.now());
    if (zone === "head") {
      options.onInteractionSound?.("chime");
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    } else if (zone === "body") {
      options.onInteractionSound?.("pop");
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (app.canvas.hasPointerCapture(e.pointerId)) {
      app.canvas.releasePointerCapture(e.pointerId);
    }
    const action = rig.handlePointerUp(performance.now());
    if (action) {
      options.onInteractionSound?.(action === "pinch_cheek" ? "pop" : "boop");
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    }
  };

  const onPointerLeave = () => {
    rig.emotionManager.setPointerLook(0, 0, false);
    options.onZoneChange?.("none");
  };

  app.canvas.addEventListener("pointermove", onPointerMove);
  app.canvas.addEventListener("pointerdown", onPointerDown);
  app.canvas.addEventListener("pointerup", onPointerUp);
  app.canvas.addEventListener("pointerleave", onPointerLeave);

  return {
    setBlueprint: (next) => rig.setBlueprint(next),
    forceEmotion: (emotion) => {
      rig.forceEmotion(emotion);
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    },
    triggerInteraction: (interaction) => {
      const rule = rig.triggerInteraction(interaction);
      options.onDialogue?.(rule.dialogueHint);
    },
    setPointerLookOutside: () => rig.emotionManager.setPointerLook(0, 0, false),
    destroy: () => {
      app.canvas.removeEventListener("pointermove", onPointerMove);
      app.canvas.removeEventListener("pointerdown", onPointerDown);
      app.canvas.removeEventListener("pointerup", onPointerUp);
      app.canvas.removeEventListener("pointerleave", onPointerLeave);
      if (app.canvas.parentNode === host) {
        host.removeChild(app.canvas);
      }
      rig.destroy();
      app.destroy(true, { children: true });
    },
  };
}
