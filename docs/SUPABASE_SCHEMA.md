# Supabase şema kurulumu

## 1. Migration çalıştır

Supabase Dashboard → **SQL Editor** → New query → [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) içeriğini yapıştırıp **Run**.

Ardından [`002_auth_user_trigger.sql`](../supabase/migrations/002_auth_user_trigger.sql) dosyasını da çalıştırın (yeni kayıt olan auth kullanıcıları için otomatik `public.users` satırı + mevcut hesaplar için backfill).

Oluşan tablolar:

| Tablo | Açıklama |
|-------|----------|
| `public.users` | Profil + onboarding (1:1 `auth.users`) |
| `public.user_medications` | İlaçlar |
| `public.user_schedules` | Hatırlatma programları |
| `public.user_dose_logs` | Doz kayıtları (UI sonra) |

Tüm tablolarda **RLS** açıktır; kullanıcı yalnızca kendi `auth.uid()` satırlarını görür.

## 2. Ortam değişkenleri

`.env` dosyasında:

```env
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

## 3. Uygulama davranışı

- Giriş yapılmışken veri **yalnızca Supabase**'den okunur/yazılır.
- Auth öncesi cihazda kalan AsyncStorage verisi oturum açılınca **silinir**; buluta taşınmaz.
- Çıkış yapınca yerel misafir verisi de temizlenir.

## 4. Kod yapısı

```
lib/supabase/
  auth.ts          # getSessionUserId
  users.ts         # public.users CRUD
  medications.ts   # user_medications + user_schedules
  dose-logs.ts     # user_dose_logs (hazır, UI yok)
  sync.ts          # (yalnızca çıkışta bayrak temizliği)
  clear-device-data.ts  # auth öncesi AsyncStorage temizliği
lib/storage/
  medications.ts   # remote veya local facade
  profile.ts
  local/           # AsyncStorage yedek / offline
```

## 5. E-posta auth

Bkz. [SUPABASE_AUTH_SETUP.md](./SUPABASE_AUTH_SETUP.md)
