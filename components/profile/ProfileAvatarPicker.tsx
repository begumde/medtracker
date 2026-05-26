import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Device from 'expo-device';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { colors } from '@/constants/theme';
import { getSessionUserId } from '@/lib/supabase/auth';
import { getAvatarSignedUrl, removeAvatar, uploadAvatarFromUri } from '@/lib/supabase/avatars';
import type { UserProfile } from '@/types';

interface ProfileAvatarPickerProps {
  profile: UserProfile;
  onProfileChange: (profile: UserProfile) => void;
}

export function ProfileAvatarPicker({ profile, onProfileChange }: ProfileAvatarPickerProps) {
  const [uploading, setUploading] = useState(false);
  const cameraAvailable = Device.isDevice;

  const showPicker = () => {
    const options: { text: string; style?: 'destructive' | 'cancel'; onPress?: () => void }[] = [
      { text: 'Galeriden seç', onPress: () => void pickImage(false) },
    ];

    if (cameraAvailable) {
      options.push({ text: 'Fotoğraf çek', onPress: () => void pickImage(true) });
    }

    if (profile.avatarPath || profile.avatarUrl) {
      options.push({
        text: 'Fotoğrafı kaldır',
        style: 'destructive',
        onPress: () => void handleRemove(),
      });
    }

    options.push({ text: 'İptal', style: 'cancel' });
    Alert.alert('Profil fotoğrafı', undefined, options);
  };

  const pickImage = async (useCamera: boolean) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('İzin gerekli', 'Profil fotoğrafı için kamera veya galeri izni verin.');
      return;
    }

    let result: ImagePicker.ImagePickerResult;
    try {
      result = useCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (useCamera && message.toLowerCase().includes('simulator')) {
        Alert.alert(
          'Kamera kullanılamıyor',
          'Simülatörde kamera yok. Galeriden seçin veya gerçek cihazda deneyin.'
        );
        return;
      }
      throw err;
    }

    if (result.canceled || !result.assets[0]) return;

    const userId = await getSessionUserId();
    if (!userId) {
      Alert.alert('Oturum gerekli', 'Fotoğraf yüklemek için giriş yapın.');
      return;
    }

    setUploading(true);
    try {
      const { path, signedUrl } = await uploadAvatarFromUri(userId, result.assets[0].uri);
      onProfileChange({
        ...profile,
        avatarPath: path,
        avatarUrl: signedUrl,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fotoğraf yüklenemedi.';
      Alert.alert('Hata', message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    const userId = await getSessionUserId();
    if (!userId) return;

    setUploading(true);
    try {
      await removeAvatar(userId, profile.avatarPath ?? null);
      onProfileChange({
        ...profile,
        avatarPath: null,
        avatarUrl: null,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fotoğraf kaldırılamadı.';
      Alert.alert('Hata', message);
    } finally {
      setUploading(false);
    }
  };

  const initial = profile.displayName.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={showPicker}
        disabled={uploading}
        accessibilityRole="button"
        accessibilityLabel="Profil fotoğrafını değiştir"
        style={styles.avatarPress}>
        {profile.avatarUrl ? (
          <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImage} contentFit="cover" />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.initial}>{initial}</Text>
          </View>
        )}
        <View style={styles.badge}>
          {uploading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <MaterialCommunityIcons name="camera" size={18} color={colors.white} />
          )}
        </View>
      </Pressable>
      <Text style={styles.hint}>Fotoğrafa dokunarak değiştirin</Text>
    </View>
  );
}

export async function refreshProfileAvatarUrl(profile: UserProfile): Promise<UserProfile> {
  if (!profile.avatarPath) return { ...profile, avatarUrl: null };
  const avatarUrl = await getAvatarSignedUrl(profile.avatarPath);
  return { ...profile, avatarUrl };
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarPress: {
    position: 'relative',
  },
  avatarImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.border,
  },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#EDE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.primaryStart,
  },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryStart,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.white,
  },
  hint: {
    marginTop: 10,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
