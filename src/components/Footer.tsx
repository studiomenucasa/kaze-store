import React from 'react';
import { Link } from 'react-router-dom';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { useLanguage } from '../context/LanguageContext';
import type { Category, Locale } from '../types';
import { KazeLogo } from './KazeLogo';

const CATEGORIES: Category[] = ['keyboards', 'cooling', 'audio', 'mousepads', 'bundles'];
const LANGUAGES: { code: Locale; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'ar', name: 'العربية' },
];

interface FooterProps {
  onSelectFilter: (filter: Category) => void;
  onOpenHelp: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectFilter, onOpenHelp }) => {
  const { locale, setLocale, t } = useLanguage();
  const item = 'py-1.5 text-start text-sm text-ice transition-colors hover:text-white';

  return (
    <footer className="bg-ink text-mist">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 md:grid-cols-[2fr_1fr_1.4fr_1fr] lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <KazeLogo inverted />
          <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-ice">{t.footer.statement}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">{t.footer.categories}</h2>
          <ul className="mt-2">
            {CATEGORIES.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => onSelectFilter(id)} className={item}>
                  {t.categories[id]}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="order-last col-span-2 md:order-none md:col-span-1">
          <h2 className="text-sm font-semibold">{t.footer.support}</h2>
          <p className="mt-3 max-w-[36ch] text-sm leading-relaxed text-ice">{t.footer.supportBody}</p>
          <button type="button" onClick={onOpenHelp} className={`${item} mt-1 underline underline-offset-4`}>
            {t.footer.help}
          </button>
        </div>
        <div>
          <h2 className="text-sm font-semibold">{t.footer.language}</h2>
          <ul className="mt-2">
            {LANGUAGES.map(({ code, name }) => (
              <li key={code}>
                <button
                  type="button"
                  lang={code}
                  onClick={() => setLocale(code)}
                  aria-pressed={locale === code}
                  className={`${item} ${locale === code ? 'font-semibold text-white' : ''}`}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-5 text-[13px] text-ice lg:px-8">
          <span>{t.footer.rights}</span>
          {ENABLE_HOLIDAY_EDITION && <span>{t.footer.season}</span>}
          <Link to="/admin" className="ms-auto hover:text-white">
            {t.footer.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
};
