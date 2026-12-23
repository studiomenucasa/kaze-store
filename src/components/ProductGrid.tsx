import React from 'react';
import { ChevronDown, RotateCw, SearchX, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryFilter, Product, SortOption } from '../types';
import { ProductCard } from './ProductCard';

export interface GridItem {
  product: Product;
  variantId?: string;
}

interface ProductGridProps {
  items: GridItem[];
  activeFilter: CategoryFilter;
  query: string;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onClearQuery: () => void;
  onClearFilter: () => void;
  onReset: () => void;
  onOpenProduct: (productId: string, variantId: string) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  items,
  activeFilter,
  query,
  sortBy,
  onSortChange,
  onClearQuery,
  onClearFilter,
  onReset,
  onOpenProduct,
}) => {
  const { t } = useLanguage();
  const { status, reload } = useCatalog();

  const heading =
    activeFilter === 'all'
      ? t.catalog.titleAll
      : activeFilter === 'new'
        ? t.catalog.titleNew
        : activeFilter === 'setups'
          ? t.catalog.titleSetups
          : t.categories[activeFilter];

  // Double-width bundle cards only where they cannot break the price order.
  const wideBundles = sortBy === 'featured' && !query;

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 pt-6 pb-14 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-x-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-[22px] font-bold md:text-[26px]">{heading}</h1>
          {status !== 'loading' && (
            <span className="text-sm text-muted tabular-nums">{t.catalog.products(items.length)}</span>
          )}
          {activeFilter !== 'all' && <Chip label={heading} onClear={onClearFilter} />}
          {query && <Chip label={`“${query}”`} onClear={onClearQuery} />}
        </div>

        <label className="relative flex items-center gap-2 text-sm text-muted">
          <span className="max-md:sr-only">{t.catalog.sortLabel}</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-10 max-w-[172px] appearance-none truncate rounded-[10px] border border-line bg-surface ps-3 pe-9 text-sm font-medium text-ink focus:border-action focus:outline-none"
          >
            {(['featured', 'price-asc', 'price-desc'] as const).map((id) => (
              <option key={id} value={id}>
                {t.catalog.sortOptions[id]}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-3 h-4 w-4" aria-hidden />
        </label>
      </div>

      {status === 'error' && (
        <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-field border border-line bg-surface px-4 py-2.5 text-sm text-muted">
          {t.catalog.offline}
          <button
            type="button"
            onClick={reload}
            className="inline-flex h-8 items-center gap-1.5 font-semibold text-action-deep hover:underline"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden />
            {t.catalog.retry}
          </button>
        </div>
      )}

      {status === 'loading' ? (
        <SkeletonGrid label={t.catalog.loading} />
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-card border border-line bg-surface px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-mist text-pine">
            <SearchX className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold">{t.catalog.noProductsTitle}</h2>
          <p className="mt-1 max-w-sm text-sm text-muted">{t.catalog.noProductsBody}</p>
          <button
            type="button"
            onClick={onReset}
            className="mt-5 h-11 rounded-field bg-action px-5 text-sm font-semibold text-white transition-colors hover:bg-action-deep"
          >
            {t.catalog.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {items.map(({ product, variantId }, i) => (
            <ProductCard
              // A new search match restarts the card on the matching color.
              key={`${product.id}:${variantId ?? ''}`}
              product={product}
              initialVariantId={variantId}
              wide={wideBundles && product.category === 'bundles'}
              eager={i < 2}
              onOpen={onOpenProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const Chip: React.FC<{ label: string; onClear: () => void }> = ({ label, onClear }) => {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label={`${t.catalog.removeFilter}: ${label}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-action/30 bg-action/8 ps-3 pe-2 text-[13px] font-medium text-action-deep transition-colors hover:border-action"
    >
      <bdi className="max-w-[160px] truncate">{label}</bdi>
      <X className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
};

const SkeletonGrid: React.FC<{ label: string }> = ({ label }) => (
  <div role="status" aria-label={label} className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="rounded-card border border-line bg-surface p-3 sm:p-4">
        <div className="skeleton aspect-square w-full" />
        <div className="skeleton mt-4 h-4 w-4/5" />
        <div className="skeleton mt-3 h-5 w-1/3" />
        <div className="mt-5 flex justify-between gap-3">
          <div className="skeleton h-7 w-2/5" />
          <div className="skeleton h-10 w-2/5" />
        </div>
      </div>
    ))}
  </div>
);
