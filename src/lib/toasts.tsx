import { toast } from 'sonner';
import type { TranslationDict } from '../i18n/translations';
import type { Locale, Product, ProductVariant } from '../types';

interface AddedToast {
  product: Product;
  variant: ProductVariant;
  locale: Locale;
  t: TranslationDict;
  onViewCart: () => void;
}

export function notifyAdded({ product, variant, locale, t, onViewCart }: AddedToast) {
  toast(t.toast.added, {
    id: 'cart', // one toast that updates, not a pile
    description: `${product.name[locale]}, ${variant.label[locale]}`,
    icon: (
      <img
        src={variant.gallery[0].src.replace(/\.webp$/, '-480.webp')}
        alt=""
        width={40}
        height={40}
        className="h-10 w-10 max-w-none rounded-lg object-contain"
      />
    ),
    action: { label: t.toast.viewCart, onClick: onViewCart },
  });
}
