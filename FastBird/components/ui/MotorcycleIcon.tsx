import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

/** Motosiklet ikonu (lucide'da yok). Diğer lucide ikonlarıyla aynı çizgi stili. */
export default function MotorcycleIcon({ size = 24, color = '#0F172A', strokeWidth = 2 }: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="5" cy="16" r="3" />
      <Circle cx="19" cy="16" r="3" />
      <Path d="M8 16h5l3-6h-4" />
      <Path d="M5 16l3-5h4" />
      <Path d="M16 10l3 6" />
      <Path d="M14 6h3l1 2" />
    </Svg>
  );
}
