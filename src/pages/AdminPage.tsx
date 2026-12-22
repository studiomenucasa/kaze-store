import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Database,
  Loader2,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { KazeLogo } from '../components/KazeLogo';
import { useLanguage } from '../context/LanguageContext';
import { fetchOrders, updateOrderStatus } from '../lib/ordersService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Locale, OrderRecord, OrderStatus } from '../types';

const STATUS_OPTIONS: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'border-amber-300 bg-amber-50 text-amber-800',
  Confirmed: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]',
  Shipped: 'border-blue-200 bg-blue-50 text-blue-700',
  Delivered: 'border-slate-300 bg-slate-100 text-[#0F172A]',
};

export const AdminPage: React.FC = () => {
  const { locale, setLocale, t, isRTL } = useLanguage();

  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(isSupabaseConfigured);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingSession(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session ?? null);
        setCheckingSession(false);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.admin.updateError);
    } finally {
      setLoading(false);
    }
  }, [t.admin.updateError]);

  useEffect(() => {
    if (session) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [session, loadOrders]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!isSupabaseConfigured || !supabase) {
      setAuthError(t.admin.notConfiguredDesc);
      return;
    }

    if (!email.trim() || !password) {
      setAuthError(t.admin.invalidCredentials);
      return;
    }

    setSigningIn(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setAuthError(signInError.message || t.admin.invalidCredentials);
      } else {
        setPassword('');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.admin.invalidCredentials);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setOrders([]);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    setError(null);
    try {
      const updated = await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.admin.updateError);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const inTransit = orders.filter((o) => o.status === 'Confirmed' || o.status === 'Shipped').length;
    const revenue = orders.reduce((sum, o) => sum + o.totalMad, 0);
    return { total, pending, inTransit, revenue };
  }, [orders]);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(
        locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-MA' : 'en-GB',
        { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      ).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] text-[#64748B]">
        <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
        <p className="mt-3 text-sm">{t.admin.checkingSession}</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-12 text-[#0F172A]">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="retail-shadow w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-7 sm:p-9"
        >
          <div className="flex items-center justify-between">
            <KazeLogo />
            <div
              className="inline-flex items-center gap-0.5 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-0.5"
              dir="ltr"
            >
              {(['en', 'fr', 'ar'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer ${
                    locale === code ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-[#059669]">
            <Lock className="h-3 w-3" />
            <span>{t.admin.badge}</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-[#0F172A]">{t.admin.loginTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{t.admin.loginSubtitle}</p>

          {!isSupabaseConfigured && (
            <div
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-800"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold text-amber-900">{t.admin.notConfiguredTitle}</p>
                <p className="mt-1 leading-relaxed">{t.admin.notConfiguredDesc}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                {t.admin.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAuthError(null);
                }}
                placeholder={t.admin.emailPlaceholder}
                disabled={!isSupabaseConfigured || signingIn}
                className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15 disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                {t.admin.passwordLabel}
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setAuthError(null);
                }}
                placeholder={t.admin.passwordPlaceholder}
                disabled={!isSupabaseConfigured || signingIn}
                className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/15 disabled:opacity-50"
              />
            </div>

            {authError && (
              <p className="flex items-start gap-2 text-xs text-red-600" role="alert">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{authError}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={!isSupabaseConfigured || signingIn}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#059669] disabled:opacity-50 cursor-pointer"
            >
              {signingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.admin.signingIn}</span>
                </>
              ) : (
                <span>{t.admin.signInBtn}</span>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#10B981]"
            >
              <ArrowLeft className={`h-3.5 w-3.5 ${isRTL ? 'rotate-180' : ''}`} />
              <span>{t.admin.backToStore}</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white shadow-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/">
              <KazeLogo />
            </Link>
            <span className="hidden rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[#059669] sm:inline-block">
              {t.admin.badge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[11px] font-semibold text-[#047857] md:inline-flex">
              <Database className="h-3 w-3" />
              <span>{t.admin.supabaseConnected}</span>
            </span>

            {session.user.email && (
              <span className="hidden max-w-[180px] truncate text-xs text-[#64748B] xl:inline" dir="ltr">
                {session.user.email}
              </span>
            )}

            <button
              type="button"
              onClick={loadOrders}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:border-[#10B981] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{t.admin.refresh}</span>
            </button>

            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:border-[#10B981]"
            >
              <ArrowLeft className={`h-3.5 w-3.5 ${isRTL ? 'rotate-180' : ''}`} />
              <span className="hidden sm:inline">{t.admin.backToStore}</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#64748B] hover:border-red-300 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.admin.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t.admin.stats.totalOrders, value: stats.total, accent: false },
            { label: t.admin.stats.pending, value: stats.pending, accent: false },
            { label: t.admin.stats.inTransit, value: stats.inTransit, accent: false },
            { label: t.admin.stats.revenue, value: `${stats.revenue} ${t.brand.currency}`, accent: true },
          ].map((stat, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border p-5 retail-shadow ${
                stat.accent ? 'border-[#A7F3D0] bg-[#ECFDF5]' : 'border-[#E2E8F0] bg-white'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748B]">
                {stat.label}
              </p>
              <p
                className={`mt-2 text-2xl font-bold tabular-nums sm:text-3xl ${
                  stat.accent ? 'text-[#059669]' : 'text-[#0F172A]'
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.admin.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white ps-10 pe-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['All', ...STATUS_OPTIONS] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#10B981] bg-[#10B981] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {status === 'All' ? t.admin.allStatuses : t.admin.statuses[status]}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700" role="alert">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white retail-shadow">
          {loading && orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#64748B]">
              <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
              <p className="mt-3 text-sm">{t.admin.loading}</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F7FA] text-[#94A3B8]">
                <Package className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-[#0F172A]">{t.admin.emptyTitle}</h2>
              <p className="mt-1.5 max-w-sm text-sm text-[#64748B]">{t.admin.emptySubtitle}</p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-start text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-[0.1em] text-[#64748B]">
                    <tr>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.orderId}</th>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.customer}</th>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.items}</th>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.total}</th>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.date}</th>
                      <th className="px-5 py-3.5 text-start">{t.admin.table.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F8FAFC]">
                        <td className="whitespace-nowrap px-5 py-4 align-top">
                          <span className="font-['Space_Grotesk'] text-sm font-bold text-[#059669] tabular-nums" dir="ltr">
                            {order.orderNumber}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold text-[#64748B]">
                            {t.admin.paymentCod}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <p className="font-bold text-[#0F172A]">{order.customerName}</p>
                          <p className="mt-0.5 text-xs text-[#64748B] tabular-nums" dir="ltr">
                            {order.phone}
                          </p>
                          <p className="mt-1 max-w-[240px] text-xs text-[#64748B]">
                            <span className="font-semibold text-[#0F172A]">{order.city}</span> — {order.address}
                          </p>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <ul className="space-y-1 text-xs">
                            {order.items.map((item, i) => (
                              <li key={i} className="text-[#0F172A]">
                                <span className="font-bold text-[#10B981] tabular-nums">{item.quantity}×</span>{' '}
                                {item.name} <span className="text-[#64748B]">({item.variantLabel})</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 align-top font-bold text-[#0F172A] tabular-nums">
                          {order.totalMad} {t.brand.currency}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 align-top text-xs text-[#64748B]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 align-top">
                          <select
                            aria-label={`${t.admin.table.status} ${order.orderNumber}`}
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-bold focus:outline-none cursor-pointer ${STATUS_STYLE[order.status]}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt} className="bg-white text-[#0F172A]">
                                {t.admin.statuses[opt]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#F1F5F9] lg:hidden">
                {filteredOrders.map((order) => (
                  <div key={order.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-['Space_Grotesk'] text-sm font-bold text-[#059669] tabular-nums" dir="ltr">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">{formatDate(order.createdAt)}</p>
                      </div>
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${STATUS_STYLE[order.status]}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-white text-[#0F172A]">
                            {t.admin.statuses[opt]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-xs">
                      <p className="font-bold text-[#0F172A]">{order.customerName}</p>
                      <p className="text-[#64748B] tabular-nums" dir="ltr">{order.phone}</p>
                      <p className="text-[#64748B]">{order.city} — {order.address}</p>
                    </div>
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-xs font-medium text-[#64748B]">{t.admin.paymentCod}</span>
                      <span className="tabular-nums">{order.totalMad} {t.brand.currency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
