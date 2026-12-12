import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Note } from '@/components/ui';
import { agoLabel } from '@/lib/live';
import type { useGameChat } from '@/lib/social';
import { friendlyError } from '@/lib/supabase';
import { BRAND, usePalette } from '@/lib/theme';

type Chat = ReturnType<typeof useGameChat>;

// Messages from everyone watching this game. Hold your own message to delete it.
export const LiveChatList = ({ chat, isAdmin }: { chat: Chat; isAdmin?: boolean }) => {
  const p = usePalette();
  const router = useRouter();
  const ask = (id: number) =>
    Alert.alert('Delete message?', 'It will be removed for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => chat.remove(id).catch((e) => Alert.alert('Couldn’t delete', friendlyError(e))) },
    ]);
  return (
    <View style={{ paddingHorizontal: 16, gap: 10 }}>
      {chat.messages.map((m) => {
        const mine = m.user_id === chat.myId;
        return (
          <Pressable key={m.id} onLongPress={mine || isAdmin ? () => ask(m.id) : undefined} accessibilityHint={mine ? 'Hold to delete' : undefined}>
            <Text style={{ color: p.ink, fontSize: 15, lineHeight: 20 }}>
              <Text style={{ fontWeight: '800', color: mine ? BRAND.orange : BRAND.blue }}>{m.display_name} </Text>
              {m.is_coach ? <Text style={{ color: BRAND.green, fontWeight: '800', fontSize: 12 }}>✓ COACH </Text> : null}
              {m.body}
            </Text>
            <Text style={{ color: p.mute, fontSize: 11 }}>{agoLabel(m.created_at)}</Text>
          </Pressable>
        );
      })}
      {chat.status === 'loading' ? <Text style={{ color: p.mute }}>Loading chat…</Text> : null}
      {chat.status === 'offline' ? <Text style={{ color: p.mute }}>Chat is offline right now. Check your connection.</Text> : null}
      {chat.status === 'ready' && chat.messages.length === 0 ? <Text style={{ color: p.mute }}>No messages yet. Say something!</Text> : null}
      {!chat.signedIn ? (
        <View style={[styles.signin, { backgroundColor: p.card, borderColor: p.line }]}>
          <Text style={{ color: p.ink, fontWeight: '800', fontSize: 15 }}>Sign in to join the chat</Text>
          <Text style={{ color: p.mute, fontSize: 13 }}>Anyone can read along. You need a free account to post.</Text>
          <Button label="Sign in or create account" onPress={() => router.push('/account')} />
        </View>
      ) : null}
      <Note>Live chat is shared with everyone watching. Gridline Safety checks every message.</Note>
    </View>
  );
};

const styles = StyleSheet.create({
  signin: { gap: 8, padding: 14, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, marginTop: 4 },
});
