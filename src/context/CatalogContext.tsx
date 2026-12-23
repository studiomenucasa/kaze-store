import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { isSupabaseConfigured } from '../lib/env';
import type { Product } from '../types';

type Status = 'loading' | 'ready' | 'error';

interface CatalogValue {
  products: Product[];
  status: Status;
  reload: () => void;
}

const CatalogContext = createContext<CatalogValue | null>(null);

const TIMEOUT_MS = 6000;

async function loadLiveCatalog(): Promise<Product[]> {
  // Loaded on demand, so the Supabase client never blocks the first paint.
  const { fetchCatalog } = await import('../lib/catalogService');
  return Promise.race([
    fetchCatalog(),
    new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error('Catalog request timed out')), TIMEOUT_MS)
    ),
  ]);
}

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [status, setStatus] = useState<Status>(isSupabaseConfigured ? 'loading' : 'ready');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    loadLiveCatalog()
      .then((next) => {
        if (!active) return;
        setProducts(next);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        console.error('[KAZE] Live catalog unavailable:', error);
        if (active) setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo(() => ({ products, status, reload }), [products, status, reload]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
