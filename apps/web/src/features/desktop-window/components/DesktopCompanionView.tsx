"use client";

import type { ChibiCharacterProfile, EquippedWardrobe } from "@mochimate/shared";
import { Sparkles, Star } from "lucide-react";
import { useState } from "react";
import {
  ArtistChibiStage,
  type PendingActionPayload,
} from "@/features/chibi-stage/components/ArtistChibiStage";
import { useCompanionStore } from "@/features/companion-state/useCompanionStore";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

export interface DesktopCompanionViewProps {
  profile: ChibiCharacterProfile;
}

export function DesktopCompanionView({ profile }: DesktopCompanionViewProps) {
  const store = useCompanionStore();
  const savedWardrobe: EquippedWardrobe = store.perChibi[profile.id]?.wardrobe ?? {
    outfitId: profile.outfits[0].id,
    headwearId: null,
    eyewearId: null,
    handheldId: null,
  };

  const [awakenedForm, setAwakenedForm] = useState(true);
  const [autoIdle, setAutoIdle] = useState(true);
  const [pendingAction, setPendingAction] =
    useState<PendingActionPayload | null>(null);

  const playExclusive = (id: string, durationSec: number, dialogue: string) => {
    setPendingAction((prev) => ({
      id,
      durationSec,
      dialogue,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between bg-gradient-to-b from-[#fff5fa] via-[#f9f1ff] to-[#eef6ff] p-3">
      <div className="flex w-full items-center justify-between gap-2 rounded-2xl bg-white/85 px-3 py-2 text-xs font-extrabold shadow-xs">
        <span className="flex items-center gap-1.5 text-[#d93d87]">
          <Sparkles className="h-3.5 w-3.5" />
          {profile.name} • {awakenedForm ? "Dạng 2D Thức Tỉnh" : "Dạng Chibi"}
        </span>

        <button
          type="button"
          onClick={() => setAwakenedForm((prev) => !prev)}
          className="cursor-pointer rounded-full bg-[#ffe6f3] px-2.5 py-1 text-[11px] font-extrabold text-[#d93d87] hover:bg-[#ffd6eb]"
        >
          Đổi {awakenedForm ? "Chibi" : "2D"}
        </button>
      </div>

      <div className="my-2 w-full">
        <ArtistChibiStage
          profile={profile}
          wardrobe={savedWardrobe}
          awakenedForm={awakenedForm}
          autoIdle={autoIdle}
          pendingAction={pendingAction}
          compact
        />
      </div>

      <div className="flex w-full flex-col gap-2 rounded-2xl bg-white/85 p-2.5 shadow-xs">
        <div className="flex flex-wrap justify-center gap-1.5">
          {profile.exclusiveActions.map((act) => (
            <SquishyButton
              key={act.id}
              variant={act.unlockedAtAwakening ? "primary" : "secondary"}
              sound="chime"
              onClick={() =>
                playExclusive(act.id, act.durationSec, act.dialogue)
              }
              className="px-2.5 py-1 text-[11px]"
            >
              {act.unlockedAtAwakening && <Star className="h-3 w-3" />}
              {act.name}
            </SquishyButton>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAutoIdle((prev) => !prev)}
          className="cursor-pointer text-center text-[11px] font-bold text-[#7a627d] hover:text-[#d93d87]"
        >
          {autoIdle ? "● Tự động đung đưa & diễn: BẬT" : "○ Tự động diễn: TẮT"}
        </button>
      </div>
    </main>
  );
}
