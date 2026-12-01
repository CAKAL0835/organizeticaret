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
import { Users, MapPin, TrendingUp, MessageCircle, Gift, Image as ImageIcon, Settings, ChartBar as BarChart3, Shield, DollarSign, LogOut, CreditCard } from 'lucide-react-native';
import { router } from 'expo-router';
import { supabase } from '../../utils/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Logo from '../../components/Logo';

const adminStats = {
  totalUsers: 1247,
  activeCouriers: 156,
  totalRequests: 3428,
  completedRequests: 3201,
  revenue: 15630,
  campaignClicks: 892,
};

export default function AdminDashboard() {
  const handleLogout = async () => {
    await supabase.auth.signOut().catch(() => {});
    await AsyncStorage.multiRemove(['isAdminMasterLogin', 'adminAuthenticated', 'userType', 'isLoggedIn']);
    router.replace('/welcome');
  };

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

  const ActionCard = ({ icon, title, subtitle, onPress, color }: any) => (
    <Pressable style={styles.actionCard} onPress={onPress}>
      <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTitleContainer}>
            <Logo width={100} height={50} withFrame />
            <Text style={styles.headerTitle}>Admin Panel</Text>
          </View>
          <View style={styles.headerButtons}>
            <Pressable
              style={styles.homeButton}
              onPress={() => router.replace('/(tabs)')}
            >
              <Text style={styles.homeButtonText}>Anasayfa</Text>
            </Pressable>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={20} color="#ffffff" />
            </Pressable>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Grid */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Genel İstatistikler</Text>
          
          <View style={styles.statsGrid}>
            <StatCard
              icon={<Users size={24} color="#2196f3" />}
              title="Toplam Kullanıcı"
              value={adminStats.totalUsers.toLocaleString()}
              subtitle="+24 bu hafta"
              color="#2196f3"
            />
            <StatCard
              icon={<Shield size={24} color="#4caf50" />}
              title="Aktif Kurye"
              value={adminStats.activeCouriers}
              subtitle="Online şu anda"
              color="#4caf50"
            />
            <StatCard
              icon={<TrendingUp size={24} color="#ff9800" />}
              title="Toplam Talep"
              value={adminStats.totalRequests.toLocaleString()}
              subtitle="%93 başarı oranı"
              color="#ff9800"
            />
            <StatCard
              icon={<DollarSign size={24} color="#e91e63" />}
              title="Gelir"
              value={`$${adminStats.revenue.toLocaleString()}`}
              subtitle="Bu ay"
              color="#e91e63"
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          
          <ActionCard
            icon={<Users size={24} color="#2196f3" />}
            title="Kullanıcı Yönetimi"
            subtitle="Kullanıcıları görüntüle, engelle ve düzenle"
            onPress={() => router.push('/admin/users')}
            color="#2196f3"
          />
          
          <ActionCard
            icon={<Gift size={24} color="#9c27b0" />}
            title="Kampanya Yönetimi"
            subtitle="Kampanyaları düzenle ve yayınla"
            onPress={() => router.push('/admin/campaigns')}
            color="#9c27b0"
          />
          
          <ActionCard
            icon={<ImageIcon size={24} color="#ff5722" />}
            title="Slayt Yönetimi"
            subtitle="Ana sayfa slaytlarını düzenle"
            onPress={() => router.push('/admin/slides')}
            color="#ff5722"
          />
          
          <ActionCard
            icon={<MessageCircle size={24} color="#607d8b" />}
            title="Bildirim Gönder"
            subtitle="Lokasyon veya kullanıcı bazlı bildirim"
            onPress={() => router.push('/admin/notifications')}
            color="#607d8b"
          />
          
          <ActionCard
            icon={<BarChart3 size={24} color="#9c27b0" />}
            title="Bildirim Raporları"
            subtitle="Gönderilen bildirimlerin durumu"
            onPress={() => router.push('/admin/notification-reports')}
            color="#9c27b0"
          />
          
          <ActionCard
            icon={<BarChart3 size={24} color="#795548" />}
            title="Raporlar"
            subtitle="Detaylı analiz ve raporları görüntüle"
            onPress={() => router.push('/admin/reports')}
            color="#795548"
          />
          
          <ActionCard
            icon={<Settings size={24} color="#546e7a" />}
            title="Sistem Ayarları"
            subtitle="Uygulama ayarları ve konfigürasyon"
            onPress={() => router.push('/admin/system-settings')}
            color="#546e7a"
          />
          
          <ActionCard
            icon={<Shield size={24} color="#9c27b0" />}
            title="Admin Yönetimi"
            subtitle="Admin kullanıcıları ve yetki atamaları"
            onPress={() => router.push('/admin/admin-management')}
            color="#9c27b0"
          />
          
          <ActionCard
            icon={<CreditCard size={24} color="#607d8b" />}
            title="İşletme Ödemeleri"
            subtitle="İşletme ödeme ayarları ve kontrol"
            onPress={() => router.push('/admin/business-payments')}
            color="#607d8b"
          />
          
          <ActionCard
            icon={<TrendingUp size={24} color="#ff9800" />}
            title="Fırsat Yönetimi"
            subtitle="Yatırım fırsatları ve hisse senedi yönetimi"
            onPress={() => router.push('/admin/opportunities')}
            color="#ff9800"
          />
          
          <ActionCard
            icon={<TrendingUp size={24} color="#9c27b0" />}
            title="Hisse Alım Talepleri"
            subtitle="Kullanıcı yatırım taleplerini görüntüle ve yönet"
            onPress={() => router.push('/admin/investment-requests')}
            color="#9c27b0"
          />
        </View>

        {/* Recent Activity */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Son Aktiviteler</Text>
          
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <View style={styles.activityDot} />
              <Text style={styles.activityText}>
                Yeni kurye kaydı: Mehmet Yılmaz
              </Text>
              <Text style={styles.activityTime}>5 dk önce</Text>
            </View>
            
            <View style={styles.activityItem}>
              <View style={styles.activityDot} />
              <Text style={styles.activityText}>
                Kampanya güncellendi: 30 Eylül kampanyası
              </Text>
              <Text style={styles.activityTime}>15 dk önce</Text>
            </View>
            
            <View style={styles.activityItem}>
              <View style={styles.activityDot} />
              <Text style={styles.activityText}>
                Başarılı teslimat: Kadıköy bölgesi
              </Text>
              <Text style={styles.activityTime}>32 dk önce</Text>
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
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  homeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    marginRight: 8,
  },
  homeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.8,
    marginTop: 4,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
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
    fontSize: 20,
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
    fontSize: 12,
    color: '#4caf50',
    fontWeight: '500',
  },
  actionsSection: {
    padding: 16,
  },
  actionCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  recentSection: {
    padding: 16,
  },
  activityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6600',
    marginRight: 12,
  },
  activityText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#666',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  homeButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  homeButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});