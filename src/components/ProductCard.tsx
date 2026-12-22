import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product, variantId: string) => void;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetails,
  index = 0,
}) => {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const savings =
    activeVariant.compareAtMad && activeVariant.compareAtMad > activeVariant.priceMad
      ? activeVariant.compareAtMad - activeVariant.priceMad
      : 0;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    addItem(product, activeVariant, 1, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1250);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.035, 0.18), ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <div
        onClick={() => onOpenDetails(product, activeVariant.id)}
        className="group retail-shadow flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-all duration-200 hover:border-[#10B981]/60 hover:shadow-[0_14px_34px_rgba(15,23,42,0.09)]"
      >
        {/* Fixed 1:1 Studio White Image Container with Non-Overlapping Corner Badges */}
        <div className="relative aspect-square w-full overflow-hidden border-b border-[#F1F5F9] bg-white">
          {/* Corner Badge Strip (z-20, dedicated top band so badges NEVER overlap product photo) */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                activeVariant.inStock
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : 'bg-[#FEE2E2] text-[#B91C1C]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  activeVariant.inStock ? 'bg-[#10B981]' : 'bg-[#EF4444]'
                }`}
              />
              {activeVariant.inStock ? t.catalog.inStock : t.catalog.outOfStock}
            </span>

            <div className="flex items-center gap-1.5">
              {product.isNew && (
                <span className="rounded-full bg-[#EF4444] px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">
                  {t.nav.newBadge}
                </span>
              )}
              {savings > 0 && (
                <span className="rounded-full bg-[#0F172A] px-2.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  −{savings} {t.brand.currency}
                </span>
              )}
            </div>
          </div>

          {/* Real Product Cutout with Safe Top Clearance */}
          <div className="relative z-10 h-full w-full px-5 pt-11 pb-5">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeVariant.image}
                src={activeVariant.image}
                alt={`${product.name[locale]} — ${activeVariant.label[locale]}`}
                initial={{ opacity: 0.3, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.3, scale: 1.02 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                loading="lazy"
                className="product-img-crisp h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
              />
            </AnimatePresence>
          </div>
        </div>

        {/* Details Body */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#10B981]">
              {t.categories[product.category]}
            </span>
            <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
              {product.variants.length} {t.catalog.colorwaysLabel}
            </span>
          </div>

          <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-[#0F172A]">
            {product.name[locale]}
          </h3>

          {/* Inline Colorway Swatches */}
          <div className="mt-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-wrap items-center gap-2">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    title={variant.label[locale]}
                    aria-label={variant.label[locale]}
                    aria-pressed={selected}
                    className={`relative h-6 w-6 rounded-full p-0.5 transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-[#10B981] ring-offset-2 ring-offset-white'
                        : 'border border-[#CBD5E1] hover:border-[#64748B]'
                    }`}
                  >
                    <span
                      className="block h-full w-full rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${variant.swatchColors[0]} 50%, ${variant.swatchColors[1]} 50%)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-2 truncate text-xs font-medium text-[#64748B]">
              {activeVariant.label[locale]}
            </p>
          </div>

          {/* Price & Solid Emerald Quick-Add */}
          <div className="mt-auto flex items-end justify-between gap-2 pt-4">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-[#0F172A] tabular-nums">
                  {activeVariant.priceMad}
                </span>
                <span className="text-[11px] font-semibold text-[#64748B]">
                  {t.brand.currency}
                </span>
              </div>
              {activeVariant.compareAtMad && (
                <p className="text-[11px] text-[#94A3B8] line-through tabular-nums">
                  {activeVariant.compareAtMad} {t.brand.currency}
                </p>
              )}
            </div>

            <motion.button
              type="button"
              onClick={handleQuickAdd}
              disabled={!activeVariant.inStock}
              whileTap={{ scale: 0.94 }}
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white transition-colors cursor-pointer ${
                justAdded
                  ? 'bg-[#059669]'
                  : 'bg-[#10B981] hover:bg-[#059669]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>{t.catalog.added}</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>{t.catalog.addToCart}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};
