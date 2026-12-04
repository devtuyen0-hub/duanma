"use client";

import { X } from "lucide-react";
import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";
import { playCuteBoop } from "../sound";

interface CuteModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function CuteModal({ open, onClose, title, children }: CuteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      playCuteBoop("chime");
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => onClose()}
      onClick={handleBackdropClick}
      aria-labelledby="cute-modal-title"
      className="cute-dialog"
    >
      <div className="rounded-[24px] border border-[#e4ddd4] bg-[#ffffff] p-6 text-[#2a2529] shadow-[0_6px_0_#e4ddd4,0_24px_48px_rgba(42,37,41,0.18)]">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#efe9e0] pb-3">
          <h2 id="cute-modal-title" className="text-lg font-black tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => {
              playCuteBoop("pop");
              onClose();
            }}
            aria-label="Đóng cửa sổ"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#e4ddd4] bg-[#faf7f2] text-[#2a2529] transition hover:bg-[#f2ede6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a2529]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
