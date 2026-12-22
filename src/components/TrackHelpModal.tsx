import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PackageCheck, PhoneCall, ShieldCheck, Truck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface TrackHelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const TrackHelpModal: React.FC<TrackHelpModalProps> = ({ open, onClose }) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const icons = [PackageCheck, PhoneCall, Truck];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={t.help.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.help.deliveryBadge}
                </span>
                <h2 className="mt-2.5 text-xl font-bold text-[#0F172A]">{t.help.title}</h2>
                <p className="mt-1 text-sm text-[#64748B]">{t.help.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.nav.close}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] text-[#64748B] hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {t.help.steps.map((step, idx) => {
                const Icon = icons[idx] ?? PackageCheck;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#10B981]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{step.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">{step.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 h-10 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white transition-colors hover:bg-[#059669] cursor-pointer"
            >
              {t.help.close}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
