import type { FaceProfile } from "@mochimate/shared";
import { Container, Graphics } from "pixi.js";
import type { EmotionSnapshot } from "../emotion/EmotionManager.js";
import { CheekDeformer } from "./CheekDeformer.js";
import { EyeRig } from "./EyeRig.js";
import { MouthRig } from "./MouthRig.js";
import { TearAndSweatFX } from "./TearAndSweatFX.js";

/**
 * Composes a character's unique FaceProfile (eyes, brows, mouth, blush/pout,
 * face marks like mole/bandaid, and emotion FX) onto the head container.
 */
export class FaceComposer {
  public readonly container = new Container();
  public readonly eyeRig: EyeRig;
  public readonly mouthRig: MouthRig;
  public readonly cheekDeformer: CheekDeformer;
  public readonly fx: TearAndSweatFX;
  private readonly faceMarks = new Graphics();

  private profile: FaceProfile;

  constructor(profile: FaceProfile, skinColorHex: string) {
    this.profile = profile;
    this.cheekDeformer = new CheekDeformer(profile, skinColorHex);
    this.eyeRig = new EyeRig(profile);
    this.mouthRig = new MouthRig(profile);
    this.fx = new TearAndSweatFX(profile);

    this.drawFaceMarks();

    this.container.addChild(
      this.cheekDeformer.graphics,
      this.faceMarks,
      this.eyeRig.container,
      this.mouthRig.graphics,
      this.fx.container
    );
  }

  public setProfile(profile: FaceProfile, skinColorHex: string) {
    this.profile = profile;
    this.eyeRig.setProfile(profile);
    this.mouthRig.setProfile(profile);
    this.cheekDeformer.setProfile(profile, skinColorHex);
    this.fx.setProfile(profile);
    this.drawFaceMarks();
  }

  public update(snapshot: EmotionSnapshot, dtSeconds: number) {
    this.cheekDeformer.update(snapshot, dtSeconds);
    this.eyeRig.update(snapshot, dtSeconds);
    this.mouthRig.update(snapshot);
    this.fx.update(snapshot, dtSeconds);
  }

  private drawFaceMarks() {
    const g = this.faceMarks;
    g.clear();

    if (this.profile.faceMark === "mole") {
      g.circle(
        this.profile.eyeOffsetX + 4,
        this.profile.eyeOffsetY + 13,
        1.7
      ).fill({ color: 0x5c415e, alpha: 0.85 });
    } else if (this.profile.faceMark === "bandaid") {
      const bx = -this.profile.cheekOffsetX + 2;
      const by = this.profile.cheekOffsetY - 3;
      g.roundRect(bx - 10, by - 4, 20, 8, 3).fill({ color: 0xffe4d6 });
      g.roundRect(bx - 10, by - 4, 20, 8, 3).stroke({
        width: 1.5,
        color: 0xd99b84,
      });
      g.rect(bx - 3, by - 3.5, 6, 7).fill({ color: 0xfff5ef });
    }
  }
}
