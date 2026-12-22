export type Locale = 'en' | 'fr' | 'ar';

export type Category = 'all' | 'cooling' | 'audio' | 'keyboards' | 'mousepads' | 'bundles';

export type CategoryFilter =
  | Category
  | 'mobile-packs'
  | 'desk-bundles'
  | 'new';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type LocalizedText = Record<Locale, string>;

export interface ProductVariant {
  id: string;
  label: LocalizedText;
  shortTag: string;
  swatchColors: [string, string];
  priceMad: number;
  compareAtMad?: number;
  image: string;
  inStock: boolean;
}

export interface ProductSpec {
  key: string;
  label: LocalizedText;
  value: LocalizedText;
}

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
  image: string;
  gallery: string[];
  priceMad: number;
  compareAtMad?: number;
  specPills: LocalizedText[];
  specs: ProductSpec[];
  variants: ProductVariant[];
  bundleIncludes?: LocalizedText[];
  relatedIds: string[];
  inStock: boolean;
}

export interface CarouselCategoryItem {
  id: Exclude<CategoryFilter, 'all' | 'bundles' | 'new'>;
  image: string;
  countCategory: Exclude<Category, 'all'> | 'mobile-packs' | 'desk-bundles';
}

export interface CartItem {
  key: string; // `${productId}::${variantId}`
  productId: string;
  variantId: string;
  name: LocalizedText;
  variantLabel: LocalizedText;
  swatchColors?: [string, string];
  image: string;
  unitPriceMad: number;
  quantity: number;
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
  items: CartItem[];
  totalMad: number;
  locale: Locale;
}
