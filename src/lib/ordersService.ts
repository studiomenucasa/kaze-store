import type { CreateOrderPayload, OrderRecord, OrderStatus } from '../types';
import { requireSupabase } from './supabase';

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

function generateOrderNumber(): string {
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

/**
 * Inserts a new Cash on Delivery order directly into Supabase `public.orders`.
 * Intentionally omits `.select()` because public/anon callers only have INSERT
 * permission under strict RLS (no public SELECT on orders).
 */
export async function createOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
  const client = requireSupabase();

  const lineItems = payload.lines.map(({ product, variant, quantity }) => ({
    productId: product.id,
    variantId: variant.id,
    name: product.name.en,
    variantLabel: variant.label.en,
    unitPriceMad: variant.priceMad,
    quantity,
    image: variant.gallery[0].src,
  }));

  const insert = async () => {
    const id = generateUuid();
    const orderNumber = generateOrderNumber();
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
    return { id, orderNumber, error };
  };

  // Order numbers are short, so two can collide. Postgres reports 23505: draw again once.
  let result = await insert();
  if (result.error?.code === '23505') result = await insert();
  if (result.error) {
    throw new Error(result.error.message || 'Failed to save order to Supabase.');
  }

  return {
    id: result.id,
    orderNumber: result.orderNumber,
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
