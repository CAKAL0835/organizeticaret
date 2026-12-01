// FastBird "Kinetic Courier Mobility" tasarım sistemi (Stitch tasarımlarından)
import { Platform, ViewStyle } from 'react-native';

export const colors = {
  primary: '#FF6600',        // hız turuncusu: ana aksiyonlar, canlı takip
  primaryDark: '#E65C00',
  primaryText: '#A33E00',    // turuncu zemin üstü/etiket metni
  primarySoft: '#FFF1E8',
  primarySoftBorder: '#FFD3B8',
  navy: '#0D2137',           // logo laciverti: koyu kartlar, başlıklar
  navySoft: '#1B3350',
  emerald: '#0A4335',        // onay, başarı
  emeraldMid: '#356758',
  emeraldSoft: '#E3F4EE',
  emeraldBadge: '#B8EEDA',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  cardTint: '#F2F3FF',
  cardTint2: '#EAEDFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  textSoft: '#94A3B8',
  chip: '#F1F5F9',
  danger: '#BA1A1A',
  dangerSoft: '#FFDAD6',
  infoSoft: '#D2E4FF',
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
