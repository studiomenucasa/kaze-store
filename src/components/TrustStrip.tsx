import React from 'react';
import { Banknote, PackageCheck, PhoneCall, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const ICONS = [Banknote, Truck, PackageCheck, PhoneCall];

export const TrustStrip: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section className="border-y border-line bg-surface">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-7 lg:grid-cols-4 lg:px-8">
        {t.trust.map((item, i) => {
          const Icon = ICONS[i] ?? Truck;
          return (
            <li key={item.title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-pine" strokeWidth={1.75} aria-hidden />
              <p className="text-sm leading-snug">
                <span className="font-semibold">{item.title}</span>
                <span className="mt-0.5 block text-[13px] text-muted">{item.body}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
