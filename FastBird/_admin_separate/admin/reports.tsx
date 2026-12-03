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
import { ArrowLeft, TrendingUp, Users, DollarSign, Calendar, Download } from 'lucide-react-native';
import { router } from 'expo-router';

const reportData = {
  totalUsers: 1247,
  totalCouriers: 156,
  totalBusinesses: 1091,
  totalRequests: 3428,
  completedRequests: 3201,
  cancelledRequests: 227,
  totalRevenue: 15630,
  monthlyRevenue: 2840,
  averageRequestTime: 8.5,
  successRate: 93.4,
};

const userStats = [
  { name: 'Mehmet Yılmaz', type: 'Kurye', requestsSent: 0, requestsReceived: 45, completed: 42 },
  { name: 'Ayşe Demir', type: 'İşletme', requestsSent: 28, requestsReceived: 0, completed: 25 },
  { name: 'Ali Kaya', type: 'Kurye', requestsSent: 0, requestsReceived: 32, completed: 30 },
  { name: 'Fatma Özkan', type: 'İşletme', requestsSent: 15, requestsReceived: 0, completed: 14 },
  { name: 'Hasan Demir', type: 'Kurye', requestsSent: 0, requestsReceived: 38, completed: 35 },
];

export default function AdminReportsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  const StatCard = ({ icon, title, value, subtitle, color }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#ffffff" />
        </Pressable>
        <Text style={styles.headerTitle}>Raporlar</Text>
        <Pressable style={styles.downloadButton}>
          <Download size={24} color="#ffffff" />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Period Selection */}
        <View style={styles.periodSection}>
          <Text style={styles.sectionTitle}>Rapor Dönemi</Text>
          <View style={styles.periodButtons}>
            {['week', 'month', 'year'].map((period) => (
              <Pressable
                key={period}
                style={[styles.periodButton, selectedPeriod === period && styles.periodButtonActive]}
                onPress={() => setSelectedPeriod(period as any)}
              >
                <Text style={[styles.periodButtonText, selectedPeriod === period && styles.periodButtonTextActive]}>
                  {period === 'week' ? 'Haftalık' : period === 'month' ? 'Aylık' : 'Yıllık'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Overview Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Genel İstatistikler</Text>
          
          <View style={styles.statsGrid}>
            <StatCard
              icon={<Users size={24} color="#2196f3" />}
              title="Toplam Kullanıcı"
              value={reportData.totalUsers.toLocaleString()}
              subtitle={`${reportData.totalCouriers} Kurye, ${reportData.totalBusinesses} İşletme`}
              color="#2196f3"
            />
            <StatCard
              icon={<TrendingUp size={24} color="#4caf50" />}
              title="Toplam Talep"
              value={reportData.totalRequests.toLocaleString()}
              subtitle={`%${reportData.successRate} başarı oranı`}
              color="#4caf50"
            />
            <StatCard
              icon={<DollarSign size={24} color="#ff9800" />}
              title="Toplam Gelir"
              value={`$${reportData.totalRevenue.toLocaleString()}`}
              subtitle={`Bu ay: $${reportData.monthlyRevenue}`}
              color="#ff9800"
            />
            <StatCard
              icon={<Calendar size={24} color="#9c27b0" />}
              title="Ortalama Yanıt"
              value={`${reportData.averageRequestTime}s`}
              subtitle="Kurye yanıt süresi"
              color="#9c27b0"
            />
          </View>
        </View>

        {/* User Performance */}
        <View style={styles.performanceSection}>
          <Text style={styles.sectionTitle}>Kullanıcı Performansı</Text>
          
          <View style={styles.performanceHeader}>
            <Text style={styles.performanceHeaderText}>Ad Soyad</Text>
            <Text style={styles.performanceHeaderText}>Tip</Text>
            <Text style={styles.performanceHeaderText}>Gönderilen</Text>
            <Text style={styles.performanceHeaderText}>Alınan</Text>
            <Text style={styles.performanceHeaderText}>Tamamlanan</Text>
          </View>

          {userStats.map((user, index) => (
            <View key={index} style={styles.performanceRow}>
              <Text style={styles.performanceCell}>{user.name}</Text>
              <Text style={[styles.performanceCell, { color: user.type === 'Kurye' ? '#FF6600' : '#2196f3' }]}>
                {user.type}
              </Text>
              <Text style={styles.performanceCell}>{user.requestsSent}</Text>
              <Text style={styles.performanceCell}>{user.requestsReceived}</Text>
              <Text style={styles.performanceCell}>{user.completed}</Text>
            </View>
          ))}
        </View>

        {/* Revenue Chart */}
        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Gelir Analizi</Text>
          
          <View style={styles.chartContainer}>
            <View style={styles.chartBar}>
              <View style={[styles.chartBarFill, { height: '80%', backgroundColor: '#FF6600' }]} />
              <Text style={styles.chartLabel}>Ocak</Text>
            </View>
            <View style={styles.chartBar}>
              <View style={[styles.chartBarFill, { height: '65%', backgroundColor: '#FF6600' }]} />
              <Text style={styles.chartLabel}>Şubat</Text>
            </View>
            <View style={styles.chartBar}>
              <View style={[styles.chartBarFill, { height: '90%', backgroundColor: '#FF6600' }]} />
              <Text style={styles.chartLabel}>Mart</Text>
            </View>
            <View style={styles.chartBar}>
              <View style={[styles.chartBarFill, { height: '75%', backgroundColor: '#FF6600' }]} />
              <Text style={styles.chartLabel}>Nisan</Text>
            </View>
            <View style={styles.chartBar}>
              <View style={[styles.chartBarFill, { height: '95%', backgroundColor: '#FF6600' }]} />
              <Text style={styles.chartLabel}>Mayıs</Text>
            </View>
          </View>
        </View>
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
  downloadButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  periodSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#FF6600',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#ffffff',
  },
  statsSection: {
    margin: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 11,
    color: '#4caf50',
    fontWeight: '500',
  },
  performanceSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  performanceHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
    marginBottom: 8,
  },
  performanceHeaderText: {
    flex: 1,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  performanceRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  performanceCell: {
    flex: 1,
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  chartSection: {
    backgroundColor: '#ffffff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    paddingHorizontal: 10,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 2,
  },
  chartBarFill: {
    width: '80%',
    borderRadius: 4,
    marginBottom: 8,
  },
  chartLabel: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
});