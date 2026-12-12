import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import type { Game } from '@/data';

const MONTHS: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

// "Sat, Dec 19 · 7:00 PM" (Texas time) -> Date. Returns undefined when the text has no date.
export const kickoff = (when?: string) => {
  const m = when?.match(/([A-Z][a-z]{2}) (\d{1,2}) · (\d{1,2}):(\d{2}) (AM|PM)/);
  if (!m) return undefined;
  let h = Number(m[3]) % 12;
  if (m[5] === 'PM') h += 12;
  const mo = MONTHS[m[1]];
  if (mo == null) return undefined;
  // Central Standard Time is UTC-6 in December.
  return new Date(Date.UTC(2026, mo, Number(m[2]), h + 6, Number(m[4])));
};

const title = (g: Game) => `${g.a.name.replace('Winner: ', '')} vs ${g.b.name.replace('Winner: ', '')}`;

export const addToCalendar = async (g: Game, label?: string) => {
  const start = kickoff(g.when);
  if (!start) return;
  await createEventInCalendarAsync({
    title: title(g),
    startDate: start,
    endDate: new Date(start.getTime() + 3 * 3600000),
    location: g.site,
    notes: label ? `${label} · via Pressbox` : 'via Pressbox',
  });
};

export const remind = async (g: Game) => {
  const start = kickoff(g.when);
  if (!start) return false;
  const at = new Date(start.getTime() - 60 * 60000);
  if (at.getTime() < Date.now()) return false;
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: `game-${g.id}`,
    content: { title: 'Kickoff in 1 hour', body: `${title(g)}${g.site ? ` · ${g.site}` : ''}` },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
  });
  return true;
};

export const cancelRemind = (g: Game) => Notifications.cancelScheduledNotificationAsync(`game-${g.id}`).catch(() => {});

export const directions = (site?: string) => {
  if (!site) return;
  const q = encodeURIComponent(site);
  Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`);
};
