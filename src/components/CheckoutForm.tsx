import React, { useCallback, useState } from 'react';
import { Banknote, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { useCart, useCartActions } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { OTHER_CITY } from '../data/cities';
import { formatPrice } from '../lib/format';
import { normalizeMoroccanMobile } from '../lib/phone';
import { CityField } from './CityField';

export const CHECKOUT_FORM_ID = 'kaze-checkout';

const EMPTY = { name: '', phone: '', city: '', otherCity: '', address: '' };
type Field = 'name' | 'phone' | 'city' | 'address';
type Errors = Partial<Record<Field, true>>;

type Form = typeof EMPTY;

const cityOf = (form: Form) => (form.city === OTHER_CITY ? form.otherCity.trim() : form.city);

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 2) errors.name = true;
  if (!normalizeMoroccanMobile(form.phone)) errors.phone = true;
  if (cityOf(form).length < 2) errors.city = true;
  if (form.address.trim().length < 5) errors.address = true;
  return errors;
}

/** Lives in the drawer, so what the shopper typed survives a trip back to the cart. */
export function useCheckout() {
  const { locale, t } = useLanguage();
  const { lines, subtotalMad } = useCart();
  const { completeOrder } = useCartActions();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [failed, setFailed] = useState<'stock' | 'submit' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = useCallback((patch: Partial<Form>) => {
    setForm((f) => ({ ...f, ...patch }));
    // An error disappears as soon as its field is being fixed.
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(patch)) delete next[(key === 'otherCity' ? 'city' : key) as Field];
      return next;
    });
  }, []);

  const checkField = useCallback(
    (field: Field) => {
      if (!form[field]) return; // not started yet
      setErrors((e) => ({ ...e, [field]: validate(form)[field] }));
    },
    [form]
  );

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const node = event.currentTarget;
    const found = validate(form);
    setErrors(found);
    setFailed(null);
    const first = (['name', 'phone', 'city', 'address'] as const).find((f) => found[f]);
    if (first) {
      node.querySelector<HTMLElement>(`#co-${first}`)?.focus();
      return;
    }
    if (lines.some((l) => !l.variant.inStock)) {
      setFailed('stock');
      return;
    }

    setSubmitting(true);
    try {
      const { createOrder } = await import('../lib/ordersService');
      const order = await createOrder({
        customerName: form.name,
        phone: normalizeMoroccanMobile(form.phone)!,
        city: cityOf(form),
        address: form.address,
        paymentMethod: 'COD',
        lines,
        totalMad: subtotalMad,
        locale,
      });
      setForm(EMPTY);
      completeOrder(order);
      toast.success(t.toast.ordered, { position: 'top-center' });
    } catch (error) {
      console.error('[KAZE] Order failed:', error);
      setFailed('submit');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    form,
    errors,
    set,
    checkField,
    submit,
    submitting,
    failure: failed && t.cart.form.errors[failed],
  };
}

export const CheckoutForm: React.FC<{ checkout: ReturnType<typeof useCheckout> }> = ({ checkout }) => {
  const { locale, t } = useLanguage();
  const { lines } = useCart();
  const { form, errors, set, checkField, submit } = checkout;
  const copy = t.cart.form;

  const aria = (field: Field) => ({
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `co-${field}-error` : undefined,
  });

  const eta =
    form.city === ''
      ? `${copy.etaCasablanca} • ${copy.etaNationwide}`
      : form.city === 'Casablanca'
        ? copy.etaCasablanca
        : copy.etaNationwide;

  return (
    <form id={CHECKOUT_FORM_ID} onSubmit={submit} noValidate className="space-y-5 p-4 md:p-6">
      <Labelled field="name" label={copy.fullName} error={errors.name && copy.errors.name}>
        <input
          id="co-name"
          autoComplete="name"
          value={form.name}
          onChange={(e) => set({ name: e.target.value })}
          onBlur={() => checkField('name')}
          placeholder={copy.fullNamePlaceholder}
          className="field h-12 px-3.5"
          {...aria('name')}
        />
      </Labelled>

      <Labelled field="phone" label={copy.phone} hint={copy.phoneHint} error={errors.phone && copy.errors.phone}>
        <input
          id="co-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          value={form.phone}
          onChange={(e) => set({ phone: e.target.value })}
          onBlur={() => checkField('phone')}
          placeholder="06 12 34 56 78"
          className="field h-12 px-3.5 tabular-nums rtl:text-end"
          {...aria('phone')}
        />
      </Labelled>

      <Labelled field="city" label={copy.city} error={errors.city && copy.errors.city}>
        <CityField
          id="co-city"
          value={form.city}
          onChange={(city) => set({ city })}
          invalid={Boolean(errors.city)}
          describedBy={errors.city ? 'co-city-error' : undefined}
        />
        {form.city === OTHER_CITY && (
          <input
            autoFocus
            aria-label={copy.otherCityPlaceholder}
            value={form.otherCity}
            onChange={(e) => set({ otherCity: e.target.value })}
            placeholder={copy.otherCityPlaceholder}
            className="field mt-2 h-12 px-3.5"
          />
        )}
        <p
          data-testid="eta"
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-mist px-3 py-1.5 text-[13px] font-medium"
        >
          <Truck className="h-4 w-4 text-pine rtl:-scale-x-100" aria-hidden />
          {eta}
        </p>
      </Labelled>

      <Labelled field="address" label={copy.address} error={errors.address && copy.errors.address}>
        <textarea
          id="co-address"
          rows={3}
          autoComplete="street-address"
          value={form.address}
          onChange={(e) => set({ address: e.target.value })}
          onBlur={() => checkField('address')}
          placeholder={copy.addressPlaceholder}
          className="field resize-none px-3.5 py-3"
          {...aria('address')}
        />
      </Labelled>

      <div className="flex gap-3 rounded-field bg-mist p-3.5">
        <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-evergreen" aria-hidden />
        <p className="text-sm">
          <span className="font-semibold">{copy.codTitle}</span>
          <span className="block text-[13px] text-muted">{copy.codDesc}</span>
        </p>
      </div>

      <ul className="space-y-1.5 border-t border-line pt-4 text-[13px]">
        {lines.map((line) => (
          <li key={line.key} className="flex justify-between gap-4">
            <span className="text-muted">
              <bdi className="tabular-nums">{line.quantity}×</bdi> {line.product.name[locale]}, {line.variant.label[locale]}
            </span>
            <bdi className="shrink-0 font-semibold tabular-nums">
              {formatPrice(line.variant.priceMad * line.quantity, locale)}
            </bdi>
          </li>
        ))}
      </ul>
    </form>
  );
};

const Labelled: React.FC<{
  field: Field;
  label: string;
  hint?: string;
  error?: string | false;
  children: React.ReactNode;
}> = ({ field, label, hint, error, children }) => (
  <div>
    <label htmlFor={`co-${field}`} className="mb-1.5 block text-sm font-semibold">
      {label}
    </label>
    {children}
    {error ? (
      <p id={`co-${field}-error`} role="alert" className="mt-1.5 text-[13px] text-berry">
        {error}
      </p>
    ) : (
      hint && <p className="mt-1.5 text-[13px] text-muted">{hint}</p>
    )}
  </div>
);
