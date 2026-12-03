import type { ChibiRarity } from "./index.js";

export type GiftVectorKind =
  | "butter-cookie"
  | "strawberry-milk"
  | "dark-espresso"
  | "boba-tea"
  | "blueberry-tart"
  | "extra-sweet-candy"
  | "music-box"
  | "plush-bear"
  | "birthday-cake"
  | "bond-ring";

export interface GiftItemDef {
  id: string;
  name: string;
  description: string;
  rarity: ChibiRarity;
  costCoins: number;
  baseBondXp: number;
  vectorKind: GiftVectorKind;
  favoriteForChibiIds?: readonly string[];
  dislikedByChibiIds?: readonly string[];
}

export const GIFT_CATALOG: readonly GiftItemDef[] = [
  {
    id: "butter_cookie",
    name: "Bánh Quy Bơ Gấu",
    description: "Bánh quy bơ thơm giòn hình mặt gấu nhỏ xinh.",
    rarity: "R",
    costCoins: 30,
    baseBondXp: 18,
    vectorKind: "butter-cookie",
  },
  {
    id: "strawberry_milk",
    name: "Sữa Dâu Hộp Giấy",
    description: "Hộp sữa dâu mát lạnh gắn ống hút hồng ngọt dịu.",
    rarity: "R",
    costCoins: 35,
    baseBondXp: 20,
    vectorKind: "strawberry-milk",
    favoriteForChibiIds: ["mochi-berry"],
  },
  {
    id: "dark_espresso",
    name: "Espresso Đen Đắng",
    description: "Cà phê đậm đặc giúp tỉnh táo học khuya (hơi đắng với team hảo ngọt!).",
    rarity: "R",
    costCoins: 35,
    baseBondXp: 18,
    vectorKind: "dark-espresso",
    dislikedByChibiIds: ["mochi-berry"],
  },
  {
    id: "boba_tea",
    name: "Trà Sữa Dâu Trân Châu",
    description: "Món tủ của Mochi Berry với trân châu mềm dẻo lắc lư.",
    rarity: "SR",
    costCoins: 75,
    baseBondXp: 42,
    vectorKind: "boba-tea",
    favoriteForChibiIds: ["mochi-berry"],
  },
  {
    id: "blueberry_tart",
    name: "Bánh Tart Việt Quất Tinh Tú",
    description: "Món tủ của Luna Noctis với mứt việt quất rắc bụi sao vàng.",
    rarity: "SR",
    costCoins: 75,
    baseBondXp: 42,
    vectorKind: "blueberry-tart",
    favoriteForChibiIds: ["luna-noctis"],
  },
  {
    id: "extra_sweet_candy",
    name: "Kẹo Đường Siêu Ngọt",
    description: "Kẹo mút cầu vồng ngọt lịm (các tiểu thư lạnh lùng dễ nhăn mặt!).",
    rarity: "R",
    costCoins: 45,
    baseBondXp: 24,
    vectorKind: "extra-sweet-candy",
    dislikedByChibiIds: ["luna-noctis"],
  },
  {
    id: "music_box",
    name: "Hộp Nhạc Pha Lê",
    description: "Phát giai điệu êm dịu giúp bé thư giãn và vui suốt cả ngày.",
    rarity: "SR",
    costCoins: 140,
    baseBondXp: 78,
    vectorKind: "music-box",
  },
  {
    id: "plush_bear",
    name: "Gấu Bông Ôm Tim",
    description: "Chú gấu bông mềm mại để bé ôm ngủ cùng mỗi tối.",
    rarity: "SSR",
    costCoins: 180,
    baseBondXp: 95,
    vectorKind: "plush-bear",
  },
  {
    id: "birthday_cake",
    name: "Bánh Kem Lễ Hội 3 Tầng",
    description: "Bánh kem dâu việt quất nến lung linh — bé nào nhận cũng mê!",
    rarity: "SSR",
    costCoins: 300,
    baseBondXp: 170,
    vectorKind: "birthday-cake",
    favoriteForChibiIds: ["mochi-berry", "luna-noctis"],
  },
  {
    id: "bond_ring",
    name: "Nhẫn Khế Ước Tinh Tú",
    description: "Kỷ vật gắn kết cao quý nhất, tăng lượng lớn Hảo Cảm ngay lập tức.",
    rarity: "LIMITED",
    costCoins: 480,
    baseBondXp: 300,
    vectorKind: "bond-ring",
    favoriteForChibiIds: ["mochi-berry", "luna-noctis"],
  },
] as const;

export type GiftAffinity = "favorite" | "normal" | "disliked";

export interface GiftXpEvaluation {
  xp: number;
  affinity: GiftAffinity;
  multiplier: number;
}

export function getGiftById(id: string): GiftItemDef | undefined {
  return GIFT_CATALOG.find((gift) => gift.id === id);
}

/**
 * Evaluates favorite (x2) / disliked (x0.5) / normal (x1) affinity EXP cleanly.
 */
export function evaluateGiftForChibi(
  gift: GiftItemDef,
  chibiId: string
): GiftXpEvaluation {
  if (gift.favoriteForChibiIds?.includes(chibiId)) {
    return {
      xp: Math.round(gift.baseBondXp * 2),
      affinity: "favorite",
      multiplier: 2,
    };
  }
  if (gift.dislikedByChibiIds?.includes(chibiId)) {
    return {
      xp: Math.max(5, Math.round(gift.baseBondXp * 0.5)),
      affinity: "disliked",
      multiplier: 0.5,
    };
  }
  return {
    xp: gift.baseBondXp,
    affinity: "normal",
    multiplier: 1,
  };
}

export interface BondProgress {
  level: number;
  maxLevel: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
}

/** XP required to advance from `level` to `level + 1` (Lv.1->2 = 30 XP, smooth curve up to Lv.50). */
export function xpNeededForLevel(level: number): number {
  return 25 + level * 5;
}

/** Cumulative XP threshold needed to reach `targetLevel` (1-indexed, Lv.1 = 0). */
export function totalXpForLevel(targetLevel: number): number {
  const clamped = Math.max(1, Math.min(50, Math.floor(targetLevel)));
  let sum = 0;
  for (let lvl = 1; lvl < clamped; lvl++) {
    sum += xpNeededForLevel(lvl);
  }
  return sum;
}

/** Converts cumulative bond EXP into deterministic Level 1..50 progress. */
export function computeBondProgress(totalXp: number, maxLevel = 50): BondProgress {
  let remaining = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (level < maxLevel) {
    const req = xpNeededForLevel(level);
    if (remaining < req) {
      return {
        level,
        maxLevel,
        xpIntoLevel: remaining,
        xpForNextLevel: req,
        progressPct: Math.min(100, Math.round((remaining / req) * 100)),
      };
    }
    remaining -= req;
    level += 1;
  }
  return {
    level: maxLevel,
    maxLevel,
    xpIntoLevel: xpNeededForLevel(maxLevel - 1),
    xpForNextLevel: xpNeededForLevel(maxLevel - 1),
    progressPct: 100,
  };
}
