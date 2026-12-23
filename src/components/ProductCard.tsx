import React, { memo, useEffect, useRef, useState } from 'react';
import { Check, Eye, ShoppingCart } from 'lucide-react';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { useCartActions } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, formatSaving, savingsOf } from '../lib/format';
import { notifyAdded } from '../lib/toasts';
import type { Product } from '../types';
import { preloadImage, ProductImage } from './ProductImage';
import { FrostCorner } from './SeasonArt';
import { Swatch } from './Swatch';

interface ProductCardProps {
  product: Product;
  /** Variant to start on, e.g. the color that matched the search. */
  initialVariantId?: string;
  /** Bundles get a double-width card in the default view. */
  wide?: boolean;
  eager?: boolean;
  onOpen: (productId: string, variantId: string) => void;
}

const ProductCardBase: React.FC<ProductCardProps> = ({ product, initialVariantId, wide, eager, onOpen }) => {
  const { locale, t } = useLanguage();
  const { addItem, openDrawer } = useCartActions();
  const [variantId, setVariantId] = useState(initialVariantId ?? product.variants[0].id);
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  const warmed = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The one source for this card's picture, label and price, and for what the
  // drawer opens on.
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const image = variant.gallery[0].src;
  const saving = savingsOf(variant);

  const warmUp = () => {
    if (warmed.current) return;
    warmed.current = true;
    product.variants.forEach((v) => preloadImage(v.gallery[0].src));
  };

  const add = () => {
    addItem(product.id, variant.id);
    notifyAdded({ product, variant, locale, t, onViewCart: () => openDrawer('cart') });
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      data-product={product.id}
      data-variant={variant.id}
      onPointerEnter={warmUp}
      onTouchStart={warmUp}
      className={`group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[box-shadow,border-color] duration-200 hover:border-ice hover:shadow-lift ${
        wide ? 'col-span-2 sm:flex-row' : ''
      }`}
    >
      <div
        className={`relative aspect-square w-full shrink-0 overflow-hidden bg-surface ${
          wide ? 'max-sm:aspect-[4/3] sm:w-1/2 sm:self-center' : ''
        }`}
      >
        <div className="h-full w-full p-3 pt-7 transition-transform duration-300 ease-out group-hover:scale-[1.03] sm:p-4 sm:pt-7">
          <ProductImage
            src={image}
            alt={`${product.name[locale]}, ${variant.label[locale]}`}
            sizes={wide ? '(max-width: 639px) 70vw, 300px' : '(max-width: 767px) 45vw, 290px'}
            eager={eager}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-medium whitespace-nowrap ${
              variant.inStock ? 'text-evergreen' : 'text-berry'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {variant.inStock ? t.catalog.inStock : t.catalog.outOfStock}
          </span>
          {saving > 0 && (
            <bdi className="rounded-[6px] bg-berry px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-white tabular-nums">
              {formatSaving(saving, locale)}
            </bdi>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpen(product.id, variant.id)}
          aria-label={`${t.catalog.quickView}: ${product.name[locale]}`}
          className="absolute end-3 bottom-3 z-20 hidden h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-action-deep md:grid"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      <div className={`flex min-w-0 flex-1 flex-col p-3 pt-1 ${wide ? 'sm:py-5 sm:ps-1 sm:pe-5' : 'sm:p-4 sm:pt-1'}`}>
        {wide && (
          <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-evergreen">
            <span aria-hidden className="h-px w-5 bg-gold" />
            {ENABLE_HOLIDAY_EDITION ? t.catalog.holidayDeal : t.catalog.bundleDeal}
          </p>
        )}
        <h3 className={`leading-snug font-bold rtl:leading-normal ${wide ? 'text-lg' : 'text-sm sm:text-[15px]'}`}>
          {/* The title is the link; it stretches over the whole card. */}
          <button
            type="button"
            onClick={() => onOpen(product.id, variant.id)}
            className="text-start after:absolute after:inset-0 after:z-[1] after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-action"
          >
            <span className="line-clamp-2">{product.name[locale]}</span>
          </button>
        </h3>

        {wide && product.bundleIncludes && (
          <ul className="mt-2.5 space-y-1.5 text-[13px] text-muted">
            {product.bundleIncludes.slice(0, 4).map((item) => (
              <li key={item.en} className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
                <span className="line-clamp-1">{item[locale]}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="relative z-10 mt-2 w-fit max-w-full">
          <div role="group" aria-label={t.catalog.chooseColor} className="-ms-1 flex">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                data-swatch={v.id}
                onClick={() => setVariantId(v.id)}
                aria-pressed={v.id === variant.id}
                aria-label={v.label[locale]}
                title={v.label[locale]}
                className="grid h-8 w-8 place-items-center rounded-full"
              >
                <Swatch
                  colors={v.swatchColors}
                  className={`h-5 w-5 outline-2 outline-offset-2 ${
                    v.id === variant.id ? 'outline-action' : 'outline-transparent'
                  }`}
                />
              </button>
            ))}
          </div>
          <p className="truncate text-xs text-muted">{variant.label[locale]}</p>
        </div>

        <div
          className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-2.5 pt-3"
        >
          <p className="flex flex-wrap items-baseline gap-x-2">
            <bdi className="font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">
              {formatPrice(variant.priceMad, locale)}
            </bdi>
            {saving > 0 && (
              <bdi className="text-xs text-muted line-through tabular-nums">{variant.compareAtMad}</bdi>
            )}
          </p>
          <button
            type="button"
            onClick={add}
            disabled={!variant.inStock}
            className={`relative z-10 inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-semibold whitespace-nowrap text-white transition-colors disabled:bg-ice max-sm:w-full ${
              added ? 'bg-evergreen' : 'bg-action hover:bg-action-deep'
            }`}
          >
            {added ? <Check className="h-4 w-4" aria-hidden /> : <ShoppingCart className="h-4 w-4" aria-hidden />}
            {!variant.inStock ? t.catalog.outOfStock : added ? t.catalog.added : t.catalog.addToCart}
          </button>
        </div>
      </div>

      {wide && ENABLE_HOLIDAY_EDITION && (
        <FrostCorner className="end-0 bottom-0 h-16 w-16 rotate-180 text-ice/60 rtl:rotate-90" />
      )}
    </article>
  );
};

export const ProductCard = memo(ProductCardBase);
