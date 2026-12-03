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
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Send, MapPin, Users, Bell, Check, X, Mic, MicOff } from 'lucide-react-native';
import { router } from 'expo-router';

interface LocationData {
  countries: string[];
  cities: { [country: string]: string[] };
  districts: { [city: string]: string[] };
}

const locationData: LocationData = {
  countries: ['Türkiye', 'Almanya', 'Fransa', 'İngiltere', 'İtalya', 'İspanya'],
  cities: {
    'Türkiye': ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep'],
    'Almanya': ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt', 'Stuttgart'],
    'Fransa': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes'],
    'İngiltere': ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow', 'Liverpool'],
    'İtalya': ['Roma', 'Milano', 'Napoli', 'Torino', 'Palermo', 'Genova'],
    'İspanya': ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Zaragoza', 'Málaga'],
  },
  districts: {
    'İstanbul': ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Beyoğlu', 'Fatih', 'Bakırköy', 'Ümraniye'],
    'Ankara': ['Çankaya', 'Kızılay', 'Ulus', 'Etimesgut', 'Keçiören', 'Mamak', 'Sincan'],
    'İzmir': ['Konak', 'Karşıyaka', 'Bornova', 'Alsancak', 'Buca', 'Çiğli', 'Gaziemir'],
    'Berlin': ['Mitte', 'Kreuzberg', 'Prenzlauer Berg', 'Charlottenburg', 'Friedrichshain'],
    'Hamburg': ['Altona', 'Eimsbüttel', 'Hamburg-Mitte', 'Hamburg-Nord', 'Wandsbek'],
    'Paris': ['1er arrondissement', '2e arrondissement', '3e arrondissement', '4e arrondissement'],
    'London': ['Westminster', 'Camden', 'Islington', 'Hackney', 'Tower Hamlets'],
  },
};

