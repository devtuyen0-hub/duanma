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
import { playCuteBoop } from "@/features/design-system/sound";

interface ArtistChibiStageProps {
  profile: ChibiCharacterProfile;
  wardrobe: EquippedWardrobe;
  forcedEmotion?: ChibiEmotion | null;
  pendingInteraction?: { type: InteractionType; nonce: number } | null;
  onSnapshot?: (snapshot: EmotionSnapshot) => void;
  compact?: boolean;
}

export function ArtistChibiStage({
  profile,
  wardrobe,
  forcedEmotion,
  pendingInteraction,
  onSnapshot,
  compact = false,
}: ArtistChibiStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SpriteChibiStageHandle | null>(null);
  const onSnapshotRef = useRef(onSnapshot);
  const lastAppliedWardrobeRef = useRef<string>(JSON.stringify(wardrobe));

  const [ready, setReady] = useState(false);
  const [cursorZone, setCursorZone] = useState<PointerZone>("none");
  const [dialogue, setDialogue] = useState(
    `Chào cậu! Tớ là ${profile.name}~ Xoa đầu hoặc véo má tớ thử đi!`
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
      signal: controller.signal,
      onSnapshot: (snap) => onSnapshotRef.current?.(snap),
      onZoneChange: (zone) => setCursorZone(zone),
      onInteractionSound: (kind) => playCuteBoop(kind),
      onDialogue: (text) => setDialogue(text),
    }).then((handle) => {
      if (controller.signal.aborted) {
        handle.destroy();
        return;
      }
      mountedHandle = handle;
      handleRef.current = handle;
      lastAppliedWardrobeRef.current = JSON.stringify(wardrobe);
      setReady(true);
    });

    return () => {
      controller.abort();
      handleRef.current = null;
      mountedHandle?.destroy();
    };
    // Mount once per character profile ID; wardrobe & emotion updates use imperative handle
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
    if (ready && forcedEmotion) {
      handleRef.current?.forceEmotion(forcedEmotion);
    }
  }, [forcedEmotion, ready]);

  useEffect(() => {
    if (ready && pendingInteraction) {
      handleRef.current?.triggerInteraction(pendingInteraction.type);
    }
  }, [pendingInteraction, ready]);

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
      <div className="mb-3 max-w-sm rounded-2xl border-2 border-[#f4cde0] bg-white/95 px-4 py-2 text-center text-xs font-bold text-[#4d344e] shadow-sm">
        “{dialogue}”
      </div>

      <div
        className={`relative w-full overflow-hidden rounded-3xl border-2 border-white/90 bg-gradient-to-b from-[#fff5fa] via-[#fdf2ff] to-[#f2ecff] shadow-inner ${
          compact ? "h-[330px] max-w-[360px]" : "h-[395px] max-w-[440px]"
        } ${cursorClass}`}
      >
        {/* Dedicated empty container owned exclusively by PixiJS (no React children!) */}
        <div ref={hostRef} className="h-full w-full" />

        {!ready && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-extrabold text-[#d93d87]">
            Đang đánh thức {profile.name}...
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-[#7a627d]">
        <span className="rounded-full bg-white/85 px-3 py-1 shadow-xs">
          Vùng chạm:{" "}
          <strong className="text-[#d93d87]">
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
