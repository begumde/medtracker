# MedTrack

Akıllı ilaç hatırlatma ve takip uygulaması (Expo + React Native).

## Özellikler (MVP)

- 3 adımlı onboarding (isim/yaş, bildirim izni, ilk ilaç)
- Supabase ile zorunlu giriş / kayıt
- Yerel ilaç depolama (AsyncStorage)
- Yerel bildirim hatırlatmaları (expo-notifications)

## Ertelenen

- **TITCK ilaç araması** — MVP kapsamı dışında; ilaçlar manuel girilir
- Bulut senkronizasyonu (Faz 2)

## Geliştirme

```bash
npm install
npm start
```

## Proje yapısı

```
app/
  onboarding/     # welcome, notifications, first-medication
  (tabs)/         # Bugün, Ayarlar
  auth/           # Giriş, kayıt, e-posta doğrulama
lib/storage/      # AsyncStorage CRUD
store/            # Zustand onboarding state
```
