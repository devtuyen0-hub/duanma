export interface SpringBoneOptions {
  stiffness?: number;
  damping?: number;
  mass?: number;
  maxAngle?: number;
}

/**
 * Damped spring oscillator for secondary motion (ears, hair locks, ribbons, hats).
 */
export class SpringBone {
  public angle = 0;
  public velocity = 0;
  private targetAngle = 0;

  private readonly stiffness: number;
  private readonly damping: number;
  private readonly mass: number;
  private readonly maxAngle: number;

  constructor(options: SpringBoneOptions = {}) {
    this.stiffness = options.stiffness ?? 150;
    this.damping = options.damping ?? 14;
    this.mass = options.mass ?? 1;
    this.maxAngle = options.maxAngle ?? 0.65;
  }

  public setTarget(angle: number) {
    this.targetAngle = Math.max(-this.maxAngle, Math.min(this.maxAngle, angle));
  }

  public applyImpulse(impulseVelocity: number) {
    this.velocity += impulseVelocity;
  }

  public step(dtSeconds: number): number {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
    const displacement = this.angle - this.targetAngle;
    const springForce = -this.stiffness * displacement;
    const dampingForce = -this.damping * this.velocity;
    const acceleration = (springForce + dampingForce) / this.mass;

    this.velocity += acceleration * dt;
    this.angle += this.velocity * dt;

    if (this.angle > this.maxAngle) {
      this.angle = this.maxAngle;
      this.velocity *= -0.3;
    } else if (this.angle < -this.maxAngle) {
      this.angle = -this.maxAngle;
      this.velocity *= -0.3;
    }

    return this.angle;
  }
}
