"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { playCuteBoop } from "../sound";

interface CuteModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function CuteModal({ open, onClose, title, children }: CuteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native closedby="any" (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const handleClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const clickedInside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;

      if (!clickedInside) {
        dialog.close();
      }
    };

    dialog.addEventListener("click", handleClick);
    return () => dialog.removeEventListener("click", handleClick);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={() => onClose()}
      className="cute-dialog"
    >
      <div className="rounded-3xl border-2 border-white bg-[#fff9fc] p-6 text-[#3c2a3e] shadow-[0_24px_60px_rgba(60,42,62,0.22)]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg font-extrabold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Đóng cửa sổ"
            onClick={() => {
              playCuteBoop("pop");
              dialogRef.current?.close();
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#ffe6f3] text-[#d93d87] transition-transform hover:scale-105 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </dialog>
  );
}
