import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartEntry, CartLine, OrderRecord } from '../types';
import { useCatalog } from './CatalogContext';

const CART_STORAGE_KEY = 'kaze_cart_v2';
export const MAX_QTY = 20;

export type DrawerView = 'cart' | 'checkout' | 'confirmation';

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  view: DrawerView;
  lastOrder: OrderRecord | null;
  totalItems: number;
  subtotalMad: number;
}

interface CartActions {
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  buyNow: (productId: string, variantId: string, quantity?: number) => void;
  updateQty: (line: CartEntry, quantity: number) => void;
  openDrawer: (view?: DrawerView) => void;
  closeDrawer: () => void;
  completeOrder: (order: OrderRecord) => void;
}

// Two contexts: product cards only need the actions, which never change, so
// they do not re-render each time the cart does.
const StateContext = createContext<CartState | null>(null);
const ActionsContext = createContext<CartActions | null>(null);

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n)));
const same = (a: CartEntry, b: CartEntry) =>
  a.productId === b.productId && a.variantId === b.variantId;

/** Reads carts saved by earlier versions too: they carry the same three fields. */
function loadCart(): CartEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e) =>
          typeof e?.productId === 'string' &&
          typeof e?.variantId === 'string' &&
          Number.isFinite(e?.quantity)
      )
      .map((e) => ({ productId: e.productId, variantId: e.variantId, quantity: clampQty(e.quantity) }));
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products } = useCatalog();
  const [entries, setEntries] = useState<CartEntry[]>(loadCart);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<DrawerView>('cart');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Private mode: the cart simply lasts for this visit.
    }
  }, [entries]);

  const addItem = useCallback((productId: string, variantId: string, quantity = 1) => {
    const entry = { productId, variantId, quantity: clampQty(quantity) };
    setEntries((prev) =>
      prev.some((e) => same(e, entry))
        ? prev.map((e) => (same(e, entry) ? { ...e, quantity: clampQty(e.quantity + quantity) } : e))
        : [...prev, entry]
    );
  }, []);

  const openDrawer = useCallback((next: DrawerView = 'cart') => {
    setView(next);
    setIsOpen(true);
  }, []);

  const buyNow = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      addItem(productId, variantId, quantity);
      openDrawer('checkout');
    },
    [addItem, openDrawer]
  );

  const updateQty = useCallback((line: CartEntry, quantity: number) => {
    setEntries((prev) =>
      quantity <= 0
        ? prev.filter((e) => !same(e, line))
        : prev.map((e) => (same(e, line) ? { ...e, quantity: clampQty(quantity) } : e))
    );
  }, []);

  const closeDrawer = useCallback(() => setIsOpen(false), []);

  const completeOrder = useCallback((order: OrderRecord) => {
    setLastOrder(order);
    setEntries([]);
    setView('confirmation');
  }, []);

  const lines = useMemo<CartLine[]>(
    () =>
      entries.flatMap((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        const variant = product?.variants.find((v) => v.id === entry.variantId);
        return product && variant
          ? [{ ...entry, key: `${product.id}::${variant.id}`, product, variant }]
          : [];
      }),
    [entries, products]
  );

  const state = useMemo<CartState>(
    () => ({
      lines,
      isOpen,
      view,
      lastOrder,
      totalItems: lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotalMad: lines.reduce((sum, l) => sum + l.variant.priceMad * l.quantity, 0),
    }),
    [lines, isOpen, view, lastOrder]
  );

  const actions = useMemo<CartActions>(
    () => ({ addItem, buyNow, updateQty, openDrawer, closeDrawer, completeOrder }),
    [addItem, buyNow, updateQty, openDrawer, closeDrawer, completeOrder]
  );

  return (
    <ActionsContext.Provider value={actions}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </ActionsContext.Provider>
  );
};

export function useCart(): CartState {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function useCartActions(): CartActions {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error('useCartActions must be used within CartProvider');
  return ctx;
}
