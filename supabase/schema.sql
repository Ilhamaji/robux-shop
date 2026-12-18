-- Tabel order untuk Supabase.
-- Jalankan di Supabase Dashboard > SQL Editor.
-- Akses hanya lewat service role key dari server (RLS tanpa policy publik).

create extension if not exists "pgcrypto";

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  invoice_id text not null unique,
  robux_amount integer not null check (robux_amount >= 20),
  price_idr integer not null check (price_idr > 0),
  status text not null default 'pending' check (
    status in (
      'pending',
      'paid',
      'processing',
      'delivered',
      'expired',
      'cancelled',
      'failed',
      'refunded'
    )
  ),
  roblox_username text not null,
  roblox_user_id bigint,
  roblox_display_name text,
  roblox_verified boolean not null default false,
  contact_email text,
  contact_whatsapp text,
  payment_provider text not null default 'midtrans',
  payment_method text,
  fee_idr integer not null default 0,
  payment_token text,
  payment_url text,
  paid_at timestamptz,
  delivered_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create index if not exists orders_status_idx
  on public.orders (status);

create index if not exists orders_username_idx
  on public.orders (lower(roblox_username));

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;

-- Migrasi untuk database yang dibuat sebelum kontak jadi opsional.
alter table public.orders alter column contact_whatsapp drop not null;

-- Migrasi untuk database lama: metode bayar + biaya layanan.
alter table public.orders
  add column if not exists payment_method text,
  add column if not exists fee_idr integer not null default 0;

-- Sengaja tidak ada policy: anon/authenticated tidak boleh baca/tulis.
-- Server memakai service role key yang melewati RLS.
