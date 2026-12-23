-- =============================================================================
-- KAZE Multi-Product, Multi-Colorway Gaming Store — Supabase Schema & Seed
-- Strict RLS: public SELECT on products, public INSERT only on orders,
-- authenticated SELECT & UPDATE on orders.
-- =============================================================================

create extension if not exists pgcrypto;

-- 1. PRODUCTS TABLE (multi-colorway JSONB variants)
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  category text not null check (category in ('cooling', 'audio', 'keyboards', 'mousepads', 'bundles')),
  name_en text not null,
  name_fr text not null,
  name_ar text not null,
  description_en text not null default '',
  description_fr text not null default '',
  description_ar text not null default '',
  price_mad integer not null check (price_mad >= 0),
  compare_at_mad integer check (compare_at_mad is null or compare_at_mad >= price_mad),
  image_url text not null,
  variants jsonb not null default '[]'::jsonb,
  spec_pills jsonb not null default '[]'::jsonb,
  is_hero_highlight boolean not null default false,
  is_best_value boolean not null default false,
  in_stock boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Update check constraint if table already existed with legacy categories
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'products_category_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products drop constraint products_category_check;
  end if;
  alter table public.products
    add constraint products_category_check
    check (category in ('cooling', 'audio', 'keyboards', 'mousepads', 'bundles'));
exception
  when others then null;
end $$;

