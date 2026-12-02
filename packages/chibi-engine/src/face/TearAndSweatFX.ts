import type { FaceProfile } from "@mochimate/shared";
import { Container, Graphics, Text } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";

/**
 * Renders animated tear drops rolling down cheeks and floating emotion icons
 * (💢, 💧, 💕, ❗, ✨, Zzz).
 */
export class TearAndSweatFX {
  public readonly container = new Container();
  private readonly tearGraphics = new Graphics();
  private readonly popupText = new Text({
    text: "",
    style: {
      fontSize: 28,
      fontWeight: "800",
    },
  });

  private profile: FaceProfile;
  private elapsed = 0;

  constructor(profile: FaceProfile) {
    this.profile = profile;
    this.popupText.anchor.set(0.5);
    this.container.addChild(this.tearGraphics, this.popupText);
  }

  public setProfile(profile: FaceProfile) {
    this.profile = profile;
  }

  public update(snapshot: EmotionSnapshot, dtSeconds: number) {
    this.elapsed += dtSeconds;
    const g = this.tearGraphics;
    g.clear();

    if (snapshot.tearLevel > 0.15) {
      const progress = (this.elapsed * 0.9) % 1;
      const dropY =
        this.profile.eyeOffsetY + 12 + progress * 22;
      const dropAlpha = (1 - progress * 0.6) * snapshot.tearLevel;

      for (const side of [-1, 1]) {
        const dx = side * (this.profile.eyeOffsetX - 3);
        g.circle(dx, dropY, 3.6).fill({ color: 0x93d5ff, alpha: dropAlpha });
        g.circle(dx - 1, dropY - 1, 1.2).fill({
          color: 0xffffff,
          alpha: dropAlpha,
        });
      }
    }

    if (snapshot.activePopup) {
      this.popupText.visible = true;
      this.popupText.text = snapshot.activePopup;
      const pulse =
        snapshot.activePopup === "💢"
          ? 1 + Math.sin(this.elapsed * 16) * 0.14
          : 1 + Math.sin(this.elapsed * 5) * 0.08;
      this.popupText.scale.set(pulse);
      this.popupText.position.set(
        snapshot.activePopup === "Zzz" ? 54 : 58,
        -66 - Math.sin(this.elapsed * 3.5) * 6
      );
    } else {
      this.popupText.visible = false;
    }
  }
}
