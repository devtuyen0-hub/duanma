"use client";

import type { BondProgress, ChibiCharacterProfile } from "@mochimate/shared";
import { BookHeart, Crown, Monitor, Sparkles } from "lucide-react";
import type { DiaryEntry } from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

interface MemoryDiaryCardProps {
  profile: ChibiCharacterProfile;
  progress: BondProgress;
  diary: DiaryEntry[];
  awakenedForm: boolean;
  desktopNotice: string | null;
  onToggleAwakened: () => void;
  onJumpLevel: (targetLevel: number) => void;
  onPopoutDesktop: () => void;
  onSpawnShimeji?: () => void;
}

export function MemoryDiaryCard({
  profile,
  progress,
  diary,
  awakenedForm,
  desktopNotice,
  onToggleAwakened,
  onJumpLevel,
  onPopoutDesktop,
  onSpawnShimeji,
}: MemoryDiaryCardProps) {
  const awakeningUnlocked = progress.level >= progress.maxLevel;

  return (
    <PastelCard className="border-[#f7c8e0] bg-gradient-to-br from-white/95 to-[#fff1f8]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-black text-[#3c2a3e]">
          <Crown className="h-4 w-4 text-[#d93d87]" />
          Hảo Cảm, Mốc Thưởng & Thức Tỉnh 2D
        </h2>
        <span className="rounded-full bg-[#ffe6f3] px-2.5 py-0.5 text-xs font-black text-[#d93d87]">
          Lv.{progress.level} / {progress.maxLevel}
        </span>
      </div>

      <div className="mb-1.5 h-3 w-full overflow-hidden rounded-full bg-[#f4dfeb]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#ff7eb6] to-[#a78bfa] transition-all duration-300"
          style={{ width: `${progress.progressPct}%` }}
        />
      </div>
      <div className="mb-3 flex justify-between text-[11px] font-bold text-[#7a627d]">
        <span>
          EXP cấp hiện tại: {progress.xpIntoLevel} / {progress.xpForNextLevel}
        </span>
        <span>
          Mốc mở khóa: Lv.10 Hào quang • Lv.20 Vương miện • Lv.30 Cánh sao • Lv.50 2D
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {!awakeningUnlocked ? (
          <>
            <SquishyButton
              variant="secondary"
              sound="boop"
              onClick={() =>
                onJumpLevel(Math.min(progress.maxLevel, progress.level + 10))
              }
              className="px-3.5 py-1.5 text-xs"
            >
              +10 Cấp (Test)
            </SquishyButton>
            <SquishyButton
              variant="primary"
              sound="chime"
              onClick={() => onJumpLevel(progress.maxLevel)}
              className="px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" /> Test Mở Khóa Lv.{progress.maxLevel} Ngay
            </SquishyButton>
          </>
        ) : (
          <>
            <SquishyButton
              variant={awakenedForm ? "secondary" : "primary"}
              sound="chime"
              onClick={onToggleAwakened}
              className="px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {awakenedForm ? "Quay về Dạng Chibi" : "Biến Hình Dạng 2D Anime"}
            </SquishyButton>

            <SquishyButton
              variant="primary"
              sound="chime"
              onClick={onPopoutDesktop}
              className="px-3.5 py-1.5 text-xs"
            >
              <Monitor className="h-3.5 w-3.5" /> Thả ra Cửa Sổ Desktop
            </SquishyButton>

            {onSpawnShimeji && (
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={onSpawnShimeji}
                className="px-3.5 py-1.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" /> Thả Shimeji ra Taskbar
              </SquishyButton>
            )}
          </>
        )}
      </div>

      {desktopNotice && (
        <p className="mt-2.5 rounded-xl bg-white/90 px-3 py-2 text-[11px] font-bold text-[#6b536e]">
          {desktopNotice}
        </p>
      )}

      <div className="mt-4 border-t border-[#f4dfeb] pt-3">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-black text-[#3c2a3e]">
          <BookHeart className="h-3.5 w-3.5 text-[#d93d87]" />
          Sổ Nhật Ký Kỷ Niệm cùng {profile.name}
        </p>
        <div className="max-h-32 space-y-1.5 overflow-y-auto pr-1 text-[11px]">
          {diary.map((entry) => (
            <div
              key={entry.id}
              className="flex items-start justify-between gap-2 rounded-xl bg-white/80 px-2.5 py-1.5 text-[#5b4360]"
            >
              <span className="font-semibold">{entry.text}</span>
              <span className="shrink-0 text-[10px] font-extrabold text-[#a186a6]">
                {entry.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </PastelCard>
  );
}
