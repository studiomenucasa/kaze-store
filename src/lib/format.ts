import type { Locale, Product } from '../types';

const CURRENCY: Record<Locale, string> = { en: 'MAD', fr: 'MAD', ar: 'درهم' };

export function formatPrice(amount: number, locale: Locale): string {
  return `${amount} ${CURRENCY[locale]}`;
}

/** Header cart total, always two decimals: 590.00 MAD / 590,00 MAD / 590.00 درهم */
export function formatTotal(amount: number, locale: Locale): string {
  const fixed = amount.toFixed(2);
  return `${locale === 'fr' ? fixed.replace('.', ',') : fixed} ${CURRENCY[locale]}`;
}

/** "−60 MAD". The number is isolated so Arabic keeps the minus on its left. */
export function formatSaving(amount: number, locale: Locale): string {
  return `\u2066−${amount}\u2069 ${CURRENCY[locale]}`;
}

export function savingsOf(v: { priceMad: number; compareAtMad?: number }): number {
  return v.compareAtMad && v.compareAtMad > v.priceMad ? v.compareAtMad - v.priceMad : 0;
}

/** Cards open on the first variant, so sorting uses the price shown there. */
export const listPrice = (product: Product) => product.variants[0].priceMad;
