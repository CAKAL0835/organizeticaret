import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, ScrollView, KeyboardAvoidingView, Platform, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { goBack } from '@/components/ui';
import { LanguageButton } from '@/components/language-picker';

// Giriş ailesi ekranlarının ortak yapısı: lacivert üst bant (geri + sağ ikon), üstü yuvarlatılmış beyaz gövde, logo.
export function AuthShell({ children, showBack = true }: { children: React.ReactNode; showBack?: boolean }) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.band}>
        <View style={styles.bandRow}>
          {showBack ? (
            <TouchableOpacity onPress={() => goBack('/auth')} hitSlop={12} accessibilityLabel="Geri">
              <ArrowLeft size={24} color={colors.white} />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 24 }} />
          )}
          <LanguageButton light />
        </View>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.sheet} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Image source={require('@/assets/brand/logo.png')} style={styles.logo} resizeMode="contain" />
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function AuthTitle({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function AuthText({ children, style }: { children: React.ReactNode; style?: object }) {
  return <Text style={[styles.text, style]}>{children}</Text>;
}

export function Field({
  icon,
  trailing,
  style,
  ...props
}: React.ComponentProps<typeof TextInput> & { icon?: React.ReactNode; trailing?: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.field, style]}>
      {icon}
      <TextInput style={styles.input} placeholderTextColor={colors.textMuted} {...props} />
      {trailing}
    </View>
  );
}

export function LinkText({ children, onPress }: { children: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} hitSlop={8}>
      <Text style={styles.link}>{children}</Text>
    </TouchableOpacity>
  );
}

// Sosyal giriş düğmesi (Google): görünüm referansla aynı.
export function SocialButton({ label, icon, onPress }: { label: string; icon: number; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.social} onPress={onPress} activeOpacity={0.85}>
      <Image source={icon} style={styles.socialIcon} resizeMode="contain" />
      <Text style={styles.socialText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <View style={styles.divider}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>{label}</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  band: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: 48,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  bandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheet: {
    flexGrow: 1,
    backgroundColor: colors.white,
    marginTop: -28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    alignItems: 'stretch',
  },
  logo: { width: 110, height: 110, alignSelf: 'center' },
  title: { color: colors.navy, fontSize: 22, fontFamily: 'Inter-Bold', textAlign: 'center' },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular', textAlign: 'center' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
  },
  input: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Regular' },
  link: { color: colors.orange, fontSize: 14, fontFamily: 'Inter-SemiBold' },
  social: {
    height: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  socialIcon: { width: 26, height: 26 },
  socialText: { color: colors.blue, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
});
