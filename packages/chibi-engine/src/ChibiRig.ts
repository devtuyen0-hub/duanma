import type { ChibiBlueprint, ChibiEmotion, InteractionType } from "@mochimate/shared";
import { Container, Graphics } from "pixi.js";
import { EmotionManager, type EmotionSnapshot } from "./emotion/EmotionManager.js";
import { InteractionDetector, type PointerZone } from "./emotion/InteractionDetector.js";
import { FaceComposer } from "./face/FaceComposer.js";
import { ParticleEmitter } from "./fx/ParticleEmitter.js";
import { SpringBone } from "./physics/SpringBone.js";
import { SquashStretch } from "./physics/SquashStretch.js";
import { hexToNumber } from "./utils/colorUtils.js";

/**
 * Full interactive WebGL Chibi rig assembling body, layered hair, spring ears/hat,
 * unique FaceComposer, SquashStretch physics, and interactive pointer zones.
 */
export class ChibiRig {
  public readonly container = new Container();
  public readonly emotionManager: EmotionManager;
  public readonly interactionDetector = new InteractionDetector();
  public readonly particles: ParticleEmitter;

  private readonly shadow = new Graphics();
  private readonly bodyContainer = new Container();
  private readonly hairBack = new Graphics();
  private readonly torsoGraphics = new Graphics();
  private readonly leftArm = new Graphics();
  private readonly rightArm = new Graphics();
  private readonly headGroup = new Container();
  private readonly earLeft = new Graphics();
  private readonly earRight = new Graphics();
  private readonly hatOrHeadphones = new Graphics();
  private readonly headBase = new Graphics();
  private readonly hairFront = new Graphics();
  private readonly faceComposer: FaceComposer;

  private readonly earSpringLeft: SpringBone;
  private readonly earSpringRight: SpringBone;
  private readonly hairSpring: SpringBone;
  private readonly squashStretch = new SquashStretch();

  private blueprint: ChibiBlueprint;
  private elapsed = 0;
  private isDragging = false;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private basePosX = 0;
  private basePosY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;

  constructor(blueprint: ChibiBlueprint) {
    this.blueprint = blueprint;
    this.emotionManager = new EmotionManager(blueprint.trait);

    this.earSpringLeft = new SpringBone({
      stiffness: blueprint.rig.earSpringStiffness,
      damping: blueprint.rig.earSpringDamping,
    });
    this.earSpringRight = new SpringBone({
      stiffness: blueprint.rig.earSpringStiffness,
      damping: blueprint.rig.earSpringDamping,
    });
    this.hairSpring = new SpringBone({
      stiffness: blueprint.rig.hairSpringStiffness,
      damping: blueprint.rig.hairSpringDamping,
      maxAngle: 0.4,
    });

    this.faceComposer = new FaceComposer(blueprint.face, blueprint.rig.skinColor);
    this.particles = new ParticleEmitter(
      blueprint.particlePreset,
      hexToNumber(blueprint.rig.accentColor, 0xff7eb6)
    );

    this.headGroup.position.set(0, -48);
    this.headGroup.addChild(
      this.earLeft,
      this.earRight,
      this.headBase,
      this.faceComposer.container,
      this.hairFront,
      this.hatOrHeadphones
    );

    this.bodyContainer.addChild(
      this.hairBack,
      this.leftArm,
      this.rightArm,
      this.torsoGraphics,
      this.headGroup
    );

    this.container.addChild(this.shadow, this.bodyContainer, this.particles.container);
    this.redrawCharacterParts();
  }

  public setPosition(x: number, y: number) {
    this.basePosX = x;
    this.basePosY = y;
    this.container.position.set(x, y);
  }

  public setBlueprint(blueprint: ChibiBlueprint) {
    this.blueprint = blueprint;
    this.emotionManager.setTrait(blueprint.trait);
    this.faceComposer.setProfile(blueprint.face, blueprint.rig.skinColor);
    this.particles.setConfig(
      blueprint.particlePreset,
      hexToNumber(blueprint.rig.accentColor, 0xff7eb6)
    );
    this.redrawCharacterParts();
    this.squashStretch.trigger(0.18);
  }

  public forceEmotion(emotion: ChibiEmotion) {
    this.emotionManager.forceEmotion(emotion, 5);
    if (emotion === "happy") {
      this.squashStretch.trigger(-0.2);
      this.particles.burst("hearts", 0, -60, 7);
    } else if (emotion === "surprised") {
      this.squashStretch.trigger(-0.24);
    } else if (emotion === "pout") {
      this.earSpringLeft.applyImpulse(-4);
      this.earSpringRight.applyImpulse(4);
    }
  }

