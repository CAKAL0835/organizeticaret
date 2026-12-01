import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Crown, DollarSign, Clock, MessageSquare, Mail, Save } from 'lucide-react-native';
import { router } from 'expo-router';
import Logo from '../../components/Logo';

export default function VipSettings() {
  const [depositAmount, setDepositAmount] = useState('20');
  const [depositRefundRate, setDepositRefundRate] = useState('50');
  const [waitingInterval, setWaitingInterval] = useState('30');
  const [waitingFee, setWaitingFee] = useState('15');
  const [monthlySubscription, setMonthlySubscription] = useState('20');
  const [depositWarningMessage, setDepositWarningMessage] = useState(
    'Araç sahibinin zarar görmemesi için programınız iptal olduğunda sürücü tazminatı için kaparo ödenmelidir. Bu ödeme hizmet bitiminde toplam ücret içinden düşecektir.'
  );
  const [waitingWarningCustomer, setWaitingWarningCustomer] = useState(
    'Trafik dışı bekleme durumunda her {interval} dakika bekleme için {fee}$ ücret ilave edilecektir'
  );
  const [waitingWarningDriver, setWaitingWarningDriver] = useState(
    'Günlük kiralama dışında km başı ücretli kiralamalar için bekleme durumunda her {interval} dakika için {fee}$ ilave ödeme alacağınız unutmayın'
  );
  const [supportEmail, setSupportEmail] = useState('support@fastbird.com');
  const [complaintEmail, setComplaintEmail] = useState('complaints@fastbird.com');
  const [praiseEmail, setPraiseEmail] = useState('feedback@fastbird.com');

  const handleSave = () => {
    alert('VIP ayarları başarıyla kaydedildi');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#ffffff" />
          </Pressable>
          <Logo width={100} height={33} />
          <View style={{ width: 40 }} />
        </View>

        <LinearGradient
          colors={['#FFD700', '#FFA500']}
          style={styles.heroSection}
        >
          <Crown size={48} color="#ffffff" />
          <Text style={styles.heroTitle}>VIP Sistem Ayarları</Text>
          <Text style={styles.heroSubtitle}>
            Tüm VIP araç sistemi parametrelerini yönetin
          </Text>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kaparo Ayarları</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kaparo Tutarı ($)</Text>
              <View style={styles.priceInputContainer}>
                <DollarSign size={20} color="#FFD700" />
                <TextInput
                  style={styles.priceInput}
                  value={depositAmount}
                  onChangeText={setDepositAmount}
                  placeholder="20"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kaparo Geri Ödeme Oranı (%)</Text>
              <View style={styles.inputNote}>
                <Text style={styles.inputNoteText}>
                  İptal durumunda sürücüye verilen tazminat oranı
                </Text>
              </View>
              <View style={styles.priceInputContainer}>
                <Text style={styles.percentSymbol}>%</Text>
                <TextInput
                  style={styles.priceInput}
                  value={depositRefundRate}
                  onChangeText={setDepositRefundRate}
                  placeholder="50"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kaparo Uyarı Mesajı</Text>
              <TextInput
                style={styles.textArea}
                value={depositWarningMessage}
                onChangeText={setDepositWarningMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bekleme Ücreti Ayarları</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bekleme Süresi Aralığı (Dakika)</Text>
              <View style={styles.priceInputContainer}>
                <Clock size={20} color="#1976d2" />
                <TextInput
                  style={styles.priceInput}
                  value={waitingInterval}
                  onChangeText={setWaitingInterval}
                  placeholder="30"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bekleme Ücreti ($)</Text>
              <View style={styles.priceInputContainer}>
                <DollarSign size={20} color="#FFD700" />
                <TextInput
                  style={styles.priceInput}
                  value={waitingFee}
                  onChangeText={setWaitingFee}
                  placeholder="15"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Müşteri Bekleme Uyarısı</Text>
              <View style={styles.inputNote}>
                <Text style={styles.inputNoteText}>
                  {'{interval}'} ve {'{fee}'} otomatik değiştirilecektir
                </Text>
              </View>
              <TextInput
                style={styles.textArea}
                value={waitingWarningCustomer}
                onChangeText={setWaitingWarningCustomer}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sürücü Bekleme Uyarısı</Text>
              <View style={styles.inputNote}>
                <Text style={styles.inputNoteText}>
                  {'{interval}'} ve {'{fee}'} otomatik değiştirilecektir
                </Text>
              </View>
              <TextInput
                style={styles.textArea}
                value={waitingWarningDriver}
                onChangeText={setWaitingWarningDriver}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Abonelik Ayarları</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Aylık Abonelik Ücreti ($)</Text>
              <View style={styles.priceInputContainer}>
                <DollarSign size={20} color="#FFD700" />
                <TextInput
                  style={styles.priceInput}
                  value={monthlySubscription}
                  onChangeText={setMonthlySubscription}
                  placeholder="20"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.subscriptionNote}>
                <Text style={styles.subscriptionNoteText}>
                  VIP araç sahiplerinin ödeyeceği aylık üyelik bedeli
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>İletişim E-postaları</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Destek E-postası</Text>
              <View style={styles.emailInputContainer}>
                <Mail size={20} color="#1976d2" />
                <TextInput
                  style={styles.emailInput}
                  value={supportEmail}
                  onChangeText={setSupportEmail}
                  placeholder="support@fastbird.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Şikayet E-postası</Text>
              <View style={styles.emailInputContainer}>
                <Mail size={20} color="#f44336" />
                <TextInput
                  style={styles.emailInput}
                  value={complaintEmail}
                  onChangeText={setComplaintEmail}
                  placeholder="complaints@fastbird.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Övgü/Geri Bildirim E-postası</Text>
              <View style={styles.emailInputContainer}>
                <Mail size={20} color="#4caf50" />
                <TextInput
                  style={styles.emailInput}
                  value={praiseEmail}
                  onChangeText={setPraiseEmail}
                  placeholder="feedback@fastbird.com"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>
          </View>

          <Pressable style={styles.saveButton} onPress={handleSave}>
            <LinearGradient
              colors={['#4caf50', '#66bb6a']}
              style={styles.saveGradient}
            >
              <Save size={24} color="#ffffff" />
              <Text style={styles.saveButtonText}>Ayarları Kaydet</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0D2137',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroSection: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 16,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
    marginTop: 8,
    textAlign: 'center',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  priceInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
  },
  percentSymbol: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  emailInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  emailInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
  },
  textArea: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    minHeight: 100,
  },
  inputNote: {
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  inputNoteText: {
    fontSize: 12,
    color: '#0d47a1',
    lineHeight: 16,
  },
  subscriptionNote: {
    marginTop: 8,
  },
  subscriptionNoteText: {
    fontSize: 12,
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
