// Accounts and online data for Gridline.
// Signs people in, keeps their profile, and pulls schools and rankings from the online database.
// Everything still works offline from the data bundled in the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { applyRemoteData, type RankRow, type RemoteData, type SchoolRow, type SourceRow } from '@/data/remote';
import { supabase } from '@/lib/supabase';

export type CloudRole = 'Fan' | 'Coach' | 'Scout' | 'Parent' | 'Alum';
export const CLOUD_ROLES: CloudRole[] = ['Fan', 'Coach', 'Scout', 'Parent', 'Alum'];

export type CloudProfile = {
  id: string;
  display_name: string;
  role: CloudRole;
  home_school: string | null;
  is_admin: boolean;
  coach_school: string | null;
  coach_title: string | null;
};

export type SignUpInput = { email: string; password: string; displayName: string; role: CloudRole; homeSchool: string | null; adult: boolean };

type Cloud = {
  session: Session | null;
  profile: CloudProfile | null;
  authReady: boolean;
  dataStatus: 'bundled' | 'cached' | 'online' | 'offline';
  dataVersion: number;
  syncedAt: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<CloudProfile, 'display_name' | 'role' | 'home_school'>>) => Promise<void>;
  syncData: () => Promise<void>;
};

const Ctx = createContext<Cloud | null>(null);
const DATA_KEY = 'gridline.cloud.data.v1';

export function CloudProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<CloudProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataStatus, setDataStatus] = useState<Cloud['dataStatus']>('bundled');
  const [dataVersion, setDataVersion] = useState(0);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);

  // ── Sign-in ──
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => {})
      .finally(() => setAuthReady(true));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;
  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase.from('profiles').select('id, display_name, role, home_school, is_admin, coach_school, coach_title').eq('id', userId).maybeSingle();
    setProfile((data as CloudProfile | null) ?? null);
  }, [userId]);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    supabase
      .from('profiles')
      .select('id, display_name, role, home_school, is_admin, coach_school, coach_title')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (alive) setProfile((data as CloudProfile | null) ?? null);
      });
    return () => {
      alive = false;
    };
  }, [userId]);
  // A profile only counts for the person signed in right now.
  const myProfile = userId && profile?.id === userId ? profile : null;

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async ({ email, password, displayName, role, homeSchool, adult }: SignUpInput) => {
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { display_name: displayName.trim(), role, home_school: homeSchool, adult_confirmed: adult } },
    });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<CloudProfile, 'display_name' | 'role' | 'home_school'>>) => {
      if (!userId) return;
      const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
      if (error) throw error;
      await refreshProfile();
    },
    [userId, refreshProfile],
  );

  // ── Schools and rankings ──
  const syncData = useCallback(async () => {
    try {
      const [schools, rankings, sources] = await Promise.all([
        supabase.from('schools').select('id, data, updated_at').range(0, 4999),
        supabase.from('rankings').select('list_key, school_id, rank, record').range(0, 9999),
        supabase.from('rank_sources').select('key, label, url, scope, date, short, sort'),
      ]);
      if (schools.error || rankings.error || sources.error) throw schools.error ?? rankings.error ?? sources.error;
      const remote: RemoteData = {
        schools: schools.data as SchoolRow[],
        rankings: rankings.data as RankRow[],
        sources: sources.data as SourceRow[],
        syncedAt: new Date().toISOString(),
      };
      if (!remote.schools.length) throw new Error('empty');
      applyRemoteData(remote);
      AsyncStorage.setItem(DATA_KEY, JSON.stringify(remote)).catch(() => {});
      setSyncedAt(remote.syncedAt);
      setDataStatus('online');
      setDataVersion((v) => v + 1);
    } catch {
      setDataStatus((s) => (s === 'cached' ? s : 'offline'));
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      // Last download first, so the app opens with it even without signal.
      try {
        const raw = await AsyncStorage.getItem(DATA_KEY);
        const cached = raw ? (JSON.parse(raw) as RemoteData) : null;
        if (alive && cached?.schools?.length) {
          applyRemoteData(cached);
          setSyncedAt(cached.syncedAt);
          setDataStatus('cached');
          setDataVersion((v) => v + 1);
        }
      } catch {}
      if (alive) await syncData();
    })();
    return () => {
      alive = false;
    };
  }, [syncData]);

  const value = useMemo(
    () => ({ session, profile: myProfile, authReady, dataStatus, dataVersion, syncedAt, signIn, signUp, signOut, refreshProfile, updateProfile, syncData }),
    [session, myProfile, authReady, dataStatus, dataVersion, syncedAt, signIn, signUp, signOut, refreshProfile, updateProfile, syncData],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCloud = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCloud must be used inside CloudProvider');
  return c;
};
