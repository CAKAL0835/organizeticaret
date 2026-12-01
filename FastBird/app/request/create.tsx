import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, ArrowLeft, Zap, Home, Navigation, Calendar, Phone, ChevronDown } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../utils/supabase';
import AppHeader from '../../components/ui/AppHeader';
import { DISPATCH_VEHICLES, vehicleById } from '../../constants/vehicles';
import { colors, fonts } from '../../constants/theme';
import { useI18n, fmt } from '../../i18n';
import { dispatchService } from '../../services/dispatch';
import { Coords, geocodeAddress, getCurrentCoords, reverseGeocode } from '../../utils/geo';


interface Location {
  city: string;
  district: string;
  neighborhood: string;
  street: string;
  buildingNumber: string;
  apartmentNumber: string;
}

interface UserData {
  fullName: string;
  phone: string;
  city?: string;
  district?: string;
  neighborhood?: string;
  street?: string;
  buildingNumber?: string;
}

const mockCities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];
const mockDistricts: {[key: string]: string[]} = {
  'İstanbul': ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Beyoğlu', 'Fatih'],
  'Ankara': ['Çankaya', 'Kızılay', 'Ulus', 'Etimesgut', 'Keçiören'],
  'İzmir': ['Konak', 'Karşıyaka', 'Bornova', 'Alsancak', 'Buca'],
};
const mockNeighborhoods: {[key: string]: string[]} = {
  'Kadıköy': ['Moda', 'Fenerbahçe', 'Göztepe', 'Caddebostan'],
  'Beşiktaş': ['Ortaköy', 'Bebek', 'Etiler', 'Levent'],
  'Şişli': ['Nişantaşı', 'Osmanbey', 'Mecidiyeköy', 'Gayrettepe'],
  'Üsküdar': ['Salacak', 'Kuzguncuk', 'Çengelköy', 'Beylerbeyi'],
  'Beyoğlu': ['Galata', 'Karaköy', 'Taksim', 'Cihangir'],
  'Fatih': ['Sultanahmet', 'Eminönü', 'Aksaray', 'Laleli'],
  'Çankaya': ['Kızılay', 'Bahçelievler', 'Çukurambar', 'Balgat'],
  'Ulus': ['Altındağ', 'Hacıbayram', 'Anafartalar', 'Hamamönü'],
  'Etimesgut': ['Elvankent', 'Eryaman', 'Güzelkent', 'Şaşmaz'],
  'Keçiören': ['Ovacık', 'Karşıyaka', 'Bağlum', 'Esertepe'],
  'Konak': ['Alsancak', 'Pasaport', 'Kemeraltı', 'Basmane'],
  'Karşıyaka': ['Mavişehir', 'Yamanlar', 'Naldöken', 'Atakent'],
  'Bornova': ['Erzene', 'Kazımdirik', 'Çamdibi', 'Işıkkent'],
  'Alsancak': ['Kordon', 'Kültürpark', 'Gündoğdu', 'Cumhuriyet'],
  'Buca': ['Kuruçeşme', 'Şirinyer', 'Kaynaklar', 'Yayalar'],
};

const mockStreets = [
  'Bağdat Caddesi', 'İstiklal Caddesi', 'Cumhuriyet Caddesi',
  'Atatürk Bulvarı', 'Moda Caddesi', 'Bahariye Caddesi',
  'Nişantaşı Caddesi', 'Osmanbey Sokak', 'Şair Sokak',
  'Çiçek Sokak', 'Gül Sokak', 'Papatya Sokak'
];

