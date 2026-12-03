import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Switch } from 'react-native';
import { Trash2, Plus, CreditCard as Edit3, ExternalLink, ArrowLeft } from 'lucide-react-native';
import { router } from 'expo-router';

interface Slide {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  linkUrl: string;
  userType: 'courier' | 'business';
  isActive: boolean;
}

export default function SlidesScreen() {
  const [slides, setSlides] = useState<Slide[]>([
    {
      id: '1',
      title: 'Kurye Kampanyası',
      content: 'Yeni kuryeler için özel indirim!',
      imageUrl: 'https://images.pexels.com/photos/4393021/pexels-photo-4393021.jpeg',
      linkUrl: 'https://fastbird.com/courier-promo',
      userType: 'courier',
      isActive: true
    },
    {
      id: '2',
      title: 'İşletme Avantajları',
      content: 'İşletmeniz için hızlı teslimat çözümleri',
      imageUrl: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
      linkUrl: 'https://fastbird.com/business-solutions',
      userType: 'business',
      isActive: true
    }
  ]);

  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleSaveSlide = () => {
    if (!editingSlide) return;

    if (editingSlide.id === 'new') {
      const newSlide = {
        ...editingSlide,
        id: Date.now().toString()
      };
      setSlides([...slides, newSlide]);
    } else {
      setSlides(slides.map(slide => 
        slide.id === editingSlide.id ? editingSlide : slide
      ));
    }

    setEditingSlide(null);
    setShowForm(false);
    Alert.alert('Başarılı', 'Slayt kaydedildi');
  };

  const handleDeleteSlide = (id: string) => {
    Alert.alert(
      'Slaytı Sil',
      'Bu slaytı silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => setSlides(slides.filter(slide => slide.id !== id))
        }
      ]
    );
  };

  const startNewSlide = () => {
    setEditingSlide({
      id: 'new',
      title: '',
      content: '',
      imageUrl: '',
      linkUrl: '',
      userType: 'courier',
      isActive: true
    });
    setShowForm(true);
  };

  const startEditSlide = (slide: Slide) => {
    setEditingSlide({ ...slide });
    setShowForm(true);
  };

  if (showForm && editingSlide) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => setShowForm(false)}>
            <ArrowLeft size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>
            {editingSlide.id === 'new' ? 'Yeni Slayt' : 'Slayt Düzenle'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.form}>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Başlık</Text>
            <TextInput
              style={styles.input}
              value={editingSlide.title}
              onChangeText={(text) => setEditingSlide({...editingSlide, title: text})}
              placeholder="Slayt başlığı"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>İçerik</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={editingSlide.content}
              onChangeText={(text) => setEditingSlide({...editingSlide, content: text})}
              placeholder="Slayt içeriği"
              placeholderTextColor="#666"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Resim URL</Text>
            <TextInput
              style={styles.input}
              value={editingSlide.imageUrl}
              onChangeText={(text) => setEditingSlide({...editingSlide, imageUrl: text})}
              placeholder="https://example.com/image.jpg"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Link URL</Text>
            <TextInput
              style={styles.input}
              value={editingSlide.linkUrl}
              onChangeText={(text) => setEditingSlide({...editingSlide, linkUrl: text})}
              placeholder="https://example.com"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Kullanıcı Tipi</Text>
            <View style={styles.radioGroup}>
              <TouchableOpacity
                style={[styles.radioOption, editingSlide.userType === 'courier' && styles.radioSelected]}
                onPress={() => setEditingSlide({...editingSlide, userType: 'courier'})}
              >
                <Text style={[styles.radioText, editingSlide.userType === 'courier' && styles.radioTextSelected]}>
                  Kurye
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.radioOption, editingSlide.userType === 'business' && styles.radioSelected]}
                onPress={() => setEditingSlide({...editingSlide, userType: 'business'})}
              >
                <Text style={[styles.radioText, editingSlide.userType === 'business' && styles.radioTextSelected]}>
                  İşletme
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formGroup}>
            <View style={styles.switchRow}>
              <Text style={styles.label}>Aktif</Text>
              <Switch
                value={editingSlide.isActive}
                onValueChange={(value) => setEditingSlide({...editingSlide, isActive: value})}
                trackColor={{ false: '#767577', true: '#FF6600' }}
                thumbColor={editingSlide.isActive ? '#ff9800' : '#f4f3f4'}
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setShowForm(false);
                setEditingSlide(null);
              }}
            >
              <Text style={styles.cancelButtonText}>İptal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSaveSlide}
            >
              <Text style={styles.saveButtonText}>Kaydet</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Slayt Yönetimi</Text>
        <TouchableOpacity style={styles.addButton} onPress={startNewSlide}>
          <Plus size={20} color="#fff" />
          <Text style={styles.addButtonText}>Yeni Slayt</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kurye Slaytları</Text>
          {slides.filter(slide => slide.userType === 'courier').map((slide) => (
            <View key={slide.id} style={styles.slideCard}>
              <View style={styles.slideInfo}>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideContent}>{slide.content}</Text>
                {slide.linkUrl ? (
                  <View style={styles.linkRow}>
                    <ExternalLink size={16} color="#FF6600" />
                    <Text style={styles.linkText}>{slide.linkUrl}</Text>
                  </View>
                ) : null}
                <Text style={[styles.status, slide.isActive ? styles.active : styles.inactive]}>
                  {slide.isActive ? 'Aktif' : 'Pasif'}
                </Text>
              </View>
              <View style={styles.slideActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => startEditSlide(slide)}
                >
                  <Edit3 size={18} color="#FF6600" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteSlide(slide.id)}
                >
                  <Trash2 size={18} color="#f44336" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>İşletme Slaytları</Text>
          {slides.filter(slide => slide.userType === 'business').map((slide) => (
            <View key={slide.id} style={styles.slideCard}>
              <View style={styles.slideInfo}>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideContent}>{slide.content}</Text>
                {slide.linkUrl ? (
                  <View style={styles.linkRow}>
                    <ExternalLink size={16} color="#FF6600" />
                    <Text style={styles.linkText}>{slide.linkUrl}</Text>
                  </View>
                ) : null}
                <Text style={[styles.status, slide.isActive ? styles.active : styles.inactive]}>
                  {slide.isActive ? 'Aktif' : 'Pasif'}
                </Text>
              </View>
              <View style={styles.slideActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => startEditSlide(slide)}
                >
                  <Edit3 size={18} color="#FF6600" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteSlide(slide.id)}
                >
                  <Trash2 size={18} color="#f44336" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2137',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#3949ab',
  },
  backButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6600',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  slideCard: {
    backgroundColor: '#3949ab',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  slideInfo: {
    flex: 1,
  },
  slideTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  slideContent: {
    fontSize: 14,
    color: '#e8eaf6',
    marginBottom: 8,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  linkText: {
    fontSize: 12,
    color: '#FF6600',
    marginLeft: 4,
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  active: {
    backgroundColor: '#4caf50',
    color: '#fff',
  },
  inactive: {
    backgroundColor: '#757575',
    color: '#fff',
  },
  slideActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  form: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#3949ab',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  radioOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#5c6bc0',
  },
  radioSelected: {
    backgroundColor: '#FF6600',
    borderColor: '#FF6600',
  },
  radioText: {
    color: '#fff',
    fontSize: 14,
  },
  radioTextSelected: {
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#757575',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#FF6600',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});