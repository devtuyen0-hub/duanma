import {
  UNIVERSAL_ACCESSORIES,
  type ChibiCharacterProfile,
  type ChibiEmotion,
  type EquippedWardrobe,
  type InteractionType,
  type LayeredSpriteAssets,
  type OutfitPreset,
} from "@mochimate/shared";
import {
  Assets,
  Container,
  Graphics,
  MeshPlane,
  PlaneGeometry,
  Sprite,
  Text,
  Texture,
} from "pixi.js";
import {
  drawBackWingsGraphic,
  drawEyewearGraphic,
  drawHandheldGraphic,
  drawHeadwearGraphic,
} from "./accessories/AccessoryDrawer.js";
import {
  ActionChoreographer,
  type ChibiActionId,
} from "./choreography/ActionChoreographer.js";
import { EmotionManager, type EmotionSnapshot } from "./emotion/EmotionManager.js";
import { InteractionDetector, type PointerZone } from "./emotion/InteractionDetector.js";
import { ParticleEmitter } from "./fx/ParticleEmitter.js";
import { SpringBone } from "./physics/SpringBone.js";
import { SquashStretch } from "./physics/SquashStretch.js";

interface MeshLayerState {
  plane: MeshPlane;
  verticesX: number;
  verticesY: number;
  texWidth: number;
  texHeight: number;
  restPositions: Float32Array;
}

/**
 * Multi-layer Live2D-style animator for artist-drawn Chibis & Max-Level 2D forms:
 * Separates body/skirt breathing, independent neck-pivoted head & expression swaps,
 * secondary spring-physics bunny ears/berets, levitating magic props, and
 * head-tracked accessories with soft MeshPlane deformation at 60fps.
 */
export class SpriteChibiRig {
  public readonly container = new Container();
  public readonly emotionManager: EmotionManager;
  public readonly interactionDetector = new InteractionDetector();
  public readonly choreographer = new ActionChoreographer();
  public readonly particles: ParticleEmitter;

  private readonly shadow = new Graphics();
  private readonly backAuraGraphic = new Graphics();
  private readonly characterGroup = new Container();
  private readonly backAccessoryLayer = new Container();
  private readonly backWingGraphic = new Graphics();

  // Anatomical Multi-Layer Hierarchy
  private readonly bodyLayer: MeshLayerState;
  private readonly headContainer = new Container();
  private readonly headLayer: MeshLayerState;
  private readonly crownContainer = new Container();
  private readonly crownLayer: MeshLayerState;
  private readonly headAccessoryOffset = new Container();
  private readonly headwearGraphic = new Graphics();
  private readonly eyewearGraphic = new Graphics();
  private readonly floatingPropSprite = new Sprite(Texture.EMPTY);
  private readonly handheldGraphic = new Graphics();
  private readonly popupText = new Text({
    text: "",
    style: { fontSize: 30, fontWeight: "800" },
  });

  // Independent Physics Springs per Anatomical Layer
  private readonly swaySpring = new SpringBone({
    stiffness: 140,
    damping: 11,
    maxAngle: 0.32,
  });
  private readonly headTiltSpring = new SpringBone({
    stiffness: 195,
    damping: 12,
    maxAngle: 0.16,
  });
  private readonly crownSpring = new SpringBone({
    stiffness: 115,
    damping: 8,
    maxAngle: 0.24,
  });
  private readonly squashStretch = new SquashStretch(240, 15);

  private readonly textureCache = new Map<string, Texture>();
  private profile: ChibiCharacterProfile;
  private wardrobe: EquippedWardrobe;

  private awakenedForm = false;
  private elapsed = 0;
  private targetDisplayHeight = 310;
  private baseScale = 0.6;
  private basePosX = 0;
  private basePosY = 0;
  private isDragging = false;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private targetPointerLookX = 0;
  private smoothedPointerLookX = 0;
  private smoothedDt = 1 / 60;
  private smoothedHop = 0;
  private smoothedSlump = 0;
  private smoothedSwayBoost = 1;
  private smoothedSkirtFlare = 0;
  private smoothedLeanX = 0;
  private smoothedActionScaleX = 1;
  private smoothedActionScaleY = 1;
  private smoothedActionOffsetX = 0;
  private smoothedActionOffsetY = 0;

