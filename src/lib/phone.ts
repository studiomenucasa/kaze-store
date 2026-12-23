const EASTERN_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

/**
 * Accepts 06…, 07…, +2126…, +2127… (spaces, dots, dashes and Arabic digits
 * included) and returns the local 10-digit form, or null when it is not a
 * Moroccan mobile number.
 */
export function normalizeMoroccanMobile(input: string): string | null {
  const latin = input.replace(EASTERN_DIGITS, (d) => String(d.charCodeAt(0) & 0xf));
  const compact = latin.replace(/[\s().\-\u200e\u200f]/g, '');
  const match = /^(?:(?:\+|00)?2120?|0)([67]\d{8})$/.exec(compact);
  return match ? `0${match[1]}` : null;
}
