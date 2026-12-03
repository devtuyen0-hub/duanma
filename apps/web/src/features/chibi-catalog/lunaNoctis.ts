import type { ChibiCharacterProfile } from "@mochimate/shared";
import {
  buildLayeredAwakenedAssets,
  buildLayeredOutfitAssets,
  buildOutfitSprites,
} from "./utils";

export const LUNA_NOCTIS_PROFILE: ChibiCharacterProfile = {
  id: "luna-noctis",
  name: "Luna Noctis",
  title: "Tiểu Thư Học Viện Tinh Tú",
  series: "arcana-club",
  rarity: "SSR",
  trait: "tsundere",
  particlePreset: "stars",
  favoriteFood: "Bánh Tart Việt Quất Tinh Tú",
  bio: "Thủ khoa Học Viện Phép Thuật Arcana Club với đôi mắt xanh thẳm tựa bầu trời sao. Ngoài mặt hay hờn dỗi kiêu kỳ, nhưng hễ được khen hay xoa đầu nhẹ là ngượng đỏ mặt ngay.",
  outfits: [
    {
      id: "academy",
      name: "Đồng Phục Học Viện Tinh Tú",
      description:
        "Áo khoác trắng ngà viền vàng gold thanh lịch phối nơ tím nhạt và tất cao cổ.",
      rarity: "SSR",
      sprites: buildOutfitSprites("/chibis/luna-noctis/academy"),
      layered: buildLayeredOutfitAssets(
        "/chibis/luna-noctis/academy",
        260 / 512,
        88 / 512,
        true
      ),
      reactionLine:
        "Hừm, nhìn gì mà nhìn dữ vậy... Bộ đồng phục học viện này hợp với ta lắm sao?",
    },
    {
      id: "lounge",
      name: "Cardigan Tím Nhạt Thư Giãn",
      description:
        "Áo len cardigan tím pastel ấm áp phối váy xếp ly cho giờ đọc sách khuya.",
      rarity: "SSR",
      sprites: buildOutfitSprites("/chibis/luna-noctis/lounge"),
      layered: buildLayeredOutfitAssets(
        "/chibis/luna-noctis/lounge",
        260 / 512,
        88 / 512,
        true
      ),
      reactionLine:
        "Chỉ là mặc cho thoải mái nghiên cứu chiêm tinh thôi, đừng có hiểu lầm đấy!",
    },
  ],
  accessories: [
    {
      id: "round-glasses",
      slot: "eyewear",
      name: "Kính Tròn Đọc Sách Cổ",
      rarity: "R",
      styleKey: "round-glasses",
    },
    {
      id: "star-sunglasses",
      slot: "eyewear",
      name: "Kính Ngôi Sao Chiêm Tinh",
      rarity: "SR",
      styleKey: "star-sunglasses",
    },
    {
      id: "boba-cup",
      slot: "handheld",
      name: "Trà Sữa Học Đường Khuya",
      rarity: "R",
      styleKey: "boba-cup",
    },
    {
      id: "strawberry-wand",
      slot: "handheld",
      name: "Đũa Phép Ánh Sao",
      rarity: "SSR",
      styleKey: "strawberry-wand",
    },
  ],
  exclusiveActions: [
    {
      id: "starlight_cast",
      name: "Triệu Hồi Ánh Sao",
      description:
        "Vung nhẹ ma pháp khiến sao tinh tú bừng sáng quanh Luna Noctis.",
      durationSec: 2.2,
      dialogue: "Ánh sao nghe lệnh ta — tỏa sáng lấp lánh lên nào!",
    },
    {
      id: "astrolabe_spin",
      name: "Vòng Xoay Thiên Cầu",
      description:
        "Xoay vòng giữa không trung trong luồng ma lực tinh tú cực kỳ mượt mà.",
      durationSec: 1.8,
      dialogue: "Ơ kìa—! Vòng xoay chiêm tinh bay nhanh quá rồi đó!",
    },
    {
      id: "tsun_hmph",
      name: "Hừm! Quay Mặt Làm Ngơ",
      description:
        "Động tác tsundere chuẩn mực: phồng má quay đi rồi liếc lại ngượng ngùng.",
      durationSec: 1.8,
      dialogue: "Hừm! Ta không có thèm quan tâm đâu... à mà cậu nhìn gì thế?",
    },
    {
      id: "awakened_eclipse_waltz",
      name: "Vũ Điệu Nhật Thực 2D (Độc Quyền Max Level)",
      description:
        "Chuyển động 2D Manhwa thanh thoát đung đưa ánh trăng dành riêng cho dạng Thức Tỉnh.",
      durationSec: 3.4,
      unlockedAtAwakening: true,
      dialogue:
        "Đừng nói với ai đấy nhé... Khoảnh khắc dưới ánh trăng này chỉ dành cho cậu thôi.",
    },
  ],
  awakening: {
    maxBondLevel: 50,
    title2D: "Nữ Thần Tinh Tú Ánh Trăng (2D Manhwa)",
    sprite2D: "/chibis/luna-noctis/awakened-2d.png",
    layered2D: buildLayeredAwakenedAssets(
      "/chibis/luna-noctis/awakened-layers",
      200 / 768,
      88 / 768,
      true
    ),
    exclusive2DActionId: "awakened_eclipse_waltz",
    bio2D:
      "Khi đạt cấp Hảo Cảm tối đa Lv.50, Luna Noctis thức tỉnh thành hình dạng 2D Manhwa rạng rỡ thanh thoát và sẵn sàng xuất hiện trên cửa sổ nổi Desktop!",
  },
};
