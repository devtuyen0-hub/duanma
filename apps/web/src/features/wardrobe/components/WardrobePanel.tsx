"use client";

import {
  UNIVERSAL_ACCESSORIES,
  type AccessoryPreset,
  type ChibiCharacterProfile,
  type EquippedWardrobe,
} from "@mochimate/shared";
import { Lock, Shirt } from "lucide-react";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

interface WardrobePanelProps {
  profile: ChibiCharacterProfile;
  wardrobe: EquippedWardrobe;
  bondLevel: number;
  awakenedForm: boolean;
  onChangeWardrobe: (next: EquippedWardrobe) => void;
  onLockedNotice?: (msg: string) => void;
}

export function WardrobePanel({
  profile,
  wardrobe,
  bondLevel,
  awakenedForm,
  onChangeWardrobe,
  onLockedNotice,
}: WardrobePanelProps) {
  const allAccessories: AccessoryPreset[] = [
    ...profile.accessories,
    ...UNIVERSAL_ACCESSORIES,
  ];
  const headwearItems = allAccessories.filter((a) => a.slot === "headwear");
  const eyewearItems = allAccessories.filter((a) => a.slot === "eyewear");
  const handheldItems = allAccessories.filter((a) => a.slot === "handheld");

  const equipSlot = (
    slot: "headwearId" | "eyewearId" | "handheldId",
    item: AccessoryPreset | null
  ) => {
    if (item?.unlockLevel && bondLevel < item.unlockLevel) {
      onLockedNotice?.(
        `Phụ kiện "${item.name}" mở khóa miễn phí ở Hảo Cảm Lv.${item.unlockLevel} (hiện tại Lv.${bondLevel}).`
      );
      return;
    }
    onChangeWardrobe({
      ...wardrobe,
      [slot]: item ? item.id : null,
    });
  };

  return (
    <PastelCard>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
        <Shirt className="h-4 w-4 text-[#d93d87]" />
        Tủ Đồ 4 Khe Phối Phụ Kiện Chung & Trang Phục
      </h2>

      <div className="space-y-3 text-xs">
        <div>
          <p className="mb-1.5 font-extrabold text-[#7a627d]">
            1. Bộ trang phục chính {awakenedForm ? "(Đang ở dạng 2D)" : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {profile.outfits.map((outfit) => (
              <SquishyButton
                key={outfit.id}
                variant={
                  wardrobe.outfitId === outfit.id ? "primary" : "secondary"
                }
                sound="chime"
                onClick={() =>
                  onChangeWardrobe({ ...wardrobe, outfitId: outfit.id })
                }
                className="px-3.5 py-1.5 text-xs"
              >
                {outfit.name} ({outfit.rarity})
              </SquishyButton>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 font-extrabold text-[#7a627d]">
            2. Đội đầu (Chung cho mọi Chibi)
          </p>
          <div className="flex flex-wrap gap-2">
            <SquishyButton
              variant={wardrobe.headwearId === null ? "primary" : "ghost"}
              sound="pop"
              onClick={() => equipSlot("headwearId", null)}
              className="px-3 py-1.5 text-xs"
            >
              Bỏ mũ/cài
            </SquishyButton>
            {headwearItems.map((item) => {
              const locked = Boolean(item.unlockLevel && bondLevel < item.unlockLevel);
              return (
                <SquishyButton
                  key={item.id}
                  variant={
                    wardrobe.headwearId === item.id ? "primary" : "secondary"
                  }
                  sound={locked ? "pop" : "boop"}
                  onClick={() => equipSlot("headwearId", item)}
                  className={`px-3 py-1.5 text-xs ${locked ? "opacity-60" : ""}`}
                >
                  {locked && <Lock className="h-3 w-3" />}
                  {item.name}
                  {locked ? ` (Lv.${item.unlockLevel})` : ""}
                </SquishyButton>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 font-extrabold text-[#7a627d]">
            3. Kính mắt & 4. Cầm tay / Cánh sau lưng
          </p>
          <div className="flex flex-wrap gap-2">
            <SquishyButton
              variant={wardrobe.eyewearId === null ? "primary" : "ghost"}
              sound="pop"
              onClick={() => equipSlot("eyewearId", null)}
              className="px-3 py-1.5 text-xs"
            >
              Bỏ kính
            </SquishyButton>
            {eyewearItems.map((item) => (
              <SquishyButton
                key={item.id}
                variant={
                  wardrobe.eyewearId === item.id ? "primary" : "secondary"
                }
                sound="boop"
                onClick={() => equipSlot("eyewearId", item)}
                className="px-3 py-1.5 text-xs"
              >
                {item.name}
              </SquishyButton>
            ))}

            <SquishyButton
              variant={wardrobe.handheldId === null ? "primary" : "ghost"}
              sound="pop"
              onClick={() => equipSlot("handheldId", null)}
              className="px-3 py-1.5 text-xs"
            >
              Tay không
            </SquishyButton>
            {handheldItems.map((item) => {
              const locked = Boolean(item.unlockLevel && bondLevel < item.unlockLevel);
              return (
                <SquishyButton
                  key={item.id}
                  variant={
                    wardrobe.handheldId === item.id ? "primary" : "secondary"
                  }
                  sound={locked ? "pop" : "boop"}
                  onClick={() => equipSlot("handheldId", item)}
                  className={`px-3 py-1.5 text-xs ${locked ? "opacity-60" : ""}`}
                >
                  {locked && <Lock className="h-3 w-3" />}
                  {item.name}
                  {locked ? ` (Lv.${item.unlockLevel})` : ""}
                </SquishyButton>
              );
            })}
          </div>
        </div>
      </div>
    </PastelCard>
  );
}
