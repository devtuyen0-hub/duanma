import type {
  AccessoryPreset,
  ChibiCharacterProfile,
  ChibiEmotion,
  EquippedWardrobe,
  InteractionType,
  OutfitPreset,
} from "@mochimate/shared";
import { Assets, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { EmotionManager, type EmotionSnapshot } from "./emotion/EmotionManager.js";
import { InteractionDetector, type PointerZone } from "./emotion/InteractionDetector.js";
import { ParticleEmitter } from "./fx/ParticleEmitter.js";
import { SpringBone } from "./physics/SpringBone.js";
import { SquashStretch } from "./physics/SquashStretch.js";

/**
 * Animates artist-drawn transparent multi-expression & multi-outfit Chibi PNGs
 * at 60fps with breathing, SpringBone sway, SquashStretch, natural blinking,
 * wearable accessories, and pointer zones (pet, pinch cheek, poke pout, drag).
 */
export class SpriteChibiRig {
  public readonly container = new Container();
  public readonly emotionManager: EmotionManager;
  public readonly interactionDetector = new InteractionDetector();
  public readonly particles: ParticleEmitter;

  private readonly shadow = new Graphics();
  private readonly characterGroup = new Container();
  private readonly sprite = new Sprite();
  private readonly accessoryLayer = new Container();
  private readonly eyewearGraphic = new Graphics();
  private readonly handheldGraphic = new Graphics();
  private readonly popupText = new Text({
    text: "",
    style: { fontSize: 30, fontWeight: "800" },
  });

  private readonly swaySpring = new SpringBone({
    stiffness: 140,
    damping: 11,
    maxAngle: 0.32,
  });
  private readonly squashStretch = new SquashStretch(240, 15);

  private readonly textureCache = new Map<string, Texture>();
  private profile: ChibiCharacterProfile;
  private wardrobe: EquippedWardrobe;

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

  constructor(
    profile: ChibiCharacterProfile,
    initialWardrobe?: EquippedWardrobe
  ) {
    this.profile = profile;
    this.wardrobe = initialWardrobe ?? {
      outfitId: profile.outfits[0]?.id ?? "",
      eyewearId: null,
      handheldId: null,
    };
    this.emotionManager = new EmotionManager(profile.trait);
    this.particles = new ParticleEmitter(profile.particlePreset, 0xff7eb6);

    this.sprite.anchor.set(0.5, 0.94);
    this.popupText.anchor.set(0.5);

    this.accessoryLayer.addChild(this.handheldGraphic, this.eyewearGraphic);
    this.characterGroup.addChild(
      this.sprite,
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
    // Foot anchor is localY = 0; top of bunny ears ~ -295
    if (localY >= -300 && localY <= -195 && Math.abs(localX) <= 78) {
      return "head";
    }
    if (localY > -195 && localY <= -122 && Math.abs(localX) <= 82) {
      return "cheek";
    }
    if (localY > -122 && localY <= -6 && Math.abs(localX) <= 74) {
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

    if (this.isDragging) {
      const dx = stageX - this.lastPointerX;
      this.dragOffsetX = Math.max(-130, Math.min(130, stageX - this.basePosX));
      this.dragOffsetY = Math.max(-110, Math.min(28, stageY - this.basePosY));
      this.swaySpring.applyImpulse(-dx * 0.16);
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

    // Subtle organic breathing + emotion posture
    const breatheY = Math.sin(this.elapsed * 2.5) * 0.015;
    const breatheX = -breatheY * 0.6;
    const happyHop =
      snapshot.emotion === "happy"
        ? -Math.abs(Math.sin(this.elapsed * 7.2)) * 12
        : 0;
    const tearySlump = snapshot.emotion === "teary" ? 4 : 0;

    if (!this.isDragging) {
      this.dragOffsetX += (0 - this.dragOffsetX) * Math.min(1, dt * 10);
      this.dragOffsetY += (0 - this.dragOffsetY) * Math.min(1, dt * 10);
    }

    const targetTilt =
      snapshot.emotion === "shy"
        ? -0.05
        : snapshot.emotion === "pout"
          ? 0.055
          : snapshot.emotion === "sleepy"
            ? Math.sin(this.elapsed * 1.4) * 0.055
            : Math.sin(this.elapsed * 1.7) * 0.015;
    this.swaySpring.setTarget(targetTilt);
    const rot = this.swaySpring.step(dt);

    this.characterGroup.position.set(
      this.dragOffsetX,
      this.dragOffsetY + happyHop + tearySlump
    );
    this.characterGroup.rotation = rot;
    this.characterGroup.scale.set(
      scaleX * (1 + breatheX),
      scaleY * (1 + breatheY)
    );

    // Shadow shrinks dynamically when jumping or lifted
    const elevation = Math.max(0, -(this.dragOffsetY + happyHop));
    const shadowRatio = Math.max(0.55, 1 - elevation / 200);
    this.shadow.scale.set(shadowRatio, shadowRatio);
    this.shadow.alpha = 0.22 * shadowRatio;

    // Swap sprite texture for active emotion or quick blink
    this.syncTexture(snapshot.emotion, snapshot.blinkAmount);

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
        -222 - Math.sin(this.elapsed * 3.5) * 6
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
    const outfit = this.getActiveOutfit();
    if (!outfit) return;

    const shouldBlink =
      blinkAmount > 0.58 &&
      (emotion === "neutral" || emotion === "shy" || emotion === "surprised") &&
      Boolean(outfit.sprites.blink);

    const key: ChibiEmotion | "blink" = shouldBlink ? "blink" : emotion;
    const url =
      outfit.sprites[key] ??
      outfit.sprites.neutral ??
      Object.values(outfit.sprites)[0];

    if (!url) return;
    const tex = this.textureCache.get(url);
    if (!tex) return;

    if (this.sprite.texture !== tex) {
      this.sprite.texture = tex;
    }
    this.baseScale = this.targetDisplayHeight / Math.max(1, tex.height);
    this.sprite.scale.set(this.baseScale);
  }

  private drawShadow() {
    this.shadow.clear();
    this.shadow.ellipse(0, 0, 56, 12).fill({ color: 0x3c2a3e, alpha: 0.22 });
  }

  private redrawAccessories() {
    this.eyewearGraphic.clear();
    this.handheldGraphic.clear();

    const eyewear = this.profile.accessories.find(
      (a) => a.id === this.wardrobe.eyewearId
    );
    const handheld = this.profile.accessories.find(
      (a) => a.id === this.wardrobe.handheldId
    );

    if (eyewear) {
      this.drawEyewear(this.eyewearGraphic, eyewear);
    }
    if (handheld) {
      this.drawHandheld(this.handheldGraphic, handheld);
    }
  }

  private drawEyewear(g: Graphics, item: AccessoryPreset) {
    // Aligned to Mochi Berry's eye band (~ y = -148 in 310px height rig)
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
    // Positioned right next to her left/right hand (~ x = 58, y = -74)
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
      // Lid & straw
      g.ellipse(hx, hy - 14, 11, 3.5).fill({ color: 0xffffff });
      g.ellipse(hx, hy - 14, 11, 3.5).stroke({ width: 2, color: 0x4b344d });
      g.rect(hx - 1.5, hy - 26, 3, 12).fill({ color: 0xff63ac });
      // Boba pearls inside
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
