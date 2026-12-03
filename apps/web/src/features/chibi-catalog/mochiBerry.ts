import type { ChibiCharacterProfile } from "@mochimate/shared";
import {
  buildLayeredAwakenedAssets,
  buildLayeredOutfitAssets,
  buildOutfitSprites,
} from "./utils";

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
      layered: buildLayeredOutfitAssets(
        "/chibis/mochi-berry/cafe",
        262 / 512,
        102 / 512
      ),
      reactionLine: "Sẵn sàng phục vụ cậu trà sữa dâu ngọt ngào rồi nè~",
    },
    {
      id: "cozy-hoodie",
      name: "Áo Hoodie Thỏ Kem Chill",
      description: "Hoodie kem dâu dây rút trái tim kèm dép bông tai thỏ siêu ấm.",
      rarity: "SSR",
      sprites: buildOutfitSprites("/chibis/mochi-berry/hoodie"),
      layered: buildLayeredOutfitAssets(
        "/chibis/mochi-berry/hoodie",
        262 / 512,
        102 / 512
      ),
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
  exclusiveActions: [
    {
      id: "berry_twirl",
      name: "Xoay Váy Dâu Tây",
      description: "Xoay vòng tung bọt trà sữa dâu lấp lánh độc quyền của Mochi Berry.",
      durationSec: 2.2,
      dialogue: "Ta-da~! Xoay váy bọt dâu ngọt ngào tặng cậu nè!",
    },
    {
      id: "bunny_high_hop",
      name: "Bật Nhảy Tai Thỏ",
      description: "Nhún gối lấy đà rồi bật vọt lên cao, tai thỏ rung lắc đàn hồi.",
      durationSec: 1.5,
      dialogue: "Boing!! Nhảy cao tới chạm mây luôn nè!",
    },
    {
      id: "cafe_curtsy",
      name: "Cúi Chào Sugar Café",
      description: "Nâng nhẹ tà váy cúi chào chuẩn tiểu thư tiệm bánh.",
      durationSec: 2.0,
      dialogue: "Quý khách muốn gọi trà sữa dâu hay ôm tớ một cái nào~",
    },
    {
      id: "awakened_starlight_grace",
      name: "Vũ Điệu Ánh Sao 2D (Độc Quyền Max Level)",
      description: "Chuyển động đung đưa mượt mà kiểu Live2D dành riêng cho dạng Thức Tỉnh 2D.",
      durationSec: 3.2,
      unlockedAtAwakening: true,
      dialogue: "Cảm ơn cậu đã đồng hành tới tận cấp tối đa! Tớ luôn ở ngay đây trên màn hình cùng cậu~",
    },
  ],
  awakening: {
    maxBondLevel: 50,
    title2D: "Nàng Thơ Trà Sữa Dâu (2D Anime)",
    sprite2D: "/chibis/mochi-berry/awakened-2d.png",
    layered2D: buildLayeredAwakenedAssets(
      "/chibis/mochi-berry/awakened-layers",
      222 / 768,
      96 / 768
    ),
    exclusive2DActionId: "awakened_starlight_grace",
    bio2D:
      "Khi đạt cấp Hảo Cảm tối đa Lv.50, Mochi Berry thức tỉnh thành hình dạng Anime 2D trưởng thành đầy lấp lánh và có thể thả ra cửa sổ nổi trên màn hình Desktop!",
  },
};