  constructor(
    profile: ChibiCharacterProfile,
    initialWardrobe?: EquippedWardrobe,
    initialAwakened = false
  ) {
    this.profile = profile;
    this.awakenedForm = initialAwakened;
    this.wardrobe = initialWardrobe ?? {
      outfitId: profile.outfits[0]?.id ?? "",
      headwearId: null,
      eyewearId: null,
      handheldId: null,
    };
    this.emotionManager = new EmotionManager(profile.trait);
    this.particles = new ParticleEmitter(profile.particlePreset, 0xff7eb6);

    this.bodyLayer = this.createMeshLayer(16, 22);
    this.headLayer = this.createMeshLayer(12, 12);
    this.crownLayer = this.createMeshLayer(10, 10);

    this.popupText.anchor.set(0.5);
    this.backAccessoryLayer.addChild(this.backWingGraphic);
    this.headAccessoryOffset.addChild(this.eyewearGraphic, this.headwearGraphic);
    this.crownContainer.addChild(this.crownLayer.plane);
    this.headContainer.addChild(
      this.headLayer.plane,
      this.crownContainer,
      this.headAccessoryOffset
    );
    this.characterGroup.addChild(
      this.backAuraGraphic,
      this.backAccessoryLayer,
      this.bodyLayer.plane,
      this.headContainer,
      this.floatingPropSprite,
      this.handheldGraphic,
      this.popupText
    );
    this.container.addChild(
      this.shadow,
      this.characterGroup,
      this.particles.container
    );

    this.drawShadow();
    this.drawAwakenedAura();
    this.backAccessoryLayer.visible = !initialAwakened;
    this.handheldGraphic.visible = !initialAwakened;
    this.headAccessoryOffset.visible = !initialAwakened;
    this.backAuraGraphic.visible = initialAwakened;
    this.redrawAccessories();
  }

  private createMeshLayer(verticesX: number, verticesY: number): MeshLayerState {
    const plane = new MeshPlane({
      texture: Texture.EMPTY,
      verticesX,
      verticesY,
    });
    plane.autoResize = false;
    return {
      plane,
      verticesX,
      verticesY,
      texWidth: 0,
      texHeight: 0,
      restPositions: new Float32Array(0),
    };
  }

  public async preloadAllTextures(): Promise<void> {
    const urls = new Set<string>();
    const addLayeredUrls = (layered?: LayeredSpriteAssets) => {
      if (!layered) return;
      urls.add(layered.bodyUrl);
      if (layered.crownUrl) urls.add(layered.crownUrl);
      if (layered.floatingPropUrl) urls.add(layered.floatingPropUrl);
      for (const u of Object.values(layered.headSprites)) {
        if (u) urls.add(u);
      }
    };

    for (const outfit of this.profile.outfits) {
      for (const url of Object.values(outfit.sprites)) {
        if (url) urls.add(url);
      }
      addLayeredUrls(outfit.layered);
    }
    if (this.profile.awakening.sprite2D) {
      urls.add(this.profile.awakening.sprite2D);
    }
    addLayeredUrls(this.profile.awakening.layered2D);

    await Promise.all(
      Array.from(urls).map(async (url) => {
        if (this.textureCache.has(url)) return;
        const tex = await Assets.load<Texture>(url);
        this.textureCache.set(url, tex);
      })
    );
    this.syncVisualLayers("neutral", 0);
  }

  public setPosition(x: number, y: number, displayHeight = 310) {
    this.basePosX = x;
    this.basePosY = y;
    this.targetDisplayHeight = displayHeight;
    this.container.position.set(x, y);
    this.syncVisualLayers(this.emotionManager.getSnapshot().emotion, 0);
  }

  public isAwakenedForm(): boolean {
    return this.awakenedForm;
  }

