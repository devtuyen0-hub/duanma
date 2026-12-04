"use client";

import {
  mountSpriteChibiStage,
  type EmotionSnapshot,
  type PointerZone,
  type SpriteChibiStageHandle,
} from "@mochimate/chibi-engine";
import type {
  ChibiCharacterProfile,
  ChibiEmotion,
  EquippedWardrobe,
  InteractionType,
} from "@mochimate/shared";
import { useEffect, useRef, useState } from "react";
import { recordHeadPetQuest } from "@/features/companion-state/useCompanionStore";
import { playCuteBoop } from "@/features/design-system/sound";

export interface PendingActionPayload {
  id: string;
  durationSec: number;
  dialogue?: string;
  nonce: number;
}

export interface PendingGiftReactionPayload {
  affinity: "favorite" | "normal" | "disliked";
  dialogue: string;
  isSpecialSsr?: boolean;
  nonce: number;
}

interface ArtistChibiStageProps {
  profile: ChibiCharacterProfile;
  wardrobe: EquippedWardrobe;
  awakenedForm?: boolean;
  autoIdle?: boolean;
  forcedEmotion?: ChibiEmotion | null;
  pendingInteraction?: { type: InteractionType; nonce: number } | null;
  pendingAction?: PendingActionPayload | null;
  pendingGiftReaction?: PendingGiftReactionPayload | null;
  onFeedDrop?: (giftId: string) => void;
  onSnapshot?: (snapshot: EmotionSnapshot) => void;
  compact?: boolean;
  transparentStage?: boolean;
}

