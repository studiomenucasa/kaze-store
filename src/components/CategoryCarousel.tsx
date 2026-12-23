import React, { useRef } from 'react';
import * as m from 'framer-motion/m';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_TILES } from '../data/products';
import { inFilter } from '../lib/search';
import type { Category, CategoryFilter } from '../types';
import { ProductImage } from './ProductImage';

interface CategoryCarouselProps {
  activeFilter: CategoryFilter;
  onSelectFilter: (filter: CategoryFilter) => void;
}

export const CategoryCarousel: React.FC<CategoryCarouselProps> = ({ activeFilter, onSelectFilter }) => {
  const { t, isRTL } = useLanguage();
  const { products } = useCatalog();
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 1 | -1) =>
    trackRef.current?.scrollBy({ left: direction * (isRTL ? -300 : 300), behavior: 'smooth' });

  const arrow =
    'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink shadow-card transition-colors hover:border-action hover:text-action-deep md:grid xl:hidden';

  return (
    <section aria-label={t.carousel.title} className="relative mx-auto max-w-7xl px-4 pt-4 lg:px-8">
      <button type="button" onClick={() => scroll(-1)} aria-label={t.carousel.prev} className={`${arrow} start-2 lg:start-4`}>
        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
      </button>
      <button type="button" onClick={() => scroll(1)} aria-label={t.carousel.next} className={`${arrow} end-2 lg:end-4`}>
        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
      </button>

      <div
        ref={trackRef}
        className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pt-0.5 pb-1.5 md:mx-0 md:gap-3 md:px-0"
      >
        {CATEGORY_TILES.map(({ id, image }) => {
          const active = activeFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectFilter(id)}
              aria-pressed={active}
              className={`relative flex w-[112px] shrink-0 snap-start flex-col items-center rounded-card border bg-surface px-2 pt-2 pb-2.5 text-center transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-action md:w-[180px] xl:w-auto xl:flex-1 ${
                active ? 'border-action' : 'border-line'
              }`}
            >
              <span className="block h-[72px] w-[72px] md:h-[78px] md:w-[78px]">
                <ProductImage src={image} alt="" sizes="78px" eager />
              </span>
              <span className="mt-1 text-[13px] leading-tight font-semibold md:text-sm">
                {t.categories[id as Category]}
              </span>
              <span className="mt-0.5 text-xs text-muted tabular-nums">
                {t.carousel.items(products.filter((p) => inFilter(p, id)).length)}
              </span>
              {active && (
                <m.span
                  layoutId="active-category"
                  transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                  className="absolute inset-x-6 -bottom-px h-[3px] rounded-t-full bg-action"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
