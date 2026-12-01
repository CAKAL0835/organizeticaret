import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Alert } from '@/lib/alert';
import { describeError } from '@/lib/errors';
import { MAX_SLIDES, Slide, deleteSlide, fetchAllSlides, saveSlide } from '@/lib/slides';
import { colors, radius, spacing } from '@/constants/theme';
import { Badge, Button, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';
import { ImageField } from '@/components/image-field';

interface Draft {
  id: string | null;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
  position: string;
  is_active: boolean;
}

const EMPTY: Draft = { id: null, title: '', body: '', image_url: '', link_url: '', position: '0', is_active: true };

// Ana sayfa slider'ı: reklam, sponsor ve çekiliş duyuruları. En fazla 10 etkin kayıt, 5 saniyede bir döner.
export default function SlidesScreen() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setSlides(await fetchAllSlides());
    } catch (e) {
      Alert.alert('Slider okunamadı', `${describeError(e)}\n\nsupabase/migrations/007_limits_content_slides.sql çalıştırıldı mı?`);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const activeCount = slides.filter((s) => s.is_active).length;

  const edit = (s: Slide) =>
    setDraft({ id: s.id, title: s.title, body: s.body, image_url: s.image_url, link_url: s.link_url, position: String(s.position), is_active: s.is_active });

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim() && !draft.image_url.trim()) return Alert.alert('Eksik bilgi', 'En az bir başlık ya da görsel ekleyin');
    const link = draft.link_url.trim();
    if (link && !/^(https:\/\/\S+|\/\S*)$/i.test(link)) return Alert.alert('Hatalı bağlantı', 'Bağlantı https:// ile başlamalı (ya da uygulama içi yol, örn. /listings)');
    const position = parseInt(draft.position, 10);
    if (!Number.isFinite(position)) return Alert.alert('Hatalı sıra', 'Sıra bir sayı olmalı');
    const wasActive = draft.id ? slides.find((s) => s.id === draft.id)?.is_active : false;
    if (draft.is_active && !wasActive && activeCount >= MAX_SLIDES) return Alert.alert('Sınır', `En fazla ${MAX_SLIDES} etkin kayıt olabilir. Birini kapatın ya da silin.`);

    setSaving(true);
    try {
      await saveSlide(draft.id, {
        title: draft.title.trim(),
        body: draft.body.trim(),
        image_url: draft.image_url.trim(),
        link_url: link,
        position,
        is_active: draft.is_active,
      });
      setDraft(null);
      await load();
    } catch (e) {
      Alert.alert('Kaydedilemedi', `${describeError(e)}\n\nsupabase/migrations/007_limits_content_slides.sql çalıştırıldı mı?`);
    } finally {
      setSaving(false);
    }
  };

  const remove = (s: Slide) =>
    Alert.alert('Slider kaydını sil', `"${s.title || 'Görselli kayıt'}" silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSlide(s.id);
            await load();
          } catch (e) {
            Alert.alert('Silinemedi', describeError(e));
          }
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Ana Sayfa Slider" onBack={() => goBack('/dashboard')} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Card style={{ gap: spacing.xs }}>
          <Text style={styles.title}>Reklam, sponsor ve çekiliş duyuruları</Text>
          <Text style={styles.muted}>
            Ana sayfada banner'ın altında, 5 saniyede bir kendiliğinden döner. En fazla {MAX_SLIDES} etkin kayıt gösterilir (şu an {activeCount}). Sıra küçükten büyüğe dizilir.
          </Text>
          {!draft && <Button title="Yeni kayıt ekle" onPress={() => setDraft({ ...EMPTY, position: String(slides.length) })} />}
        </Card>

        {draft && (
          <Card style={{ gap: spacing.md }}>
            <Text style={styles.title}>{draft.id ? 'Kaydı düzenle' : 'Yeni kayıt'}</Text>
            {(
              [
                ['title', 'Başlık', false],
                ['body', 'Kısa metin', true],
                ['link_url', 'Tıklanınca açılacak bağlantı (isteğe bağlı)', false],
                ['position', 'Sıra (küçük önce)', false],
              ] as const
            ).map(([key, label, multiline]) => (
              <View key={key} style={{ gap: 4 }}>
                <Text style={styles.label}>{label}</Text>
                <TextInput
                  style={[styles.input, multiline && styles.textArea]}
                  value={draft[key]}
                  onChangeText={(v) => setDraft({ ...draft, [key]: v })}
                  multiline={multiline}
                  autoCapitalize="none"
                  keyboardType={key === 'position' ? 'numbers-and-punctuation' : 'default'}
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            ))}
            <ImageField label="Görsel" value={draft.image_url} onChange={(url) => setDraft({ ...draft, image_url: url })} folder="slides" aspect={[2, 1]} emptyHint="Galeriden bir görsel seçin (yoksa yalnızca başlık ve metin gösterilir)." />
            <View style={styles.switchRow}>
              <Text style={styles.label}>Ana sayfada göster</Text>
              <Switch value={draft.is_active} onValueChange={(on) => setDraft({ ...draft, is_active: on })} trackColor={{ false: colors.border, true: colors.orange }} thumbColor={colors.white} />
            </View>
            <View style={styles.actions}>
              <Button title="Vazgeç" variant="secondary" style={{ flex: 1 }} onPress={() => setDraft(null)} />
              <Button title="Kaydet" loading={saving} style={{ flex: 1 }} onPress={save} />
            </View>
          </Card>
        )}

        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && slides.length === 0 && <EmptyState text="Henüz slider kaydı yok" />}
        {slides.map((s) => (
          <Card key={s.id} style={{ gap: spacing.xs }}>
            {!!s.image_url && <Image source={{ uri: s.image_url }} style={styles.preview} resizeMode="cover" />}
            <View style={styles.row}>
              <Badge label={s.is_active ? 'Gösteriliyor' : 'Kapalı'} tone={s.is_active ? 'success' : 'muted'} />
              <Badge label={`Sıra ${s.position}`} tone="navy" />
            </View>
            <Text style={styles.title}>{s.title || '(başlıksız)'}</Text>
            {!!s.body && <Text style={styles.muted}>{s.body}</Text>}
            {!!s.link_url && <Text style={styles.muted}>Bağlantı: {s.link_url}</Text>}
            <View style={styles.actions}>
              <Button title="Düzenle" variant="secondary" style={{ flex: 1 }} onPress={() => edit(s)} />
              <Button title="Sil" variant="secondary" style={{ flex: 1 }} onPress={() => remove(s)} />
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  muted: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-Regular' },
  label: { color: colors.navy, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  row: { flexDirection: 'row', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  preview: { width: '100%', height: 120, borderRadius: radius.md, backgroundColor: colors.border },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    color: colors.text,
    fontSize: 15,
    fontFamily: 'Inter-Regular',
  },
  textArea: { minHeight: 80, paddingTop: spacing.md, textAlignVertical: 'top' },
});
