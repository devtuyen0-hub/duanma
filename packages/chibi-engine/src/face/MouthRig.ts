import type { FaceProfile } from "@mochimate/shared";
import { Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";

/**
 * Renders detailed manga/anime Chibi mouths with upper teeth shine,
 * rounded pink tongue, lip shading, and snack-anticipation shapes.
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
    const ink = 0x4b314c;
    const cavityColor = 0xa9385f;
    const tongueColor = 0xff86ae;
    const { emotion, mouthOpenAmount } = snapshot;

    // Snack anticipation 'o' mouth
    if (mouthOpenAmount > 0.25) {
      const rx = 5 + mouthOpenAmount * 4.5;
      const ry = 4.5 + mouthOpenAmount * 5.2;
      g.ellipse(0, y + 2, rx, ry).fill({ color: cavityColor });
      g.ellipse(0, y + 4.2, rx * 0.72, ry * 0.45).fill({ color: tongueColor });
      g.ellipse(0, y + 2, rx, ry).stroke({ width: 2.2, color: ink });
      return;
    }

    if (emotion === "happy") {
      // Manga happy open smile with cute upper teeth band + glossy tongue
      g.moveTo(-10, y - 1)
        .quadraticCurveTo(0, y + 14.5, 10, y - 1)
        .closePath()
        .fill({ color: cavityColor });
      g.moveTo(-8, y - 0.5)
        .quadraticCurveTo(0, y + 2.5, 8, y - 0.5)
        .lineTo(7, y + 2.5)
        .quadraticCurveTo(0, y + 4.5, -7, y + 2.5)
        .closePath()
        .fill({ color: 0xffffff });
      g.ellipse(0, y + 6, 6, 3.2).fill({ color: tongueColor });
      g.ellipse(-1.5, y + 5.3, 2.2, 0.9).fill({ color: 0xffbfd4 });
      g.moveTo(-10, y - 1)
        .quadraticCurveTo(0, y + 14.5, 10, y - 1)
        .closePath()
        .stroke({ width: 2.3, color: ink, join: "round" });
      return;
    }

    if (emotion === "surprised") {
      g.ellipse(0, y + 2.5, 4.8, 5.6).fill({ color: cavityColor });
      g.ellipse(0, y + 4.8, 3.2, 2.2).fill({ color: tongueColor });
      g.ellipse(0, y + 2.5, 4.8, 5.6).stroke({ width: 2.2, color: ink });
      return;
    }

    if (emotion === "teary") {
      g.moveTo(-8.5, y + 4.5)
        .quadraticCurveTo(-4, y - 1.5, 0, y + 2.2)
        .quadraticCurveTo(4, y - 1.5, 8.5, y + 4.5)
        .stroke({ width: 2.4, color: ink, cap: "round" });
      // Tiny lower lip shadow
      g.moveTo(-3.5, y + 6.5)
        .quadraticCurveTo(0, y + 8, 3.5, y + 6.5)
        .stroke({ width: 1.4, color: 0xd98aa4, alpha: 0.75, cap: "round" });
      return;
    }

    if (emotion === "pout") {
      // Cute tightly pressed sideways pout
      g.moveTo(-6, y + 2.5)
        .quadraticCurveTo(-1, y - 2.5, 5.5, y + 2)
        .stroke({ width: 2.6, color: ink, cap: "round" });
      g.ellipse(0, y + 5, 3, 1.2).fill({ color: 0xf0a6bd, alpha: 0.65 });
      return;
    }

    if (emotion === "shy") {
      g.moveTo(-5, y + 1.5)
        .quadraticCurveTo(0, y + 4, 5, y + 1.5)
        .stroke({ width: 2.3, color: ink, cap: "round" });
      g.circle(0, y + 4.2, 1.3).fill({ color: 0xf4a2bd, alpha: 0.8 });
      return;
    }

    if (emotion === "sleepy") {
      g.ellipse(0, y + 2.2, 3.2, 3.8).fill({ color: 0xc9547b });
      g.ellipse(0, y + 2.2, 3.2, 3.8).stroke({ width: 2, color: ink });
      return;
    }

    // Neutral expression tailored per character's mouthStyle
    if (this.profile.mouthStyle === "cat_w") {
      g.moveTo(-7.5, y)
        .quadraticCurveTo(-3.8, y + 4.8, 0, y + 1)
        .quadraticCurveTo(3.8, y + 4.8, 7.5, y)
        .stroke({ width: 2.4, color: ink, cap: "round" });
    } else if (this.profile.mouthStyle === "small_o") {
      g.ellipse(0, y + 1.5, 2.8, 2.5).fill({ color: 0xd96b8e });
      g.ellipse(0, y + 1.5, 2.8, 2.5).stroke({ width: 2, color: ink });
    } else if (this.profile.mouthStyle === "pouty") {
      g.moveTo(-5.5, y + 2)
        .quadraticCurveTo(0, y, 5.5, y + 2)
        .stroke({ width: 2.4, color: ink, cap: "round" });
    } else {
      g.moveTo(-6.8, y + 0.2)
        .quadraticCurveTo(0, y + 5.5, 6.8, y + 0.2)
        .stroke({ width: 2.4, color: ink, cap: "round" });
    }

    // Subtle soft lower-lip blush highlight
    g.ellipse(0, y + 6.2, 3.5, 1.2).fill({ color: 0xf3a7c0, alpha: 0.55 });
  }
}
