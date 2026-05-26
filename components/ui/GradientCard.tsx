import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { radii, shadows } from '@/constants/theme';

interface GradientCardProps {
  colors: readonly [string, string, ...string[]];
  style?: ViewStyle;
  fill?: boolean;
  children: React.ReactNode;
}

export function GradientCard({ colors, style, fill, children }: GradientCardProps) {
  return (
    <View style={[styles.shadow, fill && styles.fill, style]}>
      <LinearGradient
        colors={[...colors]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, fill && styles.fill]}>
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radii.card,
    ...shadows.card,
  },
  card: {
    borderRadius: radii.card,
    padding: 16,
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
  },
});
