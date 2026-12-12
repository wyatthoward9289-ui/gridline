import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SchoolShield } from '@/components/school-shield';
import { Avatar, Button, Card, Chip, Note, PressableScale, SectionTitle } from '@/components/ui';
import { ONBOARD_STATES, ROLES, SCHOOLS, stateLabel } from '@/data';
import { pickAvatar } from '@/lib/pick';
import { isFlagged } from '@/lib/safety';
import { useStore, type Toggles } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

const TOGGLES: [keyof Toggles, string, string][] = [
  ['scores', 'Score alerts', 'Final scores for teams you follow'],
  ['live', 'Live game alerts', 'When a followed team kicks off'],
  ['commits', 'Commit alerts', 'When a player on your board commits'],
  ['school', 'School news', 'Stories about schools you follow'],
  ['filter', 'Gridline Safety', 'Hide comments with cuss words'],
  ['priv', 'Private profile', 'Only approved followers see your clips'],
  ['dm', 'Messages from coaches', 'Let verified coaches message you'],
  ['parent', 'Parent account linked', 'A parent can see your messages and NIL deals'],
  ['autoplay', 'Autoplay clips', 'Play videos as you scroll'],
  ['dataSaver', 'Data saver', "Don't load videos on cellular"],
];

export default function Settings() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const store = useStore();
  const { profile, toggles, setToggle, update, subscribed, follows, toggleFollow, homeState } = store;
  const [name, setName] = useState(profile.name);
  const nameBad = isFlagged(name) || !name.trim();

  const saveName = () => {
    if (!nameBad) update({ profile: { ...profile, name: name.trim().slice(0, 30) } });
    else setName(profile.name);
  };
  const confirm = (title: string, body: string, action: () => void) => {
    if (Platform.OS === 'web') return action();
    Alert.alert(title, body, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: action },
    ]);
  };

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ alignItems: 'center', gap: 10, paddingTop: 16 }}>
        <PressableScale
          onPress={async () => {
            const uri = await pickAvatar();
            if (uri) update({ profile: { ...profile, avatarUri: uri } });
          }}
          accessibilityLabel="Change profile picture">
          <Avatar name={profile.name} uri={profile.avatarUri} size={104} />
          <View style={styles.camera}>
            <Text style={{ fontSize: 15 }}>📷</Text>
          </View>
        </PressableScale>
        {profile.avatarUri ? (
          <Text onPress={() => update({ profile: { ...profile, avatarUri: null } })} style={{ color: BRAND.red, fontWeight: '700' }}>
            Remove photo
          </Text>
        ) : (
          <Text style={{ color: p.mute }}>Tap to upload a profile picture</Text>
        )}
      </View>

      <SectionTitle>Profile</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 12 }}>
        <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={saveName}
          onBlur={saveName}
          maxLength={30}
          style={[styles.input, { color: p.ink, backgroundColor: p.card2, borderColor: nameBad ? BRAND.red : 'transparent' }]}
        />
        <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>I AM A…</Text>
        <View style={styles.wrap}>
          {ROLES.map((r) => (
            <Chip key={r} label={r} small on={profile.role === r} onPress={() => update({ profile: { ...profile, role: r } })} />
          ))}
        </View>
        <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>MY SCHOOL</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {SCHOOLS.map((s) => (
            <PressableScale key={s.id} onPress={() => update({ profile: { ...profile, school: s.id } })} style={[styles.school, { borderColor: profile.school === s.id ? BRAND.orange : 'transparent' }]}>
              <SchoolShield school={s} size={38} animate={false} />
              <Text numberOfLines={1} style={{ color: p.ink, fontSize: 11, fontWeight: '700' }}>
                {s.name}
              </Text>
            </PressableScale>
          ))}
        </ScrollView>
        <Text style={{ color: p.mute, fontWeight: '700', fontSize: 12 }}>HOME STATE</Text>
        <View style={styles.wrap}>
          {ONBOARD_STATES.map((st) => (
            <Chip key={st} label={stateLabel(st)} small on={homeState === st} onPress={() => update({ homeState: st })} />
          ))}
        </View>
      </Card>

      <SectionTitle>Schools you follow ({follows.length})</SectionTitle>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {follows.length === 0 ? <Text style={{ color: p.mute, paddingVertical: 10 }}>You aren&apos;t following any schools yet.</Text> : null}
        {follows.map((id, i) => {
          const s = SCHOOLS.find((x) => x.id === id);
          if (!s) return null;
          return (
            <View key={id} style={[styles.toggle, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
              <SchoolShield school={s} size={30} animate={false} />
              <Text style={{ color: p.ink, fontWeight: '700', flex: 1 }}>{s.name}</Text>
              <Text onPress={() => toggleFollow(id)} style={{ color: BRAND.red, fontWeight: '700', padding: 6 }}>
                Unfollow
              </Text>
            </View>
          );
        })}
      </Card>

      <SectionTitle>Notifications and privacy</SectionTitle>
      <Card style={{ marginHorizontal: 16, paddingVertical: 4 }}>
        {TOGGLES.map(([k, title, sub], i) => (
          <View key={k} style={[styles.toggle, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: p.ink, fontWeight: '700', fontSize: 15.5 }}>{title}</Text>
              <Text style={{ color: p.mute, fontSize: 12.5 }}>{sub}</Text>
            </View>
            <Switch value={toggles[k]} onValueChange={(v) => setToggle(k, v)} trackColor={{ true: BRAND.blue }} accessibilityLabel={title} />
          </View>
        ))}
      </Card>

      <SectionTitle>Gridline+</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 10 }}>
        <Text style={{ color: p.ink, fontWeight: '800', fontSize: 16 }}>{subscribed ? '✓ Gridline+ is on (test mode)' : 'Unlock Gridline Arcade for $9.99/month'}</Text>
        {subscribed ? (
          <Button label="Cancel Gridline+" kind="ghost" onPress={() => confirm('Cancel Gridline+?', 'You will lose access to Gridline Arcade.', () => update({ subscribed: false }))} />
        ) : (
          <Button label="See Gridline+" kind="orange" onPress={() => router.push('/paywall')} />
        )}
      </Card>

      <SectionTitle>Account</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 10 }}>
        <Button
          label="Redo welcome setup"
          kind="ghost"
          onPress={() => confirm('Redo setup?', 'You will go back through the welcome screens.', () => update({ onboarded: false }))}
        />
        <Button
          label="Clear scout board"
          kind="ghost"
          onPress={() => confirm('Clear scout board?', 'All your grades and notes will be deleted.', () => update({ scout: {} }))}
        />
      </Card>
      <Note>
        Gridline v1.0. School facts and Madden 27 ratings come from public sources. Current players, scores, posts and deals are sample data. School shields are generated badges, not
        official logos.
      </Note>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  camera: { position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: 17, backgroundColor: BRAND.orange, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  input: { minHeight: 48, borderRadius: 12, paddingHorizontal: 12, fontSize: 16, borderWidth: 1.5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  school: { alignItems: 'center', width: 70, gap: 4, padding: 5, borderRadius: 12, borderWidth: 2 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
});
