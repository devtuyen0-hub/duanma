import type {
  ChibiCharacterProfile,
  ChibiEmotion,
  EquippedWardrobe,
  InteractionType,
} from "@mochimate/shared";
import { Application } from "pixi.js";
import { SpriteChibiRig } from "./SpriteChibiRig.js";
import type { ChibiActionId } from "./choreography/ActionChoreographer.js";
import type { EmotionSnapshot } from "./emotion/EmotionManager.js";
import type { PointerZone } from "./emotion/InteractionDetector.js";

export interface SpriteStageMountOptions {
  host: HTMLElement;
  profile: ChibiCharacterProfile;
  initialWardrobe?: EquippedWardrobe;
  initialAwakened?: boolean;
  signal?: AbortSignal;
  onSnapshot?: (snapshot: EmotionSnapshot) => void;
  onZoneChange?: (zone: PointerZone) => void;
  onInteractionSound?: (kind: "boop" | "chime" | "pop") => void;
  onDialogue?: (dialogue: string) => void;
  onHeadPet?: () => void;
}

export interface SpriteChibiStageHandle {
  setWardrobe: (wardrobe: EquippedWardrobe, playSparkle?: boolean) => void;
  setAwakenedForm: (enabled: boolean, playEffect?: boolean) => void;
  playAction: (actionId: ChibiActionId, durationSec?: number, dialogue?: string) => void;
  setAutoIdle: (enabled: boolean) => void;
  setFeedHover: (active: boolean, normX?: number) => void;
  playGiftReaction: (
    affinity: "favorite" | "normal" | "disliked",
    dialogue: string,
    isSpecialSsr?: boolean
  ) => void;
  forceEmotion: (emotion: ChibiEmotion) => void;
  triggerInteraction: (interaction: InteractionType) => void;
  destroy: () => void;
}

/**
 * Mounts a Live2D-style deformable PixiJS v8 WebGL stage for a pre-crafted Chibi
 * and its Max-Level Awakened 2D anime heroine form.
 */
export async function mountSpriteChibiStage(
  options: SpriteStageMountOptions
): Promise<SpriteChibiStageHandle> {
  const { host, profile, initialWardrobe, initialAwakened = false, signal } = options;
  const width = host.clientWidth || 440;
  const height = host.clientHeight || 390;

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
      setWardrobe: () => {},
      setAwakenedForm: () => {},
      playAction: () => {},
      setAutoIdle: () => {},
      setFeedHover: () => {},
      playGiftReaction: () => {},
      forceEmotion: () => {},
      triggerInteraction: () => {},
      destroy: () => {},
    };
  }

  const rig = new SpriteChibiRig(profile, initialWardrobe, initialAwakened);
  await rig.preloadAllTextures();

  if (signal?.aborted) {
    rig.destroy();
    app.destroy(true, { children: true });
    return {
      setWardrobe: () => {},
      setAwakenedForm: () => {},
      playAction: () => {},
      setAutoIdle: () => {},
      setFeedHover: () => {},
      playGiftReaction: () => {},
      forceEmotion: () => {},
      triggerInteraction: () => {},
      destroy: () => {},
    };
  }

  app.canvas.setAttribute("aria-label", `Sân khấu tương tác ${profile.name}`);
  app.canvas.style.width = "100%";
  app.canvas.style.height = "100%";
  app.canvas.style.display = "block";
  app.canvas.style.touchAction = "none";
  host.appendChild(app.canvas);

  rig.setPosition(width / 2, height * 0.91, Math.min(340, height * 0.86));
  app.stage.addChild(rig.container);

  let lastReportedEmotion: ChibiEmotion = "neutral";
  let lastReportTime = 0;
  app.ticker.add((ticker) => {
    const snap = rig.step(ticker.deltaMS / 1000);
    const now = performance.now();
    // Only notify React UI when emotion changes or at a calm 2Hz cadence to prevent React re-render stutter
    if (snap.emotion !== lastReportedEmotion || now - lastReportTime >= 500) {
      lastReportedEmotion = snap.emotion;
      lastReportTime = now;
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
      options.onHeadPet?.();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    app.canvas.setPointerCapture(e.pointerId);
    const pos = toStageCoords(e.clientX, e.clientY);
    const zone = rig.handlePointerDown(pos.x, pos.y, performance.now());
    if (zone === "head") {
      options.onInteractionSound?.("chime");
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
      options.onHeadPet?.();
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
    rig.resetPointerLook();
    options.onZoneChange?.("none");
  };

  app.canvas.addEventListener("pointermove", onPointerMove);
  app.canvas.addEventListener("pointerdown", onPointerDown);
  app.canvas.addEventListener("pointerup", onPointerUp);
  app.canvas.addEventListener("pointerleave", onPointerLeave);

  return {
    setWardrobe: (wardrobe, playSparkle = true) => {
      const line = rig.setWardrobe(wardrobe, playSparkle);
      if (line) options.onDialogue?.(line);
      options.onInteractionSound?.("chime");
    },
    setAwakenedForm: (enabled, playEffect = true) => {
      const line = rig.setAwakenedForm(enabled, playEffect);
      options.onDialogue?.(line);
      options.onInteractionSound?.("chime");
    },
    playAction: (actionId, durationSec = 2.4, dialogue) => {
      rig.playAction(actionId, durationSec);
      if (dialogue) options.onDialogue?.(dialogue);
      options.onInteractionSound?.("chime");
    },
    setAutoIdle: (enabled) => {
      rig.setAutoIdle(enabled);
    },
    setFeedHover: (active, normX = 0) => {
      rig.setFeedHover(active, normX);
    },
    playGiftReaction: (affinity, dialogue, isSpecialSsr = false) => {
      rig.playGiftReaction(affinity, isSpecialSsr);
      options.onDialogue?.(dialogue);
      options.onInteractionSound?.(affinity === "disliked" ? "pop" : "chime");
    },
    forceEmotion: (emotion) => {
      rig.forceEmotion(emotion);
      options.onDialogue?.(rig.emotionManager.getSnapshot().lastDialogue);
    },
    triggerInteraction: (interaction) => {
      const rule = rig.triggerInteraction(interaction);
      options.onDialogue?.(rule.dialogueHint);
      if (interaction === "pet_head") options.onHeadPet?.();
    },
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
