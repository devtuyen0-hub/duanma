"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { playCuteBoop } from "../sound";

interface SquishyButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  sound?: "boop" | "chime" | "pop" | "none";
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

const VARIANT_CLASSES: Record<NonNullable<SquishyButtonProps["variant"]>, string> = {
  primary:
    "bg-gradient-to-b from-[#ff8ec4] to-[#ff63ac] text-white shadow-[0_6px_0_#d93d87,0_12px_22px_rgba(255,99,172,0.3)] hover:brightness-105",
  secondary:
    "bg-white/90 text-[#3c2a3e] border-2 border-[#f4cde0] shadow-[0_5px_0_#ecc0d6,0_10px_20px_rgba(167,139,250,0.14)] hover:bg-white",
  ghost:
    "bg-white/60 text-[#5b4360] border border-[#ebd7e9] hover:bg-white/90",
};

export function SquishyButton({
  children,
  variant = "primary",
  sound = "boop",
  onClick,
  type = "button",
  disabled = false,
  className = "",
  ariaLabel,
}: SquishyButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={
        prefersReducedMotion || disabled ? undefined : { scale: 1.03, y: -1 }
      }
      whileTap={
        prefersReducedMotion || disabled ? undefined : { scale: 0.94, y: 3 }
      }
      transition={{ type: "spring", stiffness: 520, damping: 20 }}
      onClick={() => {
        if (disabled) return;
        if (sound !== "none") {
          playCuteBoop(sound);
        }
        onClick?.();
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-tight transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a78bfa] ${
        disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"
      } ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}
