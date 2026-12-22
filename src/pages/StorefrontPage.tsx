import React, { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from '../components/CartDrawer';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { ProductGrid } from '../components/ProductGrid';
import { ProductModal } from '../components/ProductModal';
import { TrackHelpModal } from '../components/TrackHelpModal';
import { PRODUCTS } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { fetchProductsWithFallback } from '../lib/ordersService';
import type { CategoryFilter, Product, SortOption } from '../types';

export const StorefrontPage: React.FC = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [helpOpen, setHelpOpen] = useState(false);
  const [drawerState, setDrawerState] = useState<{
    product: Product | null;
    variantId?: string;
  }>({ product: null });

  useEffect(() => {
    let active = true;
    fetchProductsWithFallback().then((loaded) => {
      if (active) setProducts(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((product) => {
      if (activeFilter === 'new' && !product.isNew) return false;
      else if (activeFilter === 'mobile-packs' && product.id !== 'all-in-one-mobile-gaming-pack')
        return false;
      else if (activeFilter === 'desk-bundles' && product.id !== 'desk-setup-bundle') return false;
      else if (
        activeFilter !== 'all' &&
        activeFilter !== 'new' &&
        activeFilter !== 'mobile-packs' &&
        activeFilter !== 'desk-bundles' &&
        product.category !== activeFilter
      ) {
        return false;
      }

      if (!q) return true;
      const matchesProduct =
        product.name.en.toLowerCase().includes(q) ||
        product.name.fr.toLowerCase().includes(q) ||
        product.name.ar.toLowerCase().includes(q) ||
        product.subtitle.en.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        t.categories[product.category].toLowerCase().includes(q);
      const matchesVariant = product.variants.some(
        (v) =>
          v.label.en.toLowerCase().includes(q) ||
          v.label.fr.toLowerCase().includes(q) ||
          v.label.ar.toLowerCase().includes(q) ||
          v.shortTag.toLowerCase().includes(q)
      );
      return matchesProduct || matchesVariant;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.priceMad - b.priceMad);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.priceMad - a.priceMad);
    } else {
      list = [...list].sort((a, b) => a.featuredRank - b.featuredRank);
    }

    return list;
  }, [products, activeFilter, searchQuery, sortBy, t.categories]);

  const openDetails = (product: Product, variantId?: string) => {
    setDrawerState({ product, variantId });
  };

  const handleResetAll = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSortBy('featured');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0F172A]">
      <Navbar
        products={products}
        activeFilter={activeFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectFilter={setActiveFilter}
        onSelectProduct={openDetails}
        onOpenHelp={() => setHelpOpen(true)}
        onLogoClick={handleResetAll}
      />

      <main>
        <CategoryCarousel
          products={products}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />

        <ProductGrid
          products={visibleProducts}
          activeFilter={activeFilter}
          searchQuery={searchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onClearSearch={() => setSearchQuery('')}
          onResetFilters={handleResetAll}
          onOpenDetails={openDetails}
        />
      </main>

      <Footer onSelectFilter={setActiveFilter} />

      <ProductModal
        product={drawerState.product}
        initialVariantId={drawerState.variantId}
        allProducts={products}
        onSwitchProduct={(next) => openDetails(next)}
        onClose={() => setDrawerState({ product: null })}
      />

      <CartDrawer />

      <TrackHelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};
