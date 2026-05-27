# MedTrack

Akıllı ilaç hatırlatma ve takip uygulaması (Expo + React Native).

## Özellikler (MVP)

- 3 adımlı onboarding (isim/yaş, bildirim izni, ilk ilaç)
- Supabase ile zorunlu giriş / kayıt
- Supabase PostgreSQL (`users`, `user_medications`, `user_schedules`, `user_dose_logs`) + RLS
- Oturum açıkken bulut senkronu; offline yedek (AsyncStorage)
- Yerel bildirim hatırlatmaları (expo-notifications)
- **İlaç Rehberi** tab'ı — TİTCK KÜB/KT referans araması (veri Supabase'e manuel eklenir)

## Ertelenen

- Doz kaydı UI (`user_dose_logs` tablosu hazır)

## Geliştirme

```bash
npm install
npm start
```

## Proje yapısı

```
app/
  onboarding/     # welcome, notifications, first-medication
  (tabs)/         # Bugün, Takvim, Rehber, Profil, Ayarlar
  auth/           # Giriş, kayıt, e-posta doğrulama
lib/supabase/     # Supabase CRUD + sync
lib/storage/      # Facade (remote veya AsyncStorage)
supabase/migrations/
store/            # Zustand onboarding state
```
