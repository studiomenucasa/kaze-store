import React, { useRef, useState } from 'react';
import * as m from 'framer-motion/m';
import {
  Boxes,
  Fan,
  Headphones,
  Keyboard,
  LayoutGrid,
  Menu,
  RectangleHorizontal,
  ShoppingCart,
  Snowflake,
  type LucideIcon,
} from 'lucide-react';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { useCart, useCartActions } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { useSnow } from '../context/SnowContext';
import { useDismiss } from '../hooks/useDismiss';
import { formatTotal } from '../lib/format';
import { inFilter } from '../lib/search';
import type { Category, CategoryFilter, Locale } from '../types';
import { AnimatedTotal } from './AnimatedTotal';
import { KazeLogo } from './KazeLogo';
import { SearchBar } from './SearchBar';
import { PineSprig } from './SeasonArt';

const LOCALES: { code: Locale; short: string; name: string }[] = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'fr', short: 'FR', name: 'Français' },
  { code: 'ar', short: 'AR', name: 'العربية' },
];

const MENU: { id: Category; Icon: LucideIcon }[] = [
  { id: 'all', Icon: LayoutGrid },
  { id: 'keyboards', Icon: Keyboard },
  { id: 'cooling', Icon: Fan },
  { id: 'audio', Icon: Headphones },
  { id: 'mousepads', Icon: RectangleHorizontal },
  { id: 'bundles', Icon: Boxes },
];

interface NavbarProps {
  activeFilter: CategoryFilter;
  query: string;
  onQueryChange: (query: string) => void;
  onSelectFilter: (filter: CategoryFilter) => void;
  onOpenProduct: (productId: string, variantId: string) => void;
  onOpenHelp: () => void;
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeFilter,
  query,
  onQueryChange,
  onSelectFilter,
  onOpenProduct,
  onOpenHelp,
  onReset,
}) => {
  const { t } = useLanguage();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 md:h-[68px] md:flex-nowrap md:gap-x-6 md:py-0 lg:px-8">
          <button type="button" onClick={onReset} aria-label={t.nav.home} className="shrink-0 rounded-lg">
            <KazeLogo />
          </button>
          <div className="order-last w-full md:order-none md:mx-auto md:max-w-2xl md:flex-1">
            <SearchBar
              query={query}
              onQueryChange={onQueryChange}
              onSubmitCategory={onSelectFilter}
              onOpenProduct={onOpenProduct}
            />
          </div>
          <div className="ms-auto flex shrink-0 items-center gap-1.5 md:ms-0 md:gap-2">
            <LanguageSwitcher />
            {ENABLE_HOLIDAY_EDITION && <SnowToggle />}
            <CartButton />
          </div>
        </div>
        <div className="hidden border-t border-line/70 md:block">
          <SubNav activeFilter={activeFilter} onSelectFilter={onSelectFilter} onOpenHelp={onOpenHelp} />
        </div>
      </header>
      {/* Phones: this row scrolls away, so the sticky part stays short. */}
      <div className="relative z-30 border-b border-line bg-surface md:hidden">
        <SubNav activeFilter={activeFilter} onSelectFilter={onSelectFilter} onOpenHelp={onOpenHelp} />
      </div>
    </>
  );
};

const LanguageSwitcher: React.FC = () => {
  const { locale, setLocale, t } = useLanguage();
  return (
    <div role="group" aria-label={t.nav.language} dir="ltr" className="flex rounded-[10px] bg-mist p-[3px]">
      {LOCALES.map(({ code, short, name }) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          aria-label={name}
          className={`h-8 rounded-[8px] px-2 text-xs font-semibold transition-colors md:px-2.5 ${
            locale === code ? 'bg-ink text-white' : 'text-muted hover:text-ink'
          }`}
        >
          {short}
        </button>
      ))}
    </div>
  );
};

const SnowToggle: React.FC = () => {
  const { t } = useLanguage();
  const { snowing, toggle } = useSnow();
  const label = snowing ? t.nav.snowOff : t.nav.snowOn;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={snowing}
      aria-label={label}
      title={label}
      className={`grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] transition-colors ${
        snowing ? 'bg-action/10 text-action-deep' : 'bg-mist text-muted hover:text-ink'
      }`}
    >
      <Snowflake className={`h-[18px] w-[18px] transition-transform duration-300 ${snowing ? 'rotate-60' : ''}`} />
    </button>
  );
};

