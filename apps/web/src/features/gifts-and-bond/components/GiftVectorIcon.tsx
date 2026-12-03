import type { GiftVectorKind } from "@mochimate/shared";

interface GiftVectorIconProps {
  kind: GiftVectorKind;
  className?: string;
}

/** Custom multi-layer pastel SVG artwork for each gift item (no raw emojis). */
export function GiftVectorIcon({
  kind,
  className = "h-10 w-10",
}: GiftVectorIconProps) {
  switch (kind) {
    case "butter-cookie":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="20" cy="18" r="8" fill="#f6c78d" stroke="#5b3a29" strokeWidth="2.6" />
          <circle cx="44" cy="18" r="8" fill="#f6c78d" stroke="#5b3a29" strokeWidth="2.6" />
          <circle cx="32" cy="36" r="20" fill="#fbd7a4" stroke="#5b3a29" strokeWidth="2.6" />
          <ellipse cx="32" cy="40" rx="8" ry="6" fill="#fff3e0" />
          <circle cx="25" cy="33" r="2.3" fill="#5b3a29" />
          <circle cx="39" cy="33" r="2.3" fill="#5b3a29" />
          <ellipse cx="32" cy="38" rx="3" ry="2" fill="#5b3a29" />
        </svg>
      );
    case "strawberry-milk":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M40 12 L46 6 L48 16" fill="none" stroke="#ff63ac" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="20,22 44,22 40,14 24,14" fill="#ffc2df" stroke="#4b344d" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="20" y="22" width="24" height="32" rx="4" fill="#fff6fa" stroke="#4b344d" strokeWidth="2.5" />
          <rect x="20" y="34" width="24" height="14" fill="#ff9ac9" />
          <circle cx="32" cy="39" r="5" fill="#ff4d94" />
          <path d="M29 33 L32 35 L35 33" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "dark-espresso":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 14 Q24 8 22 4 M32 14 Q34 8 32 4 M42 14 Q44 8 42 4" fill="none" stroke="#b59ea7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M46 28 C54 28 54 42 46 42" fill="none" stroke="#4b344d" strokeWidth="3.2" />
          <path d="M16 24 H46 V42 C46 50 39 54 31 54 C23 54 16 50 16 42 Z" fill="#f3ebe9" stroke="#4b344d" strokeWidth="2.5" />
          <ellipse cx="31" cy="24" rx="15" ry="5" fill="#5c3a28" stroke="#4b344d" strokeWidth="2.2" />
          <ellipse cx="31" cy="55" rx="18" ry="3.5" fill="#d8c3cc" stroke="#4b344d" strokeWidth="2" />
        </svg>
      );
    case "boba-tea":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="30" y="6" width="4" height="16" rx="1.5" fill="#ff63ac" stroke="#4b344d" strokeWidth="2" />
          <polygon points="18,20 46,20 42,54 22,54" fill="#ffd6ea" stroke="#4b344d" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="20" rx="15" ry="4.5" fill="#ffffff" stroke="#4b344d" strokeWidth="2.2" />
          <circle cx="26" cy="48" r="2.8" fill="#4b344d" />
          <circle cx="32" cy="49" r="2.8" fill="#4b344d" />
          <circle cx="38" cy="47" r="2.8" fill="#4b344d" />
          <circle cx="29" cy="43" r="2.6" fill="#4b344d" />
          <circle cx="35" cy="42" r="2.6" fill="#4b344d" />
        </svg>
      );
    case "blueberry-tart":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="48" rx="22" ry="6" fill="#ede9fe" stroke="#4b344d" strokeWidth="2.2" />
          <polygon points="14,34 50,34 45,47 19,47" fill="#f7c873" stroke="#4b344d" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="34" rx="18" ry="6" fill="#c4b5fd" stroke="#4b344d" strokeWidth="2.2" />
          <circle cx="25" cy="30" r="5" fill="#4f46e5" stroke="#312e81" strokeWidth="1.8" />
          <circle cx="33" cy="27" r="5.5" fill="#4338ca" stroke="#312e81" strokeWidth="1.8" />
          <circle cx="40" cy="31" r="4.8" fill="#4f46e5" stroke="#312e81" strokeWidth="1.8" />
          <polygon points="33,14 35,19 40,19 36,22 37,26 33,23 29,26 30,22 26,19 31,19" fill="#facc15" />
        </svg>
      );
    case "extra-sweet-candy":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="32" y1="38" x2="32" y2="58" stroke="#e5e7eb" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="25" r="15" fill="#ff9ec9" stroke="#4b344d" strokeWidth="2.5" />
          <path d="M23 25 C23 18 33 15 37 21 C41 27 33 34 27 31" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="26" cy="19" r="2.2" fill="#ffffff" />
        </svg>
      );
    case "music-box":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="34" width="36" height="20" rx="5" fill="#ddd6fe" stroke="#4b344d" strokeWidth="2.5" />
          <ellipse cx="32" cy="34" rx="14" ry="4" fill="#c4b5fd" stroke="#4b344d" strokeWidth="2" />
          <circle cx="32" cy="22" r="10" fill="#e0f2fe" fillOpacity="0.8" stroke="#60a5fa" strokeWidth="2.2" />
          <path d="M30 26 V16 L36 18 V24" fill="none" stroke="#d93d87" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="28" cy="26" r="2.2" fill="#d93d87" />
        </svg>
      );
    case "plush-bear":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="19" cy="17" r="7" fill="#fbcfe8" stroke="#4b344d" strokeWidth="2.4" />
          <circle cx="45" cy="17" r="7" fill="#fbcfe8" stroke="#4b344d" strokeWidth="2.4" />
          <ellipse cx="32" cy="44" rx="15" ry="13" fill="#fce7f3" stroke="#4b344d" strokeWidth="2.4" />
          <circle cx="32" cy="25" r="14" fill="#fce7f3" stroke="#4b344d" strokeWidth="2.4" />
          <circle cx="27" cy="23" r="2" fill="#4b344d" />
          <circle cx="37" cy="23" r="2" fill="#4b344d" />
          <path d="M32 49 C26 44 24 38 28 36 C30 35 32 37 32 39 C32 37 34 35 36 36 C40 38 38 44 32 49 Z" fill="#f43f97" />
        </svg>
      );
    case "birthday-cake":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="32" y1="8" x2="32" y2="17" stroke="#f59e0b" strokeWidth="3" />
          <circle cx="32" cy="7" r="3" fill="#fde047" />
          <rect x="20" y="17" width="24" height="12" rx="4" fill="#fff1f8" stroke="#4b344d" strokeWidth="2.3" />
          <rect x="14" y="29" width="36" height="14" rx="4" fill="#ffc2df" stroke="#4b344d" strokeWidth="2.3" />
          <rect x="10" y="43" width="44" height="12" rx="4" fill="#f9a8d4" stroke="#4b344d" strokeWidth="2.3" />
          <circle cx="24" cy="36" r="2.2" fill="#f43f97" />
          <circle cx="32" cy="36" r="2.2" fill="#f43f97" />
          <circle cx="40" cy="36" r="2.2" fill="#f43f97" />
        </svg>
      );
    case "bond-ring":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="38" r="16" fill="none" stroke="#facc15" strokeWidth="5" />
          <circle cx="32" cy="38" r="16" fill="none" stroke="#92400e" strokeWidth="1.5" />
          <polygon points="32,8 42,18 32,26 22,18" fill="#a78bfa" stroke="#4b344d" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="32,8 37,18 32,26 27,18" fill="#e9d5ff" />
        </svg>
      );
  }
}
