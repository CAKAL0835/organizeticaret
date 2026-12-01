import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '../../constants/theme';

/** 10 saniyelik geri sayım halkası */
export default function CountdownRing({
  seconds,
  total = 10,
  size = 150,
  stroke = 12,
  label = 'SANİYE KALDI',
  numberSize,
}: {
  seconds: number;
  total?: number;
  size?: number;
  stroke?: number;
  label?: string;
  numberSize?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, seconds / total));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.cardTint2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.primary}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - progress)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={[styles.number, { fontSize: numberSize ?? size * 0.27 }]}>
        {String(seconds).padStart(2, '0')}
      </Text>
      {!!label && <Text style={[styles.label, { fontSize: Math.max(9, size * 0.075) }]}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  number: { fontFamily: fonts.extrabold, color: colors.primary, letterSpacing: -1 },
  label: { fontFamily: fonts.bold, color: colors.text, letterSpacing: 0.5, marginTop: -4 },
});
