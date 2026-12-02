import type { ParticlePreset } from "@mochimate/shared";
import { Container, Graphics } from "pixi.js";

interface Particle {
  graphic: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  spin: number;
}

/**
 * Lightweight GPU particle system for ambient aura and interaction bursts.
 */
export class ParticleEmitter {
  public readonly container = new Container();
  private readonly particles: Particle[] = [];
  private preset: ParticlePreset;
  private accentColor: number;
  private ambientTimer = 0;

  constructor(preset: ParticlePreset, accentColor = 0xff7eb6) {
    this.preset = preset;
    this.accentColor = accentColor;
  }

  public setConfig(preset: ParticlePreset, accentColor: number) {
    this.preset = preset;
    this.accentColor = accentColor;
  }

  public burst(kind: ParticlePreset, x: number, y: number, count = 6) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 36 + Math.random() * 44;
      this.spawn(kind, x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 35, 0.85);
    }
  }

  public step(dtSeconds: number, allowAmbient = true) {
    const dt = Math.min(Math.max(dtSeconds, 0), 0.05);

    if (allowAmbient) {
      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0 && this.particles.length < 18) {
        this.ambientTimer = 0.65 + Math.random() * 0.7;
        const x = (Math.random() - 0.5) * 140;
        const y = 35 + (Math.random() - 0.5) * 80;
        this.spawn(
          this.preset,
          x,
          y,
          (Math.random() - 0.5) * 14,
          -18 - Math.random() * 20,
          1.8
        );
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.container.removeChild(p.graphic);
        p.graphic.destroy();
        this.particles.splice(i, 1);
        continue;
      }

      p.graphic.x += p.vx * dt;
      p.graphic.y += p.vy * dt;
      p.graphic.rotation += p.spin * dt;
      const t = p.life / p.maxLife;
      p.graphic.alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);
    }
  }

  public destroy() {
    for (const p of this.particles) {
      p.graphic.destroy();
    }
    this.particles.length = 0;
  }

  private spawn(
    kind: ParticlePreset,
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number
  ) {
    const g = new Graphics();
    const color =
      kind === "hearts"
        ? 0xff6fa8
        : kind === "stars"
          ? 0xfacc15
          : kind === "notes"
            ? 0x60a5fa
            : this.accentColor;

    if (kind === "hearts") {
      g.circle(-2.5, -1, 2.8).fill({ color });
      g.circle(2.5, -1, 2.8).fill({ color });
      g.poly([-5.2, 0, 5.2, 0, 0, 6]).fill({ color });
    } else if (kind === "stars") {
      g.poly([0, -6, 1.8, -1.8, 6, 0, 1.8, 1.8, 0, 6, -1.8, 1.8, -6, 0, -1.8, -1.8]).fill({
        color,
      });
    } else if (kind === "notes") {
      g.circle(-2, 3, 3).fill({ color });
      g.rect(0, -5, 2, 8).fill({ color });
      g.rect(0, -5, 5, 2.2).fill({ color });
    } else {
      g.circle(0, 0, 4.5).stroke({ width: 1.8, color, alpha: 0.9 });
      g.circle(-1.4, -1.4, 1.2).fill({ color: 0xffffff, alpha: 0.9 });
    }

    g.position.set(x, y);
    this.container.addChild(g);
    this.particles.push({
      graphic: g,
      vx,
      vy,
      life: 0,
      maxLife,
      spin: (Math.random() - 0.5) * 1.4,
    });
  }
}
