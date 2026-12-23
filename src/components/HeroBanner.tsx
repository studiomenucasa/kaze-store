import React, { useEffect, useState } from 'react';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { useCatalog } from '../context/CatalogContext';
import { useLanguage } from '../context/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { formatPrice, savingsOf } from '../lib/format';
import type { CategoryFilter } from '../types';
import { FrostCorner, PineSprig } from './SeasonArt';

const ROTATE_MS = 7000;

type SlideKey = 'desk' | 'mobile' | 'pro';

const SLIDES: { key: SlideKey; productId: string; action: CategoryFilter | 'open' }[] = [
  { key: 'desk', productId: 'desk-setup-bundle', action: 'bundles' },
  { key: 'mobile', productId: 'all-in-one-mobile-gaming-pack', action: 'open' },
  { key: 'pro', productId: 'magnetic-phone-cooler-pro', action: 'cooling' },
];

interface HeroBannerProps {
  onSelectFilter: (filter: CategoryFilter) => void;
  onOpenProduct: (productId: string, variantId: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onSelectFilter, onOpenProduct }) => {
  const { locale, t } = useLanguage();
  const { products } = useCatalog();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  // The other slides' pictures wait until the first one had its turn.
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setWarm(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (reduced || held) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % SLIDES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [reduced, held, index]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.hero.label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="mx-auto max-w-7xl px-4 pt-4 lg:px-8"
    >
      <div className="fluted h-[360px] rounded-[20px] md:h-[276px]">
        {ENABLE_HOLIDAY_EDITION && (
          <FrostCorner className="end-0 top-0 z-[2] h-24 w-24 -scale-x-100 text-ink/15 md:h-32 md:w-32 md:text-white/35 rtl:scale-x-100" />
        )}

        {SLIDES.map(({ key, productId, action }, i) => {
          const active = i === index;
          const copy = t.hero.slides[key];
          const product = products.find((p) => p.id === productId);
          if (!product) return null;
          // Both figures come from the same, cheapest variant.
          const cheapest = product.variants.reduce((a, b) => (b.priceMad < a.priceMad ? b : a));
          const saving = savingsOf(cheapest);
          const showArt = active || warm || i === 0;

          return (
            <div
              key={key}
              role="group"
              aria-roledescription="slide"
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${active ? 'opacity-100' : 'opacity-0'}`}
            >
              {showArt && (
                <>
                  {/* The product seen through the ribbed glass… */}
                  <img
                    src={`/hero/hero-${key}-flute.webp`}
                    alt=""
                    aria-hidden
                    decoding="async"
                    className="absolute -end-6 bottom-0 z-0 h-[250px] w-[112%] max-w-none object-cover opacity-45 md:end-[4%] md:-bottom-[8%] md:h-[118%] md:w-auto md:opacity-50"
                  />
                  {/* …and in front of it. */}
                  <img
                    src={`/hero/hero-${key}.webp`}
                    srcSet={`/hero/hero-${key}-560.webp 560w, /hero/hero-${key}.webp 1000w`}
                    sizes="(max-width: 767px) 330px, 500px"
                    alt={product.name[locale]}
                    width={1000}
                    height={640}
                    decoding="async"
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    className={`absolute end-1/2 bottom-1 z-[3] h-[190px] w-auto translate-x-1/2 transition-transform duration-1000 ease-out md:end-4 md:bottom-auto md:top-1/2 md:h-[272px] md:-translate-y-1/2 lg:end-10 rtl:-translate-x-1/2 md:translate-x-0 md:rtl:translate-x-0`}
                  />
                </>
              )}

              <div className="relative z-[4] flex flex-col items-start p-5 md:h-full md:w-[47%] md:justify-center md:pt-0 md:pb-5 md:ps-10 md:pe-0">
                <p className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                  {saving > 0 && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${
                        ENABLE_HOLIDAY_EDITION ? 'bg-evergreen' : 'bg-pine'
                      }`}
                    >
                      {ENABLE_HOLIDAY_EDITION && <PineSprig className="h-3 w-3 text-gold" />}
                      {t.hero.save(formatPrice(saving, locale))}
                    </span>
                  )}
                  <span className="font-medium text-ink/80 tabular-nums">{t.hero.from(formatPrice(cheapest.priceMad, locale))}</span>
                </p>
                <h2 className="text-[26px] leading-[1.1] font-bold md:text-[34px] lg:text-[38px] rtl:leading-[1.35]">
                  {copy.title}
                </h2>
                <p className="mt-2 hidden max-w-[40ch] text-[15px] leading-relaxed text-ink/80 md:block">
                  {copy.body}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    action === 'open' ? onOpenProduct(product.id, product.variants[0].id) : onSelectFilter(action)
                  }
                  className={`mt-3.5 inline-flex h-11 items-center rounded-field bg-action px-5 text-sm font-semibold text-white transition-colors hover:bg-action-deep md:mt-5 ${
                    key === 'desk' && active ? 'cta-shimmer' : ''
                  }`}
                >
                  {copy.cta}
                </button>
              </div>
            </div>
          );
        })}

        <div className="absolute bottom-0 start-3 z-[6] flex md:start-8 md:bottom-2">
          {SLIDES.map(({ key }, i) => (
            <button
              key={key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t.hero.goTo(i + 1)}
              aria-current={i === index}
              className="grid h-9 w-7 place-items-center"
            >
              <span
                className={`h-1.5 w-5 rounded-full transition-colors ${
                  i === index ? 'bg-action' : 'bg-white/45 md:bg-ink/20'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