export function ArtistChibiStage({
  profile,
  wardrobe,
  awakenedForm = false,
  autoIdle = true,
  forcedEmotion,
  pendingInteraction,
  pendingAction,
  pendingGiftReaction,
  onFeedDrop,
  onSnapshot,
  compact = false,
  transparentStage = false,
}: ArtistChibiStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SpriteChibiStageHandle | null>(null);
  const onSnapshotRef = useRef(onSnapshot);
  const lastAppliedWardrobeRef = useRef<string>(JSON.stringify(wardrobe));
  const lastAwakenedRef = useRef<boolean>(awakenedForm);

  const [ready, setReady] = useState(false);
  const [cursorZone, setCursorZone] = useState<PointerZone>("none");
  const [feedDragOver, setFeedDragOver] = useState(false);
  const [dialogue, setDialogue] = useState(
    `Chào cậu! Tớ là ${profile.name}~ Xoa đầu, véo má hoặc kéo đồ ăn cho tớ nè!`
  );

  useEffect(() => {
    onSnapshotRef.current = onSnapshot;
  }, [onSnapshot]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const controller = new AbortController();
    let mountedHandle: SpriteChibiStageHandle | null = null;
    setReady(false);

    void mountSpriteChibiStage({
      host,
      profile,
      initialWardrobe: wardrobe,
      initialAwakened: awakenedForm,
      signal: controller.signal,
      onSnapshot: (snap) => onSnapshotRef.current?.(snap),
      onZoneChange: (zone) => setCursorZone(zone),
      onInteractionSound: (kind) => playCuteBoop(kind),
      onDialogue: (text) => setDialogue(text),
      onHeadPet: () => recordHeadPetQuest(),
    }).then((handle) => {
      if (controller.signal.aborted) {
        handle.destroy();
        return;
      }
      mountedHandle = handle;
      handleRef.current = handle;
      lastAppliedWardrobeRef.current = JSON.stringify(wardrobe);
      lastAwakenedRef.current = awakenedForm;
      handle.setAutoIdle(autoIdle);
      setReady(true);
    });

    return () => {
      controller.abort();
      handleRef.current = null;
      mountedHandle?.destroy();
    };
    // Mount once per character profile ID; subsequent updates flow via handleRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.id]);

  useEffect(() => {
    if (!ready) return;
    const serialized = JSON.stringify(wardrobe);
    if (serialized === lastAppliedWardrobeRef.current) return;
    lastAppliedWardrobeRef.current = serialized;
    handleRef.current?.setWardrobe(wardrobe, true);
  }, [wardrobe, ready]);

  useEffect(() => {
    if (!ready || awakenedForm === lastAwakenedRef.current) return;
    lastAwakenedRef.current = awakenedForm;
    handleRef.current?.setAwakenedForm(awakenedForm, true);
  }, [awakenedForm, ready]);

  useEffect(() => {
    if (!ready) return;
    handleRef.current?.setAutoIdle(autoIdle);
  }, [autoIdle, ready]);

  useEffect(() => {
    if (ready && forcedEmotion) {
      handleRef.current?.forceEmotion(forcedEmotion);
    }
  }, [forcedEmotion, ready]);

  useEffect(() => {
    if (ready && pendingInteraction) {
      handleRef.current?.triggerInteraction(pendingInteraction.type);
    }
  }, [pendingInteraction, ready]);

  useEffect(() => {
    if (ready && pendingAction) {
      handleRef.current?.playAction(
        pendingAction.id,
        pendingAction.durationSec,
        pendingAction.dialogue
      );
    }
  }, [pendingAction, ready]);

  useEffect(() => {
    if (ready && pendingGiftReaction) {
      handleRef.current?.playGiftReaction(
        pendingGiftReaction.affinity,
        pendingGiftReaction.dialogue,
        pendingGiftReaction.isSpecialSsr
      );
    }
  }, [pendingGiftReaction, ready]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!onFeedDrop) return;
    if (!e.dataTransfer.types.includes("text/mochimate-gift")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    if (!feedDragOver) setFeedDragOver(true);
    handleRef.current?.setFeedHover(true, normX);
  };

  const handleDragLeave = () => {
    if (!feedDragOver) return;
    setFeedDragOver(false);
    handleRef.current?.setFeedHover(false, 0);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (!onFeedDrop) return;
    const giftId = e.dataTransfer.getData("text/mochimate-gift");
    setFeedDragOver(false);
    handleRef.current?.setFeedHover(false, 0);
    if (giftId) {
      e.preventDefault();
      onFeedDrop(giftId);
    }
  };

  const cursorClass =
    cursorZone === "head"
      ? "cursor-grab"
      : cursorZone === "cheek"
        ? "cursor-pointer"
        : cursorZone === "body"
          ? "cursor-move"
          : "cursor-default";

  return (
    <div className="relative flex flex-col items-center">
      <div className="mb-3 max-w-sm rounded-2xl border border-[#e4ddd4] bg-[#ffffff] px-4 py-2 text-center text-xs font-bold text-[#2a2529] shadow-[0_2px_0_#e4ddd4]">
        “{dialogue}”
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full overflow-hidden rounded-[22px] border transition ${
          feedDragOver
            ? "border-dashed border-[#c93b6b] ring-4 ring-[#fdf0f4]"
            : transparentStage
              ? "border-white/50"
              : "border-[#e4ddd4] bg-gradient-to-b from-[#faf7f2] via-[#ffffff] to-[#f4efe7] shadow-inner"
        } ${
          compact ? "h-[330px] max-w-[360px]" : "h-[410px] max-w-[440px]"
        } ${cursorClass}`}
      >
        {/* Dedicated empty container owned exclusively by PixiJS (no React children!) */}
        <div ref={hostRef} className="h-full w-full" />

        {feedDragOver && (
          <div className="pointer-events-none absolute inset-x-4 bottom-3 rounded-full border border-[#f0c7d6] bg-[#fdf0f4]/95 py-1.5 text-center text-[11px] font-black text-[#c93b6b] shadow-xs">
            Thả ra để đút cho {profile.name} ăn nào~!
          </div>
        )}

        {!ready && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-extrabold text-[#635c64]">
            Đang đánh thức {profile.name}...
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-[#635c64]">
        <span className="rounded-full border border-[#e4ddd4] bg-[#ffffff] px-3 py-1 shadow-xs">
          Vùng chạm:{" "}
          <strong className="text-[#c93b6b]">
            {cursorZone === "head"
              ? "Tai & Tóc (Xoa đầu bắn tim)"
              : cursorZone === "cheek"
                ? "Má (Bấm véo / Chọc phồng má)"
                : cursorZone === "body"
                  ? "Thân (Kéo nhấc lên)"
                  : "Di chuột lên bé để tương tác"}
          </strong>
        </span>
      </div>
    </div>
  );
}
