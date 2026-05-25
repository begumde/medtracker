import * as Linking from 'expo-linking';

/** E-posta doğrulama / magic link sonrası dönüş adresi (app.json scheme: medtrack). */
export function getAuthRedirectUrl(): string {
  return Linking.createURL('/auth/callback');
}
