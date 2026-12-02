import type { FaceProfile } from "@mochimate/shared";
import { Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";
import { hexToNumber } from "../utils/colorUtils.js";

/**
 * Draws customizable blush (oval, anime slash ///, freckles) and physically
 * puffs out both cheeks during pouting, compressing briefly when poked.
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
      const puffRx = 16 * puffScale + 4;
      const puffRy = 13 * puffScale + 3;
      const puffX = cheekOffsetX + 7 * puffScale;
      const puffY = cheekOffsetY + 2;

      g.ellipse(-puffX, puffY, puffRx, puffRy).fill({
        color: this.skinColor,
        alpha: 0.96,
      });
      g.ellipse(puffX, puffY, puffRx, puffRy).fill({
        color: this.skinColor,
        alpha: 0.96,
      });

      g.arc(-puffX - 2, puffY, puffRx * 0.85, Math.PI * 0.65, Math.PI * 1.35).stroke({
        width: 2.6,
        color: 0x6b4c60,
        alpha: cheekPuffAmount * 0.7,
        cap: "round",
      });
      g.arc(puffX + 2, puffY, puffRx * 0.85, -Math.PI * 0.35, Math.PI * 0.35).stroke({
        width: 2.6,
        color: 0x6b4c60,
        alpha: cheekPuffAmount * 0.7,
        cap: "round",
      });
    }

    const alpha = Math.min(0.9, blushIntensity * 0.75);
    if (alpha <= 0.03) return;

    if (blushStyle === "slash") {
      this.drawSlashCheek(g, -cheekOffsetX, cheekOffsetY, blushColor, alpha);
      this.drawSlashCheek(g, cheekOffsetX, cheekOffsetY, blushColor, alpha);
    } else if (blushStyle === "freckles") {
      g.ellipse(-cheekOffsetX, cheekOffsetY, 10, 6).fill({
        color: blushColor,
        alpha: alpha * 0.6,
      });
      g.ellipse(cheekOffsetX, cheekOffsetY, 10, 6).fill({
        color: blushColor,
        alpha: alpha * 0.6,
      });
      for (const side of [-1, 1]) {
        const bx = side * cheekOffsetX;
        g.circle(bx - 3, cheekOffsetY - 1, 1.3).fill({ color: 0xb97a6b, alpha: 0.75 });
        g.circle(bx + 2, cheekOffsetY + 1, 1.3).fill({ color: 0xb97a6b, alpha: 0.75 });
        g.circle(bx + 4, cheekOffsetY - 2, 1.2).fill({ color: 0xb97a6b, alpha: 0.75 });
      }
    } else {
      g.ellipse(-cheekOffsetX, cheekOffsetY, 11, 6.5).fill({
        color: blushColor,
        alpha,
      });
      g.ellipse(cheekOffsetX, cheekOffsetY, 11, 6.5).fill({
        color: blushColor,
        alpha,
      });
    }
  }

  private drawSlashCheek(
    g: Graphics,
    cx: number,
    cy: number,
    color: number,
    alpha: number
  ) {
    g.ellipse(cx, cy, 11, 6).fill({ color, alpha: alpha * 0.45 });
    for (let i = -1; i <= 1; i++) {
      const x = cx + i * 5;
      g.moveTo(x - 2, cy + 4)
        .lineTo(x + 2, cy - 4)
        .stroke({ width: 2, color, alpha, cap: "round" });
    }
  }
}
