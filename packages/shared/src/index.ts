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

export type WardrobeSlot = "outfit" | "headwear" | "eyewear" | "handheld";

export type AccessoryStyleKey =
  | "round-glasses"
  | "star-sunglasses"
  | "boba-cup"
  | "strawberry-wand"
  | "ribbon-beret"
  | "angel-halo"
  | "cozy-headphones"
  | "mini-crown"
  | "starlight-wings";

export interface LayeredSpriteAssets {
  /** Neck pivot Y normalized 0..1 from top of source canvas */
  neckPivotY: number;
  /** Crown/ear pivot Y normalized 0..1 from top of source canvas */
  crownPivotY: number;
  /** Torso, outfit, arms & feet PNG */
  bodyUrl: string;
  /** Bunny ears / beret / crown top layer PNG */
  crownUrl?: string;
  /** Disconnected floating magic/prop PNG */
  floatingPropUrl?: string;
  /** Head + expression PNGs */
  headSprites: Partial<Record<ChibiEmotion | "blink", string>>;
}

export interface OutfitPreset {
  id: string;
  name: string;
  description: string;
  rarity: ChibiRarity;
  sprites: Partial<Record<ChibiEmotion | "blink", string>>;
  layered?: LayeredSpriteAssets;
  reactionLine: string;
}

export interface AccessoryPreset {
  id: string;
  slot: Exclude<WardrobeSlot, "outfit">;
  name: string;
  rarity: ChibiRarity;
  styleKey: AccessoryStyleKey;
  unlockLevel?: number;
}

export interface EquippedWardrobe {
  outfitId: string;
  headwearId: string | null;
  eyewearId: string | null;
  handheldId: string | null;
}

export const UNIVERSAL_ACCESSORIES: readonly AccessoryPreset[] = [
  {
    id: "ribbon-beret",
    slot: "headwear",
    name: "Mũ Nồi Ruy Băng Pastel",
    rarity: "R",
    styleKey: "ribbon-beret",
  },
  {
    id: "cozy-headphones",
    slot: "headwear",
    name: "Tai Nghe Lofi Mèo",
    rarity: "SR",
    styleKey: "cozy-headphones",
  },
  {
    id: "angel-halo",
    slot: "headwear",
    name: "Vòng Hào Quang Tinh Tú",
    rarity: "SSR",
    styleKey: "angel-halo",
    unlockLevel: 10,
  },
  {
    id: "mini-crown",
    slot: "headwear",
    name: "Vương Miện Nhỏ Hảo Cảm",
    rarity: "SSR",
    styleKey: "mini-crown",
    unlockLevel: 20,
  },
  {
    id: "starlight-wings",
    slot: "handheld",
    name: "Cánh Sao Thiên Thần",
    rarity: "LIMITED",
    styleKey: "starlight-wings",
    unlockLevel: 30,
  },
] as const;

export type UniversalActionId =
  | "wave_hello"
  | "joy_dance"
  | "spin_sparkle"
  | "peekaboo"
  | "chill_sway"
  | "stretch_yawn"
  | "shy_fidget"
  | "cheer_jump"
  | "study_focus"
  | "eat_nom"
  | "dislike_grimace";

export interface ExclusiveActionDef {
  id: string;
  name: string;
  description: string;
  durationSec: number;
  unlockedAtAwakening?: boolean;
  dialogue: string;
}

export interface ChibiAwakeningConfig {
  maxBondLevel: number;
  title2D: string;
  sprite2D: string;
  layered2D?: LayeredSpriteAssets;
  exclusive2DActionId: string;
  bio2D: string;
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
  exclusiveActions: ExclusiveActionDef[];
  awakening: ChibiAwakeningConfig;
}

export const UNIVERSAL_ACTIONS: readonly {
  id: UniversalActionId;
  name: string;
  durationSec: number;
  hiddenFromActionBar?: boolean;
}[] = [
  { id: "wave_hello", name: "Vẫy tay chào", durationSec: 2.0 },
  { id: "joy_dance", name: "Nhún nhảy vui vẻ", durationSec: 2.8 },
  { id: "spin_sparkle", name: "Xoay vòng lấp lánh", durationSec: 1.6 },
  { id: "peekaboo", name: "Ngó nghiêng tinh nghịch", durationSec: 2.1 },
  { id: "chill_sway", name: "Đung đưa thư giãn", durationSec: 3.0 },
  { id: "stretch_yawn", name: "Vươn vai ngáp ngủ", durationSec: 2.4 },
  { id: "shy_fidget", name: "Ngượng ngùng lắc nhẹ", durationSec: 2.0 },
  { id: "cheer_jump", name: "Nhảy cổ vũ", durationSec: 1.8 },
  { id: "study_focus", name: "Gật gù tập trung", durationSec: 3.0 },
  { id: "eat_nom", name: "Nhai ngon lành", durationSec: 2.0, hiddenFromActionBar: true },
  { id: "dislike_grimace", name: "Lắc đầu hờn nhẹ", durationSec: 1.6, hiddenFromActionBar: true },
] as const;

export * from "./gifts.js";
export * from "./catalog.js";
export * from "./economy.js";
export * from "./billing.js";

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
