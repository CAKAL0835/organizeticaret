import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Star, MessageSquare, ThumbsUp, ThumbsDown, Send } from 'lucide-react-native';
import { router } from 'expo-router';
import Logo from '../../components/Logo';

export default function VipRating() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackType, setFeedbackType] = useState<'praise' | 'complaint' | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const handleSubmit = () => {
    if (rating === 0) {
      alert('Lütfen bir puan verin');
      return;
    }

    alert('Değerlendirmeniz başarıyla kaydedildi. Teşekkür ederiz!');
    router.replace('/(tabs)');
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

        <View style={styles.content}>
          <Text style={styles.pageTitle}>Hizmet Değerlendirmesi</Text>
          <Text style={styles.pageSubtitle}>
            Deneyiminizi bizimle paylaşın ve hizmet kalitemizi geliştirmemize yardımcı olun
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Genel Memnuniyet</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                >
                  <Star
                    size={48}
                    color={star <= rating ? '#FFD700' : '#64748b'}
                    fill={star <= rating ? '#FFD700' : 'transparent'}
                  />
                </Pressable>
              ))}
            </View>
            {rating > 0 && (
              <Text style={styles.ratingText}>
                {rating === 5 && 'Mükemmel!'}
                {rating === 4 && 'Çok İyi'}
                {rating === 3 && 'İyi'}
                {rating === 2 && 'Orta'}
                {rating === 1 && 'Kötü'}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Yorum (Opsiyonel)</Text>
            <TextInput
              style={styles.textArea}
              value={comment}
              onChangeText={setComment}
              placeholder="Deneyiminizi detaylı anlatın..."
              placeholderTextColor="#94a3b8"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Yönetime Geri Bildirim</Text>
            <Text style={styles.sectionSubtitle}>
              Bu bilgiler gizli tutulacak ve sadece yönetim tarafından görülebilecektir
            </Text>

            <View style={styles.feedbackTypeContainer}>
              <Pressable
                style={[
                  styles.feedbackTypeButton,
                  feedbackType === 'praise' && styles.feedbackTypeButtonActive
                ]}
                onPress={() => setFeedbackType(feedbackType === 'praise' ? null : 'praise')}
              >
                <ThumbsUp
                  size={24}
                  color={feedbackType === 'praise' ? '#ffffff' : '#4caf50'}
                />
                <Text style={[
                  styles.feedbackTypeText,
                  feedbackType === 'praise' && styles.feedbackTypeTextActive
                ]}>
                  Övgü
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.feedbackTypeButton,
                  feedbackType === 'complaint' && styles.feedbackTypeButtonActive
                ]}
                onPress={() => setFeedbackType(feedbackType === 'complaint' ? null : 'complaint')}
              >
                <ThumbsDown
                  size={24}
                  color={feedbackType === 'complaint' ? '#ffffff' : '#f44336'}
                />
                <Text style={[
                  styles.feedbackTypeText,
                  feedbackType === 'complaint' && styles.feedbackTypeTextActive
                ]}>
                  Şikayet
                </Text>
              </Pressable>
            </View>

            {feedbackType && (
              <View style={styles.feedbackInputContainer}>
                <TextInput
                  style={styles.textArea}
                  value={feedbackText}
                  onChangeText={setFeedbackText}
                  placeholder={
                    feedbackType === 'praise'
                      ? 'Beğendiğiniz hizmet detaylarını yazın...'
                      : 'Şikayetinizi detaylı yazın...'
                  }
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />
                <Text style={styles.feedbackNote}>
                  Bu mesaj admin@fastbird.com adresine gönderilecektir
                </Text>
              </View>
            )}
          </View>

          <Pressable style={styles.submitButton} onPress={handleSubmit}>
            <LinearGradient
              colors={['#4caf50', '#66bb6a']}
              style={styles.submitGradient}
            >
              <Send size={20} color="#ffffff" />
              <Text style={styles.submitButtonText}>Değerlendirmeyi Gönder</Text>
            </LinearGradient>
          </Pressable>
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
  content: {
    padding: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
    marginBottom: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
  },
  textArea: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    minHeight: 120,
  },
  feedbackTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  feedbackTypeButton: {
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
  feedbackTypeButtonActive: {
    backgroundColor: '#FF6600',
    borderColor: '#FF6600',
  },
  feedbackTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
  },
  feedbackTypeTextActive: {
    color: '#ffffff',
  },
  feedbackInputContainer: {
    marginTop: 8,
  },
  feedbackNote: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 8,
    fontStyle: 'italic',
  },
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
