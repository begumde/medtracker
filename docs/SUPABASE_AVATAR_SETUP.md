# Profil fotoğrafı kurulumu

Supabase SQL Editor'de sırayla çalıştırın:

1. [`003_avatar_path.sql`](../supabase/migrations/003_avatar_path.sql)
2. [`004_storage_avatars_policies.sql`](../supabase/migrations/004_storage_avatars_policies.sql) — bucket zaten varsa INSERT satırını atlayın

Bucket: **avatars**, **private**.

Uygulama: `npx expo start -c`
