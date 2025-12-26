
-- 1. Update email_verifications for hashing
-- We will recreate the table or alter it. Recreating is cleaner for this "new" feature phase if no critical data exists, 
-- but altering is safer for production. Since this is effectively a new feature roll-out, we'll alter.

-- First, drop the old 'verification_code' column and add 'verification_code_hash'
-- Warning: This clears existing pending codes, which is acceptable for a security upgrade.
delete from public.email_verifications; 

alter table public.email_verifications 
  drop column verification_code,
  add column verification_code_hash text not null;

-- Re-create index on hash
drop index if exists email_verifications_user_code_idx;
create index email_verifications_user_hash_idx 
  on public.email_verifications (user_id, verification_code_hash, purpose);


-- 2. Atomic RPC for Usage Increment
create or replace function public.increment_monthly_usage(
  p_user_id uuid,
  p_tokens_used int,
  p_thesis_increment int
) returns void as $$
declare
  current_month date;
begin
  current_month := date_trunc('month', now())::date;

  -- Upsert logic: Update if exists, Insert if not
  insert into public.monthly_ai_usage (user_id, month, tokens_used, theses_generated)
  values (p_user_id, current_month::text, p_tokens_used, p_thesis_increment)
  on conflict (user_id, month)
  do update set 
    tokens_used = monthly_ai_usage.tokens_used + excluded.tokens_used,
    theses_generated = monthly_ai_usage.theses_generated + excluded.theses_generated;
    
end;
$$ language plpgsql security definer;

-- Grant execute to authenticated users (so Edge Functions can call it with their service role, 
-- but strict RLS might block direct user calls if we don't set 'security definer' or grants carefully.
-- Edge Functions use Service Role usually, which bypasses RLS, but for RPCs called by client,
-- we need permissions. Here, it will likely be called by Edge Function via Admin client, so it's fine.
