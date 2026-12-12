import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { SafeInput } from '@/components/safe-input';
import { Avatar, Display } from '@/components/ui';
import { schoolById, type Comment } from '@/data';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

export default function CommentsSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { clips, addComment, deleteComment, profile, toggles } = useStore();
  const [showHidden, setShowHidden] = useState(false);
  const clip = clips.find((c) => c.id === id);
  if (!clip) return null;

  const visible = clip.comments.filter((c) => !c.hidden);
  const hidden = clip.comments.filter((c) => c.hidden);
  const canDelete = (c: Comment) => !!c.mine || !!clip.mine;
  const confirmDelete = (c: Comment) => {
    const run = () => deleteComment(clip.id, c.id);
    if (Platform.OS === 'web') return run();
    Alert.alert('Delete comment?', 'This removes it for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ]);
  };

  const Row = ({ c }: { c: Comment }) => (
    <View style={styles.row}>
      <Avatar name={c.mine ? profile.name : c.user} uri={c.mine ? profile.avatarUri : null} size={34} color={c.mine ? BRAND.blue : schoolById(clip.school).colors[0]} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.mute, fontWeight: '700', fontSize: 13 }}>{c.mine ? `${profile.name} (you)` : c.user}</Text>
        <Text style={{ color: c.hidden ? p.mute : p.ink, fontSize: 15, lineHeight: 20, fontStyle: c.hidden ? 'italic' : 'normal' }}>{c.text}</Text>
      </View>
      {canDelete(c) ? (
        <Pressable onPress={() => confirmDelete(c)} accessibilityLabel="Delete comment" hitSlop={8} style={styles.del}>
          <Icon name="trash" size={16} color={BRAND.red} />
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.card }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.head}>
        <Display size={22} style={{ flex: 1 }}>
          {visible.length} comments
        </Display>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={10} style={[styles.close, { backgroundColor: p.card2 }]}>
          <Icon name="xmark" size={16} color={p.ink} />
        </Pressable>
      </View>
      <Text style={{ color: p.mute, paddingHorizontal: 16, marginBottom: 6 }} numberOfLines={2}>
        {clip.caption}
      </Text>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
        {visible.map((c) => (
          <Row key={c.id} c={c} />
        ))}
        {visible.length === 0 ? <Text style={{ color: p.mute, textAlign: 'center', marginTop: 20 }}>Be the first to comment.</Text> : null}
        {hidden.length ? (
          <View style={[styles.hiddenBox, { borderColor: p.line }]}>
            <Text style={{ color: p.mute, flex: 1, fontSize: 13 }}>🛡️ Gridline Safety hid {hidden.length} comment{hidden.length > 1 ? 's' : ''} for language.</Text>
            {!toggles.filter ? (
              <Pressable onPress={() => setShowHidden((v) => !v)} hitSlop={8}>
                <Text style={{ color: BRAND.blue, fontWeight: '800' }}>{showHidden ? 'Hide' : 'Show'}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {showHidden && !toggles.filter ? hidden.map((c) => <Row key={c.id} c={c} />) : null}
      </ScrollView>
      <SafeInput placeholder="Add a comment…" onSend={(t) => addComment(clip.id, t)} bottom={insets.bottom} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 18, paddingBottom: 6 },
  close: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10, paddingVertical: 10, alignItems: 'flex-start' },
  del: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  hiddenBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderStyle: 'dashed', borderRadius: 12, padding: 10, marginTop: 8 },
});