export default function AdminNotificationsScreen() {
  const [notificationType, setNotificationType] = useState<'all' | 'location' | 'user'>('all');
  const [selectedLocations, setSelectedLocations] = useState<{
    countries: string[];
    cities: string[];
    districts: string[];
  }>({
    countries: [],
    cities: [],
    districts: [],
  });
  const [targetUser, setTargetUser] = useState('');
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [isPaymentWarning, setIsPaymentWarning] = useState(false);
  const [sendViaWhatsApp, setSendViaWhatsApp] = useState(false);
  const [sending, setSending] = useState(false);
  
  // Location selection modals
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [showDistrictModal, setShowDistrictModal] = useState(false);

  // Voice command states
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const handleLocationToggle = (type: 'countries' | 'cities' | 'districts', item: string) => {
    setSelectedLocations(prev => ({
      ...prev,
      [type]: prev[type].includes(item)
        ? prev[type].filter(i => i !== item)
        : [...prev[type], item]
    }));
  };

  const getAvailableCities = () => {
    if (selectedLocations.countries.length === 0) return [];
    return selectedLocations.countries.flatMap(country => 
      locationData.cities[country] || []
    );
  };

  const getAvailableDistricts = () => {
    if (selectedLocations.cities.length === 0) return [];
    return selectedLocations.cities.flatMap(city => 
      locationData.districts[city] || []
    );
  };

  const startVoiceCommand = async () => {
    setIsListening(true);
    
    // Simulate voice recognition
    setTimeout(() => {
      setIsListening(false);
      
      // Mock voice commands
      const commands = [
        'Tüm kullanıcılara bildirim gönder',
        'İstanbul kullanıcılarına mesaj gönder',
        'Ödeme uyarısı gönder',
        'Kampanya bildirimi hazırla'
      ];
      
      const randomCommand = commands[Math.floor(Math.random() * commands.length)];
      
      Alert.alert(
        'Sesli Komut Algılandı',
        `"${randomCommand}" komutu algılandı. Uygulansın mı?`,
        [
          { text: 'Hayır', style: 'cancel' },
          { 
            text: 'Evet', 
            onPress: () => {
              if (randomCommand.includes('Tüm kullanıcı')) {
                setNotificationType('all');
                setNotificationTitle('Genel Bildirim');
                setNotificationMessage('Sesli komut ile oluşturuldu');
              } else if (randomCommand.includes('İstanbul')) {
                setNotificationType('location');
                setSelectedLocations(prev => ({
                  ...prev,
                  countries: ['Türkiye'],
                  cities: ['İstanbul']
                }));
              } else if (randomCommand.includes('Ödeme')) {
                setPaymentWarningTemplate();
              }
            }
          }
        ]
      );
    }, 2000);
  };

  const handleSendNotification = async () => {
    if (!notificationTitle || !notificationMessage) {
      Alert.alert('Hata', 'Lütfen başlık ve mesaj alanlarını doldurun.');
      return;
    }

    if (notificationType === 'location' && 
        selectedLocations.countries.length === 0 && 
        selectedLocations.cities.length === 0 && 
        selectedLocations.districts.length === 0) {
      Alert.alert('Hata', 'Lütfen hedef lokasyonu seçin.');
      return;
    }

    if (notificationType === 'user' && !targetUser) {
      Alert.alert('Hata', 'Lütfen hedef kullanıcıyı belirtin.');
      return;
    }

    setSending(true);
    
    setTimeout(() => {
      setSending(false);
      
      let targetInfo = '';
      if (notificationType === 'all') {
        targetInfo = 'tüm kullanıcılara';
      } else if (notificationType === 'location') {
        const locations = [
          ...selectedLocations.countries,
          ...selectedLocations.cities,
          ...selectedLocations.districts
        ];
        targetInfo = `${locations.join(', ')} bölgelerindeki kullanıcılara`;
      } else {
        targetInfo = `${targetUser} kullanıcısına`;
      }
      
      Alert.alert('Başarılı', `Bildirim ${targetInfo} gönderildi!`);
      
      // Reset form
      setNotificationTitle('');
      setNotificationMessage('');
      setTargetUser('');
      setSelectedLocations({ countries: [], cities: [], districts: [] });
    }, 2000);
  };

  const setPaymentWarningTemplate = () => {
    setNotificationTitle('Ödeme Uyarısı');
    setNotificationMessage('Ödemenizde sıkıntı var, düzeltmezseniz kurye talebi size ulaşmayacaktır.');
    setIsPaymentWarning(true);
  };

  const LocationModal = ({ 
    visible, 
    onClose, 
    title, 
    data, 
    selectedItems, 
    onToggle 
  }: {
    visible: boolean;
    onClose: () => void;
    title: string;
    data: string[];
    selectedItems: string[];
    onToggle: (item: string) => void;
  }) => (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <X size={24} color="#333" />
          </Pressable>
        </View>
        
        <FlatList
          data={data}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.modalItem, selectedItems.includes(item) && styles.modalItemSelected]}
              onPress={() => onToggle(item)}
            >
              <Text style={[styles.modalItemText, selectedItems.includes(item) && styles.modalItemTextSelected]}>
                {item}
              </Text>
              {selectedItems.includes(item) && (
                <Check size={20} color="#ffffff" />
              )}
            </Pressable>
          )}
        />
        
        <View style={styles.modalFooter}>
          <Text style={styles.selectedCount}>
            {selectedItems.length} seçili
          </Text>
          <Pressable style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneButtonText}>Tamam</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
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
        <Text style={styles.headerTitle}>Bildirim Gönder</Text>
        <Pressable 
          style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
          onPress={startVoiceCommand}
          disabled={isListening}
        >
          {isListening ? (
            <MicOff size={24} color="#ffffff" />
          ) : (
            <Mic size={24} color="#ffffff" />
          )}
        </Pressable>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Voice Command Status */}
        {isListening && (
          <View style={styles.voiceStatus}>
            <Text style={styles.voiceStatusText}>🎤 Dinleniyor... Komutunuzu söyleyin</Text>
          </View>
        )}

        {/* Quick Templates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hızlı Şablonlar</Text>
          
          <Pressable style={styles.templateButton} onPress={setPaymentWarningTemplate}>
            <Bell size={20} color="#f44336" />
            <Text style={styles.templateText}>Ödeme Uyarısı Şablonu</Text>
          </Pressable>
        </View>

        {/* Target Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hedef Seçimi</Text>
          
          <View style={styles.targetOptions}>
            <Pressable
              style={[styles.targetOption, notificationType === 'all' && styles.targetOptionActive]}
              onPress={() => setNotificationType('all')}
            >
              <Users size={20} color={notificationType === 'all' ? '#ffffff' : '#FF6600'} />
              <Text style={[styles.targetOptionText, notificationType === 'all' && styles.targetOptionTextActive]}>
                Tüm Kullanıcılar
              </Text>
            </Pressable>

            <Pressable
              style={[styles.targetOption, notificationType === 'location' && styles.targetOptionActive]}
              onPress={() => setNotificationType('location')}
            >
              <MapPin size={20} color={notificationType === 'location' ? '#ffffff' : '#FF6600'} />
              <Text style={[styles.targetOptionText, notificationType === 'location' && styles.targetOptionTextActive]}>
                Lokasyon Bazlı
              </Text>
            </Pressable>

            <Pressable
              style={[styles.targetOption, notificationType === 'user' && styles.targetOptionActive]}
              onPress={() => setNotificationType('user')}
            >
              <Users size={20} color={notificationType === 'user' ? '#ffffff' : '#FF6600'} />
              <Text style={[styles.targetOptionText, notificationType === 'user' && styles.targetOptionTextActive]}>
                Belirli Kullanıcı
              </Text>
            </Pressable>
          </View>

          {/* Multi-Location Selection */}
          {notificationType === 'location' && (
            <View style={styles.locationSelection}>
              {/* Countries */}
              <View style={styles.locationGroup}>
                <Text style={styles.locationGroupTitle}>Ülkeler</Text>
                <Pressable 
                  style={styles.locationSelector}
                  onPress={() => setShowCountryModal(true)}
                >
                  <Text style={styles.locationSelectorText}>
                    {selectedLocations.countries.length > 0 
                      ? `${selectedLocations.countries.length} ülke seçili`
                      : 'Ülke seçin'
                    }
                  </Text>
                  <MapPin size={16} color="#FF6600" />
                </Pressable>
                
                {selectedLocations.countries.length > 0 && (
                  <View style={styles.selectedItems}>
                    {selectedLocations.countries.map(country => (
                      <View key={country} style={styles.selectedItem}>
                        <Text style={styles.selectedItemText}>{country}</Text>
                        <Pressable onPress={() => handleLocationToggle('countries', country)}>
                          <X size={14} color="#666" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Cities */}
              <View style={styles.locationGroup}>
                <Text style={styles.locationGroupTitle}>Şehirler</Text>
                <Pressable 
                  style={styles.locationSelector}
                  onPress={() => setShowCityModal(true)}
                >
                  <Text style={styles.locationSelectorText}>
                    {selectedLocations.cities.length > 0 
                      ? `${selectedLocations.cities.length} şehir seçili`
                      : 'Şehir seçin'
                    }
                  </Text>
                  <MapPin size={16} color="#FF6600" />
                </Pressable>
                
                {selectedLocations.cities.length > 0 && (
                  <View style={styles.selectedItems}>
                    {selectedLocations.cities.map(city => (
                      <View key={city} style={styles.selectedItem}>
                        <Text style={styles.selectedItemText}>{city}</Text>
                        <Pressable onPress={() => handleLocationToggle('cities', city)}>
                          <X size={14} color="#666" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Districts */}
              <View style={styles.locationGroup}>
                <Text style={styles.locationGroupTitle}>İlçeler</Text>
                <Pressable 
                  style={styles.locationSelector}
                  onPress={() => setShowDistrictModal(true)}
                >
                  <Text style={styles.locationSelectorText}>
                    {selectedLocations.districts.length > 0 
                      ? `${selectedLocations.districts.length} ilçe seçili`
                      : 'İlçe seçin'
                    }
                  </Text>
                  <MapPin size={16} color="#FF6600" />
                </Pressable>
                
                {selectedLocations.districts.length > 0 && (
                  <View style={styles.selectedItems}>
                    {selectedLocations.districts.map(district => (
                      <View key={district} style={styles.selectedItem}>
                        <Text style={styles.selectedItemText}>{district}</Text>
                        <Pressable onPress={() => handleLocationToggle('districts', district)}>
                          <X size={14} color="#666" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* User Selection */}
          {notificationType === 'user' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Kullanıcı Email/ID</Text>
              <View style={styles.voiceInputContainer}>
                <TextInput
                  style={styles.textInput}
                  value={targetUser}
                  onChangeText={setTargetUser}
                  placeholder="kullanici@email.com veya user123"
                  placeholderTextColor="#9e9e9e"
                />
                <Pressable 
                  style={styles.voiceInputButton}
                  onPress={startVoiceCommand}
                >
                  <Mic size={16} color="#FF6600" />
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {/* Message Content */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bildirim İçeriği</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Başlık</Text>
            <View style={styles.voiceInputContainer}>
              <TextInput
                style={styles.textInput}
                value={notificationTitle}
                onChangeText={setNotificationTitle}
                placeholder="Bildirim başlığı..."
                placeholderTextColor="#9e9e9e"
              />
              <Pressable 
                style={styles.voiceInputButton}
                onPress={startVoiceCommand}
              >
                <Mic size={16} color="#FF6600" />
              </Pressable>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Mesaj</Text>
            <View style={styles.voiceInputContainer}>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={notificationMessage}
                onChangeText={setNotificationMessage}
                placeholder="Bildirim mesajı..."
                placeholderTextColor="#9e9e9e"
                multiline
                numberOfLines={4}
              />
              <Pressable 
                style={[styles.voiceInputButton, styles.voiceInputButtonTextArea]}
                onPress={startVoiceCommand}
              >
                <Mic size={16} color="#FF6600" />
              </Pressable>
            </View>
          </View>

          <View style={styles.switchGroup}>
            <Text style={styles.switchLabel}>Ödeme Uyarısı</Text>
            <Switch
              value={isPaymentWarning}
              onValueChange={setIsPaymentWarning}
              trackColor={{ false: '#e0e0e0', true: '#f44336' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.switchGroup}>
            <Text style={styles.switchLabel}>WhatsApp ile Gönder</Text>
            <Switch
              value={sendViaWhatsApp}
              onValueChange={setSendViaWhatsApp}
              trackColor={{ false: '#e0e0e0', true: '#25d366' }}
              thumbColor="#ffffff"
            />
          </View>

          <View style={styles.switchGroup}>
            <Text style={styles.switchLabel}>Sesli Komut</Text>
            <Switch
              value={voiceEnabled}
              onValueChange={setVoiceEnabled}
              trackColor={{ false: '#e0e0e0', true: '#9c27b0' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Send Button */}
        <View style={styles.sendSection}>
          <Pressable
            style={[styles.sendButton, sending && styles.sendButtonDisabled]}
            onPress={handleSendNotification}
            disabled={sending}
          >
            <LinearGradient
              colors={sending ? ['#9e9e9e', '#757575'] : ['#FF6600', '#FF6600']}
              style={styles.sendButtonGradient}
            >
              <Send size={20} color="#ffffff" />
              <Text style={styles.sendButtonText}>
                {sending ? 'Gönderiliyor...' : 'Bildirim Gönder'}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>

      {/* Location Selection Modals */}
      <LocationModal
        visible={showCountryModal}
        onClose={() => setShowCountryModal(false)}
        title="Ülke Seçin"
        data={locationData.countries}
        selectedItems={selectedLocations.countries}
        onToggle={(item) => handleLocationToggle('countries', item)}
      />

      <LocationModal
        visible={showCityModal}
        onClose={() => setShowCityModal(false)}
        title="Şehir Seçin"
        data={getAvailableCities()}
        selectedItems={selectedLocations.cities}
        onToggle={(item) => handleLocationToggle('cities', item)}
      />

      <LocationModal
        visible={showDistrictModal}
        onClose={() => setShowDistrictModal(false)}
        title="İlçe Seçin"
        data={getAvailableDistricts()}
        selectedItems={selectedLocations.districts}
        onToggle={(item) => handleLocationToggle('districts', item)}
      />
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
  voiceButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  voiceButtonActive: {
    backgroundColor: '#FF6600',
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  voiceStatus: {
    backgroundColor: '#FF6600',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  voiceStatusText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  section: {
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
  templateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
  },
  templateText: {
    fontSize: 14,
    color: '#f44336',
    marginLeft: 8,
    fontWeight: '500',
  },
  targetOptions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  targetOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  targetOptionActive: {
    backgroundColor: '#FF6600',
    borderColor: '#FF6600',
  },
  targetOptionText: {
    fontSize: 12,
    color: '#FF6600',
    marginLeft: 4,
    fontWeight: '500',
  },
  targetOptionTextActive: {
    color: '#ffffff',
  },
  locationSelection: {
    gap: 16,
  },
  locationGroup: {
    marginBottom: 16,
  },
  locationGroupTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  locationSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  locationSelectorText: {
    fontSize: 14,
    color: '#333',
  },
  selectedItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  selectedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  selectedItemText: {
    fontSize: 12,
    color: '#ffffff',
    marginRight: 4,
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
  voiceInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#ffffff',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  voiceInputButton: {
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    padding: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  voiceInputButtonTextArea: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  sendSection: {
    margin: 16,
  },
  sendButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalItemSelected: {
    backgroundColor: '#FF6600',
  },
  modalItemText: {
    fontSize: 16,
    color: '#333',
  },
  modalItemTextSelected: {
    color: '#ffffff',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  selectedCount: {
    fontSize: 14,
    color: '#666',
  },
  doneButton: {
    backgroundColor: '#FF6600',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  doneButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});