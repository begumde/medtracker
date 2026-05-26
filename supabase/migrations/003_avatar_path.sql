alter table public.users
  add column if not exists avatar_path text;

comment on column public.users.avatar_path is 'Supabase Storage path, e.g. {user_id}/avatar.jpg';
