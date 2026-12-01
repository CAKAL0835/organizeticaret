import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Crown, Car, Truck, Plus, Edit2, Trash2, DollarSign, FileText, MessageSquare } from 'lucide-react-native';
import { router } from 'expo-router';
import Logo from '../../components/Logo';

interface VehicleData {
  id: string;
  brand: string;
  model: string;
  type: 'car' | 'minibus';
  dailyPrice: string;
  kmPrice: string;
  isActive: boolean;
  rules: string;
}

export default function VipManagement() {
  const [vehicles, setVehicles] = useState<VehicleData[]>([
    {
      id: '1',
      brand: 'Mercedes',
      model: 'E200',
      type: 'car',
      dailyPrice: '150',
      kmPrice: '2.5',
      isActive: true,
      rules: 'Şehir içi kullanım için uygundur. Temiz ve bakımlıdır.'
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    type: 'car' as 'car' | 'minibus',
    dailyPrice: '',
    kmPrice: '',
    rules: ''
  });

  const monthlyFee = 20;

  const handleAddVehicle = () => {
    if (!formData.brand || !formData.model || !formData.dailyPrice || !formData.kmPrice) {
      alert('Lütfen tüm alanları doldurun');
      return;
    }

    if (editingVehicle) {
      setVehicles(vehicles.map(v =>
        v.id === editingVehicle
          ? { ...v, ...formData, isActive: true }
          : v
      ));
      setEditingVehicle(null);
    } else {
      const newVehicle: VehicleData = {
        id: Date.now().toString(),
        ...formData,
        isActive: true
      };
      setVehicles([...vehicles, newVehicle]);
    }

    setFormData({
      brand: '',
      model: '',
      type: 'car',
      dailyPrice: '',
      kmPrice: '',
      rules: ''
    });
    setShowAddForm(false);
  };

  const handleEditVehicle = (vehicle: VehicleData) => {
    setFormData({
      brand: vehicle.brand,
      model: vehicle.model,
      type: vehicle.type,
      dailyPrice: vehicle.dailyPrice,
      kmPrice: vehicle.kmPrice,
      rules: vehicle.rules
    });
    setEditingVehicle(vehicle.id);
    setShowAddForm(true);
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles(vehicles.filter(v => v.id !== id));
  };

  const handleToggleActive = (id: string) => {
    setVehicles(vehicles.map(v =>
      v.id === id ? { ...v, isActive: !v.isActive } : v
    ));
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
          <Text style={styles.heroTitle}>VIP Araç Yönetimi</Text>
          <Text style={styles.heroSubtitle}>
            Araçlarınızı yönetin ve fiyatlarınızı belirleyin
          </Text>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Aylık Üyelik</Text>
            <Text style={styles.infoPrice}>${monthlyFee}/ay</Text>
            <Text style={styles.infoText}>
              VIP araç hizmeti vermek için aylık üyelik ücretidir
            </Text>
          </View>

          {!showAddForm && (
            <Pressable
              style={styles.addButton}
              onPress={() => setShowAddForm(true)}
            >
              <LinearGradient
                colors={['#4caf50', '#66bb6a']}
                style={styles.addButtonGradient}
              >
                <Plus size={24} color="#ffffff" />
                <Text style={styles.addButtonText}>Yeni Araç Ekle</Text>
              </LinearGradient>
            </Pressable>
          )}

          {showAddForm && (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>
                {editingVehicle ? 'Araç Düzenle' : 'Yeni Araç Ekle'}
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Marka *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.brand}
                  onChangeText={(text) => setFormData({ ...formData, brand: text })}
                  placeholder="Örn: Mercedes"
                  placeholderTextColor="#94a3b8"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Model *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.model}
                  onChangeText={(text) => setFormData({ ...formData, model: text })}
                  placeholder="Örn: E200"
                  placeholderTextColor="#94a3b8"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Araç Tipi *</Text>
                <View style={styles.typeContainer}>
                  <Pressable
                    style={[styles.typeButton, formData.type === 'car' && styles.typeButtonActive]}
                    onPress={() => setFormData({ ...formData, type: 'car' })}
                  >
                    <Car size={20} color={formData.type === 'car' ? '#ffffff' : '#64748b'} />
                    <Text style={[styles.typeText, formData.type === 'car' && styles.typeTextActive]}>
                      Binek Araç
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[styles.typeButton, formData.type === 'minibus' && styles.typeButtonActive]}
                    onPress={() => setFormData({ ...formData, type: 'minibus' })}
                  >
                    <Truck size={20} color={formData.type === 'minibus' ? '#ffffff' : '#64748b'} />
                    <Text style={[styles.typeText, formData.type === 'minibus' && styles.typeTextActive]}>
                      Minibüs
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Günlük Fiyat ($) *</Text>
                <View style={styles.priceInputContainer}>
                  <DollarSign size={20} color="#FFD700" />
                  <TextInput
                    style={styles.priceInput}
                    value={formData.dailyPrice}
                    onChangeText={(text) => setFormData({ ...formData, dailyPrice: text })}
                    placeholder="150"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>KM Başı Fiyat ($) *</Text>
                <View style={styles.priceInputContainer}>
                  <DollarSign size={20} color="#FFD700" />
                  <TextInput
                    style={styles.priceInput}
                    value={formData.kmPrice}
                    onChangeText={(text) => setFormData({ ...formData, kmPrice: text })}
                    placeholder="2.5"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Araç Kuralları</Text>
                <TextInput
                  style={styles.textArea}
                  value={formData.rules}
                  onChangeText={(text) => setFormData({ ...formData, rules: text })}
                  placeholder="Araç kullanım kurallarını yazın..."
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <View style={styles.defaultRule}>
                  <MessageSquare size={16} color="#1976d2" />
                  <Text style={styles.defaultRuleText}>
                    "Bu fiyatlar şehir içi içindir. Şehir dışı için lütfen araç sürücüsünden fiyat alınız."
                  </Text>
                </View>
              </View>

              <View style={styles.formButtons}>
                <Pressable
                  style={[styles.formButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddForm(false);
                    setEditingVehicle(null);
                    setFormData({
                      brand: '',
                      model: '',
                      type: 'car',
                      dailyPrice: '',
                      kmPrice: '',
                      rules: ''
                    });
                  }}
                >
                  <Text style={styles.cancelButtonText}>İptal</Text>
                </Pressable>

                <Pressable
                  style={[styles.formButton, styles.saveButton]}
                  onPress={handleAddVehicle}
                >
                  <LinearGradient
                    colors={['#FFD700', '#FFA500']}
                    style={styles.saveButtonGradient}
                  >
                    <Text style={styles.saveButtonText}>
                      {editingVehicle ? 'Güncelle' : 'Kaydet'}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.vehiclesSection}>
            <Text style={styles.sectionTitle}>Araçlarım</Text>

            {vehicles.length === 0 ? (
              <View style={styles.emptyState}>
                <Crown size={48} color="#64748b" />
                <Text style={styles.emptyStateText}>Henüz araç eklenmedi</Text>
              </View>
            ) : (
              vehicles.map((vehicle) => (
                <View key={vehicle.id} style={styles.vehicleCard}>
                  <View style={styles.vehicleHeader}>
                    <View style={styles.vehicleInfo}>
                      {vehicle.type === 'car' ? (
                        <Car size={24} color="#FFD700" />
                      ) : (
                        <Truck size={24} color="#FFD700" />
                      )}
                      <View>
                        <Text style={styles.vehicleName}>
                          {vehicle.brand} {vehicle.model}
                        </Text>
                        <Text style={styles.vehicleType}>
                          {vehicle.type === 'car' ? 'VIP Binek Araç' : 'VIP Minibüs'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.vehicleActions}>
                      <Pressable
                        style={styles.actionButton}
                        onPress={() => handleEditVehicle(vehicle)}
                      >
                        <Edit2 size={20} color="#1976d2" />
                      </Pressable>
                      <Pressable
                        style={styles.actionButton}
                        onPress={() => handleDeleteVehicle(vehicle.id)}
                      >
                        <Trash2 size={20} color="#f44336" />
                      </Pressable>
                    </View>
                  </View>

                  <View style={styles.vehiclePrices}>
                    <View style={styles.priceTag}>
                      <Text style={styles.priceLabel}>Günlük</Text>
                      <Text style={styles.priceValue}>${vehicle.dailyPrice}</Text>
                    </View>
                    <View style={styles.priceTag}>
                      <Text style={styles.priceLabel}>KM Başı</Text>
                      <Text style={styles.priceValue}>${vehicle.kmPrice}</Text>
                    </View>
                  </View>

                  {vehicle.rules && (
                    <View style={styles.rulesBox}>
                      <FileText size={16} color="#64748b" />
                      <Text style={styles.rulesText}>{vehicle.rules}</Text>
                    </View>
                  )}

                  <View style={styles.defaultRuleBox}>
                    <Text style={styles.defaultRuleBoxText}>
                      Bu fiyatlar şehir içi içindir. Şehir dışı için lütfen araç sürücüsünden fiyat alınız.
                    </Text>
                  </View>

                  <View style={styles.vehicleFooter}>
                    <Text style={styles.statusLabel}>
                      {vehicle.isActive ? 'Aktif' : 'Pasif'}
                    </Text>
                    <Switch
                      value={vehicle.isActive}
                      onValueChange={() => handleToggleActive(vehicle.id)}
                      trackColor={{ false: '#64748b', true: '#FFD700' }}
                      thumbColor="#ffffff"
                    />
                  </View>
                </View>
              ))
            )}
          </View>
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
  infoCard: {
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FFD700',
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 16,
    color: '#FFD700',
    fontWeight: '600',
    marginBottom: 8,
  },
  infoPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  addButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 16,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 20,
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
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  typeButtonActive: {
    backgroundColor: '#FFD700',
    borderColor: '#FFA500',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  typeTextActive: {
    color: '#000000',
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
  textArea: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    minHeight: 100,
  },
  defaultRule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  defaultRuleText: {
    flex: 1,
    fontSize: 12,
    color: '#0d47a1',
    lineHeight: 16,
  },
  formButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  formButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  saveButton: {},
  saveButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  vehiclesSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 16,
  },
  vehicleCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  vehicleName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  vehicleType: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  vehicleActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehiclePrices: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  priceTag: {
    flex: 1,
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  priceLabel: {
    fontSize: 12,
    color: '#FFD700',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  rulesBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  rulesText: {
    flex: 1,
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  defaultRuleBox: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  defaultRuleBoxText: {
    fontSize: 12,
    color: '#0d47a1',
    lineHeight: 16,
  },
  vehicleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
