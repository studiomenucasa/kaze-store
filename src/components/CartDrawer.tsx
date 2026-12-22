import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { MOROCCAN_CITIES } from '../i18n/translations';
import { createOrder } from '../lib/ordersService';
import { isSupabaseConfigured, SupabaseNotConfiguredError } from '../lib/supabase';

interface FormState {
  fullName: string;
  phone: string;
  city: string;
  customCity: string;
  address: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  phone: '',
  city: 'Casablanca',
  customCity: '',
  address: '',
};

export const CartDrawer: React.FC = () => {
  const {
    items,
    isOpen,
    view,
    lastOrder,
    subtotalMad,
    closeDrawer,
    setView,
    updateQty,
    removeItem,
    completeOrder,
  } = useCart();
  const { locale, t, isRTL } = useLanguage();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeDrawer]);

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.fullName.trim().length < 2) {
      setFormError(t.cart.form.errors.nameRequired);
      return;
    }

    const cleanedPhone = form.phone.replace(/[\s\-().]/g, '');
    if (!/^(?:\+?212|0)[5-7]\d{8}$/.test(cleanedPhone)) {
      setFormError(t.cart.form.errors.phoneInvalid);
      return;
    }

    const resolvedCity = form.city === 'Other' ? form.customCity.trim() : form.city.trim();
    if (!resolvedCity) {
      setFormError(t.cart.form.errors.cityRequired);
      return;
    }

    if (form.address.trim().length < 5) {
      setFormError(t.cart.form.errors.addressRequired);
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: form.fullName,
        phone: form.phone,
        city: resolvedCity,
        address: form.address,
        paymentMethod: 'COD',
        items,
        totalMad: subtotalMad,
        locale,
      });
      setForm(INITIAL_FORM);
      completeOrder(order);
    } catch (err) {
      if (err instanceof SupabaseNotConfiguredError) {
        setFormError(t.cart.form.errors.supabaseNotConfigured);
      } else if (err instanceof Error && err.message) {
        setFormError(`${t.cart.form.errors.submitFailed} (${err.message})`);
      } else {
        setFormError(t.cart.form.errors.submitFailed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyOrderId = async () => {
    if (!lastOrder) return;
    try {
      await navigator.clipboard.writeText(lastOrder.orderNumber);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard fallback
    }
  };

  const headerTitle =
    view === 'cart'
      ? t.cart.title
      : view === 'checkout'
        ? t.cart.checkoutTitle
        : t.cart.confirmationTitle;

  const slideOffset = isRTL ? '-100%' : '100%';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeDrawer}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={headerTitle}
        >
          <motion.aside
            initial={{ x: slideOffset }}
            animate={{ x: 0 }}
            exit={{ x: slideOffset }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-y-0 end-0 flex h-full w-full max-w-[440px] flex-col border-s border-[#E2E8F0] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-5">
              <div className="flex items-center gap-2.5">
                {view === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setView('cart');
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] text-[#64748B] hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
                    aria-label={t.cart.backToCart}
                  >
                    <ArrowLeft className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
                  </button>
                )}
                <h2 className="text-base font-bold text-[#0F172A]">{headerTitle}</h2>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] text-[#64748B] hover:border-[#10B981] hover:text-[#10B981] cursor-pointer"
                aria-label={t.nav.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <AnimatePresence mode="wait">
                {view === 'cart' && (
                  <motion.div
                    key="cart-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.18 }}
                    className="h-full"
                  >
                    {items.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#94A3B8]">
                          <ShoppingBag className="h-7 w-7" />
                        </div>
                        <h3 className="text-lg font-bold text-[#0F172A]">{t.cart.emptyTitle}</h3>
                        <p className="mt-2 max-w-[260px] text-sm text-[#64748B]">
                          {t.cart.emptySubtitle}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            closeDrawer();
                            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="mt-6 rounded-xl bg-[#10B981] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#059669] cursor-pointer"
                        >
                          {t.cart.browseGear}
                        </button>
                      </div>
                    ) : (
                      <ul className="space-y-3">
                        {items.map((item) => (
                          <li
                            key={item.key}
                            className="flex gap-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                          >
                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-1.5">
                              <img
                                src={item.image}
                                alt={item.name[locale]}
                                className="h-full w-full object-contain"
                              />
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col">
                              <div className="flex items-start justify-between gap-2">
                                <p className="line-clamp-1 text-sm font-bold text-[#0F172A]">
                                  {item.name[locale]}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.key)}
                                  className="shrink-0 text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                                  aria-label={t.cart.remove}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                                {item.swatchColors && (
                                  <span
                                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-[#CBD5E1]"
                                    style={{
                                      background: `linear-gradient(135deg, ${item.swatchColors[0]} 50%, ${item.swatchColors[1]} 50%)`,
                                    }}
                                  />
                                )}
                                <span className="truncate">{item.variantLabel[locale]}</span>
                              </p>

                              <div className="mt-auto flex items-center justify-between pt-2">
                                <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white p-0.5">
                                  <button
                                    type="button"
                                    onClick={() => updateQty(item.key, item.quantity - 1)}
                                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                                    aria-label="Decrease"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="min-w-[24px] text-center text-xs font-bold text-[#0F172A] tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQty(item.key, item.quantity + 1)}
                                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                                    aria-label="Increase"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                                  {item.unitPriceMad * item.quantity} {t.brand.currency}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}

                {view === 'checkout' && (
                  <motion.form
                    id="kaze-checkout-form"
                    key="checkout-view"
                    onSubmit={validateAndSubmit}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                    noValidate
                  >
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-1.5">
                      {items.map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="truncate text-[#64748B]">
                            <span className="font-bold text-[#0F172A] tabular-nums">
                              {item.quantity}×
                            </span>{' '}
                            {item.name[locale]} ({item.variantLabel[locale]})
                          </span>
                          <span className="shrink-0 font-bold text-[#0F172A] tabular-nums">
                            {item.unitPriceMad * item.quantity} {t.brand.currency}
                          </span>
                        </div>
                      ))}
                    </div>

                    {!isSupabaseConfigured && (
                      <div
                        className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800"
                        role="status"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <span>{t.cart.form.errors.supabaseNotConfigured}</span>
                      </div>
                    )}

                    <AnimatePresence>
                      {formError && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                          role="alert"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                          <span>{formError}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div>
                      <label htmlFor="kaze-full-name" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                        {t.cart.form.fullName}
                      </label>
                      <input
                        id="kaze-full-name"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                        placeholder={t.cart.form.fullNamePlaceholder}
                        className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15"
                      />
                    </div>

                    <div>
                      <label htmlFor="kaze-phone" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                        {t.cart.form.phone}
                      </label>
                      <input
                        id="kaze-phone"
                        type="tel"
                        required
                        dir="ltr"
                        value={form.phone}
                        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder={t.cart.form.phonePlaceholder}
                        className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15 tabular-nums"
                      />
                    </div>

                    <div>
                      <label htmlFor="kaze-city" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                        {t.cart.form.city}
                      </label>
                      <select
                        id="kaze-city"
                        value={form.city}
                        onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                        className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15"
                      >
                        {MOROCCAN_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>

                      {form.city === 'Other' && (
                        <input
                          type="text"
                          value={form.customCity}
                          onChange={(e) => setForm((f) => ({ ...f, customCity: e.target.value }))}
                          placeholder={t.cart.form.customCityPlaceholder}
                          className="mt-2 h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none"
                        />
                      )}
                    </div>

                    <div>
                      <label htmlFor="kaze-address" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                        {t.cart.form.address}
                      </label>
                      <textarea
                        id="kaze-address"
                        required
                        rows={3}
                        value={form.address}
                        onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                        placeholder={t.cart.form.addressPlaceholder}
                        className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15"
                      />
                    </div>

                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-[#0F172A]">
                        {t.cart.form.paymentMethod}
                      </p>
                      <div className="flex items-start gap-3 rounded-xl border border-[#10B981] bg-[#ECFDF5] p-3.5">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10B981] text-white">
                          <Banknote className="h-4 w-4" />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[#0F172A]">{t.cart.form.codTitle}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                            {t.cart.form.codDesc}
                          </p>
                        </div>
                        <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </motion.form>
                )}

                {view === 'confirmation' && lastOrder && (
                  <motion.div
                    key="confirmation-view"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col items-center py-4 text-center"
                  >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#10B981]">
                      <CheckCircle2 className="h-9 w-9" />
                    </div>
                    <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#059669]">
                      {t.cart.confirmation.eyebrow}
                    </p>
                    <h3 className="mt-1.5 text-2xl font-bold text-[#0F172A]">
                      {t.cart.confirmation.headline}
                    </h3>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#64748B]">
                      {t.cart.confirmation.message}
                    </p>

                    <div className="mt-5 flex w-full items-center justify-between rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
                      <div className="text-start">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#059669]">
                          {t.cart.confirmation.orderIdLabel}
                        </p>
                        <p
                          className="mt-0.5 font-['Space_Grotesk'] text-lg font-bold tracking-wider text-[#0F172A] tabular-nums"
                          dir="ltr"
                        >
                          {lastOrder.orderNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyOrderId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#10B981] cursor-pointer"
                      >
                        {copiedId ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#10B981]" />
                            <span>{t.cart.confirmation.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{t.cart.confirmation.copyId}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-4 w-full rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-start">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
                        {t.cart.confirmation.summary}
                      </p>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#64748B]">{t.cart.confirmation.customerLabel}</dt>
                          <dd className="font-semibold text-[#0F172A]">{lastOrder.customerName}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#64748B]">{t.cart.confirmation.phoneLabel}</dt>
                          <dd className="font-semibold text-[#0F172A] tabular-nums" dir="ltr">
                            {lastOrder.phone}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#64748B]">{t.cart.confirmation.locationLabel}</dt>
                          <dd className="text-end font-semibold text-[#0F172A]">
                            {lastOrder.city} — {lastOrder.address}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#64748B]">{t.cart.confirmation.paymentLabel}</dt>
                          <dd className="font-bold text-[#059669]">
                            {t.cart.confirmation.codShort}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3 border-t border-[#E2E8F0] pt-2.5 text-sm">
                          <dt className="font-bold text-[#0F172A]">
                            {t.cart.confirmation.totalDue}
                          </dt>
                          <dd className="font-bold text-[#0F172A] tabular-nums">
                            {lastOrder.totalMad} {t.brand.currency}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      onClick={closeDrawer}
                      className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-[#059669] cursor-pointer"
                    >
                      {t.cart.confirmation.continueShopping}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Actions */}
            {view === 'cart' && items.length > 0 && (
              <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#64748B]">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-medium text-[#0F172A] tabular-nums">
                      {subtotalMad} {t.brand.currency}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>{t.cart.shipping}</span>
                    <span className="font-bold text-[#059669]">{t.cart.shippingFree}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-base font-bold text-[#0F172A]">
                    <span>{t.cart.total}</span>
                    <span className="tabular-nums">
                      {subtotalMad} {t.brand.currency}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setView('checkout')}
                  className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#10B981] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#059669] cursor-pointer"
                >
                  {t.cart.proceedToCheckout}
                </button>
              </div>
            )}

            {view === 'checkout' && (
              <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-5">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-[#64748B]">{t.cart.total}</span>
                  <span className="text-lg font-bold text-[#0F172A] tabular-nums">
                    {subtotalMad} {t.brand.currency}
                  </span>
                </div>
                <button
                  type="submit"
                  form="kaze-checkout-form"
                  disabled={submitting || items.length === 0}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#059669] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t.cart.form.submitting}</span>
                    </>
                  ) : (
                    <span>{t.cart.form.submitOrder}</span>
                  )}
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
