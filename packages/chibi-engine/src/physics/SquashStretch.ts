/**
 * Volume-preserving squash & stretch spring solver for jumps, drops, and pokes.
 */
export class SquashStretch {
  public scaleX = 1;
  public scaleY = 1;
  private deformation = 0;
  private velocity = 0;

  private readonly stiffness: number;
  private readonly damping: number;

  constructor(stiffness = 260, damping = 16) {
    this.stiffness = stiffness;
    this.damping = damping;
  }

  /**
   * Positive intensity squashes down (wider X, shorter Y);
   * Negative intensity stretches up (narrower X, taller Y).
   */
  public trigger(intensity: number) {
    const clamped = Math.max(-0.45, Math.min(0.45, intensity));
    this.deformation = clamped;
    this.velocity = 0;
    this.syncScales();
  }

  public addImpulse(velocity: number) {
    this.velocity += velocity;
  }

  public step(dtSeconds: number): { scaleX: number; scaleY: number } {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);
    const force = -this.stiffness * this.deformation - this.damping * this.velocity;
    this.velocity += force * dt;
    this.deformation += this.velocity * dt;
    this.deformation = Math.max(-0.45, Math.min(0.45, this.deformation));
    this.syncScales();
    return { scaleX: this.scaleX, scaleY: this.scaleY };
  }

  private syncScales() {
    this.scaleX = 1 + this.deformation;
    this.scaleY = 1 / Math.max(0.65, this.scaleX);
  }
}
