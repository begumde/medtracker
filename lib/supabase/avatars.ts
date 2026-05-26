import { File } from 'expo-file-system';

import { supabase } from '@/lib/supabase/client';

export const AVATAR_BUCKET = 'avatars';
const SIGNED_URL_TTL_SEC = 60 * 60 * 24;

export function avatarObjectPath(userId: string): string {
  return `${userId}/avatar.jpg`;
}

export async function getAvatarSignedUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SEC);

  if (error) {
    console.warn('Avatar signed URL:', error.message);
    return null;
  }
  return data.signedUrl;
}

/** RN'de fetch+blob ArrayBuffer hatası verir; expo-file-system File kullan. */
async function readUriAsArrayBuffer(uri: string): Promise<ArrayBuffer> {
  const file = new File(uri);
  return file.arrayBuffer();
}

export async function uploadAvatarFromUri(
  userId: string,
  localUri: string
): Promise<{ path: string; signedUrl: string }> {
  const path = avatarObjectPath(userId);
  const bytes = await readUriAsArrayBuffer(localUri);

  const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, bytes, {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (uploadError) throw uploadError;

  const signedUrl = await getAvatarSignedUrl(path);
  if (!signedUrl) {
    throw new Error('Profil fotoğrafı URL oluşturulamadı.');
  }

  const { error: dbError } = await supabase
    .from('users')
    .update({ avatar_path: path })
    .eq('id', userId);

  if (dbError) throw dbError;

  return { path, signedUrl };
}

export async function removeAvatar(userId: string, path: string | null): Promise<void> {
  if (path) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path]);
  }

  const { error } = await supabase
    .from('users')
    .update({ avatar_path: null })
    .eq('id', userId);

  if (error) throw error;
}
