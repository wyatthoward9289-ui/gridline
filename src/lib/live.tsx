// Live feed: checks a small public JSON file for new scores every minute while the app is open,
// and right away when the app comes back to the front. Falls back to the results bundled in the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import type { Game } from '@/data/playoffs';

// Set once the public feed address exists. Empty means "use bundled results only".
export const LIVE_URL = '';
const POLL_MS = 60_000;
const CACHE_KEY = 'gridline.live.v1';

export type LiveFeed = {
  updatedAt: string; // ISO time the results were last checked by Gridline
  games: Record<string, Partial<Game>>;
  headlines?: { t: string; url?: string }[];
};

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
      const res = await fetch(`${LIVE_URL}?t=${Date.now()}`, { headers: { accept: 'application/json' } });
      const json: unknown = await res.json();
      if (!res.ok || !valid(json)) throw new Error('bad feed');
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
    return () => {
      sub.remove();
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
