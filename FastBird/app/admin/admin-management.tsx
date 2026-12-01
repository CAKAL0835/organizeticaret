import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Plus, Shield, Trash2, CreditCard as Edit, Users } from 'lucide-react-native';
import { router } from 'expo-router';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: {
    users: boolean;
    payments: boolean;
    campaigns: boolean;
    slides: boolean;
    notifications: boolean;
    reports: boolean;
    settings: boolean;
  };
  isActive: boolean;
  createdAt: Date;
}

const mockAdmins: AdminUser[] = [
  {
    id: '1',
    name: 'Hakan (Ana Admin)',
    email: 'hakan@admin.com',
    role: 'Super Admin',
    permissions: {
      users: true,
      payments: true,
      campaigns: true,
      slides: true,
      notifications: true,
      reports: true,
      settings: true,
    },
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
];

export default function AdminManagementScreen() {
  const [admins, setAdmins] = useState<AdminUser[]>(mockAdmins);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    permissions: {
      users: false,
      payments: false,
      campaigns: false,
      slides: false,
      notifications: false,
      reports: false,
      settings: false,
    },
  });

  const handleAddAdmin = () => {
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password || !newAdmin.role) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }

    const adminToAdd: AdminUser = {
      id: Date.now().toString(),
      name: newAdmin.name,
      email: newAdmin.email,
      role: newAdmin.role,
      permissions: newAdmin.permissions,
      isActive: true,
      createdAt: new Date(),
    };

    setAdmins(prev => [...prev, adminToAdd]);
    setShowAddForm(false);
    setNewAdmin({
      name: '',
      email: '',
      password: '',
      role: '',
      permissions: {
        users: false,
        payments: false,
        campaigns: false,
        slides: false,
        notifications: false,
        reports: false,
        settings: false,
      },
    });

    Alert.alert('Başarılı', 'Yeni admin kullanıcısı eklendi!');
  };

  const handleDeleteAdmin = (adminId: string) => {
    if (adminId === '1') {
      Alert.alert('Hata', 'Ana admin silinemez!');
      return;
    }

    Alert.alert(
      'Admin Sil',
      'Bu admin kullanıcısını silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            setAdmins(prev => prev.filter(admin => admin.id !== adminId));
          }
        }
      ]
    );
  };

  const toggleAdminStatus = (adminId: string) => {
    if (adminId === '1') {
      Alert.alert('Hata', 'Ana admin devre dışı bırakılamaz!');
      return;
    }

    setAdmins(prev => 
      prev.map(admin => 
        admin.id === adminId ? { ...admin, isActive: !admin.isActive } : admin
      )
    );
  };

  const updateNewAdminPermission = (permission: string, value: boolean) => {
    setNewAdmin(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: value,
      }
    }));
  };

  const getPermissionText = (permissions: any) => {
    const activePermissions = Object.entries(permissions)
      .filter(([_, value]) => value)
      .map(([key, _]) => {
        switch (key) {
          case 'users': return 'Kullanıcılar';
          case 'payments': return 'Ödemeler';
          case 'campaigns': return 'Kampanyalar';
          case 'slides': return 'Slaytlar';
          case 'notifications': return 'Bildirimler';
          case 'reports': return 'Raporlar';
          case 'settings': return 'Ayarlar';
          default: return key;
        }
      });
    
    return activePermissions.length > 0 ? activePermissions.join(', ') : 'Yetki yok';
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
        <Text style={styles.headerTitle}>Admin Yönetimi</Text>
        <Pressable style={styles.addButton} onPress={() => setShowAddForm(!showAddForm)}>
          <Plus size={24} color="#ffffff" />
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Add Admin Form */}
        {showAddForm && (
          <View style={styles.addForm}>
            <Text style={styles.formTitle}>Yeni Admin Ekle</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ad Soyad</Text>
              <TextInput
                style={styles.textInput}
                value={newAdmin.name}
                onChangeText={(value) => setNewAdmin(prev => ({ ...prev, name: value }))}
                placeholder="Admin adı..."
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.textInput}
                value={newAdmin.email}
                onChangeText={(value) => setNewAdmin(prev => ({ ...prev, email: value }))}
                placeholder="admin@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Şifre</Text>
              <TextInput
                style={styles.textInput}
                value={newAdmin.password}
                onChangeText={(value) => setNewAdmin(prev => ({ ...prev, password: value }))}
                placeholder="Güçlü şifre..."
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Rol</Text>
              <TextInput
                style={styles.textInput}
                value={newAdmin.role}
                onChangeText={(value) => setNewAdmin(prev => ({ ...prev, role: value }))}
                placeholder="Muhasebe, Reklam, vs..."
              />
            </View>

            <Text style={styles.permissionsTitle}>Yetkiler</Text>
            <View style={styles.permissionsGrid}>
              {Object.entries(newAdmin.permissions).map(([key, value]) => (
                <View key={key} style={styles.permissionItem}>
                  <Text style={styles.permissionLabel}>
                    {key === 'users' ? 'Kullanıcılar' :
                     key === 'payments' ? 'Ödemeler' :
                     key === 'campaigns' ? 'Kampanyalar' :
                     key === 'slides' ? 'Slaytlar' :
                     key === 'notifications' ? 'Bildirimler' :
                     key === 'reports' ? 'Raporlar' :
                     key === 'settings' ? 'Ayarlar' : key}
                  </Text>
                  <Switch
                    value={value}
                    onValueChange={(newValue) => updateNewAdminPermission(key, newValue)}
                    trackColor={{ false: '#e0e0e0', true: '#FF6600' }}
                    thumbColor="#ffffff"
                  />
                </View>
              ))}
            </View>

            <View style={styles.formButtons}>
              <Pressable style={styles.cancelButton} onPress={() => setShowAddForm(false)}>
                <Text style={styles.cancelButtonText}>İptal</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleAddAdmin}>
                <Text style={styles.saveButtonText}>Ekle</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Admins List */}
        <View style={styles.adminsList}>
          <Text style={styles.sectionTitle}>Mevcut Adminler ({admins.length})</Text>
          
          {admins.map((admin) => (
            <View key={admin.id} style={[styles.adminCard, !admin.isActive && styles.inactiveAdminCard]}>
              <View style={styles.adminHeader}>
                <View style={styles.adminInfo}>
                  <Text style={[styles.adminName, !admin.isActive && styles.inactiveText]}>
                    {admin.name}
                  </Text>
                  <Text style={styles.adminEmail}>{admin.email}</Text>
                  <Text style={styles.adminRole}>{admin.role}</Text>
                </View>
                
                <View style={styles.adminActions}>
                  {admin.id !== '1' && (
                    <>
                      <Pressable
                        style={[styles.actionButton, styles.toggleButton]}
                        onPress={() => toggleAdminStatus(admin.id)}
                      >
                        <Shield size={16} color={admin.isActive ? '#4caf50' : '#f44336'} />
                      </Pressable>
                      <Pressable
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => handleDeleteAdmin(admin.id)}
                      >
                        <Trash2 size={16} color="#f44336" />
                      </Pressable>
                    </>
                  )}
                </View>
              </View>

              <View style={styles.adminPermissions}>
                <Text style={styles.permissionsLabel}>Yetkiler:</Text>
                <Text style={styles.permissionsText}>{getPermissionText(admin.permissions)}</Text>
              </View>

              <View style={styles.adminMeta}>
                <Text style={styles.metaText}>
                  Oluşturulma: {admin.createdAt.toLocaleDateString('tr-TR')}
                </Text>
                <Text style={[styles.statusText, { color: admin.isActive ? '#4caf50' : '#f44336' }]}>
                  {admin.isActive ? 'Aktif' : 'Pasif'}
                </Text>
              </View>
            </View>
          ))}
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
  addButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  addForm: {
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
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#ffffff',
  },
  permissionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  permissionsGrid: {
    gap: 12,
    marginBottom: 20,
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  permissionLabel: {
    fontSize: 14,
    color: '#333',
  },
  formButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e0e0e0',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#FF6600',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ffffff',
  },
  adminsList: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  adminCard: {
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
  inactiveAdminCard: {
    backgroundColor: '#f5f5f5',
    opacity: 0.7,
  },
  adminHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  adminInfo: {
    flex: 1,
  },
  adminName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  inactiveText: {
    color: '#9e9e9e',
  },
  adminEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  adminRole: {
    fontSize: 12,
    color: '#FF6600',
    fontWeight: '500',
    marginTop: 2,
  },
  adminActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
  },
  toggleButton: {
    backgroundColor: '#e8f5e8',
  },
  deleteButton: {
    backgroundColor: '#ffebee',
  },
  adminPermissions: {
    marginBottom: 8,
  },
  permissionsLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  permissionsText: {
    fontSize: 11,
    color: '#333',
    marginTop: 2,
  },
  adminMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  metaText: {
    fontSize: 10,
    color: '#9e9e9e',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
  },
});