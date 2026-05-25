# Supabase Auth — E-posta doğrulama ve deep link

## Uygulamada redirect adresi

Kayıt sırasında kod şu adresi kullanır (development build):

```
medtrack://auth/callback
```

Expo Go kullanıyorsanız adres `exp://.../--/auth/callback` benzeri olur. Terminalde `npx expo start` çıktısındaki URL’yi Supabase’e de ekleyin.

Kayıt ekranında görmek için geçici olarak `console.log(getAuthRedirectUrl())` kullanabilirsiniz.

---

## Supabase Dashboard adımları

### 1. URL Configuration

**Authentication → URL Configuration**

| Alan | Değer |
|------|--------|
| **Site URL** | `medtrack://auth/callback` |
| **Redirect URLs** | Aşağıdakileri tek tek ekleyin |

**Redirect URLs** (Allow list):

```
medtrack://**
medtrack://auth/callback
```

Expo Go ile test:

```
exp://**
```

Simulator için (Expo start çıktınıza göre, örnek):

```
exp://127.0.0.1:8081/--/auth/callback
```

`localhost:3000` artık zorunlu değil; kaldırabilir veya sadece web testi için bırakabilirsiniz.

### 2. Google ile giriş

**Google Cloud Console**

1. [Google Cloud Console](https://console.cloud.google.com/) → OAuth consent screen (External, test kullanıcısı ekleyin).
2. **Credentials → Create OAuth client ID → Web application**.
3. **Authorized redirect URIs** (zorunlu):

   ```
   https://<PROJECT_REF>.supabase.co/auth/v1/callback
   ```

   `PROJECT_REF`: Supabase → Project Settings → Reference ID.

**Supabase Dashboard**

1. **Authentication → Providers → Google** → Enable.
2. Google **Client ID** ve **Client Secret** yapıştırın.
3. Redirect URLs (yukarıdaki `medtrack://**` ve Expo Go `exp://**`) aynı kalmalı.

Uygulama: `lib/auth/google.ts` + auth ekranlarındaki **Google ile devam et** butonu.

### 3. E-posta doğrulama

**Authentication → Providers → Email**

- Email açık
- **Confirm email**: Açık (doğrulama maili için)

### 4. SMTP (Resend)

**Project Settings → Authentication → SMTP**

- Sender: Resend’de doğrulanmış adres (ör. `onboarding@resend.dev` veya kendi domain)
- Host: `smtp.resend.com`, port `465`, user `resend`, password = API key

### 5. E-posta şablonu (isteğe bağlı)

**Authentication → Email Templates → Confirm signup**

Link `{{ .ConfirmationURL }}` kullanır; redirect otomatik `emailRedirectTo` ile gelir.

---

## Test

1. Uygulamayı yeniden başlatın (`npx expo start -c`).
2. Yeni e-posta ile kayıt olun (eski doğrulama linkleri geçersizdir).
3. Maildeki linke **bir kez** tıklayın (Mail önizlemesi linki tüketebilir).
4. Uygulama açılmalı → “Hesabınız doğrulanıyor…” → onboarding veya ana ekran.

Sorun olursa: **Authentication → Logs** ve Resend loglarına bakın.
