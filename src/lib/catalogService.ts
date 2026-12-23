import { PRODUCTS } from '../data/products';
import type { GalleryRole, Product, ProductVariant, VariantGallery } from '../types';
import { requireSupabase } from './supabase';

interface VariantRow {
  id?: unknown;
  priceMad?: unknown;
  compareAtMad?: unknown;
  inStock?: unknown;
  image?: unknown;
  gallery?: unknown;
}

interface ProductRow {
  id: string;
  in_stock: boolean | null;
  variants: VariantRow[] | null;
}

const isPrice = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * A database gallery replaces the built-in one only when it honours the
 * contract: every slot has a picture, and slot 1 equals the card image.
 * Old rows (one image, no gallery) are ignored, so they cannot bring the
 * mismatched bundle photos back.
 */
function readGallery(row: VariantRow, builtIn: VariantGallery): VariantGallery {
  if (!Array.isArray(row.gallery) || row.gallery.length !== builtIn.length) return builtIn;
  const shots = row.gallery.map((entry, i) => {
    const src = (entry as { src?: unknown } | null)?.src;
    const role = (entry as { role?: unknown } | null)?.role;
    const base = builtIn[i];
    return typeof src === 'string' && src && base
      ? { ...base, src, role: (typeof role === 'string' ? role : base.role) as GalleryRole }
      : null;
  });
  const [first] = shots;
  if (!first || shots.includes(null) || first.src !== row.image) return builtIn;
  return shots as VariantGallery;
}

function mergeVariant(variant: ProductVariant, row: VariantRow | undefined, productInStock: boolean) {
  if (!row) return { ...variant, inStock: variant.inStock && productInStock };
  const priceMad = isPrice(row.priceMad) ? row.priceMad : variant.priceMad;
  const compareAt = isPrice(row.compareAtMad) ? row.compareAtMad : variant.compareAtMad;
  return {
    ...variant,
    priceMad,
    compareAtMad: compareAt && compareAt > priceMad ? compareAt : undefined,
    inStock: productInStock && row.inStock !== false,
    gallery: readGallery(row, variant.gallery),
  };
}

/** Live prices, stock and pictures from `public.products`, over the built-in copy. */
export async function fetchCatalog(): Promise<Product[]> {
  const { data, error } = await requireSupabase().from('products').select('id, in_stock, variants');
  if (error) throw new Error(error.message);

  const rows = new Map((data as ProductRow[]).map((row) => [row.id, row]));

  return PRODUCTS.map((product) => {
    const row = rows.get(product.id);
    if (!row) return product;
    const variantRows = Array.isArray(row.variants) ? row.variants : [];
    return {
      ...product,
      variants: product.variants.map((variant) =>
        mergeVariant(
          variant,
          variantRows.find((v) => v.id === variant.id),
          row.in_stock !== false
        )
      ) as Product['variants'],
    };
  });
}
