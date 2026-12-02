import type { FaceProfile } from "@mochimate/shared";
import { Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";

/**
 * Renders expressive Chibi mouth shapes including snack anticipation ('o')
 * and emotion-specific smiles, frowns, and pouts.
 */
export class MouthRig {
  public readonly graphics = new Graphics();
  private profile: FaceProfile;

  constructor(profile: FaceProfile) {
    this.profile = profile;
  }

  public setProfile(profile: FaceProfile) {
    this.profile = profile;
  }

  public update(snapshot: EmotionSnapshot) {
    const g = this.graphics;
    g.clear();
    const y = this.profile.mouthOffsetY;
    const ink = 0x4d344e;
    const tongueColor = 0xff7da8;
    const { emotion, mouthOpenAmount } = snapshot;

    // Snack anticipation or open happy mouth
    if (mouthOpenAmount > 0.25) {
      const rx = 5 + mouthOpenAmount * 4.5;
      const ry = 4 + mouthOpenAmount * 5.5;
      g.ellipse(0, y + 2, rx, ry).fill({ color: 0xb83c67 });
      g.ellipse(0, y + 4, rx * 0.7, ry * 0.45).fill({ color: tongueColor });
      g.ellipse(0, y + 2, rx, ry).stroke({ width: 2.4, color: ink });
      return;
    }

    if (emotion === "happy") {
      // Cheerful open anime D-smile
      g.moveTo(-10, y - 1)
        .quadraticCurveTo(0, y + 14, 10, y - 1)
        .closePath()
        .fill({ color: 0xc2406c });
      g.ellipse(0, y + 4.5, 5.5, 3).fill({ color: tongueColor });
      g.moveTo(-10, y - 1)
        .quadraticCurveTo(0, y + 14, 10, y - 1)
        .closePath()
        .stroke({ width: 2.5, color: ink, join: "round" });
      return;
    }

    if (emotion === "surprised") {
      g.circle(0, y + 2, 5.2).fill({ color: 0xc2406c });
      g.circle(0, y + 2, 5.2).stroke({ width: 2.4, color: ink });
      return;
    }

    if (emotion === "teary") {
      // Wobbly quivering frown
      g.moveTo(-9, y + 4)
        .quadraticCurveTo(-4, y - 2, 0, y + 2)
        .quadraticCurveTo(4, y - 2, 9, y + 4)
        .stroke({ width: 2.6, color: ink, cap: "round" });
      return;
    }

    if (emotion === "pout") {
      // Cute small pouty wave
      g.moveTo(-6, y + 2)
        .quadraticCurveTo(0, y - 4, 6, y + 2)
        .stroke({ width: 2.8, color: ink, cap: "round" });
      return;
    }

    if (emotion === "shy") {
      g.moveTo(-5, y + 1)
        .quadraticCurveTo(0, y + 4, 5, y + 1)
        .stroke({ width: 2.4, color: ink, cap: "round" });
      return;
    }

    if (emotion === "sleepy") {
      g.circle(0, y + 2, 3.5).fill({ color: 0xd96b8e });
      g.circle(0, y + 2, 3.5).stroke({ width: 2.2, color: ink });
      return;
    }

    // Neutral default based on character's unique mouthStyle
    if (this.profile.mouthStyle === "cat_w") {
      g.moveTo(-8, y)
        .quadraticCurveTo(-4, y + 5, 0, y + 1)
        .quadraticCurveTo(4, y + 5, 8, y)
        .stroke({ width: 2.6, color: ink, cap: "round" });
    } else if (this.profile.mouthStyle === "small_o") {
      g.circle(0, y + 1, 2.8).fill({ color: 0xd96b8e });
      g.circle(0, y + 1, 2.8).stroke({ width: 2.1, color: ink });
    } else if (this.profile.mouthStyle === "pouty") {
      g.moveTo(-6, y + 2)
        .quadraticCurveTo(0, y, 6, y + 2)
        .stroke({ width: 2.6, color: ink, cap: "round" });
    } else {
      g.moveTo(-7, y)
        .quadraticCurveTo(0, y + 6, 7, y)
        .stroke({ width: 2.6, color: ink, cap: "round" });
    }
  }
}
