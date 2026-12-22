import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  HelpCircle,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_CAROUSEL } from '../data/products';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import type { Category, CategoryFilter, Locale, Product } from '../types';
import { KazeLogo } from './KazeLogo';

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
];

const SEARCH_CATS: Category[] = ['all', 'keyboards', 'cooling', 'audio', 'mousepads', 'bundles'];

interface NavbarProps {
  products: Product[];
  activeFilter: CategoryFilter;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectFilter: (filter: CategoryFilter) => void;
  onSelectProduct: (product: Product, variantId?: string) => void;
  onOpenHelp: () => void;
  onLogoClick: () => void;
}

function formatCartTotal(amount: number, locale: Locale): string {
  const fixed = amount.toFixed(2);
  if (locale === 'fr') return `${fixed.replace('.', ',')} MAD`;
  if (locale === 'ar') return `${fixed} درهم`;
  return `${fixed} MAD`;
}

export const Navbar: React.FC<NavbarProps> = ({
  products,
  activeFilter,
  searchQuery,
  onSearchChange,
  onSelectFilter,
  onSelectProduct,
  onOpenHelp,
  onLogoClick,
}) => {
  const { locale, setLocale, t } = useLanguage();
  const { totalItems, subtotalMad, openDrawer } = useCart();

  const [searchCategory, setSearchCategory] = useState<Category>('all');
  const [focused, setFocused] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileWrapRef = useRef<HTMLDivElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => (searchCategory === 'all' ? true : p.category === searchCategory))
      .map((product) => {
        const matchedVariant = product.variants.find(
          (v) =>
            v.label.en.toLowerCase().includes(q) ||
            v.label.fr.toLowerCase().includes(q) ||
            v.label.ar.toLowerCase().includes(q) ||
            v.shortTag.toLowerCase().includes(q)
        );
        const nameMatch =
          product.name.en.toLowerCase().includes(q) ||
          product.name.fr.toLowerCase().includes(q) ||
          product.name.ar.toLowerCase().includes(q) ||
          product.subtitle.en.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          t.categories[product.category].toLowerCase().includes(q);
        if (!nameMatch && !matchedVariant) return null;
        return { product, matchedVariant: matchedVariant ?? product.variants[0] };
      })
      .filter((x): x is { product: Product; matchedVariant: Product['variants'][0] } => x !== null)
      .slice(0, 6);
  }, [products, searchQuery, searchCategory, t.categories]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!searchWrapRef.current?.contains(target) && !mobileWrapRef.current?.contains(target)) {
        setFocused(false);
      }
      if (!megaRef.current?.contains(target)) {
        setMegaOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocused(false);
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const getCountForFilter = (id: CategoryFilter) => {
    if (id === 'all') return products.length;
    if (id === 'mobile-packs') return products.filter((p) => p.id === 'all-in-one-mobile-gaming-pack').length;
    if (id === 'desk-bundles') return products.filter((p) => p.id === 'desk-setup-bundle').length;
    if (id === 'new') return products.filter((p) => p.isNew).length;
    return products.filter((p) => p.category === id).length;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCategory !== 'all') {
      onSelectFilter(searchCategory);
    }
    setFocused(false);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderDropdown = () => (
    <AnimatePresence>
      {focused && searchQuery.trim().length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.99 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_20px_50px_rgba(15,23,42,0.14)]"
        >
          {matches.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-[#64748B]">
              {t.nav.searchNoResults}{' '}
              <span className="font-semibold text-[#0F172A]">"{searchQuery}"</span>
            </div>
          ) : (
            <ul className="divide-y divide-[#F1F5F9]">
              {matches.map(({ product, matchedVariant }) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(product, matchedVariant.id);
                      setFocused(false);
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-1">
                      <img
                        src={matchedVariant.image}
                        alt={product.name[locale]}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {product.name[locale]}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#64748B]">
                        <span className="font-medium text-[#10B981]">
                          {t.categories[product.category]}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 truncate">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-[#CBD5E1]"
                            style={{
                              background: `linear-gradient(135deg, ${matchedVariant.swatchColors[0]} 50%, ${matchedVariant.swatchColors[1]} 50%)`,
                            }}
                          />
                          {matchedVariant.label[locale]}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-[#0F172A] tabular-nums">
                      {matchedVariant.priceMad} {t.brand.currency}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_12px_rgba(15,23,42,0.06)]">
      {/* ROW 1: Logo + Unified Search Bar + Language + Split Cart Total */}
      <div className="border-b border-[#E2E8F0]">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
          {/* Left: KAZE Logo */}
          <button
            type="button"
            onClick={onLogoClick}
            className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] cursor-pointer"
            aria-label="KAZE Home"
          >
            <KazeLogo />
          </button>

          {/* Center: Unified Search Bar (Category Dropdown + Input + Emerald Button) */}
          <div ref={searchWrapRef} className="relative hidden flex-1 max-w-2xl md:block">
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-11 w-full items-stretch overflow-hidden rounded-xl border border-[#CBD5E1] bg-white transition-all focus-within:border-[#10B981] focus-within:ring-2 focus-within:ring-[#10B981]/15"
            >
              <div className="relative flex shrink-0 items-center border-e border-[#E2E8F0] bg-[#F8FAFC]">
                <select
                  value={searchCategory}
                  onChange={(e) => {
                    const next = e.target.value as Category;
                    setSearchCategory(next);
                  }}
                  aria-label={t.nav.allCategories}
                  className="h-full appearance-none bg-transparent ps-3.5 pe-8 text-xs font-semibold text-[#0F172A] focus:outline-none cursor-pointer"
                >
                  {SEARCH_CATS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? t.nav.allCategories : t.categories[cat]}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-2.5 h-3.5 w-3.5 text-[#64748B]" />
              </div>

              <div className="relative flex flex-1 items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setFocused(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setFocused(true);
                  }}
                  placeholder={t.nav.searchPlaceholder}
                  aria-label={t.nav.searchPlaceholder}
                  className="h-full w-full bg-transparent px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label={t.nav.clearSearch}
                    className="me-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                aria-label={t.nav.searchButton}
                className="inline-flex w-12 shrink-0 items-center justify-center bg-[#10B981] text-white transition-colors hover:bg-[#059669] cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            {renderDropdown()}
          </div>

          {/* Right: Language Switcher + Split Cart Button */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div
              className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-0.5"
              role="group"
              aria-label="Language switcher"
              dir="ltr"
            >
              {LOCALES.map((item) => {
                const active = locale === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLocale(item.code)}
                    aria-pressed={active}
                    className={`relative rounded-md px-2 py-1 text-[11px] font-bold tracking-wider transition-colors cursor-pointer ${
                      active ? 'text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="kaze-lang-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-[#0F172A]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Split Cart Button with Live MAD Total */}
            <motion.button
              type="button"
              onClick={() => openDrawer('cart')}
              whileTap={{ scale: 0.96 }}
              className="inline-flex h-10 items-stretch overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all hover:border-[#10B981] hover:shadow-sm cursor-pointer"
              aria-label={t.nav.cartPrefix}
            >
              <span className="relative flex items-center justify-center bg-[#ECFDF5] px-2.5 text-[#059669]">
                <ShoppingCart className="h-4 w-4" />
                <AnimatePresence mode="popLayout">
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="absolute -end-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#10B981] px-1 text-[9px] font-bold text-white tabular-nums"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span className="hidden items-center gap-1.5 px-3 text-xs font-semibold text-[#0F172A] sm:inline-flex">
                <span className="text-[#64748B] font-medium">{t.nav.cartPrefix}</span>
                <span className="font-bold text-[#0F172A] tabular-nums" dir="ltr">
                  {formatCartTotal(subtotalMad, locale)}
                </span>
              </span>
              <span className="inline-flex items-center px-2 text-[11px] font-bold text-[#0F172A] tabular-nums sm:hidden" dir="ltr">
                {subtotalMad}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Mobile Unified Search Bar */}
        <div ref={mobileWrapRef} className="relative px-4 pb-3 md:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="flex h-10 w-full items-stretch overflow-hidden rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#10B981]"
          >
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setFocused(true);
              }}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.searchPlaceholder}
              className="h-full flex-1 bg-transparent px-3.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="px-2 text-[#64748B]"
                aria-label={t.nav.clearSearch}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              aria-label={t.nav.searchButton}
              className="inline-flex w-10 shrink-0 items-center justify-center bg-[#10B981] text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
          {renderDropdown()}
        </div>
      </div>

      {/* ROW 2: Sub-Nav Bar with Solid Emerald CATEGORIES ☰ Mega-Dropdown */}
      <div className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-12 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          {/* CATEGORIES ☰ Button + Mega-Dropdown */}
          <div ref={megaRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMegaOpen((prev) => !prev)}
              aria-expanded={megaOpen}
              className="inline-flex h-8.5 items-center gap-2 rounded-lg bg-[#10B981] px-3.5 text-xs font-bold tracking-wider text-white transition-colors hover:bg-[#059669] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
              <span>{t.nav.categoriesBtn}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute start-0 top-[calc(100%+8px)] z-50 w-[min(92vw,540px)] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-[0_24px_60px_rgba(15,23,42,0.14)]"
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {CATEGORY_CAROUSEL.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onSelectFilter(cat.id);
                          setMegaOpen(false);
                          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-center transition-all hover:border-[#10B981] hover:bg-[#ECFDF5] cursor-pointer"
                      >
                        <div className="h-14 w-14 overflow-hidden rounded-lg bg-white p-1 border border-[#E2E8F0]">
                          <img
                            src={cat.image}
                            alt={t.carouselCategories[cat.id]}
                            className="h-full w-full object-contain transition-transform group-hover:scale-110"
                          />
                        </div>
                        <span className="mt-2 text-xs font-semibold text-[#0F172A]">
                          {t.carouselCategories[cat.id]}
                        </span>
                        <span className="text-[10px] text-[#64748B] tabular-nums">
                          {getCountForFilter(cat.id)} {t.carousel.itemsLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectFilter('all');
                      setMegaOpen(false);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-2.5 flex w-full items-center justify-center rounded-xl bg-[#0F172A] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
                  >
                    {t.nav.viewAllGear} ({products.length})
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Navigation Links */}
          <nav className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                onSelectFilter('bundles');
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                activeFilter === 'bundles'
                  ? 'bg-[#10B981] text-white'
                  : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#34D399]" />
              <span>{t.nav.bundlesDeals}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectFilter('new');
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeFilter === 'new'
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'text-[#0F172A] hover:bg-[#F5F7FA]'
              }`}
            >
              <span>{t.nav.newArrivals}</span>
              <span className="rounded bg-[#EF4444] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white">
                {t.nav.newBadge}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectFilter('desk-bundles');
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeFilter === 'desk-bundles'
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'text-[#475569] hover:bg-[#F5F7FA] hover:text-[#0F172A]'
              }`}
            >
              {t.nav.setupPacks}
            </button>

            <button
              type="button"
              onClick={onOpenHelp}
              className="ms-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:bg-[#F5F7FA] hover:text-[#0F172A] cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{t.nav.trackHelp}</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
