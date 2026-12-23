import React, { useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CITIES, OTHER_CITY } from '../data/cities';
import { useDismiss } from '../hooks/useDismiss';
import { normalize } from '../lib/search';

interface CityFieldProps {
  id: string;
  value: string;
  onChange: (cityId: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

/** Type to filter (in any of the three languages) or open the list and pick. */
export const CityField: React.FC<CityFieldProps> = ({ id, value, onChange, invalid, describedBy }) => {
  const { locale, t } = useLanguage();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);

  const close = () => {
    setOpen(false);
    setTyped(null);
  };
  useDismiss(rootRef, open, close);

  const selected =
    value === OTHER_CITY ? t.cart.form.otherCity : (CITIES.find((c) => c.id === value)?.label[locale] ?? '');

  const needle = normalize(typed ?? '');
  const options = [
    ...CITIES.filter((c) => !needle || Object.values(c.label).some((name) => normalize(name).includes(needle))).map(
      (c) => ({ id: c.id, label: c.label[locale] })
    ),
    { id: OTHER_CITY, label: t.cart.form.otherCity },
  ];

  const pick = (cityId: string) => {
    onChange(cityId);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setCursor((c) => (c + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const option = options[Math.min(cursor, options.length - 1)];
      if (option) pick(option.id);
    } else if (e.key === 'Escape' && open) {
      // Close the list, not the whole drawer.
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      close();
    } else if (e.key === 'Tab') {
      close();
    }
  };

  return (
    <div ref={rootRef} className="relative" data-vaul-no-drag>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        aria-activedescendant={open ? `${listId}-${cursor}` : undefined}
        autoComplete="off"
        placeholder={t.cart.form.cityPlaceholder}
        value={typed ?? selected}
        onFocus={(e) => {
          setOpen(true);
          setCursor(0);
          e.target.select();
        }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setTyped(e.target.value);
          setCursor(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        className="field h-12 ps-3.5 pe-10"
      />
      <ChevronDown aria-hidden className="pointer-events-none absolute end-3.5 top-4 h-4 w-4 text-muted" />
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+6px)] z-20 max-h-56 overflow-y-auto overscroll-contain rounded-field border border-line bg-surface p-1.5 shadow-pop"
        >
          {options.length === 1 && <li className="px-3 py-2 text-[13px] text-muted">{t.cart.form.cityNoMatch}</li>}
          {options.map((option, i) => (
            <li
              key={option.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={option.id === value}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(option.id)}
              onPointerMove={() => setCursor(i)}
              className={`flex h-10 items-center justify-between rounded-[8px] px-3 text-sm ${i === cursor ? 'bg-mist' : ''}`}
            >
              {option.label}
              {option.id === value && <Check className="h-4 w-4 text-action" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
