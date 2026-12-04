import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Bot, Send, Sparkles } from 'lucide-react-native';
import AppHeader from '../components/ui/AppHeader';
import { askAssistant, ChatMsg } from '../services/ai';
import { useI18n } from '../i18n';
import { colors, fonts, radius, shadows, card } from '../constants/theme';

/** "AI'a Sor": yalnızca FastBird bilgi tabanına göre cevap veren müşteri hizmetleri asistanı. */
export default function AiAssistant() {
  const { t, lang } = useI18n();
  const a = t.ai;
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<ScrollView>(null);

  const errorText = (code: string) =>
    code === 'daily_limit' ? a.errLimit
      : code === 'ai_busy' ? a.errBusy
        : code === 'unavailable' || code === 'ai_disabled' || code === 'ai_not_configured' ? a.errUnavailable
          : a.errFailed;

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next: ChatMsg[] = [...msgs, { role: 'user', content }];
    setMsgs(next);
    setInput('');
    setError(null);
    setBusy(true);
    try {
      const reply = await askAssistant(next, lang);
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch (e: any) {
      setError(errorText(e?.message ?? ''));
    } finally {
      setBusy(false);
      setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AppHeader title={a.title} onBack={() => router.back()} />
      <ScrollView
        ref={scroller}
        contentContainerStyle={styles.scroll}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
      >
        <View style={[styles.bubble, styles.bot]}>
          <Bot size={18} color={colors.primary} />
          <Text style={styles.botText}>{a.greeting}</Text>
        </View>

        {msgs.length === 0 && (
          <View style={styles.chips}>
            {a.suggestions.map((s) => (
              <Pressable key={s} style={styles.chip} onPress={() => send(s)}>
                <Sparkles size={14} color={colors.primaryText} />
                <Text style={styles.chipText}>{s}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {msgs.map((m, i) => (
          <View key={i} style={[styles.bubble, m.role === 'user' ? styles.user : styles.bot]}>
            <Text style={m.role === 'user' ? styles.userText : styles.botText} selectable>{m.content}</Text>
          </View>
        ))}

        {busy && (
          <View style={[styles.bubble, styles.bot]}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
        <Text style={styles.disclaimer}>{a.disclaimer}</Text>
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={a.placeholder}
          placeholderTextColor={colors.textSoft}
          multiline
          maxLength={500}
          onSubmitEditing={() => send(input)}
        />
        <Pressable style={[styles.sendBtn, (!input.trim() || busy) && { opacity: 0.5 }]} disabled={!input.trim() || busy} onPress={() => send(input)}>
          <Send size={20} color="#FFFFFF" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, gap: 10, paddingBottom: 24 },
  bubble: { maxWidth: '88%', padding: 12, borderRadius: radius.xl, flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bot: { alignSelf: 'flex-start', backgroundColor: colors.card, ...shadows.card },
  user: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  botText: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  userText: { flexShrink: 1, fontFamily: fonts.medium ?? fonts.regular, fontSize: 15, lineHeight: 22, color: '#FFFFFF' },
  chips: { gap: 8 },
  chip: { flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primarySoftBorder, borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 9 },
  chipText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.primaryText },
  error: { fontFamily: fonts.semibold, fontSize: 13, color: colors.danger, textAlign: 'center' },
  disclaimer: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.textSoft, textAlign: 'center', marginTop: 8 },
  inputBar: { flexDirection: 'row', gap: 10, alignItems: 'flex-end', padding: 12, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, maxHeight: 110, minHeight: 46, backgroundColor: colors.chip, borderRadius: radius.xl, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  sendBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadows.glow },
});
