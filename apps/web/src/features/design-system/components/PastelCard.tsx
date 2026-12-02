import type { ReactNode } from "react";

interface PastelCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export function PastelCard({
  children,
  className = "",
  interactive = false,
}: PastelCardProps) {
  return (
    <div
      className={`rounded-3xl border-2 border-white/80 bg-white/75 p-6 shadow-[0_14px_34px_rgba(167,139,250,0.14)] backdrop-blur-md ${
        interactive ? "spring-hover" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
