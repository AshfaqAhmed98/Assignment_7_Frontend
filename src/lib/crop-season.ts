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

function parseSeasonRange(season: string): SeasonRange | null {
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