-- 2. ORDERS TABLE (Direct Cash on Delivery Checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null check (char_length(trim(customer_name)) >= 2),
  phone text not null check (char_length(trim(phone)) >= 8),
  city text not null check (char_length(trim(city)) >= 2),
  address text not null check (char_length(trim(address)) >= 5),
  payment_method text not null default 'COD' check (payment_method in ('COD')),
  items jsonb not null default '[]'::jsonb,
  total_mad integer not null check (total_mad >= 0),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Shipped', 'Delivered')),
  locale text not null default 'en' check (locale in ('en', 'fr', 'ar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. INDEXES
create index if not exists idx_products_category on public.products (category, sort_order);
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_order_number on public.orders (order_number);

-- 4. AUTO-UPDATE updated_at TRIGGER
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- 5. STRICT ROW LEVEL SECURITY (RLS) & GRANTS
alter table public.products enable row level security;
alter table public.orders enable row level security;

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;

drop policy if exists "Products are publicly readable" on public.products;
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

revoke all on public.orders from anon, authenticated;
grant insert on public.orders to anon, authenticated;
grant select, update on public.orders to authenticated;

drop policy if exists "Public can create orders" on public.orders;
drop policy if exists "Public can insert COD orders" on public.orders;
create policy "Public can insert COD orders"
  on public.orders
  for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and payment_method = 'COD'
    and total_mad >= 0
  );

drop policy if exists "Admin read orders" on public.orders;
drop policy if exists "Authenticated admins can read orders" on public.orders;
create policy "Authenticated admins can read orders"
  on public.orders
  for select
  to authenticated
  using (true);

drop policy if exists "Admin update orders" on public.orders;
drop policy if exists "Authenticated admins can update order status" on public.orders;
create policy "Authenticated admins can update order status"
  on public.orders
  for update
  to authenticated
  using (true)
  with check (status in ('Pending', 'Confirmed', 'Shipped', 'Delivered'));

-- 6. SEED CATALOG (EXACT 6 MULTI-COLORWAY PRODUCTS WITH PLACEHOLDER MAD PRICES)
insert into public.products (
  id, slug, category, name_en, name_fr, name_ar,
  description_en, description_fr, description_ar,
  price_mad, compare_at_mad, image_url, variants, spec_pills,
  is_hero_highlight, is_best_value, in_stock, sort_order
)
values
  (
    'free-wolf-k8-keyboard',
    'free-wolf-k8-mechanical-keyboard',
    'keyboards',
    'Free Wolf K8 Mechanical Keyboard',
    'Clavier Mécanique Free Wolf K8',
    'كيبورد ميكانيكي Free Wolf K8',
    'Compact 75% mechanical gaming keyboard built for crisp responsiveness and clean desk aesthetics. Available in Blueberry (Cream/Navy) and stealth Matte Black.',
    'Clavier mécanique compact 75% conçu pour une frappe réactive et un bureau épuré. Disponible en Blueberry (Crème/Marine) et Noir Mat.',
    'كيبورد ميكانيكي مدمج 75% باستجابة سريعة وتصميم أنيق للمكتب. متوفر بإصدار Blueberry (كريمي/كحلي) والأسود المطفي.',
    490,
    560,
    '/products/k8-blueberry.webp',
    '[
      {"id":"k8-blueberry","label_en":"Blueberry (Cream/Navy)","label_fr":"Blueberry (Crème/Marine)","label_ar":"بلوبيري (كريمي/كحلي)","shortTag":"Blueberry","swatchColors":["#E7E3D8","#1E3A5F"],"priceMad":490,"image":"/products/k8-blueberry.webp","inStock":true},
      {"id":"k8-matte-black","label_en":"Matte Black","label_fr":"Noir Mat","label_ar":"أسود مطفي","shortTag":"Matte Black","swatchColors":["#1E222A","#0A0C10"],"priceMad":490,"image":"/products/k8-matte-black.webp","inStock":true}
    ]'::jsonb,
    '["75% Compact","Mechanical","USB-C","Anti-Ghosting"]'::jsonb,
    true, false, true, 1
  ),
  (
    'magnetic-phone-cooler-pro',
    'magnetic-phone-cooler-pro',
    'cooling',
    'Magnetic Phone Cooler Pro',
    'Refroidisseur Magnétique Pro',
    'مبرد الهاتف المغناطيسي برو',
    'Rapid semiconductor Peltier cooler with MagSafe snap-on grip and real-time temperature LED readout. Choose Silver/Black (-12°C), Arctic White/Blue (-15°C), or DY68 Compact.',
    'Refroidisseur Peltier magnétique haute performance avec affichage LED de température. Choisissez Argent/Noir (-12°C), Blanc Arctique (-15°C) ou DY68 Compact.',
    'مبرد مغناطيسي بتقنية Peltier مع شاشة LED للحرارة. متوفر بفضي/أسود (-12°C) أو أبيض ثلجي/أزرق (-15°C) أو DY68 المدمج.',
    220,
    270,
    '/products/cooler-silver-black.webp',
    '[
      {"id":"cooler-silver-black","label_en":"Silver/Black (-12°C LED)","label_fr":"Argent/Noir (-12°C LED)","label_ar":"فضي/أسود (-12°C LED)","shortTag":"-12°C LED","swatchColors":["#94A3B8","#11141A"],"priceMad":220,"image":"/products/cooler-silver-black.webp","inStock":true},
      {"id":"cooler-arctic-white","label_en":"Arctic White/Blue (-15°C LED)","label_fr":"Blanc Arctique/Bleu (-15°C LED)","label_ar":"أبيض ثلجي/أزرق (-15°C LED)","shortTag":"-15°C LED","swatchColors":["#F1F5F9","#38BDF8"],"priceMad":240,"image":"/products/cooler-arctic-white.webp","inStock":true},
      {"id":"cooler-dy68-compact","label_en":"DY68 Compact","label_fr":"DY68 Compact","label_ar":"DY68 مدمج","shortTag":"DY68","swatchColors":["#272B35","#38BDF8"],"priceMad":199,"image":"/products/cooler-dy68-compact.webp","inStock":true}
    ]'::jsonb,
    '["Magnetic","LED Readout","Low Noise","USB-C"]'::jsonb,
    false, false, true, 2
  ),
  (
    'pro-gaming-earphones-iems',
    'pro-gaming-earphones-iems',
    'audio',
    'Pro Gaming Earphones (IEMs)',
    'Écouteurs Gaming Pro (IEM)',
    'سماعات ألعاب احترافية (IEM)',
    'Zero-latency wired in-ear monitors engineered for sharp footsteps and directional imaging. Available in KZ EDX Pro (Gold/Smoke) and KZ Starlight Black with inline mic.',
    'Moniteurs intra-auriculaires filaires zéro latence calibrés pour localiser chaque pas. Disponibles en KZ EDX Pro (Or/Fumé) et KZ Starlight Noir avec micro.',
    'سماعات سلكية احترافية بدون تأخير صوتي لتحديد الخطوات بدقة. متوفرة بإصدار KZ EDX Pro (ذهبي/مدخن) و KZ Starlight أسود مع مايك.',
    180,
    230,
    '/products/iem-kz-edx-gold-smoke.webp',
    '[
      {"id":"kz-edx-gold-smoke","label_en":"KZ EDX Pro (Gold/Smoke)","label_fr":"KZ EDX Pro (Or/Fumé)","label_ar":"KZ EDX Pro (ذهبي/مدخن)","shortTag":"Gold/Smoke","swatchColors":["#D4A84B","#2B303A"],"priceMad":180,"image":"/products/iem-kz-edx-gold-smoke.webp","inStock":true},
      {"id":"kz-starlight-black","label_en":"KZ Starlight Black (with Mic)","label_fr":"KZ Starlight Noir (avec Micro)","label_ar":"KZ Starlight أسود (مع مايك)","shortTag":"Black + Mic","swatchColors":["#111318","#64748B"],"priceMad":210,"image":"/products/iem-kz-starlight-black.webp","inStock":true}
    ]'::jsonb,
    '["0ms Wired","Detachable 2-Pin","3.5mm L-Plug","Noise Isolation"]'::jsonb,
    false, false, true, 3
  ),
  (
    'xxl-gaming-mousepad',
    'xxl-gaming-mousepad-800x300',
    'mousepads',
    'XXL Gaming Mousepad (800×300mm)',
    'Tapis de Souris XXL (800×300mm)',
    'ماوس باد قيمنق XXL (800×300 مم)',
    'Speed/control micro-weave desk mat with anti-fray stitched borders and non-slip rubber base in Topographic Black, Topographic White, or Anime Blue-Eyes Edition.',
    'Tapis micro-tissé Vitesse/Contrôle avec bords cousus et base antidérapante. Trois éditions : Topographique Noir, Blanc ou Anime Blue-Eyes.',
    'ماوس باد 800×300 مم بسطح مايكرو ناعم وحواف مخيطة وقاعدة مانعة للانزلاق بثلاثة تصاميم: طوبوغرافي أسود، طوبوغرافي أبيض، ونسخة Anime Blue-Eyes.',
    160,
    200,
    '/products/mousepad-topo-black.webp',
    '[
      {"id":"pad-topo-black","label_en":"Topographic Black","label_fr":"Topographique Noir","label_ar":"طوبوغرافي أسود","shortTag":"Topo Black","swatchColors":["#181B22","#475569"],"priceMad":160,"image":"/products/mousepad-topo-black.webp","inStock":true},
      {"id":"pad-topo-white","label_en":"Topographic White","label_fr":"Topographique Blanc","label_ar":"طوبوغرافي أبيض","shortTag":"Topo White","swatchColors":["#E2E8F0","#334155"],"priceMad":160,"image":"/products/mousepad-topo-white.webp","inStock":true},
      {"id":"pad-anime-blue-eyes","label_en":"Anime Blue-Eyes Edition","label_fr":"Édition Anime Blue-Eyes","label_ar":"إصدار أنمي Blue-Eyes","shortTag":"Blue-Eyes","swatchColors":["#0F172A","#38BDF8"],"priceMad":180,"image":"/products/mousepad-anime-blue-eyes.webp","inStock":true}
    ]'::jsonb,
    '["800×300mm","Stitched Edge","Anti-Slip","Micro-Weave"]'::jsonb,
    false, false, true, 4
  ),
  (
    'all-in-one-mobile-gaming-pack',
    'all-in-one-mobile-gaming-pack',
    'bundles',
    'All-in-One Mobile Gaming Pack',
    'Pack Gaming Mobile Tout-en-Un',
    'باقة ألعاب الهاتف المتكاملة',
    'Complete mobile tournament kit: Hard Carry Case, DY68 Cooler, Multi-Color Finger Sleeves, Screen Cleaner, and Gaming Powder.',
    'Kit mobile complet : Étui de transport rigide, Refroidisseur DY68, Doigtiers multicolores, Nettoyant écran et Poudre gaming.',
    'طقم كامل للاعبي الهاتف: حافظة صلبة، مبرد DY68، أغطية أصابع متعددة الألوان، منظف شاشة، وبودرة لعب احترافية.',
    320,
    390,
    '/products/bundle-all-in-one-mobile.webp',
    '[
      {"id":"mobile-pack-standard","label_en":"Complete Pack (Black Case)","label_fr":"Pack Complet (Étui Noir)","label_ar":"الباقة الكاملة (حافظة سوداء)","shortTag":"5-in-1 Pack","swatchColors":["#181B22","#38BDF8"],"priceMad":320,"image":"/products/bundle-all-in-one-mobile.webp","inStock":true},
      {"id":"mobile-pack-pro","label_en":"Pro Pack (+ Extra Sleeves)","label_fr":"Pack Pro (+ Doigtiers Extra)","label_ar":"باقة برو (+ أغطية إضافية)","shortTag":"Pro Kit","swatchColors":["#0F172A","#7DD3FC"],"priceMad":350,"image":"/products/bundle-all-in-one-mobile.webp","inStock":true}
    ]'::jsonb,
    '["5 Items Included","Carry Case","DY68 Cooler","Save 70 MAD"]'::jsonb,
    true, false, true, 5
  ),
  (
    'desk-setup-bundle',
    'desk-setup-bundle',
    'bundles',
    'Desk Setup Bundle',
    'Pack Setup Bureau',
    'باقة المكتب المتكاملة',
    'Instant esports desk upgrade pairing the Free Wolf K8 Mechanical Keyboard with your choice of XXL Gaming Mousepad (800×300mm).',
    'Amélioration immédiate de votre bureau : Clavier Mécanique Free Wolf K8 + Tapis Gaming XXL (800×300mm) au choix.',
    'ترقية فورية لمكتب الألعاب تجمع بين كيبورد Free Wolf K8 الميكانيكي واختيارك من ماوس باد XXL بمقاس 800×300 مم.',
    590,
    650,
    '/products/bundle-k8-blueberry-topo-white.webp',
    '[
      {"id":"desk-blueberry-white","label_en":"K8 Blueberry + Topo White","label_fr":"K8 Blueberry + Topo Blanc","label_ar":"K8 بلوبيري + طوبوغرافي أبيض","shortTag":"Blueberry + White","swatchColors":["#1E3A5F","#E2E8F0"],"priceMad":590,"image":"/products/bundle-k8-blueberry-topo-white.webp","inStock":true},
      {"id":"desk-black-topo","label_en":"K8 Matte Black + Topo Black","label_fr":"K8 Noir Mat + Topo Noir","label_ar":"K8 أسود + طوبوغرافي أسود","shortTag":"Black + Black","swatchColors":["#181B22","#475569"],"priceMad":590,"image":"/products/bundle-k8-black-topo-black.webp","inStock":true},
      {"id":"desk-black-anime","label_en":"K8 Matte Black + Anime Blue-Eyes","label_fr":"K8 Noir Mat + Anime Blue-Eyes","label_ar":"K8 أسود + أنمي Blue-Eyes","shortTag":"Black + Anime","swatchColors":["#0F172A","#38BDF8"],"priceMad":610,"image":"/products/bundle-k8-black-anime.webp","inStock":true}
    ]'::jsonb,
    '["Best Value","K8 + XXL Mat","Save 60 MAD","Matched Style"]'::jsonb,
    false, true, true, 6
  )
on conflict (id) do update set
  slug = excluded.slug,
  category = excluded.category,
  name_en = excluded.name_en,
  name_fr = excluded.name_fr,
  name_ar = excluded.name_ar,
  description_en = excluded.description_en,
  description_fr = excluded.description_fr,
  description_ar = excluded.description_ar,
  price_mad = excluded.price_mad,
  compare_at_mad = excluded.compare_at_mad,
  image_url = excluded.image_url,
  variants = excluded.variants,
  spec_pills = excluded.spec_pills,
  is_hero_highlight = excluded.is_hero_highlight,
  is_best_value = excluded.is_best_value,
  in_stock = excluded.in_stock,
  sort_order = excluded.sort_order;
