// The app's connection to Gridline's online database.
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabase-config';

// During the web build's server render there is no storage, so sessions are only kept on a device.
const onDevice = typeof window !== 'undefined';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    ...(onDevice ? { storage: AsyncStorage } : null),
    autoRefreshToken: onDevice,
    persistSession: onDevice,
    detectSessionInUrl: false,
  },
});

// Keep the sign-in fresh only while the app is open.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

// Short, friendly versions of the database's error messages.
export const friendlyError = (e: unknown): string => {
  const msg = e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/Invalid login credentials/i.test(msg)) return 'That email and password don’t match an account.';
  if (/already registered|already been registered/i.test(msg)) return 'There’s already an account with that email. Try signing in.';
  if (/adults \(18\+\)/i.test(msg)) return 'Gridline accounts are for adults (18+) only.';
  if (/Password should be/i.test(msg)) return 'Use a password with at least 6 characters.';
  if (/Slow down/i.test(msg)) return 'Slow down a little, then try again.';
  if (/row-level security|violates row/i.test(msg)) return 'Your account isn’t allowed to do that.';
  if (/Network request failed|fetch/i.test(msg)) return 'Can’t reach Gridline right now. Check your connection.';
  return msg;
};
