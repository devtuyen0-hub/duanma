"use client";

import {
  mountChibiStage,
  type ChibiStageHandle,
  type EmotionSnapshot,
  type PointerZone,
} from "@mochimate/chibi-engine";
import type {
  ChibiBlueprint,
  ChibiEmotion,
  InteractionType,
} from "@mochimate/shared";
import { useEffect, useRef, useState } from "react";
import { playCuteBoop } from "@/features/design-system/sound";

interface ChibiStageCanvasProps {
  blueprint: ChibiBlueprint;
  forcedEmotion?: ChibiEmotion | null;
  pendingInteraction?: { type: InteractionType; nonce: number } | null;
  onSnapshot?: (snapshot: EmotionSnapshot) => void;
  onZoneChange?: (zone: PointerZone) => void;
}

export function ChibiStageCanvas({
  blueprint,
  forcedEmotion,
  pendingInteraction,
  onSnapshot,
  onZoneChange,
}: ChibiStageCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<ChibiStageHandle | null>(null);
  const onSnapshotRef = useRef(onSnapshot);
  const onZoneChangeRef = useRef(onZoneChange);

  const [cursorZone, setCursorZone] = useState<PointerZone>("none");
  const [dialogue, setDialogue] = useState(
    "Di chuột lại gần xoa đầu hoặc véo má thử nhé!"
  );

  useEffect(() => {
    onSnapshotRef.current = onSnapshot;
  }, [onSnapshot]);

  useEffect(() => {
    onZoneChangeRef.current = onZoneChange;
  }, [onZoneChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const controller = new AbortController();
    let mountedHandle: ChibiStageHandle | null = null;

    void mountChibiStage({
      host,
      blueprint,
      signal: controller.signal,
      onSnapshot: (snap) => onSnapshotRef.current?.(snap),
      onZoneChange: (zone) => {
        setCursorZone(zone);
        onZoneChangeRef.current?.(zone);
      },
      onInteractionSound: (kind) => playCuteBoop(kind),
      onDialogue: (text) => setDialogue(text),
    }).then((handle) => {
      if (controller.signal.aborted) {
        handle.destroy();
        return;
      }
      mountedHandle = handle;
      handleRef.current = handle;
    });

    return () => {
      controller.abort();
      handleRef.current = null;
      mountedHandle?.destroy();
    };
    // Mount WebGL stage once per component lifecycle; updates flow through handleRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handleRef.current?.setBlueprint(blueprint);
  }, [blueprint]);

  useEffect(() => {
    if (forcedEmotion) {
      handleRef.current?.forceEmotion(forcedEmotion);
    }
  }, [forcedEmotion]);

  useEffect(() => {
    if (pendingInteraction) {
      handleRef.current?.triggerInteraction(pendingInteraction.type);
    }
  }, [pendingInteraction]);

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
      <div className="mb-3 max-w-sm rounded-2xl border-2 border-[#f4cde0] bg-white/90 px-4 py-2 text-center text-xs font-bold text-[#4d344e] shadow-sm">
        “{dialogue}”
      </div>

      <div
        ref={hostRef}
        className={`relative h-[360px] w-full max-w-[440px] rounded-3xl border-2 border-white/90 bg-gradient-to-b from-[#fff5fa] to-[#f4eeff] shadow-inner ${cursorClass}`}
      />

      <div className="mt-2 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-[#7a627d]">
        <span className="rounded-full bg-white/80 px-2.5 py-0.5">
          Vùng tương tác:{" "}
          <strong className="text-[#d93d87]">
            {cursorZone === "head"
              ? "Đỉnh đầu (Xoa đầu)"
              : cursorZone === "cheek"
                ? "Má (Bấm véo / Chọc phồng)"
                : cursorZone === "body"
                  ? "Thân (Kéo nhấc lên)"
                  : "Ngoài vùng chạm"}
          </strong>
        </span>
      </div>
    </div>
  );
}
