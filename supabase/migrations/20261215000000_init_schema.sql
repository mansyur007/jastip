-- Jastip lokal: skema awal
-- Semua nominal uang dalam Rupiah (bigint, tanpa desimal).
-- Satu akun auth = satu jastiper. Data dibatasi per pemilik via RLS.

-- ---------- Enums ----------
create type public.source_type as enum ('mall', 'event', 'outlet', 'pasar', 'kota_lain', 'lainnya');
create type public.trip_status as enum ('draft', 'open', 'closed', 'shopping', 'settling', 'done', 'cancelled');
create type public.fee_type as enum ('flat', 'percent', 'tiered');
create type public.item_status as enum ('available', 'sold_out', 'hidden');
create type public.order_status as enum (
  'pending_dp',      -- menunggu DP
  'dp_paid',         -- DP masuk
  'awaiting_payment',-- harga final keluar, menunggu pelunasan
  'paid',            -- lunas
  'shipped',         -- dikirim / siap diambil
  'done',
  'cancelled'
);
create type public.order_item_status as enum ('pending', 'bought', 'unavailable', 'replaced');
create type public.delivery_method as enum ('pickup', 'meetup', 'instant', 'kurir');
create type public.payment_type as enum ('dp', 'settlement', 'refund');
create type public.payment_method as enum ('transfer', 'qris', 'ewallet', 'cash');

