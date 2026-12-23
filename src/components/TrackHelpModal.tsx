import React from 'react';
import { Banknote, Hash, PhoneCall } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Sheet } from './Sheet';

const ICONS = [Hash, PhoneCall, Banknote];

export const TrackHelpModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { t } = useLanguage();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t.help.title}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-12 w-full rounded-field bg-action text-[15px] font-semibold text-white hover:bg-action-deep"
        >
          {t.help.close}
        </button>
      }
    >
      <div className="p-4 md:p-6">
        <p className="text-[15px] leading-relaxed text-muted">{t.help.subtitle}</p>
        <ol className="mt-6 space-y-6">
          {t.help.steps.map((step, i) => {
            const Icon = ICONS[i] ?? Hash;
            return (
              <li key={step.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-field bg-mist text-pine">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-bold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Sheet>
  );
};
