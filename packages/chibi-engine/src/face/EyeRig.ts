import type { FaceProfile } from "@mochimate/shared";
import { Container, Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";
import { hexToNumber } from "../utils/colorUtils.js";

/**
 * Renders expressive anime eyes with pupil tracking, natural blinking,
 * custom highlight shapes (dot, star, heart, crescent), and emotion states.
 */
export class EyeRig {
  public readonly container = new Container();
  private readonly leftEye = new Graphics();
  private readonly rightEye = new Graphics();
  private readonly leftBrow = new Graphics();
  private readonly rightBrow = new Graphics();

  private profile: FaceProfile;
  private elapsed = 0;

  constructor(profile: FaceProfile) {
    this.profile = profile;
    this.container.addChild(
      this.leftEye,
      this.rightEye,
      this.leftBrow,
      this.rightBrow
    );
  }

  public setProfile(profile: FaceProfile) {
    this.profile = profile;
  }

  public update(snapshot: EmotionSnapshot, dtSeconds: number) {
    this.elapsed += dtSeconds;
    const { eyeOffsetX, eyeOffsetY } = this.profile;

    this.drawSingleEye(this.leftEye, -eyeOffsetX, eyeOffsetY, -1, snapshot);
    this.drawSingleEye(this.rightEye, eyeOffsetX, eyeOffsetY, 1, snapshot);
    this.drawBrow(this.leftBrow, -eyeOffsetX, eyeOffsetY - 24, -1, snapshot);
    this.drawBrow(this.rightBrow, eyeOffsetX, eyeOffsetY - 24, 1, snapshot);
  }

  private drawSingleEye(
    g: Graphics,
    cx: number,
    cy: number,
    side: -1 | 1,
    snapshot: EmotionSnapshot
  ) {
    g.clear();
    const ink = 0x3c2a3e;
    const irisColor = hexToNumber(this.profile.eyeColor, 0x8b5cf6);
    const pupilColor = hexToNumber(this.profile.pupilColor, 0x2a1a35);
    const { emotion, blinkAmount, lookTargetX, lookTargetY } = snapshot;

    // Happy crescent ^ ^ or Pout > <
    if (emotion === "happy") {
      g.moveTo(cx - 12, cy + 3)
        .quadraticCurveTo(cx, cy - 11, cx + 12, cy + 3)
        .stroke({ width: 4.2, color: ink, cap: "round" });
      return;
    }

    if (emotion === "pout") {
      // Narrowed cute > < or fierce glare depending on blink
      if (side === -1) {
        g.moveTo(cx - 10, cy - 6)
          .lineTo(cx + 8, cy)
          .lineTo(cx - 10, cy + 6)
          .stroke({ width: 3.8, color: ink, cap: "round", join: "round" });
      } else {
        g.moveTo(cx + 10, cy - 6)
          .lineTo(cx - 8, cy)
          .lineTo(cx + 10, cy + 6)
          .stroke({ width: 3.8, color: ink, cap: "round", join: "round" });
      }
      return;
    }

    const baseHeight =
      this.profile.eyeStyle === "round"
        ? 15
        : this.profile.eyeStyle === "sparkle"
          ? 16
          : this.profile.eyeStyle === "cat"
            ? 13
            : 14;
    const baseWidth = this.profile.eyeStyle === "cat" ? 13.5 : 12.5;

    const sleepClosure = emotion === "sleepy" ? 0.72 : 0;
    const effectiveBlink = Math.max(blinkAmount, sleepClosure);
    const openness = Math.max(0.06, 1 - effectiveBlink);

    if (openness <= 0.14) {
      g.moveTo(cx - baseWidth, cy + 2)
        .quadraticCurveTo(cx, cy + 6, cx + baseWidth, cy + 2)
        .stroke({ width: 3.5, color: ink, cap: "round" });
      return;
    }

    const rx = baseWidth;
    const ry = baseHeight * openness;

    // Sclera
    g.ellipse(cx, cy, rx, ry).fill({ color: 0xffffff });

    // Pupil/Iris tracking + tremble when teary
    const trembleX = emotion === "teary" ? Math.sin(this.elapsed * 32) * 0.9 : 0;
    const trembleY = emotion === "teary" ? Math.cos(this.elapsed * 26) * 0.7 : 0;
    const shyBiasX = emotion === "shy" ? 2.8 : 0;
    const lookX = lookTargetX * 3.8 + shyBiasX + trembleX;
    const lookY = lookTargetY * 2.5 + trembleY;

    const irisScale = emotion === "surprised" ? 0.74 : 1;
    const irisRx = rx * 0.72 * irisScale;
    const irisRy = Math.min(ry * 0.88, ry * 0.88 * irisScale);

    // Iris + deeper top gradient ring
    g.ellipse(cx + lookX, cy + lookY, irisRx, irisRy).fill({ color: irisColor });
    g.ellipse(
      cx + lookX,
      cy + lookY - irisRy * 0.15,
      irisRx * 0.65,
      irisRy * 0.55
    ).fill({ color: pupilColor, alpha: 0.85 });

    // Lower glossy tear shimmer when teary
    if (emotion === "teary") {
      g.ellipse(cx + lookX, cy + ry * 0.55, rx * 0.65, ry * 0.28).fill({
        color: 0xbde8ff,
        alpha: 0.88,
      });
    }

    // Custom Highlight Shape (dot, star, heart, crescent)
    this.drawHighlight(
      g,
      cx + lookX - irisRx * 0.38,
      cy + lookY - irisRy * 0.36,
      Math.max(1.8, 3.4 * openness)
    );
    g.circle(
      cx + lookX + irisRx * 0.36,
      cy + lookY + irisRy * 0.36,
      Math.max(1, 1.6 * openness)
    ).fill({ color: 0xffffff, alpha: 0.9 });

    // Upper lash line (cat style curves up slightly on outer corner)
    const outerLift = this.profile.eyeStyle === "cat" ? -4 : this.profile.eyeStyle === "droopy" ? 3 : 0;
    const leftY = side === -1 ? cy - ry * 0.5 + outerLift : cy - ry * 0.5;
    const rightY = side === 1 ? cy - ry * 0.5 + outerLift : cy - ry * 0.5;

    g.moveTo(cx - rx - 1.5, leftY)
      .quadraticCurveTo(cx, cy - ry - 3.5, cx + rx + 1.5, rightY)
      .stroke({ width: 3.8, color: ink, cap: "round" });
  }

  private drawHighlight(g: Graphics, x: number, y: number, size: number) {
    if (this.profile.highlightStyle === "star") {
      g.poly([
        x, y - size * 1.35,
        x + size * 0.45, y - size * 0.4,
        x + size * 1.35, y,
        x + size * 0.45, y + size * 0.4,
        x, y + size * 1.35,
        x - size * 0.45, y + size * 0.4,
        x - size * 1.35, y,
        x - size * 0.45, y - size * 0.4,
      ]).fill({ color: 0xffffff });
      return;
    }
    if (this.profile.highlightStyle === "heart") {
      g.circle(x - size * 0.4, y - size * 0.2, size * 0.55).fill({ color: 0xffffff });
      g.circle(x + size * 0.4, y - size * 0.2, size * 0.55).fill({ color: 0xffffff });
      g.poly([
        x - size * 0.9, y,
        x + size * 0.9, y,
        x, y + size * 1.05,
      ]).fill({ color: 0xffffff });
      return;
    }
    if (this.profile.highlightStyle === "crescent") {
      g.arc(x, y, size * 1.1, 0.2, Math.PI - 0.2).stroke({
        width: 2.2,
        color: 0xffffff,
        cap: "round",
      });
      return;
    }
    g.circle(x, y, size).fill({ color: 0xffffff });
  }

  private drawBrow(
    g: Graphics,
    cx: number,
    cy: number,
    side: -1 | 1,
    snapshot: EmotionSnapshot
  ) {
    g.clear();
    const ink = 0x5c415e;
    const { emotion } = snapshot;

    if (emotion === "pout") {
      const innerY = cy + 5;
      const outerY = cy - 4;
      g.moveTo(cx - side * 9, outerY)
        .lineTo(cx + side * 8, innerY)
        .stroke({ width: 2.8, color: ink, cap: "round" });
      return;
    }

    if (emotion === "teary" || emotion === "shy") {
      const innerY = cy - 4;
      const outerY = cy + 4;
      g.moveTo(cx - side * 9, outerY)
        .quadraticCurveTo(cx, cy - 2, cx + side * 8, innerY)
        .stroke({ width: 2.4, color: ink, cap: "round" });
      return;
    }

    const lift = emotion === "surprised" ? -5 : emotion === "happy" ? -2 : 0;
    g.moveTo(cx - 8, cy + lift)
      .quadraticCurveTo(cx, cy - 3 + lift, cx + 8, cy + lift)
      .stroke({ width: 2.4, color: ink, cap: "round" });
  }
}
