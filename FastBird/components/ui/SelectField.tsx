import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, Modal, FlatList, TextInput, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, Check, X, Search } from 'lucide-react-native';
import { colors, fonts, radius } from '../../constants/theme';

/** Arama için: büyük/küçük harf, Türkçe karakter ve aksan farkını yok sayar (istanbul → İstanbul) */
const norm = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

interface Props {
  /** Alanda görünen etiket (seçim yokken placeholder) */
  placeholder: string;
  /** Açılan pencerenin başlığı */
  title: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  /** disabled iken gösterilen ipucu (ör. "Önce il seçin") */
  disabledHint?: string;
  searchPlaceholder: string;
  noResults: string;
  closeLabel: string;
}

/** Açılır pencereli, aranabilir tekli seçim alanı. */
export default function SelectField({
  placeholder,
  title,
  value,
  options,
  onChange,
  error,
  disabled,
  disabledHint,
  searchPlaceholder,
  noResults,
  closeLabel,
}: Props) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o).includes(q)) : options;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <View style={{ gap: 4 }}>
      <Pressable
        style={[styles.field, !!error && styles.fieldError, disabled && styles.fieldDisabled]}
        onPress={() => !disabled && setOpen(true)}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
      >
        <Text style={[styles.fieldText, !value && styles.placeholder]} numberOfLines={1}>
          {value || (disabled && disabledHint ? disabledHint : placeholder)}
        </Text>
        <ChevronDown size={18} color={disabled ? colors.textSoft : colors.textMuted} />
      </Pressable>
      {!!error && <Text style={styles.error}>{error}</Text>}

      <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
        <Pressable style={styles.overlay} onPress={close}>
          {/* içeriğe basınca kapanmasın */}
          <Pressable style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) }]} onPress={() => {}}>
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <Pressable onPress={close} hitSlop={10} accessibilityLabel={closeLabel}>
                <X size={22} color={colors.textMuted} />
              </Pressable>
            </View>

            <View style={styles.searchBox}>
              <Search size={18} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
                placeholder={searchPlaceholder}
                placeholderTextColor={colors.textSoft}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={Platform.OS === 'web'}
              />
            </View>

            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: 420 }}
              ListEmptyComponent={<Text style={styles.empty}>{noResults}</Text>}
              renderItem={({ item }) => {
                const on = item === value;
                return (
                  <Pressable
                    style={[styles.option, on && styles.optionOn]}
                    onPress={() => {
                      onChange(item);
                      close();
                    }}
                  >
                    <Text style={[styles.optionText, on && styles.optionTextOn]}>{item}</Text>
                    {on && <Check size={18} color={colors.primary} />}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    height: 50,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
  },
  fieldError: { borderColor: colors.danger },
  fieldDisabled: { backgroundColor: colors.chip },
  fieldText: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.text },
  placeholder: { color: '#999999' },
  error: { fontFamily: fonts.medium, fontSize: 12, color: colors.danger },

  overlay: { flex: 1, backgroundColor: 'rgba(13,33,55,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl, paddingTop: 16, maxHeight: '85%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 46,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionOn: { backgroundColor: colors.primarySoft },
  optionText: { fontFamily: fonts.medium, fontSize: 16, color: colors.text },
  optionTextOn: { fontFamily: fonts.bold, color: colors.primaryText },
  empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', padding: 24 },
});
