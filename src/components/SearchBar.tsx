import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import { useDismiss } from '../hooks/useDismiss';
import { formatPrice } from '../lib/format';
import { inFilter, matchProduct } from '../lib/search';
import type { Category } from '../types';
import { ProductImage } from './ProductImage';
import { Swatch } from './Swatch';

const CATEGORIES: Category[] = ['all', 'keyboards', 'cooling', 'audio', 'mousepads', 'bundles'];
const DEBOUNCE_MS = 150;

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onSubmitCategory: (category: Category) => void;
  onOpenProduct: (productId: string, variantId: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  onSubmitCategory,
  onOpenProduct,
}) => {
  const { locale, t } = useLanguage();
  const { products } = useCatalog();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [text, setText] = useState(query);
  const [category, setCategory] = useState<Category>('all');
  const [panel, setPanel] = useState<'results' | 'categories' | null>(null);
  const [cursor, setCursor] = useState(-1);

  useDismiss(rootRef, panel !== null, () => setPanel(null));

  // Typing → page, after a short pause.
  useEffect(() => {
    if (text === query) return;
    const timer = window.setTimeout(() => onQueryChange(text), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
    // `query` is left out on purpose: page → input is handled just below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, onQueryChange]);

  // Page → input, e.g. "Reset filters" or the logo.
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setText(query);
  }

  // "/" jumps to search from anywhere outside a field or an open panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return products
      .filter((p) => inFilter(p, category))
      .flatMap((product) => {
        const variant = matchProduct(product, query);
        return variant ? [{ product, variant }] : [];
      })
      .slice(0, 6);
  }, [products, query, category]);

  const showResults = panel === 'results' && query.trim().length > 0;

  const open = (index: number) => {
    const hit = results[index];
    if (!hit) return;
    setPanel(null);
    inputRef.current?.blur();
    onOpenProduct(hit.product.id, hit.variant.id);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showResults && cursor >= 0) {
      open(cursor);
      return;
    }
    onQueryChange(text);
    onSubmitCategory(category);
    setPanel(null);
    inputRef.current?.blur();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (!showResults || results.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setCursor((c) => (c + step + results.length) % results.length);
    }
  };

  const categoryLabel = category === 'all' ? t.nav.allCategories : t.categories[category];

  return (
    <form ref={rootRef} role="search" onSubmit={submit} className="relative w-full">
      <div className="flex h-11 items-stretch rounded-field border border-line bg-surface transition-shadow focus-within:border-action focus-within:shadow-[0_0_0_3px_rgb(2_132_199/0.14)]">
        <button
          type="button"
          onClick={() => setPanel(panel === 'categories' ? null : 'categories')}
          aria-expanded={panel === 'categories'}
          aria-haspopup="listbox"
          className="hidden shrink-0 items-center gap-1.5 rounded-s-[11px] border-e border-line bg-mist/60 px-3.5 text-[13px] font-semibold hover:bg-mist lg:inline-flex"
        >
          <span className="max-w-[130px] truncate">{categoryLabel}</span>
          <ChevronDown
            aria-hidden
            className={`h-3.5 w-3.5 text-muted transition-transform ${panel === 'categories' ? 'rotate-180' : ''}`}
          />
        </button>

        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          role="combobox"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-activedescendant={showResults && cursor >= 0 ? `${listId}-${cursor}` : undefined}
          aria-label={t.nav.searchPlaceholder}
          placeholder={t.nav.searchPlaceholder}
          autoComplete="off"
          enterKeyHint="search"
          value={text}
          onFocus={() => setPanel('results')}
          onKeyDown={onInputKey}
          onChange={(e) => {
            setText(e.target.value);
            setCursor(-1);
            setPanel('results');
          }}
          className="min-w-0 flex-1 bg-transparent px-3.5 text-base text-ink outline-none placeholder:text-[#7b909b] md:text-sm"
        />

        {text ? (
          <button
            type="button"
            onClick={() => {
              setText('');
              onQueryChange('');
              inputRef.current?.focus();
            }}
            aria-label={t.nav.clearSearch}
            className="grid w-9 shrink-0 place-items-center text-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <kbd
            aria-hidden
            className="my-auto me-2 hidden h-6 min-w-6 place-items-center rounded-md border border-line px-1.5 font-sans text-xs text-muted lg:grid"
          >
            /
          </kbd>
        )}

        <button
          type="submit"
          aria-label={t.nav.searchButton}
          className="-my-px -me-px grid w-12 shrink-0 place-items-center rounded-e-field bg-action text-white transition-colors hover:bg-action-deep"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>
      </div>

      {panel === 'categories' && (
        <ul
          role="listbox"
          aria-label={t.nav.allCategories}
          className="absolute start-0 top-[calc(100%+6px)] z-50 w-60 rounded-[14px] border border-line bg-surface p-1.5 shadow-pop"
        >
          {CATEGORIES.map((id) => (
            <li key={id} role="option" aria-selected={id === category}>
              <button
                type="button"
                onClick={() => {
                  setCategory(id);
                  setPanel(null);
                  inputRef.current?.focus();
                }}
                className="flex h-10 w-full items-center justify-between rounded-[9px] px-3 text-start text-sm font-medium hover:bg-mist"
              >
                {id === 'all' ? t.nav.allCategories : t.categories[id]}
                {id === category && <Check className="h-4 w-4 text-action" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showResults && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-[14px] border border-line bg-surface shadow-pop">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted">
              {t.nav.searchNoResults} <bdi className="font-semibold text-ink">“{query}”</bdi>
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label={t.nav.searchButton} className="max-h-[60vh] overflow-y-auto p-1.5">
              {results.map(({ product, variant }, i) => (
                <li
                  key={product.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === cursor}
                  onClick={() => open(i)}
                  onPointerMove={() => setCursor(i)}
                  className={`flex items-center gap-3 rounded-[10px] p-2 ${i === cursor ? 'bg-mist' : ''}`}
                >
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface p-1">
                    <ProductImage src={variant.gallery[0].src} alt="" sizes="56px" eager />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{product.name[locale]}</span>
                    <span className="mt-1 flex items-center gap-1.5">
                      {product.variants.map((v) => (
                        <Swatch
                          key={v.id}
                          colors={v.swatchColors}
                          className={`h-3.5 w-3.5 ${v.id === variant.id ? 'outline-2 outline-offset-1 outline-action' : ''}`}
                        />
                      ))}
                      <span className="ms-1 truncate text-xs text-muted">{variant.label[locale]}</span>
                    </span>
                  </span>
                  <bdi className="shrink-0 font-display text-sm font-bold tabular-nums">
                    {formatPrice(variant.priceMad, locale)}
                  </bdi>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
};
