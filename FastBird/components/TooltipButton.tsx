import { colors } from '../constants/theme';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
} from 'react-native';

interface TooltipButtonProps {
  children: React.ReactNode;
  tooltip: string;
  onPress: () => void;
  disabled?: boolean;
  style?: any;
  tooltipDisabled?: boolean;
}

export default function TooltipButton({ 
  children, 
  tooltip, 
  onPress, 
  disabled = false, 
  style,
  tooltipDisabled = false 
}: TooltipButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasSeenTooltip, setHasSeenTooltip] = useState(tooltipDisabled);

  const handlePress = () => {
    if (!hasSeenTooltip && !tooltipDisabled) {
      setShowTooltip(true);
    } else {
      onPress();
    }
  };

  const handleTooltipClose = (dontShowAgain: boolean = false) => {
    setShowTooltip(false);
    if (dontShowAgain) {
      setHasSeenTooltip(true);
    }
  };

  const handleTooltipAction = () => {
    setShowTooltip(false);
    setHasSeenTooltip(true);
    onPress();
  };

  return (
    <>
      <Pressable
        style={[style, disabled && styles.disabled]}
        onPress={handlePress}
        disabled={disabled}
      >
        {children}
      </Pressable>

      <Modal
        visible={showTooltip}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.tooltipContainer}>
            <Text style={styles.tooltipText}>{tooltip}</Text>
            
            <View style={styles.tooltipButtons}>
              <Pressable
                style={styles.tooltipButton}
                onPress={handleTooltipAction}
              >
                <Text style={styles.tooltipButtonText}>Tamam</Text>
              </Pressable>
              
              <Pressable
                style={[styles.tooltipButton, styles.dontShowButton]}
                onPress={() => handleTooltipClose(true)}
              >
                <Text style={styles.dontShowButtonText}>Bir daha gösterme</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  tooltipContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 20,
    maxWidth: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  tooltipText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  tooltipButtons: {
    gap: 10,
  },
  tooltipButton: {
    backgroundColor: '#FF6600',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  tooltipButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  dontShowButton: {
    backgroundColor: colors.chip,
  },
  dontShowButtonText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
});