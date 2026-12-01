import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { pickAndUploadImage } from '@/lib/content-images';
import { colors, radius, spacing } from '@/constants/theme';
import { Button } from '@/components/ui';

// Galeriden görsel seçme alanı: önizleme, "Galeriden seç" ve "Kaldır". Adres yazılmaz; görsel doğrudan yüklenir.
export function ImageField({
  label,
  value,
  onChange,
  folder,
  aspect,
  emptyHint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: 'banner' | 'logo' | 'slides';
  aspect: [number, number];
  emptyHint?: string;
}) {
  const [busy, setBusy] = useState(false);

  const choose = async () => {
    setBusy(true);
    try {
      const url = await pickAndUploadImage(folder, aspect);
      if (url) onChange(url);
    } catch (e) {
      Alert.alert('Görsel yüklenemedi', `${describeError(e)}\n\nsupabase/migrations/008_app_content_bucket.sql çalıştırıldı mı?`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={styles.label}>{label}</Text>
      {value ? (
        <Image source={{ uri: value }} style={[styles.preview, { aspectRatio: aspect[0] / aspect[1] }]} resizeMode="contain" />
      ) : (
        !!emptyHint && <Text style={styles.muted}>{emptyHint}</Text>
      )}
      <View style={styles.row}>
        <Button title={value ? 'Değiştir' : 'Galeriden seç'} variant="secondary" loading={busy} style={{ flex: 1 }} onPress={choose} />
        {!!value && <Button title="Kaldır" variant="secondary" disabled={busy} style={{ flex: 1 }} onPress={() => onChange('')} />}
      </View>
      {!!value && <Text style={styles.muted}>Seçtikten sonra ilgili bölümün "Kaydet" düğmesine basın.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  muted: { color: colors.textMuted, fontSize: 12, lineHeight: 17, fontFamily: 'Inter-Regular' },
  preview: { width: '100%', maxHeight: 170, borderRadius: radius.md, backgroundColor: colors.border },
  row: { flexDirection: 'row', gap: spacing.md },
});
