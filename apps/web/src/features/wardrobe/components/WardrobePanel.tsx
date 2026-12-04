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
        `Phá»¥ kiá»‡n "${item.name}" má»Ÿ khÃ³a miá»…n phÃ­ á»Ÿ Háº£o Cáº£m Lv.${item.unlockLevel} (hiá»‡n táº¡i Lv.${bondLevel}).`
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
        <Shirt className="h-4 w-4 text-[#c93b6b]" />
        Tá»§ Äá»“ 4 Khe Phá»‘i Phá»¥ Kiá»‡n Chung & Trang Phá»¥c
      </h2>

      <div className="space-y-3 text-xs">
        <div>
          <p className="mb-1.5 font-extrabold text-[#635c64]">
            1. Bá»™ trang phá»¥c chÃ­nh {awakenedForm ? "(Äang á»Ÿ dáº¡ng 2D)" : ""}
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
          <p className="mb-1.5 font-extrabold text-[#635c64]">
            2. Äá»™i Ä‘áº§u (Chung cho má»i Chibi)
          </p>
          <div className="flex flex-wrap gap-2">
            <SquishyButton
              variant={wardrobe.headwearId === null ? "primary" : "ghost"}
              sound="pop"
              onClick={() => equipSlot("headwearId", null)}
              className="px-3 py-1.5 text-xs"
            >
              Bá» mÅ©/cÃ i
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
          <p className="mb-1.5 font-extrabold text-[#635c64]">
            3. KÃ­nh máº¯t & 4. Cáº§m tay / CÃ¡nh sau lÆ°ng
          </p>
          <div className="flex flex-wrap gap-2">
            <SquishyButton
              variant={wardrobe.eyewearId === null ? "primary" : "ghost"}
              sound="pop"
              onClick={() => equipSlot("eyewearId", null)}
              className="px-3 py-1.5 text-xs"
            >
              Bá» kÃ­nh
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
              Tay khÃ´ng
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
