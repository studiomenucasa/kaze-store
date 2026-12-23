import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { MAX_QTY, useCartActions } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, savingsOf } from '../lib/format';
import { notifyAdded } from '../lib/toasts';
import type { Product, Selection } from '../types';
import { preloadImage, ProductImage } from './ProductImage';
import { Sheet } from './Sheet';

interface ProductModalProps {
  selection: Selection | null;
  open: boolean;
  onOpenProduct: (productId: string, variantId: string) => void;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ selection, open, onOpenProduct, onClose }) => {
  const { products } = useCatalog();
  const product = selection && products.find((p) => p.id === selection.productId);
  if (!selection || !product) return null;
  return (
    <ProductSheet
      selection={selection}
      product={product}
      open={open}
      onOpenProduct={onOpenProduct}
      onClose={onClose}
    />
  );
};

interface ProductSheetProps extends ProductModalProps {
  selection: Selection;
  product: Product;
}

const ProductSheet: React.FC<ProductSheetProps> = ({ selection, product, open, onOpenProduct, onClose }) => {
  const { locale, t } = useLanguage();
  const { products } = useCatalog();
  const { addItem, buyNow, openDrawer } = useCartActions();
  const [view, setView] = useState({ variantId: selection.variantId, shot: 0 });
  const [quantity, setQuantity] = useState(1);

  // Every open is a new `selection` object. Reset before painting, so nothing
  // (variant, picture, quantity) carries over from the last visit.
  const [handled, setHandled] = useState(selection);
  if (handled !== selection) {
    setHandled(selection);
    setView({ variantId: selection.variantId, shot: 0 });
    setQuantity(1);
  }

  const variant = product.variants.find((v) => v.id === view.variantId) ?? product.variants[0];
  const { gallery } = variant;
  const shot = gallery[view.shot] ?? gallery[0];
  const saving = savingsOf(variant);
  const isBundle = product.category === 'bundles';
  const related = product.relatedIds.flatMap((id) => products.find((p) => p.id === id) ?? []);

  useEffect(() => {
    product.variants.forEach((v) => v.gallery.forEach((s) => preloadImage(s.src)));
  }, [product]);

  // Variant and slot change together: always back to slot 1 of the new variant.
  const selectVariant = (variantId: string) => setView({ variantId, shot: 0 });

  const add = () => {
    addItem(product.id, variant.id, quantity);
    onClose();
    notifyAdded({ product, variant, locale, t, onViewCart: () => openDrawer('cart') });
  };

  const buy = () => {
    onClose();
    buyNow(product.id, variant.id, quantity);
  };

  const label = 'text-sm font-semibold';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t.categories[product.category]}
      contentKey={product.id}
      width="md:max-w-[540px]"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={add}
            disabled={!variant.inStock}
            className="h-12 rounded-field bg-action text-[15px] font-semibold text-white transition-colors hover:bg-action-deep disabled:bg-ice"
          >
            {variant.inStock ? t.drawer.addToCart : t.catalog.outOfStock}
          </button>
          <button
            type="button"
            onClick={buy}
            disabled={!variant.inStock}
            className="h-12 rounded-field bg-ink text-[15px] font-semibold text-white transition-colors hover:bg-pine disabled:bg-ice"
          >
            {t.drawer.buyNow}
          </button>
        </div>
      }
    >
      <div className="p-4 md:p-6" data-testid="detail" data-variant={variant.id}>
        <div className="relative mx-auto aspect-square w-full max-w-[380px] overflow-hidden rounded-card border border-line bg-surface p-3">
          <span
            className={`absolute start-3.5 top-3 inline-flex items-center gap-1.5 text-[13px] font-medium ${
              variant.inStock ? 'text-evergreen' : 'text-berry'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {variant.inStock ? t.catalog.inStock : t.catalog.outOfStock}
          </span>
          <ProductImage
            src={shot.src}
            alt={`${product.name[locale]}, ${(shot.label ?? variant.label)[locale]}`}
            sizes="(max-width: 767px) 90vw, 380px"
            eager
          />
        </div>

        {gallery.length > 1 && (
          <div className="mx-auto mt-3 grid max-w-[380px] grid-cols-3 gap-2.5">
            {gallery.map((s, i) => (
              <button
                key={`${variant.id}:${i}`}
                type="button"
                data-thumb={i}
                onClick={() => setView({ variantId: variant.id, shot: i })}
                aria-pressed={i === view.shot}
                className={`flex flex-col items-center rounded-field border bg-surface p-1.5 transition-colors ${
                  i === view.shot ? 'border-action ring-1 ring-action' : 'border-line hover:border-ice'
                }`}
              >
                <span className="block aspect-square w-full max-w-[84px]">
                  <ProductImage src={s.src} alt="" sizes="84px" eager />
                </span>
                <span className="mt-1 max-w-full rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-ink">
                  {t.drawer.roles[s.role]}
                </span>
                <span className="mt-1 line-clamp-2 text-center text-[11px] leading-tight text-muted">
                  {(s.label ?? variant.label)[locale]}
                </span>
              </button>
            ))}
          </div>
        )}

        <h2 className="mt-5 text-[22px] leading-tight font-bold md:text-2xl rtl:leading-normal">
          {product.name[locale]}
        </h2>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <bdi className="font-display text-[28px] leading-none font-bold tabular-nums">
            {formatPrice(variant.priceMad, locale)}
          </bdi>
          {saving > 0 && (
            <>
              <bdi className="text-sm text-muted line-through tabular-nums">
                {formatPrice(variant.compareAtMad!, locale)}
              </bdi>
              <span className="rounded-[6px] border border-gold/60 px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
                {t.catalog.save(formatPrice(saving, locale))}
              </span>
            </>
          )}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{product.description[locale]}</p>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {product.specPills.map((pill) => (
            <li key={pill.en} className="rounded-full bg-mist px-3 py-1 text-xs font-medium">
              {pill[locale]}
            </li>
          ))}
        </ul>

        <p className={`${label} mt-6`}>{isBundle ? t.drawer.selectSet : t.drawer.selectColor}</p>
        <div className="mt-2 grid gap-2">
          {product.variants.map((v) => {
            const active = v.id === variant.id;
            return (
              <button
                key={v.id}
                type="button"
                data-option={v.id}
                onClick={() => selectVariant(v.id)}
                aria-pressed={active}
                className={`flex items-center gap-3 rounded-field border p-2 pe-3.5 text-start transition-colors ${
                  active ? 'border-action bg-action/5 ring-1 ring-action' : 'border-line hover:border-ice'
                }`}
              >
                <span className="block h-12 w-12 shrink-0 overflow-hidden rounded-[8px] bg-surface">
                  <ProductImage src={v.gallery[0].src} alt="" sizes="48px" eager />
                </span>
                <span className="min-w-0 flex-1 text-sm font-medium">{v.label[locale]}</span>
                <bdi className="font-display text-sm font-bold tabular-nums">{formatPrice(v.priceMad, locale)}</bdi>
              </button>
            );
          })}
        </div>

        {product.bundleIncludes && (
          <div className="mt-6 rounded-card border border-line border-t-gold bg-mist/50 p-4">
            <p className={label}>{t.drawer.includedInBundle}</p>
            <ul className="mt-3 space-y-2.5">
              {product.bundleIncludes.map((item) => {
                const piece = item.role && gallery.find((s) => s.role === item.role)?.label;
                return (
                  <li key={item.en} className="flex gap-2.5 text-sm">
                    <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-evergreen text-white">
                      <Check className="h-3 w-3" aria-hidden />
                    </span>
                    <span>
                      {item[locale]}
                      {piece && (item.role === 'keyboard' || item.role === 'mousepad') && (
                        <span className="block text-[13px] text-muted">{piece[locale]}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          <span className={label}>{t.drawer.quantity}</span>
          <QuantityPicker value={quantity} onChange={(n) => setQuantity(Math.max(1, Math.min(MAX_QTY, n)))} />
        </div>

        <p className={`${label} mt-6`}>{t.drawer.specifications}</p>
        <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
          {product.specs.map((spec) => (
            <div key={spec.key} className="flex justify-between gap-6 py-2.5">
              <dt className="text-muted">{spec.label[locale]}</dt>
              <dd className="text-end font-medium">{spec.value[locale]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[13px] text-muted">{t.drawer.codNote}</p>

        <p className={`${label} mt-7`}>{t.drawer.relatedGear}</p>
        <div data-vaul-no-drag className="no-scrollbar -mx-4 mt-2 flex gap-2.5 overflow-x-auto px-4 pb-1 md:-mx-6 md:px-6">
          {related.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onOpenProduct(rel.id, rel.variants[0].id)}
              className="w-[138px] shrink-0 rounded-field border border-line p-2 text-start transition-colors hover:border-action"
            >
              <span className="block aspect-square w-full">
                <ProductImage src={rel.variants[0].gallery[0].src} alt="" sizes="120px" />
              </span>
              <span className="mt-1.5 line-clamp-2 min-h-[2.5em] text-[13px] leading-tight font-medium">{rel.name[locale]}</span>
              <bdi className="mt-1 block font-display text-[13px] font-bold tabular-nums">
                {formatPrice(rel.variants[0].priceMad, locale)}
              </bdi>
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
};

interface QuantityPickerProps {
  value: number;
  onChange: (value: number) => void;
  small?: boolean;
}

export const QuantityPicker: React.FC<QuantityPickerProps> = ({ value, onChange, small }) => {
  const { t } = useLanguage();
  const button = `grid place-items-center text-ink hover:text-action-deep ${small ? 'h-8 w-8' : 'h-10 w-10'}`;
  return (
    <div dir="ltr" className="inline-flex items-center rounded-[10px] border border-line bg-surface">
      <button type="button" onClick={() => onChange(value - 1)} aria-label={t.drawer.less} className={button}>
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span aria-live="polite" className="min-w-7 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label={t.drawer.more} className={button}>
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
