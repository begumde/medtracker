-- MedTrack initial schema (public)
-- Run in Supabase SQL Editor after Auth is enabled.

-- ---------------------------------------------------------------------------
-- users (app profile, 1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  age smallint not null check (age >= 1 and age <= 120),
  kvkk_accepted_at timestamptz,
  medical_disclaimer_accepted_at timestamptz,
  onboarding_completed_at timestamptz,
  notification_permission text not null default 'undetermined'
    check (notification_permission in ('granted', 'denied', 'undetermined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- user_medications
-- ---------------------------------------------------------------------------
create table public.user_medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  dose text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index user_medications_user_id_created_at_idx
  on public.user_medications (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- user_schedules
-- ---------------------------------------------------------------------------
create table public.user_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  medication_id uuid not null references public.user_medications (id) on delete cascade,
  time text not null,
  start_date date not null,
  end_date date not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_schedules_date_range_check check (end_date >= start_date)
);

create index user_schedules_user_medication_idx
  on public.user_schedules (user_id, medication_id);

create index user_schedules_user_dates_idx
  on public.user_schedules (user_id, start_date, end_date);

-- ---------------------------------------------------------------------------
-- user_dose_logs
-- ---------------------------------------------------------------------------
create table public.user_dose_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  medication_id uuid not null references public.user_medications (id) on delete cascade,
  schedule_id uuid references public.user_schedules (id) on delete set null,
  scheduled_at timestamptz not null,
  taken_at timestamptz,
  status text not null check (status in ('taken', 'missed', 'skipped')),
  created_at timestamptz not null default now(),
  constraint user_dose_logs_unique_slot unique (user_id, schedule_id, scheduled_at)
);

create index user_dose_logs_user_scheduled_idx
  on public.user_dose_logs (user_id, scheduled_at desc);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_set_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create trigger user_medications_set_updated_at
  before update on public.user_medications
  for each row execute function public.set_updated_at();

create trigger user_schedules_set_updated_at
  before update on public.user_schedules
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.user_medications enable row level security;
alter table public.user_schedules enable row level security;
alter table public.user_dose_logs enable row level security;

-- users
create policy users_select_own on public.users
  for select using (id = auth.uid());

create policy users_insert_own on public.users
  for insert with check (id = auth.uid());

create policy users_update_own on public.users
  for update using (id = auth.uid()) with check (id = auth.uid());

-- user_medications
create policy user_medications_select_own on public.user_medications
  for select using (user_id = auth.uid());

create policy user_medications_insert_own on public.user_medications
  for insert with check (user_id = auth.uid());

create policy user_medications_update_own on public.user_medications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy user_medications_delete_own on public.user_medications
  for delete using (user_id = auth.uid());

-- user_schedules
create policy user_schedules_select_own on public.user_schedules
  for select using (user_id = auth.uid());

create policy user_schedules_insert_own on public.user_schedules
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.user_medications m
      where m.id = medication_id and m.user_id = auth.uid()
    )
  );

create policy user_schedules_update_own on public.user_schedules
  for update using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.user_medications m
      where m.id = medication_id and m.user_id = auth.uid()
    )
  );

create policy user_schedules_delete_own on public.user_schedules
  for delete using (user_id = auth.uid());

-- user_dose_logs
create policy user_dose_logs_select_own on public.user_dose_logs
  for select using (user_id = auth.uid());

create policy user_dose_logs_insert_own on public.user_dose_logs
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.user_medications m
      where m.id = medication_id and m.user_id = auth.uid()
    )
  );

create policy user_dose_logs_update_own on public.user_dose_logs
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy user_dose_logs_delete_own on public.user_dose_logs
  for delete using (user_id = auth.uid());
