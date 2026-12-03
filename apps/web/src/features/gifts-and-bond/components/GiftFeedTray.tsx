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
          <Gift className="h-4 w-4 text-[#d93d87]" />
          <h2 className="text-sm font-black">
            Kéo – Đút Quà & Cửa Hàng Vật Phẩm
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
            {dailyAlreadyClaimed ? "Đã nhận Quà Ngày" : "Nhận Quà Ngày (+200 Xu)"}
          </SquishyButton>
        </div>
      </div>

      <div className="mb-3 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("bag")}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
            tab === "bag"
              ? "bg-[#d93d87] text-white"
              : "bg-[#f8eff9] text-[#6b536e]"
          }`}
        >
          Túi Quà (Kéo thả lên {profile.name})
        </button>
        <button
          type="button"
          onClick={() => setTab("shop")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
            tab === "shop"
              ? "bg-[#d93d87] text-white"
              : "bg-[#f8eff9] text-[#6b536e]"
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" /> Cửa Hàng Xu
        </button>
      </div>

      {statusMessage && (
        <p className="mb-3 rounded-xl bg-[#fff4fa] px-3 py-2 text-[11px] font-bold text-[#6b536e]">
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
                    ? "cursor-grab border-[#f4cde0] bg-white hover:border-[#ff8ec4] active:cursor-grabbing"
                    : "border-[#eee4f2] bg-[#faf7fc] opacity-55"
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <GiftVectorIcon kind={gift.vectorKind} className="h-9 w-9 shrink-0" />
                  <span className="rounded-full bg-[#ffe6f3] px-2 py-0.5 text-[10px] font-black text-[#d93d87]">
                    x{count}
                  </span>
                </div>

                <div>
                  <p className="leading-tight font-black text-[#3c2a3e]">
                    {gift.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-[#7a627d]">
                    {evalRes.affinity === "favorite"
                      ? `Món Tủ ✨ +${evalRes.xp} EXP (x2)`
                      : evalRes.affinity === "disliked"
                        ? `Không hợp 😅 +${evalRes.xp} EXP (x0.5)`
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
                  {count > 0 ? "Đút / Tặng" : "Hết (Mua ở Shop)"}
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
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#f4cde0] bg-white p-2.5 text-xs"
            >
              <div className="flex items-center gap-2.5">
                <GiftVectorIcon kind={gift.vectorKind} className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-black text-[#3c2a3e]">
                    {gift.name}{" "}
                    <span className="text-[10px] font-extrabold text-[#d93d87]">
                      ({gift.rarity})
                    </span>
                  </p>
                  <p className="text-[10px] text-[#7a627d]">
                    Hiện có: {store.giftInventory[gift.id] ?? 0} • +{gift.baseBondXp} EXP gốc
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
