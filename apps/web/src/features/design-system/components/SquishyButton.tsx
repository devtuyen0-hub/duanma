"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { playCuteBoop } from "../sound";

interface SquishyButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  sound?: "boop" | "chime" | "pop" | "none";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  title?: string;
}

const VARIANT_CLASSES: Record<
  NonNullable<SquishyButtonProps["variant"]>,
  string
> = {
  primary:
    "bg-[#c93b6b] text-white border border-[#96244c]/25 shadow-[0_4px_0_#96244c,0_8px_18px_rgba(201,59,107,0.22)] hover:bg-[#d84678]",
  secondary:
    "bg-white text-[#2a2529] border border-[#d9cfc3] shadow-[0_3px_0_#e4ddd4,0_6px_14px_rgba(42,37,41,0.05)] hover:bg-[#faf7f2]",
  ghost:
    "bg-[#f2ede6]/85 text-[#49424a] border border-[#e4ddd4] hover:bg-white hover:text-[#2a2529]",
};

export function SquishyButton({
  children,
  onClick,
  variant = "primary",
  sound = "pop",
  className = "",
  disabled = false,
  type = "button",
  title,
}: SquishyButtonProps) {
  const prefersReduced = useReducedMotion();

  const handleClick = () => {
    if (disabled) return;
    if (sound !== "none") {
      playCuteBoop(sound);
    }
    onClick?.();
  };

  return (
    <motion.button
      type={type}
      title={title}
      disabled={disabled}
      onClick={handleClick}
      whileHover={prefersReduced || disabled ? undefined : { scale: 1.02 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.96, y: 2 }}
      transition={{ type: "spring", stiffness: 520, damping: 24 }}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-extrabold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a2529] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}
