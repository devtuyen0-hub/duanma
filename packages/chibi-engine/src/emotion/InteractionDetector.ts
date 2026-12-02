export type PointerZone = "head" | "cheek" | "body" | "none";

/**
 * Distinguishes gentle head petting from quick cheek pinching/poking or lifting.
 */
export class InteractionDetector {
  private lastPetTimestamp = 0;
  private petStrokeDistance = 0;
  private isPinchHeld = false;
  private pinchHoldStart = 0;

  public recordHeadStroke(deltaX: number, deltaY: number, nowMs: number): boolean {
    this.petStrokeDistance += Math.hypot(deltaX, deltaY);
    if (this.petStrokeDistance >= 26 && nowMs - this.lastPetTimestamp >= 420) {
      this.petStrokeDistance = 0;
      this.lastPetTimestamp = nowMs;
      return true;
    }
    return false;
  }

  public startCheekTouch(nowMs: number) {
    this.isPinchHeld = true;
    this.pinchHoldStart = nowMs;
  }

  public endCheekTouch(nowMs: number): "pinch_cheek" | "none" {
    if (!this.isPinchHeld) return "none";
    this.isPinchHeld = false;
    // Both quick poke and pinch register cleanly within 2.5s
    if (nowMs - this.pinchHoldStart <= 2500) {
      return "pinch_cheek";
    }
    return "none";
  }

  public reset() {
    this.petStrokeDistance = 0;
    this.isPinchHeld = false;
  }
}
