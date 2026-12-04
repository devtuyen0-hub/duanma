"use client";

import type { EmotionSnapshot } from "@mochimate/chibi-engine";
import {
  UNIVERSAL_ACTIONS,
  computeBondProgress,
  type ChibiCharacterProfile,
  type ChibiEmotion,
  type EquippedWardrobe,
  type InteractionType,
} from "@mochimate/shared";
import {
  ArrowLeft,
  Coffee,
  Gift,
  Heart,
  Monitor,
  Play,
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
  type PendingGiftReactionPayload,
} from "@/features/chibi-stage/components/ArtistChibiStage";
import {
  feedGiftToChibi,
  jumpChibiBondLevel,
  updateChibiWardrobe,
  useCompanionStore,
} from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { openFloatingDesktopWindow } from "@/features/desktop-window/openDesktopWindow";
import { GiftFeedTray } from "@/features/gifts-and-bond/components/GiftFeedTray";
import { MemoryDiaryCard } from "@/features/gifts-and-bond/components/MemoryDiaryCard";
import { spawnOnDesktopShimeji } from "@/features/shimeji/desktopBridge";
import { WardrobePanel } from "@/features/wardrobe/components/WardrobePanel";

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
  const store = useCompanionStore();
  const savedChibi = store.perChibi[profile.id];
  const wardrobe: EquippedWardrobe = savedChibi?.wardrobe ?? {
    outfitId: profile.outfits[0].id,
    headwearId: null,
    eyewearId: null,
    handheldId: null,
  };
  const bondProgress = computeBondProgress(
    savedChibi?.bondXp ?? 0,
    profile.awakening.maxBondLevel
  );
  const diary = savedChibi?.diary ?? [];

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
  const [pendingGiftReaction, setPendingGiftReaction] =
    useState<PendingGiftReactionPayload | null>(null);
  const [snapshot, setSnapshot] = useState<EmotionSnapshot | null>(null);

  const seriesMeta = getSeriesMetadata(profile.series);
  const orderNumber = getChibiCatalogNumber(profile.id);
  const maxLevel = profile.awakening.maxBondLevel;
  const awakeningUnlocked = bondProgress.level >= maxLevel;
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

  const handleFeedGift = (giftId: string) => {
    setForcedEmotion(null);
    const outcome = feedGiftToChibi(profile, giftId);
    if (!outcome.ok) {
      setDesktopNotice(outcome.dialogue);
      return;
    }
    setPendingGiftReaction((prev) => ({
      affinity: outcome.affinity,
      dialogue: outcome.dialogue,
      isSpecialSsr: outcome.isSpecialSsr,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    if (outcome.awakenedNow) {
      setAwakenedForm(true);
      setDesktopNotice(
        `Chúc mừng! ${profile.name} vừa đạt Lv.${maxLevel} và mở khóa Dạng Thức Tỉnh 2D!`
      );
    }
  };

  const handlePopoutDesktop = async () => {
    const mode = await openFloatingDesktopWindow(desktopRoute, {
      profile,
      wardrobe,
      awakenedForm: awakenedForm || awakeningUnlocked,
    });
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

  const visibleUniversalActions = UNIVERSAL_ACTIONS.filter(
    (a) => !a.hiddenFromActionBar
  );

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

        <div className="flex flex-wrap gap-2">
          <Link href="/shimeji">
            <SquishyButton variant="secondary" sound="chime" className="text-xs">
              <Monitor className="h-3.5 w-3.5" /> Shimeji Desktop
            </SquishyButton>
          </Link>
          <Link href="/room">
            <SquishyButton variant="secondary" sound="chime" className="text-xs">
              <Coffee className="h-3.5 w-3.5" /> Phòng Lofi & Pomodoro
            </SquishyButton>
          </Link>
          <Link href="/gacha">
            <SquishyButton variant="ghost" sound="pop" className="text-xs">
              <Gift className="h-3.5 w-3.5" /> Mở Hộp Mù
            </SquishyButton>
          </Link>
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
              pendingGiftReaction={pendingGiftReaction}
              onFeedDrop={handleFeedGift}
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
                  Món tủ (x2 EXP):{" "}
                  <strong className="text-[#d93d87]">
                    {profile.favoriteFood}
                  </strong>
                </span>
              </div>
            </div>
          </PastelCard>

          <MemoryDiaryCard
            profile={profile}
            progress={bondProgress}
            diary={diary}
            awakenedForm={awakenedForm}
            desktopNotice={desktopNotice}
            onToggleAwakened={() => setAwakenedForm((prev) => !prev)}
            onJumpLevel={(target) => {
              jumpChibiBondLevel(profile, target);
              if (target >= maxLevel) {
                setAwakenedForm(true);
              }
            }}
            onPopoutDesktop={() => void handlePopoutDesktop()}
            onSpawnShimeji={() => {
              void spawnOnDesktopShimeji({
                chibiId: profile.id,
                outfitId: wardrobe.outfitId,
                awakenedForm,
              }).then((ok) => {
                setDesktopNotice(
                  ok
                    ? `Đã thả ${profile.name} đi dạo trên thanh Taskbar Windows!`
                    : "Bật app Desktop bằng `pnpm desktop` tại d:\\DuAnMa để thả bé ra ngoài Taskbar nhé (hoặc thử ngay tại /shimeji)."
                );
              });
            }}
          />
        </div>

        <div className="flex flex-col gap-4">
          <GiftFeedTray profile={profile} onFeedGift={handleFeedGift} />

          <WardrobePanel
            profile={profile}
            wardrobe={wardrobe}
            bondLevel={bondProgress.level}
            awakenedForm={awakenedForm}
            onChangeWardrobe={(next) => {
              if (awakenedForm) setAwakenedForm(false);
              updateChibiWardrobe(profile, next);
            }}
            onLockedNotice={setDesktopNotice}
          />

          <PastelCard>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-black">
                <Play className="h-4 w-4 text-[#d93d87]" />
                Kho Hành Động Chung & Động Tác Riêng (Live2D Sway)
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
                              `Đạt Lv.${maxLevel} để mở khóa "${act.name}" (bạn có thể cho ăn quà hoặc bấm Test Lv.${maxLevel} để mở thử!).`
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
                  Hành động chung (Tự động có cho mọi Chibi)
                </p>
                <div className="flex flex-wrap gap-2">
                  {visibleUniversalActions.map((act) => (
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
                onClick={() => fireInteraction("praise")}
                className="px-3.5 py-1.5 text-xs"
              >
                Khen ngợi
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
