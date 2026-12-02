import type { FaceProfile } from "@mochimate/shared";
import { Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";
import { hexToNumber } from "../utils/colorUtils.js";

/**
 * Draws soft layered anime cheek blush (peach/rose radial halo, delicate slash
 * accents, or freckles) plus smooth cheek-puff contours during pouting.
 */
export class CheekDeformer {
  public readonly graphics = new Graphics();
  private profile: FaceProfile;
  private skinColor: number;
  private pokeSquish = 0;

  constructor(profile: FaceProfile, skinColorHex: string) {
    this.profile = profile;
    this.skinColor = hexToNumber(skinColorHex, 0xffe9dc);
  }

  public setProfile(profile: FaceProfile, skinColorHex: string) {
    this.profile = profile;
    this.skinColor = hexToNumber(skinColorHex, 0xffe9dc);
  }

  public triggerPokeSquish() {
    this.pokeSquish = 1;
  }

  public update(snapshot: EmotionSnapshot, dtSeconds: number) {
    if (this.pokeSquish > 0) {
      this.pokeSquish = Math.max(0, this.pokeSquish - dtSeconds * 5);
    }

    const g = this.graphics;
    g.clear();

    const { cheekOffsetX, cheekOffsetY, blushStyle } = this.profile;
    const blushColor = hexToNumber(this.profile.blushColor, 0xff8ab4);
    const { blushIntensity, cheekPuffAmount } = snapshot;

    // Puffed cheek bulges overlaid onto the lower cheek contours
    if (cheekPuffAmount > 0.04) {
      const puffScale = cheekPuffAmount * (1 - this.pokeSquish * 0.45);
      const puffRx = 16.5 * puffScale + 4;
      const puffRy = 13.5 * puffScale + 3;
      const puffX = cheekOffsetX + 7.5 * puffScale;
      const puffY = cheekOffsetY + 2;

      g.ellipse(-puffX, puffY, puffRx, puffRy).fill({
        color: this.skinColor,
        alpha: 0.98,
      });
      g.ellipse(puffX, puffY, puffRx, puffRy).fill({
        color: this.skinColor,
        alpha: 0.98,
      });

      g.arc(-puffX - 2, puffY, puffRx * 0.85, Math.PI * 0.65, Math.PI * 1.35).stroke({
        width: 2.5,
        color: 0x6b4c60,
        alpha: cheekPuffAmount * 0.72,
        cap: "round",
      });
      g.arc(puffX + 2, puffY, puffRx * 0.85, -Math.PI * 0.35, Math.PI * 0.35).stroke({
        width: 2.5,
        color: 0x6b4c60,
        alpha: cheekPuffAmount * 0.72,
        cap: "round",
      });
    }

    const alpha = Math.min(0.85, blushIntensity * 0.72);
    if (alpha <= 0.03) return;

    // Soft layered halo blush (manga airbrush feel)
    for (const side of [-1, 1]) {
      const cx = side * cheekOffsetX;
      g.ellipse(cx, cheekOffsetY, 14, 8).fill({ color: blushColor, alpha: alpha * 0.28 });
      g.ellipse(cx, cheekOffsetY, 9.5, 5.5).fill({ color: blushColor, alpha: alpha * 0.55 });
      // Cute tiny white anime cheek highlight dot
      g.circle(cx - side * 2, cheekOffsetY - 1.5, 1.4).fill({
        color: 0xffffff,
        alpha: alpha * 0.65,
      });
    }

    if (blushStyle === "slash") {
      for (const side of [-1, 1]) {
        const cx = side * cheekOffsetX;
        for (let i = -1; i <= 1; i++) {
          const x = cx + i * 4.5;
          g.moveTo(x - 1.6, cheekOffsetY + 3.2)
            .lineTo(x + 1.6, cheekOffsetY - 3.2)
            .stroke({ width: 1.5, color: blushColor, alpha: alpha * 0.8, cap: "round" });
        }
      }
    } else if (blushStyle === "freckles") {
      for (const side of [-1, 1]) {
        const bx = side * cheekOffsetX;
        g.circle(bx - 3, cheekOffsetY - 1, 1.2).fill({ color: 0xb97a6b, alpha: 0.72 });
        g.circle(bx + 2, cheekOffsetY + 1, 1.2).fill({ color: 0xb97a6b, alpha: 0.72 });
        g.circle(bx + 4, cheekOffsetY - 2, 1.1).fill({ color: 0xb97a6b, alpha: 0.72 });
      }
    }
  }
}
