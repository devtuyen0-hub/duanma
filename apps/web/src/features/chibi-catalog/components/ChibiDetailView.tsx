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
  { id: "neutral", label: "BÃ¬nh thÆ°á»ng" },
  { id: "happy", label: "Vui ráº¡ng rá»¡ âœ¨" },
  { id: "shy", label: "NgÆ°á»£ng Ä‘á» máº·t ðŸ˜³" },
  { id: "teary", label: "Buá»“n rÆ°ng rÆ°ng ðŸ¥º" },
  { id: "pout", label: "Giáº­n phá»“ng mÃ¡ ðŸ’¢" },
  { id: "surprised", label: "Giáº­t mÃ¬nh ðŸ˜²" },
  { id: "sleepy", label: "NgÃ¡i ngá»§ ðŸ˜´" },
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
        `ChÃºc má»«ng! ${profile.name} vá»«a Ä‘áº¡t Lv.${maxLevel} vÃ  má»Ÿ khÃ³a Dáº¡ng Thá»©c Tá»‰nh 2D!`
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
        "ÄÃ£ tháº£ cá»­a sá»• ná»•i Always-on-Top ra mÃ n hÃ¬nh Desktop! Báº¡n cÃ³ thá»ƒ thu nhá» tab nÃ y vÃ  lÃ m viá»‡c khÃ¡c."
      );
    } else if (mode === "popup") {
      setDesktopNotice(`ÄÃ£ má»Ÿ cá»­a sá»• ná»•i dáº¡ng Popup (${desktopRoute}).`);
    } else {
      setDesktopNotice(
        "TrÃ¬nh duyá»‡t Ä‘ang cháº·n cá»­a sá»• báº­t lÃªn. HÃ£y cho phÃ©p Popup hoáº·c dÃ¹ng Chrome/Edge Ä‘á»ƒ tháº£ ra Desktop."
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
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#49424a] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" />{" "}
            {seriesMeta?.name ?? "Bá»™ SÆ°u Táº­p"}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-2 text-xs font-bold text-[#635c64] hover:bg-white"
          >
            Trang chá»§
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#c93b6b]">
              BÃ© #{orderNumber} â€¢ {seriesMeta?.name ?? profile.series} â€¢{" "}
              {profile.rarity}
            </p>
            <h1 className="text-2xl font-black">
              {profile.name} â€”{" "}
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
              <Coffee className="h-3.5 w-3.5" /> PhÃ²ng Lofi & Pomodoro
            </SquishyButton>
          </Link>
          <Link href="/gacha">
            <SquishyButton variant="ghost" sound="pop" className="text-xs">
              <Gift className="h-3.5 w-3.5" /> Má»Ÿ Há»™p MÃ¹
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

            <div className="space-y-2 rounded-2xl bg-[#faf7f2] p-4 text-xs text-[#5a535c]">
              <p className="font-bold text-[#2a2529]">
                {awakenedForm ? profile.awakening.bio2D : profile.bio}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 font-extrabold">
                <span>
                  Biá»ƒu cáº£m:{" "}
                  <strong className="text-[#c93b6b]">
                    {snapshot?.emotion ?? "neutral"}
                  </strong>
                </span>
                <span>
                  MÃ³n tá»§ (x2 EXP):{" "}
                  <strong className="text-[#c93b6b]">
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
                    ? `ÄÃ£ tháº£ ${profile.name} Ä‘i dáº¡o trÃªn thanh Taskbar Windows!`
                    : "Báº­t app Desktop báº±ng `pnpm desktop` táº¡i d:\\DuAnMa Ä‘á»ƒ tháº£ bÃ© ra ngoÃ i Taskbar nhÃ© (hoáº·c thá»­ ngay táº¡i /shimeji)."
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
                <Play className="h-4 w-4 text-[#c93b6b]" />
                Kho HÃ nh Äá»™ng Chung & Äá»™ng TÃ¡c RiÃªng (Live2D Sway)
              </h2>
              <button
                type="button"
                onClick={() => setAutoIdle((prev) => !prev)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  autoIdle
                    ? "bg-[#f2ede6] text-[#c93b6b]"
                    : "bg-[#f3eef7] text-[#635c64]"
                }`}
              >
                {autoIdle ? "â— Tá»± Ä‘á»™ng diá»…n: Báº¬T" : "â—‹ Tá»± Ä‘á»™ng diá»…n: Táº®T"}
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="mb-1.5 font-extrabold text-[#635c64]">
                  Äá»™ng tÃ¡c Äá»™c Quyá»n cá»§a {profile.name}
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
                              `Äáº¡t Lv.${maxLevel} Ä‘á»ƒ má»Ÿ khÃ³a "${act.name}" (báº¡n cÃ³ thá»ƒ cho Äƒn quÃ  hoáº·c báº¥m Test Lv.${maxLevel} Ä‘á»ƒ má»Ÿ thá»­!).`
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
                <p className="mb-1.5 font-extrabold text-[#635c64]">
                  HÃ nh Ä‘á»™ng chung (Tá»± Ä‘á»™ng cÃ³ cho má»i Chibi)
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
              <Sparkles className="h-4 w-4 text-[#c93b6b]" />
              Biá»ƒu Cáº£m Váº½ Tay & TÆ°Æ¡ng TÃ¡c Nhanh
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
                <Heart className="h-3.5 w-3.5" /> Xoa Ä‘áº§u
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="pop"
                onClick={() => fireInteraction("pinch_cheek")}
                className="px-3.5 py-1.5 text-xs"
              >
                VÃ©o / Chá»c mÃ¡
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() => fireInteraction("praise")}
                className="px-3.5 py-1.5 text-xs"
              >
                Khen ngá»£i
              </SquishyButton>
              <SquishyButton
                variant="ghost"
                sound="pop"
                onClick={() => fireInteraction("neglect")}
                className="px-3.5 py-1.5 text-xs"
              >
                Bá» quÃªn lÃ¢u
              </SquishyButton>
            </div>
          </PastelCard>
        </div>
      </div>
    </main>
  );
}
