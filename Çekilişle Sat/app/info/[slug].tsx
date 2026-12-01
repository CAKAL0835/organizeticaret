import React from 'react';
import { Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { useAppSettings } from '@/contexts/SettingsContext';
import { SettingKey, paragraphs } from '@/lib/settings';
import { Card, EmptyState, ScreenHeader, goBack } from '@/components/ui';

// Her sayfanın metni yönetim panelinden değiştirilebilir (boşsa aşağıdaki yerleşik metin kullanılır).
const PAGE_SETTING: Record<string, SettingKey> = { how: 'page_how', privacy: 'page_privacy', terms: 'page_terms' };

interface Page {
  title: string;
  sections: { heading: string; body: string }[];
  email?: boolean;
}

const PAGES: Record<string, Page> = {
  how: {
    title: 'Nasıl Çalışır?',
    sections: [
      { heading: '1. Çekilişi seç', body: 'Ana sayfa veya Kategoriler bölümünden katılmak istediğin çekilişi bul ve detayına gir.' },
      { heading: '2. Bilet al', body: 'Almak istediğin bilet adedini seçip ödeme adımına geç. Her bilet çekilişte sana bir numara kazandırır.' },
      { heading: '3. Çekilişi bekle', body: 'Çekilişin tüm biletleri satıldığında çekiliş yapılır. Biletlerim bölümünden ilerlemeyi takip edebilirsin.' },
      { heading: '4. Sonucu öğren', body: 'Kazanan, çekiliş sonuçları ekranında ve bildirimle duyurulur. Kazanan kişiyle iletişime geçilir.' },
      { heading: 'Ürününü satmak istersen', body: 'Ortadaki "+" düğmesiyle ilan oluştur. İlanın onaylandığında yayına çıkar ve biletler satılmaya başlar.' },
    ],
  },
  contact: {
    title: 'İletişim',
    email: true,
    sections: [{ heading: 'Bize ulaşın', body: 'Soru, öneri ve sorunlarınız için e-posta ile yazabilirsiniz. En kısa sürede dönüş yapılır.' }],
  },
  privacy: {
    title: 'Gizlilik Politikası',
    sections: [
      { heading: 'Topladığımız bilgiler', body: 'Hesap oluştururken ad soyad ve e-posta adresini, isteğe bağlı olarak telefon ve adres bilgisini alırız. İlan verirken yüklediğin fotoğraflar ve ürün bilgileri de saklanır.' },
      { heading: 'Bilgilerin kullanımı', body: 'Bilgilerin hesabını yönetmek, ilan ve bilet işlemlerini yürütmek ve seninle iletişime geçmek için kullanılır.' },
      { heading: 'Ülke algılama', body: 'Fiyatları para biriminizde gösterebilmek için IP adresinizden yalnızca ülkeniz belirlenir; bunun için herkese açık bir ülke algılama servisine istek gönderilir ve IP adresiniz o servise iletilir. IP adresiniz veritabanımızda saklanmaz. Ayarlar > Para birimi bölümünden para birimini elle seçerek bu sorguyu kapatabilirsiniz.' },
      { heading: 'Paylaşım', body: 'Ad soyad ve profil fotoğrafın, ilan sahibi veya çekiliş kazananı olduğunda diğer kullanıcılara görünebilir. E-posta, telefon ve adresin diğer kullanıcılarla paylaşılmaz.' },
    ],
  },
  terms: {
    title: 'Kullanım Koşulları',
    sections: [
      { heading: 'Hesap', body: 'Doğru ve güncel bilgi vermekten ve hesabının güvenliğinden sen sorumlusun.' },
      { heading: 'İlanlar', body: 'İlanlar yönetici onayından sonra yayına çıkar. Yanıltıcı veya tutarsız bilgi içeren ilanlar reddedilebilir veya kaldırılabilir.' },
      { heading: 'Çekilişler', body: 'Bir çekiliş, tüm biletleri satıldığında yapılır. Çekiliş sonucu kesindir ve sistem tarafından kayıt altına alınır.' },
      { heading: 'Komisyon', body: 'Çekiliş bittiğinde, asgari satış tutarı üzerinden %15 komisyon kesilir; asgari tutarı aşan kısmın %50\'si komisyon ve masraf olarak kesilir.' },
      { heading: 'Kazanan duyurusu', body: 'Bilet alarak, çekilişi kazanmanız halinde adınızın ve soyadınızın tüm kullanıcılara sayfada ve bildirimle duyurulmasını kabul etmiş olursunuz. Çekilişler otomatik yapılır ve sonuç, herkesin uygulamadan doğrulayabileceği kanıtlanabilir adil yöntemle belirlenir.' },
    ],
  },
};

// Yardım menüsündeki bilgi sayfaları (nasıl çalışır, iletişim, gizlilik, koşullar).
export default function InfoScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = PAGES[String(slug)];
  const { settings } = useAppSettings();
  const contactEmail = settings.contact_email;
  const custom = PAGE_SETTING[String(slug)] ? paragraphs(settings[PAGE_SETTING[String(slug)]]) : null;
  const sections = custom ? custom.map((body, i) => ({ heading: i === 0 ? (page?.title ?? '') : '', body })) : (page?.sections ?? []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title={page?.title ?? 'Bilgi'} onBack={() => goBack('/help')} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!page && <EmptyState text="Sayfa bulunamadı" />}
        {sections.map((s, i) => (
          <Card key={i} style={{ gap: spacing.sm }}>
            {!!s.heading && <Text style={styles.heading}>{s.heading}</Text>}
            <Text style={styles.body}>{s.body}</Text>
          </Card>
        ))}
        {page?.email && (
          <TouchableOpacity style={styles.mailBtn} onPress={() => Linking.openURL(`mailto:${contactEmail}`)}>
            <Mail size={18} color={colors.white} />
            <Text style={styles.mailText}>{contactEmail}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  scroll: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md, minHeight: '100%' },
  heading: { color: colors.navy, fontSize: 16, fontFamily: 'Inter-Bold' },
  body: { color: colors.text, fontSize: 14, lineHeight: 21, fontFamily: 'Inter-Regular' },
  mailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.orange,
    borderRadius: radius.pill,
    paddingVertical: 14,
  },
  mailText: { color: colors.white, fontSize: 14, fontFamily: 'Inter-Bold' },
});
