# MedTrack

Akıllı ilaç hatırlatma ve takip uygulaması (Expo + React Native).
Akıllı ilaç hatırlatma ve takip uygulaması (Expo + React Native). Test

## Özellikler (MVP)

- 3 adımlı onboarding (isim/yaş, bildirim izni, ilk ilaç)
- Misafir modu — giriş zorunlu değil
- Yerel ilaç depolama (AsyncStorage)
- Yerel bildirim hatırlatmaları (expo-notifications)

## Ertelenen

- **TITCK ilaç araması** — MVP kapsamı dışında; ilaçlar manuel girilir
- Supabase auth ve bulut senkronizasyonu (Faz 2)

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
  auth/           # Hesap oluşturma (Faz 2 placeholder)
lib/storage/      # AsyncStorage CRUD
store/            # Zustand onboarding state
```
