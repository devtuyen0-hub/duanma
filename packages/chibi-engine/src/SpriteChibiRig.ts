import {
  UNIVERSAL_ACCESSORIES,
  type AccessoryPreset,
  type ChibiCharacterProfile,
  type ChibiEmotion,
  type EquippedWardrobe,
  type InteractionType,
  type OutfitPreset,
} from "@mochimate/shared";
import {
  Assets,
  Container,
  Graphics,
  MeshPlane,
  PlaneGeometry,
  Text,
  Texture,
} from "pixi.js";
import {
  ActionChoreographer,
  type ChibiActionId,
} from "./choreography/ActionChoreographer.js";
import { EmotionManager, type EmotionSnapshot } from "./emotion/EmotionManager.js";
import { InteractionDetector, type PointerZone } from "./emotion/InteractionDetector.js";
import { ParticleEmitter } from "./fx/ParticleEmitter.js";
import { SpringBone } from "./physics/SpringBone.js";
import { SquashStretch } from "./physics/SquashStretch.js";

/**
 * Animates artist-drawn transparent Chibi and Max-Level Awakened 2D PNGs at 60fps
 * using a deformable PixiJS MeshPlane (Live2D-style hair/skirt/ear sway),
 * ActionChoreographer (universal + exclusive moves), SpringBone, SquashStretch,
 * natural blinking, wearable accessories, and multi-zone pointer interactions.
 */
export class SpriteChibiRig {
  public readonly container = new Container();
  public readonly emotionManager: EmotionManager;
  public readonly interactionDetector = new InteractionDetector();
  public readonly choreographer = new ActionChoreographer();
  public readonly particles: ParticleEmitter;

  private readonly shadow = new Graphics();
  private readonly characterGroup = new Container();
  private meshPlane: MeshPlane;
  private restPositions: Float32Array = new Float32Array(0);
  private currentTexWidth = 0;
  private currentTexHeight = 0;

  private readonly backAccessoryLayer = new Container();
  private readonly backWingGraphic = new Graphics();
  private readonly accessoryLayer = new Container();
  private readonly headwearGraphic = new Graphics();
  private readonly eyewearGraphic = new Graphics();
  private readonly handheldGraphic = new Graphics();
  private readonly popupText = new Text({
    text: "",
    style: { fontSize: 30, fontWeight: "800" },
  });

