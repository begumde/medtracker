import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii } from '@/constants/theme';

interface AuthScreenProps {
  title: string;
  subtitle: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  children: React.ReactNode;
  footer?: React.ReactNode;
  contentStyle?: ViewStyle;
}

export function AuthScreen({
  title,
  subtitle,
  icon = 'pill',
  children,
  footer,
  contentStyle,
}: AuthScreenProps) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.primaryStart, colors.primaryEnd, '#6B5FD4']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.hero}>
        <SafeAreaView edges={['top']} style={styles.heroSafe}>
          <View style={styles.decorCircleLarge} />
          <View style={styles.decorCircleSmall} />
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons name={icon} size={48} color="rgba(255,255,255,0.9)" />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.cardWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.cardScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={[colors.white, colors.backgroundEnd]}
            style={[styles.card, contentStyle]}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            {children}
            {footer}
          </LinearGradient>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primaryEnd,
  },
  hero: {
    height: '32%',
    minHeight: 220,
    overflow: 'hidden',
  },
  heroSafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -40,
    right: -50,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: 20,
    left: 30,
  },
  heroIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    flex: 1,
    marginTop: -32,
    zIndex: 2,
    elevation: 2,
  },
  cardScroll: {
    flexGrow: 1,
  },
  card: {
    flex: 1,
    borderTopLeftRadius: radii.screen,
    borderTopRightRadius: radii.screen,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 32,
    minHeight: '72%',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.6,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
});
