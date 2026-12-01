import React from 'react';
import { Platform, View } from 'react-native';
import { colors } from '@/constants/theme';

// Web'de uygulama telefon genişliğinde (en fazla 480 px) ve ortalanmış gösterilir; Android'de hiçbir etkisi yoktur.
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: colors.navy, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden', backgroundColor: colors.surface }}>{children}</View>
    </View>
  );
}
