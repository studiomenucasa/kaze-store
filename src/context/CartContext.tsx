import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, OrderRecord, Product, ProductVariant } from '../types';

const CART_STORAGE_KEY = 'kaze_cart_v2';

export type DrawerView = 'cart' | 'checkout' | 'confirmation';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  view: DrawerView;
  lastOrder: OrderRecord | null;
  totalItems: number;
  subtotalMad: number;
  openDrawer: (targetView?: DrawerView) => void;
  closeDrawer: () => void;
  setView: (view: DrawerView) => void;
  addItem: (product: Product, variant?: ProductVariant, quantity?: number, openOnAdd?: boolean) => void;
  buyNow: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  completeOrder: (order: OrderRecord) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<DrawerView>('cart');
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const upsertCartItem = useCallback((product: Product, variant?: ProductVariant, quantity = 1) => {
    const activeVariant = variant ?? product.variants[0];
    const key = `${product.id}::${activeVariant.id}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.key === key);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(20, next[existingIndex].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: activeVariant.id,
          name: product.name,
          variantLabel: activeVariant.label,
          swatchColors: activeVariant.swatchColors,
          image: activeVariant.image || product.image,
          unitPriceMad: activeVariant.priceMad,
          quantity: Math.max(1, Math.min(20, quantity)),
        },
      ];
    });
  }, []);

  const addItem = useCallback(
    (product: Product, variant?: ProductVariant, quantity = 1, openOnAdd = false) => {
      upsertCartItem(product, variant, quantity);
      if (openOnAdd) {
        setView('cart');
        setIsOpen(true);
      }
    },
    [upsertCartItem]
  );

  const buyNow = useCallback(
    (product: Product, variant?: ProductVariant, quantity = 1) => {
      upsertCartItem(product, variant, quantity);
      setView('checkout');
      setIsOpen(true);
    },
    [upsertCartItem]
  );

  const updateQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const openDrawer = useCallback((targetView: DrawerView = 'cart') => {
    setView(targetView);
    setIsOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setIsOpen(false), []);

  const completeOrder = useCallback((order: OrderRecord) => {
    setLastOrder(order);
    setItems([]);
    setView('confirmation');
    setIsOpen(true);
  }, []);

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotalMad = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceMad * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      view,
      lastOrder,
      totalItems,
      subtotalMad,
      openDrawer,
      closeDrawer,
      setView,
      addItem,
      buyNow,
      updateQty,
      removeItem,
      clearCart,
      completeOrder,
    }),
    [
      items,
      isOpen,
      view,
      lastOrder,
      totalItems,
      subtotalMad,
      openDrawer,
      closeDrawer,
      addItem,
      buyNow,
      updateQty,
      removeItem,
      clearCart,
      completeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
