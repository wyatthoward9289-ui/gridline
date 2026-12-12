// Turns a pasted TikTok, YouTube or Hudl link into something Gridline can play.
export type LinkSource = 'youtube' | 'tiktok' | 'hudl';
export type ClipLink = { source: LinkSource; url: string; videoId: string };

export const SOURCE_NAME: Record<LinkSource, string> = { youtube: 'YouTube', tiktok: 'TikTok', hudl: 'Hudl' };

export const parseClipLink = (raw: string): ClipLink | null => {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^www\.|^m\./, '');
  const url = `https://${u.hostname}${u.pathname}${u.search}`.slice(0, 300);
  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0];
    return /^[\w-]{11}$/.test(id) ? { source: 'youtube', url, videoId: id } : null;
  }
  if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
    const id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] ?? '';
    return /^[\w-]{11}$/.test(id) ? { source: 'youtube', url, videoId: id } : null;
  }
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const id = u.pathname.match(/\/video\/(\d{8,25})/)?.[1] ?? '';
    return { source: 'tiktok', url, videoId: id };
  }
  if (host === 'hudl.com' || host.endsWith('.hudl.com')) return { source: 'hudl', url, videoId: '' };
  return null;
};

// What the in-app player loads: TikTok's own embed player when we know the video id, otherwise the page itself.
export const playerUrl = (l: Pick<ClipLink, 'source' | 'url' | 'videoId'>) =>
  l.source === 'tiktok' && l.videoId ? `https://www.tiktok.com/player/v1/${l.videoId}?autoplay=1&loop=1&rel=0` : l.url;
