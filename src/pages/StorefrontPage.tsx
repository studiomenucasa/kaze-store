import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { toast, Toaster } from 'sonner';
import { AnnouncementBar } from '../components/AnnouncementBar';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { Footer } from '../components/Footer';
import { HeroBanner } from '../components/HeroBanner';
import { Navbar } from '../components/Navbar';
import { ProductGrid, type GridItem } from '../components/ProductGrid';
import { TrustStrip } from '../components/TrustStrip';
import { WinterSnow } from '../components/WinterSnow';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { CartProvider, useCart } from '../context/CartContext';
import { CatalogProvider, useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { SnowProvider } from '../context/SnowContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import { listPrice } from '../lib/format';
import { inFilter, matchProduct } from '../lib/search';
import type { CategoryFilter, Selection, SortOption } from '../types';

const loadDrawers = () => import('../components/Drawers');
const Drawers = lazy(loadDrawers);

export const StorefrontPage: React.FC = () => (
  <CatalogProvider>
    <CartProvider>
      <SnowProvider>
        <Storefront />
      </SnowProvider>
    </CartProvider>
  </CatalogProvider>
);

const scrollToCatalog = () => document.getElementById('catalog')?.scrollIntoView({ block: 'start' });

const Storefront: React.FC = () => {
  const { dir } = useLanguage();
  const { products } = useCatalog();
  const isMobile = useIsMobile();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [helpOpen, setHelpOpen] = useState(false);
  // Kept apart so the drawer still has its content while it slides away.
  const [selection, setSelection] = useState<Selection | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // The drawers' code arrives once the page is quiet, or on the first tap.
  const { isOpen: cartOpen } = useCart();
  const [drawersReady, setDrawersReady] = useState(false);
  const anyDrawerOpen = detailOpen || helpOpen || cartOpen;
  const drawersNeeded = drawersReady || anyDrawerOpen;
  useEffect(() => {
    const timer = window.setTimeout(() => void loadDrawers().then(() => setDrawersReady(true)), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // A toast must never sit on top of a drawer's own buttons.
  useEffect(() => {
    if (anyDrawerOpen) toast.dismiss('cart');
  }, [anyDrawerOpen]);

  const items = useMemo<GridItem[]>(() => {
    const found = products
      .filter((p) => inFilter(p, filter))
      .flatMap<GridItem>((product) => {
        if (!query.trim()) return [{ product }];
        const variant = matchProduct(product, query);
        return variant ? [{ product, variantId: variant.id }] : [];
      });
    return found.sort((a, b) =>
      sortBy === 'price-asc'
        ? listPrice(a.product) - listPrice(b.product)
        : sortBy === 'price-desc'
          ? listPrice(b.product) - listPrice(a.product)
          : a.product.featuredRank - b.product.featuredRank
    );
  }, [products, filter, query, sortBy]);

  const openProduct = useCallback((productId: string, variantId: string) => {
    setSelection({ productId, variantId });
    setDetailOpen(true);
  }, []);

  const selectFilter = useCallback((next: CategoryFilter) => {
    setFilter(next);
    scrollToCatalog();
  }, []);

  const clearQuery = useCallback(() => setQuery(''), []);
  const clearFilter = useCallback(() => setFilter('all'), []);
  const openHelp = useCallback(() => setHelpOpen(true), []);

  const reset = useCallback(() => {
    setFilter('all');
    setQuery('');
    setSortBy('featured');
  }, []);

  const goHome = useCallback(() => {
    reset();
    window.scrollTo({ top: 0 });
  }, [reset]);

  return (
    <div className="min-h-screen">
      {ENABLE_HOLIDAY_EDITION && <AnnouncementBar />}
      <Navbar
        activeFilter={filter}
        query={query}
        onQueryChange={setQuery}
        onSelectFilter={selectFilter}
        onOpenProduct={openProduct}
        onOpenHelp={openHelp}
        onReset={goHome}
      />
      <main>
        <HeroBanner onSelectFilter={selectFilter} onOpenProduct={openProduct} />
        <CategoryCarousel activeFilter={filter} onSelectFilter={selectFilter} />
        <ProductGrid
          items={items}
          activeFilter={filter}
          query={query.trim()}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onClearQuery={clearQuery}
          onClearFilter={clearFilter}
          onReset={reset}
          onOpenProduct={openProduct}
        />
        <TrustStrip />
      </main>
      <Footer onSelectFilter={selectFilter} onOpenHelp={openHelp} />

      {ENABLE_HOLIDAY_EDITION && <WinterSnow />}

      {drawersNeeded && (
        <Suspense fallback={null}>
          <Drawers
            selection={selection}
            detailOpen={detailOpen}
            helpOpen={helpOpen}
            onOpenProduct={openProduct}
            onCloseDetail={() => setDetailOpen(false)}
            onCloseHelp={() => setHelpOpen(false)}
          />
        </Suspense>
      )}
      <Toaster
        dir={dir}
        position={isMobile ? 'bottom-center' : dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
        duration={3200}
        toastOptions={{
          classNames: {
            toast: '!gap-4 !rounded-[14px] !border-line !bg-surface !text-ink !font-[inherit] !shadow-pop',
            description: '!text-muted',
            icon: '!h-auto !w-auto !m-0',
            actionButton: '!h-9 !rounded-[9px] !bg-ink !px-3 !text-[13px] !font-semibold',
          },
        }}
      />
    </div>
  );
};
