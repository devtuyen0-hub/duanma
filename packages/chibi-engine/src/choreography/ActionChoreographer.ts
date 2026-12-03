import type { ChibiEmotion, ParticlePreset, UniversalActionId } from "@mochimate/shared";

export type ChibiActionId = UniversalActionId | string;

export interface ActionPoseFrame {
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
  tiltRad: number;
  swayBoost: number;
  skirtFlare: number;
  leanX: number;
  suggestEmotion: ChibiEmotion | null;
  burstKind: ParticlePreset | null;
}

const NEUTRAL_FRAME: ActionPoseFrame = {
  offsetX: 0,
  offsetY: 0,
  scaleX: 1,
  scaleY: 1,
  tiltRad: 0,
  swayBoost: 1,
  skirtFlare: 0,
  leanX: 0,
  suggestEmotion: null,
  burstKind: null,
};

/**
 * Computes frame-by-frame multi-keyframe animation poses and vertex-mesh
 * hints for universal actions and per-character exclusive signature moves.
 */
export class ActionChoreographer {
  private activeAction: ChibiActionId | null = null;
  private duration = 0;
  private elapsed = 0;
  private burstFired = false;
  private autoIdleEnabled = true;
  private autoIdleCooldown = 5.5;

  public setAutoIdle(enabled: boolean) {
    this.autoIdleEnabled = enabled;
  }

  public isAutoIdleEnabled(): boolean {
    return this.autoIdleEnabled;
  }

  public getActiveAction(): ChibiActionId | null {
    return this.activeAction;
  }

  public play(actionId: ChibiActionId, durationSec = 2.2) {
    this.activeAction = actionId;
    this.duration = Math.max(0.6, durationSec);
    this.elapsed = 0;
    this.burstFired = false;
  }

  public step(
    dtSeconds: number,
    isInteracting: boolean
  ): { frame: ActionPoseFrame; completedAction: ChibiActionId | null } {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);

    if (!this.activeAction) {
      if (this.autoIdleEnabled && !isInteracting) {
        this.autoIdleCooldown -= dt;
        if (this.autoIdleCooldown <= 0) {
          this.autoIdleCooldown = 6 + Math.random() * 5;
          const pool: UniversalActionId[] = [
            "wave_hello",
            "chill_sway",
            "peekaboo",
            "joy_dance",
            "stretch_yawn",
            "shy_fidget",
          ];
          const chosen = pool[Math.floor(Math.random() * pool.length)];
          this.play(chosen, chosen === "chill_sway" ? 2.8 : 2.0);
        }
      }
      return { frame: { ...NEUTRAL_FRAME }, completedAction: null };
    }

    this.elapsed += dt;
    const t = Math.min(1, this.elapsed / this.duration);
    const frame = this.sampleAction(this.activeAction, t);

    if (!this.burstFired && t >= 0.25 && frame.burstKind !== null) {
      this.burstFired = true;
    } else {
      frame.burstKind = null;
    }

    if (this.elapsed >= this.duration) {
      const done = this.activeAction;
      this.activeAction = null;
      this.autoIdleCooldown = 5.5 + Math.random() * 4;
      return { frame, completedAction: done };
    }

