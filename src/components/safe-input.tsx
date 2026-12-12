import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { tap } from '@/components/ui';
import { isFlagged } from '@/lib/safety';
import { BRAND, usePalette } from '@/lib/theme';

// Text box that runs Gridline Safety before sending. Flagged text is never posted.
export const SafeInput = ({ placeholder, onSend, bottom = 0 }: { placeholder: string; onSend: (text: string) => void; bottom?: number }) => {
  const p = usePalette();
  const [text, setText] = useState('');
  const [blocked, setBlocked] = useState(false);
  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (isFlagged(t)) {
      setBlocked(true);
      return;
    }
    tap();
    onSend(t.slice(0, 300));
    setText('');
    setBlocked(false);
  };
  return (
    <View style={{ paddingBottom: bottom + 8, paddingTop: 8, paddingHorizontal: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line, backgroundColor: p.card }}>
      {blocked ? (
        <View style={[styles.flag, { backgroundColor: `${BRAND.red}1a` }]} accessibilityLiveRegion="polite">
          <Text style={{ fontSize: 18 }}>🛡️</Text>
          <Text style={{ color: p.ink, flex: 1, fontSize: 13.5, lineHeight: 18 }}>
            <Text style={{ fontWeight: '800' }}>Gridline Safety flagged a word. </Text>
            Edit your message to keep it clean, then send it again.
          </Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput
          value={text}
          onChangeText={(t) => {
            setText(t);
            if (blocked) setBlocked(false);
          }}
          placeholder={placeholder}
          placeholderTextColor={p.mute}
          onSubmitEditing={send}
          returnKeyType="send"
          maxLength={300}
          style={[styles.input, { color: p.ink, backgroundColor: p.card2, borderColor: blocked ? BRAND.red : 'transparent' }]}
        />
        <Pressable onPress={send} accessibilityLabel="Send" disabled={!text.trim()} style={[styles.send, { opacity: text.trim() ? 1 : 0.4 }]}>
          <Icon name="paperplane.fill" size={18} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  input: { flex: 1, minHeight: 44, borderRadius: 22, paddingHorizontal: 16, fontSize: 16, borderWidth: 1.5 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: BRAND.blue, alignItems: 'center', justifyContent: 'center' },
  flag: { flexDirection: 'row', gap: 8, alignItems: 'center', borderRadius: 12, padding: 10, marginBottom: 8 },
});
