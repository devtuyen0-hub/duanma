"use client";

import type { EmotionSnapshot } from "@mochimate/chibi-engine";
import type {
  ChibiEmotion,
  EquippedWardrobe,
  InteractionType,
} from "@mochimate/shared";
import { ArrowLeft, Heart, Shirt, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MOCHI_BERRY_PROFILE } from "@/features/chibi-catalog/mochiBerry";
import { ArtistChibiStage } from "@/features/chibi-stage/components/ArtistChibiStage";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

const EMOTIONS: { id: ChibiEmotion; label: string }[] = [
  { id: "neutral", label: "Bình thường" },
  { id: "happy", label: "Vui rạng rỡ ✨" },
  { id: "shy", label: "Ngượng đỏ mặt 😳" },
  { id: "teary", label: "Buồn rưng rưng 🥺" },
  { id: "pout", label: "Giận phồng má 💢" },
  { id: "surprised", label: "Giật mình 😲" },
  { id: "sleepy", label: "Ngái ngủ 😴" },
];

export default function MochiBerryPage() {
  const [wardrobe, setWardrobe] = useState<EquippedWardrobe>({
    outfitId: MOCHI_BERRY_PROFILE.outfits[0].id,
    eyewearId: null,
    handheldId: null,
  });
  const [forcedEmotion, setForcedEmotion] = useState<ChibiEmotion | null>(null);
  const [interactionNonce, setInteractionNonce] = useState<{
    type: InteractionType;
    nonce: number;
  } | null>(null);
  const [snapshot, setSnapshot] = useState<EmotionSnapshot | null>(null);

  const fireInteraction = (type: InteractionType) => {
    setForcedEmotion(null);
    setInteractionNonce((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const eyewearItems = MOCHI_BERRY_PROFILE.accessories.filter(
    (a) => a.slot === "eyewear"
  );
  const handheldItems = MOCHI_BERRY_PROFILE.accessories.filter(
    (a) => a.slot === "handheld"
  );

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Bé #1 • Sugar Café • {MOCHI_BERRY_PROFILE.rarity}
            </p>
            <h1 className="text-2xl font-black">
              {MOCHI_BERRY_PROFILE.name} — {MOCHI_BERRY_PROFILE.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <PastelCard className="flex flex-col justify-between gap-4">
          <ArtistChibiStage
            profile={MOCHI_BERRY_PROFILE}
            wardrobe={wardrobe}
            forcedEmotion={forcedEmotion}
            pendingInteraction={interactionNonce}
            onSnapshot={setSnapshot}
          />

          <div className="space-y-2 rounded-2xl bg-[#fff4fa] p-4 text-xs text-[#6b536e]">
            <p className="font-bold text-[#3c2a3e]">{MOCHI_BERRY_PROFILE.bio}</p>
            <div className="flex flex-wrap gap-4 pt-1 font-extrabold">
              <span>
                Biểu cảm hiện tại:{" "}
                <strong className="text-[#d93d87]">
                  {snapshot?.emotion ?? "neutral"}
                </strong>
              </span>
              <span>
                Món tủ:{" "}
                <strong className="text-[#d93d87]">
                  {MOCHI_BERRY_PROFILE.favoriteFood}
                </strong>
              </span>
            </div>
          </div>
        </PastelCard>

        <div className="flex flex-col gap-4">
          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Shirt className="h-4 w-4 text-[#d93d87]" />
              Tủ Đồ Mặc Trang Phục & Phụ Kiện (Bấm là đổi ngay!)
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Bộ trang phục chính
                </p>
                <div className="flex flex-wrap gap-2">
                  {MOCHI_BERRY_PROFILE.outfits.map((outfit) => (
                    <SquishyButton
                      key={outfit.id}
                      variant={
                        wardrobe.outfitId === outfit.id ? "primary" : "secondary"
                      }
                      sound="chime"
                      onClick={() =>
                        setWardrobe((prev) => ({ ...prev, outfitId: outfit.id }))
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
                  Phụ kiện mắt (Kính)
                </p>
                <div className="flex flex-wrap gap-2">
                  <SquishyButton
                    variant={wardrobe.eyewearId === null ? "primary" : "ghost"}
                    sound="pop"
                    onClick={() =>
                      setWardrobe((prev) => ({ ...prev, eyewearId: null }))
                    }
                    className="px-3 py-1.5 text-xs"
                  >
                    Không đeo
                  </SquishyButton>
                  {eyewearItems.map((item) => (
                    <SquishyButton
                      key={item.id}
                      variant={
                        wardrobe.eyewearId === item.id ? "primary" : "secondary"
                      }
                      sound="boop"
                      onClick={() =>
                        setWardrobe((prev) => ({ ...prev, eyewearId: item.id }))
                      }
                      className="px-3 py-1.5 text-xs"
                    >
                      {item.name}
                    </SquishyButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Đồ cầm tay
                </p>
                <div className="flex flex-wrap gap-2">
                  <SquishyButton
                    variant={wardrobe.handheldId === null ? "primary" : "ghost"}
                    sound="pop"
                    onClick={() =>
                      setWardrobe((prev) => ({ ...prev, handheldId: null }))
                    }
                    className="px-3 py-1.5 text-xs"
                  >
                    Tay không
                  </SquishyButton>
                  {handheldItems.map((item) => (
                    <SquishyButton
                      key={item.id}
                      variant={
                        wardrobe.handheldId === item.id ? "primary" : "secondary"
                      }
                      sound="boop"
                      onClick={() =>
                        setWardrobe((prev) => ({
                          ...prev,
                          handheldId: item.id,
                        }))
                      }
                      className="px-3 py-1.5 text-xs"
                    >
                      {item.name}
                    </SquishyButton>
                  ))}
                </div>
              </div>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Sparkles className="h-4 w-4 text-[#d93d87]" />
              Biểu Cảm Vẽ Tay Truyện Tranh (Khớp cả 2 bộ đồ!)
            </h2>
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((item) => (
                <SquishyButton
                  key={item.id}
                  variant={forcedEmotion === item.id ? "primary" : "secondary"}
                  sound="boop"
                  onClick={() => setForcedEmotion(item.id)}
                  className="px-3.5 py-1.5 text-xs"
                >
                  {item.label}
                </SquishyButton>
              ))}
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Heart className="h-4 w-4 text-[#d93d87]" />
              Thử Tương Tác Nhanh
            </h2>
            <div className="flex flex-wrap gap-2">
              <SquishyButton
                variant="primary"
                sound="chime"
                onClick={() => fireInteraction("pet_head")}
                className="px-3.5 py-1.5 text-xs"
              >
                Xoa đầu
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="pop"
                onClick={() => fireInteraction("pinch_cheek")}
                className="px-3.5 py-1.5 text-xs"
              >
                Véo má (hoặc chọc má phồng)
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() => fireInteraction("give_snack")}
                className="px-3.5 py-1.5 text-xs"
              >
                Tặng trà sữa
              </SquishyButton>
              <SquishyButton
                variant="ghost"
                sound="pop"
                onClick={() => fireInteraction("neglect")}
                className="px-3.5 py-1.5 text-xs"
              >
                Bỏ quên lâu
              </SquishyButton>
            </div>
          </PastelCard>
        </div>
      </div>
    </main>
  );
}
