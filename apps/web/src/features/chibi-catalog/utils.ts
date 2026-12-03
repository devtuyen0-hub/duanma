import type { ChibiEmotion } from "@mochimate/shared";

/** Builds the canonical 8-sprite expression map for an outfit asset directory. */
export function buildOutfitSprites(
  basePath: string
): Record<ChibiEmotion | "blink", string> {
  return {
    neutral: `${basePath}/neutral.png`,
    happy: `${basePath}/happy.png`,
    shy: `${basePath}/shy.png`,
    teary: `${basePath}/teary.png`,
    pout: `${basePath}/pout.png`,
    surprised: `${basePath}/surprised.png`,
    sleepy: `${basePath}/sleepy.png`,
    blink: `${basePath}/blink.png`,
  };
}
