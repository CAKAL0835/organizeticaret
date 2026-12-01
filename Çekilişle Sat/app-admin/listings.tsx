import React, { useCallback, useState } from 'react';
import { describeError } from '@/lib/errors';
import { View, Text, StyleSheet, ScrollView, Image, Modal, TextInput } from 'react-native';
import { Alert } from '@/lib/alert';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Listing } from '@/lib/listings';
import { formatUsd } from '@/lib/fx';
import { fetchPendingListings, reviewListing } from '@/lib/admin-listings';
import { categoryLabel } from '@/lib/categories';
import { colors, radius, spacing } from '@/constants/theme';
import { Badge, Button, Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

// İlan onayları: bekleyen ilanları inceleyip onaylama veya ret nedeniyle reddetme.
export default function AdminListingsScreen() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Listing | null>(null);
  const [reason, setReason] = useState('');

  const load = useCallback(async () => {
    try {
      setListings(await fetchPendingListings());
    } catch (e) {
      Alert.alert('Hata', describeError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const decide = async (listing: Listing, approve: boolean, why?: string) => {
    setBusyId(listing.id);
    try {
      await reviewListing(listing.id, approve, why);
      setListings((prev) => prev.filter((l) => l.id !== listing.id));
    } catch (e) {
      Alert.alert('Hata', describeError(e));
    } finally {
      setBusyId(null);
    }
  };

  const confirmApprove = (listing: Listing) => {
    Alert.alert('İlanı Onayla', `"${listing.title}" yayına alınsın mı?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Onayla', onPress: () => decide(listing, true) },
    ]);
  };

  const submitReject = async () => {
    if (!rejecting) return;
    if (!reason.trim()) {
      Alert.alert('Hata', 'Lütfen ret nedenini yazın');
      return;
    }
    const target = rejecting;
    const why = reason.trim();
    setRejecting(null);
    setReason('');
    await decide(target, false, why);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="İlan Onayları" onBack={() => goBack('/dashboard')} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading && <EmptyState text="Yükleniyor..." />}
        {!loading && listings.length === 0 && <EmptyState text="Onay bekleyen ilan yok" />}

        {listings.map((l) => (
          <Card key={l.id} style={styles.card}>
            {l.images[0] && <Image source={{ uri: l.images[0] }} style={styles.image} />}
            <Badge label={categoryLabel(l.category)} tone="navy" />
            <Text style={styles.title}>{l.title}</Text>
            <Text style={styles.meta}>Satıcı: {l.seller_name}</Text>
            <Text style={styles.description} numberOfLines={5}>{l.description}</Text>
            <Text style={styles.meta}>
              Hedef: {formatUsd(l.target_amount)} · Bilet: {formatUsd(l.ticket_price)} · {l.total_tickets} adet
            </Text>
            <Text style={styles.meta}>
              Teslim: {l.delivery_method === 'cargo' ? 'Kargo' : 'Elden'} · {l.images.length} fotoğraf
            </Text>

            <View style={styles.actions}>
              <Button title="Reddet" variant="secondary" disabled={busyId === l.id} style={{ flex: 1 }} onPress={() => setRejecting(l)} />
              <Button title="Onayla" loading={busyId === l.id} style={{ flex: 1 }} onPress={() => confirmApprove(l)} />
            </View>
          </Card>
        ))}
      </ScrollView>

      <Modal visible={!!rejecting} transparent animationType="fade" onRequestClose={() => setRejecting(null)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Ret Nedeni</Text>
            <TextInput
              style={styles.input}
              value={reason}
              onChangeText={setReason}
              placeholder="Satıcıya gösterilecek açıklama"
              placeholderTextColor={colors.textMuted}
              multiline
            />
            <View style={styles.actions}>
              <Button
                title="Vazgeç"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => {
                  setRejecting(null);
                  setReason('');
                }}
              />
              <Button title="Reddet" style={{ flex: 1 }} onPress={submitReject} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  card: { gap: spacing.sm },
  image: { width: '100%', height: 180, borderRadius: radius.md },
  title: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  description: { color: colors.text, fontSize: 14, lineHeight: 20, fontFamily: 'Inter-Regular' },
  meta: { color: colors.textMuted, fontSize: 13, fontFamily: 'Inter-Regular' },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  overlay: { flex: 1, backgroundColor: 'rgba(3,25,53,0.6)', justifyContent: 'center', padding: spacing.xl },
  modal: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  modalTitle: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 90,
    textAlignVertical: 'top',
    color: colors.text,
    fontFamily: 'Inter-Regular',
  },
});
