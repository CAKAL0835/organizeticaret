import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { colors, radius, shadow } from '@/constants/theme';

// Logo beyaz zeminli olduğu için beyaz bir kart içinde gösterilir.
export function Brand({ size = 120 }: { size?: number }) {
  return (
    <View style={[styles.wrap, { width: size + 16, height: size + 16 }]}>
      <Image source={require('@/assets/brand/logo.png')} style={{ width: size, height: size }} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
});
