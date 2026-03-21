-- ============================================================
--  Ledge — Supabase Schema
--  Copy and paste this entire file into the Supabase SQL Editor
--  (Dashboard → SQL Editor → New query → Run)
-- ============================================================


create extension if not exists pgcrypto;


-- ────────────────────────────────────────────────────────────
--  1. USERS
--     Mirrors auth.users so the app can store display info.
-- ────────────────────────────────────────────────────────────
create table if not exists public.users (
  id          uuid        primary key references auth.users (id) on delete cascade,
  email       text        not null,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
  before update on public.users
  for each row execute procedure public.set_updated_at();

-- Keep public.users in sync with auth.users
create or replace function public.sync_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    nullif(coalesce(new.raw_user_meta_data->>'full_name', ''), ''),
    nullif(coalesce(new.raw_user_meta_data->>'avatar_url', ''), '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        avatar_url = excluded.avatar_url,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.sync_auth_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.sync_auth_user();


-- ────────────────────────────────────────────────────────────
--  2. TRANSACTIONS
--     Every income or expense entry.
--     kind  : 'income' | 'expense'
--     category : food | groceries | income | entertainment |
--                transport | shopping | other
-- ────────────────────────────────────────────────────────────
create table if not exists public.transactions (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  title       text        not null,
  amount      numeric(12,2) not null check (amount >= 0),
  kind        text        not null check (kind in ('income', 'expense')),
  category    text        not null default 'other',
  date        date        not null default current_date,
  notes       text,
  created_at  timestamptz not null default now()
);

create index if not exists transactions_user_id_idx  on public.transactions (user_id);
create index if not exists transactions_date_idx      on public.transactions (date desc);
create index if not exists transactions_category_idx  on public.transactions (category);


-- ────────────────────────────────────────────────────────────
--  3. BUDGETS
--     Monthly spending caps per category.
-- ────────────────────────────────────────────────────────────
create table if not exists public.budgets (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  name        text        not null,
  color       text        not null default '#4a7c59',
  total       numeric(12,2) not null check (total > 0),
  created_at  timestamptz not null default now()
);

create index if not exists budgets_user_id_idx on public.budgets (user_id);

-- Convenience view: budgets with live spent + percentage
-- The app's BudgetProgress component reads: name, color, spent, total, pct
create or replace view public.budgets_with_progress
with (security_invoker = true) as
select
  b.id,
  b.user_id,
  b.name,
  b.color,
  b.total,
  coalesce(sum(t.amount), 0)::numeric(12,2) as spent,
  least(
    round(coalesce(sum(t.amount), 0) / b.total * 100, 1),
    100
  )::numeric(5,1) as pct
from public.budgets b
left join public.transactions t
  on  t.user_id   = b.user_id
  and lower(t.category) = lower(b.name)
  and t.kind      = 'expense'
  and date_trunc('month', t.date) = date_trunc('month', current_date)
group by b.id, b.user_id, b.name, b.color, b.total;

-- Convenience view: per-user monthly budget summary
-- Computes remaining balance as total budget minus spent.
create or replace view public.budget_balance_summary
with (security_invoker = true) as
select
  bwp.user_id,
  coalesce(sum(bwp.total), 0)::numeric(12,2) as total_budget,
  coalesce(sum(bwp.spent), 0)::numeric(12,2) as total_spent,
  (coalesce(sum(bwp.total), 0) - coalesce(sum(bwp.spent), 0))::numeric(12,2) as remaining_balance,
  case
    when coalesce(sum(bwp.total), 0) > 0 then
      least(round(coalesce(sum(bwp.spent), 0) / sum(bwp.total) * 100, 1), 100)::numeric(5,1)
    else 0::numeric(5,1)
  end as budget_used_pct
from public.budgets_with_progress bwp
group by bwp.user_id;


-- ────────────────────────────────────────────────────────────
--  4. SAVINGS GOALS
--     Long-term saving targets shown in the Savings section.
-- ────────────────────────────────────────────────────────────
create table if not exists public.savings_goals (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        not null references auth.users (id) on delete cascade,
  name            text        not null,
  target_amount   numeric(12,2) not null check (target_amount > 0),
  current_amount  numeric(12,2) not null default 0 check (current_amount >= 0),
  color           text        not null default '#4a7c59',
  created_at      timestamptz not null default now()
);

create index if not exists savings_goals_user_id_idx on public.savings_goals (user_id);


-- ────────────────────────────────────────────────────────────
--  5. ACCOUNTS
--     Bank accounts, credit cards, and wallets.
--     type : 'bank' | 'credit_card' | 'wallet'
-- ────────────────────────────────────────────────────────────
create table if not exists public.accounts (
  id            uuid          primary key default gen_random_uuid(),
  user_id       uuid          not null references auth.users (id) on delete cascade,
  name          text          not null,
  meta          text,                        -- e.g. "Visa ending in 1842"
  type          text          not null default 'bank'
                              check (type in ('bank', 'credit_card', 'wallet')),
  balance       numeric(12,2) not null default 0,
  credit_limit  numeric(12,2),               -- only relevant for credit_card
  color         text          not null default 'var(--sky-l)',
  created_at    timestamptz   not null default now()
);

create index if not exists accounts_user_id_idx on public.accounts (user_id);


-- ────────────────────────────────────────────────────────────
--  6. STORAGE
--     Public bucket for avatars, scoped so each user can only
--     manage files inside their own folder.
-- ────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;


-- ────────────────────────────────────────────────────────────
--  7. ROW LEVEL SECURITY
--     Each user can only read and write their own rows.
-- ────────────────────────────────────────────────────────────

-- users
alter table public.users enable row level security;

drop policy if exists "Users: select own row" on public.users;
create policy "Users: select own row"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "Users: update own row" on public.users;
create policy "Users: update own row"
  on public.users for update
  using (auth.uid() = id);

drop policy if exists "Users: insert own row" on public.users;
create policy "Users: insert own row"
  on public.users for insert
  with check (auth.uid() = id);


-- transactions
alter table public.transactions enable row level security;

drop policy if exists "Transactions: select own" on public.transactions;
create policy "Transactions: select own"
  on public.transactions for select
  using (auth.uid() = user_id);

drop policy if exists "Transactions: insert own" on public.transactions;
create policy "Transactions: insert own"
  on public.transactions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Transactions: update own" on public.transactions;
create policy "Transactions: update own"
  on public.transactions for update
  using (auth.uid() = user_id);

drop policy if exists "Transactions: delete own" on public.transactions;
create policy "Transactions: delete own"
  on public.transactions for delete
  using (auth.uid() = user_id);


-- budgets
alter table public.budgets enable row level security;

drop policy if exists "Budgets: select own" on public.budgets;
create policy "Budgets: select own"
  on public.budgets for select
  using (auth.uid() = user_id);

drop policy if exists "Budgets: insert own" on public.budgets;
create policy "Budgets: insert own"
  on public.budgets for insert
  with check (auth.uid() = user_id);

drop policy if exists "Budgets: update own" on public.budgets;
create policy "Budgets: update own"
  on public.budgets for update
  using (auth.uid() = user_id);

drop policy if exists "Budgets: delete own" on public.budgets;
create policy "Budgets: delete own"
  on public.budgets for delete
  using (auth.uid() = user_id);


-- savings_goals
alter table public.savings_goals enable row level security;

drop policy if exists "Savings: select own" on public.savings_goals;
create policy "Savings: select own"
  on public.savings_goals for select
  using (auth.uid() = user_id);

drop policy if exists "Savings: insert own" on public.savings_goals;
create policy "Savings: insert own"
  on public.savings_goals for insert
  with check (auth.uid() = user_id);

drop policy if exists "Savings: update own" on public.savings_goals;
create policy "Savings: update own"
  on public.savings_goals for update
  using (auth.uid() = user_id);

drop policy if exists "Savings: delete own" on public.savings_goals;
create policy "Savings: delete own"
  on public.savings_goals for delete
  using (auth.uid() = user_id);


-- accounts
alter table public.accounts enable row level security;

drop policy if exists "Accounts: select own" on public.accounts;
create policy "Accounts: select own"
  on public.accounts for select
  using (auth.uid() = user_id);

drop policy if exists "Accounts: insert own" on public.accounts;
create policy "Accounts: insert own"
  on public.accounts for insert
  with check (auth.uid() = user_id);

drop policy if exists "Accounts: update own" on public.accounts;
create policy "Accounts: update own"
  on public.accounts for update
  using (auth.uid() = user_id);

drop policy if exists "Accounts: delete own" on public.accounts;
create policy "Accounts: delete own"
  on public.accounts for delete
  using (auth.uid() = user_id);


-- storage.objects
drop policy if exists "Avatar images are publicly readable" on storage.objects;
create policy "Avatar images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload their own avatar images" on storage.objects;
create policy "Users can upload their own avatar images"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can update their own avatar images" on storage.objects;
create policy "Users can update their own avatar images"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can delete their own avatar images" on storage.objects;
create policy "Users can delete their own avatar images"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


-- ────────────────────────────────────────────────────────────
--  DONE
--  Tables created: users, transactions, budgets,
--                  savings_goals, accounts
--  Views created : budgets_with_progress,
--                  budget_balance_summary
--  Storage bucket: avatars
--  RLS enabled on all app tables
-- ────────────────────────────────────────────────────────────
