import type { Impact } from '../../shared/types';

const KEY = 'a-temps-real-seen-alerts-v2';
export function alertKey(impact: Impact): string {
  const incident = impact.incident;
  // A source feed timestamp may change without an alert changing. Version only semantic content.
  const version = JSON.stringify([incident.title, incident.effect, incident.description, incident.selectors, incident.activePeriods]);
  return JSON.stringify([impact.journeyId, impact.occurrence ?? '', incident.provider, incident.namespace, incident.id, version]);
}
export function readSeenAlerts(): Set<string> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(data) ? data.filter((value): value is string => typeof value === 'string').slice(-500) : []);
  } catch { return new Set(); }
}
export function rememberAlerts(seen: Set<string>) {
  try { localStorage.setItem(KEY, JSON.stringify([...seen].slice(-500))); } catch { /* In-memory deduplication remains available. */ }
}

// An alert may be consumed only for the exact route, source and incident opened.
export function consumeMatchingAlert(queue: Impact[], incident: { id: string; provider: string }, journeyId: string): Impact[] {
  return queue.filter(impact => !(impact.incident.id === incident.id && impact.incident.provider === incident.provider && impact.journeyId === journeyId));
}
