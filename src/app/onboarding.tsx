import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridlineMark } from '@/components/gridline-mark';
import { SchoolShield } from '@/components/school-shield';
import { Avatar, Button, Display, PressableScale, tap } from '@/components/ui';
import { INTERESTS, ONBOARD_STATES, ROLES, SCHOOLS, STATE_EMOJI, STATE_NAME } from '@/data';
import { pickAvatar } from '@/lib/pick';
import { isFlagged } from '@/lib/safety';
import { useStore } from '@/lib/store';
import { BRAND } from '@/lib/theme';

const STEPS = ['Welcome', 'Interests', 'Schools', 'Settings', 'Account'];

const OChip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
  <PressableScale onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, on && styles.chipOn]}>
    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{label}</Text>
  </PressableScale>
);

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>(store.interests);
  const [st, setSt] = useState(store.homeState);
  const [follows, setFollows] = useState<string[]>(store.follows);
  const [name, setName] = useState(store.profile.name);
  const [role, setRole] = useState(store.profile.role);
  const [avatar, setAvatar] = useState(store.profile.avatarUri);
  const [alerts, setAlerts] = useState(store.toggles.scores);
  const [safety, setSafety] = useState(store.toggles.filter);

  const bob = useSharedValue(0);
  useEffect(() => {
    bob.set(withRepeat(withSequence(withTiming(-8, { duration: 900 }), withTiming(0, { duration: 900 })), -1));
  }, [bob]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

  const stateSchools = SCHOOLS.filter((s) => s.state === st);
  const nameBad = !name.trim() || isFlagged(name);
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const finish = () => {
    store.update({
      onboarded: true,
      interests,
      homeState: st,
      follows,
      profile: { ...store.profile, name: name.trim().slice(0, 30), role, avatarUri: avatar },
      toggles: { ...store.toggles, scores: alerts, live: alerts, filter: safety },
    });
  };
  const next = () => {
    tap();
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  return (
    <LinearGradient colors={[BRAND.blue, BRAND.blueDeep, BRAND.navy]} style={{ flex: 1, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }}>
      {step > 0 ? (
        <View style={styles.top}>
          <Pressable onPress={() => setStep((s) => s - 1)} accessibilityLabel="Back" hitSlop={10} style={{ minWidth: 50, minHeight: 40, justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>‹ Back</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 6, flex: 1, justifyContent: 'center' }}>
            {STEPS.slice(1).map((s, i) => (
              <View key={s} style={[styles.dot, i + 1 <= step && { backgroundColor: BRAND.orange, width: 22 }]} />
            ))}
          </View>
          <View style={{ minWidth: 50 }} />
        </View>
      ) : null}

      <Animated.View key={step} entering={FadeInRight.duration(260)} exiting={FadeOutLeft.duration(160)} style={{ flex: 1 }}>
        {step === 0 ? (
          <View style={styles.center}>
            <Animated.View style={bobStyle}>
              <GridlineMark size={128} />
            </Animated.View>
            <Display size={64} color="#fff" style={{ marginTop: 18 }}>
              Gridline
            </Display>
            <Text style={styles.lead}>Every high school football highlight, score, recruit and rivalry in one app.</Text>
          </View>
        ) : step === 1 ? (
          <ScrollView contentContainerStyle={styles.pad}>
            <Display size={36} color="#fff">
              What are you into?
            </Display>
            <Text style={styles.sub}>Pick as many as you want. We&apos;ll tune your feed.</Text>
            <View style={styles.wrap}>
              {INTERESTS.map(([k, e]) => (
                <OChip key={k} label={`${e} ${k}`} on={interests.includes(k)} onPress={() => setInterests((a) => toggle(a, k))} />
              ))}
            </View>
          </ScrollView>
        ) : step === 2 ? (
          <ScrollView contentContainerStyle={styles.pad}>
            <Display size={36} color="#fff">
              Follow schools
            </Display>
            <Text style={styles.sub}>Choose your state, then follow schools to get their scores and clips.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }} contentInset={{ left: 20, right: 20 }}>
              <View style={{ width: 12 }} />
              {ONBOARD_STATES.map((s) => (
                <OChip key={s} label={`${STATE_EMOJI[s]} ${STATE_NAME[s]}`} on={st === s} onPress={() => setSt(s)} />
              ))}
              <View style={{ width: 12 }} />
            </ScrollView>
            <View style={{ gap: 10, marginTop: 8 }}>
              {stateSchools.map((s) => {
                const on = follows.includes(s.id);
                return (
                  <PressableScale key={s.id} onPress={() => setFollows((a) => toggle(a, s.id))} style={[styles.schoolRow, on && { borderColor: BRAND.orange }]}>
                    <SchoolShield school={s} size={46} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>
                        {s.name} {s.mascot}
                      </Text>
                      <Text style={{ color: '#ffffffaa', fontSize: 13 }}>{s.city}</Text>
                    </View>
                    <View style={[styles.followPill, on && { backgroundColor: BRAND.orange }]}>
                      <Text style={{ color: '#fff', fontWeight: '800' }}>{on ? '✓ Following' : 'Follow'}</Text>
                    </View>
                  </PressableScale>
                );
              })}
              {stateSchools.length === 0 ? (
                <Text style={[styles.sub, { textAlign: 'center', marginTop: 20 }]}>
                  {STATE_EMOJI[st]} {STATE_NAME[st]} schools are coming soon. You can still follow schools from other states in Search.
                </Text>
              ) : null}
            </View>
          </ScrollView>
        ) : step === 3 ? (
          <ScrollView contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
            <Display size={36} color="#fff">
              Set up your profile
            </Display>
            <PressableScale
              onPress={async () => {
                const uri = await pickAvatar();
                if (uri) setAvatar(uri);
              }}
              style={{ alignSelf: 'center', alignItems: 'center', gap: 6, marginVertical: 8 }}
              accessibilityLabel="Add a profile picture">
              <Avatar name={name || '?'} uri={avatar} size={96} color={BRAND.orange} />
              <Text style={{ color: '#fff', fontWeight: '700' }}>{avatar ? 'Change photo' : '📷 Add a profile picture'}</Text>
            </PressableScale>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="#ffffff88"
              maxLength={30}
              style={[styles.input, nameBad && name.length > 0 && { borderColor: BRAND.red }]}
            />
            <Text style={styles.label}>I AM A…</Text>
            <View style={styles.wrap}>
              {ROLES.map((r) => (
                <OChip key={r} label={r} on={role === r} onPress={() => setRole(r)} />
              ))}
            </View>
            {[
              ['Score and live game alerts', alerts, setAlerts],
              ['Gridline Safety (hide cuss words)', safety, setSafety],
            ].map(([label, val, set]) => (
              <View key={label as string} style={styles.switchRow}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15.5, flex: 1 }}>{label as string}</Text>
                <Switch value={val as boolean} onValueChange={set as (v: boolean) => void} trackColor={{ true: BRAND.orange }} />
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={[styles.pad, { flex: 1, justifyContent: 'center' }]}>
            <GridlineMark size={72} />
            <Display size={40} color="#fff" style={{ marginTop: 14 }}>
              Last step: your account
            </Display>
            <Text style={styles.sub}>Save your follows, picks and scout board.</Text>
          </View>
        )}
      </Animated.View>

      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        {step === 0 ? (
          <Button label="Get started" kind="orange" onPress={next} />
        ) : step < 4 ? (
          <Button label="Continue" kind="orange" onPress={next} disabled={step === 3 && nameBad} />
        ) : (
          <>
            <Button label="Create my profile" kind="orange" onPress={finish} />
            <Text style={{ color: '#ffffff88', fontSize: 11.5, textAlign: 'center' }}>Sign in with Apple and email come with Gridline accounts. For now your profile is saved on this phone.</Text>
          </>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ffffff44' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  lead: { color: '#ffffffd9', fontSize: 18, lineHeight: 25, textAlign: 'center', marginTop: 10 },
  pad: { padding: 20, gap: 14 },
  sub: { color: '#ffffffcc', fontSize: 16, lineHeight: 22 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { minHeight: 46, paddingHorizontal: 16, borderRadius: 999, backgroundColor: '#ffffff1a', borderWidth: 2, borderColor: '#ffffff33', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: BRAND.orange, borderColor: BRAND.orange },
  schoolRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, backgroundColor: '#ffffff14', borderWidth: 2, borderColor: 'transparent' },
  followPill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#ffffff26' },
  input: { minHeight: 52, borderRadius: 14, backgroundColor: '#ffffff1a', color: '#fff', fontSize: 17, paddingHorizontal: 14, borderWidth: 2, borderColor: 'transparent' },
  label: { color: '#ffffffaa', fontWeight: '800', fontSize: 12, marginTop: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#ffffff14', borderRadius: 14, padding: 12 },
});
