import type { ChibiEmotion, PersonalityTrait } from "@mochimate/shared";
import { SquashStretch } from "../physics/SquashStretch.js";

export type ShimejiState =
  | "idle"
  | "walk"
  | "sit"
  | "sleep"
  | "climb"
  | "fall"
  | "drag"
  | "happy";

export interface ShimejiBounds {
  width: number;
  height: number;
  floorY?: number;
  petHalfWidth?: number;
  petHeight?: number;
}

export interface ShimejiSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: ShimejiState;
  emotion: ChibiEmotion;
  tiltRad: number;
  scaleX: number;
  scaleY: number;
  bobY: number;
  popupText: string | null;
}

const GRAVITY = 1350;
const WALK_SPEED = 78;
const CLIMB_SPEED = 56;

/**
 * Autonomous Shimeji physics & behavior state machine shared by the native
 * Electron desktop overlay (`apps/desktop`) and the web playground (`/shimeji`).
 */
export class ShimejiPetAgent {
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public facing: 1 | -1 = 1;
  public state: ShimejiState = "walk";

  private readonly trait: PersonalityTrait;
  private readonly squash = new SquashStretch(240, 15);
  private bounds: Required<ShimejiBounds>;

  private elapsed = 0;
  private stateTimer = 2.6;
  private climbSide: "left" | "right" = "left";
  private emotion: ChibiEmotion = "neutral";
  private tiltRad = 0;
  private bobY = 0;
  private popupText: string | null = null;
  private popupTimer = 0;
  private socialCooldown = 4.0;

  private pointerHoldOffsetX = 0;
  private pointerHoldOffsetY = 0;
  private lastDragX = 0;
  private lastDragY = 0;
  private dragVelX = 0;
  private dragVelY = 0;

  constructor(
    trait: PersonalityTrait = "sweet",
    bounds: ShimejiBounds = { width: 1280, height: 720 },
    initialX?: number,
    initialY?: number
  ) {
    this.trait = trait;
    this.bounds = {
      width: Math.max(320, bounds.width),
      height: Math.max(240, bounds.height),
      floorY: bounds.floorY ?? bounds.height,
      petHalfWidth: bounds.petHalfWidth ?? 68,
      petHeight: bounds.petHeight ?? 156,
    };
    this.x = initialX ?? this.bounds.width * 0.5;
    this.y = initialY ?? this.bounds.floorY;
  }

  public setBounds(bounds: ShimejiBounds) {
    const prevFloor = this.bounds.floorY;
    this.bounds = {
      width: Math.max(320, bounds.width),
      height: Math.max(240, bounds.height),
      floorY: bounds.floorY ?? bounds.height,
      petHalfWidth: bounds.petHalfWidth ?? this.bounds.petHalfWidth,
      petHeight: bounds.petHeight ?? this.bounds.petHeight,
    };
    this.x = this.clampX(this.x);
    if (this.state !== "drag" && this.state !== "climb") {
      if (Math.abs(this.y - prevFloor) < 4 || this.y > this.bounds.floorY) {
        this.y = this.bounds.floorY;
      }
    }
  }

  public startDrag(pointerX: number, pointerY: number) {
    this.state = "drag";
    this.pointerHoldOffsetX = this.x - pointerX;
    this.pointerHoldOffsetY = this.y - pointerY;
    this.lastDragX = pointerX;
    this.lastDragY = pointerY;
    this.dragVelX = 0;
    this.dragVelY = 0;
    this.vx = 0;
    this.vy = 0;
    this.emotion = "surprised";
    this.popupText = "❗";
    this.popupTimer = 1.2;
    this.squash.trigger(-0.22);
  }

  public moveDrag(pointerX: number, pointerY: number, dtSeconds: number) {
    if (this.state !== "drag") return;
    const dt = Math.max(0.004, Math.min(0.05, dtSeconds));
    const dx = pointerX - this.lastDragX;
    const dy = pointerY - this.lastDragY;
    this.lastDragX = pointerX;
    this.lastDragY = pointerY;

    const instVx = dx / dt;
    const instVy = dy / dt;
    this.dragVelX += (instVx - this.dragVelX) * 0.45;
    this.dragVelY += (instVy - this.dragVelY) * 0.45;

    this.x = this.clampX(pointerX + this.pointerHoldOffsetX);
    this.y = Math.max(
      this.bounds.petHeight * 0.65,
      Math.min(this.bounds.floorY, pointerY + this.pointerHoldOffsetY)
    );
    this.facing = dx > 1 ? 1 : dx < -1 ? -1 : this.facing;
  }

  public releaseDrag() {
    if (this.state !== "drag") return;
    this.vx = Math.max(-980, Math.min(980, this.dragVelX));
    this.vy = Math.max(-950, Math.min(720, this.dragVelY));
    if (this.y < this.bounds.floorY - 2 || Math.abs(this.vy) > 40) {
      this.state = "fall";
      this.emotion = "surprised";
    } else {
      this.y = this.bounds.floorY;
      this.vx *= 0.25;
      this.vy = 0;
      this.enterState("idle", 1.8);
    }
  }

