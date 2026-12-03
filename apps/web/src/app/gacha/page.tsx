"use client";

import { ArrowLeft, Coins, Gift, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getGiftById } from "@mochimate/shared";
import {
  claimDailySupplyBox,
  rollBlindBoxGacha,
  useCompanionStore,
  type BlindBoxRollResult,
} from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { GiftVectorIcon } from "@/features/gifts-and-bond/components/GiftVectorIcon";

export default function BlindBoxGachaPage() {
  const store = useCompanionStore();
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<BlindBoxRollResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    setResult(null);
    setNotice(null);

    window.setTimeout(() => {
      const outcome = rollBlindBoxGacha(150);
      setRolling(false);
      if (!outcome.ok) {
        setNotice(outcome.rewardSubtext);
        return;
      }
      setResult(outcome);
    }, 850);
  };

  const rolledGift = result?.giftId ? getGiftById(result.giftId) : undefined;

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Phase 4 Framework • Gacha Simulator
            </p>
            <h1 className="text-2xl font-black">Máy Mở Hộp Mù (Blind Box)</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-3.5 py-1.5 text-xs font-black text-[#92400e]">
            <Coins className="h-4 w-4 text-[#d97706]" /> {store.coins} Xu
          </span>
          <SquishyButton
            variant="secondary"
            sound="chime"
            onClick={() => {
              const r = claimDailySupplyBox();
              setNotice(r.message);
            }}
            className="text-xs"
          >
            Nhận Quà Ngày
          </SquishyButton>
        </div>
      </header>

      <PastelCard className="flex flex-col items-center gap-5 py-10 text-center">
        <div
          className={`flex h-44 w-44 items-center justify-center rounded-3xl border-4 shadow-lg transition-transform duration-300 ${
            rolling
              ? "animate-bounce border-[#ff7eb6] bg-gradient-to-br from-[#ffe4f2] to-[#ede9fe]"
              : result?.rarity === "SSR"
                ? "border-[#facc15] bg-gradient-to-br from-[#fef9c3] via-[#fce7f3] to-[#e9d5ff]"
                : result?.rarity === "SR"
                  ? "border-[#ff8ec4] bg-[#fff1f8]"
                  : "border-[#c4b5fd] bg-[#f8f5ff]"
          }`}
        >
          {result?.chibiProfile ? (
            <img
              src={result.chibiProfile.outfits[0].sprites.happy}
              alt={result.chibiProfile.name}
              className="h-36 w-36 object-contain"
            />
          ) : rolledGift ? (
            <GiftVectorIcon
              kind={rolledGift.vectorKind}
              className="h-24 w-24"
            />
          ) : (
            <Gift className="h-20 w-20 text-[#d93d87]" />
          )}
        </div>

        {result ? (
          <div className="space-y-1.5">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-black ${
                result.rarity === "SSR"
                  ? "bg-[#fef08a] text-[#92400e]"
                  : result.rarity === "SR"
                    ? "bg-[#ffe6f3] text-[#d93d87]"
                    : "bg-[#e0f2fe] text-[#0369a1]"
              }`}
            >
              ĐỘ HIẾM {result.rarity}
            </span>
            <h2 className="text-2xl font-black text-[#3c2a3e]">
              {result.rewardName}
            </h2>
            <p className="text-sm text-[#6b536e]">{result.rewardSubtext}</p>
          </div>
        ) : (
          <div className="space-y-1">
            <h2 className="text-xl font-black text-[#3c2a3e]">
              {rolling
                ? "Đang rung lắc mở Hộp Mù..."
                : "Thử Vận May Mở Hộp Mù Pastel!"}
            </h2>
            <p className="text-xs text-[#7a627d]">
              Có cơ hội trúng quà R / SR / SSR hoặc điểm Hảo Cảm SSR trực tiếp cho Mochi Berry & Luna Noctis!
            </p>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <SquishyButton
            variant="primary"
            sound="chime"
            disabled={rolling}
            onClick={handleRoll}
            className="px-6 py-3 text-sm"
          >
            <Sparkles className="h-4 w-4" />
            {rolling ? "Đang mở..." : "Mở 1 Hộp Mù (150 Xu)"}
          </SquishyButton>
          <Link href="/room">
            <SquishyButton variant="secondary" sound="boop" className="px-5 py-3 text-sm">
              Học Pomodoro kiếm Xu →
            </SquishyButton>
          </Link>
        </div>

        {notice && (
          <p className="rounded-xl bg-[#fff4fa] px-4 py-2 text-xs font-bold text-[#6b536e]">
            {notice}
          </p>
        )}
      </PastelCard>
    </main>
  );
}
