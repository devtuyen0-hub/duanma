export function hexToNumber(hex: string, fallback = 0xffffff): number {
  const normalized = hex.trim().replace(/^#/, "");
  const parsed = Number.parseInt(normalized, 16);
  return Number.isNaN(parsed) ? fallback : parsed;
}
