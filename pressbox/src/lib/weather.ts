import { useEffect, useState } from 'react';

// Kickoff forecast from Open-Meteo (free, no key) for the playoff stadiums.
const SITES: Record<string, { lat: number; lon: number; roof?: boolean }> = {
  'AT&T Stadium': { lat: 32.7473, lon: -97.0945, roof: true },
  'McLane Stadium': { lat: 31.5583, lon: -97.1153 },
  'Mesquite Memorial Stadium': { lat: 32.7668, lon: -96.5992 },
  'Legacy Stadium': { lat: 29.7858, lon: -95.793 },
  "Children's Health Stadium": { lat: 33.2362, lon: -96.8011 },
  'The Pfield': { lat: 30.4394, lon: -97.62 },
};
const siteFor = (site?: string) => (site ? Object.entries(SITES).find(([k]) => site.startsWith(k))?.[1] : undefined);

const SKY = (c: number): [string, string] =>
  c === 0 ? ['Clear', 'sun.max.fill'] : c <= 3 ? ['Partly cloudy', 'cloud.sun.fill'] : c <= 48 ? ['Fog', 'cloud.fog.fill'] : c <= 67 ? ['Rain', 'cloud.rain.fill'] : c <= 77 ? ['Snow', 'snowflake'] : c <= 82 ? ['Showers', 'cloud.rain.fill'] : ['Storms', 'cloud.bolt.fill'];

export type Kick = { roof: true } | { temp: number; rain: number; wind: number; sky: string; icon: string };
const cache = new Map<string, Kick | null>();

export const useKickoffWeather = (site?: string, at?: Date) => {
  const s = siteFor(site);
  const key = s && at ? `${site}|${at.toISOString()}` : '';
  const [w, setW] = useState<Kick | null>(key ? cache.get(key) ?? null : null);
  useEffect(() => {
    if (!s || !at || cache.has(key)) return;
    if (s.roof) { cache.set(key, { roof: true }); setW({ roof: true }); return; }
    const days = (at.getTime() - Date.now()) / 86400000;
    if (days < -0.2 || days > 15) return;
    const d = at.toISOString().slice(0, 10);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${s.lat}&longitude=${s.lon}&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=UTC&start_date=${d}&end_date=${d}`;
    let off = false;
    fetch(url)
      .then((r) => r.json())
      .then((j) => {
        const i = at.getUTCHours();
        const h = j?.hourly;
        if (!h?.temperature_2m?.[i] && h?.temperature_2m?.[i] !== 0) return;
        const [sky, icon] = SKY(h.weather_code[i]);
        const k: Kick = { temp: Math.round(h.temperature_2m[i]), rain: h.precipitation_probability?.[i] ?? 0, wind: Math.round(h.wind_speed_10m[i]), sky, icon };
        cache.set(key, k);
        if (!off) setW(k);
      })
      .catch(() => {});
    return () => { off = true; };
  }, [key]);
  return w;
};
