import { PRODUCTS } from '../data/products';
import type { CreateOrderPayload, OrderRecord, OrderStatus, Product } from '../types';
import { isSupabaseConfigured, supabase, SupabaseNotConfiguredError } from './supabase';

interface SupabaseOrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  payment_method: 'COD';
  items: OrderRecord['items'];
  total_mad: number;
  status: OrderStatus;
  locale: OrderRecord['locale'];
  created_at: string;
}

function mapRowToOrder(row: SupabaseOrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    phone: row.phone,
    city: row.city,
    address: row.address,
    paymentMethod: row.payment_method,
    items: Array.isArray(row.items) ? row.items : [],
    totalMad: row.total_mad,
    status: row.status,
    locale: row.locale,
    createdAt: row.created_at,
  };
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `KZ-${year}-${suffix}`;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4 UUID for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new SupabaseNotConfiguredError();
  }
  return supabase;
}

/**
 * Inserts a new Cash on Delivery order directly into Supabase `public.orders`.
 * Intentionally omits `.select()` because public/anon callers only have INSERT
 * permission under strict RLS (no public SELECT on orders).
 */
export async function createOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
  const client = requireSupabase();

  const id = generateUuid();
  const orderNumber = generateOrderNumber();
  const lineItems = payload.items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    name: item.name.en,
    variantLabel: item.variantLabel.en,
    unitPriceMad: item.unitPriceMad,
    quantity: item.quantity,
    image: item.image,
  }));

  const { error } = await client.from('orders').insert({
    id,
    order_number: orderNumber,
    customer_name: payload.customerName.trim(),
    phone: payload.phone.trim(),
    city: payload.city.trim(),
    address: payload.address.trim(),
    payment_method: payload.paymentMethod,
    items: lineItems,
    total_mad: payload.totalMad,
    status: 'Pending',
    locale: payload.locale,
  });

  if (error) {
    throw new Error(error.message || 'Failed to save order to Supabase.');
  }

  return {
    id,
    orderNumber,
    customerName: payload.customerName.trim(),
    phone: payload.phone.trim(),
    city: payload.city.trim(),
    address: payload.address.trim(),
    paymentMethod: payload.paymentMethod,
    items: lineItems,
    totalMad: payload.totalMad,
    status: 'Pending',
    locale: payload.locale,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Fetches all orders for authenticated admins only (enforced by Supabase RLS).
 */
export async function fetchOrders(): Promise<OrderRecord[]> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load orders from Supabase.');
  }

  return (data as SupabaseOrderRow[]).map(mapRowToOrder);
}

/**
 * Updates an order's fulfillment status (authenticated admins only via RLS).
 */
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderRecord> {
  const client = requireSupabase();

  const { data, error } = await client
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to update order status in Supabase.');
  }

  return mapRowToOrder(data as SupabaseOrderRow);
}

/**
 * Hydrates catalog prices/stock from Supabase `public.products` when configured.
 * Falls back to static display catalog so the storefront renders with zero layout shift.
 */
export async function fetchProductsWithFallback(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    return PRODUCTS;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('id, price_mad, compare_at_mad, in_stock');

    if (error || !data || data.length === 0) {
      return PRODUCTS;
    }

    const overrides = new Map<string, { price_mad: number; compare_at_mad: number | null; in_stock: boolean }>();
    for (const row of data) {
      overrides.set(row.id, row);
    }

    return PRODUCTS.map((product) => {
      const ov = overrides.get(product.id);
      if (!ov) return product;
      return {
        ...product,
        priceMad: ov.price_mad,
        compareAtMad: ov.compare_at_mad ?? product.compareAtMad,
        inStock: ov.in_stock,
      };
    });
  } catch {
    return PRODUCTS;
  }
}
