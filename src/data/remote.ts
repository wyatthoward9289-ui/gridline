// Puts schools and rankings from the online database on top of the ones bundled in the app.
// The bundled data stays as the offline fallback; database rows win when they arrive.
import { findSchool, registerSchool, SCHOOLS, type School } from './index';
import { RANK_SOURCES, rankTitles, type RankSource } from './schools-ranked';

export type SchoolRow = { id: string; data: Omit<School, 'ranks'>; updated_at: string };
export type RankRow = { list_key: string; school_id: string; rank: number; record: string | null };
export type SourceRow = { key: string; label: string; url: string; scope: RankSource['scope']; date: string; short: string | null; sort: number };
export type RemoteData = { schools: SchoolRow[]; rankings: RankRow[]; sources: SourceRow[]; syncedAt: string };

export function applyRemoteData({ schools, rankings, sources }: Omit<RemoteData, 'syncedAt'>) {
  if (sources.length) {
    const next: RankSource[] = [...sources]
      .sort((a, b) => a.sort - b.sort)
      .map((r) => ({ key: r.key, label: r.label, url: r.url, scope: r.scope, date: r.date, ...(r.short ? { short: r.short } : null) }));
    RANK_SOURCES.splice(0, RANK_SOURCES.length, ...next);
  }

  for (const row of schools) {
    const have = findSchool(row.id);
    if (have) Object.assign(have, row.data, { ranks: have.ranks });
    else registerSchool({ ...row.data, ranks: [] } as School);
  }

  if (rankings.length) {
    const scopeOf = new Map(RANK_SOURCES.map((s) => [s.key, s.scope]));
    const bySchool = new Map<string, NonNullable<School['ranks']>>();
    for (const r of rankings) {
      const scope = scopeOf.get(r.list_key);
      if (!scope) continue;
      const list = bySchool.get(r.school_id) ?? [];
      list.push({ key: r.list_key, scope, rank: r.rank, ...(r.record ? { record: r.record } : null) });
      bySchool.set(r.school_id, list);
    }
    for (const s of SCHOOLS) {
      if (s.sample) continue;
      s.ranks = bySchool.get(s.id) ?? [];
      // Schools added from ranking lists describe themselves by their ranks.
      if (s.alumniPending) s.titles = rankTitles(s);
    }
  }
}
