import { colors } from '../../constants/theme';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2, Calendar, Clock, MapPin, CreditCard } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Logo from '../../components/Logo';
import { useI18n, fmt } from '../../i18n';

export default function PaymentSuccess() {
  const params = useLocalSearchParams();
  const { t, locale } = useI18n();
  const s = t.paymentSuccess;
  const [countdown, setCountdown] = useState(5);

  const transactionId = String(params.oid ?? '—');
  const currentDate = new Date().toLocaleDateString(locale);
  const vehicleType = params.type === 'car' ? t.deposit.vipCar : t.deposit.vipMinibus;

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.replace('/(tabs)');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Logo width={120} height={40} />
        </View>

        <LinearGradient
          colors={['#4caf50', '#66bb6a']}
          style={styles.successCard}
        >
          <View style={styles.iconContainer}>
            <CheckCircle2 size={80} color="#ffffff" />
          </View>

          <Text style={styles.successTitle}>{s.title}</Text>
          <Text style={styles.successMessage}>
            {s.text}
          </Text>
        </LinearGradient>

        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>{s.details}</Text>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <CreditCard size={20} color="#FF6600" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{s.txNo}</Text>
              <Text style={styles.detailValue}>{transactionId}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Calendar size={20} color="#FF6600" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{s.txDate}</Text>
              <Text style={styles.detailValue}>{currentDate}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <MapPin size={20} color="#FF6600" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{s.vehicleType}</Text>
              <Text style={styles.detailValue}>{fmt(s.vehicleCount, { type: vehicleType, count: String(params.vehicleCount ?? 1) })}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Clock size={20} color="#FF6600" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{s.time}</Text>
              <Text style={styles.detailValue}>{params.date} - {params.time}</Text>
            </View>
          </View>

          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>{s.paid}</Text>
            <Text style={styles.amountValue}>${params.amount}</Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {s.info}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {s.redirect}
          </Text>
          <Text style={styles.countdownText}>{fmt(s.seconds, { count: countdown })}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  successCard: {
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.95,
  },
  detailsCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 15,
    color: '#ffffff',
    fontWeight: '600',
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  amountLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  amountValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  infoBox: {
    backgroundColor: colors.infoSoft,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#8AB4F8',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 8,
  },
  countdownText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
  },
});
