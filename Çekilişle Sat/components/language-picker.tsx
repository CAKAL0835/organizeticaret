import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check, Globe } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { LANGUAGES } from '@/lib/i18n';
import { colors, radius, spacing } from '@/constants/theme';

// Dil seçim penceresi. Dil adları her zaman kendi dilinde yazılır (kullanıcı tanımadığı bir dilde de bulabilsin).
export function LanguageModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { currentLanguage, setLanguage } = useLanguage();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Language / Dil</Text>
          {LANGUAGES.map((l) => (
            <TouchableOpacity
              key={l.code}
              style={styles.option}
              onPress={() => {
                setLanguage(l.code);
                onClose();
              }}>
              <Text style={[styles.optionText, l.code === currentLanguage && styles.optionOn]}>{l.name}</Text>
              {l.code === currentLanguage && <Check size={18} color={colors.orange} />}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.close} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// Küçük dünya simgeli düğme (seçili dilin kodu yazar); onboarding ve giriş ekranlarında görünür.
export function LanguageButton({ light = false }: { light?: boolean }) {
  const { currentLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const color = light ? colors.white : colors.navy;
  return (
    <>
      <TouchableOpacity style={styles.button} onPress={() => setOpen(true)} hitSlop={10} accessibilityLabel="Language">
        <Globe size={18} color={color} />
        <Text style={[styles.buttonText, { color }]}>{currentLanguage.toUpperCase()}</Text>
      </TouchableOpacity>
      <LanguageModal visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10 },
  buttonText: { fontSize: 13, fontFamily: 'Inter-SemiBold' },
  overlay: { flex: 1, backgroundColor: 'rgba(3,25,53,0.6)', justifyContent: 'center', padding: spacing.xl },
  sheet: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs, maxWidth: 420, width: '100%', alignSelf: 'center' },
  title: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold', marginBottom: spacing.sm },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionText: { color: colors.text, fontSize: 16, fontFamily: 'Inter-Regular' },
  optionOn: { color: colors.orange, fontFamily: 'Inter-Bold' },
  close: { alignSelf: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.xl },
  closeText: { color: colors.textMuted, fontSize: 18 },
});
