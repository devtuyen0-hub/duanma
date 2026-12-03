import {
  STARTER_SERIES,
  type ChibiCharacterProfile,
  type SeriesMetadata,
  type SeriesSlug,
} from "@mochimate/shared";
import { LUNA_NOCTIS_PROFILE } from "./lunaNoctis";
import { MOCHI_BERRY_PROFILE } from "./mochiBerry";

export const CHIBI_CATALOG: readonly ChibiCharacterProfile[] = [
  MOCHI_BERRY_PROFILE,
  LUNA_NOCTIS_PROFILE,
] as const;

export function getChibiProfileById(
  id: string
): ChibiCharacterProfile | undefined {
  return CHIBI_CATALOG.find((character) => character.id === id);
}

export function getChibiCatalogNumber(id: string): number {
  const idx = CHIBI_CATALOG.findIndex((character) => character.id === id);
  return idx >= 0 ? idx + 1 : 0;
}

export function getChibisBySeries(series: SeriesSlug): ChibiCharacterProfile[] {
  return CHIBI_CATALOG.filter((character) => character.series === series);
}

export function getSeriesMetadata(slug: string): SeriesMetadata | undefined {
  return STARTER_SERIES.find((series) => series.slug === slug);
}

export { LUNA_NOCTIS_PROFILE, MOCHI_BERRY_PROFILE };
