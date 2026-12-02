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

export type EyeStyle = "round" | "cat" | "droopy" | "sparkle";
export type HighlightStyle = "dot" | "star" | "heart" | "crescent";
export type BlushStyle = "oval" | "slash" | "freckles";
export type MouthStyle = "sweet" | "cat_w" | "small_o" | "pouty";
export type EarType = "bunny" | "cat" | "hat" | "headphones" | "none";
export type ParticlePreset = "bubbles" | "stars" | "hearts" | "notes";
export type PopupSymbol = "💢" | "💧" | "💕" | "❗" | "✨" | "Zzz";

export type InteractionType =
  | "pet_head"
  | "pinch_cheek"
  | "poke_pout"
  | "drag_start"
  | "drag_drop"
  | "give_snack"
  | "praise"
  | "neglect";

export interface FaceProfile {
  eyeStyle: EyeStyle;
  eyeColor: string;
  pupilColor: string;
  highlightStyle: HighlightStyle;
  blushStyle: BlushStyle;
  blushColor: string;
  mouthStyle: MouthStyle;
  faceMark: "mole" | "bandaid" | "none";
  eyeOffsetX: number;
  eyeOffsetY: number;
  mouthOffsetY: number;
  cheekOffsetX: number;
  cheekOffsetY: number;
}

export interface RigProfile {
  earType: EarType;
  skinColor: string;
  hairColor: string;
  hairShadowColor: string;
  outfitColor: string;
  accentColor: string;
  breatheSpeed: number;
  breatheAmplitude: number;
  earSpringStiffness: number;
  earSpringDamping: number;
  hairSpringStiffness: number;
  hairSpringDamping: number;
}

export interface ChibiBlueprint {
  id: string;
  name: string;
  series: SeriesSlug;
  rarity: ChibiRarity;
  trait: PersonalityTrait;
  particlePreset: ParticlePreset;
  face: FaceProfile;
  rig: RigProfile;
}

export type WardrobeSlot = "outfit" | "eyewear" | "handheld";

export interface OutfitPreset {
  id: string;
  name: string;
  description: string;
  rarity: ChibiRarity;
  sprites: Partial<Record<ChibiEmotion | "blink", string>>;
  reactionLine: string;
}

export interface AccessoryPreset {
  id: string;
  slot: Exclude<WardrobeSlot, "outfit">;
  name: string;
  rarity: ChibiRarity;
  styleKey: "round-glasses" | "star-sunglasses" | "boba-cup" | "strawberry-wand";
}

export interface EquippedWardrobe {
  outfitId: string;
  eyewearId: string | null;
  handheldId: string | null;
}

export interface ChibiCharacterProfile {
  id: string;
  name: string;
  title: string;
  series: SeriesSlug;
  rarity: ChibiRarity;
  trait: PersonalityTrait;
  particlePreset: ParticlePreset;
  favoriteFood: string;
  bio: string;
  outfits: OutfitPreset[];
  accessories: AccessoryPreset[];
}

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
