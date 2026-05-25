export function getAuthErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Bir hata oluştu. Lütfen tekrar deneyin.';
  }

  const message = 'message' in error && typeof error.message === 'string' ? error.message : '';

  if (message.includes('Invalid login credentials')) {
    return 'E-posta veya şifre hatalı.';
  }
  if (message.includes('User already registered')) {
    return 'Bu e-posta adresi zaten kayıtlı.';
  }
  if (message.includes('Password should be at least')) {
    return 'Şifre en az 6 karakter olmalı.';
  }
  if (message.includes('Unable to validate email address')) {
    return 'Geçerli bir e-posta adresi girin.';
  }
  if (message.includes('Email not confirmed')) {
    return 'E-posta adresinizi doğrulamanız gerekiyor.';
  }
  if (message.includes('Google girişi iptal')) {
    return 'Google girişi iptal edildi.';
  }
  if (message.includes('provider is not enabled')) {
    return 'Google girişi henüz etkin değil. Supabase ayarlarını kontrol edin.';
  }

  return message || 'Bir hata oluştu. Lütfen tekrar deneyin.';
}
