import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, CreditCard, Building2, Shield, CheckCircle2 } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Logo from '../../components/Logo';
import { useI18n, fmt } from '../../i18n';
import { BANK_TRANSFER } from '../../constants/payments';

export default function DepositPayment() {
  const params = useLocalSearchParams();
  const { t } = useI18n();
  const d = t.deposit;
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [iban, setIban] = useState('');

  const depositAmount = Number(params.depositAmount) || 20;
  const vehicleType = params.type === 'car' ? d.vipCar : d.vipMinibus;
  const transferAvailable = !!BANK_TRANSFER.iban;

  const handlePayment = () => {
    if (paymentMethod === 'card') {
      if (!cardNumber || !cardName || !expiryDate || !cvv) {
        alert(d.fillCard);
        return;
      }
    } else {
      if (!iban) {
        alert(d.fillIban);
        return;
      }
    }

    router.push({
      pathname: '/vip-request/payment-success',
      params: {
        ...params,
        paymentMethod,
        amount: depositAmount
      }
    });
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

        <View style={styles.content}>
          <Text style={styles.pageTitle}>{d.title}</Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>{d.summary}</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{d.vehicleType}</Text>
              <Text style={styles.summaryValue}>{vehicleType}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{d.vehicleCount}</Text>
              <Text style={styles.summaryValue}>{params.vehicleCount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{d.date}</Text>
              <Text style={styles.summaryValue}>{params.date}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{d.time}</Text>
              <Text style={styles.summaryValue}>{params.time}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{d.route}</Text>
              <Text style={styles.summaryValue}>
                {params.pickup ? `${params.pickup} → ${params.dropoff}` : `${params.city}, ${params.country}`}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>{d.amount}</Text>
              <Text style={styles.totalValue}>${depositAmount}</Text>
            </View>
            <Text style={styles.depositNote}>
              {d.amountNote}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{d.method}</Text>

            <View style={styles.paymentMethodsContainer}>
              <Pressable
                style={[styles.paymentMethodButton, paymentMethod === 'card' && styles.paymentMethodButtonActive]}
                onPress={() => setPaymentMethod('card')}
              >
                <CreditCard size={24} color={paymentMethod === 'card' ? '#ffffff' : '#64748b'} />
                <Text style={[styles.paymentMethodText, paymentMethod === 'card' && styles.paymentMethodTextActive]}>
                  {d.card}
                </Text>
              </Pressable>

              {transferAvailable && (
              <Pressable
                style={[styles.paymentMethodButton, paymentMethod === 'transfer' && styles.paymentMethodButtonActive]}
                onPress={() => setPaymentMethod('transfer')}
              >
                <Building2 size={24} color={paymentMethod === 'transfer' ? '#ffffff' : '#64748b'} />
                <Text style={[styles.paymentMethodText, paymentMethod === 'transfer' && styles.paymentMethodTextActive]}>
                  {d.transfer}
                </Text>
              </Pressable>
              )}
            </View>
          </View>

          {paymentMethod === 'card' ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{d.cardInfo}</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>{d.cardNumber}</Text>
                <TextInput
                  style={styles.input}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>{d.cardName}</Text>
                <TextInput
                  style={styles.input}
                  value={cardName}
                  onChangeText={setCardName}
                  placeholder={d.cardNamePlaceholder}
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>{d.expiry}</Text>
                  <TextInput
                    style={styles.input}
                    value={expiryDate}
                    onChangeText={setExpiryDate}
                    placeholder="MM/YY"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={5}
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>{d.cvv}</Text>
                  <TextInput
                    style={styles.input}
                    value={cvv}
                    onChangeText={setCvv}
                    placeholder="123"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={3}
                    secureTextEntry
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{d.transferInfo}</Text>

              <View style={styles.bankInfoBox}>
                <Text style={styles.bankInfoText}>{fmt(d.bank, { bank: BANK_TRANSFER.bank })}</Text>
                <Text style={styles.bankInfoText}>{fmt(d.iban, { iban: BANK_TRANSFER.iban })}</Text>
                <Text style={styles.bankInfoText}>{fmt(d.recipient, { name: BANK_TRANSFER.recipient })}</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>{d.senderIban}</Text>
                <TextInput
                  style={styles.input}
                  value={iban}
                  onChangeText={setIban}
                  placeholder="IBAN"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="characters"
                />
              </View>

              <Text style={styles.transferNote}>
                {d.transferNote}
              </Text>
            </View>
          )}

          <View style={styles.securityBox}>
            <Shield size={20} color="#4caf50" />
            <Text style={styles.securityText}>
              {d.secure}
            </Text>
          </View>

          <Pressable style={styles.payButton} onPress={handlePayment}>
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.payGradient}
            >
              <CheckCircle2 size={24} color="#000000" />
              <Text style={styles.payButtonText}>
                {paymentMethod === 'card' ? d.complete : d.transferDone}
              </Text>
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
  content: {
    padding: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  summaryValue: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  depositNote: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 8,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  paymentMethodsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentMethodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  paymentMethodButtonActive: {
    backgroundColor: '#FF6600',
    borderColor: '#FF6600',
  },
  paymentMethodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  paymentMethodTextActive: {
    color: '#ffffff',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  bankInfoBox: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  bankInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0d47a1',
    marginBottom: 8,
  },
  bankInfoText: {
    fontSize: 14,
    color: '#1565c0',
    marginBottom: 4,
  },
  transferNote: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  securityText: {
    flex: 1,
    fontSize: 13,
    color: '#4caf50',
    lineHeight: 18,
  },
  payButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  payGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
});
