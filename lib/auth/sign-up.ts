import type { AuthResponse } from '@supabase/supabase-js';

/**
 * Supabase, e-posta numaralandırmasını önlemek için mevcut hesapta hata döndürmez;
 * user.identities boş dizidir.
 */
export function isEmailAlreadyRegistered(data: AuthResponse['data']): boolean {
  if (!data.user) return false;
  return (data.user.identities?.length ?? 0) === 0;
}
