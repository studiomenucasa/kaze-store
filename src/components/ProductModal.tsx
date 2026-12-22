import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, ShieldCheck, ShoppingCart, X, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';
import { MagneticButton } from './MagneticButton';

interface ProductModalProps {
  product: Product | null;
  initialVariantId?: string;
  allProducts: Product[];
  onSwitchProduct: (product: Product) => void;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  initialVariantId,
  allProducts,
  onSwitchProduct,
  onClose,
}) => {
  const { locale, t, isRTL } = useLanguage();
  const { addItem, buyNow } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedImage, setSelectedImage] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      const startVariant =
        product.variants.find((v) => v.id === initialVariantId) ?? product.variants[0];
      setSelectedVariantId(startVariant.id);
      setSelectedImage(startVariant.image);
      setQty(1);
    }
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  const activeVariant = product
    ? product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0]
    : null;

  const relatedProducts = product
    ? product.relatedIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  const slideOffset = isRTL ? '-100%' : '100%';

  return (
    <AnimatePresence>
      {product && activeVariant && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={product.name[locale]}
        >
          <motion.aside
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-y-0 end-0 flex h-full w-full max-w-xl flex-col border-s border-[#E2E8F0] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#10B981]">
                {t.categories[product.category]}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
                aria-label={t.drawer.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {/* 1:1 Studio White Gallery */}
              <div className="relative mx-auto aspect-square w-full max-h-[360px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                <div className="pointer-events-none absolute start-3.5 top-3.5 z-20">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      activeVariant.inStock
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {activeVariant.inStock ? t.drawer.inStock : t.drawer.outOfStock}
                  </span>
                </div>

                <div className="h-full w-full px-6 pt-12 pb-6">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={selectedImage || activeVariant.image}
                      src={selectedImage || activeVariant.image}
                      alt={`${product.name[locale]} — ${activeVariant.label[locale]}`}
                      initial={{ opacity: 0.25, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.25, scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                      className="product-img-crisp h-full w-full object-contain"
                    />
                  </AnimatePresence>
                </div>
              </div>

              {/* Thumbnails */}
              {product.gallery.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {product.gallery.map((img) => {
                    const active = (selectedImage || activeVariant.image) === img;
                    return (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setSelectedImage(img)}
                        className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-white p-1.5 transition-all cursor-pointer ${
                          active
                            ? 'border-[#10B981] ring-2 ring-[#10B981]/20'
                            : 'border-[#E2E8F0] opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-contain" />
                      </button>
                    );
                  })}
                </div>
              )}

              <h2 className="mt-5 text-2xl font-bold leading-tight text-[#0F172A]">
                {product.name[locale]}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">{product.subtitle[locale]}</p>

              {/* Price */}
              <div className="mt-3.5 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-[#0F172A] tabular-nums">
                  {activeVariant.priceMad} {t.brand.currency}
                </span>
                {activeVariant.compareAtMad && (
                  <span className="text-sm text-[#94A3B8] line-through tabular-nums">
                    {activeVariant.compareAtMad} {t.brand.currency}
                  </span>
                )}
                {activeVariant.compareAtMad && activeVariant.compareAtMad > activeVariant.priceMad && (
                  <span className="rounded-full bg-[#0F172A] px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                    {t.catalog.save} {activeVariant.compareAtMad - activeVariant.priceMad}{' '}
                    {t.brand.currency}
                  </span>
                )}
              </div>

              {/* Spec Badges */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {product.specPills.map((pill, i) => (
                  <span
                    key={i}
                    className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[11px] font-semibold text-[#334155]"
                  >
                    {pill[locale]}
                  </span>
                ))}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#475569]">
                {product.description[locale]}
              </p>

              {/* Colorway Selector */}
              <div className="mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B]">
                  {t.drawer.selectColor}:{' '}
                  <span className="normal-case text-[#0F172A]">{activeVariant.label[locale]}</span>
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setSelectedImage(variant.image);
                        }}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-start transition-all cursor-pointer ${
                          selected
                            ? 'border-[#10B981] bg-[#ECFDF5] text-[#0F172A] ring-1 ring-[#10B981]/30'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 shrink-0 rounded-full border border-[#CBD5E1]"
                          style={{
                            background: `linear-gradient(135deg, ${variant.swatchColors[0]} 50%, ${variant.swatchColors[1]} 50%)`,
                          }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold text-[#0F172A]">
                            {variant.label[locale]}
                          </span>
                          <span className="block text-[11px] text-[#64748B] tabular-nums">
                            {variant.priceMad} {t.brand.currency}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bundle Includes */}
              {product.bundleIncludes && (
                <div className="mt-5 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#047857]">
                    {t.drawer.includedInBundle}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {product.bundleIncludes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#0F172A]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                        <span>{item[locale]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quantity */}
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#64748B]">
                  {t.drawer.quantity}
                </span>
                <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-white cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-bold text-[#0F172A] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(Math.min(20, qty + 1))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#0F172A] hover:bg-white cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Specs */}
              <div className="mt-6 border-t border-[#E2E8F0] pt-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
                  {t.drawer.specifications}
                </p>
                <dl className="mt-3 space-y-2">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.key}
                      className="flex items-start justify-between gap-4 border-b border-[#F1F5F9] pb-2 text-xs"
                    >
                      <dt className="text-[#64748B]">{spec.label[locale]}</dt>
                      <dd className="text-end font-semibold text-[#0F172A]">{spec.value[locale]}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Related Products Strip */}
              {relatedProducts.length > 0 && (
                <div className="mt-6 border-t border-[#E2E8F0] pt-5 pb-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
                    {t.drawer.relatedGear}
                  </p>
                  <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
                    {relatedProducts.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSwitchProduct(rel)}
                        className="group w-36 shrink-0 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-start transition-colors hover:border-[#10B981] hover:bg-white cursor-pointer"
                      >
                        <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-2">
                          <img
                            src={rel.image}
                            alt={rel.name[locale]}
                            className="h-full w-full object-contain transition-transform group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 line-clamp-1 text-xs font-bold text-[#0F172A]">
                          {rel.name[locale]}
                        </p>
                        <p className="mt-0.5 text-[11px] font-bold text-[#10B981] tabular-nums">
                          {rel.priceMad} {t.brand.currency}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTAs */}
            <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:px-6">
              <div className="grid grid-cols-2 gap-2.5">
                <MagneticButton
                  onClick={() => {
                    addItem(product, activeVariant, qty, true);
                    onClose();
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#0F172A] bg-white px-4 text-xs font-bold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer sm:text-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>{t.drawer.addToCart}</span>
                </MagneticButton>
                <MagneticButton
                  onClick={() => {
                    buyNow(product, activeVariant, qty);
                    onClose();
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#059669] cursor-pointer sm:text-sm"
                >
                  <Zap className="h-4 w-4" />
                  <span>{t.drawer.buyNow}</span>
                </MagneticButton>
              </div>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                <span>{t.drawer.codNote}</span>
              </p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
