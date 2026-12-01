import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Shield, 
  ShieldOff,
  Truck,
  Building2,
  Phone,
  MapPin
} from 'lucide-react-native';
import { router } from 'expo-router';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'courier' | 'business';
  location: string;
  requestsSent: number;
  requestsReceived: number;
  completed: number;
  isBlocked: boolean;
  joinDate: Date;
}

const mockUsers: User[] = [
  {
    id: '1',
    name: 'Mehmet Yılmaz',
    email: 'mehmet@example.com',
    phone: '+90 532 123 4567',
    type: 'courier',
    location: 'Kadıköy, İstanbul',
    requestsSent: 0,
    requestsReceived: 45,
    completed: 42,
    isBlocked: false,
    joinDate: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Ayşe Demir',
    email: 'ayse@example.com',
    phone: '+90 541 987 6543',
    type: 'business',
    location: 'Beşiktaş, İstanbul',
    requestsSent: 28,
    requestsReceived: 0,
    completed: 25,
    isBlocked: false,
    joinDate: new Date('2024-02-10'),
  },
  {
    id: '3',
    name: 'Ali Kaya',
    email: 'ali@example.com',
    phone: '+90 555 444 3322',
    type: 'courier',
    location: 'Şişli, İstanbul',
    requestsSent: 0,
    requestsReceived: 32,
    completed: 30,
    isBlocked: true,
    joinDate: new Date('2024-01-20'),
  },
];

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'courier' | 'business'>('all');

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || user.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleBlockUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    Alert.alert(
      user.isBlocked ? 'Engeli Kaldır' : 'Kullanıcı Engelle',
      `${user.name} kullanıcısını ${user.isBlocked ? 'engellemeden çıkarmak' : 'engellemek'} istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: user.isBlocked ? 'Engeli Kaldır' : 'Engelle',
          style: user.isBlocked ? 'default' : 'destructive',
          onPress: () => {
            // Sebep girme için ikinci alert
            Alert.prompt(
              'Sebep Belirtin',
              'Lütfen bu işlem için bir sebep yazın:',
              [
                { text: 'İptal', style: 'cancel' },
                {
                  text: 'Tamam',
                  onPress: (reason) => {
                    if (!reason || reason.trim() === '') {
                      Alert.alert('Hata', 'Lütfen bir sebep yazın.');
                      return;
                    }
                    
                    // Kullanıcı durumunu güncelle
            setUsers(prev => 
              prev.map(u => 
                u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
              )
            );
                    
                    // Bildirim gönder
                    const action = user.isBlocked ? 'engeliniz kaldırıldı' : 'engellendiniz';
                    Alert.alert(
                      'Başarılı', 
                      `${user.name} kullanıcısına "${reason}" sebebiyle ${action} bildirimi gönderildi.`
                    );
                  }
                }
              ],
              'plain-text',
              reason || ''
            );
          }
        }
      ]
    );
  };

  const renderUserItem = ({ item }: { item: User }) => (
    <View style={[styles.userCard, item.isBlocked && styles.blockedUserCard]}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <View style={styles.userTypeIcon}>
            {item.type === 'courier' ? (
              <Truck size={20} color="#FF6600" />
            ) : (
              <Building2 size={20} color="#2196f3" />
            )}
          </View>
          <View style={styles.userDetails}>
            <Text style={[styles.userName, item.isBlocked && styles.blockedText]}>
              {item.name}
            </Text>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>
        </View>
        
        <Pressable
          style={[styles.blockButton, item.isBlocked && styles.unblockButton]}
          onPress={() => handleBlockUser(item.id)}
        >
          {item.isBlocked ? (
            <ShieldOff size={16} color="#4caf50" />
          ) : (
            <Shield size={16} color="#f44336" />
          )}
        </Pressable>
      </View>

      <View style={styles.userContact}>
        <View style={styles.contactItem}>
          <Phone size={14} color="#666" />
          <Text style={styles.contactText}>{item.phone}</Text>
        </View>
        <View style={styles.contactItem}>
          <MapPin size={14} color="#666" />
          <Text style={styles.contactText}>{item.location}</Text>
        </View>
      </View>

      <View style={styles.userStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Gönderilen</Text>
          <Text style={styles.statValue}>{item.requestsSent}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Alınan</Text>
          <Text style={styles.statValue}>{item.requestsReceived}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Tamamlanan</Text>
          <Text style={styles.statValue}>{item.completed}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Başarı</Text>
          <Text style={styles.statValue}>
            {item.requestsReceived > 0 
              ? Math.round((item.completed / item.requestsReceived) * 100) 
              : 0}%
          </Text>
        </View>
      </View>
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
        <Text style={styles.headerTitle}>Kullanıcı Yönetimi</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <View style={styles.content}>
        {/* Search and Filter */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color="#9e9e9e" />
            <TextInput
              style={styles.searchInput}
              placeholder="Kullanıcı ara..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          
          <View style={styles.filterContainer}>
            <Pressable
              style={[styles.filterButton, filterType === 'all' && styles.filterButtonActive]}
              onPress={() => setFilterType('all')}
            >
              <Text style={[styles.filterText, filterType === 'all' && styles.filterTextActive]}>
                Tümü
              </Text>
            </Pressable>
            <Pressable
              style={[styles.filterButton, filterType === 'courier' && styles.filterButtonActive]}
              onPress={() => setFilterType('courier')}
            >
              <Text style={[styles.filterText, filterType === 'courier' && styles.filterTextActive]}>
                Kurye
              </Text>
            </Pressable>
            <Pressable
              style={[styles.filterButton, filterType === 'business' && styles.filterButtonActive]}
              onPress={() => setFilterType('business')}
            >
              <Text style={[styles.filterText, filterType === 'business' && styles.filterTextActive]}>
                İşletme
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Users List */}
        <FlatList
          data={filteredUsers}
          renderItem={renderUserItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.usersList}
          showsVerticalScrollIndicator={false}
        />
      </View>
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
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#FF6600',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  usersList: {
    padding: 16,
  },
  userCard: {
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
  blockedUserCard: {
    backgroundColor: '#ffebee',
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userTypeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  blockedText: {
    color: '#f44336',
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  blockButton: {
    backgroundColor: '#ffebee',
    padding: 8,
    borderRadius: 8,
  },
  unblockButton: {
    backgroundColor: '#e8f5e8',
  },
  userContact: {
    marginBottom: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  userStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
});