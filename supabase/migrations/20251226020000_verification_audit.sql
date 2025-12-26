
-- Create enum for verification event types
create type public.verification_event_type as enum (
  'send_code',
  'resend_code', 
  'verify_attempt',
  'verify_success',
  'verify_failure'
);

-- Create table for verification audit logs
create table if not exists public.verification_audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  event_type verification_event_type not null,
  ip_address text,
  user_agent text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.verification_audit_logs enable row level security;

-- Policies
-- Admins can view all logs (if we had admin role, for now just authenticated users can view their own?)
-- Actually, these logs are system level. Users probably shouldn't see them directly unless it's "my login history".
-- Let's allow users to see their own logs.

create policy "Users can view own verification logs"
  on public.verification_audit_logs for select
  using (auth.uid() = user_id);

-- Service role can insert and view all
-- (Implicit)

-- Indexes
create index idx_verification_audit_email on public.verification_audit_logs(email);
create index idx_verification_audit_user_id on public.verification_audit_logs(user_id);
create index idx_verification_audit_created_at on public.verification_audit_logs(created_at);