const mockBuildingNumbers = Array.from({length: 50}, (_, i) => (i + 1).toString());
const mockApartmentNumbers = ['Yok', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'];

const mockDates: string[] = [];
const today = new Date();
for (let i = 0; i < 30; i++) {
  const date = new Date(today);
  date.setDate(today.getDate() + i);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  mockDates.push(`${day}.${month}.${year}`);
}

const mockTimes: string[] = [];
for (let hour = 0; hour < 24; hour++) {
  for (let minute = 0; minute < 60; minute += 30) {
    const h = hour.toString().padStart(2, '0');
    const m = minute.toString().padStart(2, '0');
    mockTimes.push(`${h}:${m}`);
  }
}

export default function CreateRequestScreen() {
  const { preselectedType } = useLocalSearchParams<{ preselectedType?: string }>();
  const { t } = useI18n();
  const courierTypes = DISPATCH_VEHICLES.map((v) => ({ id: v.id, name: t.vehicles[v.id].name }));
  const [step, setStep] = useState(1);
  const [selectedCourierType, setSelectedCourierType] = useState(preselectedType || '');
  const [addressMode, setAddressMode] = useState<'saved' | 'current' | 'scheduled' | ''>('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState<Location>({
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    buildingNumber: '',
    apartmentNumber: '',
  });
  const [destinationLocation, setDestinationLocation] = useState<Location>({
    city: '',
    district: '',
    neighborhood: '',
    street: '',
    buildingNumber: '',
    apartmentNumber: '',
  });
  const [userData, setUserData] = useState<UserData | null>(null);
  const [searching, setSearching] = useState(false);
  const [locationStep, setLocationStep] = useState<'city' | 'district' | 'neighborhood' | 'street' | 'building' | 'apartment'>('city');
  const [recentRequestWarning, setRecentRequestWarning] = useState(false);

  useEffect(() => {
    loadUserData();
    checkRecentRequests();
  }, []);

  const loadUserData = async () => {
    try {
      const data = await AsyncStorage.getItem('userData');
      if (data) {
        setUserData(JSON.parse(data));
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const checkRecentRequests = async () => {
    try {
      const lastRequestTime = await AsyncStorage.getItem('lastCourierRequestTime');
      if (lastRequestTime) {
        const timeDiff = Date.now() - parseInt(lastRequestTime);
        const minutesDiff = timeDiff / (1000 * 60);
        if (minutesDiff < 5) {
          setRecentRequestWarning(true);
        }
      }
    } catch (error) {
      console.log('Error checking recent requests:', error);
    }
  };

  const handleLocationSelect = (field: keyof Location, value: string) => {
    if (step === 3) {
      setLocation(prev => {
        const newLocation = { ...prev, [field]: value };
        if (field === 'city') {
          newLocation.district = '';
          newLocation.neighborhood = '';
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        } else if (field === 'district') {
          newLocation.neighborhood = '';
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        } else if (field === 'neighborhood') {
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        }
        return newLocation;
      });
    } else if (step === 4) {
      setDestinationLocation(prev => {
        const newLocation = { ...prev, [field]: value };
        if (field === 'city') {
          newLocation.district = '';
          newLocation.neighborhood = '';
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        } else if (field === 'district') {
          newLocation.neighborhood = '';
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        } else if (field === 'neighborhood') {
          newLocation.street = '';
          newLocation.buildingNumber = '';
          newLocation.apartmentNumber = '';
        }
        return newLocation;
      });
    }
  };

  const handleNext = () => {
    if (step === 1 && !selectedCourierType) {
      Alert.alert(t.common.warning, t.request.selectType);
      return;
    }
    if (step === 2 && !addressMode) {
      Alert.alert(t.common.warning, t.request.selectMode);
      return;
    }
    if (step === 2 && addressMode === 'scheduled' && (!scheduledDate || !scheduledTime)) {
      Alert.alert(t.common.warning, t.request.selectDateTime);
      return;
    }

    if (step === 2) {
      if (addressMode === 'saved') {
        if (userData?.city && userData?.district && userData?.neighborhood) {
          setLocation({
            city: userData.city,
            district: userData.district,
            neighborhood: userData.neighborhood,
            street: userData.street || '',
            buildingNumber: userData.buildingNumber || '',
            apartmentNumber: '',
          });
          setStep(4);
        } else {
          Alert.alert(t.common.warning, t.request.savedIncomplete);
        }
        return;
      } else if (addressMode === 'current') {
        setLocation({
          city: '',
          district: '',
          neighborhood: '',
          street: t.request.currentLocation,
          buildingNumber: 'GPS',
          apartmentNumber: '',
        });
        setStep(4);
        return;
      }
    }

    if (step === 3) {
      if (locationStep === 'city' && !location.city) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldCity }));
        return;
      }
      if (locationStep === 'district' && !location.district) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldDistrict }));
        return;
      }
      if (locationStep === 'neighborhood' && !location.neighborhood) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldNeighborhood }));
        return;
      }
      if (locationStep === 'street' && !location.street) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldStreet }));
        return;
      }
      if (locationStep === 'building' && !location.buildingNumber) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldBuilding }));
        return;
      }

      if (locationStep === 'city') {
        setLocationStep('district');
        return;
      } else if (locationStep === 'district') {
        setLocationStep('neighborhood');
        return;
      } else if (locationStep === 'neighborhood') {
        setLocationStep('street');
        return;
      } else if (locationStep === 'street') {
        setLocationStep('building');
        return;
      } else if (locationStep === 'building') {
        setLocationStep('apartment');
        return;
      } else if (locationStep === 'apartment') {
        setStep(4);
        setLocationStep('city');
        return;
      }
    }

    if (step === 4) {
      if (locationStep === 'city' && !destinationLocation.city) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldCity }));
        return;
      }
      if (locationStep === 'district' && !destinationLocation.district) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldDistrict }));
        return;
      }
      if (locationStep === 'neighborhood' && !destinationLocation.neighborhood) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldNeighborhood }));
        return;
      }
      if (locationStep === 'street' && !destinationLocation.street) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldStreet }));
        return;
      }
      if (locationStep === 'building' && !destinationLocation.buildingNumber) {
        Alert.alert(t.common.warning, fmt(t.request.selectField, { field: t.request.fieldBuilding }));
        return;
      }

      if (locationStep === 'city') {
        setLocationStep('district');
        return;
      } else if (locationStep === 'district') {
        setLocationStep('neighborhood');
        return;
      } else if (locationStep === 'neighborhood') {
        setLocationStep('street');
        return;
      } else if (locationStep === 'street') {
        setLocationStep('building');
        return;
      } else if (locationStep === 'building') {
        setLocationStep('apartment');
        return;
      } else if (locationStep === 'apartment') {
        setStep(5);
        setLocationStep('city');
        return;
      }
    }

    setStep(step + 1);
  };

  const formatAddress = (l: Location) =>
    [
      l.street,
      l.buildingNumber && `No: ${l.buildingNumber}`,
      l.apartmentNumber && l.apartmentNumber !== 'Yok' && `Daire: ${l.apartmentNumber}`,
      l.neighborhood,
      l.district,
      l.city,
    ]
      .filter(Boolean)
      .join(', ');

  const parseScheduled = (): Date | null => {
    if (addressMode !== 'scheduled' || !scheduledDate || !scheduledTime) return null;
    const [d, m, y] = scheduledDate.split('.').map(Number);
    const [hh, mm] = scheduledTime.split(':').map(Number);
    return new Date(y, m - 1, d, hh, mm);
  };

  const handleSearchCourier = async () => {
    setSearching(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert(t.request.loginRequiredTitle, t.request.loginRequiredText, [
          { text: t.request.login, onPress: () => router.push('/auth/login') },
        ]);
        return;
      }

      // Alış noktası koordinatı: en yakın kuryeyi bulmak için şart
      let pickup: Coords;
      let pickupAddress: string;
      if (addressMode === 'current') {
        pickup = await getCurrentCoords();
        pickupAddress = (await reverseGeocode(pickup)) ?? t.request.currentLocation;
      } else {
        pickupAddress = formatAddress(location);
        pickup = (await geocodeAddress(pickupAddress)) ?? (await getCurrentCoords());
      }

      const dropoffAddress = formatAddress(destinationLocation);
      const dropoff = await geocodeAddress(dropoffAddress);

      const requestId = await dispatchService.createRequest({
        courierType: selectedCourierType,
        pickupAddress,
        pickupLat: pickup.lat,
        pickupLng: pickup.lng,
        dropoffAddress,
        dropoffLat: dropoff?.lat,
        dropoffLng: dropoff?.lng,
        scheduledFor: parseScheduled(),
      });

      await AsyncStorage.setItem('lastCourierRequestTime', Date.now().toString());
      router.replace({ pathname: '/request/searching', params: { requestId } });
    } catch (error: any) {
      console.log('Create request error:', error);
      Alert.alert(
        t.common.error,
        error?.message === 'location_denied' ? t.request.locationDenied : error?.message || t.request.createFailed,
      );
    } finally {
      setSearching(false);
    }
  };

  const getStepTitle = () => {
    if (step === 1) return t.request.stepType;
    if (step === 2) return t.request.stepMode;
    if (step === 3 || step === 4) {
      const field = {
        city: t.request.fieldCity,
        district: t.request.fieldDistrict,
        neighborhood: t.request.fieldNeighborhood,
        street: t.request.fieldStreet,
        building: t.request.fieldBuilding,
        apartment: t.request.fieldApartment,
      }[locationStep];
      return `${step === 3 ? t.request.from : t.request.to} - ${field}`;
    }
    if (step === 5) return t.request.stepSummary;
    return '';
  };

  const renderStep1 = () => (
    <View style={styles.optionsContainer}>
      {courierTypes.map((option) => (
        <Pressable
          key={option.id}
          style={[styles.locationButton, selectedCourierType === option.id && styles.locationButtonSelected]}
          onPress={() => setSelectedCourierType(option.id)}
        >
          <View style={styles.optionIconBox}>
            {(() => {
              const V = vehicleById(option.id);
              return V ? <V.Icon size={22} color={selectedCourierType === option.id ? '#ffffff' : colors.primaryText} /> : null;
            })()}
          </View>
          <Text style={[styles.locationButtonText, selectedCourierType === option.id && styles.locationButtonTextSelected]}>
            {option.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.optionsContainer}>
      <Pressable
        style={[styles.addressModeButton, addressMode === 'saved' && styles.addressModeButtonSelected]}
        onPress={() => setAddressMode('saved')}
      >
        <LinearGradient
          colors={addressMode === 'saved' ? [colors.primary, colors.primary] : ['#ffffff', '#ffffff']}
          style={styles.addressModeGradient}
        >
          <Home size={32} color={addressMode === 'saved' ? '#ffffff' : colors.primary} />
          <Text style={[styles.addressModeTitle, addressMode === 'saved' && styles.addressModeTextSelected]}>
            {t.request.modeSaved}
          </Text>
          <Text style={[styles.addressModeSubtitle, addressMode === 'saved' && styles.addressModeTextSelected]}>
            {t.request.modeSavedText}
          </Text>
          {userData?.city && (
            <Text style={[styles.savedAddress, addressMode === 'saved' && styles.addressModeTextSelected]}>
              {userData.neighborhood}, {userData.district}, {userData.city}
            </Text>
          )}
        </LinearGradient>
      </Pressable>

      <Pressable
        style={[styles.addressModeButton, addressMode === 'current' && styles.addressModeButtonSelected]}
        onPress={() => setAddressMode('current')}
      >
        <LinearGradient
          colors={addressMode === 'current' ? [colors.emerald, colors.emeraldMid] : ['#ffffff', '#ffffff']}
          style={styles.addressModeGradient}
        >
          <Navigation size={32} color={addressMode === 'current' ? '#ffffff' : colors.emerald} />
          <Text style={[styles.addressModeTitle, addressMode === 'current' && styles.addressModeTextSelected]}>
            {t.request.modeCurrent}
          </Text>
          <Text style={[styles.addressModeSubtitle, addressMode === 'current' && styles.addressModeTextSelected]}>
            {t.request.modeCurrentText}
          </Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        style={[styles.addressModeButton, addressMode === 'scheduled' && styles.addressModeButtonSelected]}
        onPress={() => setAddressMode('scheduled')}
      >
        <LinearGradient
          colors={addressMode === 'scheduled' ? [colors.navy, colors.navySoft] : ['#ffffff', '#ffffff']}
          style={styles.addressModeGradient}
        >
          <Calendar size={32} color={addressMode === 'scheduled' ? '#ffffff' : colors.navy} />
          <Text style={[styles.addressModeTitle, addressMode === 'scheduled' && styles.addressModeTextSelected]}>
            {t.request.modeScheduled}
          </Text>
          <Text style={[styles.addressModeSubtitle, addressMode === 'scheduled' && styles.addressModeTextSelected]}>
            {t.request.modeScheduledText}
          </Text>

          {addressMode === 'scheduled' && (
            <View style={styles.scheduleInputs}>
              <Pressable
                style={styles.schedulePickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.schedulePickerText}>
                  {scheduledDate || t.request.pickDate}
                </Text>
                <ChevronDown size={20} color={colors.textMuted} />
              </Pressable>

              <Pressable
                style={styles.schedulePickerButton}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={styles.schedulePickerText}>
                  {scheduledTime || t.request.pickTime}
                </Text>
                <ChevronDown size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );

  const renderLocationSelection = () => {
    const currentLocation = step === 3 ? location : destinationLocation;

    if (locationStep === 'city') {
      return (
        <View style={styles.optionsContainer}>
          {mockCities.map((city) => (
            <Pressable
              key={city}
              style={[
                styles.locationButton,
                currentLocation.city === city && styles.locationButtonSelected
              ]}
              onPress={() => handleLocationSelect('city', city)}
            >
              <Text style={[
                styles.locationButtonText,
                currentLocation.city === city && styles.locationButtonTextSelected
              ]}>
                {city}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (locationStep === 'district') {
      const districts = mockDistricts[currentLocation.city] || [];
      return (
        <View style={styles.optionsContainer}>
          {districts.map((district) => (
            <Pressable
              key={district}
              style={[
                styles.locationButton,
                currentLocation.district === district && styles.locationButtonSelected
              ]}
              onPress={() => handleLocationSelect('district', district)}
            >
              <Text style={[
                styles.locationButtonText,
                currentLocation.district === district && styles.locationButtonTextSelected
              ]}>
                {district}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (locationStep === 'neighborhood') {
      const neighborhoods = mockNeighborhoods[currentLocation.district] || [];
      return (
        <View style={styles.optionsContainer}>
          {neighborhoods.map((neighborhood) => (
            <Pressable
              key={neighborhood}
              style={[
                styles.locationButton,
                currentLocation.neighborhood === neighborhood && styles.locationButtonSelected
              ]}
              onPress={() => handleLocationSelect('neighborhood', neighborhood)}
            >
              <Text style={[
                styles.locationButtonText,
                currentLocation.neighborhood === neighborhood && styles.locationButtonTextSelected
              ]}>
                {neighborhood}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (locationStep === 'street') {
      return (
        <View style={styles.optionsContainer}>
          {mockStreets.map((street) => (
            <Pressable
              key={street}
              style={[
                styles.locationButton,
                currentLocation.street === street && styles.locationButtonSelected
              ]}
              onPress={() => handleLocationSelect('street', street)}
            >
              <Text style={[
                styles.locationButtonText,
                currentLocation.street === street && styles.locationButtonTextSelected
              ]}>
                {street}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (locationStep === 'building') {
      return (
        <ScrollView style={styles.gridScrollContainer}>
          <View style={styles.gridContainer}>
            {mockBuildingNumbers.map((number) => (
              <Pressable
                key={number}
                style={[
                  styles.gridButton,
                  currentLocation.buildingNumber === number && styles.gridButtonSelected
                ]}
                onPress={() => handleLocationSelect('buildingNumber', number)}
              >
                <Text style={[
                  styles.gridButtonText,
                  currentLocation.buildingNumber === number && styles.gridButtonTextSelected
                ]}>
                  {number}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      );
    }

    if (locationStep === 'apartment') {
      return (
        <View style={styles.gridContainer}>
          {mockApartmentNumbers.map((number) => (
            <Pressable
              key={number}
              style={[
                styles.gridButton,
                currentLocation.apartmentNumber === number && styles.gridButtonSelected
              ]}
              onPress={() => handleLocationSelect('apartmentNumber', number)}
            >
              <Text style={[
                styles.gridButtonText,
                currentLocation.apartmentNumber === number && styles.gridButtonTextSelected
              ]}>
                {number === 'Yok' ? t.request.none : number}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }
  };

  const renderStep5 = () => (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <MapPin size={24} color="#FF6600" />
          <Text style={styles.summaryTitle}>{t.request.summaryTitle}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{t.request.summaryType}</Text>
          <Text style={styles.summaryValue}>
            {courierTypes.find(t => t.id === selectedCourierType)?.name}
          </Text>
        </View>

        {addressMode === 'scheduled' && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t.request.summaryDate}</Text>
            <Text style={styles.summaryValue}>{scheduledDate} - {scheduledTime}</Text>
          </View>
        )}

        <View style={styles.summarySection}>
          <Text style={styles.summarySectionTitle}>{t.request.summaryFrom}</Text>
          <Text style={styles.summaryLocationText}>
            {location.street}, No: {location.buildingNumber}
            {location.apartmentNumber && location.apartmentNumber !== 'Yok' && `, ${t.request.apartment}: ${location.apartmentNumber}`}
          </Text>
          <Text style={styles.summaryLocationSubtext}>
            {location.neighborhood}, {location.district}, {location.city}
          </Text>
        </View>

        <View style={styles.summarySection}>
          <Text style={styles.summarySectionTitle}>{t.request.summaryTo}</Text>
          <Text style={styles.summaryLocationText}>
            {destinationLocation.street}, No: {destinationLocation.buildingNumber}
            {destinationLocation.apartmentNumber && destinationLocation.apartmentNumber !== 'Yok' && `, ${t.request.apartment}: ${destinationLocation.apartmentNumber}`}
          </Text>
          <Text style={styles.summaryLocationSubtext}>
            {destinationLocation.neighborhood}, {destinationLocation.district}, {destinationLocation.city}
          </Text>
        </View>

        <View style={styles.summaryInfo}>
          <View style={styles.phoneInfo}>
            <Phone size={20} color="#4caf50" />
            <Text style={styles.phoneText}>
              {fmt(t.request.willCall, { phone: userData?.phone ?? '' })}
            </Text>
          </View>
          <Text style={styles.summaryInfoText}>
            {t.request.infoOrder}
          </Text>
          <Text style={styles.summaryInfoText}>
            {t.request.infoTimeout}
          </Text>
        </View>
      </View>

      {searching ? (
        <View style={styles.searchingContainer}>
          <ActivityIndicator size="large" color="#FF6600" />
          <Text style={styles.searchingText}>
            {t.request.creating}
          </Text>
          <Text style={styles.searchingCount}>
            {t.request.creatingSub}
          </Text>
        </View>
      ) : (
        <Pressable style={styles.searchButton} onPress={handleSearchCourier}>
          <LinearGradient
            colors={[colors.primary, colors.primary]}
            style={styles.searchButtonGradient}
          >
            <Zap size={24} color="#ffffff" />
            <Text style={styles.searchButtonText}>{t.request.search}</Text>
          </LinearGradient>
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader title={t.titles.request} onBack={() => router.back()} />

      <View style={styles.content}>
        <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.stepTitle}>{getStepTitle()}</Text>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {(step === 3 || step === 4) && renderLocationSelection()}
          {step === 5 && renderStep5()}
        </ScrollView>

        {step < 5 && (
          <Pressable
            style={styles.nextButton}
            onPress={handleNext}
          >
            <LinearGradient
              colors={[colors.primary, colors.primary]}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>
                {(step === 3 || step === 4) && locationStep === 'apartment' ? t.common.continue : t.common.next}
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>

      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>{t.request.pickDate}</Text>
              <Pressable onPress={() => setShowDatePicker(false)}>
                <Text style={styles.pickerClose}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.pickerScroll}>
              {mockDates.map((date) => (
                <Pressable
                  key={date}
                  style={styles.pickerOption}
                  onPress={() => {
                    setScheduledDate(date);
                    setShowDatePicker(false);
                  }}
                >
                  <Text style={styles.pickerOptionText}>{date}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showTimePicker}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>{t.request.pickTime}</Text>
              <Pressable onPress={() => setShowTimePicker(false)}>
                <Text style={styles.pickerClose}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.pickerScroll}>
              {mockTimes.map((time) => (
                <Pressable
                  key={time}
                  style={styles.pickerOption}
                  onPress={() => {
                    setScheduledTime(time);
                    setShowTimePicker(false);
                  }}
                >
                  <Text style={styles.pickerOptionText}>{time}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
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
    fontFamily: fonts.bold,
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  stepTitle: {
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
    paddingBottom: 20,
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  warningIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#856404',
    lineHeight: 18,
  },
  locationButton: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  locationButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  locationButtonText: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  locationButtonTextSelected: {
    color: '#ffffff',
  },
  addressModeButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addressModeButtonSelected: {
    shadowOpacity: 0.3,
    elevation: 8,
  },
  addressModeGradient: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  addressModeTitle: {
    fontSize: 20,
    fontFamily: fonts.bold,
    color: colors.text,
    marginTop: 8,
  },
  addressModeSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  addressModeTextSelected: {
    color: '#ffffff',
  },
  savedAddress: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  scheduleInputs: {
    width: '100%',
    gap: 8,
    marginTop: 12,
  },
  schedulePickerButton: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  schedulePickerText: {
    fontSize: 16,
    color: colors.text,
  },
  gridScrollContainer: {
    maxHeight: 400,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingBottom: 20,
  },
  gridButton: {
    width: 70,
    height: 70,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  gridButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  gridButtonText: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  gridButtonTextSelected: {
    color: '#ffffff',
  },
  summaryContainer: {
    gap: 20,
    paddingBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.text,
    marginLeft: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.textMuted,
    fontFamily: fonts.medium,
  },
  summaryValue: {
    fontSize: 14,
    color: colors.text,
    fontFamily: fonts.bold,
  },
  summarySection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  summarySectionTitle: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.text,
    marginBottom: 8,
  },
  summaryLocationText: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  summaryLocationSubtext: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  summaryInfo: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  phoneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.emeraldSoft,
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  phoneText: {
    flex: 1,
    fontSize: 14,
    color: colors.emerald,
    fontFamily: fonts.semibold,
  },
  summaryInfoText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
  },
  searchingContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchingText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.text,
    marginTop: 16,
  },
  searchingCount: {
    fontSize: 14,
    color: colors.primary,
    marginTop: 8,
    fontFamily: fonts.semibold,
  },
  searchButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  searchButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  searchButtonText: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: '#ffffff',
    marginLeft: 8,
  },
  nextButton: {
    margin: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerTitle: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.text,
  },
  pickerClose: {
    fontSize: 24,
    color: colors.textMuted,
  },
  pickerScroll: {
    maxHeight: 400,
  },
  pickerOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerOptionText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
});