const CartButton: React.FC = () => {
  const { locale, t } = useLanguage();
  const { totalItems, subtotalMad } = useCart();
  const { openDrawer } = useCartActions();
  const colon = locale === 'fr' ? ' :' : ':';
  return (
    <button
      type="button"
      onClick={() => openDrawer('cart')}
      aria-label={`${t.nav.cart}${colon} ${formatTotal(subtotalMad, locale)} (${totalItems})`}
      className="flex h-[38px] items-stretch rounded-[10px] border border-line bg-surface transition-colors hover:border-ice md:h-11 md:rounded-field"
    >
      <span className="relative grid w-10 place-items-center rounded-[9px] bg-ink text-white md:w-11 md:rounded-s-[11px] md:rounded-e-none">
        <ShoppingCart className="h-[18px] w-[18px]" aria-hidden />
        {totalItems > 0 && (
          <m.span
            key={totalItems}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-surface bg-action px-1 text-[11px] leading-none font-bold text-white tabular-nums"
          >
            {totalItems}
          </m.span>
        )}
      </span>
      <span className="hidden items-center gap-1.5 px-3.5 text-sm md:flex">
        <span className="hidden text-muted lg:inline">
          {t.nav.cart}
          {colon}
        </span>
        <AnimatedTotal value={subtotalMad} />
      </span>
    </button>
  );
};

interface SubNavProps {
  activeFilter: CategoryFilter;
  onSelectFilter: (filter: CategoryFilter) => void;
  onOpenHelp: () => void;
}

const SubNav: React.FC<SubNavProps> = ({ activeFilter, onSelectFilter, onOpenHelp }) => {
  const { t } = useLanguage();
  const { products } = useCatalog();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismiss(menuRef, open, () => setOpen(false));

  const link = (id: CategoryFilter) =>
    `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-colors ${
      activeFilter === id ? 'bg-action/10 text-action-deep' : 'text-ink hover:bg-mist'
    }`;

  return (
    <div className="mx-auto flex h-12 max-w-7xl items-center gap-2 px-4 lg:px-8">
      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-ink px-3 text-xs font-bold text-white transition-colors hover:bg-pine"
        >
          {t.nav.categoriesBtn}
          <Menu className="h-4 w-4" aria-hidden />
        </button>
        {open && (
          <div
            role="menu"
            className="absolute start-0 top-[calc(100%+8px)] z-50 grid w-[min(calc(100vw-32px),440px)] grid-cols-2 gap-1 rounded-card border border-line bg-surface p-2 shadow-pop"
          >
            {MENU.map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSelectFilter(id);
                }}
                className={`flex items-center gap-3 rounded-[10px] p-2.5 text-start transition-colors hover:bg-mist ${
                  activeFilter === id ? 'bg-mist' : ''
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-mist text-pine">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.categories[id]}</span>
                  <span className="block text-xs text-muted tabular-nums">
                    {t.carousel.items(products.filter((p) => inFilter(p, id)).length)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => onSelectFilter('bundles')}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-evergreen px-3.5 text-[13px] font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-90"
        >
          {ENABLE_HOLIDAY_EDITION && <PineSprig className="h-3.5 w-3.5 text-gold" />}
          {t.nav.bundles}
        </button>
        <button type="button" onClick={() => onSelectFilter('new')} className={link('new')}>
          {t.nav.newArrivals}
          <span className="rounded-[5px] bg-berry px-1.5 py-px text-[10px] font-bold text-white">
            {t.nav.newBadge}
          </span>
        </button>
        <button type="button" onClick={() => onSelectFilter('setups')} className={link('setups')}>
          {t.nav.setupPacks}
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[13px] font-semibold whitespace-nowrap text-muted hover:bg-mist hover:text-ink md:ms-auto"
        >
          {t.nav.help}
        </button>
      </nav>
    </div>
  );
};
