import React, { useState } from 'react';
import { Banknote, Check, Copy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCatalog } from '../context/CatalogContext';
import { CITIES } from '../data/cities';
import { formatPrice } from '../lib/format';
import type { OrderRecord } from '../types';
import { ProductImage } from './ProductImage';

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Instagram's browser often blocks the clipboard API; this older way still works there.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    (document.querySelector('[role="dialog"]') ?? document.body).append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
}

export const OrderConfirmation: React.FC<{ order: OrderRecord }> = ({ order }) => {
  const { locale, t } = useLanguage();
  const { products } = useCatalog();
  const [copied, setCopied] = useState(false);
  const copy = t.cart.confirmation;
  const city = CITIES.find((c) => c.id === order.city)?.label[locale] ?? order.city;

  return (
    <div className="p-4 md:p-6">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-evergreen text-white">
        <Check className="h-6 w-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-2xl font-bold">{copy.headline}</h2>
      <p className="mt-1.5 text-sm text-muted">{copy.message}</p>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-card border border-line bg-mist/60 p-4">
        <div>
          <p className="text-[13px] text-muted">{copy.orderId}</p>
          <p data-testid="order-id" dir="ltr" className="font-display text-xl font-bold tabular-nums rtl:text-end">
            {order.orderNumber}
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await copyText(order.orderNumber);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 text-sm font-semibold hover:border-action"
        >
          {copied ? <Check className="h-4 w-4 text-evergreen" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          <span aria-live="polite">{copied ? copy.copied : copy.copy}</span>
        </button>
      </div>

      <p className="mt-3 flex items-center gap-2.5 rounded-card border border-line p-4 text-sm font-medium">
        <Banknote className="h-5 w-5 shrink-0 text-evergreen" aria-hidden />
        {copy.cod(formatPrice(order.totalMad, locale))}
      </p>

      <h3 className="mt-6 text-sm font-semibold">{copy.items}</h3>
      <ul className="mt-1 divide-y divide-line">
        {order.items.map((item) => {
          const product = products.find((p) => p.id === item.productId);
          const variant = product?.variants.find((v) => v.id === item.variantId);
          return (
            <li key={`${item.productId}::${item.variantId}`} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="block h-12 w-12 shrink-0">
                <ProductImage src={item.image} alt="" sizes="48px" eager />
              </span>
              <span className="min-w-0 flex-1">
                {product?.name[locale] ?? item.name}
                <span className="block text-[13px] text-muted">
                  {variant?.label[locale] ?? item.variantLabel} <bdi className="tabular-nums">×{item.quantity}</bdi>
                </span>
              </span>
              <bdi className="font-display font-bold tabular-nums">
                {formatPrice(item.unitPriceMad * item.quantity, locale)}
              </bdi>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-5 text-sm font-semibold">{copy.delivery}</h3>
      <p className="mt-1 text-sm text-muted">
        {order.customerName}
        <br />
        <bdi className="tabular-nums">{order.phone}</bdi>
        <br />
        {order.address}, {city}
      </p>
    </div>
  );
};
