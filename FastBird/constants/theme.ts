// FastBird "Kinetic Courier Mobility" tasarım sistemi (Stitch tasarımlarından)
import { Platform, ViewStyle } from 'react-native';

export const colors = {
  // Koyu tema. navy/emerald metin rengidir; koyu dolgu için *Surface kullanın.
  navySurface: '#1B2942',
  emeraldSurface: '#0F5240',
  primary: '#FF6600',        // hız turuncusu: ana aksiyonlar, canlı takip
  primaryDark: '#E65C00',
  primaryText: '#FF9150',    // turuncu zemin üstü/etiket metni
  primarySoft: '#2A1A0F',
  primarySoftBorder: '#5A2E0F',
  navy: '#E2E8F0',           // logo laciverti: koyu kartlar, başlıklar
  navySoft: '#CBD5E1',
  emerald: '#5FD3AE',        // onay, başarı
  emeraldMid: '#6FB8A0',
  emeraldSoft: '#10291F',
  emeraldBadge: '#164534',
  bg: '#0B0F17',
  card: '#151B26',
  cardTint: '#1B2230',
  cardTint2: '#232C3D',
  border: '#283245',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  textSoft: '#64748B',
  chip: '#222B3A',
  danger: '#FF6B6B',
  dangerSoft: '#3A1717',
  infoSoft: '#172A47',
};

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const radius = { sm: 4, md: 8, lg: 12, xl: 16, xxl: 24, full: 9999 };

const shadow = (y: number, blur: number, opacity: number, color = '#0D2137'): ViewStyle =>
  Platform.select<ViewStyle>({
    web: { boxShadow: `0 ${y}px ${blur}px rgba(13,33,55,${opacity})` } as any,
    default: {
      shadowColor: color,
      shadowOffset: { width: 0, height: y },
      shadowOpacity: opacity * 2,
      shadowRadius: blur / 2,
      elevation: Math.max(1, Math.round(y / 2)),
    },
  })!;

export const shadows = {
  card: shadow(2, 8, 0.04),
  float: shadow(10, 25, 0.08),
  sheet: shadow(20, 40, 0.16),
  glow: Platform.select<ViewStyle>({
    web: { boxShadow: '0 8px 20px rgba(255,102,0,0.28)' } as any,
    default: {
      shadowColor: '#FF6600',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 6,
    },
  })!,
};

export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: 38, letterSpacing: -0.6, color: colors.text },
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 31, letterSpacing: -0.4, color: colors.text },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2, color: colors.text },
  h3: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 23, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  bodySm: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.text },
  caption: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, color: colors.textMuted },
} as const;

export const card: ViewStyle = {
  backgroundColor: colors.card,
  borderRadius: radius.xl,
  borderWidth: 1,
  borderColor: colors.border,
  ...shadows.card,
};
