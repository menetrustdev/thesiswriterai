
-- Create email_verifications table for 6-digit codes
create table if not exists public.email_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  email text not null,
  verification_code text not null,
  purpose text not null check (purpose in ('signup', 'login')),
  verified boolean default false,
  attempts int default 0,
  created_at timestamptz default now(),
  expires_at timestamptz not null,
  verified_at timestamptz
);

-- RLS Policies
alter table public.email_verifications enable row level security;

-- Users can insert their own verification requests (usually via Edge Function, but good to have)
create policy "Users can view own verifications"
  on public.email_verifications for select
  using (auth.uid() = user_id);

-- Only service role should typically update/verify, but we allow user to read.

-- Index for faster lookups
create index if not exists email_verifications_user_code_idx 
  on public.email_verifications (user_id, verification_code, purpose);
