
/** Number rendering for counter values. */

export type NumberFormat = 'compact' | 'full';

// Constructing NumberFormat is slow, so each locale is built once and reused.
const formatters = new Map<string, Intl.NumberFormat>();

function intl(locale: string): Intl.NumberFormat {
  let formatter = formatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale);
    formatters.set(locale, formatter);
  }
  return formatter;
}

const COMPACT_TIERS = [
  { divisor: 1_000_000_000_000, suffix: 'T' },
  { divisor: 1_000_000_000, suffix: 'B' },
  { divisor: 1_000_000, suffix: 'M' },
  { divisor: 1_000, suffix: 'K' },
] as const;

export function formatCount(
  value: number,
  format: NumberFormat,
  locale: string,
): string {
  const digits = String(value).length;

  if (format === 'compact' && digits > 3) {
    return compact(value, locale);
  }

  return intl(locale).format(value);
}

// Round once, then select the largest tier that can represent the result.
function compact(value: number, locale: string): string {
  const rounded = Number(value.toPrecision(3));

  for (const tier of COMPACT_TIERS) {
    const divided = rounded / tier.divisor;

    if (divided >= 1 && divided < 1_000) {
      return `${intl(locale).format(divided)}${tier.suffix}`;
    }
  }

  // Values outside the supported compact tiers use full formatting.
  return intl(locale).format(value);
}
