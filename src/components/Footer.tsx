import React from 'react';
import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import type { CategoryFilter } from '../types';
import { KazeLogo } from './KazeLogo';

interface FooterProps {
  onSelectFilter?: (filter: CategoryFilter) => void;
}

const FOOTER_CATS: CategoryFilter[] = ['keyboards', 'cooling', 'audio', 'mousepads', 'bundles'];

export const Footer: React.FC<FooterProps> = ({ onSelectFilter }) => {
  const { locale, setLocale, t } = useLanguage();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <KazeLogo />
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-[#64748B]">
              {t.footer.statement}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F172A]">
              {t.footer.categoriesTitle}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              {FOOTER_CATS.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectFilter?.(cat);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="transition-colors hover:text-[#10B981] cursor-pointer"
                  >
                    {cat === 'keyboards' ||
                    cat === 'cooling' ||
                    cat === 'audio' ||
                    cat === 'mousepads' ||
                    cat === 'bundles'
                      ? t.categories[cat]
                      : cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F172A]">
              {t.footer.supportTitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B]">{t.footer.deliveryNote}</p>
            <div className="mt-4 flex items-center gap-2" dir="ltr">
              {(['en', 'fr', 'ar'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-lg border px-3 py-1 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                    locale === code
                      ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                      : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#64748B]">{t.footer.rights}</p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#10B981] hover:text-[#059669]"
          >
            <Lock className="h-3 w-3" />
            <span>{t.footer.adminPortal}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