  public triggerInteraction(
    interaction: InteractionType
  ): ReturnType<EmotionManager["triggerInteraction"]> {
    const rule = this.emotionManager.triggerInteraction(interaction);
    this.squashStretch.trigger(rule.squashIntensity);
    this.earSpringLeft.applyImpulse(rule.earImpulse);
    this.earSpringRight.applyImpulse(-rule.earImpulse);
    this.hairSpring.applyImpulse(rule.earImpulse * 0.5);

    if (interaction === "poke_pout") {
      this.faceComposer.cheekDeformer.triggerPokeSquish();
    }

    if (rule.popup === "💕") {
      this.particles.burst("hearts", 0, -72, 6);
    } else if (rule.popup === "✨") {
      this.particles.burst("stars", 0, -64, 7);
    }
    return rule;
  }

  public classifyZone(localX: number, localY: number): PointerZone {
    // Head crown / hair top -> gentle petting zone
    if (localY >= -118 && localY <= -68 && Math.abs(localX) <= 52) {
      return "head";
    }
    // Lower cheeks -> pinch/poke zone
    if (localY > -52 && localY <= -16 && Math.abs(localX) <= 54) {
      return "cheek";
    }
    // Torso/body -> drag & lift zone
    if (localY > -16 && localY <= 72 && Math.abs(localX) <= 48) {
      return "body";
    }
    return "none";
  }

  public handlePointerMove(
    stageX: number,
    stageY: number,
    nowMs: number
  ): { zone: PointerZone; triggeredPet: boolean } {
    const localX = stageX - (this.basePosX + this.dragOffsetX);
    const localY = stageY - (this.basePosY + this.dragOffsetY);

    // Eye tracking relative to face center
    this.emotionManager.setPointerLook(localX / 150, (localY + 48) / 140, true);

    if (this.isDragging) {
      const dx = stageX - this.lastPointerX;
      this.dragOffsetX = Math.max(-140, Math.min(140, stageX - this.basePosX));
      this.dragOffsetY = Math.max(-120, Math.min(40, stageY - this.basePosY));
      this.earSpringLeft.applyImpulse(-dx * 0.25);
      this.earSpringRight.applyImpulse(-dx * 0.25);
      this.hairSpring.applyImpulse(-dx * 0.18);
      this.lastPointerX = stageX;
      this.lastPointerY = stageY;
      return { zone: "body", triggeredPet: false };
    }

    const zone = this.classifyZone(localX, localY);
    let triggeredPet = false;

    if (zone === "head") {
      const dx = stageX - this.lastPointerX;
      const dy = stageY - this.lastPointerY;
      if (this.interactionDetector.recordHeadStroke(dx, dy, nowMs)) {
        this.triggerInteraction("pet_head");
        triggeredPet = true;
      }
    }

    this.lastPointerX = stageX;
    this.lastPointerY = stageY;
    return { zone, triggeredPet };
  }

  public handlePointerDown(
    stageX: number,
    stageY: number,
    nowMs: number
  ): PointerZone {
    this.lastPointerX = stageX;
    this.lastPointerY = stageY;
    const localX = stageX - this.basePosX;
    const localY = stageY - this.basePosY;
    const zone = this.classifyZone(localX, localY);

    if (zone === "cheek") {
      this.interactionDetector.startCheekTouch(nowMs);
    } else if (zone === "body") {
      this.isDragging = true;
      this.triggerInteraction("drag_start");
    } else if (zone === "head") {
      this.triggerInteraction("pet_head");
    }

    return zone;
  }

  public handlePointerUp(nowMs: number): InteractionType | null {
    if (this.isDragging) {
      this.isDragging = false;
      this.dragOffsetX = 0;
      this.dragOffsetY = 0;
      this.triggerInteraction("drag_drop");
      return "drag_drop";
    }

    const cheekAction = this.interactionDetector.endCheekTouch(nowMs);
    if (cheekAction === "pinch_cheek") {
      const wasPouting = this.emotionManager.getSnapshot().emotion === "pout";
      this.triggerInteraction(wasPouting ? "poke_pout" : "pinch_cheek");
      return wasPouting ? "poke_pout" : "pinch_cheek";
    }
    return null;
  }