  public showPopup(text: string, durationSec = 2.4) {
    this.popupText = text;
    this.popupTimer = durationSec;
  }

  /**
   * Lets two walking/idle Shimejis notice each other when crossing paths,
   * turn to face one another, and exchange a cute greeting or reaction.
   */
  public stepSocialAwareness(
    peers: readonly { agent: ShimejiPetAgent; name: string }[],
    dtSeconds: number
  ) {
    this.socialCooldown = Math.max(0, this.socialCooldown - dtSeconds);
    if (this.socialCooldown > 0) return;
    if (this.state !== "walk" && this.state !== "idle") return;

    for (const peer of peers) {
      if (peer.agent === this) continue;
      if (peer.agent.state !== "walk" && peer.agent.state !== "idle") continue;
      const dx = peer.agent.x - this.x;
      const dy = Math.abs(peer.agent.y - this.y);
      if (Math.abs(dx) < 86 && dy < 40) {
        this.socialCooldown = 14 + Math.random() * 6;
        peer.agent.socialCooldown = 14 + Math.random() * 6;

        this.facing = dx >= 0 ? 1 : -1;
        peer.agent.facing = dx >= 0 ? -1 : 1;

        this.enterState("happy", 2.1);
        this.emotion = this.trait === "tsundere" ? "shy" : "happy";
        this.showPopup(
          this.trait === "tsundere"
            ? `Hừm, chào ${peer.name}~`
            : `Chào ${peer.name}! 💕`,
          2.6
        );
        this.squash.trigger(-0.2);

        peer.agent.enterState("happy", 2.1);
        peer.agent.emotion =
          peer.agent.trait === "tsundere" ? "shy" : "happy";
        peer.agent.showPopup(
          peer.agent.trait === "tsundere" ? "✨ Đừng cản đường ta~" : "Hi hi~ ✨",
          2.6
        );
        peer.agent.squash.trigger(-0.2);
        return;
      }
    }
  }

  public triggerPet(customMessage?: string) {
    if (this.state === "drag" || this.state === "fall") return;
    this.enterState("happy", 2.2);
    this.emotion = this.trait === "tsundere" ? "shy" : "happy";
    this.popupText =
      customMessage ?? (this.trait === "tsundere" ? "✨ Hừm!" : "💕 Thích quá~");
    this.popupTimer = 2.4;
    this.squash.trigger(-0.24);
  }

  public triggerNap() {
    if (this.state === "drag" || this.state === "fall") return;
    this.y = this.bounds.floorY;
    this.enterState("sleep", 5.5);
  }

  public commandAction(nextState: "walk" | "sit" | "sleep" | "happy" | "climb") {
    if (nextState === "climb") {
      this.climbSide = this.x < this.bounds.width * 0.5 ? "left" : "right";
      this.x =
        this.climbSide === "left"
          ? this.bounds.petHalfWidth
          : this.bounds.width - this.bounds.petHalfWidth;
      this.facing = this.climbSide === "left" ? 1 : -1;
      this.enterState("climb", 3.6);
      return;
    }
    this.y = this.bounds.floorY;
    this.enterState(nextState, nextState === "sleep" ? 5.5 : 3.2);
  }

