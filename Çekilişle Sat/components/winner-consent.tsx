import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { colors, spacing } from '@/constants/theme';

// Bilet alırken zorunlu onay: kazanırsam adım tüm kullanıcılara duyurulur ve bildirim gider.
export const WINNER_CONSENT_TEXT =
  'Kazanırsam adımın ve soyadımın çekiliş sonucunda tüm kullanıcılara duyurulmasını (sayfada ve bildirimle) kabul ediyorum.';

export function WinnerConsent({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onToggle} activeOpacity={0.8} accessibilityRole="checkbox" accessibilityState={{ checked }}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked && <Check size={14} color={colors.white} />}</View>
      <Text style={styles.text}>{WINNER_CONSENT_TEXT}</Text>
    </TouchableOpacity>
  );
}

// Onay anı kayıt altına alınır (hata olursa ödeme akışı engellenmez; sütun 011 ile eklenir).
export async function recordWinnerConsent(userId: string) {
  try {
    await supabase.from('profiles').update({ winner_consent_at: new Date().toISOString() }).eq('id', userId);
  } catch {
    // yoksay
  }
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  text: { flex: 1, color: colors.text, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-SemiBold' },
});
