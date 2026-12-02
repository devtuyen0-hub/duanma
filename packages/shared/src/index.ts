export type SeriesSlug = "sugar-cafe" | "arcana-club" | "lofi-focus-squad";

export type ChibiRarity = "R" | "SR" | "SSR" | "LIMITED";

export type PersonalityTrait =
  | "sweet"
  | "tsundere"
  | "shy"
  | "energetic"
  | "sleepy";

export type ChibiEmotion =
  | "neutral"
  | "happy"
  | "shy"
  | "teary"
  | "pout"
  | "surprised"
  | "sleepy";

export interface SeriesMetadata {
  slug: SeriesSlug;
  name: string;
  tagline: string;
  accentColor: string;
}

export const STARTER_SERIES: readonly SeriesMetadata[] = [
  {
    slug: "sugar-cafe",
    name: "Sugar Café",
    tagline: "Tiệm bánh & trà sữa ngọt ngào",
    accentColor: "#ff7eb6",
  },
  {
    slug: "arcana-club",
    name: "Arcana Club",
    tagline: "Học viện phép thuật lấp lánh",
    accentColor: "#a78bfa",
  },
  {
    slug: "lofi-focus-squad",
    name: "Lofi Focus Squad",
    tagline: "Biệt đội đồng hành học & làm việc",
    accentColor: "#60a5fa",
  },
] as const;

export const APP_NAME = "MochiMate";
