import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Button, Display } from '@/components/ui';
import { useStore } from '@/lib/store';
import { BRAND } from '@/lib/theme';

// Gridline+ paywall. This build only unlocks a free test mode. Real payments would go
// through Apple's In-App Purchase (StoreKit), which Apple requires for subscriptions.
export default function Paywall() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { update } = useStore();
  return (
    <LinearGradient colors={[BRAND.orange, '#7a1a05', BRAND.navy]} style={[styles.wrap, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={10} style={styles.close}>
        <Icon name="xmark" size={16} />
      </Pressable>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 20 }}>
        <Text style={{ fontSize: 64 }}>🏈</Text>
        <Display size={46} color="#fff">
          Gridline+
        </Display>
        <Text style={styles.sub}>Unlock the arcade and play as any high school in the country.</Text>
        <Text style={styles.price}>
          $9.99<Text style={{ fontSize: 18, fontWeight: '700' }}> / month</Text>
        </Text>
      </View>
      <View style={{ gap: 12, marginTop: 24 }}>
        {['Gridline Arcade with every high school', 'Unlimited games and seasons', 'No ads anywhere in the app', 'Early access to new quizzes'].map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Text style={{ color: BRAND.gold, fontSize: 18, fontWeight: '900' }}>✓</Text>
            <Text style={{ color: '#fff', fontSize: 16.5, fontWeight: '600' }}>{t}</Text>
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <Button
        label="Start 7-day free trial"
        kind="primary"
        onPress={() => {
          update({ subscribed: true });
          router.replace('/arcade');
        }}
      />
      <Text style={styles.fine}>Test version: no payment is taken. Cancel anytime in Settings.</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 22 },
  close: { alignSelf: 'flex-end', width: 34, height: 34, borderRadius: 17, backgroundColor: '#0005', alignItems: 'center', justifyContent: 'center' },
  sub: { color: '#ffffffe0', fontSize: 16, textAlign: 'center', lineHeight: 22 },
  price: { color: '#fff', fontSize: 44, fontWeight: '900', marginTop: 8 },
  fine: { color: '#ffffffaa', fontSize: 12.5, textAlign: 'center', marginTop: 10 },
});
