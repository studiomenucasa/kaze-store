import React from 'react';
import { ArrowLeft, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart, useCartActions } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../lib/format';
import { CHECKOUT_FORM_ID, CheckoutForm, useCheckout } from './CheckoutForm';
import { OrderConfirmation } from './OrderConfirmation';
import { ProductImage } from './ProductImage';
import { QuantityPicker } from './ProductModal';
import { Sheet } from './Sheet';

export const CartDrawer: React.FC = () => {
  const { locale, t } = useLanguage();
  const { lines, isOpen, view, lastOrder, subtotalMad } = useCart();
  const { closeDrawer, openDrawer, updateQty } = useCartActions();
  const checkout = useCheckout();

  // Nothing left to check out: show the empty cart instead of a dead form.
  const screen = view === 'checkout' && lines.length === 0 ? 'cart' : view;
  const total = formatPrice(subtotalMad, locale);
  const primary =
    'flex h-12 w-full items-center justify-center rounded-field bg-action px-4 text-[15px] font-semibold text-white transition-colors hover:bg-action-deep disabled:bg-ice';

  const footer =
    screen === 'cart' && lines.length > 0 ? (
      <>
        <dl className="mb-3 space-y-1 text-sm">
          <Row label={t.cart.subtotal} value={total} />
          <Row label={t.cart.shipping} value={t.cart.shippingFree} />
          <Row label={t.cart.total} value={total} strong />
        </dl>
        <button type="button" onClick={() => openDrawer('checkout')} className={primary}>
          {t.cart.checkout}
        </button>
      </>
    ) : screen === 'checkout' ? (
      <>
        <dl className="mb-3">
          <Row label={t.cart.total} value={total} strong />
        </dl>
        {checkout.failure && (
          <p role="alert" className="mb-3 rounded-[10px] bg-berry/8 px-3 py-2 text-[13px] text-berry">
            {checkout.failure}
          </p>
        )}
        <button type="submit" form={CHECKOUT_FORM_ID} disabled={checkout.submitting} className={primary}>
          {checkout.submitting ? t.cart.form.submitting : t.cart.form.submit}
        </button>
      </>
    ) : screen === 'confirmation' ? (
      <button type="button" onClick={closeDrawer} className={primary}>
        {t.cart.confirmation.continueShopping}
      </button>
    ) : undefined;

  return (
    <Sheet
      open={isOpen}
      onClose={closeDrawer}
      title={
        screen === 'cart' ? t.cart.title : screen === 'checkout' ? t.cart.checkoutTitle : t.cart.confirmationTitle
      }
      leading={
        screen === 'checkout' && (
          <button
            type="button"
            onClick={() => openDrawer('cart')}
            aria-label={t.cart.backToCart}
            className="-ms-2 grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink"
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
        )
      }
      footer={footer}
    >
      {screen === 'confirmation' && lastOrder ? (
        <OrderConfirmation order={lastOrder} />
      ) : screen === 'checkout' ? (
        <CheckoutForm checkout={checkout} />
      ) : lines.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-mist text-pine">
            <ShoppingCart className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 font-display text-lg font-bold">{t.cart.emptyTitle}</p>
          <p className="mt-1 max-w-[280px] text-sm text-muted">{t.cart.emptySubtitle}</p>
          <button
            type="button"
            onClick={closeDrawer}
            className="mt-5 h-11 rounded-field bg-action px-5 text-sm font-semibold text-white hover:bg-action-deep"
          >
            {t.cart.browseGear}
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-line px-4 md:px-6">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-3.5 py-4">
              <span className="block h-[88px] w-[88px] shrink-0 overflow-hidden rounded-field border border-line bg-surface p-1.5">
                <ProductImage src={line.variant.gallery[0].src} alt="" sizes="88px" eager />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start gap-2">
                  <p className="flex-1 text-sm leading-snug font-semibold">{line.product.name[locale]}</p>
                  <button
                    type="button"
                    onClick={() => updateQty(line, 0)}
                    aria-label={`${t.cart.remove}: ${line.product.name[locale]}`}
                    className="-me-2 -mt-2 grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:text-berry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-[13px] text-muted">
                  {line.variant.label[locale]}
                  {!line.variant.inStock && <span className="ms-2 font-semibold text-berry">{t.catalog.outOfStock}</span>}
                </p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <QuantityPicker small value={line.quantity} onChange={(n) => updateQty(line, n)} />
                  <bdi className="font-display font-bold tabular-nums">
                    {formatPrice(line.variant.priceMad * line.quantity, locale)}
                  </bdi>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
};

const Row: React.FC<{ label: string; value: string; strong?: boolean }> = ({ label, value, strong }) => (
  <div className={`flex justify-between ${strong ? 'pt-1 text-base font-bold' : 'text-muted'}`}>
    <dt>{label}</dt>
    <dd>
      <bdi className={`tabular-nums ${strong ? 'font-display' : ''}`}>{value}</bdi>
    </dd>
  </div>
);
