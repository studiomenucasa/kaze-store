import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpDown, SearchX, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryFilter, Product, SortOption } from '../types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  activeFilter: CategoryFilter;
  searchQuery: string;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onClearSearch: () => void;
  onResetFilters: () => void;
  onOpenDetails: (product: Product, variantId: string) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  activeFilter,
  searchQuery,
  sortBy,
  onSortChange,
  onClearSearch,
  onResetFilters,
  onOpenDetails,
}) => {
  const { t } = useLanguage();

  const heading = (() => {
    if (activeFilter === 'all') return t.catalog.titleAll;
    if (activeFilter === 'new') return t.catalog.titleNew;
    if (activeFilter === 'mobile-packs') return t.catalog.titleMobilePacks;
    if (activeFilter === 'desk-bundles') return t.catalog.titleDeskBundles;
    return t.categories[activeFilter];
  })();

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 lg:px-8">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {heading}
            </h1>
            <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#059669] tabular-nums">
              {products.length} {t.catalog.itemCount}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B] sm:text-sm">{t.catalog.subtitle}</p>

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#059669] hover:bg-[#10B981] hover:text-white transition-colors cursor-pointer"
            >
              <span>"{searchQuery.trim()}"</span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label
            htmlFor="kaze-sort"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#64748B]"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#10B981]" />
            <span>{t.catalog.sortLabel}:</span>
          </label>
          <select
            id="kaze-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-9 min-w-[148px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-semibold leading-none text-[#0F172A] shadow-xs focus:border-[#10B981] focus:outline-none cursor-pointer"
          >
            <option value="featured">{t.catalog.sortOptions.featured}</option>
            <option value="price-asc">{t.catalog.sortOptions['price-asc']}</option>
            <option value="price-desc">{t.catalog.sortOptions['price-desc']}</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white px-6 py-20 text-center retail-shadow">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#64748B]">
            <SearchX className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-[#0F172A]">{t.catalog.noProductsTitle}</h3>
          <p className="mt-1.5 max-w-sm text-sm text-[#64748B]">{t.catalog.noProductsSubtitle}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-xl bg-[#10B981] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#059669] cursor-pointer"
          >
            {t.catalog.resetFilters}
          </button>
        </div>
      ) : (
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={onOpenDetails}
                index={index}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
};
