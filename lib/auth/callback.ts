import * as Linking from 'expo-linking';

import { supabase } from '@/lib/supabase/client';

function parseAuthParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};

  const { queryParams } = Linking.parse(url);
  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (typeof value === 'string') params[key] = value;
    }
  }

  const hashIndex = url.indexOf('#');
  const queryIndex = url.indexOf('?');
  const segments: string[] = [];

  if (queryIndex !== -1) {
    const end = hashIndex !== -1 ? hashIndex : url.length;
    segments.push(url.slice(queryIndex + 1, end));
  }
  if (hashIndex !== -1) {
    segments.push(url.slice(hashIndex + 1));
  }

  for (const segment of segments) {
    const search = new URLSearchParams(segment);
    search.forEach((value, key) => {
      params[key] = value;
    });
  }

  return params;
}

/** Token veya hata parametresi içeren doğrulama deep link'i. */
export function isAuthVerificationUrl(url: string): boolean {
  if (!url.includes('auth/callback')) return false;
  const params = parseAuthParams(url);
  return Boolean(
    params.code ||
    (params.access_token && params.refresh_token) ||
    params.error ||
    params.error_description
  );
}

let exchangeInFlight = false;

export async function createSessionFromAuthUrl(
  url: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (exchangeInFlight) {
    return { ok: true };
  }

  const params = parseAuthParams(url);

  const errorDescription = params.error_description ?? params.error;
  if (errorDescription) {
    return { ok: false, message: decodeURIComponent(errorDescription.replace(/\+/g, ' ')) };
  }

  if (params.code) {
    exchangeInFlight = true;
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(params.code);
      if (error) return { ok: false, message: error.message };
      return { ok: true };
    } finally {
      exchangeInFlight = false;
    }
  }

  if (params.access_token && params.refresh_token) {
    const { error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  }

  return { ok: false, message: 'Geçersiz doğrulama bağlantısı.' };
}

export const AUTH_CALLBACK_MIN_DISPLAY_MS = 3000;

export function waitMinDisplayTime(startedAt: number): Promise<void> {
  const remaining = AUTH_CALLBACK_MIN_DISPLAY_MS - (Date.now() - startedAt);
  if (remaining <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, remaining));
}