  public setAwakenedForm(enabled: boolean, playEffect = true): string {
    if (this.awakenedForm === enabled) {
      return enabled ? this.profile.awakening.bio2D : this.profile.bio;
    }
    this.awakenedForm = enabled;
    this.backAccessoryLayer.visible = !enabled;
    this.handheldGraphic.visible = !enabled;
    this.headAccessoryOffset.visible = !enabled;
    this.backAuraGraphic.visible = enabled;
    this.syncVisualLayers(this.emotionManager.getSnapshot().emotion, 0);

    if (playEffect) {
      this.squashStretch.trigger(-0.26);
      this.swaySpring.applyImpulse(enabled ? 4.2 : -3.2);
      this.headTiltSpring.applyImpulse(enabled ? -2.8 : 2.5);
      this.crownSpring.applyImpulse(5.0);
      this.particles.burst("stars", 0, -170, 14);
      if (enabled) {
        this.choreographer.play(this.profile.awakening.exclusive2DActionId, 3.2);
      }
    }

    return enabled
      ? `Thức tỉnh ${this.profile.awakening.title2D}! Chạm hoặc thử động tác độc quyền 2D nhé~`
      : `Trở lại dạng Chibi ${this.profile.name} rồi nè~`;
  }

  public playAction(actionId: ChibiActionId, durationSec = 2.4) {
    this.choreographer.play(actionId, durationSec);
    this.squashStretch.trigger(0.12);
    this.swaySpring.applyImpulse(2.2);
    this.headTiltSpring.applyImpulse(-2.6);
    this.crownSpring.applyImpulse(3.8);
  }

  public setAutoIdle(enabled: boolean) {
    this.choreographer.setAutoIdle(enabled);
  }

  public setFeedHover(active: boolean, normX = 0) {
    this.emotionManager.setMouthOpenForSnack(active ? 1 : 0);
    if (active) {
      this.targetPointerLookX = Math.max(-1, Math.min(1, normX));
      this.emotionManager.forceEmotion("surprised", 0.55);
    }
  }

  public playGiftReaction(
    affinity: "favorite" | "normal" | "disliked",
    isSpecialSsr = false
  ) {
    this.emotionManager.setMouthOpenForSnack(0);
    if (affinity === "disliked") {
      this.emotionManager.triggerInteraction("pinch_cheek");
      this.choreographer.play("dislike_grimace", 1.6);
      this.squashStretch.trigger(-0.18);
      this.swaySpring.applyImpulse(-3.4);
      this.headTiltSpring.applyImpulse(5.5);
      return;
    }

    this.emotionManager.triggerInteraction("give_snack");
    this.choreographer.play("eat_nom", affinity === "favorite" ? 2.2 : 1.8);
    this.squashStretch.trigger(0.22);
    this.swaySpring.applyImpulse(affinity === "favorite" ? 4.0 : 2.6);
    this.headTiltSpring.applyImpulse(-3.2);
    this.crownSpring.applyImpulse(4.8);

    if (affinity === "favorite" || isSpecialSsr) {
      this.particles.burst("hearts", 0, -175, isSpecialSsr ? 16 : 11);
    }
    if (isSpecialSsr) {
      this.particles.burst("stars", 0, -195, 16);
    }
  }

  public setWardrobe(next: EquippedWardrobe, playSparkle = true): string | null {
    const outfitChanged = next.outfitId !== this.wardrobe.outfitId;
    this.wardrobe = next;
    this.redrawAccessories();
    this.syncVisualLayers(this.emotionManager.getSnapshot().emotion, 0);

    if (playSparkle) {
      this.squashStretch.trigger(-0.22);
      this.swaySpring.applyImpulse(outfitChanged ? 3.8 : 2.2);
      this.crownSpring.applyImpulse(4.2);
      this.particles.burst("stars", 0, -140, 10);
    }

    if (outfitChanged) {
      const outfit = this.getActiveOutfit();
      return outfit?.reactionLine ?? null;
    }
    return null;
  }

