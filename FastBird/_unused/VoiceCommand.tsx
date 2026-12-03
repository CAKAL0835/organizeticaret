import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Mic, MicOff } from 'lucide-react-native';
import { Platform } from 'react-native';

interface VoiceCommandProps {
  onCommand: (command: string) => void;
  enabled?: boolean;
}

export default function VoiceCommand({ onCommand, enabled = true }: VoiceCommandProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Check if voice recognition is supported
    if (Platform.OS !== 'web') {
      setIsSupported(true);
    } else {
      // Check for web speech API
      setIsSupported('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
    }
  }, []);

  const startListening = async () => {
    if (!enabled || !isSupported) {
      Alert.alert('Uyarı', 'Sesli komut bu cihazda desteklenmiyor.');
      return;
    }

    setIsListening(true);

    if (Platform.OS === 'web') {
      // Web Speech API implementation
      try {
        const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.lang = 'tr-TR';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (event) => {
          const command = event.results[0][0].transcript;
          onCommand(command);
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
          Alert.alert('Hata', 'Ses tanıma sırasında hata oluştu.');
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.start();
      } catch (error) {
        setIsListening(false);
        Alert.alert('Hata', 'Ses tanıma başlatılamadı.');
      }
    } else {
      // Mobile implementation would use expo-speech-recognition
      // For now, simulate with timeout
      setTimeout(() => {
        setIsListening(false);
        const mockCommands = [
          'bildirim gönder',
          'tüm kullanıcılar',
          'ödeme uyarısı',
          'kampanya bildirimi'
        ];
        const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];
        onCommand(randomCommand);
      }, 2000);
    }
  };

  const stopListening = () => {
    setIsListening(false);
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Pressable
      style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
      onPress={isListening ? stopListening : startListening}
      disabled={!enabled}
    >
      {isListening ? (
        <MicOff size={20} color="#ffffff" />
      ) : (
        <Mic size={20} color={enabled ? "#FF6600" : "#9e9e9e"} />
      )}
      {isListening && (
        <View style={styles.listeningIndicator}>
          <Text style={styles.listeningText}>Dinleniyor...</Text>
        </View>
      )}
    </Pressable>
  );
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

const styles = StyleSheet.create({
  voiceButton: {
    backgroundColor: 'rgba(230, 81, 0, 0.1)',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
    minHeight: 40,
  },
  voiceButtonActive: {
    backgroundColor: '#FF6600',
  },
  listeningIndicator: {
    position: 'absolute',
    top: -30,
    backgroundColor: '#333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  listeningText: {
    fontSize: 10,
    color: '#ffffff',
  },
});