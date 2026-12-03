"use client";

import type { EmotionSnapshot } from "@mochimate/chibi-engine";
import {
  UNIVERSAL_ACTIONS,
  type ChibiCharacterProfile,
  type ChibiEmotion,
  type EquippedWardrobe,
  type InteractionType,
} from "@mochimate/shared";
import {
  ArrowLeft,
  Crown,
  Heart,
  Monitor,
  Play,
  Shirt,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  getChibiCatalogNumber,
  getSeriesMetadata,
} from "@/features/chibi-catalog";
import {
  ArtistChibiStage,
  type PendingActionPayload,
} from "@/features/chibi-stage/components/ArtistChibiStage";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { openFloatingDesktopWindow } from "@/features/desktop-window/openDesktopWindow";

const EMOTIONS: { id: ChibiEmotion; label: string }[] = [
  { id: "neutral", label: "Bình thường" },
  { id: "happy", label: "Vui rạng rỡ ✨" },
  { id: "shy", label: "Ngượng đỏ mặt 😳" },
  { id: "teary", label: "Buồn rưng rưng 🥺" },
  { id: "pout", label: "Giận phồng má 💢" },
  { id: "surprised", label: "Giật mình 😲" },
  { id: "sleepy", label: "Ngái ngủ 😴" },
];

export interface ChibiDetailViewProps {
  profile: ChibiCharacterProfile;
}