  public forceEmotion(emotion: ChibiEmotion) {
    this.emotionManager.forceEmotion(emotion, 6);
    if (emotion === "happy") {
      this.squashStretch.trigger(-0.22);
      this.crownSpring.applyImpulse(4.0);
      this.particles.burst("hearts", 0, -180, 8);
    } else if (emotion === "surprised") {
      this.squashStretch.trigger(-0.26);
      this.crownSpring.applyImpulse(5.2);
    } else if (emotion === "pout") {
      this.squashStretch.trigger(0.14);
      this.swaySpring.applyImpulse(-3.0);
      this.headTiltSpring.applyImpulse(4.0);
    }
  }

  public triggerInteraction(
    interaction: InteractionType
  ): ReturnType<EmotionManager["triggerInteraction"]> {
    const rule = this.emotionManager.triggerInteraction(interaction);
    this.squashStretch.trigger(rule.squashIntensity);
    this.swaySpring.applyImpulse(rule.earImpulse * 0.42);
    this.headTiltSpring.applyImpulse(rule.earImpulse * 0.55);
    this.crownSpring.applyImpulse(rule.earImpulse * 0.85);

    if (rule.popup === "💕") {
      this.particles.burst("hearts", 0, -180, 7);
    } else if (rule.popup === "✨") {
      this.particles.burst("stars", 0, -165, 8);
    }
    return rule;
  }

