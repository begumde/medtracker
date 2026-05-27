# Supabase şema kurulumu

## 1. Migration çalıştır

Supabase Dashboard → **SQL Editor** → New query → [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql) içeriğini yapıştırıp **Run**.

Ardından [`002_auth_user_trigger.sql`](../supabase/migrations/002_auth_user_trigger.sql) dosyasını da çalıştırın (yeni kayıt olan auth kullanıcıları için otomatik `public.users` satırı + mevcut hesaplar için backfill).

[`005_drug_reference.sql`](../supabase/migrations/005_drug_reference.sql) dosyasını çalıştırın (TİTCK ilaç rehberi kataloğu).

Alternatif: hazır script dosyalarını sırayla çalıştırın:
- [`scripts/sql/001_drug_reference_setup.sql`](../scripts/sql/001_drug_reference_setup.sql) — tablo + RLS
- [`scripts/sql/002_drug_reference_insert_examples.sql`](../scripts/sql/002_drug_reference_insert_examples.sql) — örnek INSERT

Oluşan tablolar:

| Tablo | Açıklama |
|-------|----------|
| `public.users` | Profil + onboarding (1:1 `auth.users`) |
| `public.user_medications` | İlaçlar |
| `public.user_schedules` | Hatırlatma programları |
| `public.user_dose_logs` | Doz kayıtları (UI sonra) |
| `public.drug_reference` | TİTCK KÜB/KT referans kataloğu (salt okunur) |

Kullanıcı tablolarında **RLS** açıktır; kullanıcı yalnızca kendi `auth.uid()` satırlarını görür. `drug_reference` tablosu giriş yapmış kullanıcılara **salt okunur** (`SELECT` only).

## 1b. İlaç rehberi verisi (manuel)

[TİTCK KÜB/KT listesinden](https://www.titck.gov.tr/kubkt) kayıtları Supabase **Table Editor** veya **SQL Editor** ile ekleyin. Uygulama üzerinden yazma yoktur.

| TİTCK alanı | `drug_reference` kolonu |
|-------------|-------------------------|
| İlaç Adı | `drug_name` |
| Etkin Madde Adı | `active_ingredient` |
| Firma Adı | `company_name` |
| Küb Onay Tarihi | `kub_approved_at` |
| Kt Onay Tarihi | `kt_approved_at` |

Tarihler **ISO formatında** yazılmalı: `YYYY-MM-DD` (ör. TİTCK'teki `24-02-2026` → `2026-02-24`).
| Küb Dokümanı | `kub_document_url` |
| Kt Dokümanı | `kt_document_url` |

Örnek INSERT:

```sql
insert into public.drug_reference (
  drug_name,
  active_ingredient,
  company_name,
  kub_approved_at,
  kt_approved_at,
  kub_document_url,
  kt_document_url
) values (
  'Parol 500 mg Tablet',
  'Parasetamol',
  'Atabay Kimya San. ve Tic. A.Ş.',
  '2024-01-15',
  '2024-01-15',
  'https://www.titck.gov.tr/.../kub.pdf',
  'https://www.titck.gov.tr/.../kt.pdf'
);
```

PDF dosyaları TİTCK sunucusunda kalır; veritabanına yalnızca URL yazılır.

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
  drug-reference.ts # drug_reference arama (TİTCK rehberi)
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
