import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, MessageCircle, Eye, Check, X } from 'lucide-react-native';
import { router } from 'expo-router';

interface NotificationReport {
  id: string;
  title: string;
  message: string;
  sentTo: string;
  sentAt: Date;
  delivered: boolean;
  read: boolean;
  clicked: boolean;
  method: 'app' | 'whatsapp';
}

const mockReports: NotificationReport[] = [
  {
    id: '1',
    title: 'Ödeme Uyarısı',
    message: 'Ödemenizde sıkıntı var, düzeltmezseniz kurye talebi size ulaşmayacaktır.',
    sentTo: 'mehmet@example.com',
    sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    delivered: true,
    read: true,
    clicked: false,
    method: 'app',
  },
  {
    id: '2',
    title: 'Kampanya Bildirimi',
    message: '30 Eylül 2025\'e kadar! Her 20 referans = 1 ay ücretsiz',
    sentTo: 'Tüm Kullanıcılar',
    sentAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    delivered: true,
    read: false,
    clicked: false,
    method: 'whatsapp',
  },
];

export default function NotificationReportsScreen() {
  const [reports] = useState<NotificationReport[]>(mockReports);

  const getStatusColor = (delivered: boolean, read: boolean) => {
    if (!delivered) return '#f44336';
    if (!read) return '#ff9800';
    return '#4caf50';
  };

  const getStatusText = (delivered: boolean, read: boolean) => {
    if (!delivered) return 'Ulaşmadı';
    if (!read) return 'Okunmadı';
    return 'Okundu';
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#ffffff" />
        </Pressable>
        <Text style={styles.headerTitle}>Bildirim Raporları</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {reports.map((report) => (
          <View key={report.id} style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>{report.title}</Text>
                <Text style={styles.reportRecipient}>Alıcı: {report.sentTo}</Text>
                <Text style={styles.reportTime}>
                  {report.sentAt.toLocaleString('tr-TR')}
                </Text>
              </View>
              
              <View style={styles.reportMethod}>
                <Text style={styles.methodText}>
                  {report.method === 'app' ? '📱 Uygulama' : '💬 WhatsApp'}
                </Text>
              </View>
            </View>

            <Text style={styles.reportMessage}>{report.message}</Text>

            <View style={styles.reportStats}>
              <View style={styles.statItem}>
                <MessageCircle size={16} color={getStatusColor(report.delivered, false)} />
                <Text style={[styles.statText, { color: getStatusColor(report.delivered, false) }]}>
                  {report.delivered ? 'Ulaştı' : 'Ulaşmadı'}
                </Text>
              </View>

              <View style={styles.statItem}>
                <Eye size={16} color={getStatusColor(report.delivered, report.read)} />
                <Text style={[styles.statText, { color: getStatusColor(report.delivered, report.read) }]}>
                  {getStatusText(report.delivered, report.read)}
                </Text>
              </View>

              <View style={styles.statItem}>
                {report.clicked ? (
                  <Check size={16} color="#4caf50" />
                ) : (
                  <X size={16} color="#f44336" />
                )}
                <Text style={[styles.statText, { color: report.clicked ? '#4caf50' : '#f44336' }]}>
                  {report.clicked ? 'Tıklandı' : 'Tıklanmadı'}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2137',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  reportCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  reportRecipient: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  reportTime: {
    fontSize: 10,
    color: '#9e9e9e',
  },
  reportMethod: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  methodText: {
    fontSize: 10,
    color: '#666',
  },
  reportMessage: {
    fontSize: 12,
    color: '#333',
    marginBottom: 12,
    lineHeight: 18,
  },
  reportStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 10,
    marginLeft: 4,
    fontWeight: '500',
  },
});