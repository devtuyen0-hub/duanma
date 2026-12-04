"use client";

import {
  GIFT_CATALOG,
  evaluateGiftForChibi,
  type ChibiCharacterProfile,
} from "@mochimate/shared";
import { Coins, Gift, ShoppingBag, Sparkles } from "lucide-react";
import { useState } from "react";
import {
  buyGiftWithCoins,
  claimDailySupplyBox,
  useCompanionStore,
} from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { GiftVectorIcon } from "./GiftVectorIcon";

interface GiftFeedTrayProps {
  profile: ChibiCharacterProfile;
  onFeedGift: (giftId: string) => void;
}

export function GiftFeedTray({ profile, onFeedGift }: GiftFeedTrayProps) {
  const store = useCompanionStore();
  const [tab, setTab] = useState<"bag" | "shop">("bag");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const dailyAlreadyClaimed = store.lastDailyClaimDate === today;

  const handleDailyClaim = () => {
    const res = claimDailySupplyBox();
    setStatusMessage(res.message);
  };

  const handleBuy = (giftId: string) => {
    const res = buyGiftWithCoins(giftId);
    setStatusMessage(res.message);
  };

  return (
    <PastelCard>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gift className="h-4 w-4 text-[#c93b6b]" />
          <h2 className="text-sm font-black">
            KÃ©o â€“ ÄÃºt QuÃ  & Cá»­a HÃ ng Váº­t Pháº©m
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-3 py-1 text-xs font-black text-[#92400e]">
            <Coins className="h-3.5 w-3.5 text-[#d97706]" /> {store.coins} Xu
          </span>
          <SquishyButton
            variant={dailyAlreadyClaimed ? "ghost" : "primary"}
            sound="chime"
            onClick={handleDailyClaim}
            className="px-3 py-1 text-[11px]"
          >
            <Sparkles className="h-3 w-3" />
            {dailyAlreadyClaimed ? "ÄÃ£ nháº­n QuÃ  NgÃ y" : "Nháº­n QuÃ  NgÃ y (+200 Xu)"}
          </SquishyButton>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("bag")}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
            tab === "bag"
              ? "bg-[#c93b6b] text-white"
              : "bg-[#f8eff9] text-[#5a535c]"
          }`}
        >
          TÃºi QuÃ  (KÃ©o tháº£ lÃªn {profile.name})
        </button>
        <button
          type="button"
          onClick={() => setTab("shop")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
            tab === "shop"
              ? "bg-[#c93b6b] text-white"
              : "bg-[#f8eff9] text-[#5a535c]"
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" /> Cá»­a HÃ ng Xu
        </button>
      </div>

      {statusMessage && (
        <p className="mb-3 rounded-xl bg-[#faf7f2] px-3 py-2 text-[11px] font-bold text-[#5a535c]">
          {statusMessage}
        </p>
      )}

      {tab === "bag" ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {GIFT_CATALOG.map((gift) => {
            const count = store.giftInventory[gift.id] ?? 0;
            const evalRes = evaluateGiftForChibi(gift, profile.id);
            return (
              <div
                key={gift.id}
                draggable={count > 0}
                onDragStart={(e) => {
                  if (count <= 0) return;
                  e.dataTransfer.setData("text/mochimate-gift", gift.id);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                className={`flex flex-col justify-between gap-2 rounded-2xl border p-2.5 text-xs transition ${
                  count > 0
                    ? "cursor-grab border-[#e4ddd4] bg-white hover:border-[#ff8ec4] active:cursor-grabbing"
                    : "border-[#eee4f2] bg-[#faf7fc] opacity-55"
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <GiftVectorIcon kind={gift.vectorKind} className="h-9 w-9 shrink-0" />
                  <span className="rounded-full bg-[#f2ede6] px-2 py-0.5 text-[10px] font-black text-[#c93b6b]">
                    x{count}
                  </span>
                </div>

                <div>
                  <p className="leading-tight font-black text-[#2a2529]">
                    {gift.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-[#635c64]">
                    {evalRes.affinity === "favorite"
                      ? `MÃ³n Tá»§ âœ¨ +${evalRes.xp} EXP (x2)`
                      : evalRes.affinity === "disliked"
                        ? `KhÃ´ng há»£p ðŸ˜… +${evalRes.xp} EXP (x0.5)`
                        : `+${evalRes.xp} EXP`}
                  </p>
                </div>

                <SquishyButton
                  variant={count > 0 ? "secondary" : "ghost"}
                  sound="boop"
                  disabled={count <= 0}
                  onClick={() => onFeedGift(gift.id)}
                  className="w-full py-1 text-[11px]"
                >
                  {count > 0 ? "ÄÃºt / Táº·ng" : "Háº¿t (Mua á»Ÿ Shop)"}
                </SquishyButton>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {GIFT_CATALOG.map((gift) => (
            <div
              key={gift.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#e4ddd4] bg-white p-2.5 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <GiftVectorIcon kind={gift.vectorKind} className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-black text-[#2a2529]">
                    {gift.name}{" "}
                    <span className="text-[10px] font-extrabold text-[#c93b6b]">
                      ({gift.rarity})
                    </span>
                  </p>
                  <p className="text-[10px] text-[#635c64]">
                    Hiá»‡n cÃ³: {store.giftInventory[gift.id] ?? 0} â€¢ +{gift.baseBondXp} EXP gá»‘c
                  </p>
                </div>
              </div>
              <SquishyButton
                variant="primary"
                sound="chime"
                onClick={() => handleBuy(gift.id)}
                className="shrink-0 px-3 py-1.5 text-[11px]"
              >
                {gift.costCoins} Xu
              </SquishyButton>
            </div>
          ))}
        </div>
      )}
    </PastelCard>
  );
}