    return { frame, completedAction: null };
  }

  private sampleAction(actionId: ChibiActionId, t: number): ActionPoseFrame {
    const frame: ActionPoseFrame = { ...NEUTRAL_FRAME };

    switch (actionId) {
      case "wave_hello": {
        const wave = Math.sin(t * Math.PI * 4);
        const env = Math.sin(t * Math.PI);
        frame.tiltRad = wave * 0.1 * env;
        frame.offsetY = -Math.abs(Math.sin(t * Math.PI * 2)) * 12 * env;
        frame.scaleX = 1 + Math.sin(t * Math.PI * 4) * 0.04;
        frame.scaleY = 1 - Math.sin(t * Math.PI * 4) * 0.03;
        frame.swayBoost = 2.1;
        frame.suggestEmotion = "happy";
        frame.burstKind = "hearts";
        break;
      }
      case "joy_dance": {
        const beat = Math.sin(t * Math.PI * 6);
        const hop = Math.abs(Math.sin(t * Math.PI * 3));
        const env = Math.sin(t * Math.PI);
        frame.offsetX = beat * 16 * env;
        frame.offsetY = -hop * 18 * env;
        frame.tiltRad = beat * 0.09 * env;
        frame.scaleX = 1 + (1 - hop) * 0.07 * env;
        frame.scaleY = 1 - (1 - hop) * 0.06 * env;
        frame.skirtFlare = 0.7 * env;
        frame.swayBoost = 2.4;
        frame.suggestEmotion = "happy";
        frame.burstKind = "notes";
        break;
      }
      case "spin_sparkle": {
        // Smooth 360-degree turn illusion using cosine horizontal compression
        const spinScaleX = Math.cos(t * Math.PI * 2);
        const lift = Math.sin(t * Math.PI);
        frame.scaleX =
          Math.sign(spinScaleX || 1) * Math.max(0.14, Math.abs(spinScaleX));
        frame.scaleY = 1 + lift * 0.08;
        frame.offsetY = -lift * 22;
        frame.skirtFlare = lift * 1.1;
        frame.swayBoost = 2.5;
        frame.suggestEmotion = "happy";
        frame.burstKind = "stars";
        break;
      }
      case "peekaboo": {
        // Lean curiously sideways, duck slightly, then pop back up
        if (t < 0.45) {
          const p = Math.sin((t / 0.45) * Math.PI);
          frame.leanX = -1.2 * p;
          frame.tiltRad = -0.14 * p;
          frame.offsetY = 6 * p;
          frame.scaleY = 1 - 0.05 * p;
        } else {
          const p = Math.sin(((t - 0.45) / 0.55) * Math.PI);
          frame.leanX = 1.2 * p;
          frame.tiltRad = 0.14 * p;
          frame.offsetY = -10 * p;
          frame.suggestEmotion = "surprised";
          frame.burstKind = "stars";
        }
        frame.swayBoost = 1.8;
        break;
      }
      case "chill_sway": {
        const s = Math.sin(t * Math.PI * 2);
        const env = Math.sin(t * Math.PI);
        frame.leanX = s * 0.9 * env;
        frame.tiltRad = s * 0.07 * env;
        frame.offsetY = Math.sin(t * Math.PI * 4) * 5 * env;
        frame.swayBoost = 2.2;
        frame.suggestEmotion = "shy";
        break;
      }
      case "stretch_yawn": {
        const env = Math.sin(t * Math.PI);
        frame.scaleY = 1 + 0.085 * env;
        frame.scaleX = 1 - 0.05 * env;
        frame.offsetY = -10 * env;
        frame.tiltRad = Math.sin(t * Math.PI * 2) * 0.06 * env;
        frame.swayBoost = 1.4;
        frame.suggestEmotion = "sleepy";
        break;
      }
      case "shy_fidget": {
        const fidget = Math.sin(t * Math.PI * 6);
        const env = Math.sin(t * Math.PI);
        frame.leanX = fidget * 0.65 * env;
        frame.tiltRad = fidget * 0.05 * env;
        frame.offsetX = fidget * 5 * env;
        frame.scaleY = 1 - 0.03 * env;
        frame.swayBoost = 1.9;
        frame.suggestEmotion = "shy";
        frame.burstKind = t > 0.45 ? "hearts" : null;
        break;
      }
      case "cheer_jump": {
        const bounce = Math.abs(Math.sin(t * Math.PI * 2));
        const env = Math.sin(t * Math.PI);
        frame.offsetY = -42 * bounce;
        frame.scaleX = 1 - 0.08 * bounce + 0.08 * (1 - bounce) * env;
        frame.scaleY = 1 + 0.1 * bounce - 0.08 * (1 - bounce) * env;
        frame.skirtFlare = 0.95 * bounce;
        frame.swayBoost = 2.8;
        frame.suggestEmotion = "happy";
        frame.burstKind = "stars";
        break;
      }
      case "study_focus": {
        const nod = Math.sin(t * Math.PI * 4);
        const env = Math.sin(t * Math.PI);
        frame.offsetY = Math.max(0, nod) * 6 * env;
        frame.tiltRad = Math.sin(t * Math.PI * 2) * 0.035 * env;
        frame.leanX = Math.sin(t * Math.PI * 2) * 0.45 * env;
        frame.swayBoost = 1.5;
        frame.suggestEmotion = "neutral";
        frame.burstKind = t > 0.3 ? "notes" : null;
        break;
      }
      case "eat_nom": {
        const chew = Math.abs(Math.sin(t * Math.PI * 8));
        const env = Math.sin(t * Math.PI);
        frame.scaleX = 1 + chew * 0.07 * env;
        frame.scaleY = 1 - chew * 0.06 * env;
        frame.offsetY = -chew * 8 * env;
        frame.tiltRad = Math.sin(t * Math.PI * 4) * 0.055 * env;
        frame.swayBoost = 2.3;
        frame.suggestEmotion = "happy";
        frame.burstKind = "hearts";
        break;
      }
      case "dislike_grimace": {
        const shake = Math.sin(t * Math.PI * 8);
        const env = Math.sin(t * Math.PI);
        frame.offsetX = shake * 10 * env;
        frame.tiltRad = shake * 0.1 * env;
        frame.leanX = -0.8 * env;
        frame.swayBoost = 1.8;
        frame.suggestEmotion = "pout";
        break;
      }
      // Exclusive Signature Moves (Mochi Berry & Awakened 2D ultimate)
      case "berry_twirl": {
        const spin = Math.cos(t * Math.PI * 4);
        const env = Math.sin(t * Math.PI);
        frame.scaleX = Math.sign(spin || 1) * Math.max(0.18, Math.abs(spin));
        frame.offsetY = -env * 28;
        frame.skirtFlare = 1.35 * env;
        frame.swayBoost = 2.8;
        frame.suggestEmotion = "happy";
        frame.burstKind = "bubbles";
        break;
      }
      case "bunny_high_hop": {
        if (t < 0.22) {
          // Anticipation crouch
          const c = t / 0.22;
          frame.scaleX = 1 + 0.18 * c;
          frame.scaleY = 1 - 0.18 * c;
          frame.offsetY = 8 * c;
        } else if (t < 0.76) {
          // High airborne arc
          const airT = (t - 0.22) / 0.54;
          const arc = Math.sin(airT * Math.PI);
          frame.offsetY = -62 * arc;
          frame.scaleX = 1 - 0.1 * arc;
          frame.scaleY = 1 + 0.12 * arc;
          frame.tiltRad = Math.sin(airT * Math.PI * 2) * 0.08;
        } else {
          // Soft elastic landing
          const landT = (t - 0.76) / 0.24;
          const sq = Math.sin(landT * Math.PI);
          frame.scaleX = 1 + 0.18 * sq;
          frame.scaleY = 1 - 0.15 * sq;
        }
        frame.swayBoost = 3.0;
        frame.suggestEmotion = "happy";
        frame.burstKind = "hearts";
        break;
      }
      case "cafe_curtsy": {
        const env = Math.sin(t * Math.PI);
        frame.offsetY = 18 * env;
        frame.scaleY = 1 - 0.12 * env;
        frame.scaleX = 1 + 0.08 * env;
        frame.skirtFlare = 1.15 * env;
        frame.tiltRad = 0.06 * Math.sin(t * Math.PI * 2);
        frame.swayBoost = 1.8;
        frame.suggestEmotion = "shy";
        frame.burstKind = "hearts";
        break;
      }
      case "awakened_starlight_grace": {
        // Graceful 2D anime idol sway + flowing hair/dress breeze
        const wave = Math.sin(t * Math.PI * 2);
        const env = Math.sin(t * Math.PI);
        frame.leanX = wave * 1.15 * env;
        frame.tiltRad = wave * 0.055 * env;
        frame.offsetY = -Math.abs(Math.sin(t * Math.PI * 2)) * 10 * env;
        frame.skirtFlare = 1.1 * env;
        frame.swayBoost = 3.0;
        frame.suggestEmotion = "happy";
        frame.burstKind = "stars";
        break;
      }
      // Luna Noctis Exclusive Signature Moves (Arcana Club)
      case "starlight_cast": {
        const env = Math.sin(t * Math.PI);
        const pulse = Math.sin(t * Math.PI * 3);
        frame.offsetY = -26 * env;
        frame.leanX = -1.1 * Math.sin(t * Math.PI * 2);
        frame.tiltRad = -0.09 * env + pulse * 0.04;
        frame.skirtFlare = 0.85 * env;
        frame.swayBoost = 2.8;
        frame.suggestEmotion = "happy";
        frame.burstKind = "stars";
        break;
      }
      case "astrolabe_spin": {
        const spin = Math.cos(t * Math.PI * 2);
        const env = Math.sin(t * Math.PI);
        frame.scaleX = Math.sign(spin || 1) * Math.max(0.16, Math.abs(spin));
        frame.offsetY = -32 * env;
        frame.skirtFlare = 1.25 * env;
        frame.swayBoost = 2.9;
        frame.suggestEmotion = "surprised";
        frame.burstKind = "stars";
        break;
      }
      case "tsun_hmph": {
        const env = Math.sin(t * Math.PI);
        frame.leanX = 1.3 * env;
        frame.tiltRad = 0.14 * env;
        frame.offsetX = 12 * env;
        frame.scaleY = 1 - 0.04 * env;
        frame.swayBoost = 1.6;
        frame.suggestEmotion = t > 0.6 ? "shy" : "pout";
        frame.burstKind = t > 0.6 ? "hearts" : null;
        break;
      }
      case "awakened_eclipse_waltz": {
        const wave = Math.sin(t * Math.PI * 2);
        const env = Math.sin(t * Math.PI);
        frame.leanX = wave * 1.25 * env;
        frame.tiltRad = wave * 0.065 * env;
        frame.offsetY = -18 * env - Math.sin(t * Math.PI * 4) * 5 * env;
        frame.skirtFlare = 1.15 * env;
        frame.swayBoost = 3.2;
        frame.suggestEmotion = "shy";
        frame.burstKind = "stars";
        break;
      }
      default: {
        const env = Math.sin(t * Math.PI);
        frame.offsetY = -12 * env;
        frame.swayBoost = 2.0;
        break;
      }
    }

    return frame;
  }
}
