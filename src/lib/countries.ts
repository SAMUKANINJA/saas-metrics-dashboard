/** ISO 3166-1 alpha-2 codes used for customer countries. */
export const COUNTRY_CODES = ["BR", "US", "MX", "ES", "AR", "PT", "CO", "CL", "DE", "CA", "UY", "PE", "FR", "GB", "IT"] as const;

const cache = new Map<string, Intl.DisplayNames>();

/** Country name in the given locale, falling back to the code. */
export function countryName(code: string, locale: string): string {
  let names = cache.get(locale);
  if (!names) {
    names = new Intl.DisplayNames([locale], { type: "region" });
    cache.set(locale, names);
  }
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}