  public step(dtSeconds: number): EmotionSnapshot {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
    this.elapsed += dt;

    const snapshot = this.emotionManager.step(dt);
    const { scaleX, scaleY } = this.squashStretch.step(dt);

    // Breathing + emotion posture
    const breathe =
      Math.sin(this.elapsed * this.blueprint.rig.breatheSpeed) *
      this.blueprint.rig.breatheAmplitude;
    const happyHop =
      snapshot.emotion === "happy"
        ? -Math.abs(Math.sin(this.elapsed * 7.5)) * 10
        : 0;
    const tearySlump = snapshot.emotion === "teary" ? 6 : 0;

    // Gentle spring return when not dragging
    if (!this.isDragging) {
      this.dragOffsetX += (0 - this.dragOffsetX) * Math.min(1, dt * 10);
      this.dragOffsetY += (0 - this.dragOffsetY) * Math.min(1, dt * 10);
    }

    this.bodyContainer.position.set(
      this.dragOffsetX,
      this.dragOffsetY + breathe + happyHop + tearySlump
    );
    this.bodyContainer.scale.set(scaleX, scaleY);

    // Head tilt by emotion
    const targetHeadRot =
      snapshot.emotion === "shy"
        ? -0.09
        : snapshot.emotion === "pout"
          ? 0.11
          : snapshot.emotion === "sleepy"
            ? Math.sin(this.elapsed * 1.4) * 0.1 + 0.06
            : Math.sin(this.elapsed * 1.8) * 0.025;
    this.headGroup.rotation +=
      (targetHeadRot - this.headGroup.rotation) * Math.min(1, dt * 8);

    // Ear & Hair SpringBone targets based on emotion
    const earDroop =
      snapshot.emotion === "teary" || snapshot.emotion === "sleepy" ? 0.35 : 0;
    this.earSpringLeft.setTarget(-earDroop + Math.sin(this.elapsed * 2.2) * 0.05);
    this.earSpringRight.setTarget(earDroop - Math.sin(this.elapsed * 2.2) * 0.05);
    this.hairSpring.setTarget(-this.headGroup.rotation * 0.6);

    this.earLeft.rotation = this.earSpringLeft.step(dt);
    this.earRight.rotation = this.earSpringRight.step(dt);
    const hairAngle = this.hairSpring.step(dt);
    this.hairFront.rotation = hairAngle * 0.35;
    this.hairBack.rotation = hairAngle * 0.55;

    // Arm animation by emotion
    if (snapshot.emotion === "happy") {
      this.leftArm.rotation = -0.55 + Math.sin(this.elapsed * 10) * 0.28;
      this.rightArm.rotation = 0.55 - Math.sin(this.elapsed * 10) * 0.28;
    } else if (this.isDragging) {
      this.leftArm.rotation = -0.9 + Math.sin(this.elapsed * 18) * 0.25;
      this.rightArm.rotation = 0.9 - Math.sin(this.elapsed * 18) * 0.25;
    } else if (snapshot.emotion === "pout") {
      this.leftArm.rotation = 0.35;
      this.rightArm.rotation = -0.35;
    } else {
      this.leftArm.rotation = Math.sin(this.elapsed * 2) * 0.06;
      this.rightArm.rotation = -Math.sin(this.elapsed * 2) * 0.06;
    }

    // Shadow shrinks when lifted
    const liftRatio = Math.max(0.55, 1 + this.dragOffsetY / 180);
    this.shadow.scale.set(liftRatio, liftRatio);
    this.shadow.alpha = 0.22 * liftRatio;

    this.faceComposer.update(snapshot, dt);
    this.particles.step(dt, true);

    return snapshot;
  }

  public destroy() {
    this.particles.destroy();
    this.container.destroy({ children: true });
  }

