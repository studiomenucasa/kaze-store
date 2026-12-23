export type Locale = 'en' | 'fr' | 'ar';

export type Category = 'all' | 'cooling' | 'audio' | 'keyboards' | 'mousepads' | 'bundles';

export type CategoryFilter = Category | 'setups' | 'new';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type LocalizedText = Record<Locale, string>;

export type GalleryRole = 'product' | 'combo' | 'keyboard' | 'mousepad' | 'cooler' | 'sleeves';

export interface GalleryShot {
  src: string;
  role: GalleryRole;
  /** Names the exact piece shown, e.g. "Topographic Black Pad". */
  label?: LocalizedText;
}

/** Never empty: slot 1 is the card image AND the first image in the drawer. */
export type VariantGallery = [GalleryShot, ...GalleryShot[]];

export interface ProductVariant {
  id: string;
  label: LocalizedText;
  shortTag: string;
  swatchColors: [string, string];
  priceMad: number;
  compareAtMad?: number;
  gallery: VariantGallery;
  inStock: boolean;
}

export interface ProductSpec {
  key: string;
  label: LocalizedText;
  value: LocalizedText;
}

/** `role` links a checklist line to the matching picture of the chosen variant. */
export type BundleItem = LocalizedText & { role?: GalleryRole };

export interface Product {
  id: string;
  slug: string;
  category: Exclude<Category, 'all'>;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  badge?: LocalizedText;
  isNew?: boolean;
  isHeroHighlight?: boolean;
  isBestValue?: boolean;
  featuredRank: number;
  specPills: LocalizedText[];
  specs: ProductSpec[];
  variants: [ProductVariant, ...ProductVariant[]];
  bundleIncludes?: BundleItem[];
  relatedIds: string[];
}

/** What the drawer shows. `variantId` is always the one the shopper was looking at. */
export interface Selection {
  productId: string;
  variantId: string;
}

/** What we persist: ids only. Names, prices and pictures come from the catalog. */
export interface CartEntry {
  productId: string;
  variantId: string;
  quantity: number;
}

/** A cart entry resolved against the current catalog. */
export interface CartLine extends CartEntry {
  key: string;
  product: Product;
  variant: ProductVariant;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'COD';
  items: {
    productId: string;
    variantId: string;
    name: string;
    variantLabel: string;
    unitPriceMad: number;
    quantity: number;
    image: string;
  }[];
  totalMad: number;
  status: OrderStatus;
  locale: Locale;
  createdAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'COD';
  lines: CartLine[];
  totalMad: number;
  locale: Locale;
}
