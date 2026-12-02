import type {
  ChibiEmotion,
  InteractionType,
  PersonalityTrait,
  PopupSymbol,
} from "@mochimate/shared";
import { resolvePersonalityReaction, type ReactionRule } from "./PersonalityMatrix.js";

export interface EmotionSnapshot {
  emotion: ChibiEmotion;
  joy: number;
  anger: number;
  sadness: number;
  shyness: number;
  cheekPuffAmount: number;
  blushIntensity: number;
  tearLevel: number;
  mouthOpenAmount: number;
  blinkAmount: number;
  activePopup: PopupSymbol | null;
  lastDialogue: string;
  lookTargetX: number;
  lookTargetY: number;
}

function clamp100(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

/**
 * Manages continuous mood axes, automatic natural blinking, eye micro-saccades,
 * cheek puffing/blushing, and smooth emotion transitions.
 */
export class EmotionManager {
  private trait: PersonalityTrait;
  private emotion: ChibiEmotion = "neutral";
  private manualOverride: ChibiEmotion | null = null;
  private overrideHoldSeconds = 0;

  private joy = 55;
  private anger = 0;
  private sadness = 0;
  private shyness = 10;

  private cheekPuffAmount = 0;
  private blushIntensity = 0.2;
  private tearLevel = 0;
  private mouthOpenAmount = 0;

  private blinkAmount = 0;
  private blinkTimer = 2.8;
  private blinkPhase = -1;

  private lookTargetX = 0;
  private lookTargetY = 0;
  private idleWanderTimer = 2.2;
  private idleTargetX = 0;
  private idleTargetY = 0;
  private hasExternalPointer = false;

  private activePopup: PopupSymbol | null = null;
  private popupTimer = 0;
  private lastDialogue = "Xin chào! Rất vui được gặp cậu~";

  constructor(trait: PersonalityTrait = "sweet") {
    this.trait = trait;
    if (trait === "sleepy") {
      this.emotion = "sleepy";
      this.activePopup = "Zzz";
    }
  }

  public setTrait(trait: PersonalityTrait) {
    this.trait = trait;
  }

  public setPointerLook(normX: number, normY: number, active: boolean) {
    this.hasExternalPointer = active;
    if (active) {
      this.lookTargetX = Math.max(-1, Math.min(1, normX));
      this.lookTargetY = Math.max(-1, Math.min(1, normY));
    }
  }

  public setMouthOpenForSnack(amount: number) {
    this.mouthOpenAmount = Math.max(0, Math.min(1, amount));
  }

  /**
   * Forces a specific emotion cleanly (used in Engine Lab preview & scripted sequences).
   */
  public forceEmotion(emotion: ChibiEmotion, holdSeconds = 5): void {
    this.manualOverride = emotion;
    this.overrideHoldSeconds = holdSeconds;
    this.emotion = emotion;

    if (emotion === "pout") {
      this.anger = 80;
      this.sadness = 0;
      this.activePopup = "💢";
      this.popupTimer = holdSeconds;
    } else if (emotion === "teary") {
      this.sadness = 80;
      this.anger = 0;
      this.activePopup = "💧";
      this.popupTimer = holdSeconds;
    } else if (emotion === "shy") {
      this.shyness = 85;
      this.activePopup = "💕";
      this.popupTimer = holdSeconds;
    } else if (emotion === "happy") {
      this.joy = 92;
      this.anger = 0;
      this.sadness = 0;
      this.activePopup = "✨";
      this.popupTimer = holdSeconds;
    } else if (emotion === "surprised") {
      this.activePopup = "❗";
      this.popupTimer = Math.min(2.2, holdSeconds);
    } else if (emotion === "sleepy") {
      this.activePopup = "Zzz";
      this.popupTimer = holdSeconds;
    } else {
      this.anger = 0;
      this.sadness = 0;
      this.shyness = 15;
      this.activePopup = null;
      this.popupTimer = 0;
    }
  }

  public triggerInteraction(interaction: InteractionType): ReactionRule {
    // If already pouting and user pokes the puffed cheek, resolve via poke_pout!
    const effectiveInteraction: InteractionType =
      interaction === "pinch_cheek" && this.emotion === "pout"
        ? "poke_pout"
        : interaction;

    const rule = resolvePersonalityReaction(this.trait, effectiveInteraction);

    this.joy = clamp100(this.joy + rule.joyDelta);
    this.anger = clamp100(this.anger + rule.angerDelta);
    this.sadness = clamp100(this.sadness + rule.sadnessDelta);
    this.shyness = clamp100(this.shyness + rule.shynessDelta);

    this.manualOverride = rule.emotion;
    this.overrideHoldSeconds =
      rule.emotion === "surprised" ? 1.2 : rule.emotion === "pout" ? 4.5 : 3.2;
    this.emotion = rule.emotion;
    this.lastDialogue = rule.dialogueHint;

    if (rule.popup) {
      this.activePopup = rule.popup;
      this.popupTimer = this.overrideHoldSeconds;
    } else {
      this.activePopup = null;
      this.popupTimer = 0;
    }

    return rule;
  }

  public step(dtSeconds: number): EmotionSnapshot {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);

    if (this.overrideHoldSeconds > 0) {
      this.overrideHoldSeconds -= dt;
      if (this.overrideHoldSeconds <= 0) {
        this.manualOverride = null;
      }
    }

    if (this.popupTimer > 0) {
      this.popupTimer -= dt;
      if (this.popupTimer <= 0) {
        this.activePopup = this.emotion === "sleepy" ? "Zzz" : null;
      }
    }

    // Gentle mood decay back toward baseline
    this.anger = moveToward(this.anger, 0, 5.5 * dt);
    this.sadness = moveToward(this.sadness, 0, 4.5 * dt);
    this.shyness = moveToward(this.shyness, 12, 6 * dt);
    this.joy = moveToward(this.joy, 55, 2.5 * dt);

    if (!this.manualOverride) {
      this.emotion = this.deriveEmotion();
    }

    // Smooth visual targets
    const targetPuff = this.emotion === "pout" ? 1 : 0;
    const targetBlush =
      this.emotion === "shy"
        ? 1
        : this.emotion === "happy"
          ? 0.65
          : this.emotion === "pout"
            ? 0.55
            : this.emotion === "teary"
              ? 0.1
              : 0.22;
    const targetTear = this.emotion === "teary" ? 1 : 0;

    this.cheekPuffAmount = moveToward(this.cheekPuffAmount, targetPuff, 5.5 * dt);
    this.blushIntensity = moveToward(this.blushIntensity, targetBlush, 4 * dt);
    this.tearLevel = moveToward(this.tearLevel, targetTear, 4.5 * dt);

    // Natural randomized blink every 2.2 - 5.0 seconds
    this.stepBlink(dt);

    // Gentle eye micro-saccades when mouse isn't actively tracked
    if (!this.hasExternalPointer) {
      this.idleWanderTimer -= dt;
      if (this.idleWanderTimer <= 0) {
        this.idleWanderTimer = 1.8 + Math.random() * 2.2;
        this.idleTargetX = (Math.random() - 0.5) * 0.45;
        this.idleTargetY = (Math.random() - 0.5) * 0.28;
      }
      this.lookTargetX = moveToward(this.lookTargetX, this.idleTargetX, 1.8 * dt);
      this.lookTargetY = moveToward(this.lookTargetY, this.idleTargetY, 1.8 * dt);
    }

    return this.getSnapshot();
  }

  public getSnapshot(): EmotionSnapshot {
    return {
      emotion: this.emotion,
      joy: this.joy,
      anger: this.anger,
      sadness: this.sadness,
      shyness: this.shyness,
      cheekPuffAmount: this.cheekPuffAmount,
      blushIntensity: this.blushIntensity,
      tearLevel: this.tearLevel,
      mouthOpenAmount: this.mouthOpenAmount,
      blinkAmount: this.blinkAmount,
      activePopup: this.activePopup,
      lastDialogue: this.lastDialogue,
      lookTargetX: this.lookTargetX,
      lookTargetY: this.lookTargetY,
    };
  }

  private deriveEmotion(): ChibiEmotion {
    if (this.anger >= 45) return "pout";
    if (this.sadness >= 45) return "teary";
    if (this.shyness >= 50) return "shy";
    if (this.joy >= 75) return "happy";
    if (this.trait === "sleepy" && this.joy < 70) return "sleepy";
    return "neutral";
  }

  private stepBlink(dt: number) {
    if (this.blinkPhase >= 0) {
      this.blinkPhase += dt / 0.14;
      if (this.blinkPhase >= 1) {
        this.blinkPhase = -1;
        this.blinkAmount = 0;
        this.blinkTimer = 2.2 + Math.random() * 2.8;
      } else {
        // Triangle wave 0 -> 1 -> 0
        this.blinkAmount =
          this.blinkPhase < 0.5
            ? this.blinkPhase * 2
            : (1 - this.blinkPhase) * 2;
      }
      return;
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkPhase = 0;
    }
  }
}