  public step(dtSeconds: number): ShimejiSnapshot {
    const dt = Math.max(0, Math.min(0.05, dtSeconds));
    this.elapsed += dt;

    if (this.popupTimer > 0) {
      this.popupTimer -= dt;
      if (this.popupTimer <= 0) this.popupText = null;
    }

    const { scaleX: sqX, scaleY: sqY } = this.squash.step(dt);

    switch (this.state) {
      case "drag": {
        const dangle = Math.max(-0.38, Math.min(0.38, -this.dragVelX / 1500));
        this.tiltRad += (dangle - this.tiltRad) * (1 - Math.exp(-14 * dt));
        this.bobY = Math.sin(this.elapsed * 9) * 2.5;
        break;
      }
      case "fall": {
        this.vy += GRAVITY * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= Math.pow(0.985, dt * 60);

        const minX = this.bounds.petHalfWidth;
        const maxX = this.bounds.width - this.bounds.petHalfWidth;

        if (this.x <= minX) {
          this.x = minX;
          if (Math.abs(this.vx) > 210 && Math.random() < 0.35) {
            this.climbSide = "left";
            this.facing = 1;
            this.enterState("climb", 3.0);
            break;
          }
          this.vx = Math.abs(this.vx) * 0.58;
          this.facing = 1;
        } else if (this.x >= maxX) {
          this.x = maxX;
          if (Math.abs(this.vx) > 210 && Math.random() < 0.35) {
            this.climbSide = "right";
            this.facing = -1;
            this.enterState("climb", 3.0);
            break;
          }
          this.vx = -Math.abs(this.vx) * 0.58;
          this.facing = -1;
        }

        const minY = this.bounds.petHeight * 0.6;
        if (this.y < minY) {
          this.y = minY;
          this.vy = Math.abs(this.vy) * 0.45;
        }

        if (this.y >= this.bounds.floorY) {
          this.y = this.bounds.floorY;
          if (this.vy > 280) {
            this.vy = -this.vy * 0.36;
            this.vx *= 0.68;
            this.squash.trigger(0.28);
          } else {
            this.vx = 0;
            this.vy = 0;
            this.squash.trigger(0.22);
            this.enterState("idle", 1.8);
          }
        }
        this.tiltRad = Math.max(-0.28, Math.min(0.28, this.vx / 1400));
        this.bobY = 0;
        break;
      }
      case "walk": {
        this.x += this.facing * WALK_SPEED * dt;
        const minX = this.bounds.petHalfWidth;
        const maxX = this.bounds.width - this.bounds.petHalfWidth;
        if (this.x <= minX) {
          this.x = minX;
          if (Math.random() < 0.32) {
            this.climbSide = "left";
            this.facing = 1;
            this.enterState("climb", 3.2);
            break;
          }
          this.facing = 1;
        } else if (this.x >= maxX) {
          this.x = maxX;
          if (Math.random() < 0.32) {
            this.climbSide = "right";
            this.facing = -1;
            this.enterState("climb", 3.2);
            break;
          }
          this.facing = -1;
        }
        this.bobY = -Math.abs(Math.sin(this.elapsed * 8.5)) * 7;
        this.tiltRad = Math.sin(this.elapsed * 8.5) * 0.045;
        this.stepStateTimer(dt);
        break;
      }
      case "climb": {
        this.y -= CLIMB_SPEED * dt;
        this.x =
          this.climbSide === "left"
            ? this.bounds.petHalfWidth
            : this.bounds.width - this.bounds.petHalfWidth;
        this.bobY = Math.sin(this.elapsed * 9) * 3;
        this.tiltRad = this.climbSide === "left" ? 0.14 : -0.14;
        const topLimit = Math.max(
          this.bounds.petHeight + 18,
          this.bounds.floorY * 0.25
        );
        if (this.y <= topLimit) {
          this.vx = this.climbSide === "left" ? 130 : -130;
          this.vy = -120;
          this.facing = this.climbSide === "left" ? 1 : -1;
          this.enterState("fall", 2.0);
          break;
        }
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          this.vx = this.climbSide === "left" ? 110 : -110;
          this.vy = -80;
          this.enterState("fall", 2.0);
        }
        break;
      }
      case "sit": {
        this.bobY = 6 + Math.sin(this.elapsed * 2.2) * 1.5;
        this.tiltRad = Math.sin(this.elapsed * 1.6) * 0.035;
        this.stepStateTimer(dt);
        break;
      }
      case "sleep": {
        this.bobY = 6 + Math.sin(this.elapsed * 1.5) * 1.8;
        this.tiltRad = 0.06 * this.facing + Math.sin(this.elapsed * 1.5) * 0.025;
        if (!this.popupText && Math.sin(this.elapsed * 2) > 0.7) {
          this.popupText = "Zzz";
          this.popupTimer = 1.4;
        }
        this.stepStateTimer(dt);
        break;
      }
      case "happy": {
        this.bobY = -Math.abs(Math.sin(this.elapsed * 10)) * 18;
        this.tiltRad = Math.sin(this.elapsed * 6) * 0.08;
        this.stepStateTimer(dt);
        break;
      }
      case "idle":
      default: {
        this.bobY = Math.sin(this.elapsed * 2.4) * 1.5;
        this.tiltRad = Math.sin(this.elapsed * 1.7) * 0.018;
        this.stepStateTimer(dt);
        break;
      }
    }

    return {
      x: this.x,
      y: this.y,
      vx: this.vx,
      vy: this.vy,
      facing: this.facing,
      state: this.state,
      emotion: this.emotion,
      tiltRad: this.tiltRad,
      scaleX: sqX,
      scaleY: sqY,
      bobY: this.bobY,
      popupText: this.popupText,
    };
  }

  private stepStateTimer(dt: number) {
    this.stateTimer -= dt;
    if (this.stateTimer > 0) return;

    const r = Math.random();
    if (r < 0.45) {
      this.facing = Math.random() < 0.5 ? -1 : 1;
      this.enterState("walk", 2.8 + Math.random() * 3.4);
    } else if (r < 0.68) {
      this.enterState("sit", 2.5 + Math.random() * 2.5);
    } else if (r < 0.82) {
      this.enterState("sleep", 3.5 + Math.random() * 3.0);
    } else {
      this.enterState("idle", 1.8 + Math.random() * 2.0);
    }
  }

  private enterState(next: ShimejiState, durationSec: number) {
    this.state = next;
    this.stateTimer = durationSec;
    if (next === "sleep") {
      this.emotion = "sleepy";
      this.popupText = "Zzz";
      this.popupTimer = 1.6;
    } else if (next === "sit") {
      this.emotion = this.trait === "tsundere" ? "shy" : "neutral";
    } else if (next === "happy") {
      this.emotion = "happy";
    } else if (next === "climb") {
      this.emotion = "surprised";
    } else if (next === "walk" || next === "idle") {
      this.emotion = "neutral";
    }
  }

  private clampX(x: number): number {
    const hw = this.bounds.petHalfWidth;
    return Math.max(hw, Math.min(this.bounds.width - hw, x));
  }
}
