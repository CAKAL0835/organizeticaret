import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ShieldCheck, Lock, Trophy, Ticket } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { Listing, fetchListing } from '@/lib/listings';
import { DrawProof, Verification, fetchDrawProof, verifyDraw } from '@/lib/draw-proof';
import { DrawWheel } from '@/components/draw-wheel';
import { currentLocale } from '@/lib/i18n';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Button, Card, ProgressBar, ScreenHeader } from '@/components/ui';

const POLL_MS = 5000;
const short = (s: string, n = 14) => (s.length > n * 2 + 3 ? `${s.slice(0, n)}…${s.slice(-n)}` : s);

const two = (n: number) => String(n).padStart(2, '0');
function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${two(Math.floor(s / 3600))}:${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}`;
}

// Canlı çekiliş görünümü (kullanıcı ve yönetim uygulamasında ortak): geri sayım, çark animasyonu, sonuç,
// izleyenin bu çekilişteki bilet numaraları ve "kendin doğrula" kanıtı. Çekilişi sistem otomatik yapar; bu ekran yalnızca izler.
export function LiveDrawView({ id, userId, onBack }: { id: string; userId?: string | null; onBack: () => void }) {
  const [myTickets, setMyTickets] = useState<number[] | null>(null);
  const [myCount, setMyCount] = useState(0);
  const [iWon, setIWon] = useState(false);
  const [listing, setListing] = useState<Listing | null>(null);
  const [proof, setProof] = useState<DrawProof | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [play, setPlay] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [verification, setVerification] = useState<Verification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const seenChecked = useRef(false);

  const load = useCallback(async () => {
    try {
      const [l, p] = await Promise.all([fetchListing(String(id)), fetchDrawProof(String(id))]);
      setListing(l);
      setProof(p);
      // İzleyenin bu çekilişteki biletleri (her satılan bilet çekilişe otomatik dahildir)
      if (userId) {
        const { data, count } = await supabase
          .from('tickets')
          .select('ticket_number', { count: 'exact' })
          .eq('listing_id', String(id))
          .eq('user_id', userId)
          .order('ticket_number')
          .limit(60);
        setMyTickets((data ?? []).map((t: { ticket_number: number }) => t.ticket_number));
        setMyCount(count ?? 0);
        setIWon(!!p && p.winnerId === userId);
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [id, userId]);

  useEffect(() => {
    load();
  }, [load]);

  // Çekiliş bitene kadar her 5 saniyede bir durum yenilenir; saniyede bir geri sayım ilerler.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (proof) return;
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [proof, load]);

  // Çekiliş yeni yapıldıysa ve bu cihazda izlenmediyse animasyon oynar; aksi halde sonuç doğrudan gösterilir.
  useEffect(() => {
    if (!proof || seenChecked.current) return;
    seenChecked.current = true;
    const fresh = Date.now() - new Date(proof.drawnAt).getTime() < 10 * 60 * 1000;
    AsyncStorage.getItem(`draw_seen_${proof.listingId}`)
      .then((seen) => {
        if (fresh && !seen) setPlay(true);
        else setRevealed(true);
      })
      .catch(() => setRevealed(true));
  }, [proof]);

  const finished = () => {
    setRevealed(true);
    if (proof) AsyncStorage.setItem(`draw_seen_${proof.listingId}`, '1').catch(() => {});
  };

  const drawAt = listing?.draw_at ? new Date(listing.draw_at).getTime() : null;
  const remaining = drawAt !== null ? drawAt - now : null;
  const soldOut = !!listing && listing.tickets_sold >= listing.total_tickets;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Canlı Çekiliş" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading && <ActivityIndicator color={colors.navy} style={{ marginTop: spacing.xl }} />}
        {!!error && <Text style={styles.error}>{error}</Text>}

        {listing && (
          <Card style={{ gap: spacing.xs }}>
            <Text style={styles.title}>{listing.title}</Text>
            <ProgressBar value={listing.tickets_sold} max={listing.total_tickets} height={6} />
            <Text style={styles.muted}>
              {listing.tickets_sold.toLocaleString(currentLocale())} / {listing.total_tickets.toLocaleString(currentLocale())} bilet
            </Text>
          </Card>
        )}

        {/* İzleyenin bu çekilişteki biletleri */}
        {myTickets !== null && myCount > 0 && (
          <Card style={{ gap: spacing.xs }}>
            <View style={styles.row}>
              <Ticket size={18} color={colors.orange} />
              <Text style={styles.title}>Bu çekilişte {myCount.toLocaleString(currentLocale())} biletiniz var</Text>
            </View>
            <Text style={styles.mono}>
              {myTickets.map((n) => `#${n}`).join('  ')}
              {myCount > myTickets.length ? `  … +${(myCount - myTickets.length).toLocaleString(currentLocale())}` : ''}
            </Text>
            {proof && revealed && iWon && <Text style={styles.youWon}>Tebrikler, kazanan bilet sizin!</Text>}
          </Card>
        )}
        {myTickets !== null && myCount === 0 && listing && listing.status !== 'drawn' && (
          <Text style={styles.muted}>Bu çekilişte biletiniz yok. Bilet aldığınızda numaralarınız burada görünür ve otomatik olarak çekilişe dahil olur.</Text>
        )}

        {/* Çekiliş henüz yapılmadı */}
        {listing && !proof && (
          <Card style={{ gap: spacing.sm, alignItems: 'center' }}>
            {soldOut && remaining !== null ? (
              <>
                <Text style={styles.label}>{remaining > 0 ? 'Çekilişe kalan süre' : 'Çekiliş yapılıyor...'}</Text>
                <Text style={styles.clock}>{countdown(remaining)}</Text>
                <Text style={styles.muted}>
                  Çekiliş {new Date(listing.draw_at as string).toLocaleString(currentLocale())} saatinde sistem tarafından otomatik yapılır. Bu ekranı açık tutarsanız sonuç canlı görünür.
                </Text>
              </>
            ) : soldOut ? (
              <>
                <Text style={styles.label}>Biletler tükendi</Text>
                <Text style={styles.muted}>Çekiliş tarihi ve saati kısa süre içinde duyurulacak. Saat belirlenince burada geri sayım başlar ve size bildirim gelir.</Text>
              </>
            ) : (
              <>
                <Text style={styles.label}>Çekiliş tüm biletler satılınca yapılır</Text>
                <Text style={styles.muted}>Biletler tükenince çekiliş saati burada görünür ve geri sayım başlar.</Text>
              </>
            )}
          </Card>
        )}

        {/* Çark ve sonuç */}
        {proof && (
          <Card style={{ gap: spacing.sm, alignItems: 'center' }}>
            <DrawWheel winningNumber={proof.winningNumber} ticketCount={proof.ticketCount} play={play} onFinished={finished} />
            {revealed && (
              <View style={styles.result}>
                <Trophy size={28} color={colors.orange} />
                <Text style={styles.winner}>Kazanan: {proof.winnerName.trim() || 'Kullanıcı'}</Text>
                <Text style={styles.ticket}>Kazanan bilet #{proof.winningNumber.toLocaleString(currentLocale())}</Text>
                <Button title="Animasyonu tekrar oynat" variant="secondary" onPress={() => { setRevealed(false); setPlay(false); setTimeout(() => setPlay(true), 50); }} />
              </View>
            )}
          </Card>
        )}

        {/* Adil çekiliş kanıtı */}
        {listing?.seed_hash && (
          <Card style={{ gap: spacing.sm }}>
            <View style={styles.row}>
              <ShieldCheck size={20} color={colors.navy} />
              <Text style={styles.title}>Adil çekiliş kanıtı</Text>
            </View>
            <Text style={styles.muted}>
              1) İlan yayına alınırken gizli bir sayı üretildi ve özeti (mühür) aşağıda yazıldı; sonradan değiştirilemez. 2) Çekiliş anında dünyada herkesin görebildiği bağımsız bir rastgele sayı kaynağı (drand) kullanıldı. 3) Kazanan, ikisinin birleşiminden hesaplanır.
            </Text>
            <View style={styles.proofBox}>
              <Text style={styles.proofLabel}>Mühür (SHA-256)</Text>
              <Text style={styles.mono}>{short(listing.seed_hash, 16)}</Text>
            </View>
            {proof && (
              <>
                <View style={styles.proofBox}>
                  <Text style={styles.proofLabel}>Açıklanan tohum</Text>
                  <Text style={styles.mono}>{short(proof.seed, 16)}</Text>
                </View>
                <View style={styles.proofBox}>
                  <Text style={styles.proofLabel}>drand turu {proof.round.toLocaleString(currentLocale())} rastgeleliği</Text>
                  <Text style={styles.mono}>{short(proof.randomness, 16)}</Text>
                </View>
                <Text style={styles.muted}>Bilet sayısı: {proof.ticketCount.toLocaleString(currentLocale())} · Formül: SHA-256(tohum:rastgelelik:ilan no) mod bilet sayısı + 1</Text>
                <Button title="Kendin doğrula" onPress={() => setVerification(verifyDraw(proof))} />
                {verification && (
                  <View style={[styles.verdict, verification.matches ? styles.ok : styles.bad]}>
                    <Text style={styles.verdictText}>
                      {verification.matches
                        ? `✓ Doğrulandı: telefonunuzda hesaplanan kazanan bilet #${verification.computedNumber}, kayıtla aynı.`
                        : `✗ Doğrulanamadı (hesaplanan bilet #${verification.computedNumber}). Lütfen bizimle iletişime geçin.`}
                    </Text>
                    <Text style={styles.verdictSub}>{verification.sealOk ? '✓ Tohum, ilan yayına alınırken yazılan mühürle uyuşuyor.' : '✗ Tohum mühürle uyuşmuyor.'}</Text>
                  </View>
                )}
              </>
            )}
            {!proof && (
              <View style={styles.row}>
                <Lock size={14} color={colors.textMuted} />
                <Text style={styles.muted}>Tohum çekilişten sonra açıklanır; mühürle eşleştiğini siz doğrulayabilirsiniz.</Text>
              </View>
            )}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%', paddingBottom: 48 },
  title: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold', flexShrink: 1 },
  label: { color: colors.navy, fontSize: 15, fontFamily: 'Inter-SemiBold', textAlign: 'center' },
  muted: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18, fontFamily: 'Inter-Regular', flexShrink: 1 },
  error: { color: colors.danger, fontSize: 13, fontFamily: 'Inter-SemiBold' },
  clock: { color: colors.orange, fontSize: 40, fontFamily: 'Inter-Bold', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  result: { alignItems: 'center', gap: spacing.xs, width: '100%' },
  winner: { color: colors.navy, fontSize: 18, fontFamily: 'Inter-Bold' },
  ticket: { color: colors.orange, fontSize: 16, fontFamily: 'Inter-Bold', marginBottom: spacing.sm },
  proofBox: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: 2, ...shadow, shadowOpacity: 0 },
  proofLabel: { color: colors.textMuted, fontSize: 11.5, fontFamily: 'Inter-SemiBold' },
  mono: { color: colors.navy, fontSize: 12.5, fontFamily: 'Inter-Regular' },
  verdict: { borderRadius: radius.md, padding: spacing.md, gap: 4 },
  ok: { backgroundColor: '#E8F6EC' },
  bad: { backgroundColor: '#FDECEC' },
  verdictText: { color: colors.navy, fontSize: 13.5, fontFamily: 'Inter-SemiBold' },
  youWon: { color: colors.success, fontSize: 15, fontFamily: 'Inter-Bold', marginTop: spacing.xs },
  verdictSub: { color: colors.textMuted, fontSize: 12.5, fontFamily: 'Inter-Regular' },
});
