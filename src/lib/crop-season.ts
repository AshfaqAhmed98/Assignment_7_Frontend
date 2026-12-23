const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

type SeasonRange = {
  startMonth: number;
  endMonth: number;
};

const namedSeasonRanges: Record<string, SeasonRange> = {
  summer: { startMonth: 4, endMonth: 6 },
  monsoon: { startMonth: 6, endMonth: 9 },
  "rainy season": { startMonth: 6, endMonth: 9 },
  autumn: { startMonth: 9, endMonth: 11 },
  "late autumn": { startMonth: 11, endMonth: 12 },
  winter: { startMonth: 12, endMonth: 2 },
  spring: { startMonth: 2, endMonth: 4 },
};

function parseSeasonRange(season: string): SeasonRange | null {
  const normalized = season.trim().toLowerCase();
  const namedRange = Object.hasOwn(namedSeasonRanges, normalized)
    ? namedSeasonRanges[normalized]
    : undefined;
  if (namedRange) return namedRange;

  const match = season
    .trim()
    .toLowerCase()
    .match(/^([a-z]+)\s*(?:to|[-–—])\s*([a-z]+)$/);
  if (!match) return null;

  const monthNumber = (value: string) =>
    monthNames.findIndex(
      (monthName) => monthName === value || monthName.slice(0, 3) === value,
    ) + 1;
  const startMonth = monthNumber(match[1]);
  const endMonth = monthNumber(match[2]);
  if (startMonth === 0 || endMonth === 0) return null;

  return { startMonth, endMonth };
}

export function isValidCropSeason(season: string): boolean {
  const normalized = season.trim().toLowerCase().replace(/\s+/g, " ");
  return (
    normalized === "year-round" ||
    normalized === "year round" ||
    Object.hasOwn(namedSeasonRanges, normalized) ||
    parseSeasonRange(normalized) !== null
  );
}

export function isCropInSeason(season: string, currentMonth: number): boolean {
  if (!Number.isInteger(currentMonth) || currentMonth < 1 || currentMonth > 12) {
    return false;
  }

  const normalized = season.trim().toLowerCase().replace(/\s+/g, " ");
  if (normalized === "year-round" || normalized === "year round") return true;

  const range = parseSeasonRange(normalized);
  if (!range) return false;

  return range.startMonth <= range.endMonth
    ? currentMonth >= range.startMonth && currentMonth <= range.endMonth
    : currentMonth >= range.startMonth || currentMonth <= range.endMonth;
}
