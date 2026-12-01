import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  FlatList,
} from 'react-native';
import { MapPin, ChevronDown } from 'lucide-react-native';

interface LocationPickerProps {
  onLocationSelect: (location: { city: string; district: string; neighborhood: string }) => void;
  currentLocation?: { city: string; district: string; neighborhood: string };
}

const cities = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'];
const districts = {
  'İstanbul': ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Beyoğlu', 'Fatih'],
  'Ankara': ['Çankaya', 'Kızılay', 'Ulus', 'Etimesgut', 'Keçiören'],
  'İzmir': ['Konak', 'Karşıyaka', 'Bornova', 'Alsancak', 'Buca'],
};
const neighborhoods = {
  'Kadıköy': ['Moda', 'Fenerbahçe', 'Göztepe', 'Caddebostan'],
  'Beşiktaş': ['Ortaköy', 'Bebek', 'Etiler', 'Levent'],
  'Şişli': ['Nişantaşı', 'Osmanbey', 'Mecidiyeköy', 'Gayrettepe'],
};

export default function LocationPicker({ onLocationSelect, currentLocation }: LocationPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentStep, setCurrentStep] = useState<'city' | 'district' | 'neighborhood'>('city');
  const [selectedLocation, setSelectedLocation] = useState(currentLocation || {
    city: '',
    district: '',
    neighborhood: '',
  });

  const handleCitySelect = (city: string) => {
    setSelectedLocation(prev => ({ ...prev, city, district: '', neighborhood: '' }));
    setCurrentStep('district');
  };

  const handleDistrictSelect = (district: string) => {
    setSelectedLocation(prev => ({ ...prev, district, neighborhood: '' }));
    setCurrentStep('neighborhood');
  };

  const handleNeighborhoodSelect = (neighborhood: string) => {
    const finalLocation = { ...selectedLocation, neighborhood };
    setSelectedLocation(finalLocation);
    onLocationSelect(finalLocation);
    setModalVisible(false);
    setCurrentStep('city');
  };

  const getCurrentOptions = () => {
    switch (currentStep) {
      case 'city':
        return cities;
      case 'district':
        return districts[selectedLocation.city] || [];
      case 'neighborhood':
        return neighborhoods[selectedLocation.district] || [];
      default:
        return [];
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 'city': return 'Şehir Seçin';
      case 'district': return 'İlçe/Semt Seçin';
      case 'neighborhood': return 'Mahalle Seçin';
      default: return '';
    }
  };

  const renderOption = ({ item }: { item: string }) => (
    <Pressable
      style={styles.optionItem}
      onPress={() => {
        if (currentStep === 'city') handleCitySelect(item);
        else if (currentStep === 'district') handleDistrictSelect(item);
        else if (currentStep === 'neighborhood') handleNeighborhoodSelect(item);
      }}
    >
      <Text style={styles.optionText}>{item}</Text>
    </Pressable>
  );

  const displayText = currentLocation?.neighborhood
    ? `${currentLocation.neighborhood}, ${currentLocation.district}, ${currentLocation.city}`
    : 'Konum seçin';

  return (
    <>
      <Pressable style={styles.picker} onPress={() => setModalVisible(true)}>
        <View style={styles.pickerContent}>
          <MapPin size={20} color="#FF6600" />
          <Text style={[styles.pickerText, !currentLocation?.neighborhood && styles.placeholderText]}>
            {displayText}
          </Text>
          <ChevronDown size={20} color="#9e9e9e" />
        </View>
      </Pressable>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{getStepTitle()}</Text>
            <Pressable
              style={styles.closeButton}
              onPress={() => {
                setModalVisible(false);
                setCurrentStep('city');
              }}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          <FlatList
            data={getCurrentOptions()}
            renderItem={renderOption}
            keyExtractor={(item) => item}
            style={styles.optionsList}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  picker: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  pickerText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  placeholderText: {
    color: '#9e9e9e',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  optionsList: {
    flex: 1,
  },
  optionItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
});