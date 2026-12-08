import type { IncidentFeed } from '../shared/types';
import { fetchFgcAlerts } from './providers/fgc';
import { fetchAmbAlerts } from './providers/amb';

let cache: IncidentFeed[] = [];
let checkedAt = 0;
let pending: Promise<IncidentFeed[]> | undefined;
export async function getFeeds(): Promise<IncidentFeed[]> {
  if (pending) return pending;
  if (Date.now() - checkedAt < 60_000 && cache.length) return currentStates(cache);
  pending = Promise.all([fetchFgcAlerts(), fetchAmbAlerts()]).then(feeds => {
    cache = feeds; checkedAt = Date.now(); return currentStates(feeds);
  }).finally(() => { pending = undefined; });
  return pending;
}
function currentStates(feeds: IncidentFeed[]): IncidentFeed[] {
  return feeds.map(feed => feed.state === 'fresh' && Date.now() - Date.parse(feed.updatedAt ?? '') > 15 * 60_000
    ? { ...feed, state: 'stale', message: 'La informació ha superat el límit d’antiguitat.' } : feed);
}
export function startFeedWorker() {
  void getFeeds().catch(() => undefined);
  const timer = setInterval(() => { void getFeeds().catch(() => undefined); }, 60_000);
  timer.unref(); return () => clearInterval(timer);
}
