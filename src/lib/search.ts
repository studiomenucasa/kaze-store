import { TRANSLATIONS } from '../i18n/translations';
import type { CategoryFilter, Product, ProductVariant } from '../types';

/** Lower-case, no accents, no Arabic diacritics, one form of alef. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .trim();
}

const all = (t: Record<'en' | 'fr' | 'ar', string>) => `${t.en} ${t.fr} ${t.ar}`;

const variantText = (v: ProductVariant) => normalize(`${all(v.label)} ${v.shortTag}`);

const productText = (p: Product) =>
  normalize(
    `${all(p.name)} ${all(p.subtitle)} ${p.category} ${TRANSLATIONS.en.categories[p.category]} ` +
      `${TRANSLATIONS.fr.categories[p.category]} ${TRANSLATIONS.ar.categories[p.category]}`
  );

/** Every word must match; returns the variant that fits best, or null. */
export function matchProduct(product: Product, query: string): ProductVariant | null {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return product.variants[0];
  const base = productText(product);
  let best: ProductVariant | null = null;
  let bestHits = -1;
  for (const variant of product.variants) {
    const text = variantText(variant);
    if (!words.every((w) => base.includes(w) || text.includes(w))) continue;
    const hits = words.filter((w) => text.includes(w)).length;
    if (hits > bestHits) {
      best = variant;
      bestHits = hits;
    }
  }
  return best;
}

export function inFilter(product: Product, filter: CategoryFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'new') return Boolean(product.isNew);
  if (filter === 'setups') return product.id === 'desk-setup-bundle';
  return product.category === filter;
}