  public classifyZone(localX: number, localY: number): PointerZone {
    const topBound = -this.targetDisplayHeight * 0.96;
    const headBottom = -this.targetDisplayHeight * 0.62;
    const cheekBottom = -this.targetDisplayHeight * 0.4;

    if (localY >= topBound && localY <= headBottom && Math.abs(localX) <= 84) {
      return "head";
    }
    if (localY > headBottom && localY <= cheekBottom && Math.abs(localX) <= 84) {
      return "cheek";
    }
    if (localY > cheekBottom && localY <= -6 && Math.abs(localX) <= 82) {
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
    this.targetPointerLookX = Math.max(-1, Math.min(1, localX / 160));

    if (this.isDragging) {
      const dx = stageX - this.lastPointerX;
      const targetX = Math.max(-130, Math.min(130, stageX - this.basePosX));
      const targetY = Math.max(-110, Math.min(28, stageY - this.basePosY));
      this.dragOffsetX += (targetX - this.dragOffsetX) * 0.55;
      this.dragOffsetY += (targetY - this.dragOffsetY) * 0.55;
      this.swaySpring.applyImpulse(-dx * 0.11);
      this.headTiltSpring.applyImpulse(-dx * 0.14);
      this.crownSpring.applyImpulse(-dx * 0.2);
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

  public resetPointerLook() {
    this.targetPointerLookX = 0;
  }

  public step(dtSeconds: number): EmotionSnapshot {
    const rawDt = Math.min(Math.max(dtSeconds, 0), 0.04);
    this.smoothedDt += (rawDt - this.smoothedDt) * 0.35;
    const dt = this.smoothedDt;
    this.elapsed += dt;

    const blendFast = 1 - Math.exp(-16 * dt);
    const blendMed = 1 - Math.exp(-10 * dt);

    const snapshot = this.emotionManager.step(dt);
    const { scaleX: sqX, scaleY: sqY } = this.squashStretch.step(dt);
    const { frame } = this.choreographer.step(dt, this.isDragging);

    if (frame.burstKind) {
      this.particles.burst(frame.burstKind, 0, -170, 9);
    }

    const effectiveEmotion = frame.suggestEmotion ?? snapshot.emotion;

    this.smoothedPointerLookX +=
      (this.targetPointerLookX - this.smoothedPointerLookX) * blendMed;
    this.smoothedActionOffsetX +=
      (frame.offsetX - this.smoothedActionOffsetX) * blendFast;
    this.smoothedActionOffsetY +=
      (frame.offsetY - this.smoothedActionOffsetY) * blendFast;
    this.smoothedActionScaleX +=
      (frame.scaleX - this.smoothedActionScaleX) * blendFast;
    this.smoothedActionScaleY +=
      (frame.scaleY - this.smoothedActionScaleY) * blendFast;
    this.smoothedSwayBoost +=
      (frame.swayBoost - this.smoothedSwayBoost) * blendMed;
    this.smoothedSkirtFlare +=
      (frame.skirtFlare - this.smoothedSkirtFlare) * blendMed;
    this.smoothedLeanX += (frame.leanX - this.smoothedLeanX) * blendMed;

    const breatheY = Math.sin(this.elapsed * 2.5) * 0.014;
    const breatheX = -breatheY * 0.6;
    const targetHop =
      !this.choreographer.getActiveAction() && effectiveEmotion === "happy"
        ? -Math.abs(Math.sin(this.elapsed * 7.2)) * 10
        : 0;
    const targetSlump = effectiveEmotion === "teary" ? 4 : 0;

    this.smoothedHop += (targetHop - this.smoothedHop) * blendFast;
    this.smoothedSlump += (targetSlump - this.smoothedSlump) * blendMed;

    if (!this.isDragging) {
      const returnBlend = 1 - Math.exp(-12 * dt);
      this.dragOffsetX += (0 - this.dragOffsetX) * returnBlend;
      this.dragOffsetY += (0 - this.dragOffsetY) * returnBlend;
    }

    const bodyTilt =
      effectiveEmotion === "shy"
        ? -0.025
        : effectiveEmotion === "pout"
          ? 0.03
          : effectiveEmotion === "sleepy"
            ? Math.sin(this.elapsed * 1.4) * 0.035
            : Math.sin(this.elapsed * 1.7) * 0.008;

    const headTiltTarget =
      (effectiveEmotion === "shy"
        ? -0.065
        : effectiveEmotion === "pout"
          ? 0.065
          : effectiveEmotion === "sleepy"
            ? Math.sin(this.elapsed * 1.3 + 0.5) * 0.04
            : Math.sin(this.elapsed * 1.9 + 0.4) * 0.02) +
      this.smoothedPointerLookX * 0.075 +
      frame.tiltRad * 0.8;

    const crownTarget =
      Math.sin(this.elapsed * 2.8 - 0.6) * 0.032 - headTiltTarget * 0.35;

    this.swaySpring.setTarget(bodyTilt + frame.tiltRad * 0.45);
    this.headTiltSpring.setTarget(headTiltTarget);
    this.crownSpring.setTarget(crownTarget);

    const bodyRot = this.swaySpring.step(dt);
    const headRot = this.headTiltSpring.step(dt);
    const crownRot = this.crownSpring.step(dt);

    this.characterGroup.position.set(
      this.dragOffsetX + this.smoothedActionOffsetX,
      this.dragOffsetY +
        this.smoothedActionOffsetY +
        this.smoothedHop +
        this.smoothedSlump
    );
    this.characterGroup.rotation = bodyRot;
    this.characterGroup.scale.set(
      sqX * this.smoothedActionScaleX * (1 + breatheX),
      sqY * this.smoothedActionScaleY * (1 + breatheY)
    );

    // Sync layered pivots (head tilts smoothly over neck + mouse-look parallax; ears bounce behind)
    const activeLayered = this.getActiveLayeredAssets();
    this.syncVisualLayers(effectiveEmotion, snapshot.blinkAmount);

    if (activeLayered) {
      const neckFromFootPx = (0.94 - activeLayered.neckPivotY) * this.targetDisplayHeight;
      const crownFromNeckPx =
        (activeLayered.neckPivotY - activeLayered.crownPivotY) *
        this.targetDisplayHeight;

      this.headContainer.position.set(
        this.smoothedPointerLookX * 4.5 + this.smoothedLeanX * 3.0,
        -neckFromFootPx - breatheY * 140
      );
      this.headContainer.rotation = headRot;
      const cheekScaleX = 1 + snapshot.cheekPuffAmount * 0.035;
      this.headContainer.scale.set(cheekScaleX, 1);

      this.headAccessoryOffset.position.set(0, neckFromFootPx);

      this.crownContainer.position.set(0, -crownFromNeckPx);
      this.crownContainer.rotation = crownRot;

      if (this.floatingPropSprite.visible) {
        this.floatingPropSprite.position.set(
          Math.cos(this.elapsed * 1.4) * 3.5,
          -Math.sin(this.elapsed * 2.2) * 7.5
        );
        this.floatingPropSprite.rotation = Math.sin(this.elapsed * 1.8) * 0.04;
      }
    } else {
      this.headContainer.visible = false;
      this.floatingPropSprite.visible = false;
    }

    if (this.awakenedForm) {
      this.backAuraGraphic.visible = true;
      this.backAuraGraphic.rotation = this.elapsed * 0.35;
      const auraPulse = 1 + Math.sin(this.elapsed * 2.2) * 0.045;
      this.backAuraGraphic.scale.set(auraPulse);
    } else {
      this.backAuraGraphic.visible = false;
    }

    const elevation = Math.max(
      0,
      -(this.dragOffsetY + this.smoothedActionOffsetY + this.smoothedHop)
    );
    const shadowRatio = Math.max(0.5, 1 - elevation / 210);
    this.shadow.scale.set(shadowRatio, shadowRatio);
    this.shadow.alpha = 0.22 * shadowRatio;

    // Deform body skirt/arms + head hair tips via MeshPlane
    this.deformLayerMesh(
      this.bodyLayer,
      breatheY,
      this.smoothedSwayBoost,
      this.smoothedSkirtFlare,
      this.smoothedLeanX + this.smoothedPointerLookX * 0.4,
      !activeLayered
    );
    if (activeLayered) {
      this.deformHeadMesh(
        this.headLayer,
        this.smoothedSwayBoost,
        this.smoothedLeanX + this.smoothedPointerLookX * 0.5
      );
      this.deformCrownMesh(this.crownLayer, this.smoothedSwayBoost);
    }

    if (snapshot.activePopup) {
      this.popupText.visible = true;
      this.popupText.text = snapshot.activePopup;
      const pulse =
        snapshot.activePopup === "💢"
          ? 1 + Math.sin(this.elapsed * 15) * 0.14
          : 1 + Math.sin(this.elapsed * 5) * 0.08;
      this.popupText.scale.set(pulse);
      this.popupText.position.set(
        78,
        -this.targetDisplayHeight * 0.72 - Math.sin(this.elapsed * 3.5) * 6
      );
    } else {
      this.popupText.visible = false;
    }

    this.particles.step(dt, true);
    return snapshot;
  }

  public destroy() {
    this.particles.destroy();
    this.container.destroy({ children: true });
  }

  private getActiveOutfit(): OutfitPreset | undefined {
    return (
      this.profile.outfits.find((o) => o.id === this.wardrobe.outfitId) ??
      this.profile.outfits[0]
    );
  }

  private getActiveLayeredAssets(): LayeredSpriteAssets | undefined {
    if (this.awakenedForm) {
      return this.profile.awakening.layered2D;
    }
    return this.getActiveOutfit()?.layered;
  }

  private updateLayerPlane(
    layer: MeshLayerState,
    url: string | undefined,
    pivotNormX: number,
    pivotNormY: number
  ) {
    if (!url) return;
    const tex = this.textureCache.get(url);
    if (!tex) return;

    const dimsChanged =
      tex.width !== layer.texWidth || tex.height !== layer.texHeight;

    if (layer.plane.texture !== tex) {
      layer.plane.texture = tex;
    }

    if (dimsChanged && tex.width > 0 && tex.height > 0) {
      layer.texWidth = tex.width;
      layer.texHeight = tex.height;
      const geometry = layer.plane.geometry as PlaneGeometry;
      geometry.width = tex.width;
      geometry.height = tex.height;
      geometry.verticesX = layer.verticesX;
      geometry.verticesY = layer.verticesY;
      geometry.build({});

      const { buffer } = layer.plane.geometry.getAttribute("aPosition");
      layer.restPositions = new Float32Array(buffer.data);
      layer.plane.pivot.set(tex.width * pivotNormX, tex.height * pivotNormY);
    }

    this.baseScale = this.targetDisplayHeight / Math.max(1, tex.height);
    layer.plane.scale.set(this.baseScale);
  }

  private syncVisualLayers(emotion: ChibiEmotion, blinkAmount: number) {
    const layered = this.getActiveLayeredAssets();
    const shouldBlink =
      blinkAmount > 0.58 &&
      (emotion === "neutral" || emotion === "shy" || emotion === "surprised");

    if (layered) {
      this.headContainer.visible = true;
      const headMap = layered.headSprites;
      const headKey: ChibiEmotion | "blink" =
        shouldBlink && headMap.blink ? "blink" : emotion;
      const headUrl =
        headMap[headKey] ?? headMap.neutral ?? Object.values(headMap)[0];

      this.updateLayerPlane(this.bodyLayer, layered.bodyUrl, 0.5, 0.94);
      this.updateLayerPlane(
        this.headLayer,
        headUrl,
        0.5,
        layered.neckPivotY
      );

      if (layered.crownUrl) {
        this.crownContainer.visible = true;
        this.updateLayerPlane(
          this.crownLayer,
          layered.crownUrl,
          0.5,
          layered.crownPivotY
        );
      } else {
        this.crownContainer.visible = false;
      }

      if (layered.floatingPropUrl) {
        const propTex = this.textureCache.get(layered.floatingPropUrl);
        if (propTex) {
          this.floatingPropSprite.visible = true;
          this.floatingPropSprite.texture = propTex;
          this.floatingPropSprite.pivot.set(
            propTex.width * 0.5,
            propTex.height * 0.94
          );
          this.floatingPropSprite.scale.set(
            this.targetDisplayHeight / Math.max(1, propTex.height)
          );
        } else {
          this.floatingPropSprite.visible = false;
        }
      } else {
        this.floatingPropSprite.visible = false;
      }
      return;
    }

    // Fallback: single-mesh mode when an outfit doesn't have sliced layers
    this.headContainer.visible = false;
    this.floatingPropSprite.visible = false;
    let url: string | undefined;
    if (this.awakenedForm && this.profile.awakening.sprite2D) {
      url = this.profile.awakening.sprite2D;
    } else {
      const outfit = this.getActiveOutfit();
      if (!outfit) return;
      const key: ChibiEmotion | "blink" =
        shouldBlink && outfit.sprites.blink ? "blink" : emotion;
      url =
        outfit.sprites[key] ??
        outfit.sprites.neutral ??
        Object.values(outfit.sprites)[0];
    }
    this.updateLayerPlane(this.bodyLayer, url, 0.5, 0.94);
  }

  private deformLayerMesh(
    layer: MeshLayerState,
    breath: number,
    swayBoost: number,
    skirtFlare: number,
    leanX: number,
    fullBodySingleMesh: boolean
  ) {
    if (layer.restPositions.length === 0 || layer.texWidth === 0) return;

    const { buffer } = layer.plane.geometry.getAttribute("aPosition");
    const data = buffer.data;
    const rest = layer.restPositions;
    const w = layer.texWidth;
    const h = layer.texHeight;
    const swaySpeed = this.awakenedForm ? 2.4 : 2.1;
    const baseAmp = (this.awakenedForm ? 8.5 : 6.0) * swayBoost;

    for (let i = 0; i < data.length; i += 2) {
      const rx = rest[i];
      const ry = rest[i + 1];
      const u = rx / w;
      const v = ry / h;

      const anchorWeight = Math.max(0, 1 - v / 0.88);
      const upperWeight = Math.pow(anchorWeight, 1.35);

      const wave =
        Math.sin(this.elapsed * swaySpeed - v * 3.6 + u * 0.8) *
        baseAmp *
        upperWeight;
      const pointerPull = fullBodySingleMesh ? leanX * 14 * upperWeight : leanX * 6 * upperWeight;

      const chestMask = Math.max(0, 1 - Math.abs(v - 0.58) / 0.2);
      const breathExpand = (u - 0.5) * breath * 220 * chestMask;
      const breathLift = -breath * 140 * anchorWeight;

      const skirtMask = Math.max(0, 1 - Math.abs(v - 0.64) / 0.16);
      const flareOffset = (u - 0.5) * skirtFlare * 48 * skirtMask;

      data[i] = rx + wave + pointerPull + breathExpand + flareOffset;
      data[i + 1] = ry + breathLift;
    }

    buffer.update();
  }

  private deformHeadMesh(
    layer: MeshLayerState,
    swayBoost: number,
    leanX: number
  ) {
    if (layer.restPositions.length === 0 || layer.texWidth === 0) return;
    const { buffer } = layer.plane.geometry.getAttribute("aPosition");
    const data = buffer.data;
    const rest = layer.restPositions;
    const w = layer.texWidth;
    const h = layer.texHeight;
    const amp = 3.2 * swayBoost;

    for (let i = 0; i < data.length; i += 2) {
      const rx = rest[i];
      const ry = rest[i + 1];
      const u = rx / w;
      const v = ry / h;
      // Hair side locks sway slightly outward while face center stays crisp
      const edgeWeight = Math.min(1, Math.abs(u - 0.5) * 2.2);
      const wave =
        Math.sin(this.elapsed * 2.4 - v * 4.2 + u * 1.4) * amp * edgeWeight;
      data[i] = rx + wave + leanX * 3.5;
      data[i + 1] = ry;
    }
    buffer.update();
  }

  private deformCrownMesh(layer: MeshLayerState, swayBoost: number) {
    if (layer.restPositions.length === 0 || layer.texWidth === 0) return;
    const { buffer } = layer.plane.geometry.getAttribute("aPosition");
    const data = buffer.data;
    const rest = layer.restPositions;
    const h = layer.texHeight;
    const amp = 4.2 * swayBoost;

    for (let i = 0; i < data.length; i += 2) {
      const rx = rest[i];
      const ry = rest[i + 1];
      const v = ry / h;
      const tipWeight = Math.max(0, 1 - v / 0.25);
      const wave = Math.sin(this.elapsed * 3.1 - v * 5.0) * amp * tipWeight;
      data[i] = rx + wave;
      data[i + 1] = ry;
    }
    buffer.update();
  }

  private drawShadow() {
    this.shadow.clear();
    this.shadow.ellipse(0, 0, 58, 12).fill({ color: 0x3c2a3e, alpha: 0.22 });
  }

  private drawAwakenedAura() {
    this.backAuraGraphic.clear();
    this.backAuraGraphic.position.set(0, -175);
    this.backAuraGraphic
      .circle(0, 0, 118)
      .stroke({ width: 2.5, color: 0xf9a8d4, alpha: 0.38 });
    this.backAuraGraphic
      .circle(0, 0, 134)
      .stroke({ width: 1.5, color: 0xc4b5fd, alpha: 0.3 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      this.backAuraGraphic
        .circle(Math.cos(a) * 126, Math.sin(a) * 126, 3.5)
        .fill({ color: 0xfef08a, alpha: 0.72 });
    }
    this.backAuraGraphic.visible = false;
  }

  private redrawAccessories() {
    this.headwearGraphic.clear();
    this.eyewearGraphic.clear();
    this.handheldGraphic.clear();
    this.backWingGraphic.clear();

    const pool = [...this.profile.accessories, ...UNIVERSAL_ACCESSORIES];
    const headwear = pool.find((a) => a.id === this.wardrobe.headwearId);
    const eyewear = pool.find((a) => a.id === this.wardrobe.eyewearId);
    const handheld = pool.find((a) => a.id === this.wardrobe.handheldId);

    if (headwear) {
      drawHeadwearGraphic(this.headwearGraphic, headwear);
    }
    if (eyewear) {
      drawEyewearGraphic(this.eyewearGraphic, eyewear);
    }
    if (handheld) {
      if (handheld.styleKey === "starlight-wings") {
        drawBackWingsGraphic(this.backWingGraphic);
      } else {
        drawHandheldGraphic(this.handheldGraphic, handheld);
      }
    }
  }
}
