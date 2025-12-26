
create table if not exists public.citations (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id) on delete cascade not null,
  doi text,
  metadata jsonb default '{}'::jsonb,
  bibtex text,
  style text default 'apa',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.citations enable row level security;

-- Policies
create policy "Users can view citations for their documents"
  on public.citations for select
  using (
    exists (
      select 1 from public.documents
      where documents.id = citations.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert citations for their documents"
  on public.citations for insert
  with check (
    exists (
      select 1 from public.documents
      where documents.id = citations.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can update citations for their documents"
  on public.citations for update
  using (
    exists (
      select 1 from public.documents
      where documents.id = citations.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can delete citations for their documents"
  on public.citations for delete
  using (
    exists (
      select 1 from public.documents
      where documents.id = citations.document_id
      and documents.user_id = auth.uid()
    )
  );
