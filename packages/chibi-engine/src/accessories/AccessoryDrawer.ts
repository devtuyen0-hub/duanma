import type { AccessoryPreset } from "@mochimate/shared";
import type { Graphics } from "pixi.js";

export function drawHeadwearGraphic(g: Graphics, item: AccessoryPreset) {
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
    g.arc(0, headTopY + 58, 68, Math.PI * 1.12, Math.PI * 1.88).stroke({
      width: 6,
      color: 0xa78bfa,
      cap: "round",
    });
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
    g.ellipse(0, headTopY - 14, 34, 9).stroke({ width: 4.5, color: 0xfde047 });
    g.ellipse(0, headTopY - 14, 34, 9).stroke({ width: 1.5, color: 0xf59e0b });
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

export function drawBackWingsGraphic(g: Graphics) {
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

export function drawEyewearGraphic(g: Graphics, item: AccessoryPreset) {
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
        cx,
        eyeY - 17,
        cx + 5,
        eyeY - 5,
        cx + 17,
        eyeY - 4,
        cx + 8,
        eyeY + 5,
        cx + 11,
        eyeY + 17,
        cx,
        eyeY + 10,
        cx - 11,
        eyeY + 17,
        cx - 8,
        eyeY + 5,
        cx - 17,
        eyeY - 4,
        cx - 5,
        eyeY - 5,
      ]).fill({ color: 0xff8ec4, alpha: 0.48 });
      g.poly([
        cx,
        eyeY - 17,
        cx + 5,
        eyeY - 5,
        cx + 17,
        eyeY - 4,
        cx + 8,
        eyeY + 5,
        cx + 11,
        eyeY + 17,
        cx,
        eyeY + 10,
        cx - 11,
        eyeY + 17,
        cx - 8,
        eyeY + 5,
        cx - 17,
        eyeY - 4,
        cx - 5,
        eyeY - 5,
      ]).stroke({ width: 2.2, color: 0xf43f97, join: "round" });
    }
    g.moveTo(-6, eyeY - 2)
      .lineTo(6, eyeY - 2)
      .stroke({ width: 2.4, color: 0xf43f97 });
  }
}

export function drawHandheldGraphic(g: Graphics, item: AccessoryPreset) {
  const hx = 56;
  const hy = -72;
  if (item.styleKey === "boba-cup") {
    g.poly([
      hx - 10,
      hy - 14,
      hx + 10,
      hy - 14,
      hx + 7,
      hy + 14,
      hx - 7,
      hy + 14,
    ]).fill({ color: 0xffd1e6 });
    g.poly([
      hx - 10,
      hy - 14,
      hx + 10,
      hy - 14,
      hx + 7,
      hy + 14,
      hx - 7,
      hy + 14,
    ]).stroke({ width: 2.2, color: 0x4b344d, join: "round" });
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
      hx,
      hy - 32,
      hx + 4,
      hy - 22,
      hx + 14,
      hy - 22,
      hx + 6,
      hy - 16,
      hx + 9,
      hy - 6,
      hx,
      hy - 12,
      hx - 9,
      hy - 6,
      hx - 6,
      hy - 16,
      hx - 14,
      hy - 22,
      hx - 4,
      hy - 22,
    ]).fill({ color: 0xff7eb6 });
    g.poly([
      hx,
      hy - 32,
      hx + 4,
      hy - 22,
      hx + 14,
      hy - 22,
      hx + 6,
      hy - 16,
      hx + 9,
      hy - 6,
      hx,
      hy - 12,
      hx - 9,
      hy - 6,
      hx - 6,
      hy - 16,
      hx - 14,
      hy - 22,
      hx - 4,
      hy - 22,
    ]).stroke({ width: 2, color: 0x4b344d, join: "round" });
  }
}
