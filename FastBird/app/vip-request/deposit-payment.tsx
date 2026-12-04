import { colors } from '../../constants/theme';
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Shield, CheckCircle2 } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Logo from '../../components/Logo';
import { useI18n, fmt } from '../../i18n';
import { paymentsEnabled, payWithPayTR, vipService } from '../../services/payments';

export default function DepositPayment() {
  const params = useLocalSearchParams();
  const { t } = useI18n();
  const d = t.deposit;
  const [busy, setBusy] = useState(false);
  const requestId = useRef<string | null>(null);

  const depositAmount = Number(params.depositAmount) || 20;
  const vehicleType = params.type === 'car' ? d.vipCar : d.vipMinibus;

  const handlePayment = async () => {
    setBusy(true);
    try {
      // Talep bir kez kaydedilir (yeniden denemede çoğaltılmaz)
      if (!requestId.current) {
        requestId.current = await vipService.create({
          segment: String(params.type),
          vehicleCount: Number(params.vehicleCount) || 1,
          pickup: String(params.pickup ?? ''),
          dropoff: String(params.dropoff ?? ''),
          when: `${params.date ?? ''} ${params.time ?? ''}`.trim(),
          protocols: String(params.protocols ?? '').split(',').filter(Boolean),
        });
      }
      if (!(await paymentsEnabled())) {
        Alert.alert(t.common.ok, d.paymentsOff, [{ text: t.common.ok, onPress: () => router.replace('/(tabs)') }]);
        return;
      }
      const { result, merchantOid } = await payWithPayTR('vip_deposit', { vip_request_id: requestId.current });
      if (result === 'paid') {
        router.replace({
          pathname: '/vip-request/payment-success',
          params: { ...params, amount: depositAmount, oid: merchantOid, vipId: requestId.current },
        } as any);
      } else if (result === 'not_configured') Alert.alert(t.common.error, t.payment.unavailable);
      else if (result === 'timeout') Alert.alert(t.common.warning, t.payment.timeout);
      else if (result === 'failed') Alert.alert(t.common.error, t.payment.failed);
    } catch (e: any) {
      Alert.alert(t.common.error, d.submitError);
    } finally {
      setBusy(false);
    }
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


          <View style={styles.securityBox}>
            <Shield size={20} color="#4caf50" />
            <Text style={styles.securityText}>
              {d.secureInfo}
            </Text>
          </View>

          <Pressable style={[styles.payButton, busy && { opacity: 0.6 }]} disabled={busy} onPress={handlePayment}>
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.payGradient}
            >
              {busy ? <ActivityIndicator color="#000000" /> : <CheckCircle2 size={24} color="#000000" />}
              <Text style={styles.payButtonText}>{d.payNow}</Text>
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
    color: colors.textMuted,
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
    backgroundColor: colors.infoSoft,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  bankInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8AB4F8',
    marginBottom: 8,
  },
  bankInfoText: {
    fontSize: 14,
    color: '#8AB4F8',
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
    color: colors.text,
  },
});
