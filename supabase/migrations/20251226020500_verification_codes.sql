
create table if not exists public.verification_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  code text not null,
  expires_at timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.verification_codes enable row level security;

-- Policies: NO ACCESS for public/authenticated users. Only Service Role can access.
-- We do not add any policies for "anon" or "authenticated" roles. 
-- By default, this means they cannot access the table.
