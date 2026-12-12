// Live scores: reads playoff results from Gridline's online database, listens for coach-verified
// score changes as they happen, re-checks every minute while the app is open and right away when
// the app comes back to the front. Falls back to the last download, then to results bundled in the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import type { Game } from '@/data/playoffs';
import { supabase } from '@/lib/supabase';

// Scores come from the online database. Set to false to use bundled results only.
export const LIVE_URL = 'supabase';
const POLL_MS = 60_000;
const CACHE_KEY = 'gridline.live.v2';

export type Verified = { by: string; at: string };
export type LiveFeed = {
  updatedAt: string; // ISO time the results last changed
  games: Record<string, Partial<Game>>;
  verified?: Record<string, Verified>; // games whose score a verified coach reported
  headlines?: { t: string; url?: string }[];
};

type GameRow = {
  id: string; team_a: string; team_b: string; rec_a: string | null; rec_b: string | null; school_a: string | null; school_b: string | null;
  score_a: number | null; score_b: number | null; ot: boolean; status: Game['status']; game_when: string | null; site: string | null;
  verified_by_name: string | null; verified_at: string | null; updated_at: string;
};

const team = (name: string, record: string | null, schoolId: string | null) => ({ name, ...(record ? { record } : null), ...(schoolId ? { schoolId } : null) });

async function fetchFeed(): Promise<LiveFeed> {
  const { data, error } = await supabase
    .from('playoff_games')
    .select('id, team_a, team_b, rec_a, rec_b, school_a, school_b, score_a, score_b, ot, status, game_when, site, verified_by_name, verified_at, updated_at');
  if (error || !data?.length) throw error ?? new Error('no games');
  const games: LiveFeed['games'] = {};
  const verified: Record<string, Verified> = {};
  let updatedAt = BUNDLED.updatedAt;
  for (const r of data as GameRow[]) {
    const g: Partial<Game> = { status: r.status, ot: r.ot };
    // "Winner: ..." placeholders are worked out by the app from the semifinal results.
    if (!r.team_a.startsWith('Winner')) g.a = team(r.team_a, r.rec_a, r.school_a);
    if (!r.team_b.startsWith('Winner')) g.b = team(r.team_b, r.rec_b, r.school_b);
    if (r.score_a !== null) g.sa = r.score_a;
    if (r.score_b !== null) g.sb = r.score_b;
    if (r.game_when) g.when = r.game_when;
    if (r.site) g.site = r.site;
    games[r.id] = g;
    if (r.verified_at && r.verified_by_name) verified[r.id] = { by: r.verified_by_name, at: r.verified_at };
    if (r.updated_at > updatedAt) updatedAt = r.updated_at;
  }
  return { updatedAt, games, verified };
}

// Results as of this app build.
export const BUNDLED: LiveFeed = { updatedAt: '2026-12-12T05:30:00Z', games: {} };

type LiveState = {
  feed: LiveFeed;
  status: 'bundled' | 'checking' | 'live' | 'offline';
  checkedAt: number | null;
  refresh: () => Promise<void>;
};
const Ctx = createContext<LiveState>({ feed: BUNDLED, status: 'bundled', checkedAt: null, refresh: async () => {} });

const valid = (x: unknown): x is LiveFeed =>
  !!x && typeof x === 'object' && typeof (x as LiveFeed).updatedAt === 'string' && typeof (x as LiveFeed).games === 'object';

export function LiveProvider({ children }: { children: ReactNode }) {
  const [feed, setFeed] = useState<LiveFeed>(BUNDLED);
  const [status, setStatus] = useState<LiveState['status']>(LIVE_URL ? 'checking' : 'bundled');
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY)
      .then((raw) => {
        const cached = raw ? JSON.parse(raw) : null;
        if (valid(cached) && cached.updatedAt > BUNDLED.updatedAt) setFeed(cached);
      })
      .catch(() => {});
  }, []);

  const refresh = useCallback(async () => {
    if (!LIVE_URL || busy.current) return;
    busy.current = true;
    setStatus((s) => (s === 'live' ? s : 'checking'));
    try {
      const json = await fetchFeed();
      setFeed((old) => (json.updatedAt >= old.updatedAt ? json : old));
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(json)).catch(() => {});
      setStatus('live');
    } catch {
      setStatus('offline');
    } finally {
      setCheckedAt(Date.now());
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    if (!LIVE_URL) return;
    const first = setTimeout(refresh, 0);
    let timer: ReturnType<typeof setInterval> | null = setInterval(refresh, POLL_MS);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        refresh();
        if (!timer) timer = setInterval(refresh, POLL_MS);
      } else if (timer) {
        clearInterval(timer);
        timer = null;
      }
    });
    // A coach's verified score shows up right away, without waiting for the next check.
    let soon: ReturnType<typeof setTimeout> | null = null;
    const channel = supabase
      .channel('playoff-scores')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'playoff_games' }, () => {
        if (soon) clearTimeout(soon);
        soon = setTimeout(refresh, 400);
      })
      .subscribe();
    return () => {
      sub.remove();
      supabase.removeChannel(channel);
      if (soon) clearTimeout(soon);
      clearTimeout(first);
      if (timer) clearInterval(timer);
    };
  }, [refresh]);

  const value = useMemo(() => ({ feed, status, checkedAt, refresh }), [feed, status, checkedAt, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLive = () => useContext(Ctx);

// "Updated 3 min ago" style label.
export function agoLabel(iso: string, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 48) return `${h} hr ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
