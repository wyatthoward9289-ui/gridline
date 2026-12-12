import { useEffect, useState } from 'react';

export type Headline = { title: string; url: string; date: Date; outlet: string };

// Live headlines from public RSS feeds. Read on the phone, links open the outlet's own page.
const FEEDS = [{ url: 'https://highschoolfootballamerica.com/feed/', outlet: 'High School Football America' }];

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#8217;|&rsquo;/g, '’').replace(/&#8216;/g, '‘').replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;/g, '—').replace(/&amp;/g, '&').replace(/&#038;/g, '&').replace(/&#\d+;/g, '').trim();

const parse = (xml: string, outlet: string): Headline[] =>
  [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => ({
    title: decode(it.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    url: decode(it.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ''),
    date: new Date(it.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? Date.now()),
    outlet,
  })).filter((h) => h.title && h.url.startsWith('https://'));

export const useHeadlines = (limit = 8) => {
  const [items, setItems] = useState<Headline[]>([]);
  useEffect(() => {
    let alive = true;
    Promise.all(FEEDS.map((f) => fetch(f.url).then((r) => (r.ok ? r.text() : '')).then((x) => parse(x, f.outlet)).catch(() => [])))
      .then((lists) => alive && setItems(lists.flat().sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, limit)))
      .catch(() => {});
    return () => { alive = false; };
  }, [limit]);
  return items;
};

export const ago = (d: Date) => {
  const m = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
};
