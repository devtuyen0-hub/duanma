import type { FaceProfile } from "@mochimate/shared";
import { Container, Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";
import { hexToNumber } from "../utils/colorUtils.js";

/**
 * Renders detailed manga/anime Chibi eyes with multi-layer iris shading,
 * double-eyelid creases, winged eyelashes, corneal highlights, and expressive
 * emotion shapes — never falling back to bare emoticon stick lines.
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
    this.drawBrow(this.leftBrow, -eyeOffsetX, eyeOffsetY - 26, -1, snapshot);
    this.drawBrow(this.rightBrow, eyeOffsetX, eyeOffsetY - 26, 1, snapshot);
  }

  private drawSingleEye(
    g: Graphics,
    cx: number,
    cy: number,
    side: -1 | 1,
    snapshot: EmotionSnapshot
  ) {
    g.clear();
    const ink = 0x3b263d;
    const irisBase = hexToNumber(this.profile.eyeColor, 0x9b5de5);
    const irisDeep = hexToNumber(this.profile.pupilColor, 0x2f1947);
    const { emotion, blinkAmount, lookTargetX, lookTargetY } = snapshot;

    const baseWidth = this.profile.eyeStyle === "cat" ? 14 : 13;
    const baseHeight =
      this.profile.eyeStyle === "round"
        ? 15.5
        : this.profile.eyeStyle === "sparkle"
          ? 16.5
          : this.profile.eyeStyle === "cat"
            ? 14
            : 14.5;

    // Sleepy/shy soften lid height while keeping full iris visible
    const emotionClosure =
      emotion === "sleepy"
        ? 0.56
        : emotion === "shy"
          ? 0.18
          : emotion === "pout"
            ? 0.24
            : 0;
    const effectiveBlink = Math.max(blinkAmount, emotionClosure);
    const openness = Math.max(0.05, 1 - effectiveBlink);

    // Closed eye only during actual blink cycle (curved anime eyelash, not flat dash)
    if (openness <= 0.14) {
      g.moveTo(cx - baseWidth, cy + 2)
        .quadraticCurveTo(cx, cy + 7, cx + baseWidth, cy + 2)
        .stroke({ width: 3.6, color: ink, cap: "round" });
      // Delicate outer eyelash wing on closed eye
      g.moveTo(cx + side * (baseWidth - 1), cy + 2)
        .lineTo(cx + side * (baseWidth + 3.5), cy - 0.5)
        .stroke({ width: 2.2, color: ink, cap: "round" });
      return;
    }

    const rx = baseWidth;
    // Happy raises lower lid slightly ("smiling eyes" while keeping full colorful iris)
    const happySquint = emotion === "happy" ? 0.9 : 1;
    const ry = baseHeight * openness * happySquint;
    const eyeCy = emotion === "happy" ? cy - 1 : cy;

    // 1. Sclera base + soft upper-lid cast shadow
    g.ellipse(cx, eyeCy, rx, ry).fill({ color: 0xfffdfd });
    g.ellipse(cx, eyeCy - ry * 0.42, rx * 0.94, ry * 0.48).fill({
      color: 0xe8d9f0,
      alpha: 0.72,
    });

    // 2. Gaze tracking + subtle teary tremble
    const trembleX = emotion === "teary" ? Math.sin(this.elapsed * 30) * 0.85 : 0;
    const trembleY = emotion === "teary" ? Math.cos(this.elapsed * 24) * 0.65 : 0;
    const gazeBiasX = emotion === "shy" ? 2.8 : emotion === "pout" ? -2.6 : 0;
    const lookX = lookTargetX * 3.4 + gazeBiasX + trembleX;
    const lookY = lookTargetY * 2.2 + trembleY;

    const irisScale = emotion === "surprised" ? 0.76 : emotion === "happy" ? 1.05 : 1;
    const irisRx = Math.min(rx * 0.78, rx * 0.74 * irisScale);
    const irisRy = Math.min(ry * 0.92, ry * 0.88 * irisScale);
    const ix = cx + lookX;
    const iy = eyeCy + lookY;

    // 3. Multi-layered anime iris (outer ring -> colored body -> lower luminous crescent -> deep upper pupil)
    g.ellipse(ix, iy, irisRx, irisRy).fill({ color: irisDeep });
    g.ellipse(ix, iy + irisRy * 0.04, irisRx * 0.88, irisRy * 0.88).fill({
      color: irisBase,
    });
    // Luminous lower iris reflection (classic anime eye glow)
    g.ellipse(ix, iy + irisRy * 0.36, irisRx * 0.68, irisRy * 0.34).fill({
      color: 0xffffff,
      alpha: emotion === "happy" ? 0.55 : 0.35,
    });
    // Deep saturated upper iris shadow + pupil core
    g.ellipse(ix, iy - irisRy * 0.16, irisRx * 0.6, irisRy * 0.52).fill({
      color: irisDeep,
      alpha: 0.92,
    });
    g.ellipse(ix, iy - irisRy * 0.06, irisRx * 0.36, irisRy * 0.38).fill({
      color: 0x20102d,
    });

    // 4. Glossy tear pool along lower lid when teary
    if (emotion === "teary") {
      g.ellipse(cx, eyeCy + ry * 0.62, rx * 0.82, ry * 0.28).fill({
        color: 0xc2ebff,
        alpha: 0.9,
      });
      g.ellipse(cx - 3, eyeCy + ry * 0.58, 3.2, 1.5).fill({
        color: 0xffffff,
        alpha: 0.95,
      });
    }

    // 5. Crisp multi-dot anime corneal highlights + custom catchlight shape
    const mainHlSize = Math.max(2, 3.6 * openness);
    this.drawHighlight(
      g,
      ix - irisRx * 0.38,
      iy - irisRy * 0.36,
      mainHlSize,
      emotion === "happy" ? "star" : this.profile.highlightStyle
    );
    g.circle(
      ix + irisRx * 0.42,
      iy + irisRy * 0.36,
      Math.max(1.1, 1.7 * openness)
    ).fill({ color: 0xffffff, alpha: 0.94 });
    g.circle(
      ix + irisRx * 0.28,
      iy - irisRy * 0.46,
      Math.max(0.8, 1.15 * openness)
    ).fill({ color: 0xffffff, alpha: 0.85 });

    // 6. Thick curved upper eyelash + wing tips + subtle lower lash + double eyelid crease
    const outerLift =
      this.profile.eyeStyle === "cat"
        ? -3.5
        : this.profile.eyeStyle === "droopy"
          ? 2.8
          : 0;
    const poutTilt = emotion === "pout" ? 4.2 : 0;

    const innerX = cx - side * rx;
    const outerX = cx + side * (rx + 1.5);
    const innerY = eyeCy - ry * 0.42 + poutTilt;
    const outerY = eyeCy - ry * 0.45 + outerLift - poutTilt * 0.4;
    const peakY = eyeCy - ry - 3.5 + poutTilt * 0.35;

    // Upper thick lash arch
    g.moveTo(innerX, innerY)
      .quadraticCurveTo(cx, peakY, outerX, outerY)
      .stroke({ width: 4.1, color: ink, cap: "round" });

    // 2 delicate anime outer eyelash flicks
    g.moveTo(outerX - side * 1, outerY)
      .lineTo(outerX + side * 4.2, outerY - 2.6)
      .stroke({ width: 2.1, color: ink, cap: "round" });
    g.moveTo(outerX - side * 2.5, outerY - 2.2)
      .lineTo(outerX + side * 2.4, outerY - 5.2)
      .stroke({ width: 1.7, color: ink, cap: "round" });

    // Subtle lower lash contour (keeps eyes grounded like manga ink)
    const lowerSmileLift = emotion === "happy" ? -2.2 : 0;
    g.moveTo(cx - rx * 0.65, eyeCy + ry * 0.88 + lowerSmileLift)
      .quadraticCurveTo(
        cx,
        eyeCy + ry + 1 + lowerSmileLift,
        cx + rx * 0.72,
        eyeCy + ry * 0.84 + lowerSmileLift
      )
      .stroke({ width: 1.7, color: ink, alpha: 0.72, cap: "round" });

    // Double eyelid crease above eye
    g.moveTo(cx - rx * 0.62, peakY - 4.2)
      .quadraticCurveTo(cx, peakY - 6.2, cx + rx * 0.68, peakY - 3.8)
      .stroke({ width: 1.2, color: 0x7a5772, alpha: 0.55, cap: "round" });
  }

  private drawHighlight(
    g: Graphics,
    x: number,
    y: number,
    size: number,
    style: FaceProfile["highlightStyle"]
  ) {
    if (style === "star") {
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
    if (style === "heart") {
      g.circle(x - size * 0.4, y - size * 0.2, size * 0.55).fill({ color: 0xffffff });
      g.circle(x + size * 0.4, y - size * 0.2, size * 0.55).fill({ color: 0xffffff });
      g.poly([
        x - size * 0.9, y,
        x + size * 0.9, y,
        x, y + size * 1.05,
      ]).fill({ color: 0xffffff });
      return;
    }
    if (style === "crescent") {
      g.arc(x, y, size * 1.05, 0.25, Math.PI - 0.25).stroke({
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
      const innerY = cy + 6;
      const outerY = cy - 4;
      g.moveTo(cx - side * 9, outerY)
        .lineTo(cx + side * 8, innerY)
        .stroke({ width: 2.6, color: ink, cap: "round" });
      return;
    }

    if (emotion === "teary" || emotion === "shy") {
      const innerY = cy - 4;
      const outerY = cy + 4;
      g.moveTo(cx - side * 9, outerY)
        .quadraticCurveTo(cx, cy - 2, cx + side * 8, innerY)
        .stroke({ width: 2.3, color: ink, cap: "round" });
      return;
    }

    const lift = emotion === "surprised" ? -5.5 : emotion === "happy" ? -3 : 0;
    g.moveTo(cx - 8.5, cy + lift)
      .quadraticCurveTo(cx, cy - 3.5 + lift, cx + 8.5, cy + lift)
      .stroke({ width: 2.3, color: ink, cap: "round" });
  }
}
