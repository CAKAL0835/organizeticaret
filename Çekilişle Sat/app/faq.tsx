import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, ChevronDown, ChevronUp } from 'lucide-react-native';
import { colors, radius, spacing, shadow } from '@/constants/theme';
import { Card, ScreenHeader, EmptyState, goBack } from '@/components/ui';

// Yalnızca uygulamada gerçekten çalışan özelliklere dair bilgiler.
const FAQ = [
  {
    id: '1',
    question: 'Çekiliş ilanı nasıl oluştururum?',
    answer: 'Alt menüdeki ortadaki "+" düğmesine basın. Kategori, fotoğraflar, ürün bilgileri ve bilet ayarlarını girdikten sonra ilanınızı gönderin.',
  },
  {
    id: '2',
    question: 'İlanım ne zaman yayına çıkar?',
    answer: 'İlanınız yönetici onayından geçtikten sonra yayına çıkar. Durumunu Profil > Satıcı Paneli bölümünden takip edebilirsiniz; reddedilirse nedeni orada görünür.',
  },
  {
    id: '3',
    question: 'Bilet nasıl alınır?',
    answer: 'Bir çekilişin detay sayfasında bilet adedini seçip "Bilet Satın Al" düğmesine basın. Ödeme adımı, ödeme altyapısı devreye alındığında çalışacaktır.',
  },
  {
    id: '4',
    question: 'Ödeme nasıl yapılır?',
    answer: 'Ödeme altyapısı henüz devreye alınmadı. Bu nedenle şu an ödeme alınmıyor ve bilet verilmiyor.',
  },
  {
    id: '5',
    question: 'Çekiliş nasıl sonuçlanır?',
    answer: 'Bir çekilişin tüm biletleri satıldığında çekiliş yapılır ve kazanan, Biletlerim bölümünde ve bildirimde duyurulur.',
  },
  {
    id: '6',
    question: 'Bildirimlerimi nerede görürüm?',
    answer: 'Ana sayfanın üst kısmındaki zil simgesine veya Profil > Bildirimler bölümüne dokunarak bildirimlerinizi görebilirsiniz.',
  },
];

export default function FaqScreen() {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ;
    return FAQ.filter((i) => i.question.toLowerCase().includes(q) || i.answer.toLowerCase().includes(q));
  }, [query]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Sıkça Sorulan Sorular" onBack={() => goBack('/help')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Soru ara..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        {items.length === 0 && <EmptyState text="Aradığınız soru bulunamadı" />}

        <View style={{ gap: spacing.md }}>
          {items.map((item) => {
            const open = openId === item.id;
            return (
              <Card key={item.id} style={styles.faq}>
                <TouchableOpacity style={styles.faqHead} onPress={() => setOpenId(open ? null : item.id)} activeOpacity={0.8}>
                  <Text style={styles.question}>{item.question}</Text>
                  {open ? <ChevronUp size={18} color={colors.navy} /> : <ChevronDown size={18} color={colors.navy} />}
                </TouchableOpacity>
                {open && <Text style={styles.answer}>{item.answer}</Text>}
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 46,
    ...shadow,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-Regular' },
  faq: { padding: spacing.lg },
  faqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  question: { flex: 1, color: colors.text, fontSize: 15, fontFamily: 'Inter-SemiBold' },
  answer: { color: colors.textMuted, fontSize: 14, lineHeight: 21, marginTop: spacing.md, fontFamily: 'Inter-Regular' },
});
