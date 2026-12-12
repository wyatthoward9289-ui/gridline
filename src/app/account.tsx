import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Avatar, Button, Card, Chip, Hud, Note, SectionTitle, Segmented } from '@/components/ui';
import { findSchool } from '@/data';
import { CLOUD_ROLES, useCloud, type CloudRole } from '@/lib/cloud';
import { isFlagged } from '@/lib/safety';
import { useStore } from '@/lib/store';
import { friendlyError } from '@/lib/supabase';
import { BRAND, usePalette } from '@/lib/theme';

const Field = ({ label, ...rest }: { label: string } & React.ComponentProps<typeof TextInput>) => {
  const p = usePalette();
  return (
    <View style={{ gap: 4 }}>
      <Hud>{label}</Hud>
      <TextInput placeholderTextColor={p.mute} style={[styles.input, { color: p.ink, backgroundColor: p.card2 }]} accessibilityLabel={label} {...rest} />
    </View>
  );
};

const SignedOut = () => {
  const p = usePalette();
  const router = useRouter();
  const { signIn, signUp } = useCloud();
  const { profile: local, follows } = useStore();
  const [mode, setMode] = useState<'in' | 'up'>('up');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(local.name === 'Wyatt' ? '' : local.name);
  const [role, setRole] = useState<CloudRole>('Fan');
  const [home, setHome] = useState<string | null>(follows[0] ?? null);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const nameOk = name.trim().length >= 2 && !isFlagged(name);
  const ready = emailOk && password.length >= 6 && (mode === 'in' || (nameOk && adult));

  const go = async () => {
    setBusy(true);
    setError('');
    try {
      if (mode === 'in') await signIn(email, password);
      else await signUp({ email, password, displayName: name, role, homeSchool: home, adult });
      router.back();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <Segmented
          items={[
            ['up', 'Create account'],
            ['in', 'Sign in'],
          ]}
          value={mode}
          onChange={(v) => {
            setMode(v);
            setError('');
          }}
        />
      </View>
      <Card style={{ margin: 16, gap: 12 }}>
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
          autoComplete={mode === 'up' ? 'new-password' : 'current-password'}
          textContentType={mode === 'up' ? 'newPassword' : 'password'}
        />
        {mode === 'up' ? (
          <>
            <Field label="Display name (shown in chat)" value={name} onChangeText={setName} placeholder="e.g. TexasScout22" maxLength={30} autoCapitalize="none" />
            {name && isFlagged(name) ? <Text style={{ color: BRAND.red, fontSize: 13 }}>Gridline Safety flagged that name. Try another.</Text> : null}
            <Hud>I am a</Hud>
            <View style={styles.wrap}>
              {CLOUD_ROLES.map((r) => (
                <Chip key={r} label={r} on={role === r} onPress={() => setRole(r)} />
              ))}
            </View>
            {follows.length ? (
              <>
                <Hud>Home team</Hud>
                <View style={styles.wrap}>
                  {follows.slice(0, 8).map((id) => {
                    const s = findSchool(id);
                    return s ? <Chip key={id} label={s.name} on={home === id} onPress={() => setHome(home === id ? null : id)} /> : null;
                  })}
                </View>
              </>
            ) : null}
            <Pressable onPress={() => setAdult(!adult)} style={styles.check} accessibilityRole="checkbox" accessibilityState={{ checked: adult }}>
              <View style={[styles.box, { borderColor: adult ? BRAND.blue : p.line, backgroundColor: adult ? BRAND.blue : 'transparent' }]}>
                {adult ? <Icon name="checkmark" size={14} color="#fff" /> : null}
              </View>
              <Text style={{ color: p.ink, flex: 1, fontSize: 14.5 }}>I’m 18 or older</Text>
            </Pressable>
          </>
        ) : null}
        {error ? <Text style={{ color: BRAND.red, fontSize: 14 }}>{error}</Text> : null}
        <Button label={busy ? 'One sec…' : mode === 'up' ? 'Create account' : 'Sign in'} disabled={!ready || busy} onPress={go} />
      </Card>
      <Note>
        An account lets you post in live game chat and lets coaches get verified. Gridline only stores your email, display name, role and home team. Accounts are for adults (18+) for now.
      </Note>
    </>
  );
};

const SignedIn = () => {
  const p = usePalette();
  const router = useRouter();
  const { profile, session, signOut, updateProfile, refreshProfile } = useCloud();
  const [name, setName] = useState(profile?.display_name ?? '');
  if (!profile) {
    return (
      <View style={{ padding: 24, alignItems: 'center', gap: 12 }}>
        <ActivityIndicator />
        <Button label="Try again" kind="ghost" onPress={() => refreshProfile()} />
      </View>
    );
  }
  const coachSchool = profile.coach_school ? findSchool(profile.coach_school) : undefined;
  const home = profile.home_school ? findSchool(profile.home_school) : undefined;
  const save = () =>
    updateProfile({ display_name: name.trim() })
      .then(() => Alert.alert('Saved', 'Your display name is updated.'))
      .catch((e) => Alert.alert('Not saved', friendlyError(e)));
  return (
    <>
      <View style={{ alignItems: 'center', gap: 6, paddingVertical: 18 }}>
        <Avatar name={profile.display_name} size={72} color={coachSchool ? BRAND.green : BRAND.blue} />
        <Text style={{ color: p.ink, fontSize: 22, fontWeight: '900' }}>{profile.display_name}</Text>
        <Text style={{ color: p.mute }}>
          {profile.role}
          {home ? ` · ${home.name}` : ''}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {coachSchool ? <Chip small label={`✓ Verified coach · ${coachSchool.name}`} on /> : null}
          {profile.is_admin ? <Chip small label="Gridline admin" on /> : null}
        </View>
        <Text style={{ color: p.mute, fontSize: 12 }}>{session?.user.email}</Text>
      </View>

      <SectionTitle>Display name</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 10 }}>
        <TextInput value={name} onChangeText={setName} maxLength={30} style={[styles.input, { color: p.ink, backgroundColor: p.card2 }]} accessibilityLabel="Display name" />
        <Button label="Save name" disabled={name.trim().length < 2 || isFlagged(name) || name.trim() === profile.display_name} onPress={save} />
      </Card>

      <SectionTitle>Coaches</SectionTitle>
      <Card style={{ marginHorizontal: 16, gap: 10 }}>
        <Text style={{ color: p.mute, fontSize: 14 }}>
          {coachSchool
            ? 'Post verified scores and team alerts for your school.'
            : 'Coach a team? Get verified to post official scores and send alerts to everyone who follows your school.'}
        </Text>
        <Button label={coachSchool || profile.is_admin ? 'Open coach tools' : 'Get verified as a coach'} kind="orange" onPress={() => router.push('/coach')} />
      </Card>

      <View style={{ margin: 16 }}>
        <Button
          label="Sign out"
          kind="ghost"
          onPress={() =>
            Alert.alert('Sign out?', 'You can sign back in anytime.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: () => signOut().then(() => router.back()) },
            ])
          }
        />
      </View>
    </>
  );
};

export default function AccountScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { session, authReady } = useCloud();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        {!authReady ? <ActivityIndicator style={{ marginTop: 40 }} /> : session ? <SignedIn /> : <SignedOut />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 48, borderRadius: 12, paddingHorizontal: 12, fontSize: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