-- ---------- Helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Trips (sesi Open Jastip) ----------
create table public.trips (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title         text not null,                       -- "Jastip Grand Indonesia 20 Des"
  source_type   public.source_type not null default 'mall',
  location      text,                                -- nama mall/event/kota
  trip_date     date,
  po_open_at    timestamptz,
  po_close_at   timestamptz,
  fee_type      public.fee_type not null default 'flat',
  fee_flat      bigint not null default 0 check (fee_flat >= 0),
  fee_percent   numeric(5,2) not null default 0 check (fee_percent >= 0),
  -- untuk fee_type = 'tiered': [{"max_price": 100000, "fee": 10000}, {"max_price": null, "fee": 20000}]
  fee_tiers     jsonb not null default '[]'::jsonb,
  dp_percent    numeric(5,2) not null default 50 check (dp_percent between 0 and 100),
  notes         text,
  status        public.trip_status not null default 'draft',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index trips_owner_idx on public.trips(owner_id);

-- ---------- Items (katalog per sesi) ----------
create table public.items (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips(id) on delete cascade,
  name          text not null,
  store         text,                                -- tenant/booth
  image_url     text,
  link          text,
  est_price     bigint not null default 0 check (est_price >= 0),
  fee_override  bigint check (fee_override >= 0),    -- null = pakai aturan fee sesi
  quota         int check (quota >= 0),              -- null = tanpa batas
  status        public.item_status not null default 'available',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index items_trip_idx on public.items(trip_id);

-- ---------- Customers ----------
create table public.customers (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name          text not null,
  phone         text,                                -- nomor WA
  instagram     text,
  address       text,
  city          text,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index customers_owner_idx on public.customers(owner_id);

-- ---------- Orders ----------
create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  trip_id         uuid not null references public.trips(id) on delete cascade,
  customer_id     uuid not null references public.customers(id) on delete restrict,
  code            text not null,                     -- kode pendek untuk rekap, mis. "GI-007"
  status          public.order_status not null default 'pending_dp',
  delivery_method public.delivery_method not null default 'kurir',
  shipping_fee    bigint not null default 0 check (shipping_fee >= 0),
  discount        bigint not null default 0 check (discount >= 0),
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (trip_id, code)
);
create index orders_trip_idx on public.orders(trip_id);
create index orders_customer_idx on public.orders(customer_id);

-- ---------- Order items ----------
create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  item_id       uuid references public.items(id) on delete set null,
  name          text not null,                       -- snapshot nama (atau item custom)
  qty           int not null default 1 check (qty > 0),
  est_price     bigint not null default 0 check (est_price >= 0),
  actual_price  bigint check (actual_price >= 0),    -- diisi saat belanja
  fee           bigint not null default 0 check (fee >= 0),
  status        public.order_item_status not null default 'pending',
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index order_items_order_idx on public.order_items(order_id);
create index order_items_item_idx on public.order_items(item_id);

-- ---------- Payments ----------
create table public.payments (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  type          public.payment_type not null,
  method        public.payment_method not null default 'transfer',
  amount        bigint not null check (amount > 0),  -- refund juga positif; arah dari type
  proof_url     text,
  paid_at       timestamptz not null default now(),
  note          text,
  created_at    timestamptz not null default now()
);
create index payments_order_idx on public.payments(order_id);

-- ---------- Shipments ----------
create table public.shipments (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  courier       text,                                -- JNE, J&T, GoSend, GrabExpress, ...
  tracking_no   text,
  shipped_at    timestamptz,
  delivered_at  timestamptz,
  note          text,
  created_at    timestamptz not null default now()
);
create index shipments_order_idx on public.shipments(order_id);

-- ---------- updated_at triggers ----------
create trigger trips_updated_at       before update on public.trips       for each row execute function public.set_updated_at();
create trigger items_updated_at       before update on public.items       for each row execute function public.set_updated_at();
create trigger customers_updated_at   before update on public.customers   for each row execute function public.set_updated_at();
create trigger orders_updated_at      before update on public.orders      for each row execute function public.set_updated_at();
create trigger order_items_updated_at before update on public.order_items for each row execute function public.set_updated_at();

-- ---------- Ownership helpers (security definer to avoid RLS recursion) ----------
create or replace function public.owns_trip(p_trip_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.trips t where t.id = p_trip_id and t.owner_id = (select auth.uid()));
$$;

create or replace function public.owns_order(p_order_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.orders o join public.trips t on t.id = o.trip_id
    where o.id = p_order_id and t.owner_id = (select auth.uid())
  );
$$;

create or replace function public.owns_customer(p_customer_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.customers c where c.id = p_customer_id and c.owner_id = (select auth.uid()));
$$;

-- ---------- RLS ----------
alter table public.trips       enable row level security;
alter table public.items       enable row level security;
alter table public.customers   enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.payments    enable row level security;
alter table public.shipments   enable row level security;

create policy "own trips" on public.trips for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "own customers" on public.customers for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "own items" on public.items for all to authenticated
  using (public.owns_trip(trip_id)) with check (public.owns_trip(trip_id));

create policy "own orders" on public.orders for all to authenticated
  using (public.owns_trip(trip_id))
  with check (public.owns_trip(trip_id) and public.owns_customer(customer_id));

create policy "own order_items" on public.order_items for all to authenticated
  using (public.owns_order(order_id)) with check (public.owns_order(order_id));

create policy "own payments" on public.payments for all to authenticated
  using (public.owns_order(order_id)) with check (public.owns_order(order_id));

create policy "own shipments" on public.shipments for all to authenticated
  using (public.owns_order(order_id)) with check (public.owns_order(order_id));

-- ---------- Rekap per order ----------
create or replace view public.order_summaries with (security_invoker = true) as
select
  o.id as order_id,
  o.trip_id,
  o.customer_id,
  o.code,
  o.status,
  coalesce(sum(coalesce(oi.actual_price, oi.est_price) * oi.qty) filter (where oi.status <> 'unavailable'), 0) as items_total,
  coalesce(sum(oi.fee * oi.qty) filter (where oi.status <> 'unavailable'), 0) as fee_total,
  o.shipping_fee,
  o.discount,
  coalesce((select sum(case p.type when 'refund' then -p.amount else p.amount end)
            from public.payments p where p.order_id = o.id), 0) as paid_total
from public.orders o
left join public.order_items oi on oi.order_id = o.id
group by o.id;
