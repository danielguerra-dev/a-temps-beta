import { decodeAlerts, fetchBytes, normalizeAlerts, unavailable } from './gtfs-alerts.ts';
import type { IncidentFeed } from '../../shared/types.ts';

export const FGC_RECORDS_URL = 'https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime/records?limit=1';
export const FGC_PROVIDER = { name: 'FGC', namespace: 'fgc', sourceUrl: 'https://dadesobertes.fgc.cat/explore/assets/alerts-gtfs_realtime/' };

export async function fetchFgcAlerts(fetcher: typeof fetch = fetch, now = new Date()): Promise<IncidentFeed> {
  try {
    // The file id changes: always discover the official URL instead of pinning a snapshot.
    const signal = AbortSignal.timeout(15_000);
    const records = JSON.parse(new TextDecoder().decode(await fetchBytes(FGC_RECORDS_URL, fetcher, signal)));
    const value = records?.results?.[0]?.file?.url;
    if (typeof value !== 'string') throw new Error('No file in FGC catalogue');
    const file = new URL(value);
    if (file.origin !== 'https://dadesobertes.fgc.cat' || !file.pathname.startsWith('/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime/files/')) throw new Error('Untrusted FGC file URL');
    return normalizeAlerts(decodeAlerts(await fetchBytes(file.href, fetcher, signal)), FGC_PROVIDER, now);
  } catch (error) { return unavailable(FGC_PROVIDER, now, error); }
}