  private redrawCharacterParts() {
    const {
      skinColor,
      hairColor,
      hairShadowColor,
      outfitColor,
      accentColor,
      earType,
    } = this.blueprint.rig;

    const skin = hexToNumber(skinColor, 0xffe9dc);
    const hair = hexToNumber(hairColor, 0xffe3ef);
    const hairShadow = hexToNumber(hairShadowColor, 0xf2b5d4);
    const outfit = hexToNumber(outfitColor, 0xff8ec4);
    const accent = hexToNumber(accentColor, 0xa78bfa);
    const ink = 0x4b344d;

    // Ground shadow
    this.shadow.clear();
    this.shadow.ellipse(0, 74, 44, 11).fill({ color: 0x3c2a3e, alpha: 0.22 });

    // Back hair (soft layered silhouette + cel tips)
    this.hairBack.clear();
    this.hairBack.position.set(0, -52);
    this.hairBack.ellipse(0, 14, 57, 56).fill({ color: hairShadow });
    this.hairBack.ellipse(-42, 40, 18, 22).fill({ color: hairShadow });
    this.hairBack.ellipse(42, 40, 18, 22).fill({ color: hairShadow });
    this.hairBack.ellipse(0, 14, 57, 56).stroke({ width: 3.1, color: ink });

    // Torso / Ruffled Chibi dress, collar, bow, knee socks & Mary Janes
    this.torsoGraphics.clear();
    // Neck + soft cast shadow from chin
    this.torsoGraphics.roundRect(-8, -8, 16, 16, 5).fill({ color: skin });
    this.torsoGraphics.ellipse(0, -2, 8.5, 4).fill({ color: 0xe8b8a2, alpha: 0.75 });
    // Dress body + skirt flare + cel shadow hem
    this.torsoGraphics.poly([-22, 4, 22, 4, 36, 54, -36, 54]).fill({ color: outfit });
    this.torsoGraphics.ellipse(0, 52, 35, 7).fill({ color: 0xffffff, alpha: 0.92 });
    this.torsoGraphics
      .poly([-22, 4, 22, 4, 36, 54, -36, 54])
      .stroke({ width: 3, color: ink, join: "round" });
    // Peter-pan collar & twin-loop ribbon bow
    this.torsoGraphics.ellipse(-9, 7, 11, 5.5).fill({ color: 0xffffff });
    this.torsoGraphics.ellipse(9, 7, 11, 5.5).fill({ color: 0xffffff });
    this.torsoGraphics.poly([0, 12, -10, 8, -9, 17]).fill({ color: accent });
    this.torsoGraphics.poly([0, 12, 10, 8, 9, 17]).fill({ color: accent });
    this.torsoGraphics.circle(0, 12, 3.6).fill({ color: 0xffffff });
    this.torsoGraphics.circle(0, 12, 3.6).stroke({ width: 1.8, color: ink });
    // Legs, knee socks & Mary Jane shoes
    for (const lx of [-17, 5]) {
      this.torsoGraphics.roundRect(lx, 52, 12, 19, 6).fill({ color: skin });
      this.torsoGraphics.roundRect(lx, 58, 12, 13, 5).fill({ color: 0xffffff });
      this.torsoGraphics.roundRect(lx - 1, 65, 14, 8, 4).fill({ color: accent });
      this.torsoGraphics.roundRect(lx, 52, 12, 19, 6).stroke({ width: 2.6, color: ink });
    }

    // Arms with puffed sleeves & cute hands
    this.leftArm.clear();
    this.leftArm.position.set(-23, 10);
    this.leftArm.ellipse(-5, 4, 9, 10).fill({ color: outfit });
    this.leftArm.ellipse(-5, 4, 9, 10).stroke({ width: 2.6, color: ink });
    this.leftArm.roundRect(-9, 10, 10, 14, 5).fill({ color: skin });
    this.leftArm.circle(-4, 24, 5.8).fill({ color: skin });
    this.leftArm.circle(-4, 24, 5.8).stroke({ width: 2.4, color: ink });

    this.rightArm.clear();
    this.rightArm.position.set(23, 10);
    this.rightArm.ellipse(5, 4, 9, 10).fill({ color: outfit });
    this.rightArm.ellipse(5, 4, 9, 10).stroke({ width: 2.6, color: ink });
    this.rightArm.roundRect(-1, 10, 10, 14, 5).fill({ color: skin });
    this.rightArm.circle(4, 24, 5.8).fill({ color: skin });
    this.rightArm.circle(4, 24, 5.8).stroke({ width: 2.4, color: ink });

    // Anime Chibi head contour (rounded cheeks tapering softly to cute chin)
    this.headBase.clear();
    this.headBase
      .moveTo(-49, -6)
      .quadraticCurveTo(-50, -44, 0, -44)
      .quadraticCurveTo(50, -44, 49, -6)
      .quadraticCurveTo(48, 34, 0, 42)
      .quadraticCurveTo(-48, 34, -49, -6)
      .closePath()
      .fill({ color: skin });
    // Soft brow/forehead hair shadow on face
    this.headBase.ellipse(0, -18, 42, 14).fill({ color: 0xedd0c2, alpha: 0.45 });
    this.headBase
      .moveTo(-49, -6)
      .quadraticCurveTo(-50, -44, 0, -44)
      .quadraticCurveTo(50, -44, 49, -6)
      .quadraticCurveTo(48, 34, 0, 42)
      .quadraticCurveTo(-48, 34, -49, -6)
      .closePath()
      .stroke({ width: 3.1, color: ink });

    // Layered anime front bangs + framing side locks + glossy hair highlight halo
    this.hairFront.clear();
    this.hairFront.position.set(0, -15);
    this.hairFront
      .moveTo(-53, 24)
      .quadraticCurveTo(-55, -36, 0, -37)
      .quadraticCurveTo(55, -36, 53, 24)
      .quadraticCurveTo(44, 16, 42, 0)
      .quadraticCurveTo(32, -10, 22, 5)
      .quadraticCurveTo(14, -9, 6, 4)
      .quadraticCurveTo(0, -11, -6, 5)
      .quadraticCurveTo(-15, -9, -24, 4)
      .quadraticCurveTo(-34, -10, -42, 0)
      .quadraticCurveTo(-44, 16, -53, 24)
      .closePath()
      .fill({ color: hair });
    // Glossy anime hair shine arc
    this.hairFront
      .moveTo(-28, -17)
      .quadraticCurveTo(-14, -23, -4, -17)
      .moveTo(6, -17)
      .quadraticCurveTo(18, -23, 29, -16)
      .stroke({ width: 3.4, color: 0xffffff, alpha: 0.65, cap: "round" });
    this.hairFront
      .moveTo(-53, 24)
      .quadraticCurveTo(-55, -36, 0, -37)
      .quadraticCurveTo(55, -36, 53, 24)
      .stroke({ width: 3.1, color: ink, cap: "round" });

    // Ears / Hat / Headphones mounted on SpringBone pivots
    this.earLeft.clear();
    this.earRight.clear();
    this.hatOrHeadphones.clear();

    if (earType === "bunny") {
      this.earLeft.position.set(-22, -38);
      this.earLeft.ellipse(0, -24, 11, 28).fill({ color: hair });
      this.earLeft.ellipse(0, -22, 5.5, 19).fill({ color: 0xffb3d1 });
      this.earLeft.ellipse(0, -24, 11, 28).stroke({ width: 3, color: ink });

      this.earRight.position.set(22, -38);
      this.earRight.ellipse(0, -24, 11, 28).fill({ color: hair });
      this.earRight.ellipse(0, -22, 5.5, 19).fill({ color: 0xffb3d1 });
      this.earRight.ellipse(0, -24, 11, 28).stroke({ width: 3, color: ink });
    } else if (earType === "cat") {
      this.earLeft.position.set(-28, -34);
      this.earLeft.poly([-14, 6, -4, -26, 14, 0]).fill({ color: hair });
      this.earLeft.poly([-8, 2, -3, -16, 7, 0]).fill({ color: 0xffa6c9 });
      this.earLeft.poly([-14, 6, -4, -26, 14, 0]).stroke({ width: 3, color: ink, join: "round" });

      this.earRight.position.set(28, -34);
      this.earRight.poly([-14, 0, 4, -26, 14, 6]).fill({ color: hair });
      this.earRight.poly([-7, 0, 3, -16, 8, 2]).fill({ color: 0xffa6c9 });
      this.earRight.poly([-14, 0, 4, -26, 14, 6]).stroke({ width: 3, color: ink, join: "round" });
    } else if (earType === "hat") {
      this.hatOrHeadphones.position.set(0, -42);
      this.hatOrHeadphones.ellipse(0, 6, 44, 10).fill({ color: outfit });
      this.hatOrHeadphones.ellipse(0, 6, 44, 10).stroke({ width: 3, color: ink });
      this.hatOrHeadphones.poly([-24, 4, 4, -40, 24, 4]).fill({ color: outfit });
      this.hatOrHeadphones.poly([-24, 4, 4, -40, 24, 4]).stroke({ width: 3, color: ink, join: "round" });
      this.hatOrHeadphones.rect(-20, -2, 40, 6).fill({ color: accent });
    } else if (earType === "headphones") {
      this.hatOrHeadphones.arc(0, -4, 52, Math.PI, 0).stroke({ width: 7, color: accent, cap: "round" });
      this.hatOrHeadphones.roundRect(-58, -14, 14, 28, 7).fill({ color: outfit });
      this.hatOrHeadphones.roundRect(-58, -14, 14, 28, 7).stroke({ width: 2.8, color: ink });
      this.hatOrHeadphones.roundRect(44, -14, 14, 28, 7).fill({ color: outfit });
      this.hatOrHeadphones.roundRect(44, -14, 14, 28, 7).stroke({ width: 2.8, color: ink });
    }
  }
}
