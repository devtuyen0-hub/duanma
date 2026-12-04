import type { ReactNode } from "react";

interface PastelCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  stampLabel?: string;
}

/**
 * Tactile stationery card with warm oat-stone border, Mochi cushion bottom lip,
 * and an optional subtle corner stamp label for MochiMate's signature craft.
 */
export function PastelCard({
  children,
  className = "",
  interactive = false,
  stampLabel,
}: PastelCardProps) {
  return (
    <div
      className={`relative rounded-[24px] border border-[#e4ddd4] bg-[#ffffff] p-6 text-[#2a2529] shadow-[0_3px_0_#e4ddd4,0_10px_24px_rgba(42,37,41,0.05)] ${
        interactive ? "spring-hover" : ""
      } ${className}`}
    >
      {stampLabel && (
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#e4ddd4] bg-[#faf7f2] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#635c64]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#c93b6b]"
          />
          {stampLabel}
        </span>
      )}
      {children}
    </div>
  );
}
