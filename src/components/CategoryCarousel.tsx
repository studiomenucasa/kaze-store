import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CATEGORY_CAROUSEL } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryFilter, Product } from '../types';

interface CategoryCarouselProps {
  products: Product[];
  activeFilter: CategoryFilter;
  onSelectFilter: (filter: CategoryFilter) => void;
}

export const CategoryCarousel: React.FC<CategoryCarouselProps> = ({
  products,
  activeFilter,
  onSelectFilter,
}) => {
  const { t, isRTL } = useLanguage();
  const scrollRef = useRef<HTMLDivElement>(null);

  const getCount = (id: CategoryFilter) => {
    if (id === 'mobile-packs') return products.filter((p) => p.id === 'all-in-one-mobile-gaming-pack').length;
    if (id === 'desk-bundles') return products.filter((p) => p.id === 'desk-setup-bundle').length;
    if (id === 'all') return products.length;
    return products.filter((p) => p.category === id).length;
  };

  const scrollTrack = (dir: 'prev' | 'next') => {
    if (!scrollRef.current) return;
    const distance = 320;
    const delta = dir === 'next' ? distance : -distance;
    scrollRef.current.scrollBy({ left: isRTL ? -delta : delta, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-2 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">{t.carousel.title}</h2>
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectFilter('all')}
              className="rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-0.5 text-xs font-semibold text-[#059669] hover:bg-[#10B981] hover:text-white transition-colors cursor-pointer"
            >
              {t.carousel.showAll}
            </button>
          )}
        </div>

        {/* Circular Prev / Next Arrow Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTrack('prev')}
            aria-label={t.carousel.prev}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs transition-all hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
          >
            <ChevronLeft className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('next')}
            aria-label={t.carousel.next}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs transition-all hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
          >
            <ChevronRight className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Visual Category Cards */}
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible"
      >
        {CATEGORY_CAROUSEL.map((cat) => {
          const isActive =
            activeFilter === cat.id ||
            (activeFilter === 'bundles' &&
              (cat.id === 'mobile-packs' || cat.id === 'desk-bundles'));

          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectFilter(activeFilter === cat.id ? 'all' : cat.id);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`group flex flex-none w-[148px] flex-col items-center overflow-hidden rounded-2xl border bg-white p-3 text-center transition-all lg:w-full lg:shrink cursor-pointer ${
                isActive
                  ? 'border-[#10B981] ring-2 ring-[#10B981]/20 shadow-[0_10px_28px_rgba(16,185,129,0.14)]'
                  : 'border-[#E2E8F0] retail-shadow hover:border-[#10B981]'
              }`}
            >
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-white p-2">
                <img
                  src={cat.image}
                  alt={t.carouselCategories[cat.id]}
                  className="product-img-crisp h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p
                className={`mt-2.5 text-[13px] font-bold leading-snug ${
                  isActive ? 'text-[#059669]' : 'text-[#0F172A]'
                }`}
              >
                {t.carouselCategories[cat.id]}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#64748B] tabular-nums">
                {getCount(cat.id)} {t.carousel.itemsLabel}
              </p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
