-- TİTCK KÜB/KT referans kataloğu (read-only for app users; manual insert via dashboard)

create extension if not exists pg_trgm;

create table public.drug_reference (
  id uuid primary key default gen_random_uuid(),
  drug_name text not null,
  active_ingredient text,
  company_name text,
  kub_approved_at date,
  kt_approved_at date,
  kub_document_url text,
  kt_document_url text,
  source text not null default 'titck',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index drug_reference_drug_name_trgm_idx
  on public.drug_reference using gin (drug_name gin_trgm_ops);

create index drug_reference_active_ingredient_trgm_idx
  on public.drug_reference using gin (active_ingredient gin_trgm_ops);

create trigger drug_reference_set_updated_at
  before update on public.drug_reference
  for each row execute function public.set_updated_at();

alter table public.drug_reference enable row level security;

create policy drug_reference_select_authenticated on public.drug_reference
  for select to authenticated using (true);
