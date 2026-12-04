"use client";

interface MochiSealProps {
  size?: number;
  className?: string;
  mood?: "happy" | "wink" | "calm";
}

/**
 * MochiSeal — Signature mascot emblem of MochiMate.
 * Geometric squircle mochi silhouette with warm charcoal outline,
 * tiny rounded ears, and subtle coral-berry blush cheeks.
 */
export function MochiSeal({
  size = 36,
  className = "",
  mood = "happy",
}: MochiSealProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle bottom stamp shadow */}
      <ellipse cx="24" cy="41.5" rx="14" ry="3" fill="#E4DDD4" />
      {/* Left & Right tiny mochi ears */}
      <circle
        cx="14.5"
        cy="13"
        r="5.5"
        fill="#FFFFFF"
        stroke="#2A2529"
        strokeWidth="2.4"
      />
      <circle
        cx="33.5"
        cy="13"
        r="5.5"
        fill="#FFFFFF"
        stroke="#2A2529"
        strokeWidth="2.4"
      />
      <circle cx="14.5" cy="13" r="2.2" fill="#F4C7D7" />
      <circle cx="33.5" cy="13" r="2.2" fill="#F4C7D7" />
      {/* Plump Mochi squircle body */}
      <rect
        x="8"
        y="12"
        width="32"
        height="28"
        rx="14"
        fill="#FFFFFF"
        stroke="#2A2529"
        strokeWidth="2.4"
      />
      {/* Signature stationery corner shine */}
      <path
        d="M14 17.5C15.5 16 18 15.4 20.5 15.6"
        stroke="#E4DDD4"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Blush cheeks */}
      <ellipse cx="14.5" cy="27.5" rx="3" ry="1.8" fill="#F29DBB" />
      <ellipse cx="33.5" cy="27.5" rx="3" ry="1.8" fill="#F29DBB" />
      {/* Eyes */}
      {mood === "wink" ? (
        <>
          <path
            d="M15.5 23.5C16.2 22 18.2 22 19 23.5"
            stroke="#2A2529"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="30.5" cy="23.5" r="2" fill="#2A2529" />
        </>
      ) : mood === "calm" ? (
        <>
          <circle cx="17.5" cy="23.5" r="1.9" fill="#2A2529" />
          <circle cx="30.5" cy="23.5" r="1.9" fill="#2A2529" />
        </>
      ) : (
        <>
          <path
            d="M15.2 24C16 22.3 18.4 22.3 19.2 24"
            stroke="#2A2529"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M28.8 24C29.6 22.3 32 22.3 32.8 24"
            stroke="#2A2529"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}
      {/* Tiny w-shaped mochi smile */}
      <path
        d="M21 27.5C21.6 29 23.2 29 24 27.7C24.8 29 26.4 29 27 27.5"
        stroke="#2A2529"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
