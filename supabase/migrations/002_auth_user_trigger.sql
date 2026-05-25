-- Otomatik public.users satırı: auth.users oluşunca profil kaydı açılır.
-- Mevcut auth kullanıcıları için bir kez çalıştırılabilir (aşağıdaki backfill).

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, display_name, age)
  values (new.id, 'Kullanıcı', 18)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- Mevcut hesaplar (migration öncesi kayıt olanlar) için profil satırı
insert into public.users (id, display_name, age)
select id, 'Kullanıcı', 18
from auth.users
where id not in (select id from public.users)
on conflict (id) do nothing;
