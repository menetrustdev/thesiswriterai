
-- 1. Thesis Jobs (Orchestration)
create table if not exists public.thesis_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  document_id uuid references public.documents not null,
  status text check (status in ('queued','running','failed','completed','cancelled')),
  current_stage text,
  progress int default 0,
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Subscription Plans
create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  stripe_product_id text not null,
  stripe_price_id text not null,
  monthly_token_limit int not null,
  monthly_thesis_limit int not null,
  price_usd numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. User Subscriptions
create table if not exists public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  stripe_customer_id text not null,
  stripe_subscription_id text not null,
  stripe_price_id text not null,
  status text check (status in ('active','trialing','past_due','canceled','incomplete')),
  current_period_start timestamp with time zone,
  current_period_end timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id)
);

-- 4. Monthly AI Usage
create table if not exists public.monthly_ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  month date not null,
  tokens_used int default 0,
  theses_generated int default 0,
  unique (user_id, month)
);

-- 5. AI Usage Logs
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, -- Intentionally no FK to auth.users to preserve logs if user deleted? Or keep FK? Let's use FK for consistency but on delete set null if needed. Actually explicit FK is safer for V1.
  document_id uuid references public.documents,
  tokens_in int,
  tokens_out int,
  model text,
  cost_estimate numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Token Topups
create table if not exists public.token_topups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  tokens int not null,
  stripe_payment_intent_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Reset Function
create or replace function public.reset_monthly_usage()
returns void language plpgsql as $$
begin
  insert into public.monthly_ai_usage (user_id, month)
  select id, date_trunc('month', now())::date
  from auth.users
  on conflict (user_id, month) do nothing;
end;
$$;

-- RLS Policies

-- thesis_jobs
alter table public.thesis_jobs enable row level security;
create policy "Users can view their own jobs" on public.thesis_jobs
  for select using (auth.uid() = user_id);

-- subscription_plans (Public read)
alter table public.subscription_plans enable row level security;
create policy "Anyone can view plans" on public.subscription_plans
  for select using (true);

-- user_subscriptions
alter table public.user_subscriptions enable row level security;
create policy "Users can view their own subscription" on public.user_subscriptions
  for select using (auth.uid() = user_id);

-- monthly_ai_usage
alter table public.monthly_ai_usage enable row level security;
create policy "Users can view their own usage" on public.monthly_ai_usage
  for select using (auth.uid() = user_id);

-- token_topups
alter table public.token_topups enable row level security;
create policy "Users can view their own topups" on public.token_topups
  for select using (auth.uid() = user_id);

-- Seed Plans
insert into public.subscription_plans (name, stripe_product_id, stripe_price_id, monthly_token_limit, monthly_thesis_limit, price_usd)
values
('Free', 'prod_free_placeholder', 'price_free_placeholder', 15000, 0, 0),
('Student', 'prod_student_placeholder', 'price_student_placeholder', 150000, 1, 12),
('Pro', 'prod_pro_placeholder', 'price_pro_placeholder', 500000, 4, 29);
