import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '@/constants/theme';

// Açılış ekranı: yönlendirmeyi _layout içindeki AdminGate yapar.
export default function AdminIndex() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.white} />
    </View>
  );
}
