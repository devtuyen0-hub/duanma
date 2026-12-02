import type { ChibiCharacterProfile, ChibiEmotion } from "@mochimate/shared";

function buildOutfitSprites(basePath: string): Record<ChibiEmotion | "blink", string> {
  return {
    neutral: `${basePath}/neutral.png`,
    happy: `${basePath}/happy.png`,
    shy: `${basePath}/shy.png`,
    teary: `${basePath}/teary.png`,
    pout: `${basePath}/pout.png`,
    surprised: `${basePath}/surprised.png`,
    sleepy: `${basePath}/sleepy.png`,
    blink: `${basePath}/blink.png`,
  };
}

export const MOCHI_BERRY_PROFILE: ChibiCharacterProfile = {
  id: "mochi-berry",
  name: "Mochi Berry",
  title: "Cô Bé Thỏ Trà Sữa Dâu",
  series: "sugar-cafe",
  rarity: "SR",
  trait: "sweet",
  particlePreset: "bubbles",
  favoriteFood: "Trà Sữa Dâu Trân Châu",
  bio: "Pha chế trưởng tập sự của tiệm bánh Sugar Café. Tính cách ngọt ngào, hay lúng túng làm rơi dâu nhưng luôn cổ vũ bạn hết mình mỗi khi bạn làm việc chăm chỉ.",
  outfits: [
    {
      id: "cafe-maid",
      name: "Váy Tiệm Bánh Sugar Café",
      description: "Đồng phục bèo dâu tây cùng nơ cổ đỏ hồng và tất cao cổ.",
      rarity: "SR",
      sprites: buildOutfitSprites("/chibis/mochi-berry/cafe"),
      reactionLine: "Sẵn sàng phục vụ cậu trà sữa dâu ngọt ngào rồi nè~",
    },
    {
      id: "cozy-hoodie",
      name: "Áo Hoodie Thỏ Kem Chill",
      description: "Hoodie kem dâu dây rút trái tim kèm dép bông tai thỏ siêu ấm.",
      rarity: "SSR",
      sprites: buildOutfitSprites("/chibis/mochi-berry/hoodie"),
      reactionLine: "Bộ hoodie này mềm như kẹo bông gòn luôn á! Cậu thấy hợp không?",
    },
  ],
  accessories: [
    {
      id: "round-glasses",
      slot: "eyewear",
      name: "Kính Tròn Hồng Nhạt",
      rarity: "R",
      styleKey: "round-glasses",
    },
    {
      id: "star-sunglasses",
      slot: "eyewear",
      name: "Kính Ngôi Sao Kẹo Ngọt",
      rarity: "SR",
      styleKey: "star-sunglasses",
    },
    {
      id: "boba-cup",
      slot: "handheld",
      name: "Ly Trà Sữa Trân Châu",
      rarity: "R",
      styleKey: "boba-cup",
    },
    {
      id: "strawberry-wand",
      slot: "handheld",
      name: "Đũa Phép Sao Dâu Tây",
      rarity: "SSR",
      styleKey: "strawberry-wand",
    },
  ],
};
