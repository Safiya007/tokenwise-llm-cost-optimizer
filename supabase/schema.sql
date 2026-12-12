create extension if not exists pgcrypto;
create table if not exists public.reports (
 id uuid primary key default gen_random_uuid(),
 report jsonb not null,
 public_data jsonb not null,
 created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
-- No anon policies: reads/writes occur through server-side service-role API only.
create table if not exists public.leads (
 id uuid primary key default gen_random_uuid(),
 report_id uuid references public.reports(id) on delete set null,
 email text not null,
 company text,
 role text,
 spend_band text,
 created_at timestamptz not null default now()
);
alter table public.leads enable row level security;

-- Atomic daily AI budget reservation. Reserve a conservative $0.08 per request
-- (up to 6k input chars/tokens and 1k output tokens at a deliberately high rate).
create table if not exists public.ai_daily_budget (
 day date primary key default (now() at time zone 'utc')::date,
 reserved_usd numeric(10,4) not null default 0
);
alter table public.ai_daily_budget enable row level security;
create or replace function public.reserve_ai_budget(p_amount_usd numeric, p_daily_cap_usd numeric)
returns boolean language plpgsql security definer set search_path = public as $$
declare current_reserved numeric;
begin
  insert into public.ai_daily_budget(day,reserved_usd)
  values ((now() at time zone 'utc')::date,0)
  on conflict (day) do nothing;
  select reserved_usd into current_reserved from public.ai_daily_budget
  where day=(now() at time zone 'utc')::date for update;
  if current_reserved + p_amount_usd > p_daily_cap_usd then return false; end if;
  update public.ai_daily_budget set reserved_usd=reserved_usd+p_amount_usd
  where day=(now() at time zone 'utc')::date;
  return true;
end; $$;
revoke all on function public.reserve_ai_budget(numeric,numeric) from public, anon, authenticated;
grant execute on function public.reserve_ai_budget(numeric,numeric) to service_role;