  private readonly swaySpring = new SpringBone({
    stiffness: 140,
    damping: 11,
    maxAngle: 0.36,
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

    this.meshPlane = new MeshPlane({
      texture: Texture.EMPTY,
      verticesX: 16,
      verticesY: 22,
    });
    this.meshPlane.autoResize = false;

    this.popupText.anchor.set(0.5);

    this.backAccessoryLayer.addChild(this.backWingGraphic);
    this.accessoryLayer.addChild(
      this.handheldGraphic,
      this.eyewearGraphic,
      this.headwearGraphic
    );
    this.characterGroup.addChild(
      this.backAccessoryLayer,
      this.meshPlane,
      this.accessoryLayer,
      this.popupText
    );
    this.container.addChild(
      this.shadow,
      this.characterGroup,
      this.particles.container
    );

    this.drawShadow();
    this.redrawAccessories();
  }

  public async preloadAllTextures(): Promise<void> {
    const urls = new Set<string>();
    for (const outfit of this.profile.outfits) {
      for (const url of Object.values(outfit.sprites)) {
        if (url) urls.add(url);
      }
    }
    if (this.profile.awakening.sprite2D) {
      urls.add(this.profile.awakening.sprite2D);
    }

    await Promise.all(
      Array.from(urls).map(async (url) => {
        if (this.textureCache.has(url)) return;
        const tex = await Assets.load<Texture>(url);
        this.textureCache.set(url, tex);
      })
    );
    this.syncTexture("neutral", 0);
  }

  public setPosition(x: number, y: number, displayHeight = 310) {
    this.basePosX = x;
    this.basePosY = y;
    this.targetDisplayHeight = displayHeight;
    this.container.position.set(x, y);
    this.syncTexture(this.emotionManager.getSnapshot().emotion, 0);
  }

  public isAwakenedForm(): boolean {
    return this.awakenedForm;
  }

  public setAwakenedForm(enabled: boolean, playEffect = true): string {
    if (this.awakenedForm === enabled) {
      return enabled ? this.profile.awakening.bio2D : this.profile.bio;
    }
    this.awakenedForm = enabled;
    this.accessoryLayer.visible = !enabled;
    this.backAccessoryLayer.visible = !enabled;
    this.syncTexture(this.emotionManager.getSnapshot().emotion, 0);

    if (playEffect) {
      this.squashStretch.trigger(-0.26);
      this.swaySpring.applyImpulse(enabled ? 4.2 : -3.2);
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
    this.swaySpring.applyImpulse(2.4);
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
      this.swaySpring.applyImpulse(-3.6);
      return;
    }

    this.emotionManager.triggerInteraction("give_snack");
    this.choreographer.play("eat_nom", affinity === "favorite" ? 2.2 : 1.8);
    this.squashStretch.trigger(0.22);
    this.swaySpring.applyImpulse(affinity === "favorite" ? 4.4 : 2.8);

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
    this.syncTexture(this.emotionManager.getSnapshot().emotion, 0);

    if (playSparkle) {
      this.squashStretch.trigger(-0.22);
      this.swaySpring.applyImpulse(outfitChanged ? 3.8 : 2.2);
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
      this.particles.burst("hearts", 0, -180, 8);
    } else if (emotion === "surprised") {
      this.squashStretch.trigger(-0.26);
    } else if (emotion === "pout") {
      this.squashStretch.trigger(0.14);
      this.swaySpring.applyImpulse(-3.2);
    }
  }

  public triggerInteraction(
    interaction: InteractionType
  ): ReturnType<EmotionManager["triggerInteraction"]> {
    const rule = this.emotionManager.triggerInteraction(interaction);
    this.squashStretch.trigger(rule.squashIntensity);
    this.swaySpring.applyImpulse(rule.earImpulse * 0.45);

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
      this.swaySpring.applyImpulse(-dx * 0.12);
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
      // Keep dragOffsetX/Y intact so step() glides the character back smoothly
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

    // Frame-rate-independent smoothing for every motion parameter (zero 1-frame snaps)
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

    // Subtle organic breathing + smoothed emotion posture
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

    const baseTilt =
      effectiveEmotion === "shy"
        ? -0.045
        : effectiveEmotion === "pout"
          ? 0.05
          : effectiveEmotion === "sleepy"
            ? Math.sin(this.elapsed * 1.4) * 0.05
            : Math.sin(this.elapsed * 1.7) * 0.012;

    this.swaySpring.setTarget(baseTilt + frame.tiltRad);
    const rot = this.swaySpring.step(dt);

    this.characterGroup.position.set(
      this.dragOffsetX + this.smoothedActionOffsetX,
      this.dragOffsetY +
        this.smoothedActionOffsetY +
        this.smoothedHop +
        this.smoothedSlump
    );
    this.characterGroup.rotation = rot;
    this.characterGroup.scale.set(
      sqX * this.smoothedActionScaleX * (1 + breatheX),
      sqY * this.smoothedActionScaleY * (1 + breatheY)
    );

    // Shadow shrinks dynamically when jumping or lifted
    const elevation = Math.max(
      0,
      -(this.dragOffsetY + this.smoothedActionOffsetY + this.smoothedHop)
    );
    const shadowRatio = Math.max(0.5, 1 - elevation / 210);
    this.shadow.scale.set(shadowRatio, shadowRatio);
    this.shadow.alpha = 0.22 * shadowRatio;

    // Swap texture & apply Live2D-style MeshPlane soft deformation
    this.syncTexture(effectiveEmotion, snapshot.blinkAmount);
    this.deformMesh(
      breatheY,
      this.smoothedSwayBoost,
      this.smoothedSkirtFlare,
      this.smoothedLeanX + this.smoothedPointerLookX * 0.55
    );

    // Popup icon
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

  private syncTexture(emotion: ChibiEmotion, blinkAmount: number) {
    let url: string | undefined;

    if (this.awakenedForm && this.profile.awakening.sprite2D) {
      url = this.profile.awakening.sprite2D;
    } else {
      const outfit = this.getActiveOutfit();
      if (!outfit) return;
      const shouldBlink =
        blinkAmount > 0.58 &&
        (emotion === "neutral" || emotion === "shy" || emotion === "surprised") &&
        Boolean(outfit.sprites.blink);
      const key: ChibiEmotion | "blink" = shouldBlink ? "blink" : emotion;
      url =
        outfit.sprites[key] ??
        outfit.sprites.neutral ??
        Object.values(outfit.sprites)[0];
    }

    if (!url) return;
    const tex = this.textureCache.get(url);
    if (!tex) return;

    const dimsChanged =
      tex.width !== this.currentTexWidth || tex.height !== this.currentTexHeight;

    if (this.meshPlane.texture !== tex) {
      this.meshPlane.texture = tex;
    }

    if (dimsChanged && tex.width > 0 && tex.height > 0) {
      this.currentTexWidth = tex.width;
      this.currentTexHeight = tex.height;
      const geometry = this.meshPlane.geometry as PlaneGeometry;
      // Assign explicit dimensions before build() because PixiJS PlaneGeometry.build
      // keeps existing width/height (`0` from Texture.EMPTY) via `??` nullish coalescing.
      geometry.width = tex.width;
      geometry.height = tex.height;
      geometry.verticesX = 16;
      geometry.verticesY = 22;
      geometry.build({});

      const { buffer } = this.meshPlane.geometry.getAttribute("aPosition");
      this.restPositions = new Float32Array(buffer.data);
      this.meshPlane.pivot.set(tex.width * 0.5, tex.height * 0.94);
    }

    this.baseScale = this.targetDisplayHeight / Math.max(1, tex.height);
    this.meshPlane.scale.set(this.baseScale);
  }

  /**
   * Live2D-style vertex deformation on the character's MeshPlane:
   * - Anchors feet near v >= 0.88 on the shadow
   * - Sways ears, twin-tails, and upper hair smoothly like fabric in a breeze
   * - Flares skirt hem during spins/curtsies
   */
  private deformMesh(
    breath: number,
    swayBoost: number,
    skirtFlare: number,
    leanX: number
  ) {
    if (this.restPositions.length === 0 || this.currentTexWidth === 0) return;

    const { buffer } = this.meshPlane.geometry.getAttribute("aPosition");
    const data = buffer.data;
    const rest = this.restPositions;
    const w = this.currentTexWidth;
    const h = this.currentTexHeight;
    const swaySpeed = this.awakenedForm ? 2.4 : 2.1;
    const baseAmp = (this.awakenedForm ? 10 : 7.5) * swayBoost;

    for (let i = 0; i < data.length; i += 2) {
      const rx = rest[i];
      const ry = rest[i + 1];
      const u = rx / w; // 0..1 left-to-right
      const v = ry / h; // 0..1 top-to-bottom

      // Keep feet locked smoothly to ground shadow
      const anchorWeight = Math.max(0, 1 - v / 0.88);
      const upperWeight = Math.pow(anchorWeight, 1.35);

      // Traveling wave down hair, bunny ears, and upper torso
      const wave =
        Math.sin(this.elapsed * swaySpeed - v * 3.6 + u * 0.8) *
        baseAmp *
        upperWeight;
      const pointerPull = leanX * 14 * upperWeight;

      // Breathing expansion in chest/skirt region (v ~ 0.45..0.75)
      const chestMask = Math.max(0, 1 - Math.abs(v - 0.58) / 0.2);
      const breathExpand = (u - 0.5) * breath * 220 * chestMask;
      const breathLift = -breath * 150 * anchorWeight;

      // Flowing skirt flare during spins & curtsies (v ~ 0.52..0.76)
      const skirtMask = Math.max(0, 1 - Math.abs(v - 0.64) / 0.16);
      const flareOffset = (u - 0.5) * skirtFlare * 46 * skirtMask;

      data[i] = rx + wave + pointerPull + breathExpand + flareOffset;
      data[i + 1] = ry + breathLift;
    }

    buffer.update();
  }

  private drawShadow() {
    this.shadow.clear();
    this.shadow.ellipse(0, 0, 58, 12).fill({ color: 0x3c2a3e, alpha: 0.22 });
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
      this.drawHeadwear(this.headwearGraphic, headwear);
    }
    if (eyewear) {
      this.drawEyewear(this.eyewearGraphic, eyewear);
    }
    if (handheld) {
      if (handheld.styleKey === "starlight-wings") {
        this.drawBackWings(this.backWingGraphic);
      } else {
        this.drawHandheld(this.handheldGraphic, handheld);
      }
    }
  }

  private drawHeadwear(g: Graphics, item: AccessoryPreset) {
    const headTopY = -224;
    if (item.styleKey === "ribbon-beret") {
      g.ellipse(-10, headTopY + 12, 42, 18)
        .fill({ color: 0xf9a8d4 })
        .stroke({ width: 2.5, color: 0x4b344d });
      g.circle(-16, headTopY - 4, 5)
        .fill({ color: 0xffe4f0 })
        .stroke({ width: 2, color: 0x4b344d });
      g.poly([12, headTopY + 10, 26, headTopY + 2, 22, headTopY + 18])
        .fill({ color: 0xf43f97 })
        .stroke({ width: 1.8, color: 0x4b344d, join: "round" });
    } else if (item.styleKey === "cozy-headphones") {
      g.arc(0, headTopY + 58, 68, Math.PI * 1.12, Math.PI * 1.88)
        .stroke({ width: 6, color: 0xa78bfa, cap: "round" });
      for (const side of [-1, 1]) {
        g.roundRect(side * 66 - 9, headTopY + 52, 18, 32, 8)
          .fill({ color: 0xfff5fa })
          .stroke({ width: 2.4, color: 0x4b344d });
        g.poly([
          side * 58,
          headTopY + 26,
          side * 48,
          headTopY + 12,
          side * 40,
          headTopY + 30,
        ])
          .fill({ color: 0xff8ec4 })
          .stroke({ width: 2, color: 0x4b344d, join: "round" });
      }
    } else if (item.styleKey === "angel-halo") {
      g.ellipse(0, headTopY - 14, 34, 9).stroke({
        width: 4.5,
        color: 0xfde047,
      });
      g.ellipse(0, headTopY - 14, 34, 9).stroke({
        width: 1.5,
        color: 0xf59e0b,
      });
    } else if (item.styleKey === "mini-crown") {
      g.poly([
        -22,
        headTopY + 14,
        -18,
        headTopY - 8,
        -7,
        headTopY + 4,
        0,
        headTopY - 14,
        7,
        headTopY + 4,
        18,
        headTopY - 8,
        22,
        headTopY + 14,
      ])
        .fill({ color: 0xfacc15 })
        .stroke({ width: 2.2, color: 0x92400e, join: "round" });
      g.circle(0, headTopY - 2, 3).fill({ color: 0xf43f97 });
    }
  }

  private drawBackWings(g: Graphics) {
    const wy = -104;
    for (const side of [-1, 1]) {
      g.poly([
        side * 22,
        wy,
        side * 96,
        wy - 52,
        side * 86,
        wy - 10,
        side * 98,
        wy + 12,
        side * 72,
        wy + 30,
        side * 26,
        wy + 18,
      ])
        .fill({ color: 0xfef3ff, alpha: 0.92 })
        .stroke({ width: 2.4, color: 0xc084fc, join: "round" });
    }
  }

  private drawEyewear(g: Graphics, item: AccessoryPreset) {
    const eyeY = -148;
    if (item.styleKey === "round-glasses") {
      g.circle(-23, eyeY, 17).fill({ color: 0xffffff, alpha: 0.14 });
      g.circle(23, eyeY, 17).fill({ color: 0xffffff, alpha: 0.14 });
      g.circle(-23, eyeY, 17).stroke({ width: 2.6, color: 0xd9779b });
      g.circle(23, eyeY, 17).stroke({ width: 2.6, color: 0xd9779b });
      g.moveTo(-6, eyeY)
        .quadraticCurveTo(0, eyeY - 3, 6, eyeY)
        .stroke({ width: 2.4, color: 0xd9779b });
    } else if (item.styleKey === "star-sunglasses") {
      for (const cx of [-24, 24]) {
        g.poly([
          cx, eyeY - 17,
          cx + 5, eyeY - 5,
          cx + 17, eyeY - 4,
          cx + 8, eyeY + 5,
          cx + 11, eyeY + 17,
          cx, eyeY + 10,
          cx - 11, eyeY + 17,
          cx - 8, eyeY + 5,
          cx - 17, eyeY - 4,
          cx - 5, eyeY - 5,
        ]).fill({ color: 0xff8ec4, alpha: 0.48 });
        g.poly([
          cx, eyeY - 17,
          cx + 5, eyeY - 5,
          cx + 17, eyeY - 4,
          cx + 8, eyeY + 5,
          cx + 11, eyeY + 17,
          cx, eyeY + 10,
          cx - 11, eyeY + 17,
          cx - 8, eyeY + 5,
          cx - 17, eyeY - 4,
          cx - 5, eyeY - 5,
        ]).stroke({ width: 2.2, color: 0xf43f97, join: "round" });
      }
      g.moveTo(-6, eyeY - 2)
        .lineTo(6, eyeY - 2)
        .stroke({ width: 2.4, color: 0xf43f97 });
    }
  }

  private drawHandheld(g: Graphics, item: AccessoryPreset) {
    const hx = 56;
    const hy = -72;
    if (item.styleKey === "boba-cup") {
      g.poly([hx - 10, hy - 14, hx + 10, hy - 14, hx + 7, hy + 14, hx - 7, hy + 14]).fill({
        color: 0xffd1e6,
      });
      g.poly([hx - 10, hy - 14, hx + 10, hy - 14, hx + 7, hy + 14, hx - 7, hy + 14]).stroke({
        width: 2.2,
        color: 0x4b344d,
        join: "round",
      });
      g.ellipse(hx, hy - 14, 11, 3.5).fill({ color: 0xffffff });
      g.ellipse(hx, hy - 14, 11, 3.5).stroke({ width: 2, color: 0x4b344d });
      g.rect(hx - 1.5, hy - 26, 3, 12).fill({ color: 0xff63ac });
      for (const [px, py] of [
        [-3, 8],
        [2, 9],
        [0, 5],
        [4, 6],
      ]) {
        g.circle(hx + px, hy + py, 2).fill({ color: 0x4b344d });
      }
    } else if (item.styleKey === "strawberry-wand") {
      g.rect(hx - 2, hy - 16, 4, 34).fill({ color: 0xfff5fa });
      g.rect(hx - 2, hy - 16, 4, 34).stroke({ width: 2, color: 0x4b344d });
      g.poly([
        hx, hy - 32,
        hx + 4, hy - 22,
        hx + 14, hy - 22,
        hx + 6, hy - 16,
        hx + 9, hy - 6,
        hx, hy - 12,
        hx - 9, hy - 6,
        hx - 6, hy - 16,
        hx - 14, hy - 22,
        hx - 4, hy - 22,
      ]).fill({ color: 0xff7eb6 });
      g.poly([
        hx, hy - 32,
        hx + 4, hy - 22,
        hx + 14, hy - 22,
        hx + 6, hy - 16,
        hx + 9, hy - 6,
        hx, hy - 12,
        hx - 9, hy - 6,
        hx - 6, hy - 16,
        hx - 14, hy - 22,
        hx - 4, hy - 22,
      ]).stroke({ width: 2, color: 0x4b344d, join: "round" });
    }
  }
}
