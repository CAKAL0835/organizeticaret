import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';

interface LogoProps {
  width?: number;
  height?: number;
  style?: ViewStyle;
  withFrame?: boolean;
  /** Eski kullanım için; yok sayılır. */
  size?: string;
  /** Eski kullanım için; yok sayılır. */
  color?: string;
}

const LOGO = require('../assets/images/fastbird-logo.png');

/** FastBird — Hızlı Kuş resmi logosu */
export default function Logo({ width = 120, height = 50, style, withFrame = false }: LogoProps) {
  const logo = (
    <Image
      source={LOGO}
      style={[{ width, height }, style as any]}
      resizeMode="contain"
      accessibilityLabel="FastBird - Hızlı Kuş"
    />
  );

  if (withFrame) {
    return <View style={styles.frame}>{logo}</View>;
  }

  return logo;
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