export function ChibiDetailView({ profile }: ChibiDetailViewProps) {
  const [wardrobe, setWardrobe] = useState<EquippedWardrobe>({
    outfitId: profile.outfits[0].id,
    eyewearId: null,
    handheldId: null,
  });
  const [bondLevel, setBondLevel] = useState(5);
  const [awakenedForm, setAwakenedForm] = useState(false);
  const [autoIdle, setAutoIdle] = useState(true);
  const [desktopNotice, setDesktopNotice] = useState<string | null>(null);

  const [forcedEmotion, setForcedEmotion] = useState<ChibiEmotion | null>(null);
  const [interactionNonce, setInteractionNonce] = useState<{
    type: InteractionType;
    nonce: number;
  } | null>(null);
  const [pendingAction, setPendingAction] =
    useState<PendingActionPayload | null>(null);
  const [snapshot, setSnapshot] = useState<EmotionSnapshot | null>(null);

  const seriesMeta = getSeriesMetadata(profile.series);
  const orderNumber = getChibiCatalogNumber(profile.id);
  const maxLevel = profile.awakening.maxBondLevel;
  const awakeningUnlocked = bondLevel >= maxLevel;
  const desktopRoute = `/desktop-window/${profile.id}`;

  const fireInteraction = (type: InteractionType) => {
    setForcedEmotion(null);
    setInteractionNonce((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const fireAction = (id: string, durationSec: number, dialogue?: string) => {
    setForcedEmotion(null);
    setPendingAction((prev) => ({
      id,
      durationSec,
      dialogue,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handlePopoutDesktop = async () => {
    const mode = await openFloatingDesktopWindow(desktopRoute);
    if (mode === "document-pip") {
      setDesktopNotice(
        "Đã thả cửa sổ nổi Always-on-Top ra màn hình Desktop! Bạn có thể thu nhỏ tab này và làm việc khác."
      );
    } else if (mode === "popup") {
      setDesktopNotice(`Đã mở cửa sổ nổi dạng Popup (${desktopRoute}).`);
    } else {
      setDesktopNotice(
        "Trình duyệt đang chặn cửa sổ bật lên. Hãy cho phép Popup hoặc dùng Chrome/Edge để thả ra Desktop."
      );
    }
  };

  const eyewearItems = profile.accessories.filter((a) => a.slot === "eyewear");
  const handheldItems = profile.accessories.filter((a) => a.slot === "handheld");

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/collections/${profile.series}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" />{" "}
            {seriesMeta?.name ?? "Bộ Sưu Tập"}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-2 text-xs font-bold text-[#7a627d] hover:bg-white"
          >
            Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Bé #{orderNumber} • {seriesMeta?.name ?? profile.series} •{" "}
              {profile.rarity}
            </p>
            <h1 className="text-2xl font-black">
              {profile.name} —{" "}
              {awakenedForm ? profile.awakening.title2D : profile.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col gap-4">
          <PastelCard className="flex flex-col justify-between gap-4">
            <ArtistChibiStage
              profile={profile}
              wardrobe={wardrobe}
              awakenedForm={awakenedForm}
              autoIdle={autoIdle}
              forcedEmotion={forcedEmotion}
              pendingInteraction={interactionNonce}
              pendingAction={pendingAction}
              onSnapshot={setSnapshot}
            />

            <div className="space-y-2 rounded-2xl bg-[#fff4fa] p-4 text-xs text-[#6b536e]">
              <p className="font-bold text-[#3c2a3e]">
                {awakenedForm ? profile.awakening.bio2D : profile.bio}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 font-extrabold">
                <span>
                  Biểu cảm:{" "}
                  <strong className="text-[#d93d87]">
                    {snapshot?.emotion ?? "neutral"}
                  </strong>
                </span>
                <span>
                  Món tủ:{" "}
                  <strong className="text-[#d93d87]">
                    {profile.favoriteFood}
                  </strong>
                </span>
              </div>
            </div>
          </PastelCard>

          <PastelCard className="border-[#f7c8e0] bg-gradient-to-br from-white/90 to-[#fff1f8]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-black text-[#3c2a3e]">
                <Crown className="h-4 w-4 text-[#d93d87]" />
                Cày Cấp Mở Khóa Dạng 2D Anime & Cửa Sổ Desktop
              </h2>
              <span className="rounded-full bg-[#ffe6f3] px-2.5 py-0.5 text-xs font-black text-[#d93d87]">
                Lv.{bondLevel} / {maxLevel}
              </span>
            </div>

            <div className="mb-3 h-3 w-full overflow-hidden rounded-full bg-[#f4dfeb]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff7eb6] to-[#a78bfa] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (bondLevel / maxLevel) * 100)}%`,
                }}
              />
            </div>

            <p className="mb-3 text-xs text-[#6b536e]">
              Ai cũng mở được miễn phí khi đạt{" "}
              <strong>Lv.{maxLevel}</strong>: bé biến thành nhân vật Anime 2D
              tỷ lệ chuẩn đung đưa kiểu Live2D và thả ra cửa sổ nổi trên Desktop!
            </p>

            <div className="flex flex-wrap gap-2">
              {!awakeningUnlocked ? (
                <>
                  <SquishyButton
                    variant="secondary"
                    sound="boop"
                    onClick={() =>
                      setBondLevel((prev) => Math.min(maxLevel, prev + 10))
                    }
                    className="px-3.5 py-1.5 text-xs"
                  >
                    +10 Cấp (Test cày)
                  </SquishyButton>
                  <SquishyButton
                    variant="primary"
                    sound="chime"
                    onClick={() => {
                      setBondLevel(maxLevel);
                      setAwakenedForm(true);
                    }}
                    className="px-3.5 py-1.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Test Mở Khóa Lv.{maxLevel} Ngay
                  </SquishyButton>
                </>
              ) : (
                <>
                  <SquishyButton
                    variant={awakenedForm ? "secondary" : "primary"}
                    sound="chime"
                    onClick={() => setAwakenedForm((prev) => !prev)}
                    className="px-3.5 py-1.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {awakenedForm
                      ? "Quay về Dạng Chibi"
                      : "Biến Hình Dạng 2D Anime"}
                  </SquishyButton>

                  <SquishyButton
                    variant="primary"
                    sound="chime"
                    onClick={() => void handlePopoutDesktop()}
                    className="px-3.5 py-1.5 text-xs"
                  >
                    <Monitor className="h-3.5 w-3.5" /> Thả ra Cửa Sổ Desktop
                  </SquishyButton>
                </>
              )}
            </div>

            {desktopNotice && (
              <p className="mt-2.5 rounded-xl bg-white/90 px-3 py-2 text-[11px] font-bold text-[#6b536e]">
                {desktopNotice}
              </p>
            )}
          </PastelCard>
        </div>

        <div className="flex flex-col gap-4">
          <PastelCard>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-black">
                <Play className="h-4 w-4 text-[#d93d87]" />
                Hành Động & Động Tác Độc Quyền (Live2D Sway)
              </h2>
              <button
                type="button"
                onClick={() => setAutoIdle((prev) => !prev)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  autoIdle
                    ? "bg-[#ffe6f3] text-[#d93d87]"
                    : "bg-[#f3eef7] text-[#7a627d]"
                }`}
              >
                {autoIdle ? "● Tự động diễn: BẬT" : "○ Tự động diễn: TẮT"}
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Động tác Độc Quyền của {profile.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.exclusiveActions.map((act) => {
                    const locked =
                      Boolean(act.unlockedAtAwakening) && !awakeningUnlocked;
                    return (
                      <SquishyButton
                        key={act.id}
                        variant={
                          act.unlockedAtAwakening ? "primary" : "secondary"
                        }
                        sound="chime"
                        onClick={() => {
                          if (locked) {
                            setDesktopNotice(
                              `Đạt Lv.${maxLevel} để mở khóa "${act.name}" (bấm nút Test Lv.${maxLevel} bên trái để xem thử ngay!).`
                            );
                            return;
                          }
                          if (act.unlockedAtAwakening && !awakenedForm) {
                            setAwakenedForm(true);
                          }
                          fireAction(act.id, act.durationSec, act.dialogue);
                        }}
                        className={`px-3.5 py-1.5 text-xs ${
                          locked ? "opacity-60" : ""
                        }`}
                      >
                        <Star className="h-3.5 w-3.5" />
                        {act.name}
                        {locked ? ` (Lv.${maxLevel})` : ""}
                      </SquishyButton>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Hành động chung (Mọi Chibi)
                </p>
                <div className="flex flex-wrap gap-2">
                  {UNIVERSAL_ACTIONS.map((act) => (
                    <SquishyButton
                      key={act.id}
                      variant="ghost"
                      sound="boop"
                      onClick={() => fireAction(act.id, act.durationSec)}
                      className="px-3 py-1.5 text-xs"
                    >
                      {act.name}
                    </SquishyButton>
                  ))}
                </div>
              </div>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Shirt className="h-4 w-4 text-[#d93d87]" />
              Tủ Đồ Mặc Trang Phục & Phụ Kiện
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Bộ trang phục chính {awakenedForm ? "(Đang ở dạng 2D)" : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.outfits.map((outfit) => (
                    <SquishyButton
                      key={outfit.id}
                      variant={
                        wardrobe.outfitId === outfit.id ? "primary" : "secondary"
                      }
                      sound="chime"
                      onClick={() => {
                        if (awakenedForm) setAwakenedForm(false);
                        setWardrobe((prev) => ({
                          ...prev,
                          outfitId: outfit.id,
                        }));
                      }}
                      className="px-3.5 py-1.5 text-xs"
                    >
                      {outfit.name} ({outfit.rarity})
                    </SquishyButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1.5 font-extrabold text-[#7a627d]">
                  Phụ kiện mắt & Cầm tay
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
                    Bỏ kính
                  </SquishyButton>
                  {eyewearItems.map((item) => (
                    <SquishyButton
                      key={item.id}
                      variant={
                        wardrobe.eyewearId === item.id ? "primary" : "secondary"
                      }
                      sound="boop"
                      onClick={() => {
                        if (awakenedForm) setAwakenedForm(false);
                        setWardrobe((prev) => ({
                          ...prev,
                          eyewearId: item.id,
                        }));
                      }}
                      className="px-3 py-1.5 text-xs"
                    >
                      {item.name}
                    </SquishyButton>
                  ))}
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
                        wardrobe.handheldId === item.id
                          ? "primary"
                          : "secondary"
                      }
                      sound="boop"
                      onClick={() => {
                        if (awakenedForm) setAwakenedForm(false);
                        setWardrobe((prev) => ({
                          ...prev,
                          handheldId: item.id,
                        }));
                      }}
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
              Biểu Cảm Vẽ Tay & Tương Tác Nhanh
            </h2>
            <div className="mb-3 flex flex-wrap gap-2">
              {EMOTIONS.map((item) => (
                <SquishyButton
                  key={item.id}
                  variant={forcedEmotion === item.id ? "primary" : "secondary"}
                  sound="boop"
                  onClick={() => setForcedEmotion(item.id)}
                  className="px-3 py-1.5 text-xs"
                >
                  {item.label}
                </SquishyButton>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-[#f4dfeb] pt-3">
              <SquishyButton
                variant="primary"
                sound="chime"
                onClick={() => fireInteraction("pet_head")}
                className="px-3.5 py-1.5 text-xs"
              >
                <Heart className="h-3.5 w-3.5" /> Xoa đầu
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="pop"
                onClick={() => fireInteraction("pinch_cheek")}
                className="px-3.5 py-1.5 text-xs"
              >
                Véo / Chọc má
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() => fireInteraction("give_snack")}
                className="px-3.5 py-1.5 text-xs"
              >
                Tặng {profile.favoriteFood}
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
